import React, { useState, useEffect, useCallback } from "react";
import { Play, Terminal, Sparkles, AlertCircle, Loader2, Code2, BookOpen, MessageCircle } from "lucide-react";
import { CPP_SIMULATION_PRESETS } from "../../data/cppBossLabs.js";
import { runCppCode, loadCodeDraft, saveCodeDraft, clearCodeDraft } from "../../utils/cppLabApi.js";
import { CppCodeEditor } from "./CppCodeEditor.jsx";
import { CppSimulationPlayer } from "./CppSimulationPlayer.jsx";
import { JudgeServerBanner } from "./JudgeServerBanner.jsx";
import { DuoBtn } from "../duolingo/Mascot.jsx";

const MACRO_GUIDE = [
  { sig: 'SIM_ARRAY("name", vec, {idx}, "note")', desc: "Animate a 1D vector with highlighted locker indices." },
  { sig: 'SIM_PTRS("name", vec, {{"L", l}, {"R", r}}, {l, r}, "note")', desc: "Attach named pointers above array elements." },
  { sig: 'SIM_LIST("name", head, hlIdx, "note")', desc: "Trace ListNode* or SinglyLinkedListNode* chains (detects cycles)." },
  { sig: 'SIM_TREE("name", root, hlVal, "note")', desc: "Draw TreeNode* or Node* binary tree snapshots." },
  { sig: 'SIM_STACK("st", st, "note") / SIM_QUEUE("q", q, "note")', desc: "Snapshot std::stack or std::queue state." },
  { sig: 'SIM_MAP("mp", mp, "note") / SIM_GRAPH("g", adj, vis, u, "note")', desc: "Visualize unordered_map buckets or BFS/DFS graph waves." },
  { sig: "TRACE(a, b, ...)", desc: "Watch up to 4 live variables alongside the active source line." },
];

