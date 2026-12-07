use axum::{
    extract::{Path as AxumPath, State},
    http::{HeaderMap, StatusCode},
    Json,
};
use crate::auth::{resolve_session, AuthState};
use crate::prompt_guard::{
    build_hardened_messages, filter_allowed_tools, sanitize_assistant_message,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::Arc;
use std::time::{Instant, SystemTime, UNIX_EPOCH};
use tokio::sync::RwLock;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AuthorizedUser {
    pub email: String,
    #[serde(default)]
    pub name: String,
    #[serde(default = "default_plan")]
    pub plan: String,
    #[serde(default = "default_active")]
    pub active: bool,
    #[serde(default)]
    pub note: String,
    #[serde(rename = "addedAt", default)]
    pub added_at: u64,
    #[serde(rename = "addedBy", default)]
    pub added_by: String,
    #[serde(rename = "requestsCount", default)]
    pub requests_count: u64,
    #[serde(rename = "lastUsedAt", default)]
    pub last_used_at: Option<u64>,
}

fn default_plan() -> String {
    "free-pilot".to_string()
}

fn default_active() -> bool {
    true
}

#[derive(Serialize, Deserialize, Default)]
struct UsersFile {
    users: Vec<AuthorizedUser>,
}

#[derive(Clone)]
struct AdminSession {
    email: String,
    expires_at: u64,
}

#[derive(Clone)]
pub struct AiConfig {
    pub nim_api_key: String,
    pub nim_base_url: String,
    pub default_model: String,
    pub admin_emails: Vec<String>,
    pub admin_passcode: String,
    pub users_file_path: PathBuf,
}

impl AiConfig {
    pub fn from_env() -> Self {
        let nim_api_key = std::env::var("NVIDIA_NIM_API_KEY").unwrap_or_default().trim().to_string();
        let nim_base_url = std::env::var("NVIDIA_NIM_BASE_URL")
            .unwrap_or_else(|_| "https://integrate.api.nvidia.com/v1".to_string())
            .trim_end_matches('/')
            .to_string();
        let default_model = std::env::var("NVIDIA_NIM_DEFAULT_MODEL")
            .unwrap_or_else(|_| "nvidia/nemotron-3.5-bolt-e4b".to_string())
            .trim()
            .to_string();
        let admin_raw = std::env::var("ADMIN_EMAILS").unwrap_or_else(|_| "dyrokg@gmail.com".to_string());
        let admin_emails: Vec<String> = admin_raw
            .split(',')
            .map(|s| normalize_email(s))
            .filter(|s| !s.is_empty())
            .collect();
        let admin_passcode = std::env::var("ADMIN_PASSCODE")
            .unwrap_or_else(|_| "algolingo-admin-2026".to_string())
            .trim()
            .to_string();

        let data_dir = if let Ok(explicit) = std::env::var("DATA_DIR") {
            PathBuf::from(explicit)
        } else if PathBuf::from("server/cpp-lab-rs").exists() {
            PathBuf::from("server/cpp-lab-rs/data")
        } else {
            PathBuf::from("./data")
        };

        Self {
            nim_api_key,
            nim_base_url,
            default_model,
            admin_emails: if admin_emails.is_empty() {
                vec!["dyrokg@gmail.com".to_string()]
            } else {
                admin_emails
            },
            admin_passcode,
            users_file_path: data_dir.join("authorized_users.json"),
        }
    }
}

#[derive(Clone)]
pub struct AiState {
    pub cfg: AiConfig,
    pub http: reqwest::Client,
    users: Arc<RwLock<Vec<AuthorizedUser>>>,
    sessions: Arc<RwLock<HashMap<String, AdminSession>>>,
}

impl AiState {
    pub fn from_env() -> Self {
        let cfg = AiConfig::from_env();
        let users = load_and_seed_users(&cfg.users_file_path, &cfg.admin_emails);
        let http = reqwest::Client::builder()
            .timeout(std::time::Duration::from_secs(60))
            .build()
            .unwrap_or_else(|_| reqwest::Client::new());
        Self {
            cfg,
            http,
            users: Arc::new(RwLock::new(users)),
            sessions: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    pub fn for_tests(dir: PathBuf, admin_emails: Vec<String>, admin_passcode: String, nim_api_key: String) -> Self {
        let cfg = AiConfig {
            nim_api_key,
            nim_base_url: "https://integrate.api.nvidia.com/v1".to_string(),
            default_model: "nvidia/nemotron-3.5-bolt-e4b".to_string(),
            admin_emails,
            admin_passcode,
            users_file_path: dir.join("authorized_users.json"),
        };
        let users = load_and_seed_users(&cfg.users_file_path, &cfg.admin_emails);
        Self {
            cfg,
            http: reqwest::Client::new(),
            users: Arc::new(RwLock::new(users)),
            sessions: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    pub async fn allowlist_status(&self, email: &str) -> (bool, String, u64) {
        let norm = normalize_email(email);
        let users = self.users.read().await;
        if let Some(u) = users.iter().find(|u| u.email == norm) {
            (u.active, u.plan.clone(), u.requests_count)
        } else {
            (false, String::new(), 0)
        }
    }
}

pub fn now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

pub fn normalize_email(raw: &str) -> String {
    raw.trim().to_lowercase()
}

pub fn valid_email(email: &str) -> bool {
    let parts: Vec<&str> = email.split('@').collect();
    parts.len() == 2 && !parts[0].is_empty() && parts[1].contains('.') && !parts[1].starts_with('.') && !parts[1].ends_with('.')
}

pub fn constant_time_eq(a: &str, b: &str) -> bool {
    let ab = a.as_bytes();
    let bb = b.as_bytes();
    if ab.len() != bb.len() {
        return false;
    }
    let mut diff = 0u8;
    for (x, y) in ab.iter().zip(bb.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

fn load_and_seed_users(path: &PathBuf, admin_emails: &[String]) -> Vec<AuthorizedUser> {
    let mut list: Vec<AuthorizedUser> = if let Ok(raw) = std::fs::read_to_string(path) {
        serde_json::from_str::<UsersFile>(&raw)
            .map(|f| f.users)
            .unwrap_or_default()
    } else {
        Vec::new()
    };

    let mut changed = false;
    let ts = now_secs();
    for admin in admin_emails {
        let norm = normalize_email(admin);
        if !norm.is_empty() && !list.iter().any(|u| u.email == norm) {
            list.push(AuthorizedUser {
                email: norm,
                name: "Platform Admin".to_string(),
                plan: "admin".to_string(),
                active: true,
                note: "Auto-seeded platform administrator".to_string(),
                added_at: ts,
                added_by: "system".to_string(),
                requests_count: 0,
                last_used_at: None,
            });
            changed = true;
        }
    }

    if changed || !path.exists() {
        let _ = persist_users(path, &list);
    }
    list
}

fn persist_users(path: &PathBuf, users: &[AuthorizedUser]) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent).map_err(|e| format!("Failed creating data dir: {}", e))?;
    }
    let payload = serde_json::to_string_pretty(&UsersFile {
        users: users.to_vec(),
    })
    .map_err(|e| format!("Failed serializing users: {}", e))?;
    let tmp_path = path.with_extension("json.tmp");
    std::fs::write(&tmp_path, payload).map_err(|e| format!("Failed writing temp users file: {}", e))?;
    std::fs::rename(&tmp_path, path).map_err(|e| format!("Failed persisting users file: {}", e))?;
    Ok(())
}

pub fn verified_nim_models() -> Vec<Value> {
    vec![
        json!({ "id": "nvidia/nemotron-3.5-bolt-e4b", "label": "Nemotron 3.5 Bolt", "sub": "Default · Instant plain-English mentor", "reasoning": false }),
        json!({ "id": "nvidia/nemotron-3-ultra-550b-a55b", "label": "Nemotron 3 Ultra 550B", "sub": "Deep DSA & LeetCode reasoning", "reasoning": true }),
        json!({ "id": "minimaxai/minimax-m3.1-flash", "label": "MiniMax M3.1 Flash", "sub": "Fast step-by-step tutor", "reasoning": true }),
        json!({ "id": "mistralai/mistral-large-4-1t-a52b", "label": "Mistral Large 4 (1T)", "sub": "Deep algorithm analysis", "reasoning": true }),
        json!({ "id": "stepfun-ai/step-5-preview", "label": "Step-5 Preview", "sub": "Guided debugging reasoning", "reasoning": true }),
    ]
}

fn is_allowed_model(id: &str) -> bool {
    matches!(
        id,
        "nvidia/nemotron-3.5-bolt-e4b"
            | "nvidia/nemotron-3-ultra-550b-a55b"
            | "minimaxai/minimax-m3.1-flash"
            | "mistralai/mistral-large-4-1t-a52b"
            | "stepfun-ai/step-5-preview"
    )
}

fn is_reasoning_model(id: &str) -> bool {
    id != "nvidia/nemotron-3.5-bolt-e4b"
}

fn extract_admin_token(headers: &HeaderMap) -> Option<String> {
    if let Some(auth) = headers.get("authorization").and_then(|v| v.to_str().ok()) {
        if let Some(tok) = auth.strip_prefix("Bearer ").or_else(|| auth.strip_prefix("bearer ")) {
            let t = tok.trim();
            if !t.is_empty() {
                return Some(t.to_string());
            }
        }
    }
    if let Some(tok) = headers.get("x-admin-token").and_then(|v| v.to_str().ok()) {
        let t = tok.trim();
        if !t.is_empty() {
            return Some(t.to_string());
        }
    }
    None
}

pub(crate) async fn require_admin(
    state: &AiState,
    auth: &AuthState,
    headers: &HeaderMap,
) -> Result<String, (StatusCode, Json<Value>)> {
    let sess_user = resolve_session(auth, headers).await;
    if let Some(ref u) = sess_user {
        if u.role == "admin" {
            return Ok(u.email.clone());
        }
    }

    if let Some(tok) = extract_admin_token(headers) {
        let now = now_secs();
        let sessions = state.sessions.read().await;
        if let Some(sess) = sessions.get(&tok) {
            if sess.expires_at > now {
                return Ok(sess.email.clone());
            }
        }
    }

    if sess_user.is_some() {
        return Err((
            StatusCode::FORBIDDEN,
            Json(json!({ "ok": false, "code": "ADMIN_FORBIDDEN", "error": "Administrator privileges required." })),
        ));
    }

    Err((
        StatusCode::UNAUTHORIZED,
        Json(json!({ "ok": false, "code": "ADMIN_AUTH_REQUIRED", "error": "Admin sign-in required." })),
    ))
}

pub async fn ai_access_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
) -> Json<Value> {
    let configured = !state.cfg.nim_api_key.is_empty();
    let Some(user) = resolve_session(&auth, &headers).await else {
        return Json(json!({
            "ok": true,
            "authenticated": false,
            "email": "",
            "authorized": false,
            "isAdmin": false,
            "plan": "",
            "provider": "NVIDIA NIM",
            "nimConfigured": configured,
            "defaultModel": state.cfg.default_model,
            "models": verified_nim_models(),
        }));
    };

    let (authorized, plan, _reqs) = state.allowlist_status(&user.email).await;
    let is_admin = user.role == "admin";

    Json(json!({
        "ok": true,
        "authenticated": true,
        "email": user.email,
        "authorized": authorized,
        "isAdmin": is_admin,
        "plan": plan,
        "provider": "NVIDIA NIM",
        "nimConfigured": configured,
        "defaultModel": state.cfg.default_model,
        "models": verified_nim_models(),
    }))
}

#[derive(Deserialize)]
pub struct AiChatRequest {
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub model: Option<String>,
    pub messages: Vec<Value>,
    #[serde(default)]
    pub json: bool,
    #[serde(default)]
    pub temperature: Option<f32>,
    #[serde(rename = "maxTokens", alias = "max_tokens", default)]
    pub max_tokens: Option<u32>,
    #[serde(default)]
    pub tools: Option<Value>,
    #[serde(default)]
    pub mode: Option<String>,
    #[serde(rename = "appContext", alias = "app_context", default)]
    pub app_context: Option<Value>,
}

async fn call_nim_upstream(
    state: &AiState,
    model: &str,
    messages: &[Value],
    json_mode: bool,
    temperature: f32,
    max_tokens: u32,
    tools: Option<&Value>,
) -> Result<Value, (StatusCode, String)> {
    let mut body = json!({
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
        "stream": false,
    });
    if json_mode {
        body["response_format"] = json!({ "type": "json_object" });
    }
    if let Some(t) = tools {
        if !t.is_null() {
            body["tools"] = t.clone();
            body["tool_choice"] = json!("auto");
        }
    }

    let url = format!("{}/chat/completions", state.cfg.nim_base_url);
    let res = state
        .http
        .post(&url)
        .header("Content-Type", "application/json")
        .header("Authorization", format!("Bearer {}", state.cfg.nim_api_key))
        .json(&body)
        .send()
        .await
        .map_err(|e| (StatusCode::BAD_GATEWAY, format!("NVIDIA NIM network error: {}", e)))?;

    let status = res.status();
    let txt = res.text().await.unwrap_or_default();
    if !status.is_success() {
        let mut msg = format!("NVIDIA NIM HTTP {}", status.as_u16());
        if let Ok(v) = serde_json::from_str::<Value>(&txt) {
            if let Some(m) = v.pointer("/error/message").or_else(|| v.get("detail")).and_then(|s| s.as_str()) {
                msg = m.to_string();
            }
        }
        return Err((StatusCode::BAD_GATEWAY, msg));
    }

    serde_json::from_str::<Value>(&txt)
        .map_err(|e| (StatusCode::BAD_GATEWAY, format!("Invalid JSON from NVIDIA NIM: {}", e)))
}

pub async fn ai_chat_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    Json(req): Json<AiChatRequest>,
) -> (StatusCode, Json<Value>) {
    let Some(sess_user) = resolve_session(&auth, &headers).await else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({
                "ok": false,
                "code": "AUTH_REQUIRED",
                "error": "Sign in to your AlgoLingo account to use AI Mentor.",
            })),
        );
    };
    let email = sess_user.email;
    let _ = &req.email; // Never trust client-supplied email claim; identity comes exclusively from verified session.

    if state.cfg.nim_api_key.is_empty() {
        return (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(json!({
                "ok": false,
                "code": "NIM_KEY_MISSING",
                "error": "NVIDIA NIM API key is not configured on the backend server.",
            })),
        );
    }

    // Strict allowlist check
    {
        let users = state.users.read().await;
        if !users.iter().any(|u| u.email == email && u.active) {
            return (
                StatusCode::FORBIDDEN,
                Json(json!({
                    "ok": false,
                    "code": "EMAIL_NOT_AUTHORIZED",
                    "error": format!("Email '{}' is not authorized for AI Mentor access yet. Ask an admin to approve it from the Admin Dashboard.", email),
                })),
            );
        }
    }

    if req.messages.is_empty() || req.messages.len() > 50 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "code": "BAD_MESSAGES", "error": "Messages array must contain 1..50 turns." })),
        );
    }

    // Prompt injection firewall & server-authoritative system preamble + tool allowlist
    let hardened_messages = match build_hardened_messages(
        req.mode.as_deref(),
        req.app_context.as_ref(),
        &req.messages,
    ) {
        Ok(m) => m,
        Err(block) => {
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({
                    "ok": false,
                    "code": "PROMPT_INJECTION_BLOCKED",
                    "guarded": true,
                    "category": block.category,
                    "error": block.reason,
                    "safeReply": block.safe_reply,
                })),
            );
        }
    };
    let filtered_tools = filter_allowed_tools(req.tools.as_ref());

    // Record request usage only after passing the safety firewall
    {
        let mut users = state.users.write().await;
        if let Some(user) = users.iter_mut().find(|u| u.email == email && u.active) {
            user.requests_count += 1;
            user.last_used_at = Some(now_secs());
            let _ = persist_users(&state.cfg.users_file_path, &users);
        }
    }

    let requested_model = req.model.as_deref().unwrap_or(&state.cfg.default_model).trim();
    let chosen_model = if is_allowed_model(requested_model) {
        requested_model.to_string()
    } else if is_allowed_model(&state.cfg.default_model) {
        state.cfg.default_model.clone()
    } else {
        "nvidia/nemotron-3.5-bolt-e4b".to_string()
    };

    let temp = req.temperature.unwrap_or(0.35).clamp(0.0, 1.0);
    let mut max_tokens = req.max_tokens.unwrap_or(1024).clamp(64, 4096);
    if is_reasoning_model(&chosen_model) && max_tokens < 1536 {
        max_tokens = 1536;
    }

    // Reasoning models do not pair well with strict JSON response_format or function calling reliably across NIM; route JSON/tools to Nemotron Bolt when appropriate.
    let call_model = if (req.json || filtered_tools.is_some()) && is_reasoning_model(&chosen_model) {
        "nvidia/nemotron-3.5-bolt-e4b".to_string()
    } else {
        chosen_model.clone()
    };

    let mut upstream = call_nim_upstream(
        &state,
        &call_model,
        &hardened_messages,
        req.json,
        temp,
        max_tokens,
        filtered_tools.as_ref(),
    )
    .await;

    // Retry once without response_format if upstream rejects json_object mode
    if upstream.is_err() && req.json {
        upstream = call_nim_upstream(
            &state,
            "nvidia/nemotron-3.5-bolt-e4b",
            &hardened_messages,
            false,
            temp,
            max_tokens,
            filtered_tools.as_ref(),
        )
        .await;
    }

    let resp = match upstream {
        Ok(v) => v,
        Err((code, msg)) => {
            return (code, Json(json!({ "ok": false, "code": "NIM_UPSTREAM_ERROR", "error": msg })));
        }
    };

    let mut message = resp
        .pointer("/choices/0/message")
        .cloned()
        .unwrap_or_else(|| json!({ "role": "assistant", "content": "" }));
    let content_empty = message
        .get("content")
        .and_then(|c| c.as_str())
        .map(|s| s.trim().is_empty())
        .unwrap_or(true);
    let has_tool_calls = message
        .get("tool_calls")
        .and_then(|tc| tc.as_array())
        .map(|a| !a.is_empty())
        .unwrap_or(false);

    // If a reasoning model exhausted tokens before outputting final `content`, automatically fall back to Nemotron 3.5 Bolt so the student gets a clear reply.
    let mut final_model = call_model.clone();
    if content_empty && !has_tool_calls && call_model != "nvidia/nemotron-3.5-bolt-e4b" {
        if let Ok(fb) = call_nim_upstream(
            &state,
            "nvidia/nemotron-3.5-bolt-e4b",
            &hardened_messages,
            req.json,
            temp,
            max_tokens.min(1536),
            filtered_tools.as_ref(),
        )
        .await
        {
            if let Some(m) = fb.pointer("/choices/0/message") {
                message = m.clone();
                final_model = "nvidia/nemotron-3.5-bolt-e4b".to_string();
            }
        }
    }

    sanitize_assistant_message(
        &mut message,
        &[state.cfg.nim_api_key.as_str(), state.cfg.admin_passcode.as_str()],
    );

    let content_str = message
        .get("content")
        .and_then(|c| c.as_str())
        .unwrap_or("")
        .trim()
        .to_string();

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "provider": "NVIDIA NIM",
            "model": final_model,
            "content": content_str,
            "message": message,
        })),
    )
}

