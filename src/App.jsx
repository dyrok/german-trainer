import { useState, useEffect, useRef, useMemo, useCallback, lazy, Suspense, memo, startTransition } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useTransform } from "framer-motion";
import {
  Brain, Target, Settings, ArrowLeft, Check, X, Plus, Globe, Trophy,
  ChevronRight, ChevronLeft, Hash, Calendar, Clock, Users, MessageSquare, Smile,
  GraduationCap, User, CheckSquare, FileText, Languages, ArrowLeftRight,
  RotateCcw, Pencil, ClipboardPaste, Loader2, AlertCircle, BookOpen,
  Shuffle, Search, Trash2, RefreshCw, ListChecks, Layers, Moon, Sun,
  Lightbulb, Send, Cpu, Atom, ChevronDown, Wand2, MessageCircle, Code,
  Download, Upload, Database, HelpCircle, Binary, Play, BookText,
  LineChart, Calculator, Crown, Compass, Flame, Heart, Infinity as InfinityIcon,
  Volume2, VolumeX, Bell, Lock, Gem, Zap, Star, Tag, Award, Terminal, ShieldCheck,
  KeyRound, LogIn, LogOut, Eye, EyeOff, CheckCircle2,
} from "lucide-react";
import { initFirebase, emailKey, cloudSave, cloudLoad, cloudLeaderboard, cloudAllPlayers, ADMIN_EMAIL } from "./firebase.js";
import { NIM_MODELS, DEFAULT_NIM_MODEL, loadNimModel, saveNimModel, checkAiAccess, aiMentorChat, clearAdminToken } from "./utils/aiMentorApi.js";
import { authMe, authLogout, authChangePassword, authLoadProgress, authSaveProgress, clearAuthToken } from "./utils/authApi.js";
import { AuthModal } from "./components/auth/AuthModal.jsx";
import { getKatexSync, loadKatex } from "./utils/lazyKatex.js";
import {
  DECKS, VERBS, TF, PASSAGES, EN2DE,
  REACT_QUIZ, LETTER_IDX, REACT_MODULE_CARDS, REACT_PROF_CARDS,
  DSA_QUIZ, DSA_MODULE_CARDS, DSA_PROF_CARDS, DSA2_QUIZ, DSA2_MODULE_CARDS,
  GLOSSARY, APTITUDE_QUIZ, APTITUDE_MODULE_CARDS, APTITUDE_PROBLEMS, APTITUDE_FORMULAS,
} from "./data.js";
import { DSA_SECTIONS, CPP_BASICS_SECTION, buildMixedCppBlitzLesson } from "./data/dsaCurriculum.js";
import { isSem3Subject, getSem3Sync, loadSem3Data } from "./data/sem3Loader.js";
import { VISUALIZER_COUNT, VISUALIZER_LABELS } from "./components/visualizers/visualizerMeta.js";
import { AlgoMascot, StudioAvatarToken, DuoBtn, DuoProgressBar, HeartsPill, StreakPill, GemsPill } from "./components/duolingo/Mascot.jsx";
import { LearningPath } from "./components/duolingo/LearningPath.jsx";
import { loadReminders, saveReminders, useReminderScheduler, StreakNudgeBanner, ReminderModal } from "./components/duolingo/ReminderSystem.jsx";
import {
  AppleSegmentedControl,
  AppleSheetModal,
  AppleToast,
  useLongPressMenu,
} from "./components/duolingo/ApplePrimitives.jsx";
import { APPLE_SPRING_SNAPPY, VIEW_VARIANTS } from "./utils/appleMotion.js";
import { playDuoSfx as playSfx, setSoundEnabled } from "./utils/duoAudio.js";

// Route / tab / modal code-split chunks (never parsed on initial Learn load)
const LessonRunner = lazy(() =>
  import("./components/duolingo/LessonRunner.jsx").then((m) => ({ default: m.LessonRunner }))
);
const BossCodingLabRunner = lazy(() =>
  import("./components/practice/BossCodingLabRunner.jsx")
);
const CppLabWorkbench = lazy(() =>
  import("./components/practice/CppLabWorkbench.jsx")
);
const CodingPracticeArena = lazy(() => import("./components/practice/CodingPracticeArena.jsx"));
const DuoOnboarding = lazy(() =>
  import("./components/duolingo/DuoOnboarding.jsx").then((m) => ({ default: m.DuoOnboarding }))
);
const UnitGuidebook = lazy(() =>
  import("./components/duolingo/UnitGuidebook.jsx").then((m) => ({ default: m.UnitGuidebook }))
);
const InstallAppModal = lazy(() =>
  import("./components/duolingo/InstallAppModal.jsx").then((m) => ({ default: m.InstallAppModal }))
);
const RenderVisualizer = lazy(() =>
  import("./components/visualizers/VisualizerRegistry.jsx").then((m) => ({ default: m.RenderVisualizer }))
);
const VisualLabsGallery = lazy(() =>
  import("./components/visualizers/VisualizerRegistry.jsx").then((m) => ({ default: m.VisualLabsGallery }))
);
const AdminDashboard = lazy(() =>
  import("./components/admin/AdminDashboard.jsx").then((m) => ({ default: m.AdminDashboard }))
);

function isStandaloneMode() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator?.standalone === true
  );
}

const LazyFallback = (
  <div className="studio-card p-8 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
    <Loader2 size={16} strokeWidth={1.5} className="animate-spin text-[var(--accent-primary)]" />
    <span>Loading…</span>
  </div>
);

const DSA1_LESSONS = DSA_SECTIONS[0].units.flatMap((u) => u.lessons);
const DSA2_LESSONS = DSA_SECTIONS[1].units.flatMap((u) => u.lessons);

const Tile = memo(function Tile({ label, sub, icon: Icon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="studio-interactive w-full text-left rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 hover:border-[var(--border-strong)] flex items-center gap-3 group"
    >
      <span className="studio-keycap w-9 h-9 shrink-0">
        <Icon size={16} strokeWidth={1.5} className="text-[var(--text-muted)] group-hover:text-[var(--accent-primary-ink)] transition-colors" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-medium text-[var(--text-main)] text-sm truncate">{label}</div>
        <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">{sub}</div>
      </div>
      <ChevronRight size={16} strokeWidth={1.5} className="micro-arrow text-[var(--text-muted)] shrink-0 opacity-60 group-hover:opacity-100" />
    </button>
  );
});

/* ═══════════════════════════ PURE HELPERS ═══════════════════════════ */

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function isTypingTarget() {
  const el = document.activeElement;
  const tag = el?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable || !!el?.closest?.(".cm-editor");
}
function fitText(s, big = true) {
  const n = (s || "").length;
  if (n > 140) return "text-sm";
  if (n > 90) return "text-base";
  if (n > 50) return "text-lg";
  if (n > 26) return "text-xl";
  return big ? "text-2xl" : "text-xl";
}
function pad2(n) { return n < 10 ? "0" + n : "" + n; }
function todayStr() { return new Date().toISOString().slice(0, 10); }
function yesterdayStr() { return new Date(Date.now() - 86400000).toISOString().slice(0, 10); }
function bumpStreak(streak) {
  const today = todayStr();
  if (streak && streak.lastDay === today) return streak;
  const count = streak && streak.lastDay === yesterdayStr() ? streak.count + 1 : 1;
  return { count, lastDay: today };
}

function n2g(n) {
  if (n === 0) return "null";
  if (n === 100) return "hundert";
  const ones = ["", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
  const onesC = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
  const teens = ["zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const tens = { 2: "zwanzig", 3: "dreißig", 4: "vierzig", 5: "fünfzig", 6: "sechzig", 7: "siebzig", 8: "achtzig", 9: "neunzig" };
  if (n < 10) return ones[n];
  if (n < 20) return teens[n - 10];
  const t = Math.floor(n / 10), u = n % 10;
  return u === 0 ? tens[t] : onesC[u] + "und" + tens[t];
}
function nxt12(h) { return h >= 12 ? 1 : h + 1; }
function timeInformal(h, m) {
  const H = n2g(h), N = n2g(nxt12(h));
  if (m === 0) return H + " Uhr";
  if (m === 15) return "Viertel nach " + H;
  if (m === 30) return "halb " + N;
  if (m === 45) return "Viertel vor " + N;
  return m < 30 ? n2g(m) + " nach " + H : n2g(60 - m) + " vor " + N;
}
function timeTranslate(h, m) {
  if (m === 0) return null;
  const H = n2g(h), N = n2g(nxt12(h)), nh = nxt12(h);
  if (m === 15) return { items: [{ key: "Expression", val: "Viertel nach " + H }, { key: "Breakdown", val: "Viertel (quarter) nach (past) " + H + " (" + h + ")" }] };
  if (m === 30) return { items: [{ key: "Expression", val: "halb " + N }, { key: "Breakdown", val: "halb = halfway to " + nh + " — NOT 'half past " + h + "'!" }] };
  if (m === 45) return { items: [{ key: "Expression", val: "Viertel vor " + N }, { key: "Breakdown", val: "Viertel (quarter) vor (before) " + N + " (" + nh + ")" }] };
  if (m < 30) return { items: [{ key: "Expression", val: n2g(m) + " nach " + H }, { key: "Rule", val: "[minutes] nach [hour] = past the hour" }] };
  return { items: [{ key: "Expression", val: n2g(60 - m) + " vor " + N }, { key: "Rule", val: "[minutes] vor [hour] = before the next hour" }] };
}
function numTranslate(n) {
  if (n <= 20 || n % 10 === 0 || n >= 100) return null;
  const u = n % 10, t = Math.floor(n / 10);
  const onesC = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
  const tens = { 2: "zwanzig", 3: "dreißig", 4: "vierzig", 5: "fünfzig", 6: "sechzig", 7: "siebzig", 8: "achtzig", 9: "neunzig" };
  return { items: [{ key: "Breakdown", val: onesC[u] + " (" + u + ") + und + " + tens[t] + " (" + (t * 10) + ") = " + n }, { key: "Rule", val: "German: units first, then 'und', then tens" }] };
}

/* ═══════════════════════════ SM-2 ENGINE ═══════════════════════════ */

const MIN_EASE = 1.3;
const DAY = 86400000;
function uid() { return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function r2(x) { return Math.round(x * 100) / 100; }
function newCard(front, back, deck, note, id, subject = "german") {
  return { id: id || uid(), front, back, deck: deck || "My Notes", note: note || null, subject,
    ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, state: "new", created: Date.now() };
}
const STEP_MS = { again: 0, hard: 10 * 60000, good: 60 * 60000, easy: DAY };
function schedule(card, rating) {
  let { ease, reps, lapses } = card;
  if (rating === "again") { reps = 0; lapses += 1; ease = Math.max(MIN_EASE, r2(ease - 0.2)); }
  else {
    if (rating === "hard") ease = Math.max(MIN_EASE, r2(ease - 0.15));
    if (rating === "easy") ease = r2(ease + 0.15);
    reps += 1;
  }
  const ms = STEP_MS[rating] ?? 0;
  const interval = ms / DAY;
  const state = rating === "again" ? "learning" : reps >= 2 ? "review" : "learning";
  return { ...card, ease: r2(ease), interval, reps, lapses, state, due: Date.now() + ms };
}
function prevInt(card, rating) { return schedule(card, rating).interval; }
function fmtInt(days) {
  if (days <= 0) return "now";
  const mins = days * 1440;
  if (mins < 60) return Math.round(mins) + "m";
  const hrs = days * 24;
  if (hrs < 24) return Math.round(hrs) + "h";
  if (days < 30) return Math.round(days) + "d";
  if (days < 365) return Math.round(days / 30) + "mo";
  return (days / 365).toFixed(1) + "y";
}
function relTime(due) {
  const d = due - Date.now();
  if (d <= 0) return "now";
  const h = d / 3600000;
  if (h < 1) return "in " + Math.max(1, Math.round(d / 60000)) + " min";
  if (h < 24) return "in " + Math.round(h) + " h";
  const days = Math.round(h / 24);
  return days === 1 ? "tomorrow" : "in " + days + " d";
}

/* ═══════════════════════════ PERSISTENCE & MIGRATION ═══════════════════════════ */

const KEY = "srs_german_a1_v1";
function hasSandboxStore() { return typeof window !== "undefined" && window.storage && typeof window.storage.get === "function"; }
function hasLocalStore() { try { return typeof window !== "undefined" && !!window.localStorage; } catch { return false; } }
function hasStore() { return hasSandboxStore() || hasLocalStore(); }
async function loadData() {
  if (hasLocalStore()) { try { const v = window.localStorage.getItem(KEY); if (v) return JSON.parse(v); } catch {} }
  if (hasSandboxStore()) { try { const r = await window.storage.get(KEY, false); if (r) return JSON.parse(r.value); } catch {} }
  return null;
}
let pendingPersistData = null;
let pendingPersistTimer = null;

function flushPersistNow() {
  if (!pendingPersistData) return;
  const d = pendingPersistData;
  pendingPersistData = null;
  if (pendingPersistTimer) {
    clearTimeout(pendingPersistTimer);
    pendingPersistTimer = null;
  }
  const json = JSON.stringify(d);
  if (hasLocalStore()) { try { window.localStorage.setItem(KEY, json); } catch {} }
  if (hasSandboxStore()) { try { window.storage.set(KEY, json, false); } catch {} }
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flushPersistNow);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushPersistNow();
  });
}

function persist(d) {
  pendingPersistData = d;
  if (pendingPersistTimer) return;
  pendingPersistTimer = setTimeout(() => {
    pendingPersistTimer = null;
    if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(() => flushPersistNow(), { timeout: 600 });
    } else {
      flushPersistNow();
    }
  }, 160);
}

async function clearData() {
  pendingPersistData = null;
  if (pendingPersistTimer) { clearTimeout(pendingPersistTimer); pendingPersistTimer = null; }
  if (hasLocalStore()) { try { window.localStorage.removeItem(KEY); } catch {} }
  if (hasSandboxStore()) { try { await window.storage.delete(KEY, false); } catch {} }
}

function seedCards() {
  const out = [];
  let si = 0;
  const add = (front, back, deck, note) => out.push(newCard(front, back, deck, note, "s" + si++));
  const groups = [
    ["Self-Intro", "selfintro"], ["Greetings", "greetings"], ["Farewells", "farewells"],
    ["Wie geht's", "mood"], ["Questions", "questions"], ["Days", "days"], ["Months", "months"],
    ["Family", "family"], ["Hobbies", "hobbies"], ["Time", "time"], ["Phrases", "phrases"],
  ];
  groups.forEach(([d, k]) => DECKS[k].forEach((c) => add(c.en, c.de, d, c.note)));
  DECKS.countries.forEach((c) => add("Language in " + c.de + "?", c.lang, "Languages", c.note));
  VERBS.forEach((v) => Object.entries(v.f).forEach(([p, f]) => add(v.inf + " — " + p, f, "Verbs", v.m)));
  [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,30,40,50,60,70,80,90,100].forEach((n) => add(String(n), n2g(n), "Numbers"));
  return out;
}

function seedReactCards() {
  const basics = REACT_QUIZ.map((item, i) => newCard(item.q, item.o[LETTER_IDX[item.c]], "React Basics", null, "r" + i, "react"));
  const modules = REACT_MODULE_CARDS.map(([deck, q, a], i) => newCard(q, a, "React · " + deck, null, "rm" + i, "react"));
  const prof = REACT_PROF_CARDS.map(([deck, q, a], i) => newCard(q, a, "React · " + deck, null, "rp" + i, "react"));
  return [...basics, ...modules, ...prof];
}

function seedDsaCards() {
  const basics = DSA_QUIZ.map((item, i) => newCard(item.q, item.o[LETTER_IDX[item.c]], "DSA Basics", null, "d" + i, "dsa"));
  const modules = DSA_MODULE_CARDS.map(([deck, q, a], i) => newCard(q, a, "DSA · " + deck, null, "dm" + i, "dsa"));
  const prof = DSA_PROF_CARDS.map(([deck, q, a], i) => newCard(q, a, "DSA · " + deck, null, "dp" + i, "dsa"));
  const dsa2q = DSA2_QUIZ.map((item, i) => newCard(item.q, item.o[LETTER_IDX[item.c]], "DSA 2 · Concept Check", null, "d2q" + i, "dsa"));
  const dsa2m = DSA2_MODULE_CARDS.map(([deck, q, a], i) => newCard(q, a, deck, null, "d2m" + i, "dsa"));
  return [...basics, ...modules, ...prof, ...dsa2q, ...dsa2m];
}

function seedSem3CardsFrom(mod) {
  if (!mod) return [];
  return [
    ...mod.AI_MODULE_CARDS.map(([deck, q, a], i) => newCard(q, a, deck, null, "sai" + i, "ai")),
    ...mod.SEPM_MODULE_CARDS.map(([deck, q, a], i) => newCard(q, a, deck, null, "ssep" + i, "sepm")),
    ...mod.ML_MODULE_CARDS.map(([deck, q, a], i) => newCard(q, a, deck, null, "sml" + i, "ml")),
    ...mod.PLACEPREDICT_MODULE_CARDS.map(([deck, q, a], i) => newCard(q, a, deck, null, "spp" + i, "placepredict")),
    ...(mod.LRU_MODULE_CARDS || []).map(([deck, q, a], i) => newCard(q, a, deck, null, "slru" + i, "lru")),
  ];
}

function seedAll() { return [...seedCards(), ...seedReactCards(), ...seedDsaCards(), ...seedSem3CardsFrom(getSem3Sync())]; }

function defaultGame() {
  return {
    xp: 0, coins: 50,
    achievements: {},
    dailyGoalXp: 50,
    daily: { day: todayStr(), reviewed: 0, quizzes: 0, modules: 0, dailyXp: 0, claimed: false },
    history: {},
    longestStreak: 0,
    stats: { reviews: 0, quizzes: 0, perfect: 0, correct: 0, bestQuizPct: 0, mostReviewsDay: 0, lessons: 0 },
    cosmetics: { owned: [], equipped: { theme: "", cardBack: "", title: "" } },
    flags: {},
    sound: true,
  };
}
function levelInfo(xp) {
  let L = 1, prev = 0, need = 100;
  while (xp >= prev + need) { prev += need; L++; need = 100 + (L - 1) * 50; }
  return { level: L, into: xp - prev, span: need };
}
const XP_REVIEW = { again: 2, hard: 4, good: 6, easy: 8 };
const XP_QUIZ_CORRECT = 10, XP_PERFECT_BONUS = 50, COINS_PER_LEVEL = 25;
const HEART_REGEN_MS = 15 * 60000;

function regenHearts(h) {
  if (!h) return { count: 5, max: 5, unlimited: false, lastLostAt: null };
  const max = h.max || 5;
  if (h.count >= max || !h.lastLostAt) return { ...h, max };
  const gained = Math.floor((Date.now() - h.lastLostAt) / HEART_REGEN_MS);
  if (gained <= 0) return { ...h, max };
  const nextCount = Math.min(max, h.count + gained);
  return { ...h, max, count: nextCount, lastLostAt: nextCount >= max ? null : h.lastLostAt + gained * HEART_REGEN_MS };
}

const ACHIEVEMENTS = [
  { id: "first_review", name: "First Step", desc: "Review your first card", tier: "bronze", Icon: CheckSquare, xp: 10, coins: 10, test: (g) => g.stats.reviews >= 1 },
  { id: "first_lesson", name: "Pathfinder", desc: "Complete your first visual lesson", tier: "bronze", Icon: Compass, xp: 20, coins: 15, test: (g, d) => Object.keys(d.completedLessons || {}).length >= 1 },
  { id: "dsa2_explorer", name: "DSA 2 Pioneer", desc: "Complete a DSA 2 Advanced lesson", tier: "silver", Icon: Zap, xp: 40, coins: 30, test: (g, d) => Object.keys(d.completedLessons || {}).some((id) => /^u(6|7|8|9|10|11)-/.test(id)) },
  { id: "unit_boss", name: "Boss Slayer", desc: "Beat any Unit Boss challenge", tier: "silver", Icon: Crown, xp: 50, coins: 40, test: (g, d) => Object.keys(d.completedLessons || {}).some((id) => id.endsWith("-boss")) },
  { id: "code_10", name: "Problem Solver", desc: "Solve 10 problems in Code 100", tier: "bronze", Icon: Code, xp: 30, coins: 25, test: (g, d) => Object.keys(d.codingSolved || {}).length >= 10 },
  { id: "code_50", name: "Half Century", desc: "Solve 50 problems in Code 100", tier: "silver", Icon: Terminal, xp: 100, coins: 80, test: (g, d) => Object.keys(d.codingSolved || {}).length >= 50 },
  { id: "code_100", name: "Centurion", desc: "Solve all 100 HR + LeetCode problems", tier: "gold", Icon: Trophy, xp: 300, coins: 250, test: (g, d) => Object.keys(d.codingSolved || {}).length >= 100 },
  { id: "rev_50", name: "Getting Warm", desc: "Review 50 cards", tier: "bronze", Icon: Flame, xp: 25, coins: 20, test: (g) => g.stats.reviews >= 50 },
  { id: "rev_250", name: "Committed", desc: "Review 250 cards", tier: "silver", Icon: Layers, xp: 60, coins: 50, test: (g) => g.stats.reviews >= 250 },
  { id: "rev_1000", name: "Card Master", desc: "Review 1,000 cards", tier: "gold", Icon: Trophy, xp: 200, coins: 150, test: (g) => g.stats.reviews >= 1000 },
  { id: "streak_3", name: "On a Roll", desc: "3-day streak", tier: "bronze", Icon: Flame, xp: 20, coins: 15, test: (g) => (g.longestStreak || 0) >= 3 },
  { id: "streak_7", name: "Week Warrior", desc: "7-day streak", tier: "silver", Icon: Calendar, xp: 50, coins: 40, test: (g) => (g.longestStreak || 0) >= 7 },
  { id: "streak_30", name: "Consistent", desc: "30-day streak", tier: "gold", Icon: Zap, xp: 150, coins: 120, test: (g) => (g.longestStreak || 0) >= 30 },
  { id: "quiz_1", name: "Quiz Rookie", desc: "Finish a quiz", tier: "bronze", Icon: FileText, xp: 15, coins: 10, test: (g) => g.stats.quizzes >= 1 },
  { id: "quiz_perfect", name: "Flawless", desc: "Score 100% on a quiz", tier: "silver", Icon: Award, xp: 50, coins: 40, test: (g) => g.stats.perfect >= 1 },
  { id: "quiz_10", name: "Quiz Master", desc: "Finish 10 quizzes", tier: "silver", Icon: Target, xp: 60, coins: 50, test: (g) => g.stats.quizzes >= 10 },
  { id: "lvl_5", name: "Level 5", desc: "Reach level 5", tier: "bronze", Icon: Star, xp: 0, coins: 30, test: (g) => levelInfo(g.xp).level >= 5 },
  { id: "lvl_10", name: "Level 10", desc: "Reach level 10", tier: "silver", Icon: Star, xp: 0, coins: 60, test: (g) => levelInfo(g.xp).level >= 10 },
  { id: "lvl_25", name: "Level 25", desc: "Reach level 25", tier: "gold", Icon: Crown, xp: 0, coins: 200, test: (g) => levelInfo(g.xp).level >= 25 },
  { id: "polyglot", name: "Polyglot", desc: "Study all three flashcard subjects", tier: "silver", Icon: Globe, xp: 40, coins: 30, test: (g, data) => new Set((data.cards || []).filter((c) => c.reps > 0).map((c) => c.subject)).size >= 3 },
  { id: "tutor", name: "Curious", desc: "Use the AI tutor", tier: "bronze", Icon: Cpu, xp: 15, coins: 10, test: (g) => !!g.flags.tutor },
  { id: "viz", name: "Visual Learner", desc: "Open a DSA visualizer", tier: "bronze", Icon: LineChart, xp: 15, coins: 10, test: (g) => !!g.flags.viz },
  { id: "rich", name: "Gem Vault", desc: "Bank 300 gems", tier: "silver", Icon: Gem, xp: 0, coins: 0, test: (g) => g.coins >= 300 },
];
function checkAchievements(g, data) {
  return ACHIEVEMENTS.filter((a) => !g.achievements[a.id] && a.test(g, data));
}

const SHOP_ITEMS = [
  { id: "av_owl", type: "avatar", value: "byte", name: "Byte keycap", cost: 80 },
  { id: "av_rocket", type: "avatar", value: "nova", name: "Nova pointer", cost: 120 },
  { id: "av_dragon", type: "avatar", value: "rex", name: "Rex node", cost: 200 },
  { id: "av_crown", type: "avatar", value: "crown", name: "Mastery crest", cost: 400 },
  { id: "ti_scholar", type: "title", value: "Scholar", name: "Title: Scholar", cost: 100 },
  { id: "ti_sensei", type: "title", value: "Sensei", name: "Title: Sensei", cost: 250 },
  { id: "ti_grandmaster", type: "title", value: "Grandmaster", name: "Title: Grandmaster", cost: 500 },
];
const DEFAULT_AVATAR = "byte";
const TIER_COL = {
  bronze: "text-[var(--sem-warn)] bg-[var(--sem-warn-soft)] border-[var(--sem-warn-border)]",
  silver: "text-[var(--text-secondary)] bg-[var(--bg-subtle)] border-[var(--border-strong)]",
  gold: "text-[var(--accent-primary-ink)] bg-[var(--accent-primary-soft)] border-[var(--accent-primary-border)]",
};

function freshData() {
  return {
    v: 3, subject: "dsa", dsaSection: "dsa1", cards: seedAll(),
    settings: { newPerDay: 20, dark: false }, daily: { day: todayStr(), newDone: 0 },
    streak: { count: 0, lastDay: null }, session: null, game: defaultGame(),
    profile: { name: "", email: "" }, aptSolved: {}, savedQuizzes: [],
    completedLessons: {}, openedChests: {}, codingSolved: {}, codingBookmarked: {},
    hearts: { count: 5, max: 5, unlimited: false, lastLostAt: null },
  };
}

function migrate(d) {
  if (!d) return freshData();
  let cards = (d.cards || []).map((c) => (c.subject ? c : { ...c, subject: "german" }));
  const have = new Set(cards.map((c) => c.id));
  const missing = [...seedReactCards(), ...seedDsaCards(), ...seedSem3CardsFrom(getSem3Sync())].filter((rc) => !have.has(rc.id));
  if (missing.length) cards = [...cards, ...missing];
  cards = cards.filter((c) => c.subject !== "aptitude");
  const dg = defaultGame();
  const game = d.game
    ? {
        ...dg, ...d.game,
        daily: { ...dg.daily, ...(d.game.daily || {}) },
        stats: { ...dg.stats, ...(d.game.stats || {}) },
        cosmetics: { ...dg.cosmetics, ...(d.game.cosmetics || {}), equipped: { ...dg.cosmetics.equipped, ...((d.game.cosmetics || {}).equipped || {}) } },
        flags: { ...(d.game.flags || {}) },
      }
    : dg;
  return {
    ...d,
    v: 3,
    subject: d.subject || "german",
    dsaSection: d.dsaSection || "dsa1",
    cards,
    streak: d.streak || { count: 0, lastDay: null },
    session: d.session || null,
    game,
    profile: d.profile || { name: "", email: "" },
    aptSolved: d.aptSolved || {},
    savedQuizzes: d.savedQuizzes || [],
    completedLessons: d.completedLessons || {},
    openedChests: d.openedChests || {},
    codingSolved: d.codingSolved || {},
    codingBookmarked: d.codingBookmarked || {},
    hearts: regenHearts(d.hearts),
  };
}

function makeBankQuiz(bank, section, n = 15) {
  return shuffle(bank).slice(0, n).map((item) => ({
    section, prompt: item.q, options: shuffle(item.o), answer: item.o[LETTER_IDX[item.c]],
  }));
}
function makeReactQuiz(n = 15) { return makeBankQuiz(REACT_QUIZ, "React", n); }
function makeDsaQuiz(n = 15) { return makeBankQuiz([...DSA_QUIZ, ...DSA2_QUIZ], "DSA (1 & 2)", n); }
function makeDsa2Quiz(n = 15) { return makeBankQuiz(DSA2_QUIZ, "DSA 2", n); }
function makeAptitudeQuiz(n = 15) { return makeBankQuiz(APTITUDE_QUIZ, "Aptitude", n); }
function makeAiQuiz(n = 15) { return makeBankQuiz(getSem3Sync()?.AI_QUIZ || [], "AI & Prompt Eng", n); }
function makeSepmQuiz(n = 15) { return makeBankQuiz(getSem3Sync()?.SEPM_QUIZ || [], "SEPM", n); }
function makeMlQuiz(n = 15) { return makeBankQuiz(getSem3Sync()?.ML_QUIZ || [], "Machine Learning", n); }
function makePlacePredictQuiz(n = 15) { return makeBankQuiz(getSem3Sync()?.PLACEPREDICT_QUIZ || [], "PlacePredict", n); }
function makeLruQuiz(n = 15) { return makeBankQuiz(getSem3Sync()?.LRU_QUIZ || [], "LRU Cache Project", n); }

const SUBJECTS = {
  dsa: { id: "dsa", label: "C++ DSA (1 & 2)", sub: "C++17 & STL · Visual", icon: Binary, badge: "C++" },
  placepredict: { id: "placepredict", label: "PlacePredict (Project)", sub: "90-min ML deep dive · Live app", icon: GraduationCap, badge: "PP" },
  lru: { id: "lru", label: "LRU Cache (Project)", sub: "60-min C++ mini project · Run & test", icon: Database, badge: "LRU" },
  ml: { id: "ml", label: "Machine Learning", sub: "Sklearn · Reg · Clf · KMeans · PCA", icon: LineChart, badge: "ML" },
  ai: { id: "ai", label: "AI Tools & Prompting", sub: "CO1–CO5 · Workflows · Ethics", icon: Wand2, badge: "AI" },
  sepm: { id: "sepm", label: "SEPM (Sem 3)", sub: "SDLC · SRS · UML · CPM · Scrum", icon: CheckSquare, badge: "SE" },
  german: { id: "german", label: "German A1", sub: "Deutsch lernen", icon: Languages, badge: "DE" },
  react: { id: "react", label: "React", sub: "Frontend & Hooks", icon: Atom, badge: "RE" },
  aptitude: { id: "aptitude", label: "Aptitude", sub: "Quant · DILR", icon: Calculator, badge: "QA" },
};
const SUBJECT_LIST = Object.values(SUBJECTS);

