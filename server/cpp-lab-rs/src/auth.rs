use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use axum::{
    extract::{Path as AxumPath, State},
    http::{header::SET_COOKIE, HeaderMap, HeaderValue, StatusCode},
    Json,
};
use rand::RngCore;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::collections::{HashMap, VecDeque};
use std::path::PathBuf;
use std::sync::Arc;
use tokio::sync::RwLock;

use crate::ai_access::{
    now_secs, normalize_email, require_admin, valid_email, verified_nim_models, AiState,
};

pub const SESSION_COOKIE_NAME: &str = "algolingo_session";
const SESSION_TTL_SECS: u64 = 30 * 86_400; // 30 days
const LOGIN_WINDOW_SECS: u64 = 15 * 60; // 15 minutes
const MAX_LOGIN_FAILURES: usize = 10;

fn default_true() -> bool {
    true
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AuthAccount {
    pub id: String,
    pub email: String,
    pub name: String,
    pub password_hash: String,
    pub role: String, // "admin" | "student"
    #[serde(default = "default_true")]
    pub active: bool,
    #[serde(rename = "createdAt", default)]
    pub created_at: u64,
    #[serde(rename = "lastLoginAt", default)]
    pub last_login_at: Option<u64>,
}

impl AuthAccount {
    pub fn to_public(&self) -> PublicUser {
        PublicUser {
            id: self.id.clone(),
            email: self.email.clone(),
            name: self.name.clone(),
            role: self.role.clone(),
            active: self.active,
            created_at: self.created_at,
            last_login_at: self.last_login_at,
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct PublicUser {
    pub id: String,
    pub email: String,
    pub name: String,
    pub role: String,
    pub active: bool,
    #[serde(rename = "createdAt")]
    pub created_at: u64,
    #[serde(rename = "lastLoginAt")]
    pub last_login_at: Option<u64>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AuthSession {
    pub token_hash: String,
    pub user_id: String,
    pub email: String,
    pub role: String,
    #[serde(rename = "createdAt", default)]
    pub created_at: u64,
    #[serde(rename = "expiresAt", default)]
    pub expires_at: u64,
}

#[derive(Serialize, Deserialize, Default)]
struct AccountsFile {
    accounts: Vec<AuthAccount>,
}

#[derive(Serialize, Deserialize, Default)]
struct SessionsFile {
    sessions: Vec<AuthSession>,
}

#[derive(Serialize, Deserialize)]
struct ProgressFile {
    progress: Value,
    #[serde(rename = "updatedAt")]
    updated_at: u64,
}

#[derive(Clone)]
pub struct AuthConfig {
    pub admin_emails: Vec<String>,
    pub cookie_secure: bool,
    pub accounts_file_path: PathBuf,
    pub sessions_file_path: PathBuf,
    pub progress_dir_path: PathBuf,
}

impl AuthConfig {
    pub fn from_env() -> Self {
        let admin_raw = std::env::var("ADMIN_EMAILS").unwrap_or_else(|_| "dyrokg@gmail.com".to_string());
        let mut admin_emails: Vec<String> = admin_raw
            .split(',')
            .map(normalize_email)
            .filter(|s| !s.is_empty())
            .collect();
        if admin_emails.is_empty() {
            admin_emails.push("dyrokg@gmail.com".to_string());
        }

        let cookie_secure = matches!(
            std::env::var("COOKIE_SECURE").unwrap_or_default().trim().to_ascii_lowercase().as_str(),
            "1" | "true" | "yes"
        );

        let data_dir = if let Ok(explicit) = std::env::var("DATA_DIR") {
            PathBuf::from(explicit)
        } else if PathBuf::from("server/cpp-lab-rs").exists() {
            PathBuf::from("server/cpp-lab-rs/data")
        } else {
            PathBuf::from("./data")
        };

        Self {
            admin_emails,
            cookie_secure,
            accounts_file_path: data_dir.join("auth_accounts.json"),
            sessions_file_path: data_dir.join("auth_sessions.json"),
            progress_dir_path: data_dir.join("progress"),
        }
    }
}

#[derive(Clone)]
pub struct AuthState {
    pub cfg: AuthConfig,
    pub dummy_hash: String,
    accounts: Arc<RwLock<Vec<AuthAccount>>>,
    sessions: Arc<RwLock<Vec<AuthSession>>>,
    login_failures: Arc<RwLock<HashMap<String, VecDeque<u64>>>>,
}

impl AuthState {
    pub fn from_env() -> Self {
        let cfg = AuthConfig::from_env();
        let seed_pw = std::env::var("ADMIN_PASSWORD")
            .ok()
            .filter(|s| !s.trim().is_empty())
            .or_else(|| std::env::var("ADMIN_PASSCODE").ok().filter(|s| !s.trim().is_empty()))
            .unwrap_or_else(|| "algolingo-admin-2026".to_string());
        Self::init_with_cfg(cfg, seed_pw.trim())
    }

    pub fn for_tests(dir: PathBuf, admin_emails: Vec<String>, admin_password: &str) -> Self {
        let cfg = AuthConfig {
            admin_emails: admin_emails.into_iter().map(|s| normalize_email(&s)).collect(),
            cookie_secure: false,
            accounts_file_path: dir.join("auth_accounts.json"),
            sessions_file_path: dir.join("auth_sessions.json"),
            progress_dir_path: dir.join("progress"),
        };
        Self::init_with_cfg(cfg, admin_password)
    }

    fn init_with_cfg(cfg: AuthConfig, admin_seed_pw: &str) -> Self {
        let _ = std::fs::create_dir_all(&cfg.progress_dir_path);
        let accounts = load_and_seed_accounts(&cfg.accounts_file_path, &cfg.admin_emails, admin_seed_pw);
        let sessions = load_valid_sessions(&cfg.sessions_file_path);
        let dummy_hash = hash_password("algolingo-timing-dummy-secret-2026")
            .unwrap_or_default();
        Self {
            cfg,
            dummy_hash,
            accounts: Arc::new(RwLock::new(accounts)),
            sessions: Arc::new(RwLock::new(sessions)),
            login_failures: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    async fn is_login_throttled(&self, key: &str) -> bool {
        let now = now_secs();
        let cutoff = now.saturating_sub(LOGIN_WINDOW_SECS);
        let mut map = self.login_failures.write().await;
        if let Some(q) = map.get_mut(key) {
            while let Some(&front) = q.front() {
                if front < cutoff {
                    q.pop_front();
                } else {
                    break;
                }
            }
            return q.len() >= MAX_LOGIN_FAILURES;
        }
        false
    }

    async fn record_failed_login(&self, key: &str) {
        let now = now_secs();
        let cutoff = now.saturating_sub(LOGIN_WINDOW_SECS);
        let mut map = self.login_failures.write().await;
        let q = map.entry(key.to_string()).or_default();
        while let Some(&front) = q.front() {
            if front < cutoff {
                q.pop_front();
            } else {
                break;
            }
        }
        q.push_back(now);
        if map.len() > 2048 {
            map.retain(|_, v| !v.is_empty());
        }
    }

    async fn clear_failed_logins(&self, key: &str) {
        let mut map = self.login_failures.write().await;
        map.remove(key);
    }

    async fn create_session(&self, account: &AuthAccount) -> Result<String, String> {
        let raw_token = generate_session_token();
        let token_hash = hash_token(&raw_token);
        let now = now_secs();
        let sess = AuthSession {
            token_hash,
            user_id: account.id.clone(),
            email: account.email.clone(),
            role: account.role.clone(),
            created_at: now,
            expires_at: now + SESSION_TTL_SECS,
        };
        let mut sessions = self.sessions.write().await;
        sessions.retain(|s| s.expires_at > now);
        sessions.push(sess);
        atomic_write_json(&self.cfg.sessions_file_path, &SessionsFile { sessions: sessions.clone() })?;
        Ok(raw_token)
    }

    async fn revoke_user_sessions(&self, user_id: &str, keep_token_hash: Option<&str>) {
        let now = now_secs();
        let mut sessions = self.sessions.write().await;
        let prev_len = sessions.len();
        sessions.retain(|s| {
            s.expires_at > now
                && (s.user_id != user_id
                    || keep_token_hash.map(|k| k == s.token_hash).unwrap_or(false))
        });
        if sessions.len() != prev_len {
            let _ = atomic_write_json(&self.cfg.sessions_file_path, &SessionsFile { sessions: sessions.clone() });
        }
    }
}

pub fn hash_password(password: &str) -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|e| format!("Password hashing failed: {}", e))
}

pub fn verify_password(password: &str, phc_hash: &str) -> bool {
    let Ok(parsed) = PasswordHash::new(phc_hash) else {
        return false;
    };
    Argon2::default()
        .verify_password(password.as_bytes(), &parsed)
        .is_ok()
}

pub fn generate_session_token() -> String {
    let mut bytes = [0u8; 32];
    rand::rngs::OsRng.fill_bytes(&mut bytes);
    hex::encode(bytes)
}

pub fn hash_token(token: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(token.as_bytes());
    hex::encode(hasher.finalize())
}

fn atomic_write_json<T: Serialize>(path: &PathBuf, value: &T) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent).map_err(|e| format!("Failed creating dir: {}", e))?;
    }
    let payload = serde_json::to_string_pretty(value)
        .map_err(|e| format!("Failed serializing JSON: {}", e))?;
    let tmp_path = path.with_extension("json.tmp");
    std::fs::write(&tmp_path, payload).map_err(|e| format!("Failed writing temp file: {}", e))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(&tmp_path, std::fs::Permissions::from_mode(0o600));
    }
    std::fs::rename(&tmp_path, path).map_err(|e| format!("Failed committing file: {}", e))?;
    Ok(())
}

fn load_and_seed_accounts(path: &PathBuf, admin_emails: &[String], admin_seed_pw: &str) -> Vec<AuthAccount> {
    let mut list: Vec<AuthAccount> = if let Ok(raw) = std::fs::read_to_string(path) {
        serde_json::from_str::<AccountsFile>(&raw)
            .map(|f| f.accounts)
            .unwrap_or_default()
    } else {
        Vec::new()
    };

    let mut changed = false;
    let ts = now_secs();
    for admin in admin_emails {
        let norm = normalize_email(admin);
        if norm.is_empty() {
            continue;
        }
        if let Some(existing) = list.iter_mut().find(|a| a.email == norm) {
            if existing.role != "admin" {
                existing.role = "admin".to_string();
                changed = true;
            }
        } else if let Ok(pw_hash) = hash_password(admin_seed_pw) {
            list.push(AuthAccount {
                id: uuid::Uuid::new_v4().to_string(),
                email: norm,
                name: "Platform Admin".to_string(),
                password_hash: pw_hash,
                role: "admin".to_string(),
                active: true,
                created_at: ts,
                last_login_at: None,
            });
            changed = true;
        }
    }

    if changed || !path.exists() {
        let _ = atomic_write_json(path, &AccountsFile { accounts: list.clone() });
    }
    list
}

fn load_valid_sessions(path: &PathBuf) -> Vec<AuthSession> {
    let now = now_secs();
    let list: Vec<AuthSession> = if let Ok(raw) = std::fs::read_to_string(path) {
        serde_json::from_str::<SessionsFile>(&raw)
            .map(|f| f.sessions)
            .unwrap_or_default()
    } else {
        Vec::new()
    };
    let valid: Vec<AuthSession> = list.into_iter().filter(|s| s.expires_at > now).collect();
    if !path.exists() {
        let _ = atomic_write_json(path, &SessionsFile { sessions: valid.clone() });
    }
    valid
}

pub fn extract_session_token(headers: &HeaderMap) -> Option<String> {
    for hdr in headers.get_all(axum::http::header::COOKIE) {
        if let Ok(cookie_str) = hdr.to_str() {
            for part in cookie_str.split(';') {
                if let Some((k, v)) = part.trim().split_once('=') {
                    if k.trim() == SESSION_COOKIE_NAME {
                        let val = v.trim();
                        if !val.is_empty() {
                            return Some(val.to_string());
                        }
                    }
                }
            }
        }
    }

    if let Some(auth_hdr) = headers.get("authorization").and_then(|v| v.to_str().ok()) {
        if let Some(tok) = auth_hdr
            .strip_prefix("Bearer ")
            .or_else(|| auth_hdr.strip_prefix("bearer "))
        {
            let t = tok.trim();
            if !t.is_empty() {
                return Some(t.to_string());
            }
        }
    }

    None
}

pub async fn resolve_session(auth: &AuthState, headers: &HeaderMap) -> Option<PublicUser> {
    let raw_token = extract_session_token(headers)?;
    let token_hash = hash_token(&raw_token);
    let now = now_secs();

    let user_id = {
        let sessions = auth.sessions.read().await;
        sessions
            .iter()
            .find(|s| s.token_hash == token_hash && s.expires_at > now)
            .map(|s| s.user_id.clone())
    }?;

    let accounts = auth.accounts.read().await;
    accounts
        .iter()
        .find(|a| a.id == user_id && a.active)
        .map(AuthAccount::to_public)
}

fn cookie_header(cookie_val: String) -> HeaderMap {
    let mut headers = HeaderMap::new();
    if let Ok(hv) = HeaderValue::from_str(&cookie_val) {
        headers.insert(SET_COOKIE, hv);
    }
    headers
}

pub fn build_session_cookie(token: &str, secure: bool) -> String {
    if secure {
        format!(
            "{}={}; Path=/; HttpOnly; SameSite=Lax; Max-Age={}; Secure",
            SESSION_COOKIE_NAME, token, SESSION_TTL_SECS
        )
    } else {
        format!(
            "{}={}; Path=/; HttpOnly; SameSite=Lax; Max-Age={}",
            SESSION_COOKIE_NAME, token, SESSION_TTL_SECS
        )
    }
}

pub fn build_clear_cookie(secure: bool) -> String {
    if secure {
        format!(
            "{}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure",
            SESSION_COOKIE_NAME
        )
    } else {
        format!(
            "{}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
            SESSION_COOKIE_NAME
        )
    }
}

fn header_client_ip(headers: &HeaderMap) -> String {
    if let Some(xff) = headers.get("x-forwarded-for").and_then(|v| v.to_str().ok()) {
        if let Some(first) = xff.split(',').next() {
            let trimmed = first.trim();
            if !trimmed.is_empty() {
                return trimmed.to_string();
            }
        }
    }
    if let Some(xri) = headers.get("x-real-ip").and_then(|v| v.to_str().ok()) {
        let trimmed = xri.trim();
        if !trimmed.is_empty() {
            return trimmed.to_string();
        }
    }
    "direct".to_string()
}

fn validate_password_strength(pw: &str) -> Result<(), &'static str> {
    let chars = pw.chars().count();
    if chars < 8 {
        return Err("Password must be at least 8 characters long.");
    }
    if pw.len() > 128 {
        return Err("Password cannot exceed 128 bytes.");
    }
    Ok(())
}