#[derive(Deserialize)]
pub struct AdminLoginRequest {
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub passcode: String,
}

pub async fn admin_login_handler(
    State(state): State<Arc<AiState>>,
    Json(req): Json<AdminLoginRequest>,
) -> (StatusCode, Json<Value>) {
    let email = normalize_email(&req.email);
    let is_admin = state.cfg.admin_emails.iter().any(|a| a == &email);
    if !is_admin || !constant_time_eq(req.passcode.trim(), &state.cfg.admin_passcode) {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({
                "ok": false,
                "code": "INVALID_ADMIN_CREDENTIALS",
                "error": "Admin email or passcode did not match.",
            })),
        );
    }

    let token = uuid::Uuid::new_v4().simple().to_string() + &uuid::Uuid::new_v4().simple().to_string();
    let expires_at = now_secs() + 86_400; // 24 hours
    let mut sessions = state.sessions.write().await;
    sessions.retain(|_, s| s.expires_at > now_secs());
    sessions.insert(
        token.clone(),
        AdminSession {
            email: email.clone(),
            expires_at,
        },
    );

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "token": token,
            "email": email,
            "expiresAt": expires_at,
        })),
    )
}

pub async fn admin_list_users_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
) -> (StatusCode, Json<Value>) {
    if let Err(err) = require_admin(&state, &auth, &headers).await {
        return err;
    }
    let users = state.users.read().await;
    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "users": *users,
            "nimConfigured": !state.cfg.nim_api_key.is_empty(),
            "defaultModel": state.cfg.default_model,
            "models": verified_nim_models(),
        })),
    )
}

