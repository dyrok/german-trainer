import React, { useState } from "react";
import { Check, X, AlertCircle, Clock, ShieldAlert, Play, Send, Loader2, Sparkles } from "lucide-react";
import { CppCodeEditor } from "./CppCodeEditor.jsx";
import { CppSimulationPlayer } from "./CppSimulationPlayer.jsx";
import { DuoBtn } from "../duolingo/Mascot.jsx";

const VERDICT_STYLE = {
  Accepted: "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]",
  "Wrong Answer": "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]",
  "Compile Error": "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]",
  "Time Limit Exceeded": "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]",
  "Runtime Error": "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]",
  Blocked: "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]",
  Offline: "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]",
};

function fmtVal(v) {
  if (v === undefined) return "—";
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

/**
 * Shared CodeMirror + Test Cases + Verdict + Live C++17 Simulation Runner used by
 * BossCodingLabRunner and Code 100 problem workspaces.
 */
export const CppJudgePanel = React.memo(function CppJudgePanel({
  code,
  onChangeCode,
  onResetCode,
  harness,
  tests = [],
  result,
  running,
  onRun,
  onSubmit,
  editorLabel = "solution.cpp",
  editorHeight = "330px",
  submitLabel = "Submit",
}) {
  const [bottomTab, setBottomTab] = useState("cases"); // cases | simulation | diagnostics
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const [activeLine, setActiveLine] = useState(null);
  const [focusLine, setFocusLine] = useState(null);

  const visibleTests = tests.filter((t) => !t.hidden);
  const displayCases = result?.cases?.length ? result.cases : visibleTests;
  const safeCaseIdx = Math.min(selectedCaseIdx, Math.max(0, displayCases.length - 1));
  const activeCase = displayCases[safeCaseIdx] || null;
  const diags = result?.diagnostics || [];
  const traces = result?.traceEvents || [];

  const handleRun = async () => {
    setActiveLine(null);
    const res = await onRun();
    if (res?.diagnostics?.length) setBottomTab("diagnostics");
    else if (res?.cases?.length) setBottomTab("cases");
  };

  const handleSubmit = async () => {
    setActiveLine(null);
    const res = await onSubmit();
    if (res?.diagnostics?.length) setBottomTab("diagnostics");
    else if (res?.cases?.length) setBottomTab("cases");
  };

  return (
    <div className="space-y-3">
      <CppCodeEditor
        value={code}
        onChange={onChangeCode}
        onReset={onResetCode}
        onRun={handleRun}
        onSubmit={handleSubmit}
        activeLine={activeLine}
        diagnostics={diags}
        height={editorHeight}
        label={editorLabel}
        focusLine={focusLine}
      />

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <DuoBtn variant="ghost" size="sm" disabled={running} onClick={handleRun}>
            {running ? <Loader2 size={14} strokeWidth={1.5} className="animate-spin" /> : <Play size={14} strokeWidth={1.5} />}
            Run sample tests
          </DuoBtn>
          <DuoBtn variant="primary" size="sm" disabled={running} onClick={handleSubmit}>
            {running ? <Loader2 size={14} strokeWidth={1.5} className="animate-spin" /> : <Send size={14} strokeWidth={1.5} />}
            {submitLabel}
          </DuoBtn>
        </div>

        <span className="hidden sm:inline text-[11px] font-mono text-[var(--text-muted)]">
          ⌘/Ctrl+Enter Run · ⌘/Ctrl+Shift+Enter Submit
        </span>
      </div>

      {/* Verdict Summary Banner */}
      {result && (
        <div
          className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs ${
            VERDICT_STYLE[result.verdict] || "border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-main)]"
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {result.verdict === "Accepted" ? (
              <Check size={16} strokeWidth={2} />
            ) : result.verdict === "Time Limit Exceeded" ? (
              <Clock size={16} strokeWidth={1.75} />
            ) : result.verdict === "Blocked" ? (
              <ShieldAlert size={16} strokeWidth={1.75} />
            ) : result.verdict === "Compile Error" || result.verdict === "Offline" ? (
              <AlertCircle size={16} strokeWidth={1.75} />
            ) : (
              <X size={16} strokeWidth={2} />
            )}
            <span className="text-sm font-studio">{result.verdict}</span>
            {result.totalCount > 0 && result.verdict !== "Compile Error" && (
              <span className="font-mono tabular-nums">
                ({result.passedCount}/{result.totalCount} cases passed)
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] opacity-90 tabular-nums">
            {result.compileMs > 0 && <span>compile {result.compileMs}ms</span>}
            {result.runtimeMs > 0 && <span>run {result.runtimeMs}ms</span>}
          </div>
        </div>
      )}

      {/* Results / Simulation / Diagnostics Switcher */}
      <div className="studio-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-soft)] pb-2.5 text-xs">
          <button
            type="button"
            onClick={() => setBottomTab("cases")}
            className={`h-8 px-3 rounded-lg font-medium transition-colors ${
              bottomTab === "cases"
                ? "bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-strong)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Test Cases ({displayCases.length})
          </button>
          <button
            type="button"
            onClick={() => setBottomTab("simulation")}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg font-medium transition-colors ${
              bottomTab === "simulation"
                ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)] border border-[var(--accent-primary-border)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            <Sparkles size={13} strokeWidth={1.5} />
            Simulation ({traces.length})
          </button>
          {(diags.length > 0 || result?.rawError) && (
            <button
              type="button"
              onClick={() => setBottomTab("diagnostics")}
              className={`h-8 px-3 rounded-lg font-medium transition-colors ${
                bottomTab === "diagnostics"
                  ? "bg-[var(--sem-warn-soft)] text-[var(--sem-warn)] border border-[var(--sem-warn-border)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              Compiler Output ({diags.length || 1})
            </button>
          )}
        </div>

        {bottomTab === "cases" && (
          <div className="space-y-3">
            {displayCases.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {displayCases.map((c, idx) => {
                  const hasStatus = typeof c.passed === "boolean";
                  return (
                    <button
                      key={c.id || idx}
                      type="button"
                      onClick={() => setSelectedCaseIdx(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-mono transition-colors ${
                        idx === safeCaseIdx
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)] font-medium"
                          : "border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {hasStatus && (
                        c.passed ? (
                          <Check size={12} strokeWidth={2.2} className="text-[var(--sem-positive)]" />
                        ) : (
                          <X size={12} strokeWidth={2.2} className="text-[var(--sem-negative)]" />
                        )
                      )}
                      <span>{c.hidden ? `Hidden #${idx + 1}` : c.label || `Case ${idx + 1}`}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeCase ? (
              activeCase.hidden && !activeCase.passed ? (
                <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                  Hidden edge test failed{activeCase.error ? `: ${activeCase.error}` : ". Check edge cases (empty inputs, duplicates, negative numbers, boundaries)."}
                </div>
              ) : (
                <div className="space-y-2 text-xs font-mono">
                  <div className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">Input</div>
                    <div className="text-[var(--text-main)] whitespace-pre-wrap break-all">
                      {activeCase.input ||
                        (activeCase.stdin != null
                          ? activeCase.stdin
                          : activeCase.ops
                          ? `${JSON.stringify(activeCase.ops)} / ${JSON.stringify(activeCase.args)}`
                          : (harness?.params || [])
                              .map((p, i) => `${p.name} = ${JSON.stringify(activeCase.args?.[i])}`)
                              .join(", "))}
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <div className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-2.5">
                      <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">Expected</div>
                      <div className="text-[var(--text-main)] whitespace-pre-wrap break-all">
                        {fmtVal(activeCase.expected)}
                      </div>
                    </div>
                    {typeof activeCase.passed === "boolean" && (
                      <div
                        className={`rounded-lg border p-2.5 ${
                          activeCase.passed
                            ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)]"
                            : "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)]"
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider opacity-80 mb-1">Your Output</div>
                        <div className="whitespace-pre-wrap break-all">
                          {activeCase.error ? activeCase.error : fmtVal(activeCase.actual)}
                        </div>
                      </div>
                    )}
                  </div>
                  {activeCase.stdout && (
                    <div className="rounded-lg bg-[#141415] border border-white/[0.1] p-2.5 text-[#ededed]">
                      <div className="text-[10px] uppercase tracking-wider text-[#85858b] mb-1">stdout</div>
                      <pre className="whitespace-pre-wrap break-all text-xs">{activeCase.stdout}</pre>
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="text-xs text-[var(--text-muted)]">No test cases loaded.</div>
            )}
          </div>
        )}

        {bottomTab === "simulation" && (
          <CppSimulationPlayer
            events={traces}
            onActiveLineChange={setActiveLine}
            emptyHint="Click Run sample tests to generate live array/list/tree/variable steps from your C++ code. Add TRACE(x) or SIM_ARRAY(...) probes inside loops for frame-by-frame playback!"
          />
        )}

        {bottomTab === "diagnostics" && (
          <div className="space-y-2.5">
            {diags.map((d, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => d.line && setFocusLine(d.line)}
                className="w-full text-left rounded-xl border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] p-3 space-y-1 hover:opacity-90 transition-opacity"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[var(--sem-warn)]">
                  <span>{d.severity.toUpperCase()}{d.line ? ` · Line ${d.line}${d.col ? `:${d.col}` : ""}` : ""}</span>
                  {d.line && <span className="underline">Jump to line</span>}
                </div>
                <div className="text-xs font-mono text-[var(--text-main)]">{d.message}</div>
                {d.tip && <div className="text-xs text-[var(--text-secondary)]">{d.tip}</div>}
              </button>
            ))}
            {result?.rawError && diags.length === 0 && (
              <pre className="rounded-xl bg-[#141415] border border-white/[0.1] p-3 text-xs font-mono text-[#ededed] whitespace-pre-wrap overflow-x-auto">
                {result.rawError}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default CppJudgePanel;