/* ═══════════════════════════ GENERATORS (GERMAN) ═══════════════════════════ */
function genTF() {
  const s = pick(TF);
  return { section: "True / False", sub: "Richtig oder Falsch?", prompt: s.t, options: ["Richtig (true)", "Falsch (false)"], answer: s.a ? "Richtig (true)" : "Falsch (false)", explain: s.e, translate: { items: [{ key: "Translation", val: s.en }] } };
}
function genNum(max = 100) {
  const n = 1 + Math.floor(Math.random() * max), ans = n2g(n), pool = new Set([ans]);
  while (pool.size < 4) pool.add(n2g(1 + Math.floor(Math.random() * max)));
  return { section: "Numbers", sub: "Spell it in German", prompt: String(n), options: shuffle([...pool]), answer: ans, translate: numTranslate(n) };
}
function genReading() {
  const p = pick(PASSAGES), q = pick(p.q);
  return { section: "Reading", passage: p.text, sub: "Lies und antworte.", prompt: q.q, options: shuffle([...q.o]), answer: q.a, translate: { items: [{ key: "Passage", val: p.en }, { key: "Question", val: q.qen }] } };
}
function genEN2DE() {
  const item = pick(EN2DE), pool = new Set([item.de]), others = EN2DE.filter((x) => x.de !== item.de && x.en !== item.en);
  while (pool.size < 4 && pool.size < others.length + 1) pool.add(pick(others).de);
  return { section: "English → German", sub: "Choose the German", prompt: item.en, options: shuffle([...pool]), answer: item.de, translate: null };
}
function genCountry() {
  const c = pick(DECKS.countries), langs = [...new Set(DECKS.countries.map((x) => x.lang))], pool = new Set([c.lang]);
  while (pool.size < 4) pool.add(pick(langs));
  return { section: "Languages", sub: c.note || c.de, prompt: "Welche Sprache spricht man in " + c.de + "?", options: shuffle([...pool]), answer: c.lang, translate: { items: [{ key: "Question", val: "What language is spoken in " + (c.note || c.de) + "?" }] } };
}
function genTime() {
  const mins = [0, 5, 10, 15, 20, 30, 40, 45, 50, 55];
  const mk = () => { const h = 1 + Math.floor(Math.random() * 12), m = pick(mins); return { label: h + ":" + pad2(m), expr: timeInformal(h, m), h, m }; };
  const target = mk(), pool = new Set([target.expr]); let g = 0;
  while (pool.size < 4 && g++ < 50) pool.add(mk().expr);
  return { section: "Time", sub: "Informell (Uhrzeit)", prompt: target.label, options: shuffle([...pool]), answer: target.expr, translate: timeTranslate(target.h, target.m) };
}
function buildN(gen, n) { return Array.from({ length: n }, gen); }
function buildTest() { return [...buildN(genTF, 5), ...buildN(genNum, 5), ...buildN(genReading, 5), ...buildN(genEN2DE, 5), ...buildN(genCountry, 5), ...buildN(genTime, 5)]; }
function buildDeckQ(deck) {
  return shuffle(deck).slice(0, Math.min(12, deck.length)).map((card) => {
    const pool = new Set([card.de]), others = deck.filter((c) => c.de !== card.de && c.en !== card.en);
    while (pool.size < 4 && pool.size < others.length + 1) pool.add(pick(others).de);
    return { section: "Vocabulary", sub: "Choose the German", prompt: card.en, options: shuffle([...pool]), answer: card.de, translate: card.note ? { items: [{ key: "Note", val: card.note }] } : null };
  });
}

/* ═══════════════════════════ SHARED UI & CONFETTI ═══════════════════════════ */

function Confetti() {
  return null;
}

function CelebrationModal({ item, onClose }) {
  useEffect(() => {
    if (!item) return;
    const t = setTimeout(onClose, 4200);
    return () => clearTimeout(t);
  }, [item, onClose]);
  const isLevel = item?.kind === "level";
  const AchIcon = item?.a?.Icon || Trophy;
  return (
    <>
      <AppleSheetModal isOpen={!!item} onClose={onClose} maxWidth="max-w-xs" ariaLabel="Achievement unlocked" zClass="z-[61]">
        {item && (
          <div className="p-6 text-center space-y-3">
            <div className="flex justify-center"><AlgoMascot mood="cheer" size={64} /></div>
            {isLevel ? (
              <>
                <div className="mx-auto w-12 h-12 rounded-xl bg-[var(--accent-primary-soft)] border border-[var(--accent-primary-border)] text-[var(--accent-primary-ink)] flex items-center justify-center text-xl font-mono font-medium tabular-nums">{item.level}</div>
                <h2 className="font-studio text-2xl font-medium text-[var(--text-main)]">Level {item.level}</h2>
                <p className="text-sm text-[var(--text-secondary)]">Earned +{COINS_PER_LEVEL} gems for reaching a new tier</p>
              </>
            ) : (
              <>
                <div className="mx-auto w-12 h-12 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] text-[var(--accent-primary-ink)] flex items-center justify-center">
                  <AchIcon size={20} strokeWidth={1.5} />
                </div>
                <div className={`inline-block rounded-md border px-2 py-0.5 text-xs font-mono ${TIER_COL[item.a.tier] || ""}`}>{item.a.tier}</div>
                <h2 className="font-studio text-xl font-medium text-[var(--text-main)]">{item.a.name}</h2>
                <p className="text-xs text-[var(--text-secondary)]">{item.a.desc}</p>
                <p className="text-xs text-[var(--accent-primary-ink)] font-mono tabular-nums">+{item.a.xp} XP{item.a.coins ? ` · +${item.a.coins} gems` : ""}</p>
              </>
            )}
            <DuoBtn variant="primary" full onClick={onClose}>Continue</DuoBtn>
          </div>
        )}
      </AppleSheetModal>
    </>
  );
}

function Btn({ children, onClick, kind = "ghost", className = "", disabled }) {
  const base = "duo-btn inline-flex items-center justify-center gap-2 rounded-lg h-10 text-sm font-medium transition-colors px-4 select-none disabled:opacity-45 disabled:pointer-events-none";
  const k = {
    primary: "bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] border border-transparent",
    ghost: "bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]",
    danger: "bg-[var(--bg-surface)] text-[var(--sem-negative)] border border-[var(--sem-negative-border)] hover:bg-[var(--sem-negative-soft)]",
  };
  return <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${k[kind]} ${className}`}>{children}</button>;
}

function Bar({ value, max }) { return <DuoProgressBar value={value} max={max} color="green" height="h-2" />; }

function Keys({ items }) {
  return (
    <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-[var(--text-muted)]">
      {items.map(([k, label]) => (
        <span key={k} className="inline-flex items-center gap-1.5">
          <kbd className="studio-keycap h-5 px-1.5 text-[11px]">{k}</kbd>
          <span>{label}</span>
        </span>
      ))}
    </div>
  );
}

function RatingBtn({ label, sub, onClick, tone }) {
  const t = {
    again: "bg-[var(--sem-negative-soft)] text-[var(--sem-negative)] border-[var(--sem-negative-border)] hover:opacity-90",
    hard: "bg-[var(--sem-warn-soft)] text-[var(--sem-warn)] border-[var(--sem-warn-border)] hover:opacity-90",
    good: "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent hover:bg-[var(--cta-bg-hover)]",
    easy: "bg-[var(--bg-subtle)] text-[var(--text-main)] border-[var(--border-strong)] hover:bg-[var(--bg-hover)]",
  };
  return (
    <button type="button" onClick={onClick} className={`duo-btn flex-1 flex flex-col items-center gap-0.5 rounded-xl border px-2 py-3 ${t[tone]}`}>
      <span className="text-sm font-medium">{label}</span>
      <span className="text-[11px] font-mono opacity-80 tabular-nums">{sub}</span>
    </button>
  );
}

function TranslatePanel({ t }) {
  return (
    <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-4 py-3 space-y-2 mt-2">
      {t.items.map(({ key, val }) => (
        <div key={key}>
          <div className="text-xs font-mono text-[var(--accent-primary-ink)]">{key}</div>
          <div className="text-sm text-[var(--text-main)] leading-snug mt-0.5">{val}</div>
        </div>
      ))}
    </div>
  );
}

function XpStrip({ game, onProfile }) {
  const { level, into, span } = levelInfo(game.xp);
  return (
    <button type="button" onClick={onProfile} className="w-full studio-card px-4 py-3 flex items-center gap-4 hover:border-[var(--border-strong)] transition-colors">
      <div className="studio-keycap studio-keycap-accent shrink-0 w-10 h-10 flex-col leading-none">
        <span className="text-[9px]">Lv</span>
        <span className="text-sm font-medium">{level}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between text-xs font-mono text-[var(--text-muted)] mb-1.5 tabular-nums">
          <span>Level {level}</span>
          <span>{into}/{span} XP</span>
        </div>
        <DuoProgressBar value={into} max={span} color="green" height="h-2" />
      </div>
      <div className="shrink-0 inline-flex items-center gap-1.5 text-sm font-mono font-medium text-[var(--text-main)] tabular-nums">
        <Gem size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" /> {game.coins}
      </div>
    </button>
  );
}

/* ═══════════════════════════ AUTH & LEADERBOARD ═══════════════════════════ */

function JoinLeaderboard({ onOpenAuth }) {
  return (
    <div className="studio-card p-5 space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)]">
        <Trophy size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" /> Join the leaderboard
      </div>
      <p className="text-xs text-[var(--text-secondary)]">
        Sign in or create a free password-protected account to track your leaderboard rank and sync progress across devices.
      </p>
      <DuoBtn variant="primary" full onClick={() => onOpenAuth && onOpenAuth("login")}>
        <LogIn size={15} strokeWidth={1.6} /> Sign in / Create account
      </DuoBtn>
    </div>
  );
}

function AccountSecurityCard({ authUser, aiAccess, onOpenAuth, onSignOut, onFlash }) {
  const [showChangePw, setShowChangePw] = useState(false);
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCur, setShowCur] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwErr, setPwErr] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  if (!authUser) {
    return (
      <div className="studio-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-medium text-[var(--text-main)]">Browsing as Guest (local only)</div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Sign in or create an account to save progress on the server and unlock AI Mentor access.
            </p>
          </div>
          <span className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--text-muted)] shrink-0">
            Guest
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn kind="primary" onClick={() => onOpenAuth && onOpenAuth("login")}>
            <LogIn size={15} strokeWidth={1.6} /> Sign in
          </Btn>
          <Btn onClick={() => onOpenAuth && onOpenAuth("register")}>
            Create account
          </Btn>
        </div>
      </div>
    );
  }

  const aiActive = !!aiAccess?.authorized;

  async function handlePwSubmit(e) {
    e?.preventDefault();
    setPwErr("");
    setPwMsg("");
    if (newPw.length < 8) {
      setPwErr("New password must be at least 8 characters.");
      return;
    }
    if (newPw !== confirmPw) {
      setPwErr("New passwords do not match.");
      return;
    }
    setSavingPw(true);
    try {
      const res = await authChangePassword({ currentPassword: curPw, newPassword: newPw });
      setPwMsg(res.message || "Password updated.");
      setCurPw("");
      setNewPw("");
      setConfirmPw("");
      setShowChangePw(false);
      onFlash && onFlash("Password updated");
    } catch (error) {
      setPwErr(error?.message || "Could not update password.");
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div className="studio-card p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-[var(--text-main)]">Account &amp; Security</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-2 py-0.5 text-[10px] font-mono text-[var(--sem-positive)]">
              <CheckCircle2 size={11} /> Verified
            </span>
            <span className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]">
              {authUser.role === "admin" ? "Admin" : "Student"}
            </span>
          </div>
          <div className="text-xs font-mono text-[var(--text-secondary)] truncate">{authUser.email}</div>
          <div className="text-xs text-[var(--text-muted)]">
            AI Mentor:{" "}
            <span className={aiActive ? "text-[var(--sem-positive)] font-medium" : "text-[var(--sem-warn)] font-medium"}>
              {aiActive ? "Authorized (NVIDIA NIM active)" : "Waiting for Admin email approval"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={() => { setShowChangePw((v) => !v); setPwErr(""); setPwMsg(""); }}>
            <KeyRound size={15} strokeWidth={1.6} /> Change Password
          </Btn>
          <Btn kind="danger" onClick={onSignOut}>
            <LogOut size={15} strokeWidth={1.6} /> Sign out
          </Btn>
        </div>
      </div>

      {pwMsg && (
        <div className="rounded-lg border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-3 py-2 text-xs text-[var(--sem-positive)]">
          {pwMsg}
        </div>
      )}

      {showChangePw && (
        <form onSubmit={handlePwSubmit} className="space-y-2.5 pt-3 border-t border-[var(--border-soft)]">
          <div>
            <label htmlFor="sec-cur-pw" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Current password
            </label>
            <div className="relative">
              <input
                id="sec-cur-pw"
                type={showCur ? "text" : "password"}
                required
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
                autoComplete="current-password"
                className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 pr-9 text-xs"
              />
              <button
                type="button"
                onClick={() => setShowCur((v) => !v)}
                aria-label={showCur ? "Hide current password" : "Show current password"}
                className="absolute right-2 top-1.5 w-6 h-6 flex items-center justify-center text-[var(--text-muted)]"
              >
                {showCur ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="sec-new-pw" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                New password (min 8 chars)
              </label>
              <input
                id="sec-new-pw"
                type="password"
                required
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                autoComplete="new-password"
                className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="sec-confirm-pw" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Confirm new password
              </label>
              <input
                id="sec-confirm-pw"
                type="password"
                required
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                autoComplete="new-password"
                className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-xs"
              />
            </div>
          </div>
          {pwErr && (
            <div className="text-xs text-[var(--sem-negative)]">{pwErr}</div>
          )}
          <div className="flex gap-2">
            <Btn kind="primary" disabled={savingPw || curPw.length === 0 || newPw.length < 8} type="submit">
              {savingPw ? "Updating..." : "Save Password"}
            </Btn>
            <Btn onClick={() => setShowChangePw(false)}>Cancel</Btn>
          </div>
        </form>
      )}
    </div>
  );
}

function LoginGate({ onSubmit }) {
  const [name, setName] = useState(""), [email, setEmail] = useState("");
  const valid = name.trim() && /\S+@\S+\.\S+/.test(email);
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-4">
      <div className="w-full max-w-sm studio-card p-6 space-y-4">
        <div className="flex justify-center"><AlgoMascot mood="happy" size={64} /></div>
        <div className="text-center space-y-1">
          <h1 className="font-studio text-2xl font-medium text-[var(--text-main)]">Sign in to AlgoLingo</h1>
          <p className="text-sm text-[var(--text-secondary)]">Save your curriculum path, Code 100 progress, and review streak across devices.</p>
        </div>
        <div>
          <label htmlFor="login-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Name</label>
          <input id="login-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Lovelace" autoFocus className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-sm" />
        </div>
        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Email address</label>
          <input id="login-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@email.com" autoComplete="email"
            onKeyDown={(e) => { if (e.key === "Enter" && valid) onSubmit(name, email); }}
            className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-sm" />
        </div>
        <DuoBtn variant="primary" size="lg" full disabled={!valid} onClick={() => onSubmit(name, email)}>Continue</DuoBtn>
        <p className="text-xs text-[var(--text-muted)] text-center">No password needed; your email identifies your local and synced saves.</p>
      </div>
    </div>
  );
}

function Leaderboard({ meKey, limitCount = 100 }) {
  const [rows, setRows] = useState(null);
  const load = () => { setRows(null); cloudLeaderboard(limitCount).then(setRows); };
  useEffect(load, [limitCount]);
  if (rows === null) return <div className="text-xs text-[var(--text-muted)] py-4 text-center"><Loader2 size={16} strokeWidth={1.5} className="animate-spin inline" /> Loading</div>;
  if (!rows.length) return <div className="text-xs text-[var(--text-muted)] py-4 text-center">No players yet. <button type="button" onClick={load} className="text-[var(--accent-primary-ink)] hover:underline">Refresh</button></div>;
  return (
    <div className="space-y-2">
      <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">
        {rows.map((r, i) => (
          <div key={r.id} className={`flex items-center gap-3 px-4 py-3 ${r.id === meKey ? "bg-[var(--accent-primary-soft)]" : ""}`}>
            <span className={`studio-keycap w-7 h-6 text-xs ${i < 3 ? "studio-keycap-accent" : ""}`}>{i + 1}</span>
            <span className="flex-1 truncate text-sm font-medium text-[var(--text-main)]">{r.name || "Anonymous"}{r.id === meKey ? " (you)" : ""}</span>
            <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">Lv {r.level || 1}</span>
            <span className="text-xs font-mono font-medium text-[var(--text-main)] tabular-nums w-20 text-right">{r.xp || 0} XP</span>
          </div>
        ))}
      </div>
      <button type="button" onClick={load} className="w-full text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] py-1 transition-colors">Refresh</button>
    </div>
  );
}

function AdminPanel({ onOpenAdmin }) {
  return (
    <div className="studio-card p-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="text-sm font-medium text-[var(--text-main)]">Admin Access &amp; NVIDIA NIM Control</div>
        <div className="text-xs text-[var(--text-secondary)] mt-0.5">
          Add or remove authorized student emails, inspect AI model health, and export learner stats.
        </div>
      </div>
      <Btn kind="primary" onClick={onOpenAdmin}>
        <ShieldCheck size={15} strokeWidth={1.6} /> Open Admin Dashboard
      </Btn>
    </div>
  );
}

/* ═══════════════════════════ MARKDOWN + LATEX ═══════════════════════════ */

function normalizeMath(s) {
  return String(s || "").replace(/(?<!\\)\\\[|(?<!\\)\\\]/g, "$$$$").replace(/(?<!\\)\\\(|(?<!\\)\\\)/g, "$$");
}
function Latex({ tex, block }) {
  const [k, setK] = useState(getKatexSync);
  useEffect(() => {
    if (k) return;
    let alive = true;
    loadKatex().then((mod) => { if (alive && mod) setK(mod); });
    return () => { alive = false; };
  }, [k]);
  if (!k) {
    return <span className={block ? "block my-1 overflow-x-auto font-mono text-xs" : "font-mono"}>{String(tex)}</span>;
  }
  const t = String(tex).replace(/(?<!\\)[#%]/g, (c) => "\\" + c);
  let html = "";
  try { html = k.renderToString(t, { displayMode: !!block, throwOnError: false }); } catch { html = String(tex); }
  return <span className={block ? "block my-1 overflow-x-auto" : ""} dangerouslySetInnerHTML={{ __html: html }} />;
}
function mdInline(text, kp) {
  const out = [];
  const re = /(\$\$[^$]+\$\$|\$[^$\n]+\$|\\\([^)]+\\\)|`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_)/g;
  let last = 0, m, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("$$")) out.push(<Latex key={kp + i} tex={t.slice(2, -2)} block />);
    else if (t.startsWith("$")) out.push(<Latex key={kp + i} tex={t.slice(1, -1)} />);
    else if (t.startsWith("\\(")) out.push(<Latex key={kp + i} tex={t.slice(2, -2)} />);
    else if (t.startsWith("`")) out.push(<code key={kp + i} className="px-1 py-0.5 rounded bg-black/10 font-mono text-[0.9em]">{t.slice(1, -1)}</code>);
    else if (t.startsWith("**") || t.startsWith("__")) out.push(<strong key={kp + i}>{t.slice(2, -2)}</strong>);
    else out.push(<em key={kp + i}>{t.slice(1, -1)}</em>);
    last = m.index + t.length; i++;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
function MathText({ text, className = "" }) {
  const lines = normalizeMath(text).split("\n");
  return (
    <div className={className}>
      {lines.map((line, li) => {
        const parts = line.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g).filter((p) => p !== "");
        return (
          <div key={li} className="leading-relaxed">
            {parts.map((p, i) =>
              p.startsWith("$$") ? <Latex key={i} tex={p.slice(2, -2)} block />
              : p.startsWith("$") ? <Latex key={i} tex={p.slice(1, -1)} />
              : <span key={i}>{p}</span>)}
          </div>
        );
      })}
    </div>
  );
}
function Markdown({ text, className = "" }) {
  const lines = normalizeMath(text).split("\n"), blocks = [];
  let i = 0;
  const isItem = (l) => /^\s*([-*+]|\d+\.)\s+/.test(l);
  const isHr = (l) => /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l);
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim().startsWith("```")) {
      const buf = []; i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) { buf.push(lines[i]); i++; }
      i++;
      blocks.push(<pre key={blocks.length} className="my-1.5 overflow-auto rounded-lg bg-black/10 p-2 text-[0.85em] font-mono whitespace-pre">{buf.join("\n")}</pre>);
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) { blocks.push(<div key={blocks.length} className="font-semibold mt-1.5 mb-0.5">{mdInline(h[2], blocks.length + "-")}</div>); i++; continue; }
    if (isHr(line)) { blocks.push(<hr key={blocks.length} className="my-2 border-stone-200" />); i++; continue; }
    const isTableSep = (l) => /^[\s|:-]+$/.test(l) && l.includes("|") && l.includes("-");
    if (line.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      const header = cells(line), aligns = cells(lines[i + 1]).map((s) => (s.startsWith(":") && s.endsWith(":")) ? "center" : s.endsWith(":") ? "right" : "left");
      const al = (j) => aligns[j] === "center" ? "text-center" : aligns[j] === "right" ? "text-right" : "text-left";
      i += 2; const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "" && !isHr(lines[i])) { rows.push(cells(lines[i])); i++; }
      blocks.push(
        <div key={blocks.length} className="my-1.5 overflow-x-auto">
          <table className="w-full text-[0.92em] border-collapse">
            <thead><tr>{header.map((c, j) => <th key={j} className={`border border-stone-300 px-2 py-1 font-semibold bg-black/5 ${al(j)}`}>{mdInline(c, blocks.length + "-h" + j + "-")}</th>)}</tr></thead>
            <tbody>{rows.map((r, ri) => <tr key={ri}>{r.map((c, j) => <td key={j} className={`border border-stone-200 px-2 py-1 ${al(j)}`}>{mdInline(c, blocks.length + "-" + ri + "-" + j + "-")}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
      continue;
    }
    if (isItem(line)) {
      const ordered = /^\s*\d+\./.test(line), items = [];
      while (i < lines.length && isItem(lines[i])) { items.push(<li key={items.length}>{mdInline(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, ""), blocks.length + "-" + items.length + "-")}</li>); i++; }
      blocks.push(ordered ? <ol key={blocks.length} className="list-decimal pl-5 my-1 space-y-0.5">{items}</ol> : <ul key={blocks.length} className="list-disc pl-5 my-1 space-y-0.5">{items}</ul>);
      continue;
    }
    if (line.trim() === "") { i++; continue; }
    const buf = [];
    while (i < lines.length && lines[i].trim() !== "" && !lines[i].trim().startsWith("```") && !/^#{1,6}\s/.test(lines[i]) && !isItem(lines[i]) && !isHr(lines[i])) { buf.push(lines[i]); i++; }
    blocks.push(<p key={blocks.length} className="my-1 first:mt-0 last:mb-0">{mdInline(buf.join(" "), blocks.length + "-")}</p>);
  }
  return <div className={className}>{blocks}</div>;
}

/* ═══════════════════════════ NVIDIA NIM AI MENTOR (ALLOWLISTED) ═══════════════════════════ */

let _activeMentorEmail = "";
function setActiveMentorEmail(email) {
  _activeMentorEmail = String(email || "").trim().toLowerCase();
}
function getActiveMentorEmail() {
  return _activeMentorEmail;
}

async function nimChat(messages, { email, model, json = false, temperature = 0.35, max_tokens = 1024 } = {}) {
  const res = await aiMentorChat({
    email: email || getActiveMentorEmail(),
    messages,
    model: model || loadNimModel(),
    json,
    temperature,
    maxTokens: max_tokens,
  });
  return (res.content || "").trim();
}
async function nimChatRaw(messages, { email, model, tools, temperature = 0.35, max_tokens = 1200 } = {}) {
  const res = await aiMentorChat({
    email: email || getActiveMentorEmail(),
    messages,
    model: model || loadNimModel(),
    temperature,
    maxTokens: max_tokens,
    tools,
  });
  return res.message || { role: "assistant", content: res.content || "" };
}
function stripFences(txt) { return txt.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim(); }

async function callAI(notes) {
  const txt = await nimChat([{ role: "user", content: 'Turn these study notes into spaced-repetition flashcards.\nReturn ONLY JSON {"cards":[{"front":"...","back":"..."}]}.\nOne atomic fact per card. Max 20 cards.\n\nNOTES:\n' + notes }], { json: true, temperature: 0.3 });
  const parsed = JSON.parse(stripFences(txt));
  const arr = Array.isArray(parsed) ? parsed : (parsed.cards || []);
  return arr.filter((x) => x.front && x.back).map((x) => ({ front: String(x.front), back: String(x.back) }));
}
async function categorizeCards(cards, existingDecks, subjectLabel) {
  const list = cards.map((c, i) => `${i}: ${c.front} => ${c.back}`).join("\n");
  const txt = await nimChat([{ role: "user", content: `Group these ${subjectLabel} flashcards into modules. Existing modules: ${existingDecks.join(", ") || "(none)"}. Return ONLY JSON {"decks":["module 0",...]}.\n\nCARDS:\n${list}` }], { json: true, temperature: 0.2 });
  const parsed = JSON.parse(stripFences(txt));
  const decks = Array.isArray(parsed) ? parsed : (parsed.decks || []);
  return cards.map((c, i) => ({ ...c, deck: decks[i] ? String(decks[i]).slice(0, 40) : undefined }));
}
async function callAIQuiz(topic, _unused, n = 8) {
  const txt = await nimChat([{ role: "user", content: 'Create a beginner-friendly multiple-choice quiz from the topic below. Return ONLY JSON: {"questions":[{"prompt":"...","options":["a","b","c","d"],"answer":"<exact option text>","explain":"one clear plain-English sentence"}]}. Exactly 4 options each. Max ' + n + ' questions.\n\nTOPIC:\n' + topic }], { json: true, temperature: 0.5, max_tokens: 2048 });
  const parsed = JSON.parse(stripFences(txt));
  const arr = Array.isArray(parsed) ? parsed : (parsed.questions || []);
  return arr.filter((x) => x.prompt && Array.isArray(x.options) && x.options.length >= 2 && x.answer)
    .map((x) => ({ section: "AI Quiz", prompt: String(x.prompt), options: shuffle(x.options.map(String)), answer: String(x.answer), explain: x.explain ? String(x.explain) : undefined }))
    .filter((x) => x.options.includes(x.answer));
}
function subjectCourse(subject, userCards = []) {
  const byCh = {};
  const add = (cat, text) => { if (!cat || !text) return; (byCh[cat] = byCh[cat] || []).push(text); };
  if (subject === "aptitude") {
    APTITUDE_MODULE_CARDS.forEach(([c, q, a]) => add(c, `${q} — ${a}`));
    APTITUDE_PROBLEMS.forEach((p) => add(p.topic, `${qPreview(p.q)} (answer: ${p.answer})`));
  } else if (subject === "dsa") {
    [...DSA_MODULE_CARDS, ...DSA2_MODULE_CARDS].forEach(([c, q, a]) => add(c, `${q} — ${a}`));
  } else if (subject === "react") {
    REACT_MODULE_CARDS.forEach(([c, q, a]) => add(c, `${q} — ${a}`));
  } else if (subject === "ai") {
    (getSem3Sync()?.AI_MODULE_CARDS || []).forEach(([c, q, a]) => add(c, `${q} — ${a}`));
  } else if (subject === "sepm") {
    (getSem3Sync()?.SEPM_MODULE_CARDS || []).forEach(([c, q, a]) => add(c, `${q} — ${a}`));
  } else if (subject === "ml") {
    (getSem3Sync()?.ML_MODULE_CARDS || []).forEach(([c, q, a]) => add(c, `${q} — ${a}`));
  } else if (subject === "placepredict") {
    (getSem3Sync()?.PLACEPREDICT_MODULE_CARDS || []).forEach(([c, q, a]) => add(c, `${q} — ${a}`));
  } else if (subject === "lru") {
    (getSem3Sync()?.LRU_MODULE_CARDS || []).forEach(([c, q, a]) => add(c, `${q} — ${a}`));
  }
  userCards.forEach((c) => add(c.deck || "General", `${c.front} — ${c.back}`));
  return byCh;
}
async function callAICourseQuiz(subjectLabel, course, chapters, perChapter = 2) {
  const blocks = chapters.map((ch) => `### Chapter: ${ch}\n${(course[ch] || []).slice(0, 12).join("\n")}`).join("\n\n");
  const txt = await nimChat([{ role: "user", content: `Create one balanced MCQ ${subjectLabel} quiz covering ALL chapters below (${perChapter} question(s) per chapter). Return ONLY JSON {"questions":[{"chapter":"...","prompt":"...","options":["a","b","c","d"],"answer":"<exact option>","explain":"..."}]}.\n\n${blocks}` }], { json: true, temperature: 0.5, max_tokens: 4096 });
  const parsed = JSON.parse(stripFences(txt));
  const arr = Array.isArray(parsed) ? parsed : (parsed.questions || []);
  return arr.filter((x) => x.prompt && Array.isArray(x.options) && x.options.length >= 2 && x.answer)
    .map((x) => ({ section: x.chapter ? String(x.chapter) : subjectLabel, prompt: String(x.prompt), options: shuffle(x.options.map(String)), answer: String(x.answer), explain: x.explain ? String(x.explain) : undefined }))
    .filter((x) => x.options.includes(x.answer));
}
async function explainAnswer({ prompt, options, answer, picked }, subjectLabel) {
  return nimChat([{ role: "user", content: `Friendly ${subjectLabel} mentor. Question: ${prompt}\nOptions: ${options.join(" | ")}\nCorrect: ${answer}\nPicked: ${picked}\nExplain simply in 2-3 clear plain-English sentences.` }], { temperature: 0.3, max_tokens: 512 });
}
async function aiEditCard(card, instruction, subjectLabel) {
  const txt = await nimChat([{ role: "user", content: `Edit this ${subjectLabel} flashcard per: ${instruction}. Return ONLY JSON {"front":"...","back":"..."}.\nFront: ${card.front}\nBack: ${card.back}` }], { json: true, temperature: 0.2, max_tokens: 512 });
  const p = JSON.parse(stripFences(txt));
  return { front: String(p.front || card.front), back: String(p.back || card.back) };
}

function AIExplain({ run, label = "Explain with AI Mentor", subjectLabel = "this subject", chatContext }) {
  const [text, setText] = useState(""), [loading, setLoading] = useState(false), [err, setErr] = useState(""), [chatOpen, setChatOpen] = useState(false);
  const chatBtn = chatContext ? (
    <button type="button" onClick={() => setChatOpen(true)} className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary-ink)] hover:underline py-1">
      <MessageCircle size={14} strokeWidth={1.5} /> Chat with Mentor
    </button>
  ) : null;
  return (
    <div>
      {text ? (
        <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-4 py-3 text-xs text-[var(--text-main)] leading-relaxed">
          <div className="flex items-center gap-1.5 font-medium text-[var(--accent-primary-ink)] mb-1"><Lightbulb size={14} strokeWidth={1.5} /> AI Mentor explanation</div>
          <Markdown text={text} />
          {chatBtn && <div className="mt-2 pt-2 border-t border-[var(--border-soft)]">{chatBtn}</div>}
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <button type="button" disabled={loading} onClick={async () => { setErr(""); setLoading(true); try { setText(await run()); } catch (e) { setErr(e?.message || "request failed"); } setLoading(false); }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] py-1 disabled:opacity-50 transition-colors">
            {loading ? <Loader2 size={14} strokeWidth={1.5} className="animate-spin" /> : <Lightbulb size={14} strokeWidth={1.5} />} {loading ? "Thinking" : label}
          </button>
          {chatBtn}
        </div>
      )}
      {err && <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--sem-warn)]"><AlertCircle size={14} strokeWidth={1.5} />{err}</div>}
      {chatOpen && <ChatPopup subjectLabel={subjectLabel} context={chatContext} onClose={() => setChatOpen(false)} />}
    </div>
  );
}