#[derive(Deserialize)]
pub struct AddUserRequest {
    pub email: String,
    #[serde(default)]
    pub name: String,
    #[serde(default = "default_plan")]
    pub plan: String,
    #[serde(default)]
    pub note: String,
    #[serde(default = "default_active")]
    pub active: bool,
}

pub async fn admin_add_user_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    Json(req): Json<AddUserRequest>,
) -> (StatusCode, Json<Value>) {
    let admin_email = match require_admin(&state, &auth, &headers).await {
        Ok(e) => e,
        Err(err) => return err,
    };

    let clean_email = normalize_email(&req.email);
    if !valid_email(&clean_email) {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "error": "Enter a valid email address (example: student@college.edu)." })),
        );
    }

    let clean_plan = req.plan.trim().to_string();
    let plan = if clean_plan.is_empty() { "free-pilot".to_string() } else { clean_plan };
    let ts = now_secs();

    let mut users = state.users.write().await;
    if let Some(existing) = users.iter_mut().find(|u| u.email == clean_email) {
        if !req.name.trim().is_empty() {
            existing.name = req.name.trim().to_string();
        }
        existing.plan = plan;
        existing.active = req.active;
        if !req.note.trim().is_empty() {
            existing.note = req.note.trim().to_string();
        }
    } else {
        users.push(AuthorizedUser {
            email: clean_email.clone(),
            name: req.name.trim().to_string(),
            plan,
            active: req.active,
            note: req.note.trim().to_string(),
            added_at: ts,
            added_by: admin_email,
            requests_count: 0,
            last_used_at: None,
        });
    }

    if let Err(e) = persist_users(&state.cfg.users_file_path, &users) {
        return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e })));
    }

    let saved = users.iter().find(|u| u.email == clean_email).cloned();
    (StatusCode::OK, Json(json!({ "ok": true, "user": saved, "users": *users })))
}

