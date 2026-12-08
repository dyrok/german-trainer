import React, { useState, useMemo, useDeferredValue, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import {
  Search, Check, Star, ExternalLink, Lightbulb, Layers, Code2,
  Copy, ArrowLeft, ChevronLeft, ChevronRight, Shuffle, MessageCircle,
} from "lucide-react";
import { CODING_PROBLEMS, PROBLEM_CATEGORIES } from "../../data/codingProblems.js";
import { getCode100Harness } from "../../data/code100Harnesses.js";
import { judgeCppProblem, loadCodeDraft, saveCodeDraft, clearCodeDraft } from "../../utils/cppLabApi.js";
import { AnimatedPseudocode } from "./AnimatedPseudocode.jsx";
import { JudgeServerBanner } from "./JudgeServerBanner.jsx";
import { CppJudgePanel } from "./CppJudgePanel.jsx";
import { DuoBtn, DuoProgressBar } from "../duolingo/Mascot.jsx";
import { CppBlock, detectCppStlTags, InlineCodeText } from "../duolingo/CppCode.jsx";
import { AppleSegmentedControl, useLongPressMenu } from "../duolingo/ApplePrimitives.jsx";
import { VIEW_VARIANTS, APPLE_SPRING_SNAPPY } from "../../utils/appleMotion.js";

// Precompute STL tags once instead of re-running regexes 100x on every render
const PROBLEM_STL_TAGS = new Map(
  CODING_PROBLEMS.map((p) => [p.id, detectCppStlTags(p.hint3.cpp)])
);

const SWIPE_TRIGGER_PX = 72;
const platformName = (p) => (p.platform === "hackerrank" ? "HackerRank" : "LeetCode");
const makeNeutralStub = (prob) =>
  `// ${prob?.title || "C++17 Solution"}\n// Step 1: Review the problem summary & sample examples\n// Step 2: Reveal Hint 1 if you need a directional nudge\n`;

/**
 * One Code 100 row. Swipe right past 72px toggles solved, swipe left toggles the bookmark
 * (Mail-style: the coloured action is revealed under the row). Long-press / right-click opens the menu.
 */
const ProblemRow = React.memo(function ProblemRow({ p, solved, star, onOpen, onToggleSolved, onToggleBookmark, menuProps }) {
  const x = useMotionValue(0);
  const downXRef = useRef(null);
  const solveOpacity = useTransform(x, [12, SWIPE_TRIGGER_PX], [0, 1]);
  const solveScale = useTransform(x, [12, SWIPE_TRIGGER_PX], [0.6, 1]);
  const starOpacity = useTransform(x, [-SWIPE_TRIGGER_PX, -12], [1, 0]);
  const starScale = useTransform(x, [-SWIPE_TRIGGER_PX, -12], [1, 0.6]);

  return (
    <div className="cv-row swipe-row">
      <div aria-hidden="true" className="absolute inset-0 flex">
        <div className="w-1/2 flex items-center pl-5 bg-[var(--sem-positive-soft)]">
          <motion.span style={{ opacity: solveOpacity, scale: solveScale }} className="inline-flex items-center gap-2 text-xs font-medium text-[var(--sem-positive)]">
            <Check size={18} strokeWidth={2} /> {solved ? "Unsolve" : "Solved"}
          </motion.span>
        </div>
        <div className="w-1/2 flex items-center justify-end pr-5 bg-[var(--sem-warn-soft)]">
          <motion.span style={{ opacity: starOpacity, scale: starScale }} className="inline-flex items-center gap-2 text-xs font-medium text-[var(--sem-warn)]">
            {star ? "Unstar" : "Bookmark"} <Star size={18} strokeWidth={1.8} />
          </motion.span>
        </div>
      </div>

      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -140, right: 140 }}
        dragElastic={0.12}
        dragSnapToOrigin
        style={{ x }}
        onDragEnd={() => {
          const dx = x.get();
          if (dx > SWIPE_TRIGGER_PX) onToggleSolved(p.id);
          else if (dx < -SWIPE_TRIGGER_PX) onToggleBookmark(p.id);
        }}
        {...menuProps}
        onPointerDownCapture={(e) => {
          downXRef.current = e.clientX;
        }}
        onClickCapture={(e) => {
          // Any horizontal travel past tap tolerance was a swipe, not a tap (keyboard clicks have detail 0).
          if (e.detail > 0 && downXRef.current != null && Math.abs(e.clientX - downXRef.current) > 10) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          menuProps?.onClickCapture?.(e);
        }}
        className="no-callout relative px-4 py-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] transition-colors flex items-center gap-3"
      >
        <button
          type="button"
          onClick={() => onOpen(p.id)}
          className="flex-1 min-w-0 flex items-center gap-3 text-left"
        >
          <span
            className={`studio-keycap shrink-0 w-12 h-8 text-xs font-medium ${
              solved
                ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                : ""
            }`}
          >
            {p.platform === "hackerrank" ? `HR${String(p.num).padStart(2, "0")}` : `LC${String(p.num).padStart(2, "0")}`}
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-[var(--text-main)] truncate">{p.title}</div>
            <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">
              {p.topic} · <span className="text-[var(--text-secondary)]">{p.pattern}</span>
            </div>
          </div>
          <span className="hidden md:inline-block rounded-md border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {PROBLEM_STL_TAGS.get(p.id)?.[0]}
          </span>
          <span
            className={`hidden sm:inline-block w-16 text-right text-xs font-mono ${
              p.difficulty === "Medium" ? "text-[var(--sem-warn)]" : "text-[var(--text-muted)]"
            }`}
          >
            {p.difficulty}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleBookmark(p.id)}
          aria-label="Toggle bookmark"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--sem-warn)] transition-colors shrink-0"
        >
          <Star size={16} strokeWidth={1.5} className={star ? "fill-[var(--sem-warn)] text-[var(--sem-warn)]" : ""} />
        </button>
        <button
          type="button"
          onClick={() => onToggleSolved(p.id)}
          aria-label="Toggle solved"
          className={`shrink-0 w-7 h-7 rounded-md border flex items-center justify-center transition-colors ${
            solved
              ? "bg-[var(--sem-positive)] border-[var(--sem-positive)] text-white"
              : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-transparent hover:border-[var(--accent-primary)]"
          }`}
        >
          <Check size={14} strokeWidth={2} />
        </button>
      </motion.div>
    </div>
  );
});