#[derive(Deserialize)]
pub struct RegisterRequest {
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub password: String,
}

pub async fn auth_register_handler(
    State(auth): State<Arc<AuthState>>,
    Json(req): Json<RegisterRequest>,
) -> (StatusCode, HeaderMap, Json<Value>) {
    let clean_name = req.name.trim().to_string();
    let name_len = clean_name.chars().count();
    if !(1..=80).contains(&name_len) {
        return (
            StatusCode::BAD_REQUEST,
            HeaderMap::new(),
            Json(json!({ "ok": false, "code": "INVALID_NAME", "error": "Please enter your name (1 to 80 characters)." })),
        );
    }

    let clean_email = normalize_email(&req.email);
    if !valid_email(&clean_email) || clean_email.len() > 120 {
        return (
            StatusCode::BAD_REQUEST,
            HeaderMap::new(),
            Json(json!({ "ok": false, "code": "INVALID_EMAIL", "error": "Enter a valid email address." })),
        );
    }

    if let Err(msg) = validate_password_strength(&req.password) {
        return (
            StatusCode::BAD_REQUEST,
            HeaderMap::new(),
            Json(json!({ "ok": false, "code": "WEAK_PASSWORD", "error": msg })),
        );
    }

    let role = if auth.cfg.admin_emails.iter().any(|a| a == &clean_email) {
        "admin".to_string()
    } else {
        "student".to_string()
    };

    let pw_hash = match hash_password(&req.password) {
        Ok(h) => h,
        Err(e) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                HeaderMap::new(),
                Json(json!({ "ok": false, "error": e })),
            );
        }
    };

    let ts = now_secs();
    let account = AuthAccount {
        id: uuid::Uuid::new_v4().to_string(),
        email: clean_email.clone(),
        name: clean_name,
        password_hash: pw_hash,
        role,
        active: true,
        created_at: ts,
        last_login_at: Some(ts),
    };

    {
        let mut accounts = auth.accounts.write().await;
        if accounts.iter().any(|a| a.email == clean_email) {
            return (
                StatusCode::CONFLICT,
                HeaderMap::new(),
                Json(json!({
                    "ok": false,
                    "code": "EMAIL_TAKEN",
                    "error": "An account with this email already exists. Try signing in instead.",
                })),
            );
        }
        accounts.push(account.clone());
        if let Err(e) = atomic_write_json(&auth.cfg.accounts_file_path, &AccountsFile { accounts: accounts.clone() }) {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                HeaderMap::new(),
                Json(json!({ "ok": false, "error": e })),
            );
        }
    }

    let token = match auth.create_session(&account).await {
        Ok(t) => t,
        Err(e) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                HeaderMap::new(),
                Json(json!({ "ok": false, "error": e })),
            );
        }
    };

    let headers = cookie_header(build_session_cookie(&token, auth.cfg.cookie_secure));
    (
        StatusCode::CREATED,
        headers,
        Json(json!({
            "ok": true,
            "user": account.to_public(),
            "token": token,
        })),
    )
}