function AICardEdit({ card, subjectLabel = "this subject", onEdit }) {
  const [open, setOpen] = useState(false), [instr, setInstr] = useState(""), [loading, setLoading] = useState(false), [err, setErr] = useState("");
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] py-1 transition-colors"><Wand2 size={14} strokeWidth={1.5} /> Edit with AI</button>;
  return (
    <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-3 space-y-2">
      <input value={instr} onChange={(e) => setInstr(e.target.value)} autoFocus placeholder="Describe edit" className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-main)]" />
      <div className="flex gap-2">
        <Btn kind="primary" disabled={!instr.trim() || loading} onClick={async () => { setErr(""); setLoading(true); try { const fields = await aiEditCard(card, instr.trim(), subjectLabel); onEdit(fields); setOpen(false); setInstr(""); } catch (e) { setErr(e?.message || "edit failed"); } setLoading(false); }}>
          {loading ? <Loader2 size={14} strokeWidth={1.5} className="animate-spin" /> : <Wand2 size={14} strokeWidth={1.5} />} Apply
        </Btn>
        <Btn onClick={() => { setOpen(false); setInstr(""); setErr(""); }}>Cancel</Btn>
      </div>
      {err && <div className="text-xs text-[var(--sem-warn)]">{err}</div>}
    </div>
  );
}

/* ═══════════════════════════ EXAM, SRS, DRILLS ═══════════════════════════ */

