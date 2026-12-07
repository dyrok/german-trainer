/**
 * Client-side Mentor Firewall & Parameter Guard.
 * Mirrors the server's 16-tool allowlist, blocks admin/destructive escalation,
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
]);

export const ALLOWED_TABS = ["learn", "practice", "review", "tutor", "profile", "manage"];
export const ALLOWED_PRACTICE_TABS = ["labs", "cpplab", "code100", "quizzes", "flashcards", "glossary"];
export const ALLOWED_SUBJECTS = [
  "dsa",
  "placepredict",
  "lru",
  "ml",
  "ai",
  "sepm",
  "german",
  "react",
  "aptitude",
];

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
  return { toolCalls: 0, navigations: 0, maxToolCalls: 3, maxNavigations: 1 };
}

export function validateToolCall(name, rawArgs, budget) {
  if (!ALLOWED_MENTOR_TOOLS.has(name)) {
    return { ok: false, error: `Tool "${sanitizeText(name, 40)}" is not permitted.` };
  }
  if (!rawArgs || typeof rawArgs !== "object" || Array.isArray(rawArgs)) {
    return { ok: false, error: "Tool arguments must be an object." };
  }
  if (budget) {
    if (budget.toolCalls >= budget.maxToolCalls) {
      return { ok: false, error: "Per-turn tool limit reached (max 3 actions)." };
    }
    if (NAVIGATION_TOOLS.has(name) && budget.navigations >= budget.maxNavigations) {
      return { ok: false, error: "Navigation limit reached for this turn (max 1 page open)." };
    }
  }

  switch (name) {
    case "navigate_tab": {
      const tab = String(rawArgs.tab || "").trim().toLowerCase();
      if (tab === "admin") {
        return { ok: false, error: "Mentor cannot access the Admin tab." };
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
          error: `practiceTab must be one of: ${ALLOWED_PRACTICE_TABS.join(", ")}.`,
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
      if (!query) return { ok: false, error: "Provide visualizerId or topic query." };
      return { ok: true, args: { query } };
    }

    case "open_lesson": {
      const query = sanitizeText(rawArgs.lessonId || rawArgs.query || "", 100);
      if (!query) return { ok: false, error: "Provide lessonId or topic query." };
      return { ok: true, args: { query } };
    }

    case "open_unit_guidebook": {
      const query = sanitizeText(rawArgs.unitId || rawArgs.query || "", 80);
      if (!query) return { ok: false, error: "Provide unitId or unit title." };
      return { ok: true, args: { query } };
    }

    case "open_code100_problem": {
      const query = sanitizeText(rawArgs.problemId || rawArgs.query || "", 100);
      if (!query) return { ok: false, error: "Provide problemId or problem title/pattern." };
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

    default:
      return { ok: false, error: "Unsupported tool." };
  }
}

export function consumeBudget(name, budget) {
  if (!budget) return;
  budget.toolCalls += 1;
  if (NAVIGATION_TOOLS.has(name)) budget.navigations += 1;
}