#[derive(Deserialize)]
pub struct LoginRequest {
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub password: String,
}

pub async fn auth_login_handler(
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    Json(req): Json<LoginRequest>,
) -> (StatusCode, HeaderMap, Json<Value>) {
    let clean_email = normalize_email(&req.email);
    let ip = header_client_ip(&headers);
    let bucket_key = format!("{}:{}", ip, clean_email);

    if auth.is_login_throttled(&bucket_key).await {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            HeaderMap::new(),
            Json(json!({
                "ok": false,
                "code": "AUTH_RATE_LIMITED",
                "error": "Too many failed sign-in attempts. Wait 15 minutes or ask an admin to reset your password.",
            })),
        );
    }

    let account_opt = {
        let accounts = auth.accounts.read().await;
        accounts.iter().find(|a| a.email == clean_email).cloned()
    };

    let hash_to_check = account_opt
        .as_ref()
        .map(|a| a.password_hash.as_str())
        .unwrap_or(auth.dummy_hash.as_str());
    let password_ok = !req.password.is_empty() && verify_password(&req.password, hash_to_check);

    let Some(mut account) = account_opt else {
        auth.record_failed_login(&bucket_key).await;
        return (
            StatusCode::UNAUTHORIZED,
            HeaderMap::new(),
            Json(json!({
                "ok": false,
                "code": "INVALID_CREDENTIALS",
                "error": "Email or password did not match.",
            })),
        );
    };

    if !password_ok {
        auth.record_failed_login(&bucket_key).await;
        return (
            StatusCode::UNAUTHORIZED,
            HeaderMap::new(),
            Json(json!({
                "ok": false,
                "code": "INVALID_CREDENTIALS",
                "error": "Email or password did not match.",
            })),
        );
    }

    if !account.active {
        return (
            StatusCode::FORBIDDEN,
            HeaderMap::new(),
            Json(json!({
                "ok": false,
                "code": "ACCOUNT_DISABLED",
                "error": "This account has been disabled by an administrator.",
            })),
        );
    }

    auth.clear_failed_logins(&bucket_key).await;

    let now = now_secs();
    {
        let mut accounts = auth.accounts.write().await;
        if let Some(a) = accounts.iter_mut().find(|x| x.id == account.id) {
            a.last_login_at = Some(now);
            account = a.clone();
            let _ = atomic_write_json(&auth.cfg.accounts_file_path, &AccountsFile { accounts: accounts.clone() });
        }
    }

    let token = match auth.create_session(&account).await {
        Ok(t) => t,
        Err(e) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                HeaderMap::new(),
                Json(json!({ "ok": false, "error": e })),
            );
        }
    };

    let resp_headers = cookie_header(build_session_cookie(&token, auth.cfg.cookie_secure));
    (
        StatusCode::OK,
        resp_headers,
        Json(json!({
            "ok": true,
            "user": account.to_public(),
            "token": token,
        })),
    )
}

