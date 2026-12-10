/**
 * 24 Website-Control, Live Animation/Pointer, Reference Lookup, Exam-Prep & Study Tools for AlgoLingo's Mentor Avatar.
 * All names match server/cpp-lab-rs/src/prompt_guard.rs ALLOWED_MENTOR_TOOLS verbatim.
 */

import { VISUALIZER_LABELS } from "../components/visualizers/visualizerMeta.js";
import { GLOSSARY, APTITUDE_FORMULAS } from "../data.js";
import { DSA_SECTIONS, CPP_BASICS_SECTION } from "../data/dsaCurriculum.js";
import { UNIT_MENTOR_META, LEETCODE_PATTERN_COMPASS, LINKED_PROBLEM_LABELS } from "../data/mentorRoadmap.js";
import {
  ALLOWED_TABS,
  ALLOWED_PRACTICE_TABS,
  ALLOWED_SUBJECTS,
  ALLOWED_UI_TARGETS,
  ALLOWED_CLICK_TARGETS,
  PREP_SUBJECT_IDS,
  validateToolCall,
  consumeBudget,
  sanitizeToolOutput,
} from "./mentorGuard.js";
import { controlAnimation, getVisibleMentorTargets } from "./animationBus.js";
import { traceEditDistance, explainTotal, EDIT_LIMITS } from "./mentorEditDistance.js";
import { buildVivaBank, buildStudyPlan, hasPrepNotes } from "./mentorStudy.js";

const SANDBOX_CATALOG = [
  { id: "sim-two-pointers", title: "Two Pointers Target Sum", category: "Module I" },
  { id: "sim-binary-search", title: "Binary Search Halving", category: "Unit 2" },
  { id: "sim-insertion-sort", title: "Insertion Sort Shifts", category: "Unit 3" },
  { id: "sim-stack-queue", title: "Stack & Queue LIFO vs FIFO", category: "Unit 4" },
  { id: "sim-linked-list", title: "Linked List Reversal & Cycle Guard", category: "Module II" },
  { id: "sim-bst-insert", title: "BST Insertion & Inorder Walk", category: "Module III" },
  { id: "sim-hash-map", title: "Hash Map Complement Lookup", category: "Module IV" },
  { id: "sim-graph-bfs", title: "Graph BFS Layer Wave", category: "Module V" },
  { id: "sim-deque", title: "Deque Sliding Window Max", category: "04 · Deque" },
  { id: "sim-trie", title: "Trie Autocomplete Prefix Walk", category: "11 · Trie" },
  { id: "sim-union-find", title: "Disjoint Set (Union-Find)", category: "11 · DSU" },
  { id: "sim-bloom-filter", title: "Bloom Filter Bit Probes", category: "11 · Bloom" },
  { id: "sim-lru-cache", title: "O(1) LRU Cache Eviction", category: "11 · LRU" },
  { id: "sim-blank", title: "Blank C++17 Sandbox", category: "Free Play" },
];

const CLICK_LABELS = {
  "viz-play-pause": "Toggled Play / Pause",
  "viz-step-next": "Stepped forward",
  "viz-step-prev": "Stepped back",
  "viz-reset": "Reset animation",
  "viz-toggle-code": "Toggled C++ trace panel",
  "story-play-pause": "Toggled story playback",
  "story-step-next": "Stepped story forward",
  "story-step-prev": "Stepped story back",
  "cpp-run-btn": "Running C++ simulation",
  "start-next-lesson": "Starting next lesson",
  "open-pattern-compass": "Toggled Roadmap & Patterns",
};

const TARGET_LABELS = {
  "viz-stage": "Visual stage",
  "viz-play-pause": "Play / Pause control",
  "viz-step-next": "Next step button",
  "viz-step-prev": "Previous step button",
  "viz-reset": "Reset button",
  "viz-code-panel": "C++ trace panel",
  "viz-toggle-code": "Show / Hide code toggle",
  "viz-narration": "Step narration",
  "story-anim": "Story animation",
  "story-play-pause": "Story Play / Pause",
  "story-step-next": "Story Next step",
  "story-step-prev": "Story Previous step",
  "cpp-editor": "C++ code editor",
  "cpp-run-btn": "Compile & Simulate button",
  "cpp-sim-player": "C++ trace player",
  "next-lesson-card": "Next guided lesson card",
  "start-next-lesson": "Continue lesson button",
  "pattern-compass": "Pattern Compass",
  "open-pattern-compass": "How Everything Connects button",
  "practice-tabs": "Practice section tabs",
  "course-switcher": "Course switcher",
  "daily-goal": "Daily goal progress",
};

