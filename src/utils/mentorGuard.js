/**
 * Client-side Mentor Firewall & Parameter Guard.
 * Mirrors the server's 19-tool allowlist, blocks admin/destructive escalation,
 * bounds budgets per turn, and sanitizes untrusted study data returned to the LLM.
 */

export const ALLOWED_MENTOR_TOOLS = new Set([
  "navigate_tab",
  "switch_subject",
  "open_visualizer",
  "open_lesson",
  "open_unit_guidebook",
  "open_code100_problem",
  "open_cpp_sandbox",
  "set_ui_preferences",
  "lookup_reference",
  "recommend_next_step",
  "list_catalog",
  "get_stats",
  "list_cards",
  "add_flashcards",
  "start_study",
  "create_quiz",
  "point_to_element",
  "control_animation",
  "click_ui_control",
  "mock_viva",
  "trace_edit_distance",
  "make_study_plan",
  "open_prep_notes",
  "open_project_workspace",
]);

export const ALLOWED_TABS = ["learn", "practice", "review", "tutor", "profile", "manage"];
export const PREP_SUBJECT_IDS = ["s2_sepm", "s2_ml", "s2_ai", "s2_dsa2"];
export const ALLOWED_PRACTICE_TABS = ["labs", "cpplab", "code100", "quizzes", "flashcards", "glossary"];
export const ALLOWED_SUBJECTS = [
  "dsa",
  "placepredict",
  "lru",
  "s2_sepm",
  "s2_ml",
  "s2_ai",
  "s2_dsa2",
  "ml",
  "ai",
  "sepm",
  "german",
  "react",
  "aptitude",
];

export const ALLOWED_UI_TARGETS = [
  "viz-stage",
  "viz-play-pause",
  "viz-step-next",
  "viz-step-prev",
  "viz-reset",
  "viz-code-panel",
  "viz-toggle-code",
  "viz-narration",
  "story-anim",
  "story-play-pause",
  "story-step-next",
  "story-step-prev",
  "cpp-editor",
  "cpp-run-btn",
  "cpp-sim-player",
  "next-lesson-card",
  "start-next-lesson",
  "pattern-compass",
  "open-pattern-compass",
  "practice-tabs",
  "course-switcher",
  "daily-goal",
];

export const ALLOWED_CLICK_TARGETS = [
  "viz-play-pause",
  "viz-step-next",
  "viz-step-prev",
  "viz-reset",
  "viz-toggle-code",
  "story-play-pause",
  "story-step-next",
  "story-step-prev",
  "cpp-run-btn",
  "start-next-lesson",
  "open-pattern-compass",
];

const ALLOWED_UI_TARGET_SET = new Set(ALLOWED_UI_TARGETS);
const ALLOWED_CLICK_TARGET_SET = new Set(ALLOWED_CLICK_TARGETS);

const NAVIGATION_TOOLS = new Set([
  "navigate_tab",
  "switch_subject",
  "open_visualizer",
  "open_lesson",
  "open_unit_guidebook",
  "open_code100_problem",
  "open_cpp_sandbox",
  "start_study",
  "create_quiz",
  "open_prep_notes",
  "open_project_workspace",
]);

export function sanitizeText(value, maxLen = 280) {
  let s = String(value ?? "");
  // Strip invisible/BiDi chars
  s = s.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g, "");
  // Strip raw HTML tags & JS scheme fragments
  s = s.replace(/<\/?script[^>]*>/gi, "").replace(/javascript:/gi, "");
  // Neutralize prompt delimiters that could escape tool/student boundaries
  s = s
    .replace(/<\/student_message>/gi, "[/student_message]")
    .replace(/<student_message>/gi, "[student_message]")
    .replace(/<\/tool_data>/gi, "[/tool_data]")
    .replace(/<tool_data/gi, "[tool_data")
    .replace(/<\|im_start\|>/gi, "[im_start]")
    .replace(/<\|im_end\|>/gi, "[im_end]")
    .replace(/<\|system\|>/gi, "[system]");
  s = s.replace(/\s+/g, " ").trim();
  if (s.length > maxLen) return s.slice(0, maxLen);
  return s;
}

