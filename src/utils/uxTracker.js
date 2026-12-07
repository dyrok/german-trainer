/**
 * Privacy-Safe Zero-PII Client UX Telemetry Tracker.
 * Collects throttled cursor movement attention, clicks, rage clicks, dead clicks,
 * scroll depth milestones, active dwell time, and viewports without recording
 * emails, names, passwords, keystrokes, input values, or admin screens.
 */

import { apiUrl } from "./aiMentorApi.js";

const SESSION_KEY = "algolingo_ux_sid_v1";
const FLUSH_INTERVAL_MS = 5000;
const MAX_BUFFER = 40;
const MOVE_THROTTLE_MS = 140;
const MOVE_MIN_DIST_PX = 14;
const SCROLL_THROTTLE_MS = 300;
const RAGE_WINDOW_MS = 750;
const RAGE_RADIUS_PX = 36;
const RAGE_COOLDOWN_MS = 1200;

let initialized = false;
let currentScreen = "learn";
let screenEnterTs = Date.now();
let buffer = [];
let flushTimer = null;
let lastMoveTs = 0;
let lastMoveX = -999;
let lastMoveY = -999;
let lastScrollCheckTs = 0;
let reachedScrollMilestones = new Set();
let recentClicks = [];
let lastRageTs = 0;

function getSessionId() {
  try {
    if (typeof window === "undefined") return "";
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID().replace(/-/g, "").slice(0, 20)
          : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `${Date.now().toString(36)}anon`;
  }
}

function getDeviceInfo() {
  if (typeof window === "undefined") return { device: "desktop", viewport: "1280x800" };
  const w = Math.max(240, Math.round(window.innerWidth || 1280));
  const h = Math.max(240, Math.round(window.innerHeight || 800));
  return {
    device: w < 768 ? "mobile" : "desktop",
    viewport: `${w}x${h}`,
  };
}

function isExcludedScreen(scr) {
  const s = String(scr || "").toLowerCase();
  return !s || s === "admin" || s.startsWith("admin:");
}

function normCoords(clientX, clientY) {
  if (typeof window === "undefined") return { x: 500, y: 500 };
  const w = Math.max(1, window.innerWidth || 1);
  const h = Math.max(1, window.innerHeight || 1);
  const x = Math.max(0, Math.min(1000, Math.round((clientX / w) * 1000)));
  const y = Math.max(0, Math.min(1000, Math.round((clientY / h) * 1000)));
  return { x, y };
}

