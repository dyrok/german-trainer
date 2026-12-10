use axum::{
    body::{Body, Bytes},
    extract::{FromRequest, Path as AxumPath, Request, State},
    http::{HeaderMap, StatusCode},
    Json,
};
use crate::auth::{resolve_session, AuthState};
use crate::mentor_chat::{
    attach_images, classify_text, claims_completed_action, keep_paired_tools, normalize_content, strip_tool_history,
    validate_images, InputError, Route, BOLT, MAX_ATTACHMENTS, MAX_ATTACHMENT_CHARS, MAX_IMAGES,
    MAX_IMAGE_BYTES, MAX_TOTAL_ATTACHMENT_CHARS, MAX_TOTAL_IMAGE_BYTES, TEXT_BODY_LIMIT, ULTRA,
    VISION,
};
use crate::mentor_questions::{MentorQuestion, MentorQuestionStore};
use crate::prompt_guard::{
    append_attachments, build_hardened_messages, filter_allowed_tools, prepare_attachments,
    sanitize_assistant_message, AttachmentError,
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
    pub mentor_questions: MentorQuestionStore,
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
            mentor_questions: MentorQuestionStore::beside(&cfg.users_file_path),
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
            mentor_questions: MentorQuestionStore::beside(&cfg.users_file_path),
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

    pub fn chat_capabilities(&self, authorized: bool) -> Value {
        let enabled = authorized && !self.cfg.nim_api_key.is_empty();
        json!({
            "autoRouting": true,
            "imageInput": enabled,
            "maxImageBytes": MAX_IMAGE_BYTES,
            "maxImages": MAX_IMAGES,
            "maxTotalImageBytes": MAX_TOTAL_IMAGE_BYTES,
            "textAttachments": enabled,
            "maxAttachments": MAX_ATTACHMENTS,
            "maxAttachmentChars": MAX_ATTACHMENT_CHARS,
            "maxTotalAttachmentChars": MAX_TOTAL_ATTACHMENT_CHARS,
        })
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
        json!({ "id": BOLT, "label": "Nemotron 3.5 Bolt", "sub": "Default · Instant plain-English mentor", "reasoning": false }),
        json!({ "id": ULTRA, "label": "Nemotron 3 Ultra 550B", "sub": "Deep DSA & LeetCode reasoning", "reasoning": true }),
        json!({ "id": "minimaxai/minimax-m3.1-flash", "label": "MiniMax M3.1 Flash", "sub": "Fast step-by-step tutor", "reasoning": true }),
        json!({ "id": "mistralai/mistral-large-4-1t-a52b", "label": "Mistral Large 4 (1T)", "sub": "Deep algorithm analysis", "reasoning": true }),
        json!({ "id": "stepfun-ai/step-5-preview", "label": "Step-5 Preview", "sub": "Guided debugging reasoning", "reasoning": true }),
    ]
}

fn is_allowed_model(id: &str) -> bool {
    matches!(
        id,
        BOLT | ULTRA
            | "minimaxai/minimax-m3.1-flash"
            | "mistralai/mistral-large-4-1t-a52b"
            | "stepfun-ai/step-5-preview"
    )
}

fn is_reasoning_model(id: &str) -> bool {
    id != BOLT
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
            "capabilities": state.chat_capabilities(false),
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
        "capabilities": state.chat_capabilities(authorized),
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
    /// Text files shown to the model with the latest user turn.
    #[serde(default)]
    pub attachments: Option<Value>,
}