pub async fn auth_logout_handler(
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
) -> (StatusCode, HeaderMap, Json<Value>) {
    if let Some(raw) = extract_session_token(&headers) {
        let th = hash_token(&raw);
        let now = now_secs();
        let mut sessions = auth.sessions.write().await;
        let prev = sessions.len();
        sessions.retain(|s| s.token_hash != th && s.expires_at > now);
        if sessions.len() != prev {
            let _ = atomic_write_json(&auth.cfg.sessions_file_path, &SessionsFile { sessions: sessions.clone() });
        }
    }

    let resp_headers = cookie_header(build_clear_cookie(auth.cfg.cookie_secure));
    (StatusCode::OK, resp_headers, Json(json!({ "ok": true })))
}

pub async fn auth_me_handler(
    State(auth): State<Arc<AuthState>>,
    State(ai): State<Arc<AiState>>,
    headers: HeaderMap,
) -> Json<Value> {
    let nim_configured = !ai.cfg.nim_api_key.is_empty();
    let user_opt = resolve_session(&auth, &headers).await;
    let Some(user) = user_opt else {
        return Json(json!({
            "ok": true,
            "authenticated": false,
            "user": null,
            "aiAuthorized": false,
            "plan": "",
            "isAdmin": false,
            "nimConfigured": nim_configured,
            "defaultModel": ai.cfg.default_model,
            "models": verified_nim_models(),
            "capabilities": ai.chat_capabilities(false),
        }));
    };

    let (ai_authorized, plan, _reqs) = ai.allowlist_status(&user.email).await;
    let is_admin = user.role == "admin";
    Json(json!({
        "ok": true,
        "authenticated": true,
        "user": user,
        "aiAuthorized": ai_authorized,
        "plan": plan,
        "isAdmin": is_admin,
        "nimConfigured": nim_configured,
        "defaultModel": ai.cfg.default_model,
        "models": verified_nim_models(),
        "capabilities": ai.chat_capabilities(ai_authorized),
    }))
}