export function sanitizeToolOutput(value, depth = 0) {
  if (depth > 4) return "[truncated]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return sanitizeText(value, 320);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) {
    return value.slice(0, 30).map((item) => sanitizeToolOutput(item, depth + 1));
  }
  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value).slice(0, 24)) {
      out[sanitizeText(k, 48)] = sanitizeToolOutput(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

export function createTurnBudget() {
  return { toolCalls: 0, navigations: 0, maxToolCalls: 4, maxNavigations: 1 };
}

export function validateToolCall(name, rawArgs, budget) {
  if (!ALLOWED_MENTOR_TOOLS.has(name)) {
    return { ok: false, error: `Action "${sanitizeText(name, 40)}" is not available.` };
  }
  if (!rawArgs || typeof rawArgs !== "object" || Array.isArray(rawArgs)) {
    return { ok: false, error: "Action parameters must be an object." };
  }
  if (budget) {
    if (budget.toolCalls >= budget.maxToolCalls) {
      return { ok: false, error: "Turn action limit reached." };
    }
    if (NAVIGATION_TOOLS.has(name) && budget.navigations >= budget.maxNavigations) {
      return { ok: false, error: "One screen transition allowed per turn." };
    }
  }

  switch (name) {
    case "navigate_tab": {
      const tab = String(rawArgs.tab || "").trim().toLowerCase();
      if (tab === "admin") {
        return { ok: false, error: "Admin settings are restricted to signed-in admins." };
      }
      if (!ALLOWED_TABS.includes(tab)) {
        return { ok: false, error: `Tab must be one of: ${ALLOWED_TABS.join(", ")}.` };
      }
      const practiceTab = rawArgs.practiceTab
        ? String(rawArgs.practiceTab).trim().toLowerCase()
        : undefined;
      if (practiceTab && !ALLOWED_PRACTICE_TABS.includes(practiceTab)) {
        return {
          ok: false,
          error: `Practice section must be one of: ${ALLOWED_PRACTICE_TABS.join(", ")}.`,
        };
      }
      return { ok: true, args: { tab, practiceTab } };
    }

    case "switch_subject": {
      const subject = String(rawArgs.subject || "").trim().toLowerCase();
      if (!ALLOWED_SUBJECTS.includes(subject)) {
        return { ok: false, error: `Unknown course "${sanitizeText(subject, 30)}".` };
      }
      return { ok: true, args: { subject } };
    }

    case "open_visualizer": {
      const query = sanitizeText(rawArgs.visualizerId || rawArgs.query || "", 80);
      if (!query) return { ok: false, error: "Provide a visual lab ID or topic." };
      return { ok: true, args: { query } };
    }

    case "open_lesson": {
      const query = sanitizeText(rawArgs.lessonId || rawArgs.query || "", 100);
      if (!query) return { ok: false, error: "Provide a lesson ID or topic." };
      return { ok: true, args: { query } };
    }

    case "open_unit_guidebook": {
      const query = sanitizeText(rawArgs.unitId || rawArgs.query || "", 80);
      if (!query) return { ok: false, error: "Provide a unit ID or unit title." };
      return { ok: true, args: { query } };
    }

    case "open_code100_problem": {
      const query = sanitizeText(rawArgs.problemId || rawArgs.query || "", 100);
      if (!query) return { ok: false, error: "Provide a problem ID or topic." };
      return { ok: true, args: { query } };
    }

    case "open_cpp_sandbox": {
      const query = sanitizeText(rawArgs.presetId || rawArgs.query || "", 80);
      return { ok: true, args: { query: query || "sim-two-pointers" } };
    }

    case "set_ui_preferences": {
      const dark = typeof rawArgs.dark === "boolean" ? rawArgs.dark : undefined;
      const sound = typeof rawArgs.sound === "boolean" ? rawArgs.sound : undefined;
      const unlimitedHearts =
        typeof rawArgs.unlimitedHearts === "boolean" ? rawArgs.unlimitedHearts : undefined;
      if (dark === undefined && sound === undefined && unlimitedHearts === undefined) {
        return { ok: false, error: "Provide at least one preference flag (dark, sound, unlimitedHearts)." };
      }
      return { ok: true, args: { dark, sound, unlimitedHearts } };
    }

    case "lookup_reference": {
      const query = sanitizeText(rawArgs.query || "", 100);
      if (!query) return { ok: false, error: "Provide a term, unit, pattern, or formula query." };
      const kind = ["all", "glossary", "pattern", "unit", "formula"].includes(rawArgs.kind)
        ? rawArgs.kind
        : "all";
      return { ok: true, args: { query, kind } };
    }

    case "recommend_next_step":
    case "get_stats":
      return { ok: true, args: {} };

    case "list_catalog": {
      const category = [
        "all",
        "visualizers",
        "presets",
        "units",
        "courses",
        "patterns",
        "formulas",
      ].includes(rawArgs.category)
        ? rawArgs.category
        : "all";
      return { ok: true, args: { category } };
    }

    case "list_cards": {
      const query = sanitizeText(rawArgs.query || "", 80);
      const limit = Math.min(25, Math.max(1, Number(rawArgs.limit) || 12));
      return { ok: true, args: { query, limit } };
    }

    case "add_flashcards": {
      const list = Array.isArray(rawArgs.cards) ? rawArgs.cards.slice(0, 10) : [];
      const cleaned = list
        .filter((c) => c && typeof c.front === "string" && typeof c.back === "string")
        .map((c) => ({
          front: sanitizeText(c.front, 240),
          back: sanitizeText(c.back, 360),
        }))
        .filter((c) => c.front && c.back);
      if (!cleaned.length) return { ok: false, error: "Provide 1..10 valid {front, back} flashcards." };
      const deck = sanitizeText(rawArgs.deck || "Mentor Cards", 48) || "Mentor Cards";
      return { ok: true, args: { cards: cleaned, deck } };
    }

    case "start_study": {
      const mode = rawArgs.mode === "cram" ? "cram" : "due";
      return { ok: true, args: { mode } };
    }

    case "create_quiz": {
      const count = Math.min(12, Math.max(3, Number(rawArgs.count) || 6));
      const perChapter = Math.min(3, Math.max(1, Number(rawArgs.perChapter) || 2));
      const topic = sanitizeText(rawArgs.topic || "", 120);
      const chapters = Array.isArray(rawArgs.chapters)
        ? rawArgs.chapters.slice(0, 8).map((c) => sanitizeText(c, 60)).filter(Boolean)
        : undefined;
      const allChapters = Boolean(rawArgs.allChapters);
      const save = Boolean(rawArgs.save);
      const name = sanitizeText(rawArgs.name || "", 60);
      return { ok: true, args: { count, perChapter, topic, chapters, allChapters, save, name } };
    }

    case "point_to_element": {
      const target = String(rawArgs.target || "").trim();
      if (!ALLOWED_UI_TARGET_SET.has(target)) {
        return {
          ok: false,
          error: `Target must be one of the safe screen anchors: ${ALLOWED_UI_TARGETS.join(", ")}.`,
        };
      }
      const callout =
        sanitizeText(rawArgs.callout || "", 140) || "Look right here on your screen.";
      return { ok: true, args: { target, callout } };
    }

    case "control_animation": {
      const action = String(rawArgs.action || "").trim().toLowerCase();
      const allowedActions = ["play", "pause", "toggle", "step_next", "step_prev", "reset", "seek"];
      if (!allowedActions.includes(action)) {
        return { ok: false, error: `Action must be one of: ${allowedActions.join(", ")}.` };
      }
      const step =
        rawArgs.step !== undefined && Number.isFinite(Number(rawArgs.step))
          ? Math.max(0, Math.min(60, Math.floor(Number(rawArgs.step))))
          : undefined;
      const speed = [0.5, 1, 2].includes(Number(rawArgs.speed)) ? Number(rawArgs.speed) : undefined;
      const kind = ["auto", "viz", "story", "cpp"].includes(rawArgs.kind) ? rawArgs.kind : "auto";
      return { ok: true, args: { action, step, speed, kind } };
    }

    case "click_ui_control": {
      const target = String(rawArgs.target || "").trim();
      if (!ALLOWED_CLICK_TARGET_SET.has(target)) {
        return {
          ok: false,
          error: `Only safe study controls may be clicked: ${ALLOWED_CLICK_TARGETS.join(", ")}.`,
        };
      }
      const note = sanitizeText(rawArgs.note || "", 100);
      return { ok: true, args: { target, note } };
    }

    case "mock_viva": {
      const action = ["start", "next", "stop"].includes(rawArgs.action) ? rawArgs.action : "start";
      const count = Math.min(10, Math.max(3, Math.round(Number(rawArgs.count)) || 6));
      return { ok: true, args: { action, count } };
    }

    case "trace_edit_distance": {
      const a = typeof rawArgs.a === "string" ? rawArgs.a : typeof rawArgs.from === "string" ? rawArgs.from : null;
      const b = typeof rawArgs.b === "string" ? rawArgs.b : typeof rawArgs.to === "string" ? rawArgs.to : null;
      if (a === null || b === null) return { ok: false, error: "Provide the two strings to compare (a and b)." };
      if (Array.from(a).length > 40 || Array.from(b).length > 40) {
        return { ok: false, error: "Use strings of at most 40 characters." };
      }
      const cost = (value, fallback) => {
        if (value === undefined || value === null || value === "") return fallback;
        const n = Number(value);
        return Number.isInteger(n) && n >= 0 && n <= 100000 ? n : NaN;
      };
      const insertCost = cost(rawArgs.insertCost, 1);
      const deleteCost = cost(rawArgs.deleteCost, 1);
      const substituteCost = cost(rawArgs.substituteCost, 1);
      if ([insertCost, deleteCost, substituteCost].some(Number.isNaN)) {
        return { ok: false, error: "Costs must be whole numbers from 0 to 100000." };
      }
      return { ok: true, args: { a: a.replace(/[\u0000-\u001F\u007F]/g, " "), b: b.replace(/[\u0000-\u001F\u007F]/g, " "), insertCost, deleteCost, substituteCost } };
    }

    case "make_study_plan": {
      const hoursLeft = Number(rawArgs.hoursLeft);
      const examAt = sanitizeText(rawArgs.examAt || "", 40);
      if (!(hoursLeft > 0) && !examAt) {
        return { ok: false, error: "Provide hoursLeft or examAt (local time, like 2026-12-12T09:00)." };
      }
      const subjects = Array.isArray(rawArgs.subjects)
        ? rawArgs.subjects.map((s) => String(s).trim().toLowerCase()).filter((s) => ALLOWED_SUBJECTS.includes(s)).slice(0, 4)
        : [];
      return { ok: true, args: { hoursLeft: hoursLeft > 0 ? Math.min(hoursLeft, 24 * 14) : undefined, examAt, subjects } };
    }

    case "open_prep_notes": {
      const subject = String(rawArgs.subject || "").trim().toLowerCase();
      if (subject && !PREP_SUBJECT_IDS.includes(subject)) {
        return { ok: false, error: `Prep notes exist for: ${PREP_SUBJECT_IDS.join(", ")}.` };
      }
      return { ok: true, args: { subject } };
    }

    case "open_project_workspace":
      return { ok: true, args: {} };

    default:
      return { ok: false, error: "Unsupported action." };
  }
}

export function consumeBudget(name, budget) {
  if (!budget) return;
  budget.toolCalls += 1;
  if (NAVIGATION_TOOLS.has(name)) budget.navigations += 1;
}