#[derive(Deserialize)]
pub struct UpdateUserRequest {
    pub active: Option<bool>,
    pub plan: Option<String>,
    pub name: Option<String>,
    pub note: Option<String>,
}

pub async fn admin_update_user_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    AxumPath(raw_email): AxumPath<String>,
    Json(req): Json<UpdateUserRequest>,
) -> (StatusCode, Json<Value>) {
    if let Err(err) = require_admin(&state, &auth, &headers).await {
        return err;
    }

    let target = normalize_email(&raw_email);
    let mut users = state.users.write().await;
    let Some(user) = users.iter_mut().find(|u| u.email == target) else {
        return (
            StatusCode::NOT_FOUND,
            Json(json!({ "ok": false, "error": format!("User '{}' not found in allowlist.", target) })),
        );
    };

    if let Some(a) = req.active {
        user.active = a;
    }
    if let Some(p) = req.plan {
        let trimmed = p.trim();
        if !trimmed.is_empty() {
            user.plan = trimmed.to_string();
        }
    }
    if let Some(n) = req.name {
        user.name = n.trim().to_string();
    }
    if let Some(nt) = req.note {
        user.note = nt.trim().to_string();
    }

    if let Err(e) = persist_users(&state.cfg.users_file_path, &users) {
        return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e })));
    }

    let updated = users.iter().find(|u| u.email == target).cloned();
    (StatusCode::OK, Json(json!({ "ok": true, "user": updated, "users": *users })))
}