async fn call_nim_upstream(
    state: &AiState,
    model: &str,
    messages: &[Value],
    json_mode: bool,
    temperature: f32,
    max_tokens: u32,
    tools: Option<&Value>,
    tool_choice: &str,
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
    if model == VISION {
        body["chat_template_kwargs"] = json!({ "enable_thinking": false });
    }
    if let Some(t) = tools {
        if !t.is_null() {
            body["tools"] = t.clone();
            body["tool_choice"] = json!(tool_choice);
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
    if model == VISION && !status.is_success() {
        return Err((StatusCode::BAD_GATEWAY, format!("NVIDIA NIM HTTP {}", status.as_u16())));
    }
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

type ChatResponse = (StatusCode, Json<Value>);

fn chat_failure(status: StatusCode, code: &str, error: &str) -> ChatResponse {
    (status, Json(json!({
        "ok": false, "code": code, "error": error, "retryable": status.is_server_error(),
    })))
}

fn body_failure(status: StatusCode) -> ChatResponse {
    if status == StatusCode::PAYLOAD_TOO_LARGE {
        return chat_failure(
            status,
            "BODY_TOO_LARGE",
            "This message is too large. Shorten it or remove some files or images.",
        );
    }
    chat_failure(status, "BAD_MESSAGES", "Send a valid JSON chat request.")
}

fn guard_failure(block: crate::prompt_guard::GuardBlock) -> ChatResponse {
    (
        StatusCode::BAD_REQUEST,
        Json(json!({
            "ok": false,
            "code": "PROMPT_INJECTION_BLOCKED",
            "guarded": true,
            "category": block.category,
            "error": block.reason,
            "safeReply": block.safe_reply,
        })),
    )
}

async fn authorize_chat(
    state: &AiState,
    auth: &AuthState,
    headers: &HeaderMap,
) -> Result<(String, bool), ChatResponse> {
    let Some(user) = resolve_session(auth, headers).await else {
        return Err(chat_failure(
            StatusCode::UNAUTHORIZED, "AUTH_REQUIRED",
            "Sign in to your AlgoLingo account to use AI Mentor.",
        ));
    };
    if state.cfg.nim_api_key.is_empty() {
        return Err(chat_failure(
            StatusCode::SERVICE_UNAVAILABLE, "NIM_KEY_MISSING",
            "NVIDIA NIM API key is not configured on the backend server.",
        ));
    }
    if !state.allowlist_status(&user.email).await.0 {
        return Err(chat_failure(
            StatusCode::FORBIDDEN, "EMAIL_NOT_AUTHORIZED",
            &format!("Email '{}' is not authorized for AI Mentor access yet. Ask an admin to approve it from the Admin Dashboard.", user.email),
        ));
    }
    Ok((user.email, user.role == "admin"))
}

pub async fn ai_chat_route_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    request: Request,
) -> ChatResponse {
    let (email, is_admin) = match authorize_chat(&state, &auth, request.headers()).await {
        Ok(identity) => identity,
        Err(error) => return error,
    };
    let (parts, body) = request.into_parts();
    let bytes = match Bytes::from_request(Request::from_parts(parts.clone(), body), &()).await {
        Ok(bytes) => bytes,
        Err(error) => return body_failure(error.status()),
    };
    let length = bytes.len();
    let request = Request::from_parts(parts, Body::from(bytes));
    let Json(req) = match Json::<AiChatRequest>::from_request(request, &()).await {
        Ok(req) => req,
        Err(error) => return body_failure(error.status()),
    };
    process_ai_chat(&state, &email, is_admin, req, length).await
}

#[cfg(test)]
pub async fn ai_chat_handler(
    State(state): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    Json(req): Json<AiChatRequest>,
) -> ChatResponse {
    match authorize_chat(&state, &auth, &headers).await {
        Ok((email, is_admin)) => process_ai_chat(&state, &email, is_admin, req, 0).await,
        Err(error) => error,
    }
}

async fn process_ai_chat(
    state: &AiState,
    email: &str,
    is_admin: bool,
    mut req: AiChatRequest,
    body_length: usize,
) -> ChatResponse {
    let _ = &req.email; // Identity comes exclusively from the verified session.
    let mentor = req.mode.as_deref() == Some("mentor");
    if req.messages.is_empty() || req.messages.len() > 50 {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "code": "BAD_MESSAGES", "error": "Messages array must contain 1..50 turns." })),
        );
    }

    // Image normalization fills an empty caption with a provider instruction.
    // The synthetic text does not qualify as a learner question.
    let image_only = req.messages.last()
        .and_then(|message| message.pointer("/content/0/text"))
        .and_then(Value::as_str)
        .is_some_and(|caption| caption.trim().is_empty());
    let images = match normalize_content(&mut req.messages, mentor, req.json) {
        Ok(images) => images,
        Err(InputError(status, code, error)) => return chat_failure(status, code, error),
    };
    let image_bytes: usize = images.iter().map(String::len).sum();
    if body_length.saturating_sub(image_bytes) > TEXT_BODY_LIMIT {
        return body_failure(StatusCode::PAYLOAD_TOO_LARGE);
    }
    let attachments = match prepare_attachments(
        req.attachments.as_ref(),
        mentor,
        req.json,
        MAX_ATTACHMENTS,
        MAX_ATTACHMENT_CHARS,
        MAX_TOTAL_ATTACHMENT_CHARS,
    ) {
        Ok(files) => files,
        Err(AttachmentError::Input(status, code, error)) => return chat_failure(status, code, error),
        Err(AttachmentError::Blocked(block)) => return guard_failure(block),
    };

    let mut hardened_messages = match build_hardened_messages(
        req.mode.as_deref(),
        req.app_context.as_ref(),
        &req.messages,
    ) {
        Ok(m) => m,
        Err(block) => return guard_failure(block),
    };
    append_attachments(&mut hardened_messages, &attachments);
    let offers_tools = filter_allowed_tools(req.tools.as_ref());
    let latest_text = req.messages.iter().rev()
        .find(|m| m["role"] == "user")
        .and_then(|m| m["content"].as_str())
        .unwrap_or_default();
    let requested_model = req.model.as_deref().map(str::trim);
    let viva_active = mentor
        && !req.json
        && req
            .app_context
            .as_ref()
            .and_then(|context| context.get("activeViva"))
            .is_some_and(Value::is_object);
    let mut continuation = false;
    let mut expects_tool = false;
    let (route, mut model) = if !images.is_empty() {
        let images = match validate_images(images).await {
            Ok(images) => images,
            Err(InputError(status, code, error)) => return chat_failure(status, code, error),
        };
        strip_tool_history(&mut hardened_messages);
        attach_images(&mut hardened_messages, images);
        (Route::Vision, VISION)
    } else {
        continuation = mentor && keep_paired_tools(&mut hardened_messages);
        if mentor && !req.json {
            let mut route = classify_text(latest_text, offers_tools.is_some(), continuation);
            // The learner's own words asked for an app action or app data, so a reply without
            // any tool call cannot be right.
            expects_tool = route == Route::Action && offers_tools.is_some() && !continuation;
            // A mock viva answer is free-form text, but the model still needs the viva action.
            // With no tools offered, the app is driving the viva and only needs the answer graded.
            if viva_active {
                route = if offers_tools.is_some() { Route::Action } else { Route::Fast };
            }
            let explicit = requested_model.filter(|model| is_admin && is_allowed_model(model));
            match (route, explicit) {
                (Route::Action, _) => (Route::Action, BOLT),
                (_, Some(model)) if is_reasoning_model(model) => (Route::Reasoning, model),
                (_, Some(model)) => (Route::Fast, model),
                (Route::Reasoning, None) => (Route::Reasoning, ULTRA),
                _ => (Route::Fast, BOLT),
            }
        } else {
            let model = requested_model
                .filter(|model| is_allowed_model(model))
                .or_else(|| is_allowed_model(&state.cfg.default_model).then_some(state.cfg.default_model.as_str()))
                .unwrap_or(BOLT);
            if offers_tools.is_some() || continuation {
                (Route::Action, BOLT)
            } else if req.json || !is_reasoning_model(model) {
                (Route::Fast, BOLT)
            } else {
                (Route::Reasoning, model)
            }
        }
    };
    let tools = (route == Route::Action).then_some(offers_tools.as_ref()).flatten();
    if route != Route::Action {
        strip_tool_history(&mut hardened_messages);
    }

    // This happens after all input validation and independently of provider success.
    if mentor && !req.json && !image_only {
        if let Some(note) = MentorQuestion::from_turn(req.app_context.as_ref(), req.messages.last()) {
            state.mentor_questions.record(note).await;
        }
    }

    // Update the existing content-free access counters independently of audit notes.
    {
        let mut users = state.users.write().await;
        if let Some(user) = users.iter_mut().find(|u| u.email == email && u.active) {
            user.requests_count += 1;
            user.last_used_at = Some(now_secs());
            let _ = persist_users(&state.cfg.users_file_path, &users);
        }
    }

    let temperature = req.temperature.unwrap_or(0.35).clamp(0.0, 1.0);
    let mut max_tokens = req.max_tokens.unwrap_or(1024).clamp(64, 4096);
    if route == Route::Reasoning {
        max_tokens = max_tokens.max(1536);
    }
    let mut json_mode = req.json;
    let mut fallback_used = false;
    let started = Instant::now();
    let deadline = tokio::time::Instant::now() + std::time::Duration::from_secs(60);
    // The model sometimes says it did an app action (or states app data) without calling the
    // matching tool. Such a reply gets one retry that must call a tool, then an honest line.
    let guard_claims = mentor && route == Route::Action && tools.is_some() && !continuation;
    let mut tool_choice = "auto";
    let mut action_retried = false;
    let message = loop {
        let resp = tokio::time::timeout_at(
            deadline,
            call_nim_upstream(state, model, &hardened_messages, json_mode, temperature, max_tokens, tools, tool_choice),
        ).await;
        tracing::debug!(
            route = route.label(), model, fallback_used,
            upstream_ok = matches!(&resp, Ok(Ok(_))),
            elapsed_ms = started.elapsed().as_millis(),
            "AI chat provider attempt"
        );
        match resp {
            Ok(Ok(resp)) => {
                if let Some(mut message) = usable_chat_message(state, &resp, tools) {
                    let unbacked = guard_claims
                        && message.get("tool_calls").is_none()
                        && (expects_tool
                            || claims_completed_action(message["content"].as_str().unwrap_or_default()));
                    if unbacked {
                        if !action_retried {
                            action_retried = true;
                            tool_choice = "required";
                            continue;
                        }
                        message = honest_action_message();
                        fallback_used = true;
                    }
                    break message;
                }
                // Preserve the existing text reasoning retry after sanitization.
                if route == Route::Reasoning && !fallback_used {
                    model = BOLT;
                    max_tokens = max_tokens.min(1536);
                    fallback_used = true;
                    continue;
                }
                if action_retried {
                    fallback_used = true;
                    break honest_action_message();
                }
                if route != Route::Vision {
                    return chat_failure(StatusCode::BAD_GATEWAY, "NIM_EMPTY_RESPONSE",
                        "Mentor returned an empty reply. Try sending your message again.");
                }
            }
            Ok(Err(_)) if json_mode && !fallback_used => {
                // Preserve JSON helper compatibility when a provider rejects response_format.
                model = BOLT;
                json_mode = false;
                fallback_used = true;
                continue;
            }
            _ => {}
        };
        if action_retried {
            fallback_used = true;
            break honest_action_message();
        }
        if route == Route::Vision {
            return chat_failure(StatusCode::BAD_GATEWAY, "VISION_UNAVAILABLE",
                "Mentor couldn't read the image. Try again, or remove it and send a text question.");
        }
        return chat_failure(StatusCode::BAD_GATEWAY, "NIM_UPSTREAM_ERROR",
            "Mentor couldn't respond right now. Try sending your message again.");
    };

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "provider": "NVIDIA NIM",
            "model": model,
            "route": route.label(),
            "fallbackUsed": fallback_used,
            "content": message["content"].as_str().unwrap_or_default().trim(),
            "message": message,
        })),
    )
}

