import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  X, Play, CheckCircle2, RotateCcw, ArrowRight, Lightbulb, ChevronDown,
  MessageCircle, Terminal, Loader2, Check, XCircle, Code2,
} from "lucide-react";
import { StoryIllustration } from "./StoryIllustrations.jsx";
import { CppBlock, InlineCodeText } from "./CppCode.jsx";
import { CppCodeEditor } from "../practice/CppCodeEditor.jsx";
import { JudgeServerBanner } from "../practice/JudgeServerBanner.jsx";
import { AppleSegmentedControl } from "./ApplePrimitives.jsx";
import { DuoBtn } from "./Mascot.jsx";
import {
  judgeCppProblem,
  loadCodeDraft,
  saveCodeDraft,
  clearCodeDraft,
} from "../../utils/cppLabApi.js";

function formatVal(val) {
  if (val === undefined) return "—";
  if (typeof val === "string") return val;
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export const CodedexLessonView = React.memo(function CodedexLessonView({
  lesson,
  unit,
  exercise,
  onComplete,
  onRecordComplete,
  onNextLesson,
  nextLessonTitle = "",
  onExit,
  onAskAI,
  playSfx,
}) {
  const draftKey = `codedex_${exercise.lessonId}`;
  const [code, setCode] = useState(() => loadCodeDraft(draftKey, exercise.starterCode));
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [solved, setSolved] = useState(false);
  const [hintTier, setHintTier] = useState(0);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState("learn");
  const recordedRef = useRef(false);

  useEffect(() => {
    setCode(loadCodeDraft(`codedex_${exercise.lessonId}`, exercise.starterCode));
    setResult(null);
    setSolved(false);
    setHintTier(0);
    setHintsOpen(false);
    setMobilePane("learn");
    recordedRef.current = false;
  }, [exercise.lessonId, exercise.starterCode]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (document.activeElement?.closest?.(".cm-editor")) return;
        e.stopImmediatePropagation();
        onExit && onExit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit]);

  const handleChangeCode = useCallback(
    (next) => {
      setCode(next);
      saveCodeDraft(draftKey, next);
    },
    [draftKey]
  );

  const handleReset = useCallback(() => {
    playSfx && playSfx("tap");
    clearCodeDraft(draftKey);
    setCode(exercise.starterCode);
    setResult(null);
  }, [draftKey, exercise.starterCode, playSfx]);

  const runJudge = useCallback(
    async (mode) => {
      playSfx && playSfx("tap");
      setRunning(true);
      const res = await judgeCppProblem({
        problemId: exercise.lessonId,
        code,
        mode,
        harness: exercise.harness,
        tests: exercise.tests,
      });
      setResult(res);
      setRunning(false);

      if (res.verdict === "Accepted") {
        playSfx && playSfx("correct");
        if (mode === "submit") {
          setSolved(true);
          if (!recordedRef.current) {
            recordedRef.current = true;
            const xp = lesson?.xp || 25;
            if (onRecordComplete) {
              onRecordComplete(lesson, xp, 100);
            }
          }
        }
      } else {
        playSfx && playSfx("wrong");
      }
      return res;
    },
    [exercise.lessonId, exercise.harness, exercise.tests, code, lesson, onRecordComplete, playSfx]
  );

  const handleNextOrFinish = () => {
    playSfx && playSfx("whoosh");
    const xp = lesson?.xp || 25;
    if (onNextLesson) {
      if (!recordedRef.current && solved && onRecordComplete) {
        recordedRef.current = true;
        onRecordComplete(lesson, xp, 100);
      }
      onNextLesson();
    } else if (onComplete) {
      onComplete(lesson, xp, 100);
    } else if (onExit) {
      onExit();
    }
  };

  const earnedXp = lesson?.xp || 25;
  const diags = result?.diagnostics || [];

  return (
    <div className="min-h-app bg-[var(--bg-canvas)] text-[var(--text-main)] flex flex-col">
      {/* Top Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-[var(--bg-surface)]/95 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-[1440px] px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExit}
              aria-label="Back to journey"
              className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-main)] shrink-0"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                {unit ? `Unit ${String(unit.unitNum).padStart(2, "0")} · ${unit.title}` : exercise.badge}
              </div>
              <h1 className="font-studio text-sm sm:text-base font-medium text-[var(--text-main)] truncate">
                {exercise.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onAskAI && (
              <button
                type="button"
                onClick={() => {
                  const errNote =
                    result && !result.ok
                      ? `\nMy latest run got ${result.verdict}: ${result.diagnostics?.[0]?.message || result.rawError || ""}`
                      : "";
                  onAskAI(
                    `Help me gently with exercise "${exercise.title}": ${exercise.instructions.join(" ")}${errNote}\nMy current code:\n\`\`\`cpp\n${code}\n\`\`\`\nGive me one small hint without dumping the whole answer.`
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] h-8 px-2.5 text-xs font-medium text-[var(--accent-primary-ink)] hover:border-[var(--accent-primary)] transition-colors"
              >
                <MessageCircle size={14} strokeWidth={1.5} />
                <span className="hidden sm:inline">Ask Mentor</span>
              </button>
            )}
            <span className="studio-keycap studio-keycap-accent h-7 px-2.5 text-xs font-mono">
              +{earnedXp} XP
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Pane Toggle */}
      <div className="lg:hidden border-b border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-2">
        <AppleSegmentedControl
          layoutId="codedex-mobile-pane"
          fullWidthMobile
          value={mobilePane}
          onChange={setMobilePane}
          items={[
            { id: "learn", label: "Learn & Instructions" },
            { id: "code", label: "Code Editor" },
          ]}
        />
      </div>

      {/* Main 5 / 7 Split Workspace */}
      <main className="flex-1 mx-auto w-full max-w-[1440px] px-3.5 sm:px-6 pt-4 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT PANE (5 cols): Story Animation + Concept + Example + # Instructions + Hints */}
          <section
            aria-label="Lesson instructions"
            className={`lg:col-span-5 space-y-4 ${mobilePane === "code" ? "hidden lg:block" : ""}`}
          >
            <JudgeServerBanner />

            {/* Story + Concept Card */}
            <div className="studio-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[var(--accent-primary-ink)] font-medium">
                  {exercise.badge}
                </span>
                {solved && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[var(--sem-positive-soft)] px-2 py-0.5 text-[11px] font-mono text-[var(--sem-positive)]">
                    <Check size={12} strokeWidth={2.2} /> Complete
                  </span>
                )}
              </div>

              <StoryIllustration
                lessonId={exercise.animKey || lesson?.id}
                vizId={lesson?.vizId}
                compact
              />

              <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                <InlineCodeText text={exercise.concept} />
              </p>

              {exercise.exampleCode && (
                <div className="space-y-1.5">
                  <CppBlock code={exercise.exampleCode} />
                  {exercise.exampleNote && (
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      <InlineCodeText text={exercise.exampleNote} />
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* # Instructions Card */}
            <div className="studio-card p-4 space-y-2.5 border-[var(--border-strong)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wide text-[var(--text-main)]">
                  # Instructions
                </h2>
                <button
                  type="button"
                  onClick={() => setMobilePane("code")}
                  className="lg:hidden text-xs font-medium text-[var(--accent-primary-ink)] hover:underline"
                >
                  Open editor -&gt;
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed list-decimal pl-4">
                {exercise.instructions.map((step, i) => (
                  <li key={i} className="pl-1">
                    <InlineCodeText text={step} />
                  </li>
                ))}
              </ol>
            </div>

            {/* Collapsed Need a Hint? Accordion */}
            <div className="studio-card p-4 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setHintsOpen((o) => !o);
                  if (!hintsOpen && hintTier === 0) setHintTier(1);
                }}
                aria-expanded={hintsOpen}
                className="w-full flex items-center justify-between text-xs font-medium text-[var(--text-main)]"
              >
                <span className="inline-flex items-center gap-2 text-[var(--sem-warn)] font-mono">
                  <Lightbulb size={15} strokeWidth={1.6} /> Need a hint?
                </span>
                <ChevronDown
                  size={15}
                  strokeWidth={1.5}
                  className={`text-[var(--text-muted)] transition-transform ${hintsOpen ? "rotate-180" : ""}`}
                />
              </button>

              {hintsOpen && (
                <div className="space-y-2.5 pt-1 border-t border-[var(--border-soft)] text-xs">
                  {hintTier >= 1 && exercise.hint1 && (
                    <div className="rounded-lg bg-[var(--bg-subtle)] p-3 text-[var(--text-secondary)] leading-relaxed">
                      <strong className="text-[var(--text-main)]">Hint 1: </strong>
                      <InlineCodeText text={exercise.hint1} />
                    </div>
                  )}
                  {hintTier >= 2 && exercise.hint2 && (
                    <div className="rounded-lg bg-[var(--bg-subtle)] p-3 text-[var(--text-secondary)] leading-relaxed">
                      <strong className="text-[var(--text-main)]">Hint 2: </strong>
                      <InlineCodeText text={exercise.hint2} />
                    </div>
                  )}
                  {hintTier >= 3 && exercise.solutionCode && (
                    <div className="space-y-2">
                      <CppBlock code={exercise.solutionCode} />
                      <button
                        type="button"
                        onClick={() => {
                          handleChangeCode(exercise.solutionCode);
                          setMobilePane("code");
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary-ink)] hover:underline"
                      >
                        <Code2 size={13} strokeWidth={1.5} /> Load into editor
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {hintTier < 2 && exercise.hint2 && (
                      <button
                        type="button"
                        onClick={() => setHintTier(2)}
                        className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-main)] hover:border-[var(--border-strong)]"
                      >
                        Show Hint 2
                      </button>
                    )}
                    {hintTier < 3 && exercise.solutionCode && (
                      <button
                        type="button"
                        onClick={() => setHintTier(3)}
                        className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      >
                        Reveal answer
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* RIGHT PANE (7 cols): Editor + Run / Check Answer + Clean Terminal */}
          <section
            aria-label="C++ code editor and terminal"
            className={`lg:col-span-7 space-y-3 min-w-0 ${mobilePane === "learn" ? "hidden lg:block" : ""}`}
          >
            <CppCodeEditor
              value={code}
              onChange={handleChangeCode}
              onRun={() => runJudge("run")}
              onSubmit={() => runJudge("submit")}
              onReset={handleReset}
              diagnostics={diags}
              height="350px"
              showProbes={false}
              label={exercise.filename || "main.cpp"}
            />

            {/* Calm Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={running}
                  onClick={() => runJudge("run")}
                  className="duo-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] h-10 px-4 text-xs sm:text-sm font-medium text-[var(--text-main)] disabled:opacity-50"
                >
                  {running ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} strokeWidth={1.8} />}
                  Run
                </button>
                <DuoBtn
                  variant="primary"
                  size="md"
                  disabled={running}
                  onClick={() => runJudge("submit")}
                >
                  {running ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={15} strokeWidth={1.8} />}
                  Check Answer
                </DuoBtn>
              </div>
              <span className="hidden sm:inline text-[11px] font-mono text-[var(--text-muted)]">
                Cmd/Ctrl+Enter to Run
              </span>
            </div>

            {/* Clean Terminal / Test Output */}
            <div className="rounded-xl border border-white/[0.12] bg-[#141415] text-[#ededed] overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#111113] border-b border-white/[0.08] text-xs font-mono">
                <span className="inline-flex items-center gap-2 text-[#a1a1a6]">
                  <Terminal size={13} strokeWidth={1.6} /> Terminal Output
                </span>
                {result && (
                  <span
                    className={`font-medium ${
                      result.verdict === "Accepted"
                        ? "text-[#4cc38a]"
                        : result.verdict === "Offline"
                        ? "text-[#e5a93b]"
                        : "text-[#f2645a]"
                    }`}
                  >
                    {result.verdict} · {result.passedCount ?? 0}/{result.totalCount ?? 0} passed
                  </span>
                )}
              </div>

              <div className="p-3.5 space-y-2.5 text-xs font-mono">
                {!result && (
                  <p className="text-[#85858b]">
                    Write your lines inside <span className="text-[#ededed]">{exercise.filename || "main.cpp"}</span>, then click{" "}
                    <span className="text-[#ededed]">Run</span> or <span className="text-[#f47c54]">Check Answer</span>.
                  </p>
                )}

                {result && result.verdict === "Accepted" && (
                  <div className="rounded-lg border border-[#4cc38a]/40 bg-[#4cc38a]/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-[#4cc38a]">
                    <span className="font-sans text-xs sm:text-sm font-medium">
                      Nice! All checks passed (+{earnedXp} XP).
                    </span>
                    {onNextLesson && (
                      <button
                        type="button"
                        onClick={handleNextOrFinish}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#4cc38a] text-[#111113] font-sans font-semibold text-xs px-3 py-1.5 hover:opacity-90 shrink-0"
                      >
                        Next Exercise <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                )}

                {result && result.diagnostics?.length > 0 && (
                  <div className="space-y-1.5">
                    {result.diagnostics.slice(0, 3).map((d, idx) => (
                      <div key={idx} className="rounded-lg border border-[#f2645a]/35 bg-[#f2645a]/10 px-3 py-2 text-[#ffb4ae]">
                        {d.line ? `Line ${d.line}: ` : ""}
                        {d.message}
                      </div>
                    ))}
                  </div>
                )}

                {result && result.rawError && (!result.diagnostics || result.diagnostics.length === 0) && (
                  <pre className="whitespace-pre-wrap text-[11px] text-[#ffb4ae] leading-relaxed">
                    {result.rawError}
                  </pre>
                )}

                {result && Array.isArray(result.cases) && result.cases.length > 0 && (
                  <div className="space-y-1.5">
                    {result.cases.map((c, idx) => (
                      <div
                        key={c.id || idx}
                        className={`rounded-lg border px-3 py-2 space-y-1 ${
                          c.passed
                            ? "border-white/[0.08] bg-white/[0.03]"
                            : "border-[#f2645a]/35 bg-[#f2645a]/10"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#ededed]">
                            {c.passed ? (
                              <Check size={13} className="text-[#4cc38a]" />
                            ) : (
                              <XCircle size={13} className="text-[#f2645a]" />
                            )}
                            {c.label || `Case ${idx + 1}`}
                          </span>
                          <span className="text-[11px] text-[#85858b]">
                            {c.passed ? "passed" : "failed"}
                          </span>
                        </div>

                        {c.input && !c.hidden && (
                          <div className="text-[11px] text-[#a1a1a6] break-all">
                            in: {c.input}
                          </div>
                        )}
                        {!c.hidden && (
                          <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px]">
                            <span className="text-[#85858b]">
                              expected: <span className="text-[#4cc38a]">{formatVal(c.expected)}</span>
                            </span>
                            <span className="text-[#85858b]">
                              got:{" "}
                              <span className={c.passed ? "text-[#ededed]" : "text-[#ffb4ae]"}>
                                {formatVal(c.actual)}
                              </span>
                            </span>
                          </div>
                        )}
                        {c.stdout && (
                          <div className="text-[11px] text-[#9ecbff] whitespace-pre-wrap">
                            stdout: {c.stdout}
                          </div>
                        )}
                        {c.error && (
                          <div className="text-[11px] text-[#ffb4ae]">error: {c.error}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Calm Sticky Footer (padded right on desktop so Byte avatar dock never covers Next) */}
      <footer
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom, 0px))" }}
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-soft)] bg-[var(--bg-surface)]"
      >
        <div className="mx-auto max-w-[1440px] px-3.5 sm:px-6 lg:pr-48 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] h-9 px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
          >
            <RotateCcw size={13} strokeWidth={1.6} /> Reset code
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            {solved ? (
              <DuoBtn variant="primary" size="sm" onClick={handleNextOrFinish}>
                {nextLessonTitle ? `Next: ${nextLessonTitle}` : "Finish"}
                <ArrowRight size={14} strokeWidth={1.7} />
              </DuoBtn>
            ) : (
              <button
                type="button"
                onClick={onExit}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] px-2 py-1.5"
              >
                Back to path
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
});
