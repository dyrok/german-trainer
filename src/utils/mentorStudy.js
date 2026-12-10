/**
 * Exam-prep helpers for the Mentor skills: a mock-viva question bank built from the app's own
 * prep notes and quiz banks, and a time-boxed study plan built from what is not finished yet.
 * Everything here is deterministic apart from the shuffle in the viva bank.
 */

import { DSA_QUIZ, DSA2_QUIZ, REACT_QUIZ, APTITUDE_QUIZ, LETTER_IDX } from "../data.js";
import { DSA_SECTIONS, CPP_BASICS_SECTION } from "../data/dsaCurriculum.js";
import { getSem3Sync, loadSem3Data } from "../data/sem3Loader.js";

export const PREP_SUBJECTS = ["s2_sepm", "s2_ml", "s2_ai", "s2_dsa2"];
const PREP_LOADERS = {
  s2_sepm: () => import("../data/sprint2/prep/s2_sepm.json"),
  s2_ml: () => import("../data/sprint2/prep/s2_ml.json"),
  s2_ai: () => import("../data/sprint2/prep/s2_ai.json"),
  s2_dsa2: () => import("../data/sprint2/prep/s2_dsa2.json"),
};
const QUIZ_KEYS = {
  ai: "AI_QUIZ", sepm: "SEPM_QUIZ", ml: "ML_QUIZ", placepredict: "PLACEPREDICT_QUIZ", lru: "LRU_QUIZ",
  s2_sepm: "S2_SEPM_QUIZ", s2_ml: "S2_ML_QUIZ", s2_ai: "S2_AI_QUIZ", s2_dsa2: "S2_DSA2_QUIZ",
};

export function hasPrepNotes(subject) {
  return PREP_SUBJECTS.includes(subject);
}