const UNBACKED_ACTION_REPLY: &str = "I couldn't do that from here just now. Say it another way, for example: Open the Two Pointers visual lab.";

fn honest_action_message() -> Value {
    json!({"role": "assistant", "content": UNBACKED_ACTION_REPLY})
}

fn usable_chat_message(state: &AiState, response: &Value, tools: Option<&Value>) -> Option<Value> {
    let raw = response.pointer("/choices/0/message")?.as_object()?;
    let mut message = json!({
        "role": "assistant",
        "content": raw.get("content").and_then(Value::as_str),
    });
    if let (Some(catalog), Some(calls)) = (
        tools.and_then(Value::as_array),
        raw.get("tool_calls").and_then(Value::as_array),
    ) {
        let mut ids = std::collections::HashSet::new();
        let calls: Vec<_> = calls.iter().filter_map(|call| {
            let name = call.pointer("/function/name")?.as_str()?;
            if !catalog.iter().any(|tool| tool["function"]["name"] == name) {
                return None;
            }
            let id = call["id"].as_str().filter(|id| !id.trim().is_empty())?;
            let arguments = match call.pointer("/function/arguments")? {
                Value::String(args) => args.clone(),
                Value::Object(args) => serde_json::to_string(args).ok()?,
                _ => return None,
            };
            serde_json::from_str::<Value>(&arguments).ok()?.as_object()?;
            if !ids.insert(id) {
                return None;
            }
            Some(json!({"id":id, "type":"function", "function":{"name":name,"arguments":arguments}}))
        }).collect();
        if !calls.is_empty() {
            message["tool_calls"] = json!(calls);
        }
    }
    sanitize_assistant_message(
        &mut message,
        &[state.cfg.nim_api_key.as_str(), state.cfg.admin_passcode.as_str()],
    );
    (message["content"].as_str().is_some_and(|s| !s.trim().is_empty())
        || message["tool_calls"].as_array().is_some_and(|calls| !calls.is_empty()))
        .then_some(message)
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
    match call_nim_upstream(&state, model, &msgs, false, 0.2, max_tok, None, "auto").await {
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

#[cfg(test)]
#[path = "ai_chat_tests.rs"]
mod ai_chat_tests;