function resolveSafeTargetLabel(el) {
  if (!el || typeof el.closest !== "function") return "canvas";
  // Never inspect text or attributes inside password / text / code input elements
  if (el.closest('input, textarea, [contenteditable="true"], .cm-editor')) {
    return el.closest(".cm-editor") ? "code-editor" : "input";
  }

  const mentorNode = el.closest("[data-mentor-target]");
  if (mentorNode) {
    return String(mentorNode.getAttribute("data-mentor-target") || "").slice(0, 48);
  }

  const testIdNode = el.closest("[data-testid]");
  if (testIdNode) {
    return String(testIdNode.getAttribute("data-testid") || "").slice(0, 48);
  }

  const interactive = el.closest(
    'button, a, select, summary, [role="button"], [role="tab"], [role="menuitem"], label'
  );
  if (interactive) {
    const aria = interactive.getAttribute("aria-label");
    if (aria) return aria.trim().slice(0, 48);
    const txt = (interactive.innerText || interactive.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
    if (txt) return txt.slice(0, 40);
    return interactive.tagName.toLowerCase();
  }

  const tag = (el.tagName || "div").toLowerCase();
  return tag === "svg" || tag === "path" || tag === "rect" || tag === "circle" ? "diagram" : tag;
}

function isInteractiveElement(el) {
  if (!el || typeof el.closest !== "function") return false;
  return Boolean(
    el.closest(
      'button, a, input, select, textarea, label, summary, [role="button"], [role="tab"], [role="slider"], [tabindex], [data-mentor-target], .cm-editor, canvas'
    )
  );
}

function enqueue(ev) {
  if (isExcludedScreen(ev.screen)) return;
  buffer.push(ev);
  if (buffer.length >= MAX_BUFFER) {
    flush(false);
  }
}

function flush(useBeacon = false) {
  if (!buffer.length || typeof window === "undefined") return;
  const sid = getSessionId();
  if (!sid) {
    buffer = [];
    return;
  }
  const { device, viewport } = getDeviceInfo();
  const payload = JSON.stringify({
    sessionId: sid,
    device,
    viewport,
    events: buffer.splice(0, 100),
  });
  const url = apiUrl("/api/analytics/ingest");

  try {
    if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

function recordDwell() {
  if (isExcludedScreen(currentScreen)) return;
  const now = Date.now();
  const elapsed = now - screenEnterTs;
  screenEnterTs = now;
  if (elapsed >= 800 && elapsed <= 1_800_000) {
    enqueue({ kind: "dwell", screen: currentScreen, dwellMs: elapsed });
  }
}

export function setUxScreen(nextScreen) {
  const clean = String(nextScreen || "learn").trim().toLowerCase().slice(0, 48);
  if (clean === currentScreen) return;
  if (initialized && !isExcludedScreen(currentScreen)) {
    recordDwell();
  }
  currentScreen = clean;
  screenEnterTs = Date.now();
  reachedScrollMilestones = new Set();
  recentClicks = [];
  if (initialized && !isExcludedScreen(clean)) {
    enqueue({ kind: "view", screen: clean });
  }
}

export function initUxTracker(initialScreen = "learn") {
  if (typeof window === "undefined" || initialized) return () => {};
  initialized = true;
  currentScreen = String(initialScreen || "learn").trim().toLowerCase().slice(0, 48);
  screenEnterTs = Date.now();
  if (!isExcludedScreen(currentScreen)) {
    enqueue({ kind: "view", screen: currentScreen });
  }

  const onPointerMove = (e) => {
    if (isExcludedScreen(currentScreen) || document.hidden) return;
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    const now = Date.now();
    if (now - lastMoveTs < MOVE_THROTTLE_MS) return;
    const dx = e.clientX - lastMoveX;
    const dy = e.clientY - lastMoveY;
    if (dx * dx + dy * dy < MOVE_MIN_DIST_PX * MOVE_MIN_DIST_PX) return;
    lastMoveTs = now;
    lastMoveX = e.clientX;
    lastMoveY = e.clientY;
    const { x, y } = normCoords(e.clientX, e.clientY);
    enqueue({ kind: "move", screen: currentScreen, x, y });
  };

  const onClick = (e) => {
    if (isExcludedScreen(currentScreen) || document.hidden) return;
    // Ignore synthetic/zero-coord keyboard clicks when detecting spatial heat
    if (e.clientX === 0 && e.clientY === 0 && e.detail === 0) return;
    const now = Date.now();
    const { x, y } = normCoords(e.clientX, e.clientY);
    const target = resolveSafeTargetLabel(e.target);

    enqueue({ kind: "click", screen: currentScreen, x, y, target });

    // Rage click detection (>= 3 rapid clicks within 750ms & 36px radius)
    recentClicks = recentClicks.filter((c) => now - c.ts <= RAGE_WINDOW_MS);
    recentClicks.push({ ts: now, cx: e.clientX, cy: e.clientY });
    if (recentClicks.length >= 3 && now - lastRageTs > RAGE_COOLDOWN_MS) {
      const origin = recentClicks[0];
      const maxDist = recentClicks.reduce(
        (mx, c) => Math.max(mx, Math.hypot(c.cx - origin.cx, c.cy - origin.cy)),
        0
      );
      if (maxDist <= RAGE_RADIUS_PX) {
        lastRageTs = now;
        enqueue({ kind: "rage_click", screen: currentScreen, x, y, target });
      }
    }

    // Dead click detection on non-interactive surfaces (skip modals/backdrops)
    if (!isInteractiveElement(e.target)) {
      enqueue({ kind: "dead_click", screen: currentScreen, x, y, target });
    }
  };

  const onScroll = () => {
    if (isExcludedScreen(currentScreen) || document.hidden) return;
    const now = Date.now();
    if (now - lastScrollCheckTs < SCROLL_THROTTLE_MS) return;
    lastScrollCheckTs = now;
    const doc = document.documentElement;
    const scrollable = Math.max(0, (doc.scrollHeight || 0) - (window.innerHeight || 0));
    const pct = scrollable > 20 ? Math.min(100, Math.round((window.scrollY / scrollable) * 100)) : 100;
    for (const m of [25, 50, 75, 100]) {
      if (pct >= m && !reachedScrollMilestones.has(m)) {
        reachedScrollMilestones.add(m);
        enqueue({ kind: "scroll", screen: currentScreen, scrollPct: m });
      }
    }
  };

  const onVisibility = () => {
    if (document.hidden) {
      recordDwell();
      flush(true);
    } else {
      screenEnterTs = Date.now();
    }
  };

  const onPageHide = () => {
    recordDwell();
    flush(true);
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("click", onClick, { passive: true, capture: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onPageHide);
  flushTimer = window.setInterval(() => flush(false), FLUSH_INTERVAL_MS);

  return () => {
    initialized = false;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("click", onClick, { capture: true });
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onPageHide);
    if (flushTimer) clearInterval(flushTimer);
    flushTimer = null;
    recordDwell();
    flush(true);
  };
}
