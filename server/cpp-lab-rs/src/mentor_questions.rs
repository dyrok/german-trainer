use axum::{
    extract::{rejection::QueryRejection, Query, State},
    http::{header::CACHE_CONTROL, HeaderMap, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use regex::Regex;
use rusqlite::{params, Connection, TransactionBehavior};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicU64, Ordering},
        Arc, LazyLock,
    },
    time::Duration,
};
use uuid::Uuid;

use crate::{
    ai_access::{now_secs, require_admin, AiState},
    auth::AuthState,
};

const RETENTION_DAYS: u64 = 90;
const RETENTION_SECONDS: u64 = RETENTION_DAYS * 24 * 60 * 60;
const MAX_NOTES: u32 = 5_000;
const MAX_PAGE_SIZE: u32 = 500;
const MAX_EXCERPT_CHARS: usize = 280;
const MAX_SLUG_BYTES: usize = 64;
const FILENAME: &str = "mentor_questions.sqlite3";

static HIDDEN: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"[\p{Cf}\x00-\x08\x0B\x0C\x0E-\x1F\x7F]").unwrap());
static SENSITIVE: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r#"(?im)`{3}|^\s*~{3}|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bdata:[a-z]+/|\b(?:password|passwd|passphrase|private[_ -]?key|seed[_ -]?phrase|(?:api[_ -]?)?secret|api[_ -]?key|access[_ -]?token|client[_ -]?secret|session[_ -]?token|refresh[_ -]?token|authorization|one[_ -]?time[_ -]?code|otp)\s*["']?\s*(?:[:=]|\bis\b)"#).unwrap()
});
static REDACT: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(concat!(
        r#"(?i)[\p{L}\p{N}_.+'%\-]+@[\p{L}\p{N}\-]+(?:\.[\p{L}\p{N}\-]+)*"#,
        r#"|(?:[a-z][a-z0-9+.\-]*://|www\.)[^\s<>"']*[^\s<>"'.,;:!?)]"#,
        r"|\b(?:bearer\s+[a-z0-9._~+/=-]{8,}|(?:nvapi-|sk-|sk_(?:live|test)_|rk_(?:live|test)_|gh[pousr]_|github_pat_|xox[baprs]-|npm_|hf_|glpat-|sq0atp-|AIza)[a-z0-9_-]{8,})\b",
        r"|\b(?-i:(?:AKIA|ASIA)[A-Z0-9]{16}|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\b"
    ))
    .unwrap()
});
static FILE_OR_DOMAIN: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r#"(?i)\b[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_+-]+)*\.(?:cpp|cxx|cc|hpp|h|c|py|rs|jsx?|tsx?|html?|css|json|toml|ya?ml|env|pem|key|zip|docx?|xlsx?|pptx?|pdf|txt|md|csv|png|gif|jpe?g|heic|webp|svg|mp[34]|wav|com|org|net|io|dev|edu|gov|app|in|co|uk|me|info|xyz|live|site)\b(?:[/:?#][^\s<>"']*)?"#).unwrap()
});
static PHONE: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"\+?\p{Nd}(?:[\p{Nd}\p{Zs}()./\p{Pd}]*\p{Nd})?").unwrap());

fn excerpt(text: &str) -> Option<String> {
    let text = HIDDEN.replace_all(text, "");
    if SENSITIVE.is_match(&text) {
        return None;
    }
    let text = REDACT.replace_all(&text, "[redacted]");
    let text = FILE_OR_DOMAIN.replace_all(&text, "[redacted]");
    let text = PHONE.replace_all(&text, |m: &regex::Captures<'_>| {
        let token = &m[0];
        if token.chars().filter(|ch| ch.is_numeric()).count() >= 7 {
            "[redacted]".to_owned()
        } else {
            token.to_owned()
        }
    });
    let text = text.split_whitespace().collect::<Vec<_>>().join(" ");
    let excerpt: String = text.chars().take(MAX_EXCERPT_CHARS).collect();
    let excerpt = excerpt.trim_end();
    excerpt
        .replace("[redacted]", "")
        .chars()
        .any(char::is_alphabetic)
        .then(|| excerpt.to_owned())
}