#[derive(Deserialize)]
pub struct UpdateProfileRequest {
    #[serde(default)]
    pub name: String,
}

pub async fn auth_update_profile_handler(
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    Json(req): Json<UpdateProfileRequest>,
) -> (StatusCode, Json<Value>) {
    let Some(sess_user) = resolve_session(&auth, &headers).await else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "ok": false, "code": "AUTH_REQUIRED", "error": "Sign in to update your profile." })),
        );
    };

    let clean_name = req.name.trim().to_string();
    let name_len = clean_name.chars().count();
    if !(1..=80).contains(&name_len) {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "code": "INVALID_NAME", "error": "Name must be 1 to 80 characters." })),
        );
    }

    let mut accounts = auth.accounts.write().await;
    let Some(acc) = accounts.iter_mut().find(|a| a.id == sess_user.id) else {
        return (
            StatusCode::NOT_FOUND,
            Json(json!({ "ok": false, "error": "Account not found." })),
        );
    };
    acc.name = clean_name;
    let updated = acc.to_public();
    if let Err(e) = atomic_write_json(&auth.cfg.accounts_file_path, &AccountsFile { accounts: accounts.clone() }) {
        return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e })));
    }
    (StatusCode::OK, Json(json!({ "ok": true, "user": updated })))
}

