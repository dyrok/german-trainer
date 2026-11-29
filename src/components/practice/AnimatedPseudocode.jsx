import React, { useState, useEffect } from "react";
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from "lucide-react";
import { CppLine } from "../duolingo/CppCode.jsx";

/**
 * Interactive Hint 2 player: renders numbered pseudocode with active-line highlight,
 * visual data strip, live variable readouts, and step narration controls.
 */
export function AnimatedPseudocode({ pseudo = [], trace }) {
  const steps = trace?.steps || [];
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [trace?.input]);

  useEffect(() => {
    if (!playing || steps.length <= 1) return;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((i) => Math.min(steps.length - 1, i + 1)), 900);
    return () => clearTimeout(t);
  }, [playing, stepIdx, steps.length]);

  const cur = steps[stepIdx] || { line: 0, hl: [], vars: {}, note: "" };
  const items = trace?.items || [];
  const kind = trace?.kind || "array";

  return (
    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-mono text-[var(--accent-primary-ink)]">
            Interactive C++17 dry-run
          </span>
          {trace?.input && (
            <div className="text-xs font-mono text-[var(--text-secondary)] mt-0.5 tabular-nums">
              Input: {trace.input}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= steps.length - 1) {
                setStepIdx(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            className="duo-btn inline-flex items-center gap-1.5 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] h-8 px-3 text-xs font-medium"
          >
            {playing ? <Pause size={14} strokeWidth={1.5} /> : <Play size={14} strokeWidth={1.5} />}
            {playing ? "Pause" : stepIdx >= steps.length - 1 ? "Replay" : "Play"}
          </button>
          <button
            type="button"
            disabled={stepIdx <= 0}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            aria-label="Step back"
            className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-main)] disabled:opacity-40 transition-colors"
          >
            <SkipBack size={14} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            disabled={stepIdx >= steps.length - 1}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            aria-label="Step forward"
            className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-main)] disabled:opacity-40 transition-colors"
          >
            <SkipForward size={14} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset trace"
            className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors"
          >
            <RotateCcw size={14} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        {/* Pseudocode lines */}
        <div className="md:col-span-6 rounded-xl bg-[#141415] border border-white/[0.1] p-3 font-mono text-xs overflow-x-auto space-y-1">
          {pseudo.map((line, i) => {
            const active = cur.line === i;
            return (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-md px-2 py-1 transition-colors ${
                  active
                    ? "bg-[#f06438]/15 border-l-2 border-[#f06438]"
                    : "border-l-2 border-transparent opacity-80"
                }`}
              >
                <span className="text-[11px] text-[#85858b] w-4 shrink-0 tabular-nums">{i + 1}</span>
                <CppLine code={line} className="whitespace-pre-wrap break-words leading-snug" />
              </div>
            );
          })}
        </div>

        {/* Visual Data Strip + Vars + Narration */}
        <div className="md:col-span-6 flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4">
          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {items.map((tok, idx) => {
                const isHl = (cur.hl || []).includes(idx);
                return (
                  <React.Fragment key={idx}>
                    <div
                      className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-medium tabular-nums transition-colors ${
                        isHl
                          ? "bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]"
                          : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                      }`}
                    >
                      {tok}
                    </div>
                    {kind === "list" && idx < items.length - 1 && (
                      <span className="font-mono text-xs text-[var(--text-muted)]">→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {cur.vars && Object.keys(cur.vars).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(cur.vars).map(([k, v]) => (
                <span
                  key={k}
                  className="studio-keycap h-6 px-2 text-[11px] font-medium gap-1"
                >
                  <span className="text-[var(--text-muted)]">{k}:</span>
                  <span className="text-[var(--text-main)]">{String(v)}</span>
                </span>
              ))}
            </div>
          )}

          <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-soft)] px-3 py-2 text-xs text-[var(--text-main)] space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--accent-primary-ink)] tabular-nums">
              <span>Trace step</span>
              <span>
                {stepIdx + 1}/{steps.length}
              </span>
            </div>
            <div className="text-xs font-medium leading-snug text-[var(--text-secondary)]">{cur.note}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