function Exam({ make, sectioned, onReview, subjectLabel = "this subject", timeLimitSec = 0, onAddMissed, onGame }) {
  const [questions, setQuestions] = useState(make);
  const [qi, setQi] = useState(0), [picked, setPk] = useState(null), [history, setH] = useState([]);
  const [showT, setShowT] = useState(false), [timeLeft, setTimeLeft] = useState(timeLimitSec);
  const [added, setAdded] = useState(false), [combo, setCombo] = useState(0);
  const finishedFired = useRef(false);
  const finished = qi >= questions.length, q = finished ? null : questions[qi], answered = picked !== null;

  useEffect(() => {
    if (!timeLimitSec || finished) return;
    if (timeLeft <= 0) { setQi(questions.length); return; }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, timeLimitSec, finished, questions.length]);

  useEffect(() => {
    if (finished && !finishedFired.current) {
      finishedFired.current = true;
      const ok = history.filter((h) => h.ok).length;
      onGame && onGame("quizDone", { pct: questions.length ? Math.round((ok / questions.length) * 100) : 0 });
    }
    if (!finished) finishedFired.current = false;
  }, [finished]);

  function choose(opt) {
    if (picked) return;
    setPk(opt);
    const ok = opt === q.answer;
    setH((h) => [...h, { q, picked: opt, ok }]);
    onReview && onReview(ok);
    if (ok) { onGame && onGame("quizAnswer", { ok: true, mult: 1 + Math.min(combo, 5) * 0.1 }); setCombo((c) => c + 1); }
    else { onGame && onGame("quizAnswer", { ok: false }); setCombo(0); }
  }
  function next() { setPk(null); setShowT(false); setQi((n) => n + 1); }

  useEffect(() => {
    if (finished) return;
    function onKey(e) {
      if (isTypingTarget()) return;
      if (!answered) {
        const idx = parseInt(e.key, 10);
        if (idx >= 1 && idx <= (q.options || []).length) { e.preventDefault(); choose(q.options[idx - 1]); }
      } else {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); }
        if ((e.key === "t" || e.key === "T") && q.translate) { e.preventDefault(); setShowT((v) => !v); }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [qi, answered, q, finished]);

  if (finished) {
    const total = questions.length, ok = history.filter((h) => h.ok).length;
    const secs = [...new Set(questions.map((x) => x.section))], missed = history.filter((h) => !h.ok);
    return (
      <div className="text-center space-y-4">
        <AlgoMascot mood={ok === total ? "cheer" : "happy"} size={64} className="mx-auto" />
        <div className="text-4xl font-mono font-medium text-[var(--text-main)] tabular-nums">{ok}/{total}</div>
        <p className="text-sm text-[var(--text-secondary)] tabular-nums">{Math.round(ok / Math.max(1, total) * 100)}% · {ok === total ? "Perfect" : ok >= total * 0.8 ? "Strong" : "Keep going"}</p>
        {sectioned && secs.length > 1 && (
          <div className="text-left space-y-2">
            {secs.map((sec) => {
              const sh = history.filter((h) => h.q.section === sec), sc = sh.filter((h) => h.ok).length;
              return <div key={sec} className="flex justify-between rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-4 py-2 text-sm"><span className="text-[var(--text-secondary)]">{sec}</span><span className={sc === sh.length ? "font-mono font-medium text-[var(--sem-positive)] tabular-nums" : "font-mono font-medium text-[var(--text-main)] tabular-nums"}>{sc}/{sh.length}</span></div>;
            })}
          </div>
        )}
        {missed.length > 0 && (
          <div className="text-left space-y-2">
            <div className="text-xs font-mono text-[var(--text-muted)]">Review {missed.length} missed</div>
            <div className="space-y-2 max-h-48 overflow-auto">
              {missed.map((h, i) => (
                <div key={i} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-4 py-3 text-sm">
                  <div className="text-[var(--text-main)] font-medium">{h.q.prompt}</div>
                  <div className="mt-1 text-xs"><span className="text-[var(--sem-negative)] line-through">{h.picked}</span><span className="text-[var(--sem-positive)] font-medium"> → {h.q.answer}</span></div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-3 justify-center">
          {missed.length > 0 && <Btn kind="primary" onClick={() => { setQuestions(missed.map((h) => h.q)); setQi(0); setPk(null); setH([]); setShowT(false); setTimeLeft(timeLimitSec); setAdded(false); }}><RotateCcw size={16} strokeWidth={1.5} /> Retry {missed.length} missed</Btn>}
          <Btn kind={missed.length > 0 ? "ghost" : "primary"} onClick={() => { setQuestions(make()); setQi(0); setPk(null); setH([]); setShowT(false); setTimeLeft(timeLimitSec); setAdded(false); }}><RefreshCw size={16} strokeWidth={1.5} /> New round</Btn>
        </div>
        {onAddMissed && missed.length > 0 && (
          <button type="button" disabled={added} onClick={() => { onAddMissed(missed.map((h) => ({ front: h.q.prompt, back: h.q.answer }))); setAdded(true); }}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-primary-ink)] disabled:opacity-60">
            {added ? <><Check size={16} strokeWidth={1.5} /> Added to flashcards</> : <><Plus size={16} strokeWidth={1.5} /> Add {missed.length} missed to flashcards</>}
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center text-xs text-[var(--text-muted)] mb-2">
        <span className="rounded-md bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-2.5 py-1 text-[var(--text-main)] font-mono">{q.section}</span>
        <div className="flex items-center gap-2">
          {combo >= 2 && <span className="inline-flex items-center gap-1 rounded-md bg-[var(--sem-warn-soft)] text-[var(--sem-warn)] px-2 py-0.5 font-mono tabular-nums">{combo} streak</span>}
          {timeLimitSec > 0 && <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono tabular-nums ${timeLeft <= 30 ? "bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]" : "bg-[var(--bg-subtle)] text-[var(--text-main)]"}`}><Clock size={12} strokeWidth={1.5} /> {Math.floor(timeLeft / 60)}:{pad2(timeLeft % 60)}</span>}
          <span className="studio-keycap h-6 px-2 text-xs">{qi + 1}/{questions.length}</span>
        </div>
      </div>
      <Bar value={qi} max={questions.length} />
      <div className="mt-5">
        {q.passage && <div className="mb-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-4 py-3 text-sm leading-relaxed text-[var(--text-main)]">{q.passage}</div>}
        <div className="font-studio text-xl font-medium text-[var(--text-main)] leading-snug">{q.prompt}</div>
        {q.sub && <div className="mt-1 text-xs text-[var(--text-muted)]">{q.sub}</div>}
      </div>
      <div className="mt-4 grid gap-2">
        {q.options.map((opt, idx) => {
          let cls = "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)] hover:border-[var(--border-strong)]";
          if (answered && opt === q.answer) cls = "bg-[var(--sem-positive-soft)] border-[var(--sem-positive-border)] text-[var(--sem-positive)]";
          else if (answered && opt === picked) cls = "bg-[var(--sem-negative-soft)] border-[var(--sem-negative-border)] text-[var(--sem-negative)]";
          else if (answered) cls = "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-muted)] opacity-55";
          return (
            <button type="button" key={opt + idx} onClick={() => choose(opt)} disabled={answered}
              className={`duo-btn flex items-center gap-3 text-left rounded-xl border px-4 py-3 text-sm font-medium ${cls}`}>
              <span className="studio-keycap w-7 h-7 text-xs shrink-0">{idx + 1}</span>
              <span className="flex-1">{opt}</span>
              {answered && opt === q.answer && <Check size={16} strokeWidth={1.5} className="text-[var(--sem-positive)] shrink-0" />}
              {answered && opt === picked && opt !== q.answer && <X size={16} strokeWidth={1.5} className="text-[var(--sem-negative)] shrink-0" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="mt-4 space-y-3">
          {q.translate && (
            <div>
              <button type="button" onClick={() => setShowT((v) => !v)} className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-primary-ink)] py-1">
                <Globe size={14} strokeWidth={1.5} /> {showT ? "Hide translation" : "Translate"} <kbd className="studio-keycap h-5 px-1.5 text-[10px]">T</kbd>
              </button>
              {showT && <TranslatePanel t={q.translate} />}
            </div>
          )}
          {q.explain && <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-4 py-3 text-xs text-[var(--text-secondary)]">{q.explain}</div>}
          <AIExplain key={"ai" + qi} subjectLabel={subjectLabel} chatContext={`Quiz question: "${q.prompt}" — answer: "${q.answer}"`} run={() => explainAnswer({ prompt: q.prompt, options: q.options, answer: q.answer, picked }, subjectLabel)} />
          <Btn kind="primary" className="w-full" onClick={next}>Next <ChevronRight size={16} strokeWidth={1.5} /></Btn>
        </div>
      )}
      {!answered && <Keys items={[["1–" + q.options.length, "answer"], ["Esc", "back"]]} />}
      {answered && <Keys items={[["Enter", "next"], ["T", "translate"], ["Esc", "back"]]} />}
    </div>
  );
}

const STUDY_TOUR_KEY = "gt_study_tour_v1";
function studyTourDone() { try { return !!window.localStorage.getItem(STUDY_TOUR_KEY); } catch { return false; } }
function markStudyTourDone() { try { window.localStorage.setItem(STUDY_TOUR_KEY, "1"); } catch {} }
const RATING_GUIDE = [
  { tone: "again", label: "Again", desc: "Missed or could not recall" },
  { tone: "hard", label: "Hard", desc: "Recalled with effort" },
  { tone: "good", label: "Good", desc: "Recalled cleanly" },
  { tone: "easy", label: "Easy", desc: "Instant recall" },
];
const GUIDE_DOT = { again: "bg-[var(--sem-negative)]", hard: "bg-[var(--sem-warn)]", good: "bg-[var(--sem-positive)]", easy: "bg-[var(--sem-info)]" };
function RatingGuide({ onDismiss }) {
  return (
    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 text-sm space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-medium text-[var(--text-main)] inline-flex items-center gap-2 text-xs"><Lightbulb size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" /> How to rate</span>
        <button type="button" onClick={onDismiss} className="text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] font-medium">Dismiss</button>
      </div>
      <div className="space-y-1">
        {RATING_GUIDE.map((r) => (
          <div key={r.tone} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className={`w-2 h-2 rounded-full shrink-0 ${GUIDE_DOT[r.tone]}`} />
            <span><span className="font-medium text-[var(--text-main)]">{r.label}</span> — {r.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SwipeableFlashcardFace({ flipped, onFlip, onSwipeLeft, onSwipeRight, leftLabel = "Again", rightLabel = "Good", children }) {
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-180, 180], [-4, 4]);
  const rightGlow = useTransform(dragX, [20, 110], [0, 1]);
  const leftGlow = useTransform(dragX, [-110, -20], [1, 0]);
  const draggedRef = useRef(false);

  return (
    <motion.div
      drag={flipped ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.35}
      dragDirectionLock
      dragSnapToOrigin
      style={{ x: dragX, rotate }}
      whileTap={{ scale: 0.99 }}
      transition={APPLE_SPRING_SNAPPY}
      onDragStart={() => {
        draggedRef.current = true;
      }}
      onDragEnd={(_, info) => {
        if (flipped) {
          if (info.offset.x > 105 || info.velocity.x > 360) {
            onSwipeRight && onSwipeRight();
          } else if (info.offset.x < -105 || info.velocity.x < -360) {
            onSwipeLeft && onSwipeLeft();
          }
        }
        setTimeout(() => {
          draggedRef.current = false;
        }, 90);
      }}
      onClick={() => {
        if (draggedRef.current) return;
        onFlip && onFlip();
      }}
      className={`mt-4 w-full min-h-60 studio-card px-6 py-8 flex flex-col items-center justify-center text-center relative overflow-hidden select-none transition-colors ${
        !flipped ? "cursor-pointer hover:border-[var(--border-strong)]" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      {flipped && (
        <>
          <motion.div
            style={{ opacity: rightGlow }}
            className="absolute top-3 right-3 rounded-lg bg-[var(--sem-positive)] text-white px-2.5 py-1 text-xs font-medium pointer-events-none"
          >
            {rightLabel} →
          </motion.div>
          <motion.div
            style={{ opacity: leftGlow }}
            className="absolute top-3 left-3 rounded-lg bg-[var(--sem-negative)] text-white px-2.5 py-1 text-xs font-medium pointer-events-none"
          >
            ← {leftLabel}
          </motion.div>
        </>
      )}
      {children}
    </motion.div>
  );
}

function SRSSession({ cards, maxNew = 20, cram = false, studyAll = false, initialQueue = null, initialDone = 0, onRate, onEnd, onProgress, onEditCard, onUndo, subjectLabel = "this subject" }) {
  function buildQueue() {
    if (initialQueue) return initialQueue.filter((id) => cards.some((c) => c.id === id));
    if (cram || studyAll) return shuffle(cards.map((c) => c.id));
    const now = Date.now();
    const due = cards.filter((c) => c.state !== "new" && c.due <= now);
    const newC = cards.filter((c) => c.state === "new");
    return shuffle(due.map((c) => c.id)).concat(newC.slice(0, maxNew).map((c) => c.id));
  }
  const [queue, setQueue] = useState(buildQueue), [flipped, setFlipped] = useState(false), [done, setDone] = useState(initialDone);
  const [lastAction, setLastAction] = useState(null), [showGuide, setShowGuide] = useState(() => !studyTourDone());
  useEffect(() => { onProgress && onProgress(queue, done, cram); }, [queue, done]);
  const card = cards.find((c) => c.id === queue[0]);

  useEffect(() => {
    function onKey(e) {
      if (isTypingTarget()) return;
      if ((e.key === "u" || e.key === "U" || ((e.metaKey || e.ctrlKey) && e.key === "z")) && lastAction) { e.preventDefault(); undo(); return; }
      if (!card) return;
      if (!flipped) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlipped(true); } }
      else { const map = { 1: "again", 2: "hard", 3: "good", 4: "easy" }; if (map[e.key]) { e.preventDefault(); rate(map[e.key]); } }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, flipped, queue, lastAction]);

  function rate(r) {
    setLastAction({ prevCard: card, wasNew: card.state === "new", prevQueue: queue, prevDone: done });
    onRate(card, r, cram); setDone((d) => d + 1); setFlipped(false);
    setQueue((q) => { const rest = q.slice(1); if (r === "again") { const p = Math.min(rest.length, 3); const a = [...rest]; a.splice(p, 0, card.id); return a; } return rest; });
  }
  function undo() {
    if (!lastAction) return;
    onUndo && onUndo(lastAction.prevCard, lastAction.wasNew);
    setQueue(lastAction.prevQueue); setDone(lastAction.prevDone); setFlipped(true); setLastAction(null);
  }

  if (!card) {
    return (
      <div className="text-center py-10 space-y-3">
        <AlgoMascot mood="cheer" size={84} className="mx-auto" />
        <div className="text-3xl font-mono font-semibold text-[var(--text-main)]">{done}</div>
        <p className="text-[var(--text-muted)]">{cram ? "cards practiced" : "reviews complete"}</p>
        <div className="mt-4 flex gap-2.5 justify-center">
          {lastAction && <Btn onClick={undo}><RotateCcw size={15} /> Undo last</Btn>}
          <Btn kind="primary" onClick={onEnd}>Done</Btn>
        </div>
      </div>
    );
  }

  const state = card.state;
  const stateBadge = {
    new: "bg-[var(--sem-info-soft)] text-[var(--sem-info)]",
    learning: "bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]",
    review: "bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]",
  };
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
        <div className="flex items-center gap-2">
          <span className={`rounded-md px-2 py-0.5 font-mono text-xs ${stateBadge[state] || ""}`}>{state}</span>
          <span className="truncate max-w-[180px]">{card.deck}</span>
        </div>
        <div className="flex items-center gap-3">
          {lastAction && <button type="button" onClick={undo} className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"><RotateCcw size={14} strokeWidth={1.5} /> Undo</button>}
          <span className="font-mono tabular-nums">{done} done · {queue.length} left</span>
        </div>
      </div>
      <Bar value={done} max={done + queue.length} />
      <SwipeableFlashcardFace
        flipped={flipped}
        onFlip={() => !flipped && setFlipped(true)}
        onSwipeLeft={() => rate("again")}
        onSwipeRight={() => rate("good")}
      >
        <div className="text-xs font-mono text-[var(--text-muted)] mb-3">Front</div>
        <div className={`${fitText(card.front)} font-medium text-[var(--text-main)] leading-snug break-words [overflow-wrap:anywhere] max-w-full`}>{subjectLabel.startsWith("DSA") ? <GlossaryText text={card.front} /> : card.front}</div>
        {flipped && (
          <>
            <div className="my-4 h-px w-16 bg-[var(--border-soft)]" />
            <div className={`${fitText(card.back)} font-medium text-[var(--sem-positive)] leading-snug break-words [overflow-wrap:anywhere] max-w-full`}>{subjectLabel.startsWith("DSA") ? <GlossaryText text={card.back} /> : card.back}</div>
            {card.note && <div className="mt-3 text-xs text-[var(--text-muted)] break-words">{card.note}</div>}
            <div className="mt-4 text-xs font-mono text-[var(--text-muted)]">Swipe ← Again · Good →</div>
          </>
        )}
        {!flipped && <div className="mt-5 text-xs text-[var(--text-muted)]">Tap or press Space to reveal</div>}
      </SwipeableFlashcardFace>
      {flipped ? (
        <div className="mt-4 space-y-3">
          <AIExplain key={card.id} label="Explain this card" subjectLabel={subjectLabel} chatContext={`Flashcard — front: "${card.front}"; back: "${card.back}"`}
            run={() => nimChat([{ role: "user", content: `Friendly ${subjectLabel} mentor. Briefly explain this flashcard in 2-3 plain-English sentences with a quick real-life anchor:\nFront: ${card.front}\nBack: ${card.back}` }], { temperature: 0.3, max_tokens: 512 })} />
          {onEditCard && <AICardEdit key={"edit" + card.id} card={card} subjectLabel={subjectLabel} onEdit={(fields) => onEditCard(card.id, fields)} />}
          {showGuide && <RatingGuide onDismiss={() => { setShowGuide(false); markStudyTourDone(); }} />}
          <div className="flex gap-2">
            <RatingBtn tone="again" label="Again" sub={fmtInt(prevInt(card, "again"))} onClick={() => rate("again")} />
            <RatingBtn tone="hard" label="Hard" sub={fmtInt(prevInt(card, "hard"))} onClick={() => rate("hard")} />
            <RatingBtn tone="good" label="Good" sub={fmtInt(prevInt(card, "good"))} onClick={() => rate("good")} />
            <RatingBtn tone="easy" label="Easy" sub={fmtInt(prevInt(card, "easy"))} onClick={() => rate("easy")} />
          </div>
        </div>
      ) : (
        <div className="mt-4"><Btn kind="primary" className="w-full" onClick={() => setFlipped(true)}>Show answer</Btn></div>
      )}
      <Keys items={flipped ? [["1", "again"], ["2", "hard"], ["3", "good"], ["4", "easy"], ["U", "undo"], ["Esc", "end"]] : [["Space", "reveal"], ["Esc", "end"]]} />
    </div>
  );
}

function FlipDrill({ deck, quizMake }) {
  const [mode, setMode] = useState("cards"), [order, setOrder] = useState(() => deck.map((_, i) => i));
  const [pos, setPos] = useState(0), [flipped, setFlipped] = useState(false), [results, setResults] = useState({}), [deToEn, setDeToEn] = useState(false);
  const total = order.length;
  function mark(ok) { const idx = order[pos]; setResults((r) => ({ ...r, [idx]: ok })); setFlipped(false); setPos((p) => p + 1); }

  useEffect(() => {
    if (mode !== "cards") return;
    function onKey(e) {
      if (isTypingTarget() || pos >= total) return;
      if (!flipped && (e.key === " " || e.key === "Enter")) { e.preventDefault(); setFlipped(true); }
      else if (flipped && e.key === "ArrowRight") { e.preventDefault(); mark(true); }
      else if (flipped && e.key === "ArrowLeft") { e.preventDefault(); mark(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, pos, total, flipped, order]);

  if (mode === "quiz") return (
    <div>
      <div className="mb-4 inline-flex rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-1 text-xs">
        {[["cards", "Cards"], ["quiz", "Quiz"]].map(([k, l]) => <button type="button" key={k} onClick={() => setMode(k)} className={`h-8 px-3 rounded-lg font-medium transition-colors ${mode === k ? "bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-soft)]" : "text-[var(--text-muted)]"}`}>{l}</button>)}
      </div>
      <Exam make={quizMake || (() => buildDeckQ(deck))} />
    </div>
  );
  if (pos >= total) {
    const ok = Object.values(results).filter(Boolean).length, missed = order.filter((i) => results[i] === false);
    return (
      <div className="text-center py-8 space-y-3">
        <div className="text-4xl font-mono font-medium text-[var(--text-main)] tabular-nums">{ok}/{total}</div>
        <p className="text-sm text-[var(--text-secondary)]">known this round</p>
        <div className="flex flex-col gap-2 items-center">
          {missed.length > 0 && <Btn kind="primary" onClick={() => { setOrder(missed); setPos(0); setResults({}); setFlipped(false); }}><ListChecks size={16} strokeWidth={1.5} /> Review {missed.length} missed</Btn>}
          <Btn onClick={() => { setOrder(shuffle(deck.map((_, i) => i))); setPos(0); setResults({}); setFlipped(false); }}><Shuffle size={16} strokeWidth={1.5} /> Shuffle and restart</Btn>
        </div>
      </div>
    );
  }
  const card = deck[order[pos]], front = deToEn ? card.de : card.en, back = deToEn ? card.en : card.de;
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-1 text-xs">
          {[["cards", "Cards"], ["quiz", "Quiz"]].map(([k, l]) => <button type="button" key={k} onClick={() => setMode(k)} className={`h-8 px-3 rounded-lg font-medium transition-colors ${mode === k ? "bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-soft)]" : "text-[var(--text-muted)]"}`}>{l}</button>)}
        </div>
        <button type="button" onClick={() => setDeToEn((v) => !v)} className="inline-flex items-center gap-1.5 text-xs text-[var(--accent-primary-ink)] font-medium"><ArrowLeftRight size={14} strokeWidth={1.5} /> {deToEn ? "Back → Front" : "Front → Back"}</button>
      </div>
      <div className="flex justify-between text-xs font-mono text-[var(--text-muted)] mb-2 tabular-nums"><span>Card {pos + 1} of {total}</span><span>{Object.values(results).filter(Boolean).length} known</span></div>
      <Bar value={pos} max={total} />
      <SwipeableFlashcardFace
        flipped={flipped}
        onFlip={() => setFlipped((f) => !f)}
        onSwipeLeft={() => mark(false)}
        onSwipeRight={() => mark(true)}
        leftLabel="Again"
        rightLabel="Knew it"
      >
        {!flipped ? (<><div className={`${fitText(front)} font-medium text-[var(--text-main)] break-words [overflow-wrap:anywhere] max-w-full`}>{front}</div><div className="mt-4 text-xs text-[var(--text-muted)]">Tap or Space to flip</div></>)
          : (<><div className="text-base text-[var(--text-muted)] break-words max-w-full">{front}</div><div className={`mt-2 ${fitText(back)} font-medium text-[var(--sem-positive)] break-words [overflow-wrap:anywhere] max-w-full`}>{back}</div>{card.note && <div className="mt-3 text-xs text-[var(--text-secondary)]">{card.note}</div>}<div className="mt-4 text-xs font-mono text-[var(--text-muted)]">Swipe ← Again · Knew it →</div></>)}
      </SwipeableFlashcardFace>
      {flipped ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Btn kind="danger" onClick={() => mark(false)}><X size={16} strokeWidth={1.5} /> Again</Btn>
          <Btn kind="primary" onClick={() => mark(true)}><Check size={16} strokeWidth={1.5} /> Knew it</Btn>
        </div>
      ) : <div className="mt-4"><Btn kind="primary" className="w-full" onClick={() => setFlipped(true)}>Reveal</Btn></div>}
      <Keys items={flipped ? [["←", "again"], ["→", "knew it"], ["Esc", "back"]] : [["Space", "flip"], ["Esc", "back"]]} />
    </div>
  );
}

function ModuleOverview({ cards, subjectLabel, onEdit, onDelete }) {
  const [editId, setEditId] = useState(null), [draft, setDraft] = useState({ front: "", back: "" }), [q, setQ] = useState(""), [filter, setFilter] = useState("all");
  const now = Date.now(), stat = (c) => c.state === "new" ? "new" : c.state === "review" ? "known" : "learning";
  const counts = { new: 0, learning: 0, known: 0, due: 0 };
  cards.forEach((c) => { counts[stat(c)]++; if (c.state !== "new" && c.due <= now) counts.due++; });
  const total = cards.length || 1, pct = (n) => Math.round((n / total) * 100);
  const shown = cards.filter((c) => (!q || (c.front + " " + c.back).toLowerCase().includes(q.toLowerCase())) && (filter === "due" ? (c.state !== "new" && c.due <= now) : filter === "all" || stat(c) === filter));
  return (
    <div className="space-y-4">
      <div className="studio-card p-4 space-y-3">
        <div className="flex justify-between text-xs font-medium"><span>Module progress</span><span className="font-mono tabular-nums text-[var(--text-secondary)]">{counts.known}/{cards.length} known ({pct(counts.known)}%)</span></div>
        <DuoProgressBar value={counts.known} max={total} color="green" height="h-2" />
        <div className="flex flex-wrap gap-2">
          {[["new", "New"], ["learning", "Learning"], ["known", "Known"]].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setFilter(filter === k ? "all" : k)} className={`rounded-lg border h-8 px-3 text-xs font-medium font-mono tabular-nums transition-colors ${filter === k ? "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]" : "border-[var(--border-soft)] text-[var(--text-secondary)]"}`}>{l}: {counts[k]}</button>
          ))}
        </div>
      </div>
      {cards.length > 6 && <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cards" className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-main)]" />}
      <div className="grid grid-cols-2 gap-3">
        {shown.map((c) => editId === c.id ? (
          <div key={c.id} className="col-span-2 rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] p-4 space-y-2">
            <textarea value={draft.front} onChange={(e) => setDraft((d) => ({ ...d, front: e.target.value }))} rows={2} className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-main)]" />
            <textarea value={draft.back} onChange={(e) => setDraft((d) => ({ ...d, back: e.target.value }))} rows={2} className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-main)]" />
            <div className="flex gap-2">
              <Btn kind="primary" onClick={() => { onEdit(c.id, { front: draft.front.trim(), back: draft.back.trim() }); setEditId(null); }}>Save</Btn>
              <Btn onClick={() => setEditId(null)}>Cancel</Btn>
              <button type="button" onClick={() => { onDelete(c.id); setEditId(null); }} className="ml-auto text-[var(--sem-negative)]"><Trash2 size={16} strokeWidth={1.5} /></button>
            </div>
          </div>
        ) : (
          <button key={c.id} type="button" onClick={() => { setEditId(c.id); setDraft({ front: c.front, back: c.back }); }} className="text-left rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3 hover:border-[var(--border-strong)] transition-colors">
            <div className="text-sm font-medium text-[var(--text-main)] line-clamp-3">{subjectLabel.startsWith("DSA") ? <GlossaryText text={c.front} /> : c.front}</div>
            <div className="mt-1 text-xs text-[var(--text-muted)] line-clamp-2">{c.back}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ModuleView({ cardObjs, savedMod, subjectLabel, onStudy, onResume, onEdit, onDelete }) {
  const [mode, setMode] = useState("flip");
  const deckCards = cardObjs.map((c) => ({ en: c.front, de: c.back, note: c.note }));
  return (
    <div className="space-y-4">
      {savedMod && <DuoBtn variant="ghost" full onClick={onResume}><RotateCcw size={16} strokeWidth={1.5} /> Resume study · {savedMod.queue.length} left</DuoBtn>}
      <DuoBtn variant="primary" full onClick={onStudy}><Brain size={16} strokeWidth={1.5} /> Study module · {cardObjs.length} cards</DuoBtn>
      <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-1 text-xs">
        {[["flip", "Flashcards"], ["overview", "Overview"]].map(([k, l]) => <button type="button" key={k} onClick={() => setMode(k)} className={`h-8 px-3 rounded-lg font-medium transition-colors ${mode === k ? "bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-soft)]" : "text-[var(--text-muted)]"}`}>{l}</button>)}
      </div>
      {mode === "flip" ? <FlipDrill deck={deckCards} /> : <ModuleOverview cards={cardObjs} subjectLabel={subjectLabel} onEdit={onEdit} onDelete={onDelete} />}
    </div>
  );
}

function NumTrainer() {
  const [max, setMax] = useState(20), [n2w, setN2w] = useState(true);
  function mkQ(m, dir) {
    const n = 1 + Math.floor(Math.random() * m), pool = new Set([n]);
    while (pool.size < 4) pool.add(1 + Math.floor(Math.random() * m));
    const nums = shuffle([...pool]);
    return dir ? { prompt: String(n), answer: n2g(n), options: nums.map(n2g), num: n } : { prompt: n2g(n), answer: String(n), options: nums.map(String), num: n };
  }
  const [q, setQ] = useState(() => mkQ(20, true)), [picked, setPicked] = useState(null), [score, setScore] = useState(0), [count, setCount] = useState(0);
  function regen(m = max, d = n2w) { setQ(mkQ(m, d)); setPicked(null); }
  function choose(opt) { if (picked) return; setPicked(opt); setCount((c) => c + 1); if (opt === q.answer) setScore((s) => s + 1); }
  useEffect(() => {
    function onKey(e) {
      if (isTypingTarget()) return;
      if (!picked) { const i = parseInt(e.key, 10); if (i >= 1 && i <= q.options.length) { e.preventDefault(); choose(q.options[i - 1]); } }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); regen(); }
    }
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [q, picked, max, n2w]);
  const nt = numTranslate(q.num), ans = picked !== null;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[20, 100].map((r) => <button type="button" key={r} onClick={() => { setMax(r); regen(r); }} className={`h-9 px-3 rounded-lg text-xs font-mono font-medium border transition-colors ${max === r ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)] border-[var(--accent-primary-border)]" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-soft)]"}`}>1–{r}</button>)}
        <button type="button" onClick={() => { const d = !n2w; setN2w(d); regen(max, d); }} className="h-9 px-3 rounded-lg text-xs font-medium border bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)] inline-flex items-center gap-1.5"><ArrowLeftRight size={14} strokeWidth={1.5} /> {n2w ? "12 → zehn" : "zehn → 12"}</button>
      </div>
      <div className="flex justify-between text-xs font-mono text-[var(--text-muted)] tabular-nums"><span>Answered: {count}</span><span>Correct: {score}{count > 0 ? ` (${Math.round(score / count * 100)}%)` : ""}</span></div>
      <div className="studio-card py-10 text-center"><div className="text-4xl font-mono font-medium text-[var(--text-main)] tabular-nums">{q.prompt}</div></div>
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt, i) => (
          <button type="button" key={opt + i} onClick={() => choose(opt)} disabled={ans}
            className={`duo-btn flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${ans && opt === q.answer ? "bg-[var(--sem-positive-soft)] border-[var(--sem-positive-border)] text-[var(--sem-positive)]" : ans && opt === picked ? "bg-[var(--sem-negative-soft)] border-[var(--sem-negative-border)] text-[var(--sem-negative)]" : "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)] hover:border-[var(--border-strong)]"}`}>
            <span className="studio-keycap w-6 h-6 text-xs shrink-0">{i + 1}</span> {opt}
          </button>
        ))}
      </div>
      {ans && <>{nt && <TranslatePanel t={nt} />}<Btn kind="primary" className="w-full" onClick={() => regen()}>Next <ChevronRight size={16} strokeWidth={1.5} /></Btn></>}
    </div>
  );
}

/* ═══════════════════════════ GLOSSARY, SEARCH, ADD, BROWSE ═══════════════════════════ */

function GlossaryText({ text }) {
  const [active, setActive] = useState(null);
  if (!text) return null;
  const terms = GLOSSARY.map((g) => g[0]).sort((a, b) => b.length - a.length);
  const defOf = (t) => (GLOSSARY.find((g) => g[0].toLowerCase() === t.toLowerCase()) || [])[1];
  const re = new RegExp("\\b(" + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b", "gi");
  const parts = []; let last = 0, m, seen = new Set();
  while ((m = re.exec(text))) {
    const term = m[0]; if (seen.has(term.toLowerCase())) continue; seen.add(term.toLowerCase());
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<span key={m.index} role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); setActive({ term, def: defOf(term) }); }} className="cursor-pointer underline decoration-dotted decoration-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-medium">{term}</span>);
    last = m.index + term.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return (
    <>
      {parts}
      {active && createPortal(
        <div className="fixed inset-0 z-[62] flex items-center justify-center p-4 bg-black/45" onClick={() => setActive(null)}>
          <div className="w-full max-w-xs studio-card p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--accent-primary-ink)]"><BookText size={16} strokeWidth={1.5} /> {active.term}</div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{active.def}</p>
            <DuoBtn variant="primary" full size="sm" onClick={() => setActive(null)}>Got it</DuoBtn>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

function Glossary() {
  const [q, setQ] = useState("");
  const shown = GLOSSARY.filter(([t, d]) => !q || (t + " " + d).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="relative">
        <label htmlFor="glossary-search" className="sr-only">Search glossary</label>
        <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input id="glossary-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search glossary" className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] pl-9 pr-3 text-sm" />
      </div>
      <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">
        {shown.map(([t, d]) => (
          <div key={t} className="px-4 py-3">
            <div className="text-sm font-medium text-[var(--text-main)]">{t}</div>
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed mt-0.5">{d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

let cachedCodingProblems = null;
function loadCodingProblemsList() {
  if (cachedCodingProblems) return Promise.resolve(cachedCodingProblems);
  return import("./data/codingProblems.js")
    .then((m) => {
      cachedCodingProblems = m.CODING_PROBLEMS || [];
      return cachedCodingProblems;
    })
    .catch(() => []);
}

function searchEverything(allCards, query, codingProblems = cachedCodingProblems || []) {
  const q = query.toLowerCase().trim();
  if (!q) return { cards: [], glossary: [], problems: [] };
  const words = q.split(/\s+/).filter(Boolean);
  const score = (text) => { const t = (text || "").toLowerCase(); let s = t.includes(q) ? 10 : 0; words.forEach((w) => { if (t.includes(w)) s += 2; }); return s; };
  const cards = allCards.map((c) => ({ c, s: score(c.front + " " + c.back + " " + c.deck) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 24);
  const glossary = GLOSSARY.map(([t, d]) => ({ t, d, s: score(t + " " + d) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 10);
  const problems = codingProblems.map((p) => ({ p, s: score(p.title + " " + p.topic + " " + p.pattern) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 10);
  return { cards, glossary, problems };
}

function parsePaste(text) {
  const delims = ["|", "\t", " — ", " - ", " = ", ";"];
  return text.split("\n").map((l) => l.trim()).filter(Boolean).flatMap((l) => {
    for (const d of delims) { const i = l.indexOf(d); if (i > 0) { const front = l.slice(0, i).trim(), back = l.slice(i + d.length).trim(); if (front && back) return [{ front, back }]; } }
    return [];
  });
}

function AddCards({ onAdd, decks = [], subjectLabel }) {
  const [tab, setTab] = useState("paste"), [deck, setDeck] = useState(decks[0] || "My Notes"), [newDeck, setNewDeck] = useState("");
  const [creatingDeck, setCreatingDeck] = useState(decks.length === 0), [autoCat, setAutoCat] = useState(false);
  const [front, setFront] = useState(""), [back, setBack] = useState(""), [bulk, setBulk] = useState(""), [notes, setNotes] = useState("");
  const [aiCards, setAiCards] = useState([]), [loading, setLoading] = useState(false), [adding, setAdding] = useState(false), [err, setErr] = useState("");
  const parsed = parsePaste(bulk), deckValue = (creatingDeck ? newDeck.trim() : deck) || "My Notes";

  async function doAdd(list, after) {
    if (!list.length) return;
    if (autoCat) {
      setErr(""); setAdding(true);
      try { list = await categorizeCards(list, decks, subjectLabel); } catch (e) { setErr("Failed: " + (e?.message || "err")); setAdding(false); return; }
      setAdding(false);
    }
    onAdd(list, deckValue); after && after();
  }
  async function generate() {
    if (!notes.trim()) return;
    setErr(""); setLoading(true); setAiCards([]);
    try { const cards = await callAI(notes.trim()); setAiCards(cards); } catch (e) { setErr(e?.message || "AI generation failed"); }
    setLoading(false);
  }
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="add-deck-select" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Module / deck</label>
        {autoCat ? <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--accent-primary)] font-semibold">AI will sort each card into the best module</div>
          : creatingDeck ? (
            <div className="flex gap-2">
              <label htmlFor="new-deck-name" className="sr-only">New module name</label>
              <input id="new-deck-name" value={newDeck} onChange={(e) => setNewDeck(e.target.value)} maxLength={40} placeholder="New module name" className="flex-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 py-2 text-base sm:text-sm" />
              {decks.length > 0 && <Btn onClick={() => setCreatingDeck(false)}>Existing</Btn>}
            </div>
          ) : (
            <div className="flex gap-2">
              <select id="add-deck-select" value={deck} onChange={(e) => setDeck(e.target.value)} className="flex-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 py-2 text-base sm:text-sm">{decks.map((d) => <option key={d} value={d}>{d}</option>)}</select>
              <Btn onClick={() => { setCreatingDeck(true); setNewDeck(""); }}><Plus size={14} /> New</Btn>
            </div>
          )}
        <label className="mt-2 flex items-center gap-2 text-xs text-[var(--text-muted)] cursor-pointer"><input type="checkbox" checked={autoCat} onChange={(e) => setAutoCat(e.target.checked)} className="accent-[var(--accent-primary)]" /> AI auto-categorize</label>
      </div>
      <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-1 text-xs">
        {[["paste", ClipboardPaste, "Paste"], ["ai", Cpu, "AI"], ["type", Pencil, "Type"]].map(([k, Icon, l]) => (
          <button type="button" key={k} onClick={() => setTab(k)} className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg font-medium transition-colors ${tab === k ? "bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-soft)]" : "text-[var(--text-muted)]"}`}><Icon size={14} strokeWidth={1.5} />{l}</button>
        ))}
      </div>
      {tab === "paste" && (
        <div>
          <label htmlFor="bulk-paste-input" className="sr-only">Paste front | back flashcards</label>
          <textarea id="bulk-paste-input" value={bulk} onChange={(e) => setBulk(e.target.value)} rows={6} placeholder="front | back" className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 py-2 text-sm font-mono" />
          <div className="mt-2 flex items-center justify-between"><span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">{parsed.length} card(s)</span><Btn kind="primary" disabled={!parsed.length || adding} onClick={() => doAdd(parsed, () => setBulk(""))}>Add {parsed.length}</Btn></div>
        </div>
      )}
      {tab === "ai" && (
        <div className="space-y-3">
          <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]">
            Powered by server-side NVIDIA NIM AI Mentor (enabled for authorized email accounts).
          </div>
          <label htmlFor="add-ai-notes" className="sr-only">Notes for AI flashcards</label>
          <textarea id="add-ai-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} placeholder="Paste notes to generate flashcards" className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 py-2 text-sm" />
          {err && <div className="text-xs text-[var(--sem-warn)]">{err}</div>}
          <Btn kind="primary" disabled={!notes.trim() || loading} onClick={generate}>{loading ? "Generating" : "Generate cards"}</Btn>
          {aiCards.length > 0 && (
            <div className="space-y-2">
              <div className="space-y-1 max-h-52 overflow-auto">{aiCards.map((c, i) => <div key={i} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2 text-xs"><span className="font-medium">{c.front}</span> → {c.back}</div>)}</div>
              <Btn kind="primary" onClick={() => doAdd(aiCards, () => { setAiCards([]); setNotes(""); })}>Add all {aiCards.length}</Btn>
            </div>
          )}
        </div>
      )}
      {tab === "type" && (
        <div className="space-y-3">
          <label htmlFor="type-card-front" className="sr-only">Flashcard front</label>
          <textarea id="type-card-front" value={front} onChange={(e) => setFront(e.target.value)} rows={2} placeholder="Front" className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 py-2 text-sm" />
          <label htmlFor="type-card-back" className="sr-only">Flashcard back</label>
          <textarea id="type-card-back" value={back} onChange={(e) => setBack(e.target.value)} rows={2} placeholder="Back" className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 py-2 text-sm" />
          <Btn kind="primary" disabled={!front.trim() || !back.trim()} onClick={() => doAdd([{ front: front.trim(), back: back.trim() }], () => { setFront(""); setBack(""); })}>Add card</Btn>
        </div>
      )}
    </div>
  );
}

function Browse({ cards, settings, onDelete, onEdit, onSettings, onReset, onResetAll, subjectLabel }) {
  const [q, setQ] = useState(""), [confirmReset, setConfirmReset] = useState(false), [confirmResetAll, setConfirmResetAll] = useState(false);
  const [model, setModel] = useState(loadNimModel), [editingId, setEditingId] = useState(null), [draft, setDraft] = useState({ front: "", back: "" }), [deck, setDeck] = useState("__all__");
  const now = Date.now(), deckCounts = cards.reduce((m, c) => { m[c.deck] = (m[c.deck] || 0) + 1; return m; }, {}), deckNames = Object.keys(deckCounts).sort();
  const filtered = cards.filter((c) => (deck === "__all__" || c.deck === deck) && (!q || (c.front + c.back + c.deck).toLowerCase().includes(q.toLowerCase()))).slice(0, 180);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3">
        <span className="text-sm font-medium">New cards per day</span>
        <div className="inline-flex items-center gap-2">
          <button type="button" onClick={() => onSettings(Math.max(5, settings.newPerDay - 5))} className="w-8 h-8 rounded-lg border border-[var(--border-soft)] hover:bg-[var(--bg-subtle)]">-</button>
          <span className="w-8 text-center font-mono font-medium tabular-nums">{settings.newPerDay}</span>
          <button type="button" onClick={() => onSettings(settings.newPerDay + 5)} className="w-8 h-8 rounded-lg border border-[var(--border-soft)] hover:bg-[var(--bg-subtle)]">+</button>
        </div>
      </div>
      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-medium"><Cpu size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" /> AI Mentor model (NVIDIA NIM)</div>
        <p className="text-xs text-[var(--text-secondary)]">API credentials stay protected on the server and activate automatically for authorized learner emails.</p>
        <label htmlFor="browse-nim-model" className="sr-only">NVIDIA NIM model</label>
        <select id="browse-nim-model" value={model} onChange={(e) => { setModel(e.target.value); saveNimModel(e.target.value); }} className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-sm">
          {NIM_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label} ({m.sub})</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        <label htmlFor="browse-card-search" className="sr-only">Search cards</label>
        <input id="browse-card-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cards" className="flex-1 h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 text-sm" />
        {deckNames.length > 1 && <select aria-label="Filter cards by deck" value={deck} onChange={(e) => setDeck(e.target.value)} className="max-w-[45%] h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 text-sm"><option value="__all__">All ({cards.length})</option>{deckNames.map((d) => <option key={d} value={d}>{d} ({deckCounts[d]})</option>)}</select>}
      </div>
      <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl bg-[var(--bg-surface)] max-h-72 overflow-auto">
        {filtered.map((c) => (
          <div key={c.id} className="cv-row px-4 py-3">
            {editingId === c.id ? (
              <div className="space-y-2">
                <input aria-label="Edit card front" value={draft.front} onChange={(e) => setDraft((d) => ({ ...d, front: e.target.value }))} className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-sm" />
                <input aria-label="Edit card back" value={draft.back} onChange={(e) => setDraft((d) => ({ ...d, back: e.target.value }))} className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-sm" />
                <div className="flex gap-2 justify-end"><Btn onClick={() => setEditingId(null)}>Cancel</Btn><Btn kind="primary" onClick={() => { onEdit(c.id, draft); setEditingId(null); }}>Save</Btn></div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0"><div className="text-sm font-medium text-[var(--text-main)] truncate">{c.front}</div><div className="text-xs text-[var(--text-muted)] truncate">{c.back}</div></div>
                <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">{c.state === "new" ? "new" : c.due <= now ? "due" : relTime(c.due)}</span>
                <button type="button" aria-label="Edit card" onClick={() => { setEditingId(c.id); setDraft({ front: c.front, back: c.back }); }} className="text-[var(--text-muted)] hover:text-[var(--text-main)]"><Pencil size={14} strokeWidth={1.5} /></button>
                <button type="button" aria-label="Delete card" onClick={() => onDelete(c.id)} className="text-[var(--text-muted)] hover:text-[var(--sem-negative)]"><Trash2 size={14} strokeWidth={1.5} /></button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="pt-3 border-t border-[var(--border-soft)] space-y-2">
        {confirmReset ? <div className="flex gap-2 items-center"><span className="text-xs flex-1">Reset {subjectLabel} progress?</span><Btn kind="danger" onClick={() => { onReset(); setConfirmReset(false); }}>Reset</Btn><Btn onClick={() => setConfirmReset(false)}>Cancel</Btn></div>
          : <button type="button" onClick={() => setConfirmReset(true)} className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--sem-negative)] inline-flex items-center gap-2 transition-colors"><RotateCcw size={14} strokeWidth={1.5} /> Reset {subjectLabel} SRS progress</button>}
        <div>
          {confirmResetAll ? <div className="flex gap-2 items-center"><span className="text-xs flex-1">Erase all progress?</span><Btn kind="danger" onClick={() => { onResetAll(); setConfirmResetAll(false); }}>Erase</Btn><Btn onClick={() => setConfirmResetAll(false)}>Cancel</Btn></div>
            : <button type="button" onClick={() => setConfirmResetAll(true)} className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--sem-negative)] inline-flex items-center gap-2 transition-colors"><Trash2 size={14} strokeWidth={1.5} /> Reset entire app</button>}
        </div>
      </div>
    </div>
  );
}

function AIQuizMaker({ subjectLabel, onAddMissed, onGame }) {
  const [topic, setTopic] = useState(""), [n, setN] = useState(8), [loading, setLoading] = useState(false), [err, setErr] = useState(""), [questions, setQuestions] = useState(null);
  async function gen() {
    if (!topic.trim() || loading) return;
    setErr(""); setLoading(true);
    try { const qs = await callAIQuiz(topic.trim(), undefined, n); if (!qs.length) setErr("No questions generated"); else setQuestions(qs); } catch (e) { setErr(e?.message || "Could not generate quiz"); }
    setLoading(false);
  }
  if (questions) return <div className="space-y-3"><button type="button" onClick={() => setQuestions(null)} className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"><ArrowLeft size={16} strokeWidth={1.5} /> New quiz</button><Exam make={() => questions} subjectLabel={subjectLabel} onAddMissed={onAddMissed} onGame={onGame} /></div>;
  return (
    <div className="space-y-4">
      <label htmlFor="ai-quiz-topic" className="sr-only">Topic for AI quiz</label>
      <textarea id="ai-quiz-topic" value={topic} onChange={(e) => setTopic(e.target.value)} rows={4} placeholder={`Enter a ${subjectLabel} topic`} className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-4 py-3 text-sm" />
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-sm font-medium">Questions <button type="button" aria-label="Decrease question count" onClick={() => setN((v) => Math.max(4, v - 2))} className="w-8 h-8 rounded-lg border border-[var(--border-soft)]">-</button><span className="font-mono tabular-nums w-6 text-center">{n}</span><button type="button" aria-label="Increase question count" onClick={() => setN((v) => Math.min(15, v + 2))} className="w-8 h-8 rounded-lg border border-[var(--border-soft)]">+</button></div>
        <Btn kind="primary" disabled={!topic.trim() || loading} onClick={gen}><Wand2 size={16} strokeWidth={1.5} /> {loading ? "Generating" : "Generate quiz"}</Btn>
      </div>
      {err && <div className="text-xs text-[var(--sem-warn)]">{err}</div>}
    </div>
  );
}

function TimedQuiz({ subject, subjectLabel, onAddMissed, onGame }) {
  const [phase, setPhase] = useState("setup"), [minutes, setMinutes] = useState(10), [built, setBuilt] = useState(null);
  const sprintCount = (m) => Math.max(5, Math.min(25, Math.round((m * 60) / 35)));
  async function build() {
    setPhase("loading"); const n = sprintCount(minutes); let questions = [];
    if (getActiveMentorEmail()) { try { questions = await callAIQuiz(`Beginner-friendly ${subjectLabel} quiz (${n} questions)`, undefined, n); } catch {} }
    if (!questions.length) {
      questions =
        subject === "react"
          ? makeReactQuiz(n)
          : subject === "dsa"
          ? makeDsaQuiz(n)
          : subject === "ai"
          ? makeAiQuiz(n)
          : subject === "sepm"
          ? makeSepmQuiz(n)
          : subject === "ml"
          ? makeMlQuiz(n)
          : subject === "placepredict"
          ? makePlacePredictQuiz(n)
          : subject === "lru"
          ? makeLruQuiz(n)
          : subject === "aptitude"
          ? makeAptitudeQuiz(n)
          : buildTest().slice(0, n);
    }
    setBuilt({ questions: questions.slice(0, n), timeLimitSec: minutes * 60 }); setPhase("run");
  }
  if (phase === "run" && built) return <div className="space-y-3"><button type="button" onClick={() => { setPhase("setup"); setBuilt(null); }} className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"><ArrowLeft size={16} strokeWidth={1.5} /> New sprint</button><Exam make={() => built.questions} timeLimitSec={built.timeLimitSec} subjectLabel={subjectLabel} onAddMissed={onAddMissed} onGame={onGame} /></div>;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2">{[5, 10, 15, 20, 30].map((m) => <button type="button" key={m} onClick={() => setMinutes(m)} className={`rounded-xl border h-11 text-sm font-mono font-medium tabular-nums transition-colors ${minutes === m ? "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent" : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)] hover:border-[var(--border-strong)]"}`}>{m}m</button>)}</div>
      <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-4 py-3 text-xs font-mono text-[var(--text-secondary)] tabular-nums">Approx. {sprintCount(minutes)} questions · {minutes}:00 countdown</div>
      <DuoBtn variant="primary" full disabled={phase === "loading"} onClick={build}>{phase === "loading" ? "Building" : `Start ${minutes}-min sprint`}</DuoBtn>
    </div>
  );
}

/* ═══════════════════════════ AGENTIC AI TUTOR ═══════════════════════════ */

function chatKey(label) { return "tutor_threads_" + label; }
function newThread(title, context, messages) { return { id: uid(), title: title || "New chat", context: context || "", messages: messages || [], created: Date.now() }; }
function deriveTitle(messages, context) { const u = (messages || []).find((m) => m.role === "user"); const b = u?.content || context || "New chat"; return b.length > 42 ? b.slice(0, 42) + "…" : b; }
function loadThreads(label) { try { const r = window.localStorage.getItem(chatKey(label)); if (r) { const a = JSON.parse(r); if (Array.isArray(a)) return a; } } catch {} return []; }
function saveThreads(label, threads) { try { window.localStorage.setItem(chatKey(label), JSON.stringify(threads.map((t) => ({ ...t, messages: (t.messages || []).slice(-60) })))); } catch {} }

const AGENT_TOOLS = [
  { type: "function", function: { name: "get_stats", description: "Get study stats for active subject.", parameters: { type: "object", properties: {} } } },
  { type: "function", function: { name: "list_cards", description: "Search flashcards for active subject.", parameters: { type: "object", properties: { query: { type: "string" }, limit: { type: "number" } } } } },
  { type: "function", function: { name: "add_flashcards", description: "Create flashcards.", parameters: { type: "object", properties: { cards: { type: "array", items: { type: "object", properties: { front: { type: "string" }, back: { type: "string" } }, required: ["front", "back"] } }, deck: { type: "string" } }, required: ["cards"] } } },
  { type: "function", function: { name: "switch_subject", description: "Switch active subject.", parameters: { type: "object", properties: { subject: { type: "string", enum: ["dsa", "german", "react", "aptitude"] } }, required: ["subject"] } } },
  { type: "function", function: { name: "start_study", description: "Start SRS study session.", parameters: { type: "object", properties: { mode: { type: "string", enum: ["due", "cram"] } }, required: ["mode"] } } },
  { type: "function", function: { name: "list_chapters", description: "List chapters of active subject.", parameters: { type: "object", properties: {} } } },
  { type: "function", function: { name: "create_quiz", description: "Create and open an MCQ quiz.", parameters: { type: "object", properties: { topic: { type: "string" }, chapters: { type: "array", items: { type: "string" } }, allChapters: { type: "boolean" }, perChapter: { type: "number" }, count: { type: "number" }, save: { type: "boolean" }, name: { type: "string" } } } } },
];

function AgentChat({ subjectLabel, actions, messages, setMessages, context, suggestions = [], authUser = null, aiAccess = null, onOpenAuth, onOpenAdmin }) {
  const [input, setInput] = useState(""), [loading, setLoading] = useState(false), [err, setErr] = useState(""), [needLogin, setNeedLogin] = useState(false), [needAuth, setNeedAuth] = useState(false), endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);
  useEffect(() => {
    if (authUser) setNeedLogin(false);
    if (aiAccess?.authorized) setNeedAuth(false);
  }, [authUser, aiAccess]);

  const cleanEmail = String(authUser?.email || "").trim().toLowerCase();
  const isUnauthenticated = !authUser || needLogin;
  const accessMatchesUser = aiAccess && (!aiAccess.email || String(aiAccess.email).trim().toLowerCase() === cleanEmail);
  const notAllowlisted = !!authUser && (needAuth || (accessMatchesUser && !aiAccess.offline && aiAccess.authorized === false));
  const isAdmin = authUser?.role === "admin";

  async function execTool(name, args, setNav) {
    const a = actions || {};
    if (name === "get_stats") return a.getStats ? a.getStats() : { error: "unavailable" };
    if (name === "list_cards") return a.listCards ? a.listCards(args) : { error: "unavailable" };
    if (name === "add_flashcards") return a.addFlashcards ? a.addFlashcards(args) : { error: "unavailable" };
    if (name === "switch_subject") { setNav(() => a.switchSubject && a.switchSubject(args.subject)); return { ok: true }; }
    if (name === "start_study") { setNav(() => a.startStudy && a.startStudy(args.mode)); return { ok: true }; }
    if (name === "list_chapters") return a.getCourse ? { chapters: Object.keys(a.getCourse()) } : { error: "unavailable" };
    if (name === "create_quiz") {
      const wantsAll = args.allChapters || (Array.isArray(args.chapters) && args.chapters.length);
      const course = a.getCourse ? a.getCourse() : {};
      const qs = wantsAll
        ? await callAICourseQuiz(subjectLabel, course, (args.chapters?.length ? args.chapters : Object.keys(course)).filter((c) => course[c]), Math.min(3, Math.max(1, Math.round(args.perChapter || 2))))
        : await callAIQuiz(args.topic || subjectLabel, undefined, args.count || 8);
      if (!qs?.length) return { error: "could not generate quiz" };
      if (args.save && a.saveQuiz) a.saveQuiz(args.name || `${subjectLabel} quiz`, qs);
      setNav(() => a.playQuiz && a.playQuiz(qs));
      return { ok: true, generated: qs.length };
    }
    return { error: "unknown tool" };
  }

  async function send(text) {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    const visible = [...messages, { role: "user", content: q }];
    setMessages(visible); setInput(""); setErr(""); setNeedAuth(false); setLoading(true);
    let pendingNav = null;
    try {
      const sys = {
        role: "system",
        content: `You are a patient, warm Socratic mentor inside AlgoLingo for ${subjectLabel}. Never overwhelm beginners with jargon: start with a crystal-clear 1-sentence everyday analogy, explain WHY this idea exists and WHEN to spot it on LeetCode, and give 1 gentle step or hint first instead of dumping a full solution (unless the learner explicitly asks for complete code).${subjectLabel.includes("DSA") ? " Use clean C++17 & STL (vector, unordered_map, priority_queue, ListNode*, TreeNode*)." : ""}${context ? `\nActive context: ${context}` : ""} Use markdown and $...$/$$...$$ LaTeX for math. Always reply in plain English.`,
      };
      const work = [sys, ...visible];
      for (let step = 0; step < 5; step++) {
        const msg = await nimChatRaw(work, { email: cleanEmail, tools: actions ? AGENT_TOOLS : undefined, temperature: 0.35, max_tokens: 1400 });
        work.push(msg);
        if (actions && msg.tool_calls?.length) {
          for (const call of msg.tool_calls) {
            let parsed = {}, result;
            try { parsed = JSON.parse(call.function.arguments || "{}"); } catch {}
            try { result = await execTool(call.function.name, parsed, (fn) => { pendingNav = fn; }); } catch (e) { result = { error: e?.message || "failed" }; }
            work.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(result) });
          }
          continue;
        }
        if (msg.content) setMessages((m) => [...m, { role: "assistant", content: msg.content }]);
        break;
      }
    } catch (e) {
      if (e?.code === "AUTH_REQUIRED") setNeedLogin(true);
      if (e?.code === "EMAIL_NOT_AUTHORIZED") setNeedAuth(true);
      setErr(e?.message || "request failed");
    }
    setLoading(false);
    if (pendingNav) setTimeout(pendingNav, 60);
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {(isUnauthenticated || notAllowlisted) && (
        <div className="mx-4 mt-3 rounded-xl border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-4 py-3 text-xs space-y-2">
          <div className="font-medium text-[var(--text-main)] flex items-center gap-1.5">
            <Lock size={14} strokeWidth={1.6} className="text-[var(--sem-warn)]" />
            {isUnauthenticated ? "Sign in required for AI Mentor" : "AI Mentor Access Required (NVIDIA NIM)"}
          </div>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            {isUnauthenticated
              ? "You are browsing as a guest. Sign in or create an account so the server can verify your AI Mentor access."
              : `Signed in as "${cleanEmail}", which is waiting for Admin email approval in the Admin Dashboard.`}
          </p>
          <div className="flex flex-wrap gap-2">
            {isUnauthenticated && onOpenAuth && (
              <button type="button" onClick={() => onOpenAuth("login")} className="h-7 px-2.5 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] font-medium inline-flex items-center gap-1.5">
                <LogIn size={13} /> Sign in / Create account
              </button>
            )}
            {isAdmin && onOpenAdmin && (
              <button type="button" onClick={onOpenAdmin} className="h-7 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] font-medium">
                Open Admin Dashboard
              </button>
            )}
          </div>
        </div>
      )}
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {messages.length === 0 && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <AlgoMascot mood="think" size={52} className="mb-3" />
            <p className="text-sm font-medium text-[var(--text-secondary)] mb-4">{context ? "Ask your Mentor about this" : `Ask your ${subjectLabel} Mentor`}</p>
            <div className="space-y-2 w-full max-w-md">
              {suggestions.map((s) => <button type="button" key={s} onClick={() => send(s)} className="w-full text-left text-xs font-medium rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2.5 text-[var(--text-main)] hover:border-[var(--border-strong)] transition-colors">{s}</button>)}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-[var(--cta-bg)] text-[var(--cta-text)] whitespace-pre-wrap" : "bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-soft)]"}`}>
              {m.role === "user" ? m.content : <Markdown text={m.content} />}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-[var(--text-muted)] inline-flex items-center gap-2"><Loader2 size={14} strokeWidth={1.5} className="animate-spin" /> Mentor is thinking...</div>}
        {err && !needAuth && <div className="text-xs text-[var(--sem-warn)] bg-[var(--sem-warn-soft)] border border-[var(--sem-warn-border)] rounded-lg px-3 py-2">{err}</div>}
        <div ref={endRef} />
      </div>
      <div className="border-t border-[var(--border-soft)] p-3 flex items-end gap-2">
        <label htmlFor="tutor-chat-input" className="sr-only">Ask AI Mentor</label>
        <textarea id="tutor-chat-input" value={input} onChange={(e) => setInput(e.target.value)} rows={1} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Ask anything — e.g. 'Give me a gentle hint without spoiling the code'" className="flex-1 resize-none rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 py-2.5 text-sm max-h-28" />
        <button type="button" aria-label="Send message" onClick={() => send()} disabled={!input.trim() || loading} className="shrink-0 w-10 h-10 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] flex items-center justify-center disabled:opacity-40 transition-colors"><Send size={16} strokeWidth={1.5} /></button>
      </div>
    </div>
  );
}

function ChatPopup({ subjectLabel, context, onClose, authUser, aiAccess, onOpenAuth, onOpenAdmin }) {
  const [thread, setThread] = useState(() => newThread("About: " + (context || "this").slice(0, 36), context, []));
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } };
    window.addEventListener("keydown", onKey, true); return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  useEffect(() => {
    if (!thread.messages.length) return;
    const all = loadThreads(subjectLabel), idx = all.findIndex((t) => t.id === thread.id);
    const titled = { ...thread, title: deriveTitle(thread.messages, thread.context) };
    saveThreads(subjectLabel, idx >= 0 ? all.map((t) => t.id === thread.id ? titled : t) : [titled, ...all]);
  }, [thread, subjectLabel]);
  const setMessages = (upd) => setThread((t) => ({ ...t, messages: typeof upd === "function" ? upd(t.messages) : upd }));
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45" onClick={onClose}>
      <div className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_8px_24px_rgba(25,24,22,0.1)] dark:shadow-none flex flex-col" style={{ height: "78vh" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-4 py-3 shrink-0">
          <div className="text-sm font-medium text-[var(--text-main)] truncate pr-2">AI Mentor · {subjectLabel}</div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)]"><X size={16} strokeWidth={1.5} /></button>
        </div>
        {context && <div className="px-4 py-2 text-xs text-[var(--text-secondary)] border-b border-[var(--border-soft)] shrink-0 truncate"><span className="font-medium text-[var(--text-main)]">Context:</span> {context}</div>}
        <AgentChat subjectLabel={subjectLabel} context={context} messages={thread.messages} setMessages={setMessages} authUser={authUser} aiAccess={aiAccess} onOpenAuth={onOpenAuth} onOpenAdmin={onOpenAdmin} />
      </div>
    </div>
  );
}

function Tutor({ subjectLabel, actions, authUser, aiAccess, onOpenAuth, onOpenAdmin }) {
  const [threads, setThreads] = useState(() => { const t = loadThreads(subjectLabel); return t.length ? t : [newThread("New chat", "", [])]; });
  const [activeId, setActiveId] = useState(() => threads[0].id);
  const [model, setModel] = useState(loadNimModel);
  useEffect(() => { saveThreads(subjectLabel, threads); }, [threads, subjectLabel]);
  const active = threads.find((t) => t.id === activeId) || threads[0];
  const setMessages = (upd) => setThreads((ts) => ts.map((t) => t.id === active.id ? { ...t, messages: typeof upd === "function" ? upd(t.messages) : upd, title: deriveTitle(typeof upd === "function" ? upd(t.messages) : upd, t.context) } : t));
  const suggestions = subjectLabel.includes("DSA")
    ? [
        "How does everything in this DSA course connect to LeetCode?",
        "Explain Hash Map vs Two Pointers like I am brand new",
        "Give me a gentle guided warmup problem to code first",
      ]
    : subjectLabel.includes("AI Tools")
    ? ["Why do vague AI prompts go sideways? Show a real example", "Walk me through a safety check before AI sends an email", "Quiz me on spotting AI hallucinations"]
    : subjectLabel.includes("SEPM")
    ? ["Explain Critical Path like cooking a big dinner", "Compare Agile vs Waterfall with a house-building story", "Quiz me on project planning basics"]
    : subjectLabel.includes("LRU")
    ? ["Grill me with the hardest LRU cache viva questions", "Explain why LRU needs a hash map and a doubly linked list, like a party conga line", "Why does Cyclic C+1 give 0% hits? Explain simply"]
    : subjectLabel.includes("PlacePredict")
    ? ["Grill me with Sir Karan's hardest PlacePredict viva questions", "Explain the Salary Trap and target leakage in simple words", "Walk me through the 5-Fold CV and gender check results"]
    : subjectLabel.includes("Machine Learning")
    ? ["Explain overfitting like memorizing last year's exam sheet", "Why do we scale numbers before comparing heights and salaries?", "Quiz me on ML fundamentals"]
    : subjectLabel === "React"
    ? ["Explain useEffect with a real-life analogy", "Make me a gentle quiz on React hooks"]
    : ["Quiz me on today's material", "Explain a tricky concept with a funny real-life example"];
  return (
    <div className="studio-card flex flex-col h-[calc(100dvh-16.5rem)] min-h-[400px] sm:h-[66vh]">
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-soft)] px-3 py-2.5 shrink-0">
        <select value={active.id} onChange={(e) => setActiveId(e.target.value)} className="flex-1 min-w-[140px] h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-xs font-medium truncate">
          {threads.map((t) => <option key={t.id} value={t.id}>{t.title || "New chat"}</option>)}
        </select>
        <select
          aria-label="NVIDIA NIM model"
          value={model}
          onChange={(e) => { setModel(e.target.value); saveNimModel(e.target.value); }}
          className="h-9 max-w-[190px] rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-2.5 text-xs font-medium truncate"
        >
          {NIM_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
        <button type="button" onClick={() => { const t = newThread("New chat", "", []); setThreads((ts) => [t, ...ts]); setActiveId(t.id); }} className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--accent-primary-ink)] transition-colors"><Plus size={14} strokeWidth={1.5} /> New</button>
        <button type="button" aria-label="Delete chat thread" onClick={() => setThreads((ts) => { const r = ts.filter((t) => t.id !== active.id); const n = r.length ? r : [newThread("New chat", "", [])]; setActiveId(n[0].id); return n; })} className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--sem-negative)] transition-colors"><Trash2 size={15} strokeWidth={1.5} /></button>
      </div>
      <AgentChat key={active.id} subjectLabel={subjectLabel} actions={actions} context={active.context} messages={active.messages} setMessages={setMessages} suggestions={suggestions} authUser={authUser} aiAccess={aiAccess} onOpenAuth={onOpenAuth} onOpenAdmin={onOpenAdmin} />
    </div>
  );
}