pub async fn admin_delete_user_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    AxumPath(raw_email): AxumPath<String>,
) -> (StatusCode, Json<Value>) {
    if let Err(err) = require_admin(&state, &auth, &headers).await {
        return err;
    }

    let target = normalize_email(&raw_email);
    if state.cfg.admin_emails.iter().any(|a| a == &target) {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "error": "Primary admin email cannot be deleted." })),
        );
    }

    let mut users = state.users.write().await;
    let prev_len = users.len();
    users.retain(|u| u.email != target);
    if users.len() == prev_len {
        return (
            StatusCode::NOT_FOUND,
            Json(json!({ "ok": false, "error": format!("User '{}' not found.", target) })),
        );
    }

    if let Err(e) = persist_users(&state.cfg.users_file_path, &users) {
        return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e })));
    }

    (StatusCode::OK, Json(json!({ "ok": true, "removed": target, "users": *users })))
}

#[derive(Deserialize)]
pub struct AdminNimTestRequest {
    #[serde(default)]
    pub model: Option<String>,
}

pub async fn admin_nim_test_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    Json(req): Json<AdminNimTestRequest>,
) -> (StatusCode, Json<Value>) {
    if let Err(err) = require_admin(&state, &auth, &headers).await {
        return err;
    }
    if state.cfg.nim_api_key.is_empty() {
        return (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(json!({ "ok": false, "error": "NVIDIA_NIM_API_KEY is missing from backend .env." })),
        );
    }

    let requested = req.model.as_deref().unwrap_or(&state.cfg.default_model).trim();
    let model = if is_allowed_model(requested) {
        requested
    } else {
        "nvidia/nemotron-3.5-bolt-e4b"
    };
    let max_tok = if is_reasoning_model(model) { 1536 } else { 64 };

    let t0 = Instant::now();
    let msgs = vec![json!({
        "role": "user",
        "content": "Reply in one short friendly sentence confirming AlgoLingo AI Mentor is ready."
    })];
    match call_nim_upstream(&state, model, &msgs, false, 0.2, max_tok, None).await {
        Ok(v) => {
            let reply = v
                .pointer("/choices/0/message/content")
                .and_then(|s| s.as_str())
                .unwrap_or("")
                .trim()
                .to_string();
            (
                StatusCode::OK,
                Json(json!({
                    "ok": true,
                    "model": model,
                    "latencyMs": t0.elapsed().as_millis() as u64,
                    "reply": if reply.is_empty() { "Connected (model returned empty content; use Nemotron 3.5 Bolt for instant chat)".to_string() } else { reply },
                })),
            )
        }
        Err((code, msg)) => (code, Json(json!({ "ok": false, "error": msg }))),
    }
}