fn is_slug(value: &str) -> bool {
    let mut bytes = value.bytes();
    value.len() <= MAX_SLUG_BYTES
        && bytes
            .next()
            .is_some_and(|b| b.is_ascii_lowercase() || b.is_ascii_digit())
        && bytes.all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-' || b == b'_')
        && !REDACT.is_match(value)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MentorQuestion {
    id: String,
    excerpt: String,
    subject: Option<String>,
    lesson_id: Option<String>,
    screen: Option<String>,
    created_at: u64,
}

impl MentorQuestion {
    pub fn from_turn(context: Option<&Value>, message: Option<&Value>) -> Option<Self> {
        let context = context?;
        let id = context.pointer("/studyAudit/id")?.as_str()?;
        let id = Uuid::try_parse(id).ok().filter(|id| !id.is_nil())?;
        let message = message.filter(|m| m["role"] == "user")?;
        let slug = |key: &str| {
            context[key]
                .as_str()
                .filter(|value| is_slug(value))
                .map(str::to_owned)
        };
        Some(Self {
            id: id.hyphenated().to_string(),
            excerpt: excerpt(message["content"].as_str()?)?,
            subject: slug("subject"),
            lesson_id: slug("lessonId"),
            screen: slug("tab"),
            created_at: now_secs(),
        })
    }
}

#[derive(Clone)]
pub struct MentorQuestionStore {
    path: Arc<PathBuf>,
    warn_after: Arc<AtomicU64>,
}

impl MentorQuestionStore {
    pub fn beside(users_path: &Path) -> Self {
        Self {
            path: Arc::new(users_path.with_file_name(FILENAME)),
            warn_after: Arc::new(AtomicU64::new(0)),
        }
    }

    pub fn start_maintenance(&self) {
        let store = self.clone();
        tokio::spawn(async move {
            let mut hourly = tokio::time::interval(Duration::from_secs(60 * 60));
            hourly.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                hourly.tick().await;
                store
                    .run("prune", |db| {
                        let tx = db.transaction_with_behavior(TransactionBehavior::Immediate)?;
                        prune(&tx, now_secs())?;
                        tx.commit()
                    })
                    .await;
            }
        });
    }

    pub async fn record(&self, note: MentorQuestion) {
        self.run("write", move |db| {
            let tx = db.transaction_with_behavior(TransactionBehavior::Immediate)?;
            tx.execute(
                "INSERT OR IGNORE INTO questions (id, excerpt, subject, lesson_id, screen, created_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
                params![note.id, note.excerpt, note.subject, note.lesson_id, note.screen, note.created_at],
            )?;
            prune(&tx, now_secs())?;
            tx.commit()
        })
        .await;
    }

    async fn read(&self, query: NotesQuery) -> Option<Vec<MentorQuestion>> {
        self.run("read", move |db| {
            let cutoff = now_secs().saturating_sub(RETENTION_SECONDS);
            let from = cutoff.saturating_add(1).max(query.from.unwrap_or_default());
            let mut stmt = db.prepare(
                "SELECT id, excerpt, subject, lesson_id, screen, created_at
                 FROM questions
                 WHERE created_at >= ?1 AND (?2 IS NULL OR created_at <= ?2)
                   AND (?3 IS NULL OR subject = ?3) AND (?4 IS NULL OR lesson_id = ?4)
                 ORDER BY created_at DESC, rowid DESC
                 LIMIT ?5 OFFSET ?6",
            )?;
            let rows = stmt.query_map(
                params![
                    from,
                    query.to,
                    query.subject,
                    query.lesson_id,
                    query.limit(),
                    query.offset()
                ],
                |row| {
                    Ok(MentorQuestion {
                        id: row.get(0)?,
                        excerpt: row.get(1)?,
                        subject: row.get(2)?,
                        lesson_id: row.get(3)?,
                        screen: row.get(4)?,
                        created_at: row.get(5)?,
                    })
                },
            )?;
            rows.collect()
        })
        .await
    }

    async fn run<T: Send + 'static>(
        &self,
        operation: &'static str,
        work: impl FnOnce(&mut Connection) -> rusqlite::Result<T> + Send + 'static,
    ) -> Option<T> {
        let path = self.path.clone();
        let result = tokio::task::spawn_blocking(move || work(&mut open_store(&path)?)).await;
        if let Ok(Ok(value)) = result {
            return Some(value);
        }
        let now = now_secs();
        let next = self.warn_after.load(Ordering::Relaxed);
        if now >= next
            && self.warn_after.compare_exchange(
                next,
                now.saturating_add(60),
                Ordering::Relaxed,
                Ordering::Relaxed,
            ).is_ok()
        {
            tracing::warn!(operation, "Mentor question store unavailable");
        }
        None
    }
}

fn open_store(path: &Path) -> rusqlite::Result<Connection> {
    let db = Connection::open(path)?;
    db.busy_timeout(Duration::from_millis(150))?;
    db.execute_batch(
        "PRAGMA secure_delete = ON;
         CREATE TABLE IF NOT EXISTS questions (
             id TEXT PRIMARY KEY NOT NULL,
             excerpt TEXT NOT NULL,
             subject TEXT,
             lesson_id TEXT,
             screen TEXT,
             created_at INTEGER NOT NULL
         );
         CREATE INDEX IF NOT EXISTS questions_by_date ON questions(created_at);",
    )?;
    Ok(db)
}

fn prune(db: &Connection, now: u64) -> rusqlite::Result<()> {
    db.execute(
        "DELETE FROM questions WHERE created_at <= ?1",
        [now.saturating_sub(RETENTION_SECONDS)],
    )?;
    db.execute(
        "DELETE FROM questions WHERE rowid IN (
            SELECT rowid FROM questions ORDER BY created_at DESC, rowid DESC LIMIT -1 OFFSET ?1
         )",
        [MAX_NOTES],
    )?;
    Ok(())
}

#[derive(Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NotesQuery {
    subject: Option<String>,
    lesson_id: Option<String>,
    from: Option<u64>,
    to: Option<u64>,
    limit: Option<u32>,
    offset: Option<u32>,
}