#[derive(Deserialize)]
pub struct ChangePasswordRequest {
    #[serde(rename = "currentPassword", default)]
    pub current_password: String,
    #[serde(rename = "newPassword", default)]
    pub new_password: String,
}

pub async fn auth_change_password_handler(
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    Json(req): Json<ChangePasswordRequest>,
) -> (StatusCode, Json<Value>) {
    let Some(sess_user) = resolve_session(&auth, &headers).await else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "ok": false, "code": "AUTH_REQUIRED", "error": "Sign in to change your password." })),
        );
    };
    let current_tok_hash = extract_session_token(&headers).map(|t| hash_token(&t));

    if let Err(msg) = validate_password_strength(&req.new_password) {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "code": "WEAK_PASSWORD", "error": msg })),
        );
    }

    let new_hash = match hash_password(&req.new_password) {
        Ok(h) => h,
        Err(e) => return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e }))),
    };

    {
        let mut accounts = auth.accounts.write().await;
        let Some(acc) = accounts.iter_mut().find(|a| a.id == sess_user.id) else {
            return (
                StatusCode::NOT_FOUND,
                Json(json!({ "ok": false, "error": "Account not found." })),
            );
        };
        if !verify_password(&req.current_password, &acc.password_hash) {
            return (
                StatusCode::UNAUTHORIZED,
                Json(json!({ "ok": false, "code": "INVALID_CREDENTIALS", "error": "Current password is incorrect." })),
            );
        }
        acc.password_hash = new_hash;
        if let Err(e) = atomic_write_json(&auth.cfg.accounts_file_path, &AccountsFile { accounts: accounts.clone() }) {
            return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e })));
        }
    }

    auth.revoke_user_sessions(&sess_user.id, current_tok_hash.as_deref()).await;

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "message": "Password updated. Other active sessions have been signed out.",
        })),
    )
}

