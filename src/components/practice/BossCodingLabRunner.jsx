import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  X, Check, Code2, Lightbulb, Layers, MessageCircle, Trophy, ChevronDown, ArrowRight,
} from "lucide-react";
import { ALL_CODING_BOSS_MAP } from "../../data/cppBossLabs.js";
import { judgeCppProblem, loadCodeDraft, saveCodeDraft, clearCodeDraft } from "../../utils/cppLabApi.js";
import { AlgoMascot, DuoBtn, DuoProgressBar } from "../duolingo/Mascot.jsx";
import { CppBlock, InlineCodeText } from "../duolingo/CppCode.jsx";
import { JudgeServerBanner } from "./JudgeServerBanner.jsx";
import { CppJudgePanel } from "./CppJudgePanel.jsx";
import { APPLE_SPRING_SNAPPY } from "../../utils/appleMotion.js";

/**
 * Full-focus Hands-On C++17 Coding Boss & Multi-Module Checkpoint Runner.
 * Replaces static MCQ Boss Quizzes for DSA units and renders 2-module capstones.
 */
export const BossCodingLabRunner = React.memo(function BossCodingLabRunner({
  lesson,
  unit,
  onComplete,
  onExit,
  onAskAI,
  playSfx,
}) {
  const lab = ALL_CODING_BOSS_MAP[lesson?.codingLabId || lesson?.id];
  const tasks = lab?.tasks || [];

  const [taskIdx, setTaskIdx] = useState(0);
  const task = tasks[taskIdx] || null;
  const draftKey = task ? `boss_${lab.id}_${task.taskId}` : "";

  const [code, setCode] = useState(() => (task ? loadCodeDraft(draftKey, task.starterCode) : ""));
  const [solvedTasks, setSolvedTasks] = useState({});
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [hintTier, setHintTier] = useState(0);
  const [showSyntax, setShowSyntax] = useState(true);
  const [completedAll, setCompletedAll] = useState(false);

  useEffect(() => {
    if (!task) return;
    setCode(loadCodeDraft(`boss_${lab.id}_${task.taskId}`, task.starterCode));
    setResult(null);
    setHintTier(0);
  }, [lab?.id, task?.taskId, task]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (document.activeElement?.closest?.(".cm-editor")) return;
        e.stopImmediatePropagation();
        onExit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit]);

  const handleChangeCode = useCallback(
    (next) => {
      setCode(next);
      if (draftKey) saveCodeDraft(draftKey, next);
    },
    [draftKey]
  );

  const handleResetCode = useCallback(() => {
    if (!task) return;
    clearCodeDraft(draftKey);
    setCode(task.starterCode);
    setResult(null);
  }, [draftKey, task]);

  const runMode = useCallback(
    async (mode) => {
      if (!task) return null;
      playSfx && playSfx("tap");
      setRunning(true);
      const res = await judgeCppProblem({
        problemId: `${lab.id}:${task.taskId}`,
        code,
        mode,
        harness: task.harness,
        tests: task.tests,
      });
      setResult(res);
      setRunning(false);

      if (res.verdict === "Accepted") {
        playSfx && playSfx("correct");
        if (mode === "submit") {
          const nextSolved = { ...solvedTasks, [task.taskId]: true };
          setSolvedTasks(nextSolved);
          if (tasks.every((t) => nextSolved[t.taskId])) {
            playSfx && playSfx("lessonComplete");
            setCompletedAll(true);
          }
        }
      } else {
        playSfx && playSfx("wrong");
      }
      return res;
    },
    [task, lab?.id, code, playSfx, solvedTasks, tasks]
  );

  if (!lab || !task) {
    return (
      <div className="min-h-app bg-[var(--bg-canvas)] flex items-center justify-center p-6">
        <div className="studio-card p-6 max-w-md text-center space-y-3">
          <div className="font-studio text-lg text-[var(--text-main)]">Coding lab not found</div>
          <DuoBtn variant="primary" size="sm" onClick={onExit}>
            Go back
          </DuoBtn>
        </div>
      </div>
    );
  }

  const solvedCount = tasks.filter((t) => solvedTasks[t.taskId]).length;
  const earnedXp = lesson?.xp || lab.xp || 50;

  if (completedAll) {
    return (
      <div className="min-h-app bg-[var(--bg-canvas)] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
          className="studio-card p-6 sm:p-8 max-w-lg w-full text-center space-y-5"
        >
          <div className="flex justify-center">
            <AlgoMascot mood="cheer" size={76} character="byte" />
          </div>
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-3 py-1 text-xs font-mono text-[var(--sem-positive)]">
              <Trophy size={14} strokeWidth={1.75} /> C++17 Coding Boss Cleared
            </div>
            <h2 className="font-studio text-2xl font-medium text-[var(--text-main)]">{lab.title}</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              All {tasks.length} real C++17 coding task{tasks.length > 1 ? "s" : ""} compiled and passed every hidden test case.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3.5">
              <div className="text-[11px] font-mono text-[var(--text-muted)]">Earned XP</div>
              <div className="font-studio text-2xl font-medium text-[var(--accent-primary-ink)] tabular-nums">
                +{earnedXp} XP
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3.5">
              <div className="text-[11px] font-mono text-[var(--text-muted)]">Tasks Accepted</div>
              <div className="font-studio text-2xl font-medium text-[var(--sem-positive)] tabular-nums">
                {tasks.length}/{tasks.length}
              </div>
            </div>
          </div>

          <DuoBtn
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => onComplete && onComplete(lesson, earnedXp, 100)}
          >
            Claim +{earnedXp} XP &amp; Continue <ArrowRight size={16} strokeWidth={1.5} />
          </DuoBtn>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-app bg-[var(--bg-canvas)] text-[var(--text-main)] pb-10">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-[var(--bg-surface)]/95 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-[1360px] px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExit}
              aria-label="Exit coding boss"
              className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-main)] shrink-0"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-[var(--accent-primary-ink)] truncate">
                {unit?.title || lab.unitLabel || lab.badge}
              </div>
              <h1 className="font-studio text-sm sm:text-base font-medium text-[var(--text-main)] truncate">
                {lab.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 w-32">
              <DuoProgressBar value={solvedCount} max={tasks.length} color="green" height="h-1.5" />
              <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                {solvedCount}/{tasks.length}
              </span>
            </div>
            <span className="studio-keycap studio-keycap-accent h-7 px-2.5 text-xs font-mono">
              +{earnedXp} XP
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1360px] px-3.5 sm:px-6 pt-4 space-y-4">
        <JudgeServerBanner />

        {/* Multi-Task Switcher */}
        {tasks.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {tasks.map((t, i) => {
              const done = !!solvedTasks[t.taskId];
              const active = i === taskIdx;
              return (
                <button
                  key={t.taskId}
                  type="button"
                  onClick={() => setTaskIdx(i)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-mono ${
                      done
                        ? "bg-[var(--sem-positive)] text-white"
                        : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                    }`}
                  >
                    {done ? <Check size={12} strokeWidth={2.5} /> : i + 1}
                  </span>
                  <span>{t.title}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Split Problem & IDE Grid */}
        <div className="grid gap-4 lg:grid-cols-12 items-start">
          {/* Left: Prompt, Examples, Syntax Cheat Sheet, Progressive Hints */}
          <div className="lg:col-span-5 space-y-4">
            <div className="studio-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">{task.title}</h2>
                <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-mono text-[var(--text-secondary)]">
                  {task.difficulty}
                </span>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                <InlineCodeText text={task.prompt} />
              </p>

              <div className="space-y-2">
                {(task.examples || []).map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3 font-mono text-xs space-y-1"
                  >
                    <div>
                      <span className="text-[var(--text-muted)]">Input: </span>
                      <span className="text-[var(--text-main)]">{ex.input}</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)]">Output: </span>
                      <span className="text-[var(--sem-positive)] font-medium">{ex.output}</span>
                    </div>
                  </div>
                ))}
              </div>

              {(task.constraints || []).length > 0 && (
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">Constraints</div>
                  <ul className="list-disc pl-4 text-xs text-[var(--text-secondary)] space-y-0.5 font-mono">
                    {task.constraints.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Module C++17 Syntax Checklist */}
            {(lab.syntaxChecklist || []).length > 0 && (
              <div className="studio-card p-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowSyntax((s) => !s)}
                  className="w-full flex items-center justify-between text-xs font-medium text-[var(--text-main)]"
                >
                  <span className="inline-flex items-center gap-2 font-mono text-[var(--accent-primary-ink)]">
                    <Layers size={14} strokeWidth={1.5} /> Module C++17 Syntax Checklist
                  </span>
                  <ChevronDown
                    size={15}
                    strokeWidth={1.5}
                    className={`text-[var(--text-muted)] transition-transform ${showSyntax ? "rotate-180" : ""}`}
                  />
                </button>
                {showSyntax && (
                  <div className="space-y-2 pt-1">
                    {lab.syntaxChecklist.map((item, i) => (
                      <div key={i} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-2.5 space-y-1">
                        <code className="block text-[11px] font-mono text-[var(--accent-primary-ink)]">{item.sym}</code>
                        <div className="text-xs text-[var(--text-secondary)]">{item.role}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Guided Game Plan & Hints */}
            <div className="studio-card p-4 space-y-3 border-[var(--accent-primary-border)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent-primary-ink)]">
                  <Lightbulb size={14} strokeWidth={1.5} /> Mentor Game Plan (No Blank-Page Stress)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const cleanHint1 = String(task.hint1 || "").replace(/`/g, "");
                    const cleanHint2 = String(task.hint2 || "").replace(/`/g, "");
                    const scaffoldComment = `// Mentor Plan:\n// 1. ${cleanHint1}\n${cleanHint2 ? `// 2. ${cleanHint2}\n` : ""}`;
                    if (!code.includes("// Mentor Plan:")) {
                      handleChangeCode(scaffoldComment + code);
                    }
                    setHintTier((h) => Math.max(h, 1));
                  }}
                  className="rounded-lg border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent-primary-ink)] hover:opacity-90"
                >
                  + Insert step-by-step comments
                </button>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Start small: click <strong className="text-[var(--text-main)]">Hint 1</strong> for the everyday idea, write a draft, and run tests as often as you want. Use <strong className="text-[var(--text-main)]">Ask AI Mentor</strong> if your C++ code fails a test.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-soft)]">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--sem-warn)]">
                  Guided Hints
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {hintTier < 1 && (
                    <button
                      type="button"
                      onClick={() => setHintTier(1)}
                      className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium"
                    >
                      Hint 1 (Idea)
                    </button>
                  )}
                  {hintTier < 2 && (
                    <button
                      type="button"
                      onClick={() => setHintTier(2)}
                      className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium"
                    >
                      Hint 2 (Steps)
                    </button>
                  )}
                  {hintTier < 3 && (
                    <button
                      type="button"
                      onClick={() => setHintTier(3)}
                      className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--sem-positive)]"
                    >
                      Full Solution
                    </button>
                  )}
                </div>
              </div>

              {hintTier >= 1 && (
                <div className="rounded-lg bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)] leading-relaxed">
                  <strong className="text-[var(--text-main)]">Hint 1:</strong> <InlineCodeText text={task.hint1} />
                </div>
              )}
              {hintTier >= 2 && (
                <div className="rounded-lg bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)] leading-relaxed">
                  <strong className="text-[var(--text-main)]">Hint 2:</strong> <InlineCodeText text={task.hint2} />
                </div>
              )}
              {hintTier >= 3 && (
                <div className="space-y-2">
                  <CppBlock code={task.solutionCode} />
                  <button
                    type="button"
                    onClick={() => handleChangeCode(task.solutionCode)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary-ink)] hover:underline"
                  >
                    <Code2 size={14} strokeWidth={1.5} /> Load reference into editor
                  </button>
                </div>
              )}

              {onAskAI && (
                <button
                  type="button"
                  onClick={() => {
                    const lastErr = result && !result.ok
                      ? `\nLatest verdict: ${result.verdict}${result.diagnostics?.[0]?.message ? ` (${result.diagnostics[0].message})` : result.rawError ? ` (${result.rawError.slice(0, 220)})` : ""}`
                      : "";
                    onAskAI(
                      `C++ Coding Boss (${lab.title} - ${task.title}): ${task.prompt}${lastErr}\nMy current C++ code:\n\`\`\`cpp\n${code}\n\`\`\`\nPlease guide me one gentle step at a time without dumping the whole solution unless I ask.`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary-ink)] hover:underline"
                >
                  <MessageCircle size={14} strokeWidth={1.5} /> Ask AI Mentor to debug or hint my code
                </button>
              )}
            </div>
          </div>

          {/* Right: CodeMirror Editor, Test Runner & Simulation */}
          <div className="lg:col-span-7">
            <CppJudgePanel
              code={code}
              onChangeCode={handleChangeCode}
              onResetCode={handleResetCode}
              harness={task.harness}
              tests={task.tests}
              result={result}
              running={running}
              onRun={() => runMode("run")}
              onSubmit={() => runMode("submit")}
              submitLabel={tasks.length > 1 ? `Submit Task ${taskIdx + 1}` : "Submit Boss"}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

export default BossCodingLabRunner;