impl NotesQuery {
    fn valid(&self) -> bool {
        self.subject.as_deref().is_none_or(is_slug)
            && self.lesson_id.as_deref().is_none_or(is_slug)
            && self.from.zip(self.to).is_none_or(|(from, to)| from <= to)
            && self.limit != Some(0)
            && [self.from, self.to]
                .into_iter()
                .flatten()
                .all(|ts| ts <= i64::MAX as u64)
    }

    fn limit(&self) -> u32 {
        self.limit.unwrap_or(MAX_PAGE_SIZE).clamp(1, MAX_PAGE_SIZE)
    }

    fn offset(&self) -> u32 {
        self.offset.unwrap_or_default().min(MAX_NOTES)
    }
}

pub async fn admin_mentor_questions_handler(
    State(ai): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    headers: HeaderMap,
    query: Result<Query<NotesQuery>, QueryRejection>,
) -> Response {
    let result = match require_admin(&ai, &auth, &headers).await {
        Err(error) => error,
        Ok(_) => match query {
            Ok(Query(query)) if query.valid() => match ai.mentor_questions.read(query).await {
                Some(notes) => (
                    StatusCode::OK,
                    Json(json!({
                        "ok": true, "notes": notes, "retentionDays": RETENTION_DAYS,
                    })),
                ),
                None => (
                    StatusCode::SERVICE_UNAVAILABLE,
                    Json(json!({
                        "ok": false, "code": "MENTOR_QUESTIONS_UNAVAILABLE",
                        "error": "Mentor questions are temporarily unavailable.",
                    })),
                ),
            },
            _ => (
                StatusCode::BAD_REQUEST,
                Json(json!({
                    "ok": false, "code": "INVALID_QUESTION_FILTERS",
                    "error": "Use short course and lesson IDs, Unix timestamps in seconds, and positive paging values.",
                })),
            ),
        },
    };
    ([(CACHE_CONTROL, "no-store")], result).into_response()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scrub_before_truncating_and_skip_sensitive_turns() {
        let safe = excerpt(
            "Explain the bug. Email me at üser@college.edu or +91 (98765) 43210. \
             Open https://example.com/?token=private or docs.example.com. \
             See my photo.png and nvapi-testcredential123, ghp_examplecredentials456.",
        ).unwrap();
        for private in ["college.edu", "98765", "43210", "example.com", "photo.png", "nvapi", "ghp_"] {
            assert!(!safe.contains(private), "stored {private}");
        }
        assert!(safe.starts_with("Explain the bug."));
        assert!(excerpt("Why this snippet?\n\x60\x60\x60cpp\nint main();").is_none());
        assert!(excerpt("PS: API_KEY = plain-secret").is_none());
        assert!(excerpt("This attachment is data:image/png;base64,AAAA").is_none());
        assert!(excerpt("student@college.edu").is_none());
        let long = "学".repeat(279) + " name@example.org";
        assert_eq!(excerpt(&long).unwrap().chars().count(), 279);
    }

    #[tokio::test]
    async fn sqlite_roundtrip_prunes_expired_notes_and_keeps_newest_rows() {
        let temp = tempfile::tempdir().unwrap();
        let store = MentorQuestionStore::beside(&temp.path().join("authorized_users.json"));
        let now = now_secs();
        let first_db = open_store(&store.path).unwrap();
        first_db
            .execute(
                "WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x + 1 FROM n WHERE x <= ?1)
                 INSERT INTO questions(id, excerpt, created_at)
                 SELECT 'seed-' || x, 'seed', ?2 FROM n",
                params![MAX_NOTES, now],
            )
            .unwrap();
        first_db.execute(
            "INSERT INTO questions(id, excerpt, created_at) VALUES('expired', 'expired', ?1)",
            [now - RETENTION_SECONDS],
        ).unwrap();
        drop(first_db);

        let context = json!({
            "studyAudit":{"id":"f574162f-ea99-48ac-80a6-4db05d703627"},
            "subject":"s2_dsa2","lessonId":"s2-dsa2-u2-code","tab":"lesson",
        });
        let note = MentorQuestion::from_turn(Some(&context), Some(&json!({
            "role":"user","content":"Why do inserts cost less?"
        }))).unwrap();
        store.record(note).await;
        drop(store);

        let reopened = MentorQuestionStore::beside(&temp.path().join("authorized_users.json"));
        let page = reopened.read(NotesQuery::default()).await.unwrap();
        assert_eq!(page.len(), MAX_PAGE_SIZE as usize);
        assert_eq!(page[0].excerpt, "Why do inserts cost less?");
        assert_eq!(page[0].lesson_id.as_deref(), Some("s2-dsa2-u2-code"));
        let db = open_store(&reopened.path).unwrap();
        let (count, stale): (u32, u32) = db.query_row(
            "SELECT COUNT(*), SUM(id IN ('expired', 'seed-1', 'seed-2')) FROM questions", [],
            |row| Ok((row.get(0)?, row.get(1)?)),
        ).unwrap();
        assert_eq!((count, stale), (MAX_NOTES, 0));
    }
}