/* ═══════════════════════════ APTITUDE SOLVE / FORMULAS / VISUALS ═══════════════════════════ */

function parseNum(s) {
  if (/^[-+]?\d*\.?\d+\/[-+]?\d*\.?\d+$/.test(s)) { const [a, b] = s.split("/").map(Number); return b ? a / b : null; }
  return /^[-+]?\d*\.?\d+$/.test(s) ? parseFloat(s) : null;
}
function normAns(s) { return String(s).toLowerCase().replace(/rs\.?/g, "").replace(/[₹,\s%°]/g, "").replace(/loss|gain/g, "").replace(/\^/g, "").replace(/³/g, "3").replace(/²/g, "2").trim(); }
function checkAns(input, p) {
  const ui = normAns(input), acc = [p.answer, ...(p.accept || [])].map(normAns);
  if (acc.includes(ui)) return true;
  const uv = parseNum(ui);
  if (uv != null) for (const a of acc) { const av = parseNum(a); if (av != null && Math.abs(uv - av) < 0.001 + 1e-6 * Math.abs(av)) return true; }
  return false;
}
function qPreview(q) { return String(q || "").replace(/\\text\s*\{/g, "").replace(/\\[a-zA-Z]+/g, "").replace(/[{}\\$]/g, "").replace(/\s+/g, " ").trim(); }
function aptKey(q) { let h = 0; const s = String(q); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return "p" + (h >>> 0).toString(36); }

function SolveSet({ problems, onGame, solved = {}, onSolved }) {
  const N = problems.length, [pos, setPos] = useState(0), [input, setInput] = useState(""), [attempts, setAttempts] = useState(0), [status, setStatus] = useState(null), [revealed, setRevealed] = useState(false), [showList, setShowList] = useState(false);
  const p = problems[pos], kOf = (i) => aptKey(problems[i].q), isSolved = (i) => !!solved[kOf(i)], solvedCount = problems.reduce((n, _, i) => n + (isSolved(i) ? 1 : 0), 0);
  const reset = () => { setInput(""); setAttempts(0); setStatus(null); setRevealed(false); };
  const goTo = (np) => { setPos((np + N) % N); reset(); setShowList(false); };
  const submit = () => {
    if (!input.trim() || revealed || status === "correct" || p.revealOnly) return;
    if (checkAns(input, p)) { setStatus("correct"); onSolved && onSolved(aptKey(p.q)); onGame && onGame("quizAnswer", { ok: true, mult: 1.3 }); }
    else { setAttempts((a) => a + 1); setStatus("wrong"); }
  };
  const done = revealed || status === "correct";
  if (showList) {
    const groups = []; problems.forEach((pr, i) => { let g = groups.find((x) => x.topic === pr.topic); if (!g) { g = { topic: pr.topic, items: [] }; groups.push(g); } g.items.push(i); });
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center"><button type="button" onClick={() => setShowList(false)} className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"><ArrowLeft size={16} strokeWidth={1.5} /> Back</button><span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">{solvedCount}/{N} solved</span></div>
        {groups.map((g) => (
          <div key={g.topic} className="space-y-2">
            <div className="text-xs font-mono text-[var(--accent-primary-ink)]">{g.topic}</div>
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] divide-y divide-[var(--border-soft)] overflow-hidden">
              {g.items.map((i) => <button type="button" key={i} onClick={() => goTo(i)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--bg-subtle)] transition-colors"><span className={`w-5 h-5 rounded-md flex items-center justify-center ${isSolved(i) ? "bg-[var(--sem-positive)] text-white" : "border border-[var(--border-strong)]"}`}>{isSolved(i) && <Check size={12} strokeWidth={2} />}</span><span className="flex-1 text-sm text-[var(--text-main)] truncate">{qPreview(problems[i].q)}</span></button>)}
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center text-xs">
        <span className="rounded-md bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-2.5 py-1 font-mono text-[var(--text-secondary)]">{p.topic}</span>
        <div className="flex items-center gap-2"><span className="font-mono text-[var(--text-muted)] tabular-nums">{pos + 1}/{N}</span><button type="button" onClick={() => setShowList(true)} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] h-8 px-3 font-mono font-medium tabular-nums">All · {solvedCount}/{N}</button></div>
      </div>
      <div className="studio-card p-5"><Latex tex={p.q} block /></div>
      {!p.revealOnly && <div className="flex gap-2"><input value={input} onChange={(e) => setInput(e.target.value)} disabled={done} onKeyDown={(e) => { if (e.key === "Enter") submit(); }} placeholder="Answer" className="flex-1 h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-sm font-mono text-[var(--text-main)]" /><Btn kind="primary" disabled={!input.trim() || done} onClick={submit}>Check</Btn></div>}
      {status === "wrong" && !revealed && <div className="text-sm text-[var(--sem-negative)] font-medium">Not quite ({attempts} tries)</div>}
      {status === "correct" && <div className="text-sm font-medium text-[var(--sem-positive)]">Correct · +XP</div>}
      {!done && <button type="button" onClick={() => setRevealed(true)} className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]">{p.revealOnly ? "Show worked solution" : "Reveal answer"}</button>}
      {done && <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-4 py-3 text-sm text-[var(--text-main)]"><MathText text={p.solution} /></div>}
      <div className="flex gap-2"><Btn className="flex-1" onClick={() => goTo(pos - 1)}><ChevronLeft size={16} strokeWidth={1.5} /> Previous</Btn><Btn kind="primary" className="flex-1" onClick={() => goTo(pos + 1)}>Next <ChevronRight size={16} strokeWidth={1.5} /></Btn></div>
    </div>
  );
}

function FormulaSheet() {
  return (
    <div className="space-y-6">
      {APTITUDE_FORMULAS.map((g) => (
        <div key={g.topic} className="space-y-2">
          <div className="text-xs font-mono text-[var(--accent-primary-ink)]">{g.topic}</div>
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] divide-y divide-[var(--border-soft)] overflow-hidden">
            {g.items.map((it, i) => (
              <div key={i} className="px-4 py-3">
                <div className="text-sm font-medium text-[var(--text-main)]">{it.name}</div>
                <div className="mt-1 overflow-x-auto"><Latex tex={it.tex} block /></div>
                {it.note && <div className="mt-1 text-xs text-[var(--text-secondary)]">{it.note}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function PercentBar() {
  const [pct, setPct] = useState(20), base = 100, up = base * (1 + pct / 100), net = up * (1 - pct / 100), max = Math.max(base, up, net, 1);
  return (
    <div className="space-y-4">
      <div className="studio-card p-5">
        <div className="flex items-end gap-4" style={{ height: 176 }}>
          {[[base, "bg-[var(--bg-hover)]", "Start"], [up, "bg-[var(--sem-positive)]", `+${pct}%`], [net, "bg-[var(--accent-primary)]", `-${pct}%`]].map(([v, c, l]) => (
            <div key={l} className="flex-1 flex flex-col items-center justify-end">
              <div className="text-xs font-mono font-medium mb-1 tabular-nums">{Math.round(v * 100) / 100}</div>
              <div className={`w-full rounded-t-lg ${c}`} style={{ height: `${(v / max) * 130}px` }} />
              <div className="text-xs font-mono text-[var(--text-muted)] mt-2">{l}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-center text-sm font-medium tabular-nums">Net change: <span className="font-mono text-[var(--sem-negative)]">−{Math.round((1 - net / base) * 10000) / 100}%</span></div>
      </div>
      <input type="range" min="5" max="50" value={pct} onChange={(e) => setPct(+e.target.value)} className="w-full accent-[var(--accent-primary)]" />
    </div>
  );
}

function RatioBars() {
  const [ratio, setRatio] = useState("2:3:5"), [total, setTotal] = useState(1000);
  const parts = ratio.split(":").map((x) => parseInt(x, 10)).filter((x) => x > 0), sum = parts.reduce((a, b) => a + b, 0) || 1;
  const cols = ["bg-[#C84317]", "bg-[#1D56D8]", "bg-[#15803D]", "bg-[#B45309]", "bg-[#57534D]"];
  return (
    <div className="space-y-4">
      <div className="studio-card p-5">
        <div className="flex h-12 w-full rounded-xl overflow-hidden">{parts.map((p, i) => <div key={i} className={`${cols[i % cols.length]} flex items-center justify-center text-white text-xs font-mono font-medium tabular-nums`} style={{ width: `${(p / sum) * 100}%` }}>{Math.round((p / sum) * total)}</div>)}</div>
      </div>
      <div className="flex gap-2"><input value={ratio} onChange={(e) => setRatio(e.target.value)} className="flex-1 h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-sm font-mono" /><input value={total} onChange={(e) => setTotal(Math.max(1, +e.target.value || 0))} type="number" className="w-28 h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-sm font-mono tabular-nums" /></div>
    </div>
  );
}

function PieViz() {
  const [items, setItems] = useState([{ label: "English", v: 50 }, { label: "Science", v: 80 }, { label: "Math", v: 90 }, { label: "Hindi", v: 60 }]);
  const total = items.reduce((a, b) => a + b.v, 0) || 1, cols = ["#C84317", "#1D56D8", "#15803D", "#B45309"];
  let acc = 0; const R = 70, C = 90;
  const arcs = items.map((it, i) => {
    const a0 = acc / total * 2 * Math.PI, a1 = (acc + it.v) / total * 2 * Math.PI; acc += it.v;
    const x0 = C + R * Math.sin(a0), y0 = C - R * Math.cos(a0), x1 = C + R * Math.sin(a1), y1 = C - R * Math.cos(a1);
    return { d: `M${C} ${C} L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`, col: cols[i % cols.length], angle: Math.round(it.v / total * 360), it };
  });
  return (
    <div className="studio-card p-5 flex flex-col items-center">
      <svg viewBox="0 0 180 180" width="180" height="180">{arcs.map((a, i) => <path key={i} d={a.d} fill={a.col} stroke="var(--bg-surface)" strokeWidth="2" />)}</svg>
      <div className="mt-4 grid grid-cols-2 gap-3 w-full">{arcs.map((a, i) => <div key={i} className="flex items-center gap-2 text-xs"><span className="w-3 h-3 rounded-sm shrink-0" style={{ background: a.col }} /><span className="flex-1 truncate font-medium text-[var(--text-main)]">{a.it.label}</span><span className="font-mono text-[var(--text-muted)] tabular-nums">{a.angle}°</span><input type="range" min="10" max="120" value={a.it.v} onChange={(e) => setItems((arr) => arr.map((x, k) => k === i ? { ...x, v: +e.target.value } : x))} className="w-16 accent-[var(--accent-primary)]" /></div>)}</div>
    </div>
  );
}

/* ═══════════════════════════ ONBOARDING ═══════════════════════════ */

const ONBOARDED_KEY = "gt_onboarded_v1";
function isOnboarded() { try { return !!window.localStorage.getItem(ONBOARDED_KEY); } catch { return true; } }
function markOnboarded() { try { window.localStorage.setItem(ONBOARDED_KEY, "1"); } catch {} }
function clearOnboarded() { try { window.localStorage.removeItem(ONBOARDED_KEY); } catch {} }

/* ═══════════════════════════ PRACTICE TILES (GERMAN) ═══════════════════════════ */
const PRACTICE_TILES = [
  { id: "truefalse", label: "True / False", sub: "Richtig/falsch", icon: CheckSquare },
  { id: "numbers", label: "Numbers", sub: "1–100", icon: Hash },
  { id: "reading", label: "Reading", sub: "passage + Qs", icon: FileText },
  { id: "en2de", label: "EN → DE", sub: "translate", icon: Languages },
  { id: "countries", label: "Languages", sub: "Land → Sprache", icon: Globe },
  { id: "time", label: "Time", sub: "die Uhrzeit", icon: Clock },
];
const DECK_TILES = [
  { id: "deck:selfintro", label: "Self-Intro", sub: "Vorstellung", icon: User, deck: "selfintro" },
  { id: "deck:greetings", label: "Greetings", sub: "Begrüßung", icon: Smile, deck: "greetings" },
  { id: "deck:farewells", label: "Farewells", sub: "Abschied", icon: ArrowLeftRight, deck: "farewells" },
  { id: "deck:mood", label: "Wie geht's", sub: "mood", icon: MessageSquare, deck: "mood" },
  { id: "deck:questions", label: "Questions", sub: "Fragen", icon: MessageSquare, deck: "questions" },
  { id: "deck:days", label: "Days", sub: "Wochentage", icon: Calendar, deck: "days" },
  { id: "deck:months", label: "Months", sub: "Monate", icon: Calendar, deck: "months" },
  { id: "deck:family", label: "Family", sub: "Familie", icon: Users, deck: "family" },
  { id: "deck:hobbies", label: "Hobbies", sub: "Hobbys", icon: BookOpen, deck: "hobbies" },
  { id: "deck:time", label: "Time deck", sub: "Uhrzeit", icon: Clock, deck: "time" },
  { id: "deck:phrases", label: "Phrases", sub: "Sätze", icon: MessageSquare, deck: "phrases" },
  { id: "deck:verbs", label: "Verbs", sub: "Konjugation", icon: GraduationCap, deck: "verbs" },
];

/* ═══════════════════════════ MAIN APP ═══════════════════════════ */

const DEFAULT_RAIL_ORDER = ["dailyGoal", "mastery", "quests"];

function AppInner() {
  const [data, setData] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");
  const [tab, setTab] = useState("learn"); // learn | practice | review | tutor | profile | manage | admin
  const [dsaPracticeTab, setDsaPracticeTab] = useState("labs"); // labs | cpplab | code100 | quizzes | flashcards | glossary
  const [initialCode100Id, setInitialCode100Id] = useState(null);
  const [aiAccess, setAiAccess] = useState(null);
  const [subview, setSubview] = useState(null);
  const [lessonView, setLessonView] = useState(null); // { lesson, unit }
  const [guidebookUnit, setGuidebookUnit] = useState(null);
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [heartsMenuOpen, setHeartsMenuOpen] = useState(false);
  const [chatPrompt, setChatPrompt] = useState(null);
  const [agentQuiz, setAgentQuiz] = useState(null);
  const [session, setSession] = useState(null);
  const [flash, setFlash] = useState("");
  const [persistent, setPersistent] = useState(true);
  const [dark, setDark] = useState(false);
  const [onboarded, setOnboarded] = useState(isOnboarded);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [celebrate, setCelebrate] = useState([]);
  const [reminders, setReminders] = useState(loadReminders);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [showRailDetails, setShowRailDetails] = useState(false);
  const [sem3Mod, setSem3Mod] = useState(getSem3Sync);
  const [searchProblems, setSearchProblems] = useState(() => cachedCodingProblems || []);
  const sem3SeededRef = useRef(false);
  const [railOrder, setRailOrder] = useState(() => {
    try {
      const raw = window.localStorage.getItem("algolingo_rail_order_v1");
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length === 3 && DEFAULT_RAIL_ORDER.every((k) => arr.includes(k))) return arr;
      }
    } catch {}
    return DEFAULT_RAIL_ORDER;
  });

  const mobileTabsRowRef = useRef(null);
  const dockScrubRef = useRef({ active: false, moved: false, startX: 0 });
  // Long-press a dock tab for its quick actions (dockMenu is defined next to navItems).
  const { bindMenu: bindDockMenu, menuOpen: dockMenuOpen, menuNode: dockMenuNode } = useLongPressMenu();

  const updateRailOrder = (next) => {
    setRailOrder(next);
    try {
      window.localStorage.setItem("algolingo_rail_order_v1", JSON.stringify(next));
    } catch {}
  };

  const updateReminders = (next) => {
    setReminders(next);
    saveReminders(next);
  };
  const studiedTodayEarly = data?.streak?.lastDay === todayStr();
  useReminderScheduler({
    reminders,
    studiedToday: !data || !onboarded || studiedTodayEarly,
    onSaveReminders: updateReminders,
    onInAppNudge: (msg) => {
      showFlash(msg || "Daily reminder: finish one short lesson to keep your streak.");
    },
  });

  const soundEnabled = data?.game?.sound ?? true;
  useEffect(() => {
    setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      const color = dark ? "#19191b" : "#ffffff";
      let meta = document.querySelector('meta[name="theme-color"]:not([media])');
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.appendChild(meta);
      }
      meta.content = color;
    } catch {}
    return () => document.documentElement.classList.remove("dark");
  }, [dark]);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const t = sp.get("tab");
      if (t === "cpplab") { setTab("practice"); setDsaPracticeTab("cpplab"); }
      else if (t === "labs") { setTab("practice"); setDsaPracticeTab("labs"); }
      else if (t === "practice" || t === "code100") { setTab("practice"); setDsaPracticeTab("code100"); }
      else if (t === "review" || t === "tutor" || t === "profile" || t === "manage" || t === "admin") { setTab(t); }
    } catch {}
    (async () => {
      const [loadedRaw, me] = await Promise.all([loadData(), authMe()]);
      let d = migrate(loadedRaw);
      if (d.daily.day !== todayStr()) d = { ...d, daily: { day: todayStr(), newDone: 0 } };
      try {
        const subjParam = new URLSearchParams(window.location.search).get("subject");
        if (subjParam && SUBJECTS[subjParam]) d = { ...d, subject: subjParam };
      } catch {}
      if (me?.authenticated && me?.user) {
        setAuthUser(me.user);
        setActiveMentorEmail(me.user.email || "");
        setAiAccess({
          ok: true,
          authenticated: true,
          email: me.user.email,
          authorized: !!me.aiAuthorized,
          isAdmin: !!me.isAdmin,
          plan: me.plan || "",
          provider: "NVIDIA NIM",
          nimConfigured: me.nimConfigured,
          defaultModel: me.defaultModel,
          models: me.models,
        });
        d = { ...d, profile: { name: me.user.name || d.profile?.name || "Student", email: me.user.email } };
        persist(d);
      } else if (me && !me.offline && me.authenticated === false) {
        setAuthUser(null);
        setActiveMentorEmail("");
        setAiAccess({
          ok: true,
          authenticated: false,
          email: "",
          authorized: false,
          isAdmin: false,
          provider: "NVIDIA NIM",
          nimConfigured: me.nimConfigured,
          defaultModel: me.defaultModel,
          models: me.models,
        });
        if (d.profile?.email) {
          d = { ...d, profile: { name: d.profile?.name || "Student", email: "" } };
          persist(d);
        }
      }
      if (d.settings?.dark) setDark(d.settings.dark);
      setPersistent(hasStore());
      setAuthChecked(true);
      setData(d);
    })();
  }, []);

  const commit = useCallback((updater) => {
    setData((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      persist(next);
      return next;
    });
  }, []);
  const showFlash = useCallback((msg) => {
    setFlash(msg);
    setTimeout(() => setFlash(""), 2600);
  }, []);
  const openAuthModal = useCallback((mode = "login") => {
    setAuthModalMode(mode === "register" ? "register" : "login");
    setAuthModalOpen(true);
  }, []);
  const cloudLoaded = useRef(false);
  const serverLoadedRef = useRef(false);
  const handleAuthSuccess = useCallback((user) => {
    if (!user) return;
    setAuthUser(user);
    setActiveMentorEmail(user.email || "");
    cloudLoaded.current = false;
    serverLoadedRef.current = false;
    commit((d) => ({ ...d, profile: { name: user.name || "Student", email: user.email } }));
    checkAiAccess().then((res) => setAiAccess(res));
    showFlash(`Signed in as ${user.name || user.email}`);
  }, [commit, showFlash]);
  async function signOut() {
    await authLogout();
    clearAdminToken();
    clearAuthToken();
    try { window.localStorage.removeItem("gt_cloud_ts"); } catch {}
    cloudLoaded.current = false;
    serverLoadedRef.current = false;
    setAuthUser(null);
    setActiveMentorEmail("");
    setAiAccess((prev) => ({ ...(prev || {}), ok: true, authenticated: false, email: "", authorized: false, isAdmin: false }));
    setTab((t) => (t === "admin" ? "learn" : t));
    setSubview(null);
    setSession(null);
    setLessonView(null);
    commit((d) => ({ ...d, profile: { name: "Student", email: "" } }));
    showFlash("Signed out");
  }
  function buyItem(item) {
    const g = data.game || defaultGame();
    if ((g.cosmetics.owned || []).includes(item.id) || g.coins < item.cost) return;
    commit((d) => ({ ...d, game: { ...d.game, coins: d.game.coins - item.cost, cosmetics: { ...d.game.cosmetics, owned: [...(d.game.cosmetics.owned || []), item.id], equipped: { ...d.game.cosmetics.equipped, [item.type]: item.value } } } }));
    if (g.sound) playSfx("unlock"); showFlash("Unlocked " + item.name);
  }
  function equipItem(item) {
    commit((d) => ({ ...d, game: { ...d.game, cosmetics: { ...d.game.cosmetics, equipped: { ...d.game.cosmetics.equipped, [item.type]: d.game.cosmetics.equipped[item.type] === item.value ? "" : item.value } } } }));
  }

  function gameEvent(type, payload = {}) {
    setData((prev) => {
      if (!prev) return prev;
      const today = todayStr(), cur = prev.game || defaultGame();
      let g = cur.daily.day !== today ? { ...cur, daily: { day: today, reviewed: 0, quizzes: 0, modules: 0, dailyXp: 0, claimed: false } } : { ...cur };
      g = { ...g, stats: { ...g.stats }, daily: { ...g.daily }, history: { ...g.history }, flags: { ...g.flags }, achievements: { ...g.achievements } };
      let addXp = payload.xp || 0;
      if (type === "review") { addXp = XP_REVIEW[payload.rating] || 4; g.stats.reviews++; g.daily.reviewed++; g.history[today] = (g.history[today] || 0) + 1; g.stats.mostReviewsDay = Math.max(g.stats.mostReviewsDay || 0, g.history[today]); }
      else if (type === "quizAnswer") { if (payload.ok) { addXp = Math.round(XP_QUIZ_CORRECT * (payload.mult || 1)); g.stats.correct++; } }
      else if (type === "quizDone") { g.stats.quizzes++; g.daily.quizzes++; g.stats.bestQuizPct = Math.max(g.stats.bestQuizPct || 0, payload.pct || 0); if (payload.pct === 100) { g.stats.perfect++; addXp += XP_PERFECT_BONUS; } }
      else if (type === "lessonDone") { g.stats.lessons = (g.stats.lessons || 0) + 1; g.daily.modules++; g.history[today] = (g.history[today] || 0) + 3; }
      else if (type === "codeSolved") { g.history[today] = (g.history[today] || 0) + 2; }
      else if (type === "module") { g.daily.modules++; }
      else if (type === "flag") { g.flags[payload.flag] = true; }
      g.xp += addXp;
      g.daily.dailyXp = (g.daily.dailyXp || 0) + addXp;
      if (payload.coins) g.coins += payload.coins;
      const sc = prev.streak?.lastDay ? prev.streak.count : 0;
      g.longestStreak = Math.max(g.longestStreak || 0, sc);
      const nextState = { ...prev, game: g };
      const unlocked = checkAchievements(g, nextState);
      unlocked.forEach((a) => { g.achievements[a.id] = today; g.xp += a.xp || 0; g.coins += a.coins || 0; });
      const before = levelInfo(cur.xp).level, after = levelInfo(g.xp).level;
      if (after > before) g.coins += (after - before) * COINS_PER_LEVEL;
      g.stats.level = after;
      persist(nextState);
      if (after > before) setCelebrate((c) => [...c, { kind: "level", level: after }]);
      unlocked.forEach((a) => setCelebrate((c) => [...c, { kind: "achievement", a }]));
      if (g.sound) { if (after > before) playSfx("levelup"); else if (unlocked.length) playSfx("unlock"); else if (payload.sfx) playSfx(payload.sfx); else if (addXp > 0 && type !== "review") playSfx("correct"); }
      return nextState;
    });
  }

  function addCards(list, deck) {
    const subj = data?.subject || "dsa";
    const created = list.map((c) => newCard(c.front, c.back, c.deck || deck, null, undefined, subj));
    commit((d) => ({ ...d, cards: [...d.cards, ...created] }));
    showFlash(`Added ${created.length} card(s)`);
  }
  function exportData() {
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
      const a = document.createElement("a"); a.href = url; a.download = "algolingo-backup-" + todayStr() + ".json";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      showFlash("Backup exported");
    } catch { showFlash("Export failed"); }
  }
  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.cards)) { showFlash("Invalid backup"); return; }
        const migrated = migrate(parsed); setSession(null); setSubview(null); setLessonView(null); setTab("learn");
        commit(() => migrated);
        if (migrated.settings?.dark != null) setDark(migrated.settings.dark);
        showFlash(`Restored ${migrated.cards.length} cards`);
      } catch { showFlash("Could not read backup"); }
    };
    reader.readAsText(file);
  }

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        if (lessonView) setLessonView(null);
        else if (session) setSession(null);
        else if (subview) setSubview(null);
        else if (tab !== "learn") setTab("learn");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lessonView, session, subview, tab]);

  useEffect(() => {
    const onP = (e) => { e.preventDefault(); setInstallPrompt(e); }, onI = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", onP); window.addEventListener("appinstalled", onI);
    return () => { window.removeEventListener("beforeinstallprompt", onP); window.removeEventListener("appinstalled", onI); };
  }, []);

  useEffect(() => {
    const deep = !!(lessonView || session || subview || tab !== "learn");
    if (deep && !(window.history.state?.trap)) window.history.pushState({ trap: true }, "");
    function onPop() {
      if (lessonView) { setLessonView(null); window.history.pushState({ trap: true }, ""); }
      else if (session) { setSession(null); window.history.pushState({ trap: true }, ""); }
      else if (subview) { setSubview(null); window.history.pushState({ trap: true }, ""); }
      else if (tab !== "learn") { setTab("learn"); window.history.pushState({ trap: true }, ""); }
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [lessonView, session, subview, tab]);

  useEffect(() => {
    if (!data) return;
    const g = data.game || {};
    if (tab === "tutor" && !g.flags?.tutor) gameEvent("flag", { flag: "tutor" });
    if (subview?.startsWith("viz:") && !g.flags?.viz) gameEvent("flag", { flag: "viz" });
  }, [tab, subview]);

  const currentSubject = data?.subject || "dsa";
  useEffect(() => {
    if (sem3Mod) return;
    if (!isSem3Subject(currentSubject) && !courseMenuOpen) return;
    let alive = true;
    const run = () => {
      loadSem3Data().then((mod) => {
        if (alive && mod) startTransition(() => setSem3Mod(mod));
      });
    };
    if (isSem3Subject(currentSubject)) {
      run();
      return () => { alive = false; };
    }
    // Opening dropdown: prefetch after dropdown animation finishes so open frame stays 60fps
    const t = setTimeout(run, 220);
    return () => { alive = false; clearTimeout(t); };
  }, [currentSubject, courseMenuOpen, sem3Mod]);

  // Lazily merge Sem 3 flashcards once the Sem 3 chunk loads (non-blocking transition)
  useEffect(() => {
    if (!sem3Mod || !data || sem3SeededRef.current) return;
    sem3SeededRef.current = true;
    startTransition(() => {
      setData((prev) => {
        if (!prev) return prev;
        const have = new Set((prev.cards || []).map((c) => c.id));
        const missing = seedSem3CardsFrom(sem3Mod).filter((rc) => !have.has(rc.id));
        if (!missing.length) return prev;
        const next = { ...prev, cards: [...prev.cards, ...missing] };
        persist(next);
        return next;
      });
    });
  }, [sem3Mod, data]);

  // Load Code 100 problem list on demand only when searching in Review
  useEffect(() => {
    if (tab !== "review" || !search.trim() || searchProblems.length > 0) return;
    let alive = true;
    loadCodingProblemsList().then((list) => {
      if (alive && list.length) setSearchProblems(list);
    });
    return () => { alive = false; };
  }, [tab, search, searchProblems.length]);

  useEffect(() => { initFirebase(); }, []);
  useEffect(() => {
    if (!authUser?.id || serverLoadedRef.current) return;
    serverLoadedRef.current = true;
    authLoadProgress().then((remote) => {
      let localTs = 0; try { localTs = +window.localStorage.getItem("gt_cloud_ts") || 0; } catch {}
      if (remote?.progress && (remote.updatedAt || 0) > localTs) {
        try { window.localStorage.setItem("gt_cloud_ts", String(remote.updatedAt)); } catch {}
        commit(() => migrate({ ...remote.progress, profile: { name: authUser.name || "Student", email: authUser.email } }));
        showFlash("Synced account progress");
      }
    });
  }, [authUser?.id, authUser?.name, authUser?.email, commit, showFlash]);
  useEffect(() => {
    const email = authUser?.email;
    if (!email || cloudLoaded.current) return;
    cloudLoaded.current = true;
    cloudLoad(emailKey(email)).then((remote) => {
      let localTs = 0; try { localTs = +window.localStorage.getItem("gt_cloud_ts") || 0; } catch {}
      if (remote?.save && (remote.updatedAt || 0) > localTs) {
        try { window.localStorage.setItem("gt_cloud_ts", String(remote.updatedAt)); } catch {}
        commit(() => migrate({ ...remote.save, profile: { name: authUser.name || "Student", email: authUser.email } }));
        showFlash("Synced progress from cloud");
      }
    });
  }, [authUser?.email, authUser?.name, commit, showFlash]);
  useEffect(() => {
    const email = authUser?.email;
    if (!email || !data) return;
    const t = setTimeout(() => {
      const ts = Date.now(), lvl = levelInfo(data.game.xp).level;
      authSaveProgress(data, ts);
      cloudSave(emailKey(email), { name: authUser.name || data.profile?.name || "", email, xp: data.game.xp, level: lvl, streak: data.streak?.count || 0, longestStreak: data.game.longestStreak || 0, save: data, updatedAt: ts })
        .then((ok) => { if (ok) try { window.localStorage.setItem("gt_cloud_ts", String(ts)); } catch {} });
    }, 2500);
    return () => clearTimeout(t);
  }, [data, authUser?.email, authUser?.name]);

  const subject = data?.subject || "dsa";
  const settings = data?.settings || { newPerDay: 20, dark: false };
  const dailyNewDone = data?.daily?.newDone || 0;
  const completedLessons = data?.completedLessons;
  const codingSolved = data?.codingSolved;
  const gameHistory = data?.game?.history;
  const dsaSectionVal = data?.dsaSection || "dsa1";
  const sem3Course = sem3Mod?.SEM3_CURRICULUM?.[subject] || null;
  const sem3Loading = isSem3Subject(subject) && !sem3Mod;

  const cardStats = useMemo(() => {
    const all = data?.cards || [];
    const subjectCards = all.filter((c) => (c.subject || "german") === subject);
    const dCounts = {};
    const dToStudy = {};
    const nowTs = Date.now();
    let revDue = 0;
    let newCount = 0;
    let soonest = null;
    for (const c of subjectCards) {
      dCounts[c.deck] = (dCounts[c.deck] || 0) + 1;
      if (c.state === "new") {
        newCount++;
        dToStudy[c.deck] = (dToStudy[c.deck] || 0) + 1;
      } else if (c.due <= nowTs) {
        revDue++;
        dToStudy[c.deck] = (dToStudy[c.deck] || 0) + 1;
      } else if (!soonest || c.due < soonest.due) {
        soonest = c;
      }
    }
    const newAv = Math.min(Math.max(0, settings.newPerDay - dailyNewDone), newCount);
    return {
      cards: subjectCards,
      deckCounts: dCounts,
      subjectDecks: Object.keys(dCounts).sort(),
      deckToStudy: dToStudy,
      reviewDue: revDue,
      newAvail: newAv,
      dueTotal: revDue + newAv,
      upcoming: soonest,
    };
  }, [data?.cards, subject, settings.newPerDay, dailyNewDone]);

  const { dsa1Done, dsa2Done, codingDoneCount } = useMemo(() => {
    const cl = completedLessons || {};
    let d1 = 0;
    for (const l of DSA1_LESSONS) if (cl[l.id]) d1++;
    let d2 = 0;
    for (const l of DSA2_LESSONS) if (cl[l.id]) d2++;
    return {
      dsa1Done: d1,
      dsa2Done: d2,
      codingDoneCount: Object.keys(codingSolved || {}).length,
    };
  }, [completedLessons, codingSolved]);

  const last7Days = useMemo(() => {
    const hist = gameHistory || {};
    return Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(Date.now() - (6 - i) * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      const wd = ["S", "M", "T", "W", "T", "F", "S"][dt.getDay()];
      return { iso, wd, count: hist[iso] || 0, isToday: i === 6 };
    });
  }, [gameHistory]);

  const handleChangeDsaSection = useCallback((sec) => commit((d) => ({ ...d, dsaSection: sec })), [commit]);
  const handleStartLesson = useCallback((lesson, unit) => setLessonView({ lesson, unit }), []);
  const handleOpenGuidebook = useCallback((unit) => setGuidebookUnit(unit), []);
  const handleOpenTarget = useCallback((target) => setSubview(target), []);
  const handleOpenCode100 = useCallback(() => { playSfx("tap"); setTab("practice"); setDsaPracticeTab("code100"); }, []);
  const handleOpenCppLab = useCallback(() => { playSfx("tap"); setTab("practice"); setDsaPracticeTab("cpplab"); }, []);
  const handleOpenLabs = useCallback(() => {
    playSfx("tap");
    if (subject === "dsa") {
      setTab("practice");
      setDsaPracticeTab("labs");
    } else {
      setSubview("alllabs");
    }
  }, [subject]);
  const handleToggleBookmark = useCallback((pid) => commit((d) => {
    const next = { ...(d.codingBookmarked || {}) };
    if (next[pid]) delete next[pid]; else next[pid] = true;
    return { ...d, codingBookmarked: next };
  }), [commit]);
  const profileEmail = (authUser?.email || "").trim().toLowerCase();
  const hasLoadedData = data !== null;
  const aiAccessReqRef = useRef(0);
  const refreshAiAccess = useCallback(async () => {
    if (!hasLoadedData || !authChecked) return;
    setActiveMentorEmail(profileEmail);
    const reqId = ++aiAccessReqRef.current;
    const res = await checkAiAccess();
    if (reqId === aiAccessReqRef.current) setAiAccess(res);
  }, [hasLoadedData, authChecked, profileEmail]);

  useEffect(() => {
    refreshAiAccess();
  }, [refreshAiAccess]);

  const handleOpenCode100Problem = useCallback((pid) => {
    playSfx("tap");
    setSubview(null);
    setLessonView(null);
    setInitialCode100Id(pid || null);
    setTab("practice");
    setDsaPracticeTab("code100");
  }, []);

  const handleAskAI = useCallback((ctx) => setChatPrompt(ctx), []);
  const authOverlay = (
    <AuthModal
      open={authModalOpen}
      initialMode={authModalMode}
      onClose={() => setAuthModalOpen(false)}
      onSuccess={handleAuthSuccess}
    />
  );

  if (!data) return <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center"><Loader2 className="animate-spin text-[var(--accent-primary)]" size={28} /></div>;
  if (!onboarded) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center"><Loader2 className="animate-spin text-[var(--accent-primary)]" size={28} /></div>}>
        <DuoOnboarding
          initialProfile={data.profile}
          playSfx={(data.game?.sound ?? true) ? playSfx : null}
          onComplete={({ dsaSection: sec, dailyGoalXp: goalXp, reminderEnabled, name, email, authUser: verifiedUser }) => {
            markOnboarded();
            if (reminderEnabled) {
              updateReminders({ ...reminders, enabled: true });
            }
            if (verifiedUser) {
              handleAuthSuccess(verifiedUser);
            } else {
              setAuthUser(null);
              setActiveMentorEmail("");
            }
            commit((d) => ({
              ...d,
              subject: "dsa",
              dsaSection: sec || "dsa1",
              profile: verifiedUser
                ? { name: verifiedUser.name || "Student", email: verifiedUser.email }
                : { name: name || "Student", email: "" },
              game: { ...(d.game || defaultGame()), dailyGoalXp: goalXp || 50 },
            }));
            setOnboarded(true);
          }}
        />
      </Suspense>
    );
  }

  const subjMeta = SUBJECTS[subject] || SUBJECTS.dsa;
  const { cards, deckCounts, subjectDecks, deckToStudy, reviewDue, newAvail, dueTotal, upcoming } = cardStats;
  const rawStreak = data.streak || { count: 0, lastDay: null };
  const streakAlive = rawStreak.lastDay === todayStr() || rawStreak.lastDay === yesterdayStr();
  const streakCount = streakAlive ? rawStreak.count : 0;
  const studiedToday = rawStreak.lastDay === todayStr();
  const game = data.game || defaultGame();
  const hearts = regenHearts(data.hearts);

  function setSubject(s) { commit((d) => ({ ...d, subject: s })); setSubview(null); setSession(null); setCourseMenuOpen(false); }
  function studyModule(deckName) { commit((d) => ({ ...d, session: null })); setSession({ studyAll: true, deck: deckName }); gameEvent("module"); }
  const toggleDark = () => { const nd = !dark; setDark(nd); commit((d) => ({ ...d, settings: { ...d.settings, dark: nd } })); };

  const loseHeart = () => {
    if (hearts.unlimited) return;
    commit((d) => {
      const h = regenHearts(d.hearts);
      return { ...d, hearts: { ...h, count: Math.max(0, h.count - 1), lastLostAt: h.lastLostAt || Date.now() } };
    });
  };
  const refillHeartsFree = () => commit((d) => ({ ...d, hearts: { ...regenHearts(d.hearts), count: 5, lastLostAt: null } }));
  const refillHeartsCoins = () => {
    if (game.coins < 50) return;
    commit((d) => ({ ...d, game: { ...d.game, coins: d.game.coins - 50 }, hearts: { ...regenHearts(d.hearts), count: 5, lastLostAt: null } }));
    showFlash("Refilled 5 hearts");
  };
  const toggleUnlimitedHearts = () => commit((d) => { const h = regenHearts(d.hearts); return { ...d, hearts: { ...h, unlimited: !h.unlimited } }; });

  const agentActions = {
    getStats: () => ({ subject: subjMeta.label, due: reviewDue, newAvailable: newAvail, total: cards.length, streak: streakCount }),
    listCards: ({ query, limit = 20 } = {}) => cards.filter((c) => !query || (c.front + c.back + c.deck).toLowerCase().includes(String(query).toLowerCase())).slice(0, Math.min(50, limit)).map((c) => ({ id: c.id, front: c.front, back: c.back, deck: c.deck })),
    addFlashcards: ({ cards: list = [], deck } = {}) => { addCards(list, deck || "AI Added"); return { added: list.length }; },
    switchSubject: (s) => { if (SUBJECTS[s]) setSubject(s); },
    startStudy: (mode) => { commit((d) => ({ ...d, session: null })); setSession({ cram: mode === "cram" }); },
    playQuiz: (questions) => { setAgentQuiz(questions); setSubview("agentquiz"); },
    getCourse: () => subjectCourse(subject, cards),
    saveQuiz: (name, questions) => { const id = uid(); commit((d) => ({ ...d, savedQuizzes: [{ id, subject, name: String(name || "Saved quiz"), questions, created: Date.now() }, ...(d.savedQuizzes || [])] })); return { id }; },
  };

  const celebrationOverlay = <CelebrationModal item={celebrate[0]} onClose={() => setCelebrate((c) => c.slice(1))} />;
  const isAdminUser = authUser?.role === "admin";
  const chatOverlay = chatPrompt ? (
    <ChatPopup
      subjectLabel={subjMeta.label}
      context={chatPrompt}
      authUser={authUser}
      aiAccess={aiAccess}
      onOpenAuth={(mode) => { setChatPrompt(null); openAuthModal(mode); }}
      onOpenAdmin={isAdminUser ? () => { setChatPrompt(null); setLessonView(null); setTab("admin"); } : null}
      onClose={() => setChatPrompt(null)}
    />
  ) : null;

  // ── Full-Focus Lesson Runner (or Hands-On Coding Boss / Capstone) ──
  if (lessonView) {
    const isCodingBossView = !!lessonView.lesson?.codingLabId;
    const handleFinishLesson = (lesson, earnedXp, acc) => {
      commit((d) => ({
        ...d,
        streak: bumpStreak(d.streak),
        completedLessons: {
          ...(d.completedLessons || {}),
          [lesson.id]: { bestAccuracy: Math.max(acc, d.completedLessons?.[lesson.id]?.bestAccuracy || 0), completedAt: todayStr() },
        },
      }));
      gameEvent("lessonDone", { xp: earnedXp });
      setLessonView(null);
      showFlash(`+${earnedXp} XP · ${lesson.title} complete`);
    };

    return (
      <>
        {celebrationOverlay}
        {chatOverlay}
        {authOverlay}
        <Suspense fallback={<div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center"><Loader2 className="animate-spin text-[var(--accent-primary)]" size={28} /></div>}>
          {isCodingBossView ? (
            <BossCodingLabRunner
              lesson={lessonView.lesson}
              unit={lessonView.unit}
              onAskAI={(ctx) => setChatPrompt(ctx)}
              playSfx={game.sound ? playSfx : null}
              onExit={() => setLessonView(null)}
              onComplete={handleFinishLesson}
            />
          ) : (
            <LessonRunner
              lesson={lessonView.lesson}
              unit={lessonView.unit}
              hearts={hearts}
              coins={game.coins}
              dailyGoalXp={game.dailyGoalXp || 50}
              dailyXp={game.daily?.day === todayStr() ? (game.daily.dailyXp || 0) : 0}
              streakCount={streakCount}
              onLoseHeart={loseHeart}
              onRefillFree={refillHeartsFree}
              onRefillCoins={refillHeartsCoins}
              onEnableUnlimited={() => commit((d) => ({ ...d, hearts: { ...regenHearts(d.hearts), unlimited: true } }))}
              onAskAI={(ctx) => setChatPrompt(ctx)}
              playSfx={game.sound ? playSfx : null}
              onExit={() => setLessonView(null)}
              onComplete={handleFinishLesson}
            />
          )}
        </Suspense>
      </>
    );
  }

  // ── Full-Focus SRS Session ──
  const savedSession = data.session && data.session.subject === subject ? data.session : null;
  if (session) {
    const resuming = session.resume && savedSession;
    const sessionCards = (!resuming && session.deck) ? cards.filter((c) => c.deck === session.deck) : cards;
    return (
      <>
        {celebrationOverlay}
        <div className="min-h-app bg-[var(--bg-canvas)] text-[var(--text-main)] pb-safe">
          <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-soft)] pt-safe">
            <div className="mx-auto max-w-xl h-14 px-3.5 sm:px-4 flex items-center justify-between">
              <button type="button" onClick={() => setSession(null)} className="duo-btn inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"><ArrowLeft size={16} strokeWidth={1.5} /> Save &amp; exit</button>
              <span className="text-xs font-mono text-[var(--text-muted)] truncate max-w-[48%]">{subjMeta.label}</span>
            </div>
          </header>
          <div className="mx-auto max-w-xl px-3.5 sm:px-4 py-4 sm:py-6">
            <SRSSession
              cards={sessionCards} maxNew={newAvail} cram={session.cram} studyAll={session.studyAll}
              initialQueue={resuming ? savedSession.queue : null} initialDone={resuming ? (savedSession.done || 0) : 0}
              subjectLabel={subjMeta.label}
              onRate={(card, rating, isCram) => {
                commit((d) => {
                  const base = { ...d, streak: bumpStreak(d.streak) };
                  if (isCram) return base;
                  const updated = schedule(card, rating), wasNew = card.state === "new";
                  return { ...base, cards: d.cards.map((c) => c.id === updated.id ? updated : c), daily: wasNew ? { ...d.daily, newDone: d.daily.newDone + 1 } : d.daily };
                });
                gameEvent("review", { rating });
              }}
              onProgress={(queue, done, cram) => commit((d) => ({ ...d, session: queue.length ? { subject, cram, deck: session.deck || null, queue, done } : null }))}
              onEditCard={(id, fields) => commit((d) => ({ ...d, cards: d.cards.map((c) => c.id === id ? { ...c, ...fields } : c) }))}
              onUndo={(prevCard, wasNew) => commit((d) => ({ ...d, cards: d.cards.map((c) => c.id === prevCard.id ? prevCard : c), daily: wasNew ? { ...d.daily, newDone: Math.max(0, d.daily.newDone - 1) } : d.daily }))}
              onEnd={() => setSession(null)}
            />
          </div>
        </div>
      </>
    );
  }

  // ── Full-Focus Subviews (Drills, Quizzes, Visual Labs, Modules, Help) ──
  if (subview) {
    let title = "", content = null;
    const addMissed = (cardList) => addCards(cardList, "Review");
    if (subview === "truefalse") { title = "True / False"; content = <Exam make={() => buildN(genTF, 12)} subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "numbers") { title = "Numbers"; content = <NumTrainer />; }
    else if (subview === "reading") { title = "Reading"; content = <Exam make={() => buildN(genReading, 8)} subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "en2de") { title = "EN → DE"; content = <Exam make={() => buildN(genEN2DE, 12)} subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "countries") { title = "Languages"; content = <Exam make={() => buildN(genCountry, 12)} subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "time") { title = "Time"; content = <Exam make={() => buildN(genTime, 10)} subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "reactquiz") { title = "React Quiz"; content = <Exam make={() => makeReactQuiz(15)} subjectLabel="React" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "dsaquiz") { title = "DSA Combined Quiz (1 & 2)"; content = <Exam make={() => makeDsaQuiz(15)} subjectLabel="DSA" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "dsa2quiz") { title = "DSA 2 Advanced Quiz"; content = <Exam make={() => makeDsa2Quiz(15)} subjectLabel="DSA 2" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "aimcq") { title = "AI & Prompt Engineering Quiz"; content = <Exam make={() => makeAiQuiz(15)} subjectLabel="AI & Prompting" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "sepmmcq") { title = "SEPM Syllabus Quiz (Mod I–V)"; content = <Exam make={() => makeSepmQuiz(15)} subjectLabel="SEPM" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "mlmcq") { title = "ML Fundamentals Quiz (Mod I–IX)"; content = <Exam make={() => makeMlQuiz(15)} subjectLabel="Machine Learning" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "lrumcq") { title = "LRU Cache Project Viva Quiz"; content = <Exam make={() => makeLruQuiz(15)} subjectLabel="LRU Cache Project" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "placepredictmcq") { title = "PlacePredict Viva & Mastery Quiz"; content = <Exam make={() => makePlacePredictQuiz(15)} subjectLabel="PlacePredict" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "alllabs") { title = `${VISUALIZER_COUNT} Interactive Visual Labs`; content = <Suspense fallback={LazyFallback}><VisualLabsGallery onOpenViz={(vid) => setSubview("viz:" + vid)} /></Suspense>; }
    else if (subview === "aptquiz") { title = "Aptitude Quiz"; content = <Exam make={() => makeAptitudeQuiz(15)} subjectLabel="Aptitude" onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "aptsolve") { title = "Solve Problems"; content = <SolveSet problems={APTITUDE_PROBLEMS} onGame={gameEvent} solved={data.aptSolved || {}} onSolved={(k) => commit((d) => ({ ...d, aptSolved: { ...(d.aptSolved || {}), [k]: 1 } }))} />; }
    else if (subview === "aptformulas") { title = "Formula Sheet"; content = <FormulaSheet />; }
    else if (subview === "viz:percent") { title = "Percentage Visual Lab"; content = <PercentBar />; }
    else if (subview === "viz:ratio") { title = "Ratio Split Lab"; content = <RatioBars />; }
    else if (subview === "viz:pie") { title = "Pie & Statistics Lab"; content = <PieViz />; }
    else if (subview === "glossary") { title = "DSA Glossary"; content = <Glossary />; }
    else if (subview.startsWith("viz:")) {
      const vid = subview.slice(4);
      title = VISUALIZER_LABELS[vid] || "Visual Lab";
      content = <Suspense fallback={LazyFallback}><RenderVisualizer vizId={vid} /></Suspense>;
    }
    else if (subview === "aiquiz") { title = "AI Quiz Generator"; content = <AIQuizMaker subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "timed") { title = "Timed Sprint"; content = <TimedQuiz subject={subject} subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview === "agentquiz") { title = "AI Quiz"; content = agentQuiz?.length ? <Exam make={() => agentQuiz} subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} /> : <div>No quiz.</div>; }
    else if (subview.startsWith("test:")) { title = "Mock Test " + subview.split(":")[1]; content = <Exam make={buildTest} sectioned subjectLabel={subjMeta.label} onAddMissed={addMissed} onGame={gameEvent} />; }
    else if (subview.startsWith("cards:")) {
      const dname = subview.slice(6);
      title = dname.replace(/^React · /, "");
      const inDeck = cards.filter((c) => c.deck === dname);
      const savedMod = data.session?.subject === subject && data.session?.deck === dname ? data.session : null;
      content = inDeck.length ? <ModuleView cardObjs={inDeck} savedMod={savedMod} subjectLabel={subjMeta.label} onStudy={() => studyModule(dname)} onResume={() => setSession({ resume: true, cram: savedMod.cram, deck: dname })} onEdit={(id, fields) => commit((d) => ({ ...d, cards: d.cards.map((c) => c.id === id ? { ...c, ...fields } : c) }))} onDelete={(id) => commit((d) => ({ ...d, cards: d.cards.filter((c) => c.id !== id) }))} /> : <div>Empty module.</div>;
    } else if (subview.startsWith("deck:")) {
      const key = subview.slice(5);
      const tile = DECK_TILES.find((t) => t.deck === key);
      title = tile ? tile.label : key;
      content = key === "verbs"
        ? <FlipDrill deck={VERBS.flatMap((v) => Object.entries(v.f).map(([p, f]) => ({ en: v.inf + " — " + p, de: f, note: v.m })))} />
        : <FlipDrill deck={DECKS[key] || []} />;
    } else if (subview === "help") {
      title = "How AlgoLingo works";
      content = (
        <div className="space-y-4">
          <div className="flex justify-center"><AlgoMascot mood="happy" size={76} /></div>
          {[
            ["Stories before code", "Every lesson opens with a short, real-life story, lets you poke an interactive picture, and finishes with bite-sized checks."],
            ["Code 100 practice", "Every coding problem includes a gentle nudge, step-by-step animated pseudocode, and clean C++17 and Python solutions."],
            ["Stress-free hearts", "Tap the Heart pill in the top bar anytime to switch on Unlimited Hearts when studying for an exam."],
            ["Quick recall cards", "Review brings back tricky concepts right before you forget them across every course."],
          ].map(([t, d]) => <div key={t} className="studio-card p-4"><div className="font-medium text-sm text-[var(--text-main)]">{t}</div><div className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{d}</div></div>)}
        </div>
      );
    }

    return (
      <>
        {celebrationOverlay}
        {chatOverlay}
        {authOverlay}
        <div className="min-h-app bg-[var(--bg-canvas)] text-[var(--text-main)] pb-safe">
          <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-soft)] pt-safe">
            <div className="mx-auto max-w-3xl h-14 px-3.5 sm:px-4 flex items-center justify-between gap-3">
              <button type="button" onClick={() => setSubview(null)} className="duo-btn inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] shrink-0"><ArrowLeft size={16} strokeWidth={1.5} /> Back</button>
              <span className="font-studio text-sm sm:text-base font-medium text-[var(--text-main)] truncate">{title}</span>
              <button type="button" onClick={toggleDark} aria-label="Toggle dark mode" className="duo-btn w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] shrink-0">
                {dark ? <Sun key="sub-sun" size={16} strokeWidth={1.5} className="animate-micro-icon-in" /> : <Moon key="sub-moon" size={16} strokeWidth={1.5} className="animate-micro-icon-in" />}
              </button>
            </div>
          </header>
          <div className="mx-auto max-w-3xl px-3.5 sm:px-4 py-4 sm:py-6">
            <h2 className="font-studio text-xl sm:text-2xl font-medium text-[var(--text-main)] mb-4 sm:mb-5">{title}</h2>
            {content}
          </div>
        </div>
      </>
    );
  }

  // ── Path/Practice Statistics for Right Rail ──
  const dsa1Lessons = DSA1_LESSONS;
  const dsa2Lessons = DSA2_LESSONS;

  const quests = [
    { label: "Review 20 cards", cur: game.daily.reviewed, target: 20 },
    { label: "Finish a quiz", cur: game.daily.quizzes, target: 1 },
    { label: "Complete a lesson/module", cur: game.daily.modules, target: 1 },
  ];
  const allQuestsDone = quests.every((q) => q.cur >= q.target);

  const navItems = [
    { id: "learn", icon: Compass, label: "Journey", badge: null },
    { id: "practice", icon: subject === "dsa" ? Code : Target, label: subject === "dsa" ? "Practice & Labs" : "Practice", badge: null },
    { id: "review", icon: Brain, label: "Quick Review", badge: dueTotal > 0 ? dueTotal : null },
    { id: "tutor", icon: MessageCircle, label: "AI Mentor", badge: null },
    { id: "profile", icon: Trophy, label: "Progress", badge: null },
    { id: "manage", icon: Settings, label: "Settings", badge: null },
    ...(isAdminUser ? [{ id: "admin", icon: ShieldCheck, label: "Admin", badge: null }] : []),
  ];

  const sem3LabId =
    subject === "ai"
      ? "promptlab"
      : subject === "sepm"
      ? "sepmlab"
      : subject === "placepredict"
      ? "placepredictlab"
      : subject === "lru"
      ? "lrulab"
      : "mllab";

  const hasDockMenu = (id) => id === "learn" || id === "profile" || (id === "practice" && subject === "dsa");
  const openPractice = (sub) => {
    playSfx("tap");
    setSubview(null);
    setSession(null);
    setTab("practice");
    setDsaPracticeTab(sub);
  };
  const dockMenu = (id) => {
    if (id === "learn") {
      return {
        title: "Switch course",
        subtitle: `Now studying ${subjMeta.label}`,
        items: SUBJECT_LIST.map((s) => ({
          id: s.id,
          label: s.label,
          icon: s.icon,
          checked: s.id === subject,
          onSelect: () => {
            playSfx("whoosh");
            setSubject(s.id);
            setTab("learn");
          },
        })),
      };
    }
    if (id === "practice") {
      return {
        title: "Practice & Labs",
        items: [
          { id: "labs", label: "Visual Labs", icon: Layers, checked: tab === "practice" && dsaPracticeTab === "labs", onSelect: () => openPractice("labs") },
          { id: "cpplab", label: "C++ Sandbox", icon: Terminal, checked: tab === "practice" && dsaPracticeTab === "cpplab", onSelect: () => openPractice("cpplab") },
          { id: "code100", label: "Code 100 (LeetCode)", icon: Code, checked: tab === "practice" && dsaPracticeTab === "code100", onSelect: () => openPractice("code100") },
          { id: "quizzes", label: "Quizzes", icon: ListChecks, checked: tab === "practice" && dsaPracticeTab === "quizzes", onSelect: () => openPractice("quizzes") },
          { id: "flashcards", label: "Flashcards", icon: BookOpen, checked: tab === "practice" && dsaPracticeTab === "flashcards", onSelect: () => openPractice("flashcards") },
          { id: "glossary", label: "Glossary", icon: BookText, checked: tab === "practice" && dsaPracticeTab === "glossary", onSelect: () => openPractice("glossary") },
        ],
      };
    }
    if (id === "profile") {
      return {
        title: "Profile",
        items: [
          { id: "manage", label: "Settings", icon: Settings, onSelect: () => { playSfx("tap"); setSubview(null); setSession(null); setTab("manage"); } },
          { id: "reminders", label: "Daily reminders", icon: Bell, onSelect: () => { playSfx("tap"); setReminderModalOpen(true); } },
          { id: "theme", label: dark ? "Light mode" : "Dark mode", icon: dark ? Sun : Moon, onSelect: () => { playSfx("tap"); toggleDark(); } },
        ],
      };
    }
    return null;
  };

  function handleDockPointer(e) {
    const row = mobileTabsRowRef.current;
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    if (typeof clientX !== "number" || rect.width <= 0) return;
    const rel = Math.max(0, Math.min(0.999, (clientX - rect.left) / rect.width));
    const idx = Math.floor(rel * 5);
    const targetItem = navItems[idx];
    if (targetItem && targetItem.id !== tab) {
      playSfx("tap");
      setSubview(null);
      setSession(null);
      setTab(targetItem.id);
    }
  }

  const goalXp = game.dailyGoalXp || 50;
  const todayXp = game.daily?.day === todayStr() ? (game.daily.dailyXp || 0) : 0;
  const goalMet = todayXp >= goalXp;
  const goalPct = Math.min(1, todayXp / Math.max(1, goalXp));
  const ringR = 26;
  const ringCirc = 2 * Math.PI * ringR;

  const railCardMeta = {
    dailyGoal: (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono text-[var(--text-muted)]">Today's pace</span>
          <span className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">Lv {levelInfo(game.xp).level}</span>
        </div>

        {/* MOMENT 2: Crisp Daily XP Dial + Tabular Figures */}
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
              <circle cx="32" cy="32" r={ringR} fill="none" stroke="var(--bg-subtle)" strokeWidth="5" />
              <circle
                cx="32"
                cy="32"
                r={ringR}
                fill="none"
                stroke={goalMet ? "var(--sem-positive)" : "var(--accent-primary)"}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringCirc * (1 - goalPct)}
              />
            </svg>
            <span className="absolute text-xs font-mono font-medium text-[var(--text-main)] tabular-nums">
              {Math.round(goalPct * 100)}%
            </span>
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="text-xl font-mono font-medium text-[var(--text-main)] tabular-nums leading-none">
              {todayXp}<span className="text-xs text-[var(--text-muted)]">/{goalXp} XP</span>
            </div>
            <div className="text-xs text-[var(--text-secondary)] pt-1">
              {goalMet ? "Daily target reached" : `${Math.max(0, goalXp - todayXp)} XP left today`}
            </div>
          </div>
        </div>

        {/* 7-Day Activity Rhythm Strip */}
        <div className="grid grid-cols-7 gap-1 pt-1">
          {last7Days.map((d) => (
            <div key={d.iso} className="flex flex-col items-center gap-1" title={`${d.iso}: ${d.count} actions`}>
              <span
                className={`w-full h-2 rounded-sm ${
                  d.count > 0
                    ? "bg-[var(--accent-primary)]"
                    : d.isToday
                    ? "bg-[var(--bg-hover)] border border-[var(--border-strong)]"
                    : "bg-[var(--bg-subtle)]"
                }`}
              />
              <span className={`text-[10px] font-mono ${d.isToday ? "text-[var(--text-main)] font-medium" : "text-[var(--text-muted)]"}`}>
                {d.wd}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setReminderModalOpen(true)}
          className="w-full h-9 inline-flex items-center justify-between rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Bell size={14} strokeWidth={1.5} className={reminders.enabled ? "text-[var(--accent-primary-ink)]" : "text-[var(--text-muted)]"} />
            {reminders.enabled ? `Reminder · ${reminders.time}` : "Set daily reminder"}
          </span>
          <ChevronRight size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
        </button>
      </div>
    ),
    mastery: sem3Course ? (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono text-[var(--text-muted)]">{sem3Course.badge} mastery</span>
          <button
            type="button"
            onClick={() => setSubview("viz:" + sem3LabId)}
            className="text-xs font-medium text-[var(--accent-primary-ink)] hover:underline"
          >
            Open lab
          </button>
        </div>
        <div className="space-y-2.5 text-xs">
          {sem3Course.units.map((u) => {
            const doneU = u.lessons.filter((l) => !!data.completedLessons?.[l.id]).length;
            return (
              <div key={u.id}>
                <div className="flex justify-between text-[var(--text-secondary)] mb-1">
                  <span className="truncate pr-2">{u.co} · Unit {u.unitNum}</span>
                  <span className="font-mono text-[var(--text-main)] tabular-nums shrink-0">{doneU}/{u.lessons.length}</span>
                </div>
                <DuoProgressBar value={doneU} max={u.lessons.length} color="green" height="h-1" />
              </div>
            );
          })}
        </div>
      </div>
    ) : (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono text-[var(--text-muted)]">C++ mastery</span>
          <button
            type="button"
            onClick={() => { setSubject("dsa"); setTab("practice"); setDsaPracticeTab("code100"); }}
            className="text-xs font-medium text-[var(--accent-primary-ink)] hover:underline"
          >
            Code 100
          </button>
        </div>
        <div className="space-y-2.5 text-xs">
          <div>
            <div className="flex justify-between text-[var(--text-secondary)] mb-1"><span>DSA 1 foundations</span><span className="font-mono text-[var(--text-main)] tabular-nums">{dsa1Done}/{dsa1Lessons.length}</span></div>
            <DuoProgressBar value={dsa1Done} max={dsa1Lessons.length} color="blue" height="h-1" />
          </div>
          <div>
            <div className="flex justify-between text-[var(--text-secondary)] mb-1"><span>DSA 2 advanced</span><span className="font-mono text-[var(--text-main)] tabular-nums">{dsa2Done}/{dsa2Lessons.length}</span></div>
            <DuoProgressBar value={dsa2Done} max={dsa2Lessons.length} color="green" height="h-1" />
          </div>
          <div>
            <div className="flex justify-between text-[var(--text-secondary)] mb-1"><span>Code 100 problems</span><span className="font-mono text-[var(--text-main)] tabular-nums">{codingDoneCount}/100</span></div>
            <DuoProgressBar value={codingDoneCount} max={100} color="gold" height="h-1" />
          </div>
        </div>
      </div>
    ),
    quests: (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono text-[var(--text-muted)]">Daily checklist</span>
          <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
            {quests.filter((q) => q.cur >= q.target).length}/{quests.length}
          </span>
        </div>
        <div className="space-y-2">
          {quests.map((q) => {
            const met = q.cur >= q.target;
            return (
              <div key={q.label} className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 min-w-0">
                  <span className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${met ? "bg-[var(--sem-positive)] text-white" : "border border-[var(--border-strong)]"}`}>
                    {met && <Check size={11} strokeWidth={2.2} />}
                  </span>
                  <span className={`truncate ${met ? "text-[var(--text-muted)] line-through" : "text-[var(--text-main)]"}`}>{q.label}</span>
                </span>
                <span className="font-mono text-[var(--text-muted)] tabular-nums shrink-0">{Math.min(q.cur, q.target)}/{q.target}</span>
              </div>
            );
          })}
        </div>
        <DuoBtn variant={allQuestsDone && !game.daily.claimed ? "gold" : "ghost"} size="sm" full disabled={!allQuestsDone || game.daily.claimed}
          onClick={() => { commit((d) => ({ ...d, game: { ...d.game, coins: d.game.coins + 50, xp: d.game.xp + 30, daily: { ...d.game.daily, claimed: true } } })); showFlash("Daily bonus claimed · +50 gems, +30 XP"); }}>
          {game.daily.claimed ? "Claimed today" : allQuestsDone ? "Claim +50 gems, +30 XP" : "Finish all 3 to claim"}
        </DuoBtn>
      </div>
    ),
  };

  return (
    <div className="min-h-app bg-[var(--bg-canvas)] text-[var(--text-main)] pb-dock-safe lg:pb-8 relative">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AppleToast message={flash} onDismiss={() => setFlash("")} />
      {celebrationOverlay}
      {chatOverlay}
      {installModalOpen && (
        <Suspense fallback={null}>
          <InstallAppModal
            isOpen={installModalOpen}
            installPrompt={installPrompt}
            onInstallSuccess={() => {
              setInstallPrompt(null);
              showFlash("AlgoLingo installed");
            }}
            onClose={() => setInstallModalOpen(false)}
          />
        </Suspense>
      )}
      {guidebookUnit && (
        <Suspense fallback={null}>
          <UnitGuidebook
            unit={guidebookUnit}
            onClose={() => setGuidebookUnit(null)}
            onLaunchViz={(vid) => setSubview("viz:" + vid)}
          />
        </Suspense>
      )}
      {reminderModalOpen && (
        <ReminderModal
          isOpen={reminderModalOpen}
          reminders={reminders}
          onChange={updateReminders}
          onTestToast={(msg) => showFlash(msg)}
          onClose={() => setReminderModalOpen(false)}
        />
      )}

      {/* ── DESKTOP LEFT SIDEBAR (256px STUDIO RAIL) ── */}
      <aside aria-label="Primary sidebar" className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 border-r border-[var(--border-soft)] bg-[var(--bg-sidebar)] flex-col p-4 z-30">
        <button type="button" onClick={() => { playSfx("tap"); setTab("learn"); }} className="flex items-center gap-3 px-2 py-1 mb-6 text-left">
          <img src="/favicon.svg" alt="AlgoLingo" className="w-8 h-8 rounded-lg shrink-0" />
          <div>
            <div className="font-studio text-lg font-semibold text-[var(--text-main)] leading-none">AlgoLingo</div>
            <div className="text-xs font-mono text-[var(--text-muted)] mt-1">C++ DSA · Sem 3</div>
          </div>
        </button>

        <nav aria-label="Main navigation" className="space-y-1 flex-1">
          {navItems.map(({ id, icon: Icon, label, badge }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => { playSfx("tap"); setSubview(null); setSession(null); setTab(id); }}
                className={`duo-btn relative w-full h-9 flex items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors ${
                  active
                    ? "text-[var(--text-main)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]/60 hover:text-[var(--text-main)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-pill"
                    transition={APPLE_SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-soft)] shadow-[0_1px_2px_rgba(25,24,22,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    aria-hidden="true"
                  />
                )}
                {active && (
                  <motion.span
                    layoutId="desktop-nav-bar"
                    transition={APPLE_SPRING_SNAPPY}
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[var(--accent-primary)] z-10"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 w-5 flex items-center justify-center shrink-0">
                  <Icon size={16} strokeWidth={1.5} className={active ? "text-[var(--accent-primary-ink)]" : "text-[var(--text-muted)]"} />
                </span>
                <span className="relative z-10 flex-1 text-left">{label}</span>
                {badge && (
                  <span className="relative z-10 studio-keycap h-5 px-1.5 text-[11px] font-medium">
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[var(--border-soft)] space-y-2.5">
          {authUser ? (
            <button
              type="button"
              onClick={() => { playSfx("tap"); setTab("profile"); }}
              className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] px-3 py-2 text-left transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-main)] truncate">{authUser.name || authUser.email}</span>
                <span className="rounded px-1.5 py-0.5 text-[10px] font-mono bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)] shrink-0">
                  {authUser.role === "admin" ? "Admin" : "Verified"}
                </span>
              </div>
              <div className="text-[11px] font-mono text-[var(--text-muted)] truncate mt-0.5">{authUser.email}</div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => { playSfx("tap"); openAuthModal("login"); }}
              className="w-full h-9 inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] px-3 text-xs font-medium text-[var(--cta-text)] transition-colors"
            >
              <LogIn size={15} strokeWidth={1.6} /> Sign in / Create account
            </button>
          )}
          {!isStandaloneMode() && (
            <button
              type="button"
              onClick={() => setInstallModalOpen(true)}
              className="w-full h-9 inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--text-main)] transition-colors"
            >
              <Download size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" /> Install app
            </button>
          )}
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => setSubview("help")} className="inline-flex items-center gap-2 h-9 px-2 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors">
              <HelpCircle size={16} strokeWidth={1.5} /> Help
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setReminderModalOpen(true)}
                aria-label="Study reminders"
                className="relative w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)] transition-colors"
              >
                <Bell size={16} strokeWidth={1.5} />
                {reminders.enabled && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />}
              </button>
              <button
                type="button"
                onClick={() => commit((d) => ({ ...d, game: { ...(d.game || defaultGame()), sound: !(d.game?.sound ?? true) } }))}
                aria-label={game.sound ? "Mute sound effects" : "Enable sound effects"}
                className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)] transition-colors"
              >
                {game.sound ? <Volume2 size={16} strokeWidth={1.5} /> : <VolumeX size={16} strokeWidth={1.5} />}
              </button>
              <button type="button" onClick={toggleDark} aria-label={dark ? "Light mode" : "Dark mode"} className="duo-btn w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]">
                {dark ? <Sun key="desk-sun" size={16} strokeWidth={1.5} className="animate-micro-icon-in" /> : <Moon key="desk-moon" size={16} strokeWidth={1.5} className="animate-micro-icon-in" />}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT WRAPPER ── */}
      <div className="lg:pl-64 overflow-x-clip relative z-10">
        {/* Top Studio Navbar (Safe-Area Aware: outer absorbs iOS status bar, inner stays 56px) */}
        <header className="sticky top-0 z-40 bg-[var(--bg-surface)] border-b border-[var(--border-soft)] pt-safe">
          <div className="mx-auto w-full max-w-[1360px] h-14 px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
            {/* Course Switcher */}
            <div className="relative min-w-0 shrink-0">
              <button
                type="button"
                data-testid="course-switcher"
                aria-expanded={courseMenuOpen}
                onClick={() => { playSfx("tap"); setCourseMenuOpen((o) => !o); setHeartsMenuOpen(false); }}
                className="duo-btn inline-flex items-center gap-1.5 sm:gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] h-9 px-2 sm:px-2.5 text-xs sm:text-sm font-medium hover:border-[var(--border-strong)] whitespace-nowrap"
              >
                <span className="studio-keycap studio-keycap-accent h-6 px-1.5 text-[11px] font-medium shrink-0">{subjMeta.badge}</span>
                <span className="min-[390px]:hidden truncate max-w-[76px]">{subject === "dsa" ? "DSA" : subject === "placepredict" ? "Project" : subject === "lru" ? "LRU" : subjMeta.label.split(" ")[0]}</span>
                <span className="hidden min-[390px]:inline sm:hidden truncate max-w-[96px]">{subject === "dsa" ? "C++ DSA" : subject === "placepredict" ? "PlacePredict" : subject === "lru" ? "LRU Cache" : subjMeta.label.split(" ")[0]}</span>
                <span className="hidden sm:inline">{subjMeta.label}</span>
                <ChevronDown size={14} strokeWidth={1.5} className={`text-[var(--text-muted)] shrink-0 transition-transform duration-200 ${courseMenuOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {courseMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1, transition: APPLE_SPRING_SNAPPY }}
                    exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
                    className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_8px_24px_rgba(25,24,22,0.08)] dark:shadow-none p-2 z-50 space-y-1 origin-top-left"
                  >
                    {SUBJECT_LIST.map((s) => {
                      const Icon = s.icon, active = subject === s.id;
                      return (
                        <button key={s.id} type="button" onClick={() => { playSfx("whoosh"); setSubject(s.id); }}
                          className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${active ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]" : "hover:bg-[var(--bg-subtle)] text-[var(--text-main)]"}`}>
                          <span className={`studio-keycap w-8 h-8 shrink-0 ${active ? "studio-keycap-accent" : ""}`}>
                            <Icon size={16} strokeWidth={1.5} />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium">{s.label}</div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">{s.sub}</div>
                          </div>
                          {active && <Check size={16} strokeWidth={1.5} />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Metrics */}
            <div data-testid="right-hud" className="flex items-center gap-1 sm:gap-2 relative shrink-0">
              <StreakPill count={streakCount} activeToday={studiedToday} onClick={() => { playSfx("tap"); setTab("profile"); }} />
              <span className="hidden sm:inline-flex">
                <GemsPill coins={game.coins} onClick={() => { playSfx("tap"); setTab("profile"); }} />
              </span>
              <HeartsPill hearts={hearts} onClick={() => { playSfx("tap"); setHeartsMenuOpen((o) => !o); setCourseMenuOpen(false); }} />

              <button type="button" onClick={() => { playSfx("tap"); setReminderModalOpen(true); }} aria-label="Study reminders" className="duo-btn relative lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0 text-[var(--text-muted)]">
                <Bell size={16} strokeWidth={1.5} />
                {reminders.enabled && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />}
              </button>
              <button type="button" onClick={() => { playSfx("tap"); toggleDark(); }} aria-label={dark ? "Light mode" : "Dark mode"} className="duo-btn lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0 text-[var(--text-muted)]">
                {dark ? <Sun key="mob-sun" size={16} strokeWidth={1.5} className="animate-micro-icon-in" /> : <Moon key="mob-moon" size={16} strokeWidth={1.5} className="animate-micro-icon-in" />}
              </button>
              <button type="button" onClick={() => { playSfx("tap"); setTab("manage"); }} aria-label="Settings" className="duo-btn lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0 text-[var(--text-muted)]">
                <Settings size={16} strokeWidth={1.5} />
              </button>
              {!authUser && (
                <button type="button" onClick={() => { playSfx("tap"); openAuthModal("login"); }} aria-label="Sign in" className="duo-btn lg:hidden h-8 sm:h-9 px-2.5 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] text-xs font-medium inline-flex items-center gap-1 shrink-0">
                  <LogIn size={14} strokeWidth={1.6} /> Sign in
                </button>
              )}
              {isAdminUser && (
                <button type="button" onClick={() => { playSfx("tap"); setTab("admin"); }} aria-label="Admin Dashboard" className="duo-btn lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] flex items-center justify-center shrink-0 text-[var(--accent-primary-ink)]">
                  <ShieldCheck size={16} strokeWidth={1.6} />
                </button>
              )}

              <AnimatePresence>
                {heartsMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1, transition: APPLE_SPRING_SNAPPY }}
                    exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
                    className="absolute right-0 top-12 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_8px_24px_rgba(25,24,22,0.08)] dark:shadow-none p-4 z-50 space-y-3 origin-top-right"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium flex items-center gap-2"><Heart size={16} strokeWidth={1.5} className="text-[var(--sem-negative)]" /> Hearts</span>
                      <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">{hearts.unlimited ? "Unlimited" : `${hearts.count}/5`}</span>
                    </div>
                    <button type="button" onClick={toggleUnlimitedHearts}
                      className={`w-full h-10 rounded-lg border px-3 text-xs font-medium flex items-center justify-between transition-colors ${hearts.unlimited ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]" : "border-[var(--border-soft)] text-[var(--text-main)]"}`}>
                      <span className="inline-flex items-center gap-2"><InfinityIcon size={16} strokeWidth={1.5} /> Unlimited (Exam mode)</span>
                      <span className="font-mono">{hearts.unlimited ? "On" : "Off"}</span>
                    </button>
                    {!hearts.unlimited && hearts.count < 5 && (
                      <div className="grid grid-cols-2 gap-2">
                        <DuoBtn variant="primary" size="sm" onClick={() => { refillHeartsFree(); setHeartsMenuOpen(false); }}>Free refill</DuoBtn>
                        <DuoBtn variant="gold" size="sm" disabled={game.coins < 50} onClick={() => { refillHeartsCoins(); setHeartsMenuOpen(false); }}>50 gems</DuoBtn>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Center + Right Studio Rail Layout (Real App Proportions) */}
        <div className="mx-auto max-w-[1360px] px-3.5 sm:px-4 lg:px-8 py-4 sm:py-6 flex gap-8 items-start">
          <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 max-w-[820px] outline-none">
              {/* ── TAB 1: LEARN ── */}
              {tab === "learn" && (
                <motion.div
                  key={`learn-${subject}`}
                  variants={VIEW_VARIANTS}
                  initial="initial"
                  animate="animate"
                >
                  <LearningPath
                    subject={subject}
                    sem3Course={sem3Course}
                    sem3Loading={sem3Loading}
                    dsaSection={dsaSectionVal}
                    onChangeDsaSection={handleChangeDsaSection}
                    completedLessons={data.completedLessons || {}}
                    openedChests={data.openedChests || {}}
                    onStartLesson={handleStartLesson}
                    onOpenGuidebook={handleOpenGuidebook}
                    playSfx={game.sound ? playSfx : null}
                    onClaimChest={(chestId, unit) => {
                      if (data.openedChests?.[chestId]) return;
                      const regularLessons = (unit?.lessons || []).filter((l) => l.kind !== "boss");
                      const regularDone = regularLessons.filter((l) => !!data.completedLessons?.[l.id]).length;
                      if (regularLessons.length === 0 || regularDone < regularLessons.length) {
                        playSfx("locked");
                        showFlash(`Finish all ${regularLessons.length} lessons in this unit to unlock +25 gems`);
                        return;
                      }
                      commit((d) => ({ ...d, openedChests: { ...(d.openedChests || {}), [chestId]: todayStr() } }));
                      gameEvent("lessonDone", { xp: 15, coins: 25, sfx: "chest" });
                      showFlash("Milestone claimed · +25 gems, +15 XP");
                    }}
                    onOpenTarget={handleOpenTarget}
                    onOpenCode100={handleOpenCode100}
                    onOpenCode100Problem={handleOpenCode100Problem}
                    onOpenLabs={handleOpenLabs}
                    onOpenCppLab={handleOpenCppLab}
                    onAskAI={handleAskAI}
                  />
                </motion.div>
              )}

              {/* ── TAB 2: PRACTICE & LABS ── */}
              {tab === "practice" && subject === "dsa" && (
                <motion.div
                  key="practice-dsa"
                  variants={VIEW_VARIANTS}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="space-y-5"
                >
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--text-main)]">Guided practice ladder:</span> 1. See it in Visual Labs -&gt; 2. Poke it in C++ Sandbox -&gt; 3. Master patterns in Code 100
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAskAI("I am in Practice & Labs for C++ DSA. Help me pick what to practice next based on where beginners usually start.")}
                      className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-primary-ink)] hover:underline shrink-0"
                    >
                      <MessageCircle size={13} /> Ask AI Mentor
                    </button>
                  </div>

                  <AppleSegmentedControl
                    layoutId="practice-subtabs-seg"
                    value={dsaPracticeTab}
                    onChange={(id) => { playSfx("tap"); setDsaPracticeTab(id); }}
                    items={[
                      { id: "labs", label: "Visual Labs", shortLabel: "Visuals", badge: VISUALIZER_COUNT },
                      { id: "cpplab", label: "C++ Sandbox", shortLabel: "Sandbox" },
                      { id: "code100", label: "Code 100", shortLabel: "LeetCode" },
                      { id: "quizzes", label: "Quizzes" },
                      { id: "flashcards", label: "Flashcards" },
                      { id: "glossary", label: "Glossary", badge: GLOSSARY.length },
                    ]}
                  />

                  <motion.div
                    key={dsaPracticeTab}
                    variants={VIEW_VARIANTS}
                    initial="initial"
                    animate="animate"
                  >
                      {dsaPracticeTab === "cpplab" && (
                        <Suspense fallback={LazyFallback}>
                          <CppLabWorkbench playSfx={game.sound ? playSfx : null} onAskAI={handleAskAI} />
                        </Suspense>
                      )}

                      {dsaPracticeTab === "code100" && (
                        <Suspense fallback={LazyFallback}>
                          <CodingPracticeArena
                            initialProblemId={initialCode100Id}
                            onClearInitial={() => setInitialCode100Id(null)}
                            codingSolved={data.codingSolved || {}}
                            codingBookmarked={data.codingBookmarked || {}}
                            onToggleSolved={(pid) => {
                              const already = !!data.codingSolved?.[pid];
                              commit((d) => {
                                const next = { ...(d.codingSolved || {}) };
                                if (already) delete next[pid]; else next[pid] = todayStr();
                                return { ...d, streak: already ? d.streak : bumpStreak(d.streak), codingSolved: next };
                              });
                              if (!already) { gameEvent("codeSolved", { xp: 30, coins: 5 }); showFlash("Marked solved · +30 XP"); }
                            }}
                            onToggleBookmark={handleToggleBookmark}
                            onAskAI={handleAskAI}
                          />
                        </Suspense>
                      )}

                      {dsaPracticeTab === "labs" && (
                        <Suspense fallback={LazyFallback}>
                          <VisualLabsGallery onOpenViz={(vid) => setSubview("viz:" + vid)} />
                        </Suspense>
                      )}

                      {dsaPracticeTab === "quizzes" && (
                        <div className="space-y-4">
                          <button
                            type="button"
                            onClick={() =>
                              setLessonView({
                                lesson: buildMixedCppBlitzLesson(),
                                unit: { id: "blitz", unitNum: 0, title: "Mixed C++17 interactive drill" },
                              })
                            }
                            className="w-full text-left studio-card border-[var(--accent-primary-border)] p-5 hover:border-[var(--accent-primary)] transition-colors flex items-center gap-4"
                          >
                            <span className="studio-keycap studio-keycap-accent w-10 h-10 shrink-0">
                              <Zap size={18} strokeWidth={1.5} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-[var(--text-main)] text-base">
                                Mixed C++17 drill (+40 XP)
                              </div>
                              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                                All 8 interactive quiz mechanics: glance, match pairs, spot the bug, fill-blank, and logic blocks
                              </div>
                            </div>
                            <ChevronRight size={16} strokeWidth={1.5} className="text-[var(--text-muted)] shrink-0" />
                          </button>
                          <div className="grid sm:grid-cols-2 gap-3">
                            <Tile label="DSA combined quiz" sub={`${DSA_QUIZ.length + DSA2_QUIZ.length} MCQs (1 & 2)`} icon={ListChecks} onClick={() => setSubview("dsaquiz")} />
                            <Tile label="DSA 2 advanced quiz" sub={`${DSA2_QUIZ.length} Module I–V MCQs`} icon={Binary} onClick={() => setSubview("dsa2quiz")} />
                            <Tile label="Timed sprint" sub="MCQs against the clock" icon={Clock} onClick={() => setSubview("timed")} />
                            <Tile label="AI quiz" sub="Generate from a topic" icon={Wand2} onClick={() => setSubview("aiquiz")} />
                          </div>
                        </div>
                      )}

                      {dsaPracticeTab === "flashcards" && (
                        <div className="grid sm:grid-cols-2 gap-3">
                          {subjectDecks.map((d) => (
                            <Tile key={d} label={d.replace(/^DSA (2 )?· /, "")} sub={`${deckToStudy[d] || 0} to study · ${deckCounts[d]}`} icon={Layers} onClick={() => setSubview("cards:" + d)} />
                          ))}
                        </div>
                      )}

                      {dsaPracticeTab === "glossary" && <Glossary />}
                  </motion.div>
                </motion.div>
              )}

              {tab === "practice" && subject === "german" && (
                <motion.div key="practice-german" variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit" className="space-y-6">
                  <h1 className="font-studio text-3xl font-medium">Practice · German A1</h1>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {PRACTICE_TILES.map((t) => <Tile key={t.id} label={t.label} sub={t.sub} icon={t.icon} onClick={() => setSubview(t.id)} />)}
                    <Tile label="Timed sprint" sub="Against the clock" icon={Clock} onClick={() => setSubview("timed")} />
                    <Tile label="AI quiz" sub="Custom topic" icon={Wand2} onClick={() => setSubview("aiquiz")} />
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-[var(--text-muted)]">Vocabulary modules</div>
                    <div className="grid sm:grid-cols-2 gap-3">{subjectDecks.map((d) => <Tile key={d} label={d} sub={`${deckCounts[d]} cards`} icon={Layers} onClick={() => setSubview("cards:" + d)} />)}</div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-[var(--text-muted)]">Mock tests (30 MCQs)</div>
                    <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">{[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setSubview("test:" + n)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-subtle)] transition-colors text-left">
                        <span className="studio-keycap w-8 h-8 text-xs font-medium">{String(n).padStart(2, "0")}</span>
                        <div className="flex-1"><div className="font-medium text-sm">Mock test {n}</div><div className="text-xs text-[var(--text-muted)]">30 MCQs · 6 sections</div></div>
                        <ChevronRight size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                      </button>
                    ))}</div>
                  </div>
                </motion.div>
              )}

              {tab === "practice" && subject === "react" && (
                <motion.div key="practice-react" variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit" className="space-y-6">
                  <h1 className="font-studio text-3xl font-medium">Practice · React</h1>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Tile label="React quiz" sub={`${REACT_QUIZ.length} MCQs`} icon={ListChecks} onClick={() => setSubview("reactquiz")} />
                    <Tile label="Timed sprint" sub="Against the clock" icon={Clock} onClick={() => setSubview("timed")} />
                    <Tile label="AI quiz" sub="Custom topic" icon={Wand2} onClick={() => setSubview("aiquiz")} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">{subjectDecks.map((d) => <Tile key={d} label={d.replace(/^React · /, "")} sub={`${deckCounts[d]} cards`} icon={Layers} onClick={() => setSubview("cards:" + d)} />)}</div>
                </motion.div>
              )}

              {tab === "practice" && subject === "aptitude" && (
                <motion.div key="practice-aptitude" variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit" className="space-y-6">
                  <h1 className="font-studio text-3xl font-medium">Practice · Aptitude</h1>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Tile label="Solve problems" sub={`${Object.keys(data.aptSolved || {}).length}/${APTITUDE_PROBLEMS.length} solved`} icon={Calculator} onClick={() => setSubview("aptsolve")} />
                    <Tile label="Formula sheet" sub="KaTeX reference" icon={BookText} onClick={() => setSubview("aptformulas")} />
                    <Tile label="Aptitude quiz" sub={`${APTITUDE_QUIZ.length} MCQs`} icon={ListChecks} onClick={() => setSubview("aptquiz")} />
                    <Tile label="Timed sprint" sub="Against the clock" icon={Clock} onClick={() => setSubview("timed")} />
                    <Tile label="Percentage lab" sub="Live +/-x% bar" icon={LineChart} onClick={() => setSubview("viz:percent")} />
                    <Tile label="Ratio split lab" sub="Divide totals" icon={Layers} onClick={() => setSubview("viz:ratio")} />
                    <Tile label="Pie and statistics" sub="360-degree angles" icon={Target} onClick={() => setSubview("viz:pie")} />
                    <Tile label="AI quiz" sub="Custom topic" icon={Wand2} onClick={() => setSubview("aiquiz")} />
                  </div>
                </motion.div>
              )}

              {tab === "practice" && sem3Loading && LazyFallback}

              {tab === "practice" && sem3Course && (
                <motion.div key={`practice-sem3-${subject}`} variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit" className="space-y-6">
                  <div>
                    <div className="text-xs font-mono text-[var(--text-muted)]">{sem3Course.credits}</div>
                    <h1 className="font-studio text-3xl font-medium mt-1">Practice · {sem3Course.title}</h1>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      sem3Mod?.buildSem3MixedBlitz &&
                      setLessonView({
                        lesson: sem3Mod.buildSem3MixedBlitz(subject),
                        unit: { id: `${subject}-blitz`, unitNum: 0, title: `${sem3Course.badge} mixed drill` },
                      })
                    }
                    className="w-full text-left studio-card border-[var(--accent-primary-border)] p-5 hover:border-[var(--accent-primary)] transition-colors flex items-center gap-4"
                  >
                    <span className="studio-keycap studio-keycap-accent w-10 h-10 shrink-0">
                      <Zap size={18} strokeWidth={1.5} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-[var(--text-main)] text-base">
                        {sem3Course.badge} mixed drill (+40 XP)
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                        True/false, match pairs, predict, fill-blank, and ordering across all 5 units
                      </div>
                    </div>
                    <ChevronRight size={16} strokeWidth={1.5} className="text-[var(--text-muted)] shrink-0" />
                  </button>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <Tile
                      label={`${sem3Course.badge} interactive lab`}
                      sub="Step animations and trace notes"
                      icon={LineChart}
                      onClick={() => setSubview("viz:" + sem3LabId)}
                    />
                    <Tile
                      label="Syllabus MCQ quiz"
                      sub={`${((subject === "ai" ? sem3Mod?.AI_QUIZ : subject === "sepm" ? sem3Mod?.SEPM_QUIZ : subject === "placepredict" ? sem3Mod?.PLACEPREDICT_QUIZ : subject === "lru" ? sem3Mod?.LRU_QUIZ : sem3Mod?.ML_QUIZ) || []).length} questions`}
                      icon={ListChecks}
                      onClick={() => setSubview(subject + "mcq")}
                    />
                    <Tile label="Timed sprint" sub="Exam countdown mode" icon={Clock} onClick={() => setSubview("timed")} />
                    <Tile label="AI quiz maker" sub="Custom syllabus topic" icon={Wand2} onClick={() => setSubview("aiquiz")} />
                    <Tile label={`All ${VISUALIZER_COUNT} visual labs`} sub="DSA, AI, SEPM, ML & projects" icon={Layers} onClick={() => setSubview("alllabs")} />
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-mono text-[var(--text-muted)]">SM-2 flashcard decks</div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {subjectDecks.map((d) => (
                        <Tile
                          key={d}
                          label={d.replace(/^(AI|SEPM|ML|PP|LRU) · /, "")}
                          sub={`${deckToStudy[d] || 0} due · ${deckCounts[d]} cards`}
                          icon={Layers}
                          onClick={() => setSubview("cards:" + d)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-mono text-[var(--text-muted)]">Course practicals and unit guidebooks</div>
                    <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">
                      {sem3Course.units.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setGuidebookUnit(u)}
                          className="w-full text-left px-4 py-3 hover:bg-[var(--bg-subtle)] transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[var(--text-main)]">{u.title}</div>
                            <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                              {u.guidebook?.labProblems?.[0] || u.subtitle}
                            </div>
                          </div>
                          <span className="shrink-0 text-xs font-medium text-[var(--accent-primary-ink)]">Guidebook</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ── TAB 3: REVIEW ── */}
              {tab === "review" && (
                <motion.div key="tab-review" variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit" className="space-y-6">
                  <div>
                    <div className="text-xs font-mono text-[var(--text-muted)]">Memory refresher · {subjMeta.label}</div>
                    <h1 className="font-studio text-3xl font-medium mt-1">Quick recall cards</h1>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">We bring tricky ideas back right before your brain drops them</p>
                  </div>
                  <XpStrip game={game} onProfile={() => setTab("profile")} />

                  <div className="relative">
                    <label htmlFor="review-search" className="sr-only">Search cards, glossary, or coding problems</label>
                    <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input id="review-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search cards, terms, or problems" className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] pl-9 pr-9 text-sm" />
                    {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"><X size={16} strokeWidth={1.5} /></button>}
                  </div>

                  {search.trim() ? (() => {
                    const res = searchEverything(data.cards, search, searchProblems);
                    return (
                      <div className="space-y-4">
                        {res.problems.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-mono text-[var(--accent-primary-ink)]">Code 100 matches</div>
                            <div className="space-y-2">{res.problems.map(({ p }) => (
                              <button type="button" key={p.id} onClick={() => { setSubject("dsa"); setTab("practice"); setDsaPracticeTab("code100"); setSearch(""); }} className="w-full text-left rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 hover:border-[var(--border-strong)] transition-colors">
                                <div className="text-xs font-mono text-[var(--accent-primary-ink)]">{p.platform === "hackerrank" ? "HR" : "LC"} #{p.num} · {p.title}</div>
                                <div className="text-xs text-[var(--text-muted)] mt-0.5">{p.topic} · {p.pattern}</div>
                              </button>
                            ))}</div>
                          </div>
                        )}
                        {res.glossary.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-mono text-[var(--text-muted)]">Glossary</div>
                            <div className="space-y-2">{res.glossary.map(({ t, d }) => <div key={t} className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3"><div className="text-sm font-medium">{t}</div><div className="text-xs text-[var(--text-secondary)] mt-0.5">{d}</div></div>)}</div>
                          </div>
                        )}
                        <div className="space-y-2">
                          <div className="text-xs font-mono text-[var(--text-muted)]">Cards ({res.cards.length})</div>
                          <div className="space-y-2">{res.cards.map(({ c }) => <button type="button" key={c.id} onClick={() => { commit((d) => ({ ...d, subject: c.subject || "german" })); setSearch(""); setSubview("cards:" + c.deck); }} className="w-full text-left rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 hover:border-[var(--border-strong)] transition-colors"><div className="text-xs font-mono text-[var(--text-muted)]">{c.deck}</div><div className="text-sm font-medium mt-0.5">{c.front}</div><div className="text-xs text-[var(--text-secondary)] line-clamp-1">{c.back}</div></button>)}</div>
                        </div>
                      </div>
                    );
                  })() : (
                    <div className="studio-card p-6 space-y-6">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                          <div className="text-xs text-[var(--text-muted)]">Due now</div>
                          <div className="text-3xl font-mono font-medium text-[var(--accent-primary-ink)] tabular-nums mt-1">{reviewDue}</div>
                        </div>
                        <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                          <div className="text-xs text-[var(--text-muted)]">New today</div>
                          <div className="text-3xl font-mono font-medium text-[var(--text-main)] tabular-nums mt-1">{newAvail}</div>
                        </div>
                        <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                          <div className="text-xs text-[var(--text-muted)]">Total cards</div>
                          <div className="text-3xl font-mono font-medium text-[var(--text-secondary)] tabular-nums mt-1">{cards.length}</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {savedSession && <DuoBtn variant="ghost" full onClick={() => setSession({ cram: savedSession.cram, deck: savedSession.deck, resume: true })}><RotateCcw size={16} strokeWidth={1.5} /> Resume · {savedSession.queue.length} left</DuoBtn>}
                        {dueTotal > 0
                          ? <DuoBtn variant="primary" size="lg" full onClick={() => { commit((d) => ({ ...d, session: null })); setSession({ cram: false }); }}><Brain size={16} strokeWidth={1.5} /> Study {dueTotal} card{dueTotal !== 1 ? "s" : ""}</DuoBtn>
                          : <div className="text-center text-sm text-[var(--text-secondary)] py-2">All caught up{upcoming ? ` · Next review ${relTime(upcoming.due)}` : ""}</div>}
                        {cards.length > 0 && <DuoBtn variant="ghost" full onClick={() => { commit((d) => ({ ...d, session: null })); setSession({ cram: true }); }}><Layers size={16} strokeWidth={1.5} /> Cram all {cards.length} cards</DuoBtn>}
                      </div>
                      {!persistent && <div className="text-xs text-[var(--sem-warn)]">Session only: localStorage unavailable</div>}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── TAB 4: AI MENTOR ── */}
              {tab === "tutor" && (
                <motion.div key="tab-tutor" variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit" className="space-y-4">
                  <div>
                    <div className="text-xs font-mono text-[var(--text-muted)]">{subjMeta.label} · NVIDIA NIM</div>
                    <h1 className="font-studio text-3xl font-medium mt-1">AI Mentor</h1>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">Guided plain-English explanations, LeetCode hints without spoilers, and step-by-step code help</p>
                  </div>
                  <Tutor
                    subjectLabel={subjMeta.label}
                    actions={agentActions}
                    authUser={authUser}
                    aiAccess={aiAccess}
                    onOpenAuth={openAuthModal}
                    onOpenAdmin={isAdminUser ? () => setTab("admin") : null}
                  />
                </motion.div>
              )}

              {/* ── TAB 5: PROFILE ── */}
              {tab === "profile" && (() => {
                const days = Array.from({ length: 168 }, (_, k) => new Date(Date.now() - (167 - k) * 86400000).toISOString().slice(0, 10));
                const maxH = Math.max(1, ...days.map((d) => game.history[d] || 0));
                const heatStyle = (n) =>
                  n === 0
                    ? undefined
                    : {
                        backgroundColor: "var(--accent-primary)",
                        opacity: n >= maxH * 0.66 ? 1 : n >= maxH * 0.33 ? 0.62 : 0.3,
                      };
                const unlocked = ACHIEVEMENTS.filter((a) => game.achievements[a.id]).length;
                return (
                  <motion.div key="tab-profile" variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit" className="space-y-6">
                    <div className="flex items-center gap-4">
                      <StudioAvatarToken value={game.cosmetics.equipped.avatar || DEFAULT_AVATAR} size={56} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="font-studio text-2xl font-medium truncate">{authUser?.name || data.profile?.name || "Student"}</h1>
                          {authUser && (
                            <span className="rounded-full border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-2 py-0.5 text-[10px] font-mono text-[var(--sem-positive)]">
                              {authUser.role === "admin" ? "Admin" : "Verified"}
                            </span>
                          )}
                        </div>
                        {game.cosmetics.equipped.title && <div className="text-xs font-mono text-[var(--accent-primary-ink)]">{game.cosmetics.equipped.title}</div>}
                        {authUser?.email && <div className="text-xs text-[var(--text-muted)] truncate">{authUser.email}</div>}
                      </div>
                    </div>

                    <XpStrip game={game} onProfile={() => {}} />

                    {/* Compact Stats Strip */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="studio-card p-4">
                        <div className="text-xs text-[var(--text-muted)]">Streak</div>
                        <div className="text-2xl font-mono font-medium text-[var(--accent-primary-ink)] tabular-nums mt-1">{streakCount}d</div>
                        <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums mt-0.5">Best {game.longestStreak}d</div>
                      </div>
                      <div className="studio-card p-4">
                        <div className="text-xs text-[var(--text-muted)]">Code 100</div>
                        <div className="text-2xl font-mono font-medium text-[var(--text-main)] tabular-nums mt-1">{codingDoneCount}/100</div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">Solved</div>
                      </div>
                      <div className="studio-card p-4">
                        <div className="text-xs text-[var(--text-muted)]">Trophies</div>
                        <div className="text-2xl font-mono font-medium text-[var(--text-main)] tabular-nums mt-1">{unlocked}/{ACHIEVEMENTS.length}</div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">Unlocked</div>
                      </div>
                    </div>

                    {/* Wide 24-Week Studio Activity Matrix */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-mono text-[var(--text-muted)]">Activity · past 24 weeks</div>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-muted)]">
                          <span>Less</span>
                          <span className="w-3 h-3 rounded-sm bg-[var(--bg-subtle)]" />
                          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: "var(--accent-primary)", opacity: 0.3 }} />
                          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: "var(--accent-primary)", opacity: 0.62 }} />
                          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: "var(--accent-primary)", opacity: 1 }} />
                          <span>More</span>
                        </div>
                      </div>
                      <div className="studio-card p-4 overflow-x-auto no-scrollbar">
                        <div className="grid grid-rows-7 grid-flow-col gap-1.5 w-max">
                          {days.map((d) => (
                            <div
                              key={d}
                              title={`${d}: ${game.history[d] || 0}`}
                              className="w-4 h-4 rounded-sm bg-[var(--bg-subtle)]"
                              style={heatStyle(game.history[d] || 0)}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-mono text-[var(--text-muted)]">Leaderboard</div>
                      {authUser?.email ? <Leaderboard meKey={emailKey(authUser.email)} /> : <JoinLeaderboard onOpenAuth={openAuthModal} />}
                    </div>

                    {isAdminUser && (
                      <div className="space-y-2">
                        <div className="text-xs font-mono text-[var(--sem-negative)]">Admin</div>
                        <AdminPanel onOpenAdmin={() => setTab("admin")} />
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-mono text-[var(--text-muted)]">Trophies</div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {ACHIEVEMENTS.map((a) => {
                          const got = game.achievements[a.id];
                          const AchIcon = a.Icon || Trophy;
                          return (
                            <div key={a.id} className={`rounded-xl border p-3 flex items-center gap-3 ${got ? "bg-[var(--bg-surface)] border-[var(--border-soft)]" : "bg-[var(--bg-subtle)] border-[var(--border-soft)] opacity-60"}`}>
                              <span className={`studio-keycap w-9 h-9 shrink-0 ${got ? "studio-keycap-accent" : ""}`}>
                                {got ? <AchIcon size={16} strokeWidth={1.5} /> : <Lock size={16} strokeWidth={1.5} />}
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-[var(--text-main)] truncate">{a.name}</div>
                                <div className="text-xs text-[var(--text-muted)] truncate">{a.desc}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-mono text-[var(--text-muted)]">Studio tokens and titles</div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {SHOP_ITEMS.map((it) => {
                          const owned = (game.cosmetics.owned || []).includes(it.id);
                          const eq = game.cosmetics.equipped[it.type] === it.value;
                          return (
                            <div key={it.id} className="studio-card p-3 flex items-center gap-3">
                              {it.type === "avatar" ? (
                                <StudioAvatarToken value={it.value} size={40} />
                              ) : (
                                <span className="studio-keycap w-10 h-10 shrink-0">
                                  <Tag size={16} strokeWidth={1.5} />
                                </span>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-[var(--text-main)] truncate">{it.name}</div>
                                {owned ? (
                                  <button type="button" onClick={() => equipItem(it)} className="text-xs font-medium text-[var(--accent-primary-ink)] hover:underline mt-0.5">
                                    {eq ? "Equipped" : "Equip"}
                                  </button>
                                ) : (
                                  <button type="button" onClick={() => buyItem(it)} disabled={game.coins < it.cost} className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[var(--text-main)] disabled:text-[var(--text-muted)] mt-0.5 tabular-nums">
                                    <Gem size={14} strokeWidth={1.5} /> {it.cost}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <AccountSecurityCard
                      authUser={authUser}
                      aiAccess={aiAccess}
                      onOpenAuth={openAuthModal}
                      onSignOut={signOut}
                      onFlash={showFlash}
                    />
                  </motion.div>
                );
              })()}

              {/* ── TAB 6: MANAGE ── */}
              {tab === "manage" && (
                <motion.div key="tab-manage" variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit" className="space-y-6">
                  <div>
                    <div className="text-xs font-mono text-[var(--text-muted)]">{subjMeta.label}</div>
                    <h1 className="font-studio text-3xl font-medium mt-1">Manage</h1>
                  </div>
                  <div className="studio-card p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-[var(--text-main)]">Sound, reminders, and app install</div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">Audio feedback, daily alerts, and standalone installation</div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Btn onClick={() => setReminderModalOpen(true)}>
                        <Bell size={16} strokeWidth={1.5} />
                        {reminders.enabled ? `Reminders on (${reminders.time})` : "Daily reminders"}
                      </Btn>
                      <Btn onClick={() => commit((d) => ({ ...d, game: { ...(d.game || defaultGame()), sound: !(d.game?.sound ?? true) } }))}>
                        {game.sound ? <Volume2 size={16} strokeWidth={1.5} /> : <VolumeX size={16} strokeWidth={1.5} />}
                        {game.sound ? "Sound on" : "Sound off"}
                      </Btn>
                      {!isStandaloneMode() && (
                        <DuoBtn variant="primary" size="md" onClick={() => setInstallModalOpen(true)}>
                          <Download size={16} strokeWidth={1.5} /> Install app
                        </DuoBtn>
                      )}
                    </div>
                  </div>
                  <AddCards onAdd={addCards} decks={subjectDecks} subjectLabel={subjMeta.label} />
                  <Browse cards={cards} settings={settings} onDelete={(id) => commit((d) => ({ ...d, cards: d.cards.filter((c) => c.id !== id) }))} onEdit={(id, fields) => commit((d) => ({ ...d, cards: d.cards.map((c) => c.id === id ? { ...c, ...fields } : c) }))} onSettings={(v) => commit((d) => ({ ...d, settings: { ...d.settings, newPerDay: v } }))} onReset={() => commit((d) => ({ ...d, cards: d.cards.map((c) => (c.subject || "german") === subject ? { ...c, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, state: "new" } : c), daily: { day: todayStr(), newDone: 0 } }))} onResetAll={async () => { await clearData(); commit(() => ({ ...freshData(), subject })); }} subjectLabel={subjMeta.label} />
                  <div className="studio-card p-5 space-y-3">
                    <div className="font-medium text-sm flex items-center gap-2"><Database size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" /> Backup and restore</div>
                    <div className="flex gap-2">
                      <Btn onClick={exportData}><Download size={16} strokeWidth={1.5} /> Export</Btn>
                      <label className="duo-btn inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] h-10 px-4 text-sm font-medium cursor-pointer transition-colors"><Upload size={16} strokeWidth={1.5} /> Restore<input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { importData(e.target.files?.[0]); e.target.value = ""; }} /></label>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ── TAB 7: ADMIN DASHBOARD ── */}
              {tab === "admin" && (
                <motion.div key="tab-admin" variants={VIEW_VARIANTS} initial="initial" animate="animate" exit="exit">
                  {isAdminUser ? (
                    <Suspense fallback={LazyFallback}>
                      <AdminDashboard adminEmail={ADMIN_EMAIL} authUser={authUser} onAccessChanged={refreshAiAccess} />
                    </Suspense>
                  ) : (
                    <div className="studio-card p-6 space-y-3">
                      <div className="text-sm text-[var(--text-secondary)]">
                        Sign in with an administrator account to access Admin Dashboard controls.
                      </div>
                      <Btn kind="primary" onClick={() => openAuthModal("login")}>
                        <LogIn size={15} strokeWidth={1.6} /> Sign in
                      </Btn>
                    </div>
                  )}
                </motion.div>
              )}

            {tab === "practice" && (data.savedQuizzes || []).some((qz) => qz.subject === subject) && (
              <div className="mt-6 space-y-2">
                <div className="text-xs font-mono text-[var(--text-muted)]">Saved quizzes</div>
                {(data.savedQuizzes || []).filter((qz) => qz.subject === subject).map((qz) => (
                  <div key={qz.id} className="flex items-center gap-3 studio-card p-4">
                    <div className="flex-1 min-w-0"><div className="font-medium text-sm truncate">{qz.name}</div><div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">{qz.questions.length} questions</div></div>
                    <DuoBtn variant="primary" size="sm" onClick={() => agentActions.playQuiz(qz.questions)}><Play size={14} strokeWidth={1.5} /> Play</DuoBtn>
                    <button type="button" aria-label="Delete saved quiz" onClick={() => commit((d) => ({ ...d, savedQuizzes: d.savedQuizzes.filter((x) => x.id !== qz.id) }))} className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--sem-negative)]"><Trash2 size={16} strokeWidth={1.5} /></button>
                  </div>
                ))}
              </div>
            )}
          </main>

          {/* ── DESKTOP RIGHT STUDIO INSPECTOR RAIL (320px — Calm single focus by default) ── */}
          <aside aria-label="Study progress" className="hidden xl:flex w-80 shrink-0 flex-col gap-3 sticky top-20">
            <div data-rail-card="dailyGoal" className="studio-card p-5">
              {railCardMeta.dailyGoal}
            </div>

            <button
              type="button"
              aria-expanded={showRailDetails}
              onClick={() => { playSfx("tap"); setShowRailDetails((o) => !o); }}
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] px-4 py-3 flex items-center justify-between text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <span>Progress &amp; daily checklist</span>
                <span className="studio-keycap h-5 px-1.5 text-[10px] tabular-nums">
                  {quests.filter((q) => q.cur >= q.target).length}/{quests.length}
                </span>
              </span>
              <ChevronDown
                size={15}
                strokeWidth={1.5}
                className={`text-[var(--text-muted)] transition-transform ${showRailDetails ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence>
              {showRailDetails && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                  className="space-y-3"
                >
                  <div data-rail-card="quests" className="studio-card p-5">
                    {railCardMeta.quests}
                  </div>
                  <div data-rail-card="mastery" className="studio-card p-5">
                    {railCardMeta.mastery}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </aside>
        </div>
      </div>

      {/* ── MOBILE BOTTOM NAVIGATION BAR (Safe-Area Aware + Shared Sliding Pill) ── */}
      <nav
        aria-label="Mobile navigation"
        style={{ paddingBottom: "max(0.35rem, env(safe-area-inset-bottom, 0px))" }}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 apple-glass-dock"
      >
        {dockMenuNode}
        <div
          ref={mobileTabsRowRef}
          onPointerDown={(e) => {
            dockScrubRef.current = { active: true, moved: false, startX: e.clientX };
          }}
          onPointerMove={(e) => {
            if (!dockScrubRef.current.active || dockMenuOpen) return;
            if (Math.abs(e.clientX - dockScrubRef.current.startX) > 10) {
              dockScrubRef.current.moved = true;
              handleDockPointer(e);
            }
          }}
          onPointerUp={() => {
            dockScrubRef.current.active = false;
          }}
          onPointerCancel={() => {
            dockScrubRef.current.active = false;
          }}
          className="mx-auto max-w-xl flex px-2 pt-1.5 pb-1 gap-1 touch-pan-x"
        >
          {navItems.slice(0, 5).map(({ id, icon: Icon, label, badge }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                {...(hasDockMenu(id) ? bindDockMenu(() => dockMenu(id)) : {})}
                onClick={() => { playSfx("tap"); setSubview(null); setSession(null); setTab(id); }}
                className={`no-callout flex-1 min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl relative transition-colors active:scale-[0.96] ${
                  active ? "text-[var(--accent-primary-ink)]" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-dock-pill"
                    transition={APPLE_SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-[var(--accent-primary-soft)]"
                    aria-hidden="true"
                  />
                )}
                <div className={`relative z-10 transition-transform duration-200 ${active ? "scale-105" : ""}`}>
                  <Icon size={18} strokeWidth={active ? 1.8 : 1.5} />
                  {badge && (
                    <span className="absolute -top-1.5 -right-3 min-w-[17px] h-[17px] rounded-full bg-[var(--accent-primary)] text-white text-[9.5px] font-mono font-medium flex items-center justify-center px-1 tabular-nums ring-2 ring-[var(--bg-surface)]">
                      {badge > 99 ? "99+" : badge}
                    </span>
                  )}
                </div>
                <span className="relative z-10 text-[10.5px] font-medium leading-none mt-0.5">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
      {authOverlay}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppInner />
    </MotionConfig>
  );
}