function shuffled(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function mcqToViva(item) {
  const options = Array.isArray(item?.o) ? item.o : [];
  const answer = options[LETTER_IDX?.[item?.c]];
  if (!item?.q || !answer) return null;
  return { q: String(item.q), a: `${answer}.`, src: "quiz" };
}

async function quizBankFor(subject) {
  if (subject === "dsa") return [...DSA_QUIZ, ...DSA2_QUIZ];
  if (subject === "react") return REACT_QUIZ;
  if (subject === "aptitude") return APTITUDE_QUIZ;
  const key = QUIZ_KEYS[subject];
  if (!key) return [];
  const bundle = getSem3Sync() || (await loadSem3Data().catch(() => null));
  return bundle?.[key] || [];
}

/** Returns up to `count` viva questions: { q, a, src } where `a` is the answer key the learner has not seen. */
export async function buildVivaBank(subject, count = 6) {
  const want = Math.min(10, Math.max(3, Math.round(Number(count)) || 6));
  const picked = [];
  const seen = new Set();
  const add = (item) => {
    const key = item?.q?.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    picked.push({ q: item.q.trim(), a: String(item.a || "").trim(), src: item.src });
  };

  if (PREP_LOADERS[subject]) {
    try {
      const mod = await PREP_LOADERS[subject]();
      const notes = mod.default || mod;
      for (const item of shuffled(notes.viva || [])) {
        if (picked.length >= want) break;
        add({ q: item.q, a: item.a, src: "prep" });
      }
    } catch {
      /* fall back to the quiz bank */
    }
  }
  if (picked.length < want) {
    const bank = await quizBankFor(subject);
    for (const item of shuffled(bank)) {
      if (picked.length >= want) break;
      const viva = mcqToViva(item);
      if (viva) add(viva);
    }
  }
  return picked.slice(0, want);
}

/* ───────────────────────── Study plan ───────────────────────── */

const AWAKE_FROM = 7; // 07:00
const AWAKE_TO = 23; // 23:00
const BLOCK_MINUTES = 40;
const BREAK_MINUTES = 5;
const LESSON_MINUTES = 12;

export function parseExamTime(examAt, hoursLeft, now = new Date()) {
  if (examAt) {
    const raw = String(examAt).trim();
    const stamp = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T09:00` : raw.replace(" ", "T"));
    if (!Number.isNaN(stamp.getTime())) return stamp;
  }
  const hours = Number(hoursLeft);
  if (Number.isFinite(hours) && hours > 0) return new Date(now.getTime() + Math.min(hours, 24 * 14) * 3600 * 1000);
  return null;
}

function clock(date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function dayLabel(date, now) {
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const b = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diff = Math.round((b - a) / 86400000);
  return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function unitsFor(subject) {
  if (subject === "dsa") return [CPP_BASICS_SECTION, ...DSA_SECTIONS].flatMap((section) => section.units || []);
  return getSem3Sync()?.SEM3_CURRICULUM?.[subject]?.units || [];
}

function resourcesFor(subject, label) {
  const out = [];
  if (hasPrepNotes(subject)) {
    out.push({ kind: "notes", minutes: 20, label: `Read the final submission prep notes (${label})` });
    out.push({ kind: "viva", minutes: 20, label: "Mock viva: 6 questions, answer out loud" });
  }
  out.push({ kind: "quiz", minutes: 15, label: `Quiz yourself on ${label}` });
  return out;
}

/**
 * Builds the plan. `progress` = { completedLessons, dueCards, codingSolved }.
 * Returns { ok, rows, minutesLeft, studyMinutes, planned, notPlanned } or { ok:false, error }.
 */
export async function buildStudyPlan({ examAt, hoursLeft, subjects, currentSubject, subjectLabels = {}, progress = {}, now = new Date() }) {
  const exam = parseExamTime(examAt, hoursLeft, now);
  if (!exam) return { ok: false, error: "Tell me when the exam is, for example in 5 hours or tomorrow at 9." };
  const minutesLeft = Math.floor((exam.getTime() - now.getTime()) / 60000);
  if (minutesLeft < 15) return { ok: false, error: "That is less than 15 minutes away. Do a quick read of your notes instead." };

  await loadSem3Data().catch(() => null);
  const ids = (Array.isArray(subjects) && subjects.length ? subjects : [currentSubject]).filter(Boolean).slice(0, 4);
  const done = progress.completedLessons || {};

  // Work items in priority order: due cards, prep and viva, unfinished lessons, then a final pass.
  const items = [];
  if (progress.dueCards > 0) items.push({ kind: "cards", minutes: Math.min(15, Math.max(5, Math.ceil(progress.dueCards / 3))), label: `Review ${progress.dueCards} due flashcards` });
  const unfinished = [];
  for (const id of ids) {
    const label = subjectLabels[id] || id;
    const extras = resourcesFor(id, label);
    items.push(...extras.filter((item) => item.kind === "notes"));
    for (const unit of unitsFor(id)) {
      for (const lesson of unit.lessons || []) {
        if (!done[lesson.id]) unfinished.push({ kind: "lesson", minutes: LESSON_MINUTES, label: `${unit.title}: ${lesson.title}`, subject: id });
      }
    }
    items.push(...extras.filter((item) => item.kind === "viva"));
  }
  // Keep unfinished lessons after the viva work but cap them so the plan stays readable.
  items.push(...unfinished);
  for (const id of ids) items.push(...resourcesFor(id, subjectLabels[id] || id).filter((item) => item.kind === "quiz"));
  items.push({ kind: "final", minutes: 15, label: "Final pass: say the key numbers and one example out loud" });

  // Walk the clock, skipping the sleep window, and fill 40-minute blocks.
  const rows = [];
  let cursor = new Date(now.getTime() + 5 * 60000);
  cursor.setSeconds(0, 0);
  const buffer = Math.min(30, Math.max(5, Math.round(minutesLeft * 0.08)));
  const stop = new Date(exam.getTime() - buffer * 60000);
  let studyMinutes = 0;
  let inBlock = 0;
  let planned = 0;
  let skippedSleep = false;
  const queue = items.slice();

  const toAwake = (date) => {
    const hour = date.getHours();
    if (hour >= AWAKE_FROM && hour < AWAKE_TO) return date;
    const next = new Date(date);
    if (hour >= AWAKE_TO) next.setDate(next.getDate() + 1);
    next.setHours(AWAKE_FROM, 0, 0, 0);
    return next;
  };

  const shortRun = minutesLeft <= 8 * 60; // inside a day, study straight through
  while (queue.length && cursor < stop) {
    if (!shortRun) {
      const awake = toAwake(cursor);
      if (awake.getTime() !== cursor.getTime()) {
        if (awake >= stop) break;
        rows.push({ kind: "sleep", day: dayLabel(cursor, now), time: clock(cursor), minutes: Math.round((awake - cursor) / 60000), label: "Sleep and rest" });
        cursor = awake;
        skippedSleep = true;
        inBlock = 0;
      }
    }
    const item = queue[0];
    const remaining = Math.floor((stop.getTime() - cursor.getTime()) / 60000);
    const minutes = Math.min(item.minutes, remaining);
    if (minutes < 5) break;
    rows.push({ kind: item.kind, day: dayLabel(cursor, now), time: clock(cursor), minutes, label: item.label + (minutes < item.minutes ? " (short)" : "") });
    queue.shift();
    planned += 1;
    studyMinutes += minutes;
    cursor = new Date(cursor.getTime() + minutes * 60000);
    inBlock += minutes;
    if (inBlock >= BLOCK_MINUTES && queue.length && cursor < stop) {
      rows.push({ kind: "break", day: dayLabel(cursor, now), time: clock(cursor), minutes: BREAK_MINUTES, label: "Break: water, walk, no phone" });
      cursor = new Date(cursor.getTime() + BREAK_MINUTES * 60000);
      inBlock = 0;
    }
  }
  rows.push({ kind: "exam", day: dayLabel(exam, now), time: clock(exam), minutes: 0, label: `Exam. Leave ${buffer} minutes before to settle` });

  return {
    ok: true,
    examAt: `${dayLabel(exam, now)} ${clock(exam)}`,
    minutesLeft,
    studyMinutes,
    planned,
    notPlanned: queue.length,
    subjects: ids.map((id) => subjectLabels[id] || id),
    sleepIncluded: skippedSleep,
    rows,
  };
}