fn progress_path_for(auth: &AuthState, user_id: &str) -> Option<PathBuf> {
    let safe_id: String = user_id
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_')
        .collect();
    if safe_id.is_empty() {
        return None;
    }
    Some(auth.cfg.progress_dir_path.join(format!("{}.json", safe_id)))
}

pub async fn auth_get_progress_handler(
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
) -> (StatusCode, Json<Value>) {
    let Some(user) = resolve_session(&auth, &headers).await else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "ok": false, "code": "AUTH_REQUIRED", "error": "Sign in to load synced progress." })),
        );
    };

    let Some(path) = progress_path_for(&auth, &user.id) else {
        return (StatusCode::BAD_REQUEST, Json(json!({ "ok": false, "error": "Invalid user ID." })));
    };

    if let Ok(raw) = std::fs::read_to_string(&path) {
        if let Ok(saved) = serde_json::from_str::<ProgressFile>(&raw) {
            return (
                StatusCode::OK,
                Json(json!({
                    "ok": true,
                    "progress": saved.progress,
                    "updatedAt": saved.updated_at,
                })),
            );
        }
    }

    (
        StatusCode::OK,
        Json(json!({ "ok": true, "progress": null, "updatedAt": 0 })),
    )
}

#[derive(Deserialize)]
pub struct SaveProgressRequest {
    pub progress: Value,
    #[serde(rename = "updatedAt", default)]
    pub updated_at: Option<u64>,
}

pub async fn auth_save_progress_handler(
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    Json(req): Json<SaveProgressRequest>,
) -> (StatusCode, Json<Value>) {
    let Some(user) = resolve_session(&auth, &headers).await else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "ok": false, "code": "AUTH_REQUIRED", "error": "Sign in to sync progress." })),
        );
    };

    if !req.progress.is_object() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "error": "Progress payload must be a JSON object." })),
        );
    }

    let Some(path) = progress_path_for(&auth, &user.id) else {
        return (StatusCode::BAD_REQUEST, Json(json!({ "ok": false, "error": "Invalid user ID." })));
    };

    let updated_at = req.updated_at.unwrap_or_else(|| now_secs() * 1000);
    let record = ProgressFile {
        progress: req.progress,
        updated_at,
    };

    if let Err(e) = atomic_write_json(&path, &record) {
        return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e })));
    }

    (StatusCode::OK, Json(json!({ "ok": true, "updatedAt": updated_at })))
}

async fn enriched_accounts(auth: &AuthState, ai: &AiState) -> Vec<Value> {
    let accounts = auth.accounts.read().await;
    let mut out = Vec::with_capacity(accounts.len());
    for acc in accounts.iter() {
        let (ai_auth, plan, req_count) = ai.allowlist_status(&acc.email).await;
        out.push(json!({
            "id": acc.id,
            "email": acc.email,
            "name": acc.name,
            "role": acc.role,
            "active": acc.active,
            "createdAt": acc.created_at,
            "lastLoginAt": acc.last_login_at,
            "aiAuthorized": ai_auth,
            "aiPlan": plan,
            "requestsCount": req_count,
        }));
    }
    out
}