export const CodingPracticeArena = React.memo(function CodingPracticeArena({
  initialProblemId = null,
  onClearInitial,
  codingSolved = {},
  codingBookmarked = {},
  onToggleSolved,
  onToggleBookmark,
  onAskAI,
}) {
const askAIPrompt = (p) =>
  `Coding Problem (${p.platform} #${p.num}): "${p.title}" (${p.topic}). Pattern: ${p.pattern}. Explanation: ${p.hint3.explanation}`;

  const [platform, setPlatform] = useState("all");
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [statusFilter, setStatusFilter] = useState("all");
  const [guidedOrder, setGuidedOrder] = useState(true);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [activeId, setActiveId] = useState(null);

  const [hintLevel, setHintLevel] = useState(0);
  const [lang, setLang] = useState("cpp");
  const [copied, setCopied] = useState(false);
  const [renderLimit, setRenderLimit] = useState(25);
  const [editorCode, setEditorCode] = useState("");
  const [judgeRes, setJudgeRes] = useState(null);
  const [judging, setJudging] = useState(false);
  const [solverPane, setSolverPane] = useState("problem");
  const { bindMenu, menuNode } = useLongPressMenu();

  const { solvedCount } = useMemo(() => {
    let total = 0;
    for (const p of CODING_PROBLEMS) {
      if (codingSolved[p.id]) total++;
    }
    return { solvedCount: total };
  }, [codingSolved]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const list = CODING_PROBLEMS.filter((p) => {
      if (platform !== "all" && p.platform !== platform) return false;
      if (category !== "All" && p.category !== category) return false;
      if (difficulty !== "All" && p.difficulty !== difficulty) return false;
      if (statusFilter === "solved" && !codingSolved[p.id]) return false;
      if (statusFilter === "unsolved" && codingSolved[p.id]) return false;
      if (statusFilter === "bookmarked" && !codingBookmarked[p.id]) return false;
      if (q && !(p.title + " " + p.topic + " " + p.pattern + " #" + p.num).toLowerCase().includes(q)) return false;
      return true;
    });
    if (guidedOrder) {
      return [...list].sort((a, b) => {
        const diffRank = (d) => (d === "Easy" ? 0 : d === "Medium" ? 1 : 2);
        return diffRank(a.difficulty) - diffRank(b.difficulty);
      });
    }
    return list;
  }, [platform, category, difficulty, statusFilter, deferredQuery, codingSolved, codingBookmarked, guidedOrder]);

  useEffect(() => {
    if (!initialProblemId) return;
    const prob = CODING_PROBLEMS.find((x) => x.id === initialProblemId);
    if (prob) {
      const hSpec = getCode100Harness(prob.id);
      const fallback = hSpec?.starterCode || makeNeutralStub(prob);
      setActiveId(prob.id);
      setHintLevel(0);
      setCopied(false);
      setJudgeRes(null);
      setSolverPane("problem");
      setEditorCode(loadCodeDraft(`c100_${prob.id}`, fallback));
      onClearInitial && onClearInitial();
    }
  }, [initialProblemId, onClearInitial]);

  // Progressively hydrate rows past the first 25 across idle animation frames so opening Code 100 never drops a frame
  useEffect(() => {
    if (activeId) return;
    if (renderLimit >= filtered.length) return;
    let raf = requestAnimationFrame(() => {
      setRenderLimit((n) => Math.min(filtered.length, n + 25));
    });
    return () => cancelAnimationFrame(raf);
  }, [renderLimit, filtered.length, activeId]);

  const visibleRows = filtered.length > renderLimit ? filtered.slice(0, renderLimit) : filtered;

  const openProblem = (id) => {
    const prob = CODING_PROBLEMS.find((x) => x.id === id);
    const hSpec = getCode100Harness(id);
    const fallback = hSpec?.starterCode || makeNeutralStub(prob);
    setActiveId(id);
    setHintLevel(0);
    setCopied(false);
    setJudgeRes(null);
    setSolverPane("problem");
    setEditorCode(loadCodeDraft(`c100_${id}`, fallback));
  };

  const handleEditorChange = useCallback(
    (next) => {
      setEditorCode(next);
      if (activeId) saveCodeDraft(`c100_${activeId}`, next);
    },
    [activeId]
  );

  const handleResetStarter = useCallback(() => {
    if (!activeId) return;
    const hSpec = getCode100Harness(activeId);
    const prob = CODING_PROBLEMS.find((x) => x.id === activeId);
    const fallback = hSpec?.starterCode || makeNeutralStub(prob);
    clearCodeDraft(`c100_${activeId}`);
    setEditorCode(fallback);
    setJudgeRes(null);
  }, [activeId]);

  const pickRandomUnsolved = () => {
    const pool = CODING_PROBLEMS.filter((p) => !codingSolved[p.id]);
    const list = pool.length ? pool : CODING_PROBLEMS;
    const item = list[Math.floor(Math.random() * list.length)];
    if (item) openProblem(item.id);
  };

  // ── Problem Solver Workspace ──
  if (activeId) {
    const idx = filtered.findIndex((p) => p.id === activeId);
    const p = CODING_PROBLEMS.find((x) => x.id === activeId);
    if (!p) {
      setActiveId(null);
      return null;
    }
    const isSolved = !!codingSolved[p.id];
    const isStar = !!codingBookmarked[p.id];
    const prevP = idx > 0 ? filtered[idx - 1] : null;
    const nextP = idx >= 0 && idx < filtered.length - 1 ? filtered[idx + 1] : null;
    const codeText = lang === "cpp" ? p.hint3.cpp : p.hint3.python;
    const hSpec = getCode100Harness(p.id);

    const runCode100Judge = async (mode) => {
      if (!hSpec) return null;
      setJudging(true);
      const res = await judgeCppProblem({
        problemId: p.id,
        code: editorCode,
        mode,
        harness: hSpec.harness,
        tests: hSpec.tests,
      });
      setJudgeRes(res);
      setJudging(false);
      if (mode === "submit" && res.verdict === "Accepted" && !isSolved) {
        onToggleSolved && onToggleSolved(p.id);
      }
      return res;
    };

    const copyCode = async () => {
      try {
        await navigator.clipboard.writeText(codeText);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {}
    };

    const sampleCases = (hSpec?.tests || []).filter((t) => !t.hidden).slice(0, 3);

    return (
      <motion.div
        key={activeId}
        variants={VIEW_VARIANTS}
        initial="initial"
        animate="animate"
        className="space-y-4 pb-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={1.5} /> Back to Code 100
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!prevP}
              onClick={() => prevP && openProblem(prevP.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] h-8 px-3 text-xs font-medium text-[var(--text-main)] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft size={14} strokeWidth={1.5} /> Prev
            </button>
            <button
              type="button"
              disabled={!nextP}
              onClick={() => nextP && openProblem(nextP.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] h-8 px-3 text-xs font-medium text-[var(--text-main)] disabled:opacity-40 transition-colors"
            >
              Next <ChevronRight size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <JudgeServerBanner />

        {hSpec && (
          <div className="lg:hidden">
            <AppleSegmentedControl
              layoutId="code100-solver-pane"
              fullWidthMobile
              value={solverPane}
              onChange={setSolverPane}
              items={[
                { id: "problem", label: "Problem & Hints" },
                { id: "code", label: "Code IDE" },
              ]}
            />
          </div>
        )}

        <div className={hSpec ? "grid grid-cols-1 lg:grid-cols-12 gap-4 items-start" : "space-y-4"}>
          {/* Left Pane: Problem Description, Sample Examples & Progressive Hints */}
          <div className={`${hSpec ? "lg:col-span-5" : ""} space-y-4 ${hSpec && solverPane === "code" ? "hidden lg:block" : ""}`}>
            <div className="studio-card p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="studio-keycap studio-keycap-accent h-6 px-2 text-[11px] font-medium">
                  {p.platform === "hackerrank" ? `HackerRank #${p.num}` : `LeetCode #${p.num}`}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-mono ${
                    p.difficulty === "Medium"
                      ? "bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {p.difficulty}
                </span>
                <span className="text-xs text-[var(--text-muted)]">{p.topic}</span>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(p.id)}
                  aria-label={isStar ? "Remove bookmark" : "Bookmark problem"}
                  className="ml-auto w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--sem-warn)] hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <Star size={16} strokeWidth={1.5} className={isStar ? "fill-[var(--sem-warn)] text-[var(--sem-warn)]" : ""} />
                </button>
              </div>

              {(PROBLEM_STL_TAGS.get(p.id) || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(PROBLEM_STL_TAGS.get(p.id) || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <h2 className="font-studio text-xl sm:text-2xl font-medium text-[var(--text-main)] leading-snug">{p.title}</h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  <InlineCodeText text={p.summary} />
                </p>
              </div>

              {sampleCases.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wide">
                    Sample Examples
                  </div>
                  {sampleCases.map((tc, i) => (
                    <div
                      key={tc.id || i}
                      className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3 font-mono text-xs space-y-1 break-all"
                    >
                      <div className="text-[var(--text-secondary)]">
                        <span className="text-[var(--text-muted)]">Input: </span>
                        {tc.stdin
                          ? tc.stdin.trim().replace(/\n/g, " | ")
                          : tc.ops
                          ? JSON.stringify(tc.ops)
                          : JSON.stringify(tc.args)}
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)]">Expected: </span>
                        <span className="text-[var(--sem-positive)] font-medium">{JSON.stringify(tc.expected)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <DuoBtn
                  variant={isSolved ? "ghost" : "primary"}
                  size="sm"
                  onClick={() => onToggleSolved(p.id)}
                >
                  <Check size={15} strokeWidth={1.5} className={isSolved ? "text-[var(--sem-positive)]" : ""} />
                  {isSolved ? "Solved · toggle" : "Mark solved · +30 XP"}
                </DuoBtn>
                {onAskAI && (
                  <button
                    type="button"
                    onClick={() => {
                      const lastErr = judgeRes && !judgeRes.ok
                        ? `\nMy latest judge verdict: ${judgeRes.verdict}${judgeRes.diagnostics?.[0]?.message ? ` (${judgeRes.diagnostics[0].message})` : ""}`
                        : "";
                      onAskAI(
                        `${askAIPrompt(p)}${lastErr}\nMy current C++ attempt:\n\`\`\`cpp\n${editorCode}\n\`\`\`\nCoach me step-by-step without spoiling the whole answer upfront.`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-primary-border)] bg-[var(--bg-surface)] h-9 px-3 text-xs font-medium text-[var(--accent-primary-ink)] hover:border-[var(--accent-primary)] transition-colors"
                  >
                    <MessageCircle size={14} strokeWidth={1.5} /> Ask Mentor
                  </button>
                )}
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] h-9 px-3 text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] transition-colors"
                >
                  {p.platform === "hackerrank" ? "HackerRank" : "LeetCode"} <ExternalLink size={13} strokeWidth={1.5} />
                </a>
              </div>
            </div>

            {/* Progressive 3-Tier Hint Ladder (Zero Spoiler Before Clicking) */}
            <div className="space-y-3">
              {/* Tier 1 */}
              <div className="studio-card p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--sem-warn)]">
                    <Lightbulb size={15} strokeWidth={1.5} /> Hint 1 · Intuition nudge
                  </div>
                  {hintLevel < 1 && (
                    <DuoBtn variant="ghost" size="sm" onClick={() => setHintLevel(1)}>
                      Reveal hint 1
                    </DuoBtn>
                  )}
                </div>
                <AnimatePresence>
                  {hintLevel >= 1 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
                      className="space-y-1.5 text-xs sm:text-sm text-[var(--text-main)] leading-relaxed"
                    >
                      <div className="text-xs font-mono text-[var(--accent-primary-ink)]">Pattern: {p.pattern}</div>
                      <p>{p.hint1}</p>
                    </motion.div>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)]">
                      Tap for the pattern clue without spoiling the code
                    </p>
                  )}
                </AnimatePresence>
              </div>

              {/* Tier 2 */}
              <div className="studio-card p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary-ink)]">
                    <Layers size={15} strokeWidth={1.5} /> Hint 2 · Strategy &amp; dry-run
                  </div>
                  {hintLevel < 2 && (
                    <DuoBtn variant="ghost" size="sm" onClick={() => setHintLevel(2)}>
                      Reveal strategy
                    </DuoBtn>
                  )}
                </div>
                {hintLevel >= 2 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
                    className="space-y-3"
                  >
                    <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--text-main)]">
                      {p.hint2.strategy}
                    </div>
                    <AnimatedPseudocode pseudo={p.hint2.pseudo} trace={p.hint2.trace} />
                  </motion.div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    Inspect step-by-step pseudocode &amp; dry-run
                  </p>
                )}
              </div>

              {/* Tier 3 */}
              <div className="studio-card p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--sem-positive)]">
                    <Code2 size={15} strokeWidth={1.5} /> Hint 3 · Complete solution
                  </div>
                  {hintLevel < 3 && (
                    <DuoBtn variant="primary" size="sm" onClick={() => setHintLevel(3)}>
                      Show full solution
                    </DuoBtn>
                  )}
                </div>
                {hintLevel >= 3 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex gap-2">
                        <span className="rounded-md bg-[var(--accent-primary-soft)] border border-[var(--accent-primary-border)] px-2.5 py-1 text-xs font-mono text-[var(--accent-primary-ink)]">
                          Time: {p.hint3.time}
                        </span>
                        <span className="rounded-md bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-2.5 py-1 text-xs font-mono text-[var(--text-main)]">
                          Space: {p.hint3.space}
                        </span>
                      </div>
                      <AppleSegmentedControl
                        layoutId="code100-lang-seg"
                        value={lang}
                        onChange={setLang}
                        items={[
                          { id: "cpp", label: "C++17" },
                          { id: "python", label: "Python 3" },
                        ]}
                      />
                    </div>

                    <div className="relative">
                      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
                        {lang === "cpp" && hSpec && (
                          <button
                            type="button"
                            onClick={() => {
                              handleEditorChange(codeText);
                              setSolverPane("code");
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#f06438]/20 hover:bg-[#f06438]/35 text-[#f47c54] h-7 px-2.5 text-xs font-medium transition-colors"
                          >
                            <Code2 size={13} strokeWidth={1.5} /> Load
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={copyCode}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#ededed] h-7 px-2.5 text-xs font-medium transition-colors"
                        >
                          {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />} {copied ? "Copied" : "Copy"}
                        </button>
                      </div>
                      {lang === "cpp" ? (
                        <CppBlock code={codeText} className="pr-24" />
                      ) : (
                        <pre className="rounded-xl bg-[#141415] border border-white/[0.1] text-[#ededed] p-4 pr-24 text-xs font-mono overflow-x-auto leading-relaxed">
                          {codeText}
                        </pre>
                      )}
                    </div>

                    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3.5 space-y-2 text-xs">
                      <div className="font-medium text-[var(--text-main)]">Why it works</div>
                      <p className="text-[var(--text-secondary)] leading-relaxed">{p.hint3.explanation}</p>
                    </div>
                  </motion.div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    Unlock full C++17 &amp; Python 3 solutions after trying on your own
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Pane: Hands-On C++17 IDE & Live Judge */}
          {hSpec && (
            <div className={`lg:col-span-7 space-y-2 ${solverPane === "problem" ? "hidden lg:block" : ""}`}>
              <div className="flex items-center justify-between px-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent-primary-ink)]">
                  <Code2 size={14} strokeWidth={1.5} /> C++17 Practice Editor
                </span>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Submit Accepted auto-marks solved (+30 XP)
                </span>
              </div>
              <CppJudgePanel
                code={editorCode}
                onChangeCode={handleEditorChange}
                onResetCode={handleResetStarter}
                harness={hSpec.harness}
                tests={hSpec.tests}
                result={judgeRes}
                running={judging}
                onRun={() => runCode100Judge("run")}
                onSubmit={() => runCode100Judge("submit")}
                editorLabel={`${p.id}.cpp`}
                editorHeight="360px"
                submitLabel="Submit Solution"
              />
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  // ── 100-Problem Arena List View ──
  return (
    <div className="space-y-6 pb-8">
      <div className="studio-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-[var(--text-muted)]">
              Code 100 · C++17 practice arena
            </div>
            <h2 className="font-studio text-2xl font-medium text-[var(--text-main)] mt-0.5 tabular-nums">
              {solvedCount}/100 solved
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGuidedOrder((g) => !g)}
              className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${
                guidedOrder
                  ? "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                  : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              }`}
            >
              {guidedOrder ? "Guided Order: Easy First" : "Platform # Order"}
            </button>
            <DuoBtn variant="ghost" size="sm" onClick={pickRandomUnsolved}>
              <Shuffle size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" /> Random unsolved
            </DuoBtn>
          </div>
        </div>

        <DuoProgressBar value={solvedCount} max={100} color="green" height="h-2" />
      </div>

      {/* Balanced 2-Row Filter & Search Toolbar (Zero orphaned dropdowns) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <AppleSegmentedControl
            layoutId="code100-platform-seg"
            value={platform}
            onChange={setPlatform}
            items={[
              { id: "all", label: "All", badge: 100 },
              { id: "hackerrank", label: "HackerRank", badge: 50 },
              { id: "leetcode", label: "LeetCode", badge: 50 },
            ]}
          />

          <div className="relative flex-1 min-w-0">
            <label htmlFor="code100-search" className="sr-only">Search problems</label>
            <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              id="code100-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problems"
              className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] pl-9 pr-3 text-sm focus:border-[var(--accent-primary)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by topic"
            className="h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 text-xs font-medium truncate"
          >
            {PROBLEM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Topic: {c}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
            className="h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 text-xs font-medium"
          >
            {["All", "Easy", "Medium"].map((d) => (
              <option key={d} value={d}>
                Difficulty: {d}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 text-xs font-medium"
          >
            <option value="all">Status: All</option>
            <option value="unsolved">Unsolved</option>
            <option value="solved">Solved</option>
            <option value="bookmarked">Bookmarked</option>
          </select>
        </div>
      </div>

      {/* Problem Rows (swipe right = solved, swipe left = bookmark, hold = more) */}
      {menuNode}
      <p className="touch-only text-[11px] font-mono text-[var(--text-muted)] -mb-3">
        Swipe right to mark solved · left to bookmark · hold for more
      </p>
      <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">
        {visibleRows.map((p) => {
          const solved = !!codingSolved[p.id];
          const star = !!codingBookmarked[p.id];
          return (
            <ProblemRow
              key={p.id}
              p={p}
              solved={solved}
              star={star}
              onOpen={openProblem}
              onToggleSolved={onToggleSolved}
              onToggleBookmark={onToggleBookmark}
              menuProps={bindMenu(() => ({
                title: p.title,
                subtitle: `${platformName(p)} · ${p.difficulty} · ${p.topic}`,
                items: [
                  { id: "open", label: "Open problem", icon: Code2, tone: "accent", onSelect: () => openProblem(p.id) },
                  {
                    id: "solved",
                    label: solved ? "Mark unsolved" : "Mark solved · +30 XP",
                    icon: Check,
                    onSelect: () => onToggleSolved(p.id),
                  },
                  {
                    id: "star",
                    label: star ? "Remove bookmark" : "Bookmark",
                    icon: Star,
                    onSelect: () => onToggleBookmark(p.id),
                  },
                  p.url && {
                    id: "site",
                    label: `Open on ${platformName(p)}`,
                    icon: ExternalLink,
                    onSelect: () => window.open(p.url, "_blank", "noopener,noreferrer"),
                  },
                  onAskAI && {
                    id: "ai",
                    label: "Ask AI tutor",
                    icon: MessageCircle,
                    onSelect: () => onAskAI(askAIPrompt(p)),
                  },
                ],
              }))}
            />
          );
        })}

        {filtered.length === 0 && (
          <div className="p-8 text-center text-sm text-[var(--text-muted)]">
            No problems match those filters
          </div>
        )}
      </div>
    </div>
  );
});

export default CodingPracticeArena;
