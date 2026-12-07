use axum::{
    extract::{Query, State},
    http::{HeaderMap, StatusCode},
    Json,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::collections::{HashMap, VecDeque};
use std::path::{Path, PathBuf};
use std::sync::Arc;
use tokio::sync::RwLock;

use crate::ai_access::{now_secs, require_admin, AiState};
use crate::auth::AuthState;

pub const GRID_COLS: usize = 48;
pub const GRID_ROWS: usize = 32;
const MAX_BATCH_EVENTS: usize = 120;
const MAX_SESSIONS: usize = 2000;
const MAX_SCREENS: usize = 64;
const MAX_TARGETS_PER_SCREEN: usize = 60;
const MAX_RAGE_POINTS_PER_SCREEN: usize = 160;
const MAX_RECENT_FRICTION: usize = 80;
const MAX_HOURS: usize = 168;

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
pub struct SessionRecord {
    pub id: String,
    pub device: String,
    pub viewport: String,
    #[serde(rename = "startedAt")]
    pub started_at: u64,
    #[serde(rename = "lastSeenAt")]
    pub last_seen_at: u64,
    pub views: u64,
    pub clicks: u64,
    pub moves: u64,
    #[serde(rename = "rageClicks")]
    pub rage_clicks: u64,
    #[serde(rename = "deadClicks")]
    pub dead_clicks: u64,
    #[serde(rename = "totalDwellMs")]
    pub total_dwell_ms: u64,
    #[serde(rename = "maxScrollPct")]
    pub max_scroll_pct: u8,
    #[serde(rename = "firstScreen")]
    pub first_screen: String,
    #[serde(rename = "lastScreen")]
    pub last_screen: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
pub struct TargetStats {
    pub label: String,
    pub clicks: u64,
    #[serde(rename = "rageClicks")]
    pub rage_clicks: u64,
    #[serde(rename = "deadClicks")]
    pub dead_clicks: u64,
    #[serde(rename = "sumX")]
    pub sum_x: u64,
    #[serde(rename = "sumY")]
    pub sum_y: u64,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct PointEvent {
    pub x: u16,
    pub y: u16,
    pub target: String,
    pub device: String,
    pub kind: String,
    pub ts: u64,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
pub struct ScreenStats {
    pub screen: String,
    pub views: u64,
    pub clicks: u64,
    pub moves: u64,
    #[serde(rename = "rageClicks")]
    pub rage_clicks: u64,
    #[serde(rename = "deadClicks")]
    pub dead_clicks: u64,
    #[serde(rename = "totalDwellMs")]
    pub total_dwell_ms: u64,
    #[serde(rename = "dwellSamples")]
    pub dwell_samples: u64,
    pub scroll25: u64,
    pub scroll50: u64,
    pub scroll75: u64,
    pub scroll100: u64,
    #[serde(rename = "desktopClickGrid")]
    pub desktop_click_grid: HashMap<String, u32>,
    #[serde(rename = "mobileClickGrid")]
    pub mobile_click_grid: HashMap<String, u32>,
    #[serde(rename = "desktopMoveGrid")]
    pub desktop_move_grid: HashMap<String, u32>,
    #[serde(rename = "mobileMoveGrid")]
    pub mobile_move_grid: HashMap<String, u32>,
    #[serde(rename = "ragePoints")]
    pub rage_points: Vec<PointEvent>,
    pub targets: HashMap<String, TargetStats>,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
pub struct HourBucket {
    #[serde(rename = "hourTs")]
    pub hour_ts: u64,
    pub views: u64,
    pub clicks: u64,
    pub moves: u64,
    #[serde(rename = "rageClicks")]
    pub rage_clicks: u64,
    #[serde(rename = "deadClicks")]
    pub dead_clicks: u64,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct FrictionEvent {
    pub ts: u64,
    pub kind: String,
    pub screen: String,
    pub device: String,
    pub target: String,
    pub x: u16,
    pub y: u16,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
struct AnalyticsStore {
    #[serde(rename = "updatedAt")]
    updated_at: u64,
    sessions: HashMap<String, SessionRecord>,
    screens: HashMap<String, ScreenStats>,
    hourly: HashMap<u64, HourBucket>,
    #[serde(rename = "recentFriction")]
    recent_friction: VecDeque<FrictionEvent>,
}

#[derive(Clone)]
pub struct AnalyticsState {
    file_path: PathBuf,
    store: Arc<RwLock<AnalyticsStore>>,
}

impl AnalyticsState {
    pub fn from_env() -> Self {
        let data_dir = if let Ok(explicit) = std::env::var("DATA_DIR") {
            PathBuf::from(explicit)
        } else if PathBuf::from("server/cpp-lab-rs").exists() {
            PathBuf::from("server/cpp-lab-rs/data")
        } else {
            PathBuf::from("./data")
        };
        Self::init_with_path(data_dir.join("ux_analytics.json"))
    }

    pub fn for_tests(dir: PathBuf) -> Self {
        Self::init_with_path(dir.join("ux_analytics.json"))
    }

    pub fn init_with_path(file_path: PathBuf) -> Self {
        if let Some(parent) = file_path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        let store = Self::load_file(&file_path);
        Self {
            file_path,
            store: Arc::new(RwLock::new(store)),
        }
    }

    fn load_file(path: &Path) -> AnalyticsStore {
        let Ok(raw) = std::fs::read_to_string(path) else {
            return AnalyticsStore::default();
        };
        serde_json::from_str::<AnalyticsStore>(&raw).unwrap_or_default()
    }

    fn save_locked(path: &Path, store: &AnalyticsStore) {
        if let Some(parent) = path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        let tmp = path.with_extension("json.tmp");
        if let Ok(json_str) = serde_json::to_string(store) {
            if std::fs::write(&tmp, json_str).is_ok() {
                let _ = std::fs::rename(&tmp, path);
            }
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct UxEventInput {
    pub kind: String,
    #[serde(default)]
    pub screen: String,
    pub x: Option<u16>,
    pub y: Option<u16>,
    pub target: Option<String>,
    #[serde(rename = "dwellMs")]
    pub dwell_ms: Option<u64>,
    #[serde(rename = "scrollPct")]
    pub scroll_pct: Option<u8>,
}

#[derive(Debug, Deserialize)]
pub struct IngestRequest {
    #[serde(rename = "sessionId")]
    pub session_id: String,
    #[serde(default)]
    pub device: String,
    #[serde(default)]
    pub viewport: String,
    #[serde(default)]
    pub events: Vec<UxEventInput>,
}

#[derive(Debug, Deserialize)]
pub struct AnalyticsQuery {
    pub screen: Option<String>,
    pub device: Option<String>,
}

fn sanitize_slug(raw: &str, max_len: usize) -> String {
    raw.trim()
        .to_ascii_lowercase()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | ':'))
        .take(max_len)
        .collect()
}

fn sanitize_label(raw: &str, max_len: usize) -> String {
    let mut out = String::with_capacity(raw.len().min(max_len));
    let mut prev_ws = false;
    for ch in raw.chars() {
        if ch.is_control() {
            continue;
        }
        if ch.is_whitespace() {
            if !prev_ws && !out.is_empty() {
                out.push(' ');
            }
            prev_ws = true;
        } else {
            out.push(ch);
            prev_ws = false;
        }
        if out.chars().count() >= max_len {
            break;
        }
    }
    out.trim().to_string()
}

fn sanitize_viewport(raw: &str) -> String {
    let clean: String = raw
        .trim()
        .chars()
        .filter(|c| c.is_ascii_digit() || *c == 'x' || *c == 'X')
        .take(15)
        .collect::<String>()
        .to_ascii_lowercase();
    if clean.contains('x') {
        clean
    } else {
        "unknown".to_string()
    }
}

fn grid_key(x: u16, y: u16) -> String {
    let cx = (x.min(1000) as usize * GRID_COLS / 1001).min(GRID_COLS - 1);
    let cy = (y.min(1000) as usize * GRID_ROWS / 1001).min(GRID_ROWS - 1);
    format!("{},{}", cx, cy)
}

fn merge_grid(dest: &mut HashMap<(usize, usize), u32>, src: &HashMap<String, u32>) {
    for (k, &v) in src {
        if let Some((cs, rs)) = k.split_once(',') {
            if let (Ok(c), Ok(r)) = (cs.parse::<usize>(), rs.parse::<usize>()) {
                if c < GRID_COLS && r < GRID_ROWS && v > 0 {
                    *dest.entry((c, r)).or_insert(0) += v;
                }
            }
        }
    }
}

fn is_admin_screen(screen: &str) -> bool {
    screen.is_empty() || screen == "admin" || screen.starts_with("admin:")
}

pub async fn analytics_ingest_handler(
    State(analytics): State<Arc<AnalyticsState>>,
    Json(req): Json<IngestRequest>,
) -> (StatusCode, Json<Value>) {
    let sid = sanitize_slug(&req.session_id, 48);
    if sid.len() < 4 || req.events.is_empty() {
        return (
            StatusCode::ACCEPTED,
            Json(json!({ "ok": true, "accepted": 0 })),
        );
    }

    let device = if req.device.trim().eq_ignore_ascii_case("mobile") {
        "mobile".to_string()
    } else {
        "desktop".to_string()
    };
    let viewport = sanitize_viewport(&req.viewport);
    let now = now_secs();
    let hour_ts = (now / 3600) * 3600;

    let mut accepted: usize = 0;
    {
        let mut guard = analytics.store.write().await;
        let store: &mut AnalyticsStore = &mut guard;

        if !store.sessions.contains_key(&sid) && store.sessions.len() >= MAX_SESSIONS {
            if let Some(oldest_id) = store
                .sessions
                .iter()
                .min_by_key(|(_, s)| s.last_seen_at)
                .map(|(k, _)| k.clone())
            {
                store.sessions.remove(&oldest_id);
            }
        }

        let sessions = &mut store.sessions;
        let screens = &mut store.screens;
        let hourly = &mut store.hourly;
        let recent_friction = &mut store.recent_friction;

        for ev in req.events.iter().take(MAX_BATCH_EVENTS) {
            let screen = sanitize_slug(&ev.screen, 48);
            // Defense-in-depth: never record admin UI telemetry
            if is_admin_screen(&screen) {
                continue;
            }
            let kind = ev.kind.trim().to_ascii_lowercase();
            if !matches!(
                kind.as_str(),
                "view" | "dwell" | "click" | "move" | "rage_click" | "dead_click" | "scroll"
            ) {
                continue;
            }

            if !screens.contains_key(&screen) && screens.len() >= MAX_SCREENS {
                continue;
            }

            let sess = sessions.entry(sid.clone()).or_insert_with(|| SessionRecord {
                id: sid.clone(),
                device: device.clone(),
                viewport: viewport.clone(),
                started_at: now,
                last_seen_at: now,
                first_screen: screen.clone(),
                last_screen: screen.clone(),
                ..Default::default()
            });
            sess.device = device.clone();
            if viewport != "unknown" {
                sess.viewport = viewport.clone();
            }
            sess.last_seen_at = now;
            sess.last_screen = screen.clone();

            let scr = screens.entry(screen.clone()).or_insert_with(|| ScreenStats {
                screen: screen.clone(),
                ..Default::default()
            });

            let bucket = hourly.entry(hour_ts).or_insert_with(|| HourBucket {
                hour_ts,
                ..Default::default()
            });

            match kind.as_str() {
                "view" => {
                    sess.views += 1;
                    scr.views += 1;
                    bucket.views += 1;
                }
                "dwell" => {
                    let ms = ev.dwell_ms.unwrap_or(0).min(1_800_000);
                    if ms > 0 {
                        sess.total_dwell_ms = sess.total_dwell_ms.saturating_add(ms);
                        scr.total_dwell_ms = scr.total_dwell_ms.saturating_add(ms);
                        scr.dwell_samples += 1;
                    }
                }
                "move" => {
                    if let (Some(rx), Some(ry)) = (ev.x, ev.y) {
                        let key = grid_key(rx, ry);
                        if device == "mobile" {
                            *scr.mobile_move_grid.entry(key).or_insert(0) += 1;
                        } else {
                            *scr.desktop_move_grid.entry(key).or_insert(0) += 1;
                        }
                        sess.moves += 1;
                        scr.moves += 1;
                        bucket.moves += 1;
                    }
                }
                "click" | "rage_click" | "dead_click" => {
                    let x = ev.x.unwrap_or(500).min(1000);
                    let y = ev.y.unwrap_or(500).min(1000);
                    let gkey = grid_key(x, y);
                    let target_label = ev
                        .target
                        .as_deref()
                        .map(|t| sanitize_label(t, 64))
                        .filter(|s| !s.is_empty())
                        .unwrap_or_else(|| "element".to_string());

                    if kind == "click" {
                        if device == "mobile" {
                            *scr.mobile_click_grid.entry(gkey).or_insert(0) += 1;
                        } else {
                            *scr.desktop_click_grid.entry(gkey).or_insert(0) += 1;
                        }
                        sess.clicks += 1;
                        scr.clicks += 1;
                        bucket.clicks += 1;
                    } else if kind == "rage_click" {
                        sess.rage_clicks += 1;
                        scr.rage_clicks += 1;
                        bucket.rage_clicks += 1;
                    } else {
                        sess.dead_clicks += 1;
                        scr.dead_clicks += 1;
                        bucket.dead_clicks += 1;
                    }

                    if kind == "rage_click" || kind == "dead_click" {
                        if scr.rage_points.len() >= MAX_RAGE_POINTS_PER_SCREEN {
                            scr.rage_points.remove(0);
                        }
                        scr.rage_points.push(PointEvent {
                            x,
                            y,
                            target: target_label.clone(),
                            device: device.clone(),
                            kind: kind.clone(),
                            ts: now,
                        });
                        recent_friction.push_front(FrictionEvent {
                            ts: now,
                            kind: kind.clone(),
                            screen: screen.clone(),
                            device: device.clone(),
                            target: target_label.clone(),
                            x,
                            y,
                        });
                        while recent_friction.len() > MAX_RECENT_FRICTION {
                            recent_friction.pop_back();
                        }
                    }

                    if scr.targets.contains_key(&target_label)
                        || scr.targets.len() < MAX_TARGETS_PER_SCREEN
                    {
                        let tstat = scr.targets.entry(target_label.clone()).or_insert_with(|| {
                            TargetStats {
                                label: target_label.clone(),
                                ..Default::default()
                            }
                        });
                        if kind == "click" {
                            tstat.clicks += 1;
                            tstat.sum_x += x as u64;
                            tstat.sum_y += y as u64;
                        } else if kind == "rage_click" {
                            tstat.rage_clicks += 1;
                        } else {
                            tstat.dead_clicks += 1;
                        }
                    }
                }
                "scroll" => {
                    let pct = ev.scroll_pct.unwrap_or(0).min(100);
                    if pct > sess.max_scroll_pct {
                        sess.max_scroll_pct = pct;
                    }
                    match pct {
                        25 => scr.scroll25 += 1,
                        50 => scr.scroll50 += 1,
                        75 => scr.scroll75 += 1,
                        100 => scr.scroll100 += 1,
                        p if p >= 90 => scr.scroll100 += 1,
                        p if p >= 70 => scr.scroll75 += 1,
                        p if p >= 45 => scr.scroll50 += 1,
                        p if p >= 20 => scr.scroll25 += 1,
                        _ => {}
                    }
                }
                _ => {}
            }

            accepted += 1;
        }

        if accepted > 0 {
            store.updated_at = now;
            if store.hourly.len() > MAX_HOURS {
                let mut hours: Vec<u64> = store.hourly.keys().copied().collect();
                hours.sort_unstable();
                let drop_n = hours.len().saturating_sub(MAX_HOURS);
                for old_h in hours.into_iter().take(drop_n) {
                    store.hourly.remove(&old_h);
                }
            }
            AnalyticsState::save_locked(&analytics.file_path, store);
        }
    }

    (
        StatusCode::ACCEPTED,
        Json(json!({ "ok": true, "accepted": accepted })),
    )
}

fn scroll_funnel_pcts(scr: &ScreenStats) -> Value {
    let base = scr.views.max(scr.scroll25).max(1);
    let pct = |n: u64| ((n.min(base) * 100) / base) as u64;
    json!({
        "p25": pct(scr.scroll25),
        "p50": pct(scr.scroll50),
        "p75": pct(scr.scroll75),
        "p100": pct(scr.scroll100),
    })
}

pub async fn admin_get_analytics_handler(
    State(ai): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    State(analytics): State<Arc<AnalyticsState>>,
    Query(q): Query<AnalyticsQuery>,
    headers: HeaderMap,
) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    require_admin(&ai, &auth, &headers).await?;

    let filter_screen = q
        .screen
        .as_deref()
        .map(|s| sanitize_slug(s, 48))
        .filter(|s| !s.is_empty() && s != "all")
        .unwrap_or_else(|| "all".to_string());
    let filter_device = match q.device.as_deref().map(|s| s.trim().to_ascii_lowercase()).as_deref() {
        Some("desktop") => "desktop",
        Some("mobile") => "mobile",
        _ => "all",
    };

    let store = analytics.store.read().await;
    let store_bytes = std::fs::metadata(&analytics.file_path)
        .map(|m| m.len())
        .unwrap_or(0);

    // 1. Summary + device/viewport breakdowns
    let total_sessions = store.sessions.len() as u64;
    let mut desktop_sessions = 0u64;
    let mut mobile_sessions = 0u64;
    let mut viewport_counts: HashMap<String, u64> = HashMap::new();
    let mut session_dwell_sum = 0u64;
    let mut session_scroll_sum = 0u64;

    for s in store.sessions.values() {
        if s.device == "mobile" {
            mobile_sessions += 1;
        } else {
            desktop_sessions += 1;
        }
        *viewport_counts.entry(s.viewport.clone()).or_insert(0) += 1;
        session_dwell_sum = session_dwell_sum.saturating_add(s.total_dwell_ms);
        session_scroll_sum = session_scroll_sum.saturating_add(s.max_scroll_pct as u64);
    }

    let mut viewports: Vec<Value> = viewport_counts
        .into_iter()
        .map(|(label, count)| json!({ "label": label, "count": count }))
        .collect();
    viewports.sort_by(|a, b| b["count"].as_u64().cmp(&a["count"].as_u64()));
    viewports.truncate(10);
    let top_viewport = viewports
        .first()
        .and_then(|v| v["label"].as_str())
        .unwrap_or("—")
        .to_string();

    let mut total_views = 0u64;
    let mut total_clicks = 0u64;
    let mut total_moves = 0u64;
    let mut total_rage_clicks = 0u64;
    let mut total_dead_clicks = 0u64;

    let mut screens_vec: Vec<Value> = Vec::new();
    let mut available_screens: Vec<String> = store.screens.keys().cloned().collect();
    available_screens.sort();

    // Aggregated heatmap state for selected screen & device
    let mut click_map: HashMap<(usize, usize), u32> = HashMap::new();
    let mut move_map: HashMap<(usize, usize), u32> = HashMap::new();
    let mut rage_points: Vec<Value> = Vec::new();
    let mut top_targets: Vec<Value> = Vec::new();
    let mut agg_views = 0u64;
    let mut agg_s25 = 0u64;
    let mut agg_s50 = 0u64;
    let mut agg_s75 = 0u64;
    let mut agg_s100 = 0u64;

    for scr in store.screens.values() {
        total_views += scr.views;
        total_clicks += scr.clicks;
        total_moves += scr.moves;
        total_rage_clicks += scr.rage_clicks;
        total_dead_clicks += scr.dead_clicks;

        let avg_dwell = if scr.views > 0 {
            scr.total_dwell_ms / scr.views.max(1)
        } else {
            scr.total_dwell_ms / scr.dwell_samples.max(1)
        };

        screens_vec.push(json!({
            "screen": scr.screen,
            "views": scr.views,
            "clicks": scr.clicks,
            "moves": scr.moves,
            "rageClicks": scr.rage_clicks,
            "deadClicks": scr.dead_clicks,
            "avgDwellMs": avg_dwell,
            "scrollFunnel": scroll_funnel_pcts(scr),
        }));

        if filter_screen == "all" || filter_screen == scr.screen {
            agg_views += scr.views;
            agg_s25 += scr.scroll25;
            agg_s50 += scr.scroll50;
            agg_s75 += scr.scroll75;
            agg_s100 += scr.scroll100;

            if filter_device == "all" || filter_device == "desktop" {
                merge_grid(&mut click_map, &scr.desktop_click_grid);
                merge_grid(&mut move_map, &scr.desktop_move_grid);
            }
            if filter_device == "all" || filter_device == "mobile" {
                merge_grid(&mut click_map, &scr.mobile_click_grid);
                merge_grid(&mut move_map, &scr.mobile_move_grid);
            }

            for pt in &scr.rage_points {
                if filter_device == "all" || filter_device == pt.device {
                    rage_points.push(json!({
                        "x": pt.x,
                        "y": pt.y,
                        "target": pt.target,
                        "device": pt.device,
                        "kind": pt.kind,
                        "screen": scr.screen,
                        "ts": pt.ts,
                    }));
                }
            }

            for tgt in scr.targets.values() {
                let denom = tgt.clicks.max(1);
                top_targets.push(json!({
                    "label": tgt.label,
                    "screen": scr.screen,
                    "clicks": tgt.clicks,
                    "rageClicks": tgt.rage_clicks,
                    "deadClicks": tgt.dead_clicks,
                    "avgX": (tgt.sum_x / denom),
                    "avgY": (tgt.sum_y / denom),
                }));
            }
        }
    }

    screens_vec.sort_by(|a, b| {
        b["views"]
            .as_u64()
            .cmp(&a["views"].as_u64())
            .then_with(|| b["clicks"].as_u64().cmp(&a["clicks"].as_u64()))
    });

    top_targets.sort_by(|a, b| {
        (b["clicks"].as_u64().unwrap_or(0) + b["rageClicks"].as_u64().unwrap_or(0) * 3).cmp(
            &(a["clicks"].as_u64().unwrap_or(0) + a["rageClicks"].as_u64().unwrap_or(0) * 3),
        )
    });
    top_targets.truncate(25);

    rage_points.sort_by(|a, b| b["ts"].as_u64().cmp(&a["ts"].as_u64()));
    rage_points.truncate(120);

    let max_click = click_map.values().copied().max().unwrap_or(0);
    let max_move = move_map.values().copied().max().unwrap_or(0);
    let click_cells: Vec<Value> = click_map
        .into_iter()
        .map(|((c, r), w)| json!([c, r, w]))
        .collect();
    let move_cells: Vec<Value> = move_map
        .into_iter()
        .map(|((c, r), w)| json!([c, r, w]))
        .collect();

    let agg_base = agg_views.max(agg_s25).max(1);
    let agg_pct = |n: u64| ((n.min(agg_base) * 100) / agg_base) as u64;

    let mut hourly_vec: Vec<HourBucket> = store.hourly.values().cloned().collect();
    hourly_vec.sort_by_key(|h| h.hour_ts);
    if hourly_vec.len() > 48 {
        let skip = hourly_vec.len() - 48;
        hourly_vec = hourly_vec.into_iter().skip(skip).collect();
    }

    let recent_friction: Vec<FrictionEvent> = store
        .recent_friction
        .iter()
        .filter(|ev| {
            (filter_screen == "all" || ev.screen == filter_screen)
                && (filter_device == "all" || ev.device == filter_device)
        })
        .take(40)
        .cloned()
        .collect();

    let avg_dwell_ms = if total_sessions > 0 {
        session_dwell_sum / total_sessions
    } else {
        0
    };
    let avg_scroll_pct = if total_sessions > 0 {
        session_scroll_sum / total_sessions
    } else {
        0
    };

    Ok(Json(json!({
        "ok": true,
        "summary": {
            "totalSessions": total_sessions,
            "desktopSessions": desktop_sessions,
            "mobileSessions": mobile_sessions,
            "topViewport": top_viewport,
            "totalViews": total_views,
            "totalClicks": total_clicks,
            "totalMoves": total_moves,
            "totalRageClicks": total_rage_clicks,
            "totalDeadClicks": total_dead_clicks,
            "avgDwellMs": avg_dwell_ms,
            "avgScrollPct": avg_scroll_pct,
            "updatedAt": store.updated_at,
            "storeBytes": store_bytes,
        },
        "availableScreens": available_screens,
        "screens": screens_vec,
        "topTargets": top_targets,
        "devices": {
            "desktop": desktop_sessions,
            "mobile": mobile_sessions,
            "viewports": viewports,
        },
        "hourly": hourly_vec,
        "recentFriction": recent_friction,
        "heatmap": {
            "cols": GRID_COLS,
            "rows": GRID_ROWS,
            "screen": filter_screen,
            "device": filter_device,
            "maxClick": max_click,
            "maxMove": max_move,
            "clickCells": click_cells,
            "moveCells": move_cells,
            "ragePoints": rage_points,
            "scrollReach": {
                "p25": agg_pct(agg_s25),
                "p50": agg_pct(agg_s50),
                "p75": agg_pct(agg_s75),
                "p100": agg_pct(agg_s100),
            },
        }
    })))
}

pub async fn admin_clear_analytics_handler(
    State(ai): State<Arc<AiState>>,
    State(auth): State<Arc<AuthState>>,
    State(analytics): State<Arc<AnalyticsState>>,
    headers: HeaderMap,
) -> Result<Json<Value>, (StatusCode, Json<Value>)> {
    require_admin(&ai, &auth, &headers).await?;
    {
        let mut store = analytics.store.write().await;
        *store = AnalyticsStore::default();
        store.updated_at = now_secs();
        AnalyticsState::save_locked(&analytics.file_path, &store);
    }
    Ok(Json(json!({ "ok": true, "cleared": true })))
}