export const MENTOR_TOOLS = [
  {
    type: "function",
    function: {
      name: "navigate_tab",
      description: "Open a top-level AlgoLingo tab or DSA Practice subtab.",
      parameters: {
        type: "object",
        properties: {
          tab: { type: "string", enum: ALLOWED_TABS },
          practiceTab: { type: "string", enum: ALLOWED_PRACTICE_TABS },
        },
        required: ["tab"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "switch_subject",
      description: "Switch the active course/subject across all 9 AlgoLingo tracks.",
      parameters: {
        type: "object",
        properties: {
          subject: { type: "string", enum: ALLOWED_SUBJECTS },
        },
        required: ["subject"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "open_visualizer",
      description: "Open one of the 26 interactive visual labs by ID (e.g. twopointer, slidingwindow, treebst, graphalgo, trie, unionfind, promptlab, lrulab) or keyword.",
      parameters: {
        type: "object",
        properties: {
          visualizerId: { type: "string", description: "Visualizer ID or topic keyword" },
        },
        required: ["visualizerId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "open_lesson",
      description: "Launch an interactive story/quiz lesson by lesson ID or title keyword.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Lesson ID or title keyword" },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "open_unit_guidebook",
      description: "Open a unit guidebook cheat-sheet (u0..u11 or unit title).",
      parameters: {
        type: "object",
        properties: {
          unitId: { type: "string", description: "Unit ID (e.g. u2, u6) or unit keyword" },
        },
        required: ["unitId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "open_code100_problem",
      description: "Open a Code 100 (LeetCode / HackerRank) coding problem by ID (e.g. lc-1) or title/pattern.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Problem ID (lc-1, hr-1) or topic/pattern name" },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "open_cpp_sandbox",
      description: "Open the C++17 Live Compiler & Trace Simulation Workbench preloaded with a preset (or blank).",
      parameters: {
        type: "object",
        properties: {
          presetId: { type: "string", description: "Preset ID (e.g. sim-two-pointers, sim-trie) or keyword" },
        },
        required: ["presetId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "set_ui_preferences",
      description: "Toggle safe study preferences (dark theme, sound effects, unlimited exam hearts).",
      parameters: {
        type: "object",
        properties: {
          dark: { type: "boolean" },
          sound: { type: "boolean" },
          unlimitedHearts: { type: "boolean" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "point_to_element",
      description: "Highlight an on-screen element with a live pointer ring and short coaching note so the learner sees exactly where to look.",
      parameters: {
        type: "object",
        properties: {
          target: { type: "string", enum: ALLOWED_UI_TARGETS },
          callout: { type: "string", description: "Short plain-English 1-sentence note shown next to the element" },
        },
        required: ["target", "callout"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "control_animation",
      description: "Play, pause, step forward/back, reset, seek, or adjust speed of the active Story animation, Visual Lab, or C++ trace.",
      parameters: {
        type: "object",
        properties: {
          action: { type: "string", enum: ["play", "pause", "toggle", "step_next", "step_prev", "reset", "seek"] },
          step: { type: "number", description: "Optional 0-based step index when action is seek" },
          speed: { type: "number", enum: [0.5, 1, 2] },
          kind: { type: "string", enum: ["auto", "viz", "story", "cpp"] },
        },
        required: ["action"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "click_ui_control",
      description: "Safely press an allowlisted interactive study control on screen (Play/Pause, Prev/Next step, Show/Hide Code, Compile & Simulate, Start Next Lesson, Pattern Compass).",
      parameters: {
        type: "object",
        properties: {
          target: { type: "string", enum: ALLOWED_CLICK_TARGETS },
          note: { type: "string", description: "Optional brief note explaining what was clicked" },
        },
        required: ["target"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "lookup_reference",
      description: "Look up official glossary definitions, LeetCode Pattern Compass clues, Unit Mentor roadmaps, or aptitude formulas.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string" },
          kind: { type: "string", enum: ["all", "glossary", "pattern", "unit", "formula"] },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "recommend_next_step",
      description: "Analyze current learner progress, completed lessons, Code 100 count, and due cards to recommend the best next action.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "list_catalog",
      description: "List available visualizers, C++ sandbox presets, units, courses, pattern clues, or formulas so you pick exact IDs.",
      parameters: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: ["all", "visualizers", "presets", "units", "courses", "patterns", "formulas"],
          },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_stats",
      description: "Get learner study stats, streak, XP level, due flashcards, and Code 100 solved count.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "list_cards",
      description: "Search flashcards in the active course.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string" },
          limit: { type: "number" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_flashcards",
      description: "Create up to 10 spaced-repetition flashcards for the learner.",
      parameters: {
        type: "object",
        properties: {
          cards: {
            type: "array",
            items: {
              type: "object",
              properties: {
                front: { type: "string" },
                back: { type: "string" },
              },
              required: ["front", "back"],
            },
          },
          deck: { type: "string" },
        },
        required: ["cards"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "start_study",
      description: "Launch a spaced-repetition (due) or cram flashcard study session.",
      parameters: {
        type: "object",
        properties: {
          mode: { type: "string", enum: ["due", "cram"] },
        },
        required: ["mode"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_quiz",
      description: "Generate and launch an interactive MCQ quiz (3..12 questions).",
      parameters: {
        type: "object",
        properties: {
          topic: { type: "string" },
          count: { type: "number" },
          allChapters: { type: "boolean" },
          chapters: { type: "array", items: { type: "string" } },
          perChapter: { type: "number" },
          save: { type: "boolean" },
          name: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "mock_viva",
      description: "Run a mock viva for the learner's current course. start = first question, next = next question after the learner answered, stop = end it. The app keeps the answer key.",
      parameters: {
        type: "object",
        properties: {
          action: { type: "string", enum: ["start", "next", "stop"] },
          count: { type: "number", description: "Number of questions for start (3 to 10)" },
        },
        required: ["action"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "trace_edit_distance",
      description: "Compute the weighted edit-distance DP table and one traceback for string a to string b. The app shows the table.",
      parameters: {
        type: "object",
        properties: {
          a: { type: "string", description: "Source string" },
          b: { type: "string", description: "Target string" },
          insertCost: { type: "number" },
          deleteCost: { type: "number" },
          substituteCost: { type: "number" },
        },
        required: ["a", "b"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "make_study_plan",
      description: "Build a time-boxed study plan until an exam from what the learner has not finished. Give hoursLeft, or examAt as local time like 2026-12-12T09:00. The app shows the plan.",
      parameters: {
        type: "object",
        properties: {
          hoursLeft: { type: "number" },
          examAt: { type: "string" },
          subjects: { type: "array", items: { type: "string", enum: ALLOWED_SUBJECTS } },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "open_prep_notes",
      description: "Open the Final submission prep notes (run steps, code tour, numbers, viva answers, traps) for a Sprint 2 course.",
      parameters: {
        type: "object",
        properties: {
          subject: { type: "string", enum: PREP_SUBJECT_IDS, description: "Optional. Defaults to the current course." },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "open_project_workspace",
      description: "Open the Case #148 project workspace (DSA II minimum-cost string transformation).",
      parameters: { type: "object", properties: {} },
    },
  },
];

function scoreMatch(haystack, needle) {
  const h = String(haystack || "").toLowerCase();
  const n = String(needle || "").toLowerCase().trim();
  if (!n) return 0;
  if (h === n) return 100;
  if (h.includes(n)) return 60;
  const words = n.split(/\s+/).filter(Boolean);
  let hits = 0;
  for (const w of words) if (h.includes(w)) hits++;
  return words.length ? Math.round((hits / words.length) * 40) : 0;
}

function findBestVisualizer(query) {
  const entries = Object.entries(VISUALIZER_LABELS);
  let best = null;
  let bestScore = 0;
  for (const [id, label] of entries) {
    const s = Math.max(scoreMatch(id, query), scoreMatch(label, query));
    if (s > bestScore) {
      bestScore = s;
      best = { id, label };
    }
  }
  return bestScore >= 20 ? best : null;
}

function getAllUnits(extraCourse) {
  const dsaUnits = [CPP_BASICS_SECTION, ...DSA_SECTIONS].flatMap((sec) => sec.units || []);
  const seen = new Set(dsaUnits.map((u) => u.id));
  const merged = [...dsaUnits];
  if (extraCourse?.units) {
    for (const u of extraCourse.units) {
      if (!seen.has(u.id)) merged.push(u);
    }
  }
  return merged;
}

function findBestUnit(query, extraCourse) {
  const units = getAllUnits(extraCourse);
  let best = null;
  let bestScore = 0;
  for (const u of units) {
    const meta = UNIT_MENTOR_META[u.id];
    const s = Math.max(
      scoreMatch(u.id, query),
      scoreMatch(u.title, query),
      scoreMatch(u.subtitle || "", query),
      scoreMatch(meta?.plainTitle || "", query)
    );
    if (s > bestScore) {
      bestScore = s;
      best = u;
    }
  }
  return bestScore >= 20 ? best : null;
}

function findBestLesson(query, extraCourse) {
  const units = getAllUnits(extraCourse);
  let best = null;
  let bestScore = 0;
  for (const unit of units) {
    for (const lesson of unit.lessons || []) {
      const s = Math.max(
        scoreMatch(lesson.id, query),
        scoreMatch(lesson.title || "", query),
        scoreMatch(`${unit.title} ${lesson.title}`, query)
      );
      if (s > bestScore) {
        bestScore = s;
        best = { lesson, unit };
      }
    }
  }
  return bestScore >= 20 ? best : null;
}

function findBestSandboxPreset(query) {
  let best = null;
  let bestScore = 0;
  for (const p of SANDBOX_CATALOG) {
    const s = Math.max(scoreMatch(p.id, query), scoreMatch(p.title, query), scoreMatch(p.category, query));
    if (s > bestScore) {
      bestScore = s;
      best = p;
    }
  }
  return bestScore >= 15 ? best : SANDBOX_CATALOG[0];
}

function lookupReferences(query, kind = "all") {
  const cards = [];

  if (kind === "all" || kind === "glossary") {
    const matches = GLOSSARY.map(([term, def]) => ({
      term,
      def,
      score: Math.max(scoreMatch(term, query), scoreMatch(def, query) * 0.6),
    }))
      .filter((x) => x.score >= 20)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    for (const m of matches) {
      cards.push({
        type: "glossary",
        title: m.term,
        badge: "Glossary",
        summary: m.def,
      });
    }
  }

  if (kind === "all" || kind === "pattern") {
    const matches = LEETCODE_PATTERN_COMPASS.map((p) => ({
      ...p,
      score: Math.max(scoreMatch(p.structure, query), scoreMatch(p.clue, query), scoreMatch(p.problemTitle, query)),
    }))
      .filter((x) => x.score >= 18)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    for (const m of matches) {
      cards.push({
        type: "pattern",
        title: m.structure,
        badge: "Pattern Compass",
        summary: `${m.clue} -> ${m.why}`,
        problemId: m.problemId,
        problemTitle: m.problemTitle,
      });
    }
  }

  if (kind === "all" || kind === "unit") {
    const matches = Object.entries(UNIT_MENTOR_META)
      .map(([unitId, meta]) => ({
        unitId,
        ...meta,
        score: Math.max(scoreMatch(unitId, query), scoreMatch(meta.plainTitle, query), scoreMatch(meta.whyItExists, query) * 0.6),
      }))
      .filter((x) => x.score >= 20)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    for (const m of matches) {
      cards.push({
        type: "unit",
        unitId: m.unitId,
        title: `${m.plainTitle} (${m.stage})`,
        badge: "Unit Guidebook",
        summary: m.whyItExists,
        bullets: m.whenToUse,
        linkedProblemIds: m.linkedProblemIds,
        linkedLabels: (m.linkedProblemIds || []).map((id) => ({ id, label: LINKED_PROBLEM_LABELS[id] || id })),
      });
    }
  }

  if (kind === "all" || kind === "formula") {
    for (const grp of APTITUDE_FORMULAS) {
      for (const item of grp.items) {
        const s = Math.max(scoreMatch(item.name, query), scoreMatch(grp.topic, query));
        if (s >= 25 && cards.length < 5) {
          cards.push({
            type: "formula",
            title: `${grp.topic}: ${item.name}`,
            badge: "Formula",
            summary: item.note || item.tex,
            tex: item.tex,
          });
        }
      }
    }
  }

  return cards.slice(0, 4);
}

const PREFERENCE_WORDS = /\b(dark|light|theme|night|mode|sound|sounds|mute|unmute|audio|volume|hearts?|lives|unlimited|brightness|appearance)\b/i;

export async function executeMentorTool(
  name,
  rawArgs,
  {
    actions = {},
    budget,
    subjectLabel = "",
    sem3Course = null,
    callAIQuiz,
    callAICourseQuiz,
    pointToElement,
    clickUiControl,
    hasPendingNavigation = false,
    subject = "",
    viva = null,
    userText = "",
  } = {}
) {
  const checked = validateToolCall(name, rawArgs, budget);
  if (!checked.ok) {
    return { result: { error: checked.error }, actionChip: null, referenceCard: null, navigateFn: null };
  }

  const args = checked.args;
  // Preferences change only when the learner asked for that. A small model sometimes calls this by mistake.
  if (name === "set_ui_preferences" && userText && !PREFERENCE_WORDS.test(userText)) {
    return { result: { error: "The learner did not ask to change settings. Do not call this tool." }, actionChip: null, referenceCard: null, navigateFn: null };
  }
  consumeBudget(name, budget);

  if (name === "navigate_tab") {
    const targetLabel = args.practiceTab ? `${args.tab} (${args.practiceTab})` : args.tab;
    return {
      result: { ok: true, navigatedTo: targetLabel },
      actionChip: { id: `${name}-${Date.now()}`, label: `Opened ${targetLabel}`, kind: "nav" },
      navigateFn: () => actions.navigateTab && actions.navigateTab(args.tab, args.practiceTab),
    };
  }

  if (name === "switch_subject") {
    actions.switchSubject && actions.switchSubject(args.subject);
    return {
      result: { ok: true, subject: args.subject },
      actionChip: { id: `${name}-${Date.now()}`, label: `Switched course: ${args.subject}`, kind: "nav" },
    };
  }

  if (name === "open_visualizer") {
    const match = findBestVisualizer(args.query);
    if (!match) {
      return {
        result: {
          error: `No visual lab matched "${args.query}".`,
        },
      };
    }
    return {
      result: { ok: true, visualizerId: match.id, title: match.label },
      actionChip: { id: `${name}-${Date.now()}`, label: `Opened Visual Lab: ${match.label}`, kind: "viz" },
      navigateFn: () => actions.openVisualizer && actions.openVisualizer(match.id),
    };
  }

  if (name === "open_lesson") {
    const found = findBestLesson(args.query, sem3Course);
    if (!found) {
      return { result: { error: `No lesson matched "${args.query}".` } };
    }
    return {
      result: { ok: true, lessonId: found.lesson.id, title: found.lesson.title, unit: found.unit.title },
      actionChip: { id: `${name}-${Date.now()}`, label: `Started Lesson: ${found.lesson.title}`, kind: "lesson" },
      navigateFn: () => actions.openLesson && actions.openLesson(found.lesson, found.unit),
    };
  }

  if (name === "open_unit_guidebook") {
    const unit = findBestUnit(args.query, sem3Course);
    if (!unit) {
      return { result: { error: `No unit matched "${args.query}".` } };
    }
    return {
      result: { ok: true, unitId: unit.id, title: unit.title },
      actionChip: { id: `${name}-${Date.now()}`, label: `Opened Guidebook: ${unit.title}`, kind: "ref" },
      navigateFn: () => actions.openGuidebook && actions.openGuidebook(unit),
    };
  }

  if (name === "open_code100_problem") {
    const { CODING_PROBLEMS } = await import("../data/codingProblems.js");
    let best = null;
    let bestScore = 0;
    for (const p of CODING_PROBLEMS) {
      const s = Math.max(
        scoreMatch(p.id, args.query),
        scoreMatch(p.title, args.query),
        scoreMatch(p.pattern || "", args.query),
        scoreMatch(p.category || "", args.query)
      );
      if (s > bestScore) {
        bestScore = s;
        best = p;
      }
    }
    if (!best || bestScore < 20) {
      return { result: { error: `No Code 100 problem matched "${args.query}".` } };
    }
    return {
      result: {
        ok: true,
        id: best.id,
        title: best.title,
        difficulty: best.difficulty,
        pattern: best.pattern || best.category,
      },
      actionChip: { id: `${name}-${Date.now()}`, label: `Opened Code 100: ${best.title}`, kind: "code" },
      navigateFn: () => actions.openCode100Problem && actions.openCode100Problem(best.id),
    };
  }

  if (name === "open_cpp_sandbox") {
    const preset = findBestSandboxPreset(args.query);
    return {
      result: { ok: true, presetId: preset.id, title: preset.title },
      actionChip: { id: `${name}-${Date.now()}`, label: `Opened C++ Sandbox: ${preset.title}`, kind: "code" },
      navigateFn: () => actions.openCppSandbox && actions.openCppSandbox(preset.id),
    };
  }

  if (name === "set_ui_preferences") {
    const res = actions.setUiPreferences ? actions.setUiPreferences(args) : { ok: false };
    const changed = Object.entries(args)
      .filter(([, v]) => typeof v === "boolean")
      .map(([k, v]) => `${k === "dark" ? (v ? "Dark mode" : "Light mode") : k}`)
      .join(", ");
    return {
      result: sanitizeToolOutput(res),
      actionChip: { id: `${name}-${Date.now()}`, label: `Updated view (${changed})`, kind: "pref" },
    };
  }

  if (name === "point_to_element") {
    const targetName = TARGET_LABELS[args.target] || "On screen";
    if (!hasPendingNavigation && typeof document !== "undefined") {
      const el = document.querySelector(`[data-mentor-target="${args.target}"]`);
      if (!el) {
        return {
          result: sanitizeToolOutput({
            ok: false,
            error: "That control is not currently visible on this screen.",
            visibleTargets: getVisibleMentorTargets(),
          }),
        };
      }
    }
    return {
      result: sanitizeToolOutput({ ok: true, target: args.target, callout: args.callout }),
      actionChip: { id: `${name}-${Date.now()}`, label: `Pointed to ${targetName}`, kind: "point" },
      postNavAction: () => pointToElement && pointToElement(args.target, args.callout, "point"),
    };
  }

  if (name === "control_animation") {
    const actionLabelMap = {
      play: "Playing animation",
      pause: "Paused animation",
      toggle: "Toggled Play / Pause",
      step_next: "Stepped forward",
      step_prev: "Stepped back",
      reset: "Reset animation",
      seek: `Jumped to step ${(args.step ?? 0) + 1}`,
    };
    const label = actionLabelMap[args.action] || "Updated playback";

    if (hasPendingNavigation) {
      return {
        result: { ok: true, queued: true, action: args.action, step: args.step },
        actionChip: { id: `${name}-${Date.now()}`, label, kind: "viz" },
        postNavAction: () => controlAnimation(args),
      };
    }

    const res = controlAnimation(args);
    if (!res?.ok) {
      return { result: sanitizeToolOutput(res) };
    }
    return {
      result: sanitizeToolOutput(res),
      actionChip: { id: `${name}-${Date.now()}`, label, kind: "viz" },
    };
  }

  if (name === "click_ui_control") {
    const label = CLICK_LABELS[args.target] || "Clicked control";
    if (!hasPendingNavigation && typeof document !== "undefined") {
      const el = document.querySelector(`[data-mentor-target="${args.target}"]`);
      if (!el) {
        return {
          result: sanitizeToolOutput({
            ok: false,
            error: "That button is not visible on the current screen.",
            visibleTargets: getVisibleMentorTargets(),
          }),
        };
      }
    }
    return {
      result: sanitizeToolOutput({ ok: true, clicked: args.target }),
      actionChip: { id: `${name}-${Date.now()}`, label, kind: "point" },
      postNavAction: () => clickUiControl && clickUiControl(args.target, args.note || label),
    };
  }

  if (name === "lookup_reference") {
    const refs = lookupReferences(args.query, args.kind);
    return {
      result: sanitizeToolOutput({ count: refs.length, references: refs }),
      referenceCard: refs[0] || null,
      referenceCards: refs,
    };
  }

  if (name === "recommend_next_step") {
    const rec = actions.recommendNextStep ? actions.recommendNextStep() : { error: "unavailable" };
    return {
      result: sanitizeToolOutput(rec),
      referenceCard: rec?.card || null,
    };
  }

  if (name === "list_catalog") {
    const cat = args.category || "all";
    const out = {};
    if (cat === "all" || cat === "visualizers") {
      out.visualizers = Object.entries(VISUALIZER_LABELS).map(([id, label]) => ({ id, label }));
    }
    if (cat === "all" || cat === "presets") {
      out.sandboxPresets = SANDBOX_CATALOG;
    }
    if (cat === "all" || cat === "units") {
      out.units = getAllUnits(sem3Course).map((u) => ({ id: u.id, title: u.title }));
    }
    if (cat === "all" || cat === "courses") {
      out.courses = ALLOWED_SUBJECTS;
    }
    if (cat === "all" || cat === "patterns") {
      out.patterns = LEETCODE_PATTERN_COMPASS.map((p) => ({
        structure: p.structure,
        clue: p.clue,
        problemId: p.problemId,
      }));
    }
    if (cat === "all" || cat === "formulas") {
      out.formulaTopics = APTITUDE_FORMULAS.map((f) => f.topic);
    }
    return { result: sanitizeToolOutput(out) };
  }

  if (name === "get_stats") {
    const stats = actions.getStats ? actions.getStats() : { error: "unavailable" };
    return { result: sanitizeToolOutput(stats) };
  }

  if (name === "list_cards") {
    const cards = actions.listCards ? actions.listCards(args) : [];
    return { result: sanitizeToolOutput({ cards }) };
  }

  if (name === "add_flashcards") {
    const res = actions.addFlashcards ? actions.addFlashcards(args) : { error: "unavailable" };
    return {
      result: sanitizeToolOutput(res),
      actionChip: {
        id: `${name}-${Date.now()}`,
        label: `Added ${args.cards.length} flashcard${args.cards.length === 1 ? "" : "s"}`,
        kind: "study",
      },
    };
  }

  if (name === "start_study") {
    return {
      result: { ok: true, mode: args.mode },
      actionChip: { id: `${name}-${Date.now()}`, label: `Started ${args.mode} card review`, kind: "study" },
      navigateFn: () => actions.startStudy && actions.startStudy(args.mode),
    };
  }

  if (name === "create_quiz") {
    const wantsAll = args.allChapters || (Array.isArray(args.chapters) && args.chapters.length);
    const course = actions.getCourse ? actions.getCourse() : {};
    const qs = wantsAll && callAICourseQuiz
      ? await callAICourseQuiz(
          subjectLabel,
          course,
          (args.chapters?.length ? args.chapters : Object.keys(course)).filter((c) => course[c]),
          args.perChapter || 2
        )
      : callAIQuiz
      ? await callAIQuiz(args.topic || subjectLabel, undefined, args.count || 6)
      : [];
    if (!qs?.length) return { result: { error: "Could not generate quiz." } };
    if (args.save && actions.saveQuiz) {
      actions.saveQuiz(args.name || `${subjectLabel} quiz`, qs);
    }
    return {
      result: { ok: true, generated: qs.length },
      actionChip: { id: `${name}-${Date.now()}`, label: `Launched ${qs.length}-question quiz`, kind: "quiz" },
      navigateFn: () => actions.playQuiz && actions.playQuiz(qs),
    };
  }

  if (name === "mock_viva") {
    if (!viva) return { result: { error: "Viva practice is unavailable right now." } };
    const current = viva.get();
    if (args.action === "stop") {
      viva.set(null);
      return {
        result: { ok: true, stopped: true },
        actionChip: { id: `${name}-${Date.now()}`, label: "Ended the mock viva", kind: "viva" },
      };
    }
    if (args.action === "next" && current) {
      const index = current.index + 1;
      if (index >= current.items.length) {
        viva.set(null);
        return {
          result: {
            ok: true, finished: true, answered: current.items.length,
            note: "Grade the last answer in 1-2 lines, then give a 2-line overall score and the one thing to fix.",
          },
          actionChip: { id: `${name}-${Date.now()}`, label: "Finished the mock viva", kind: "viva" },
        };
      }
      const next = { ...current, index };
      viva.set(next);
      return {
        result: {
          ok: true, number: index + 1, of: current.items.length, question: next.items[index].q,
          note: "The app shows this question card. First write 1-3 short lines grading the learner's last answer against the reference. Do not repeat the question.",
        },
        block: { type: "viva", number: index + 1, of: current.items.length, question: next.items[index].q, course: current.label },
        actionChip: { id: `${name}-${Date.now()}`, label: `Viva question ${index + 1} of ${current.items.length}`, kind: "viva" },
      };
    }
    const items = await buildVivaBank(subject, args.count);
    if (!items.length) {
      return { result: { error: "There are no viva questions for this course yet. Ask the learner a question yourself." } };
    }
    const label = subjectLabel || subject;
    viva.set({ subject, label, index: 0, items });
    return {
      result: {
        ok: true, number: 1, of: items.length, question: items[0].q,
        note: "The app shows this question card. Reply with one short line inviting the learner to answer. Do not repeat the question.",
      },
      block: { type: "viva", number: 1, of: items.length, question: items[0].q, course: label },
      actionChip: { id: `${name}-${Date.now()}`, label: `Started a ${items.length}-question viva`, kind: "viva" },
    };
  }

  if (name === "trace_edit_distance") {
    let trace;
    try {
      trace = traceEditDistance(args.a, args.b, { insert: args.insertCost, delete: args.deleteCost, substitute: args.substituteCost });
    } catch (err) {
      return { result: { error: err?.message || "Could not compute that." } };
    }
    const showTable = trace.a.length <= EDIT_LIMITS.tableMaxLen && trace.b.length <= EDIT_LIMITS.tableMaxLen;
    return {
      result: sanitizeToolOutput({
        ok: true, a: trace.a, b: trace.b, costs: trace.costs, total: trace.total, edits: trace.script,
        counts: trace.counts, explanation: explainTotal(trace), tableShownToLearner: showTable,
      }),
      block: {
        type: "dp", a: trace.a, b: trace.b, costs: trace.costs, total: trace.total,
        table: showTable ? trace.table : null, path: showTable ? trace.path : null,
        edits: trace.edits.slice(0, 80), explain: explainTotal(trace),
      },
      actionChip: { id: `${name}-${Date.now()}`, label: `Traced edit distance (cost ${trace.total})`, kind: "dp" },
    };
  }

  if (name === "make_study_plan") {
    const ctx = actions.getPlanContext ? actions.getPlanContext() : null;
    if (!ctx) return { result: { error: "Your progress is not available right now." } };
    const plan = await buildStudyPlan({
      examAt: args.examAt,
      hoursLeft: args.hoursLeft,
      subjects: args.subjects,
      currentSubject: ctx.subject,
      subjectLabels: ctx.subjectLabels,
      progress: ctx,
    });
    if (!plan.ok) return { result: { error: plan.error } };
    const study = plan.rows.filter((row) => !["sleep", "break", "exam"].includes(row.kind));
    return {
      result: sanitizeToolOutput({
        ok: true, examAt: plan.examAt, minutesLeft: plan.minutesLeft, studyMinutes: plan.studyMinutes,
        blocks: study.length, notPlanned: plan.notPlanned, firstBlocks: study.slice(0, 4).map((row) => `${row.time} ${row.label}`),
      }),
      block: {
        type: "plan", examAt: plan.examAt, studyMinutes: plan.studyMinutes, minutesLeft: plan.minutesLeft,
        notPlanned: plan.notPlanned, subjects: plan.subjects, rows: plan.rows.slice(0, 40),
      },
      actionChip: { id: `${name}-${Date.now()}`, label: `Built a ${Math.round(plan.studyMinutes / 60 * 10) / 10}h study plan`, kind: "plan" },
    };
  }

  if (name === "open_prep_notes") {
    const target = args.subject || (hasPrepNotes(subject) ? subject : "");
    if (!target) {
      return { result: { error: "Final submission prep notes exist for the Sprint 2 courses.", available: PREP_SUBJECT_IDS } };
    }
    return {
      result: { ok: true, subject: target },
      actionChip: { id: `${name}-${Date.now()}`, label: "Opened Final submission prep", kind: "ref" },
      carryTo: target,
      navigateFn: () => actions.openPrepNotes && actions.openPrepNotes(target),
    };
  }

  if (name === "open_project_workspace") {
    return {
      result: { ok: true, project: "Case #148" },
      actionChip: { id: `${name}-${Date.now()}`, label: "Opened Case #148 project workspace", kind: "code" },
      carryTo: "s2_dsa2",
      navigateFn: () => actions.openProjectWorkspace && actions.openProjectWorkspace(),
    };
  }

  return { result: { error: "Unknown action." } };
}