export const CppLabWorkbench = React.memo(function CppLabWorkbench({
  playSfx,
  onAskAI,
  initialPresetId = null,
  onClearInitialPreset,
}) {
  const [presetId, setPresetId] = useState(() => {
    if (initialPresetId && CPP_SIMULATION_PRESETS.some((p) => p.id === initialPresetId)) {
      return initialPresetId;
    }
    return CPP_SIMULATION_PRESETS[0].id;
  });
  const preset = CPP_SIMULATION_PRESETS.find((p) => p.id === presetId) || CPP_SIMULATION_PRESETS[0];

  const [code, setCode] = useState(() => loadCodeDraft(`lab_${preset.id}`, preset.code));
  const [stdin, setStdin] = useState(preset.stdin || "");
  const [running, setRunning] = useState(false);
  const [res, setRes] = useState(null);
  const [rightTab, setRightTab] = useState("simulation"); // simulation | output | macros
  const [activeLine, setActiveLine] = useState(null);
  const [focusLine, setFocusLine] = useState(null);

  useEffect(() => {
    if (!initialPresetId) return;
    const match = CPP_SIMULATION_PRESETS.find((p) => p.id === initialPresetId);
    if (match) {
      setPresetId(match.id);
      setCode(loadCodeDraft(`lab_${match.id}`, match.code));
      setStdin(match.stdin || "");
      setRes(null);
      setActiveLine(null);
    }
    onClearInitialPreset && onClearInitialPreset();
  }, [initialPresetId, onClearInitialPreset]);

  const selectPreset = (nextPreset) => {
    playSfx && playSfx("tap");
    setPresetId(nextPreset.id);
    setCode(loadCodeDraft(`lab_${nextPreset.id}`, nextPreset.code));
    setStdin(nextPreset.stdin || "");
    setRes(null);
    setActiveLine(null);
  };

  const handleCodeChange = useCallback(
    (next) => {
      setCode(next);
      saveCodeDraft(`lab_${presetId}`, next);
    },
    [presetId]
  );

  const handleReset = useCallback(() => {
    clearCodeDraft(`lab_${presetId}`);
    setCode(preset.code);
    setStdin(preset.stdin || "");
    setActiveLine(null);
    setRes(null);
  }, [presetId, preset]);

  const handleRun = useCallback(async () => {
    playSfx && playSfx("tap");
    setRunning(true);
    setActiveLine(null);
    const r = await runCppCode({ code, stdin, simulate: true });
    setRes(r);
    setRunning(false);
    if (!r.compileOk || r.diagnostics?.length) {
      setRightTab("output");
      playSfx && playSfx("wrong");
    } else if ((r.traceEvents || []).length > 0) {
      setRightTab("simulation");
      playSfx && playSfx("correct");
    } else {
      setRightTab("output");
      playSfx && playSfx("tap");
    }
  }, [code, stdin, playSfx]);

  const diags = res?.diagnostics || [];
  const traces = res?.traceEvents || [];

  return (
    <div className="space-y-4 pb-8">
      {/* Header Card */}
      <div className="studio-card p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent-primary-ink)]">
              <Terminal size={14} strokeWidth={1.5} /> C++17 Live Compiler &amp; Simulation Lab
            </div>
            <h2 className="font-studio text-2xl font-medium text-[var(--text-main)] mt-1">
              {preset.title}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">{preset.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onAskAI && (
              <button
                type="button"
                onClick={() =>
                  onAskAI(
                    `Explain this C++17 sandbox program (${preset.title}) line-by-line in plain English:\n\`\`\`cpp\n${code}\n\`\`\`${res && !res.ok && res.stderr ? `\nError seen: ${res.stderr.slice(0, 220)}` : ""}`
                  )
                }
                className="duo-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] h-9 px-3 text-xs font-medium text-[var(--accent-primary-ink)]"
              >
                <MessageCircle size={14} strokeWidth={1.5} /> Ask Byte
              </button>
            )}
            <DuoBtn data-mentor-target="cpp-run-btn" variant="primary" size="md" disabled={running} onClick={handleRun}>
              {running ? <Loader2 size={16} strokeWidth={1.5} className="animate-spin" /> : <Play size={16} strokeWidth={1.5} />}
              {running ? "Compiling…" : "Compile & Simulate"}
            </DuoBtn>
          </div>
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          Pick any sample below, click <strong className="text-[var(--text-main)]">Compile &amp; Simulate</strong>, and step through live memory and pointers without setup.
        </p>

        {/* Preset Strip */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {CPP_SIMULATION_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(p)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                p.id === presetId
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                  : "border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-main)]"
              }`}
            >
              <span className="font-mono text-[10px] opacity-70 mr-1.5">{p.category}</span>
              {p.title}
            </button>
          ))}
        </div>
      </div>

      <JudgeServerBanner />

      {/* Main Split Workbench */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        <div data-mentor-target="cpp-editor" className="lg:col-span-6 space-y-3">
          <CppCodeEditor
            value={code}
            onChange={handleCodeChange}
            onRun={handleRun}
            onReset={handleReset}
            activeLine={activeLine}
            diagnostics={diags}
            focusLine={focusLine}
            height="380px"
            showProbes={true}
            label="main.cpp"
          />

          <div className="studio-card p-3.5 space-y-2">
            <label htmlFor="cpplab-stdin" className="block text-xs font-mono text-[var(--text-muted)]">
              Standard Input (stdin)
            </label>
            <textarea
              id="cpplab-stdin"
              rows={2}
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              placeholder="Optional cin input lines..."
              className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-2.5 text-xs font-mono text-[var(--text-main)]"
            />
          </div>
        </div>

        <div className="lg:col-span-6 studio-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-2.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setRightTab("simulation")}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg font-medium transition-colors ${
                  rightTab === "simulation"
                    ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)] border border-[var(--accent-primary-border)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Sparkles size={13} strokeWidth={1.5} /> Simulation ({traces.length})
              </button>
              <button
                type="button"
                onClick={() => setRightTab("output")}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg font-medium transition-colors ${
                  rightTab === "output"
                    ? "bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-strong)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Code2 size={13} strokeWidth={1.5} /> Output &amp; Errors
              </button>
              <button
                type="button"
                onClick={() => setRightTab("macros")}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg font-medium transition-colors ${
                  rightTab === "macros"
                    ? "bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-strong)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <BookOpen size={13} strokeWidth={1.5} /> Probe Guide
              </button>
            </div>

            {res && (
              <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                {res.compileMs || 0}ms compile · {res.runtimeMs || 0}ms run
              </span>
            )}
          </div>

          {rightTab === "simulation" && (
            <CppSimulationPlayer
              events={traces}
              onActiveLineChange={setActiveLine}
              emptyHint='Press "Compile & Simulate" (or Ctrl/Cmd+Enter) to compile C++17 via Rust and step through live data structures.'
            />
          )}

          {rightTab === "output" && (
            <div className="space-y-3">
              {!res && (
                <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-6 text-center text-xs text-[var(--text-muted)]">
                  No run yet. Click Compile &amp; Simulate to inspect stdout, runtime, and diagnostics.
                </div>
              )}

              {res && (
                <>
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium flex items-center justify-between ${
                      res.ok
                        ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                        : "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]"
                    }`}
                  >
                    <span>
                      {res.networkError
                        ? "Judge Offline"
                        : res.ok
                        ? "Compiled & Exited Cleanly (0)"
                        : res.timedOut
                        ? "Time Limit Exceeded"
                        : !res.compileOk
                        ? "Compile Error"
                        : `Exited (${res.exitCode ?? "signal"})`}
                    </span>
                    <span className="font-mono text-[11px]">{traces.length} trace events</span>
                  </div>

                  {diags.map((d, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => d.line && setFocusLine(d.line)}
                      className="w-full text-left rounded-xl border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs font-mono text-[var(--sem-warn)]">
                        <span className="inline-flex items-center gap-1.5">
                          <AlertCircle size={13} strokeWidth={1.75} />
                          Line {d.line || "?"}{d.col ? `:${d.col}` : ""}
                        </span>
                        {d.line && <span className="underline">Jump</span>}
                      </div>
                      <div className="text-xs font-mono text-[var(--text-main)]">{d.message}</div>
                      {d.tip && <div className="text-xs text-[var(--text-secondary)]">{d.tip}</div>}
                    </button>
                  ))}

                  {res.stdout && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">stdout</div>
                      <pre className="rounded-xl bg-[#141415] border border-white/[0.1] p-3.5 text-xs font-mono text-[#ededed] whitespace-pre-wrap overflow-x-auto">
                        {res.stdout}
                      </pre>
                    </div>
                  )}

                  {res.stderr && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">stderr</div>
                      <pre className="rounded-xl bg-[#141415] border border-white/[0.1] p-3.5 text-xs font-mono text-[#f47c54] whitespace-pre-wrap overflow-x-auto">
                        {res.stderr}
                      </pre>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {rightTab === "macros" && (
            <div className="space-y-2.5">
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Drop any probe anywhere in your C++17 code — each call emits a live JSON frame synced to the exact source line:
              </p>
              <div className="space-y-2">
                {MACRO_GUIDE.map((m) => (
                  <div
                    key={m.sig}
                    className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3 space-y-1"
                  >
                    <code className="block text-xs font-mono text-[var(--accent-primary-ink)] break-all">
                      {m.sig}
                    </code>
                    <div className="text-xs text-[var(--text-secondary)]">{m.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default CppLabWorkbench;