pub async fn admin_list_accounts_handler(
    State(auth): State<Arc<AuthState>>,
    State(ai): State<Arc<AiState>>,
    headers: HeaderMap,
) -> (StatusCode, Json<Value>) {
    if let Err(err) = require_admin(&ai, &auth, &headers).await {
        return err;
    }
    let accounts = enriched_accounts(&auth, &ai).await;
    (StatusCode::OK, Json(json!({ "ok": true, "accounts": accounts })))
}

#[derive(Deserialize)]
pub struct AdminUpdateAccountRequest {
    pub active: Option<bool>,
    pub role: Option<String>,
}

pub async fn admin_update_account_handler(
    State(auth): State<Arc<AuthState>>,
    State(ai): State<Arc<AiState>>,
    headers: HeaderMap,
    AxumPath(target_id): AxumPath<String>,
    Json(req): Json<AdminUpdateAccountRequest>,
) -> (StatusCode, Json<Value>) {
    let caller_email = match require_admin(&ai, &auth, &headers).await {
        Ok(e) => e,
        Err(err) => return err,
    };

    if let Some(ref role) = req.role {
        if role != "admin" && role != "student" {
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({ "ok": false, "error": "Role must be 'admin' or 'student'." })),
            );
        }
    }

    let mut revoke_sessions_for: Option<String> = None;
    {
        let mut accounts = auth.accounts.write().await;
        let Some(acc) = accounts.iter_mut().find(|a| a.id == target_id) else {
            return (
                StatusCode::NOT_FOUND,
                Json(json!({ "ok": false, "error": "Account not found." })),
            );
        };

        let is_self = acc.email == caller_email;
        if is_self && (req.active == Some(false) || req.role.as_deref().map(|r| r != "admin").unwrap_or(false)) {
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({ "ok": false, "code": "CANNOT_MODIFY_SELF", "error": "You cannot disable or demote your own admin account." })),
            );
        }

        if let Some(active) = req.active {
            acc.active = active;
            if !active {
                revoke_sessions_for = Some(acc.id.clone());
            }
        }
        if let Some(role) = req.role {
            acc.role = role;
        }

        if let Err(e) = atomic_write_json(&auth.cfg.accounts_file_path, &AccountsFile { accounts: accounts.clone() }) {
            return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e })));
        }
    }

    if let Some(uid) = revoke_sessions_for {
        auth.revoke_user_sessions(&uid, None).await;
    }

    let accounts = enriched_accounts(&auth, &ai).await;
    (StatusCode::OK, Json(json!({ "ok": true, "accounts": accounts })))
}

#[derive(Deserialize)]
pub struct AdminResetPasswordRequest {
    #[serde(rename = "newPassword", default)]
    pub new_password: String,
}

pub async fn admin_reset_password_handler(
    State(auth): State<Arc<AuthState>>,
    State(ai): State<Arc<AiState>>,
    headers: HeaderMap,
    AxumPath(target_id): AxumPath<String>,
    Json(req): Json<AdminResetPasswordRequest>,
) -> (StatusCode, Json<Value>) {
    if let Err(err) = require_admin(&ai, &auth, &headers).await {
        return err;
    }

    if let Err(msg) = validate_password_strength(&req.new_password) {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "code": "WEAK_PASSWORD", "error": msg })),
        );
    }

    let new_hash = match hash_password(&req.new_password) {
        Ok(h) => h,
        Err(e) => return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e }))),
    };

    let target_email;
    {
        let mut accounts = auth.accounts.write().await;
        let Some(acc) = accounts.iter_mut().find(|a| a.id == target_id) else {
            return (
                StatusCode::NOT_FOUND,
                Json(json!({ "ok": false, "error": "Account not found." })),
            );
        };
        acc.password_hash = new_hash;
        target_email = acc.email.clone();
        if let Err(e) = atomic_write_json(&auth.cfg.accounts_file_path, &AccountsFile { accounts: accounts.clone() }) {
            return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "ok": false, "error": e })));
        }
    }

    auth.revoke_user_sessions(&target_id, None).await;

    (
        StatusCode::OK,
        Json(json!({
            "ok": true,
            "message": format!("Temporary password set for {}. Previous sessions signed out.", target_email),
        })),
    )
}
