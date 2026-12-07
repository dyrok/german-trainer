import React, { useState, useEffect, useMemo, useRef, useId } from "react";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Sparkles } from "lucide-react";
import { registerAnimationController } from "../../utils/animationBus.js";

const SPEED_MS = { 0.5: 1200, 1: 650, 2: 320 };

function ArrayOrPtrsCanvas({ ev }) {
  const items = Array.isArray(ev.items) ? ev.items : [];
  const hlSet = new Set(Array.isArray(ev.hl) ? ev.hl : []);
  const ptrEntries = ev.ptrs && typeof ev.ptrs === "object" ? Object.entries(ev.ptrs) : [];

  return (
    <div className="space-y-3">
      {ev.name && (
        <div className="text-[11px] font-mono text-[var(--text-muted)]">
          vector <span className="text-[var(--text-main)] font-medium">{ev.name}</span> ({items.length})
        </div>
      )}
      <div className="flex flex-wrap items-end justify-center gap-2 pt-2">
        {items.map((val, idx) => {
          const isHl = hlSet.has(idx);
          const labelsHere = ptrEntries.filter(([, pIdx]) => pIdx === idx).map(([k]) => k);
          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div className="min-h-[20px] flex flex-wrap justify-center gap-1">
                {labelsHere.map((lbl) => (
                  <span
                    key={lbl}
                    className="studio-keycap studio-keycap-accent h-5 px-1.5 text-[10px] font-mono font-medium"
                  >
                    {lbl}
                  </span>
                ))}
              </div>
              <div
                className={`min-w-[44px] px-2.5 py-2 rounded-lg border font-mono text-xs font-medium text-center tabular-nums transition-colors ${
                  isHl
                    ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white"
                    : "bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-main)]"
                }`}
              >
                {String(val)}
              </div>
              <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">[{idx}]</span>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="text-xs font-mono text-[var(--text-muted)] py-3">[ empty vector ]</div>
        )}
      </div>
    </div>
  );
}

function LinkedListCanvas({ ev }) {
  const nodes = Array.isArray(ev.nodes) ? ev.nodes : [];
  const hlSet = new Set(Array.isArray(ev.hl) ? ev.hl : []);
  const cycleTo = typeof ev.cycleTo === "number" ? ev.cycleTo : -1;

  return (
    <div className="space-y-3">
      {ev.name && (
        <div className="text-[11px] font-mono text-[var(--text-muted)]">
          list <span className="text-[var(--text-main)] font-medium">{ev.name}</span>
        </div>
      )}
      {nodes.length === 0 ? (
        <div className="text-center font-mono text-xs text-[var(--text-muted)] py-4">nullptr (empty list)</div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-2">
          {nodes.map((val, idx) => {
            const isHl = hlSet.has(idx);
            const isCycleTarget = cycleTo === idx;
            return (
              <React.Fragment key={idx}>
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`min-w-[44px] px-3 py-2 rounded-lg border font-mono text-xs font-medium text-center tabular-nums transition-colors ${
                      isHl
                        ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white"
                        : isCycleTarget
                        ? "bg-[var(--sem-warn-soft)] border-[var(--sem-warn-border)] text-[var(--sem-warn)]"
                        : "bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-main)]"
                    }`}
                  >
                    {val}
                  </div>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">#{idx}</span>
                </div>
                {idx < nodes.length - 1 ? (
                  <span className="font-mono text-xs text-[var(--accent-primary-ink)] pb-4">→</span>
                ) : cycleTo >= 0 ? (
                  <span className="rounded-md border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-2 py-0.5 text-[11px] font-mono text-[var(--sem-warn)] mb-4">
                    ↺ loops to #{cycleTo} ({nodes[cycleTo]})
                  </span>
                ) : (
                  <span className="font-mono text-[11px] text-[var(--text-muted)] pb-4">→ nullptr</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TreeCanvas({ ev }) {
  const nodes = Array.isArray(ev.nodes) ? ev.nodes : [];
  const hlVal = ev.hlVal;

  if (nodes.length === 0) {
    return <div className="text-center font-mono text-xs text-[var(--text-muted)] py-6">nullptr (empty tree)</div>;
  }

  // Compute coordinates in level-order indices 0..30 (up to 5 levels, cleanly clipped to visible depth)
  let maxIdx = nodes.length - 1;
  while (maxIdx > 0 && nodes[maxIdx] == null) maxIdx--;
  const depth = Math.min(4, Math.floor(Math.log2(maxIdx + 1)) + 1);
  const W = 440;
  const H = Math.max(120, depth * 54 + 28);

  const pos = [];
  for (let i = 0; i < Math.min(nodes.length, 31); i++) {
    if (nodes[i] == null) {
      pos.push(null);
      continue;
    }
    const lvl = Math.floor(Math.log2(i + 1));
    const idxInLvl = i - ((1 << lvl) - 1);
    const cols = 1 << lvl;
    const x = ((idxInLvl + 0.5) / cols) * W;
    const y = 26 + lvl * 52;
    pos.push({ x, y, val: nodes[i] });
  }

  return (
    <div className="space-y-2">
      {ev.name && (
        <div className="text-[11px] font-mono text-[var(--text-muted)]">
          tree <span className="text-[var(--text-main)] font-medium">{ev.name}</span>
        </div>
      )}
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[460px] mx-auto h-auto">
          {pos.map((p, i) => {
            if (!p || i === 0) return null;
            const par = pos[Math.floor((i - 1) / 2)];
            if (!par) return null;
            return (
              <line
                key={`e-${i}`}
                x1={par.x}
                y1={par.y}
                x2={p.x}
                y2={p.y}
                stroke="var(--border-strong)"
                strokeWidth="1.5"
              />
            );
          })}
          {pos.map((p, i) => {
            if (!p) return null;
            const isHl = hlVal !== null && hlVal !== undefined && p.val === hlVal;
            return (
              <g key={`n-${i}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="15"
                  fill={isHl ? "var(--accent-primary)" : "var(--bg-surface)"}
                  stroke={isHl ? "var(--accent-primary)" : "var(--border-strong)"}
                  strokeWidth="1.5"
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                  fill={isHl ? "#ffffff" : "var(--text-main)"}
                >
                  {p.val}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function GraphCanvas({ ev }) {
  const adj = Array.isArray(ev.adj) ? ev.adj : [];
  const vis = Array.isArray(ev.visited) ? ev.visited : [];
  const active = typeof ev.active === "number" ? ev.active : -1;
  const n = adj.length;
  if (n === 0) return null;

  const W = 320;
  const H = 200;
  const cx = W / 2;
  const cy = H / 2;
  const r = Math.min(cx, cy) - 34;

  const pts = adj.map((_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  const edges = [];
  const seenEdge = new Set();
  adj.forEach((nbrs, u) => {
    (nbrs || []).forEach((v) => {
      const key = u < v ? `${u}-${v}` : `${v}-${u}`;
      if (!seenEdge.has(key) && pts[u] && pts[v]) {
        seenEdge.add(key);
        edges.push([u, v]);
      }
    });
  });

  return (
    <div className="space-y-2">
      {ev.name && (
        <div className="text-[11px] font-mono text-[var(--text-muted)]">
          graph <span className="text-[var(--text-main)] font-medium">{ev.name}</span> ({n} nodes)
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[340px] mx-auto h-auto">
        {edges.map(([u, v], idx) => (
          <line
            key={idx}
            x1={pts[u].x}
            y1={pts[u].y}
            x2={pts[v].x}
            y2={pts[v].y}
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
        ))}
        {pts.map((p, i) => {
          const isAct = i === active;
          const isVis = !!vis[i];
          const fill = isAct
            ? "var(--accent-primary)"
            : isVis
            ? "var(--sem-positive-soft)"
            : "var(--bg-surface)";
          const stroke = isAct
            ? "var(--accent-primary)"
            : isVis
            ? "var(--sem-positive)"
            : "var(--border-strong)";
          const textFill = isAct ? "#ffffff" : isVis ? "var(--sem-positive)" : "var(--text-main)";
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="17" fill={fill} stroke={stroke} strokeWidth="2" />
              <text
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill={textFill}
              >
                {i}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function MapCanvas({ ev }) {
  const entries = Array.isArray(ev.entries) ? ev.entries : [];
  return (
    <div className="space-y-2">
      {ev.name && (
        <div className="text-[11px] font-mono text-[var(--text-muted)]">
          map <span className="text-[var(--text-main)] font-medium">{ev.name}</span>
        </div>
      )}
      {entries.length === 0 ? (
        <div className="text-center font-mono text-xs text-[var(--text-muted)] py-3">{`{ empty map }`}</div>
      ) : (
        <div className="flex flex-wrap gap-2 justify-center">
          {entries.map(([k, v], idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs flex items-center gap-1.5 tabular-nums"
            >
              <span className="text-[var(--accent-primary-ink)] font-medium">{String(k)}</span>
              <span className="text-[var(--text-muted)]">→</span>
              <span className="text-[var(--text-main)]">{String(v)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StackQueueCanvas({ ev }) {
  const items = Array.isArray(ev.items) ? ev.items : [];
  const isStack = ev.kind === "stack";
  return (
    <div className="space-y-2">
      {ev.name && (
        <div className="text-[11px] font-mono text-[var(--text-muted)]">
          {isStack ? "stack" : "queue"} <span className="text-[var(--text-main)] font-medium">{ev.name}</span>
        </div>
      )}
      {items.length === 0 ? (
        <div className="text-center font-mono text-xs text-[var(--text-muted)] py-3">empty</div>
      ) : isStack ? (
        <div className="max-w-[200px] mx-auto flex flex-col-reverse gap-1.5">
          {items.map((v, i) => {
            const isTop = i === items.length - 1;
            return (
              <div
                key={i}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs flex items-center justify-between tabular-nums ${
                  isTop
                    ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white font-medium"
                    : "bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-main)]"
                }`}
              >
                <span>{String(v)}</span>
                {isTop && <span className="text-[10px] opacity-90">top</span>}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span className="text-[10px] font-mono text-[var(--text-muted)] mr-1">front →</span>
          {items.map((v, i) => (
            <div
              key={i}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs tabular-nums ${
                i === 0
                  ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white font-medium"
                  : "bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-main)]"
              }`}
            >
              {String(v)}
            </div>
          ))}
          <span className="text-[10px] font-mono text-[var(--text-muted)] ml-1">← back</span>
        </div>
      )}
    </div>
  );
}

export const CppSimulationPlayer = React.memo(function CppSimulationPlayer({
  events = [],
  onActiveLineChange,
  emptyHint = "Run your C++ code or insert TRACE(x) / SIM_ARRAY(...) probes to step through live execution.",
}) {
  const busId = useId();
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const safeIdx = Math.min(stepIdx, Math.max(0, events.length - 1));
  const cur = events[safeIdx] || null;

  const stateRef = useRef({ playing, stepIdx: safeIdx, total: events.length, speed });
  stateRef.current = { playing, stepIdx: safeIdx, total: events.length, speed };

  useEffect(() => {
    return registerAnimationController(`cpp:${busId}`, {
      kind: "cpp",
      priority: 25,
      isVisible: () => stateRef.current.total > 0,
      getState: () => {
        const s = stateRef.current;
        if (!s.total) return null;
        return { kind: "cpp", playing: s.playing, step: s.stepIdx, total: s.total, speed: s.speed };
      },
      control: ({ action, step, speed: nextSpeed } = {}) => {
        const s = stateRef.current;
        if (!s.total) return { ok: false, error: "Run a C++ simulation first to animate steps." };
        let nextPlaying = s.playing;
        let nextStep = s.stepIdx;
        let outSpeed = s.speed;

        if (nextSpeed === 0.5 || nextSpeed === 1 || nextSpeed === 2) {
          outSpeed = nextSpeed;
          setSpeed(nextSpeed);
        }
        switch (action) {
          case "play":
            if (s.stepIdx >= s.total - 1) {
              nextStep = 0;
              setStepIdx(0);
            }
            nextPlaying = true;
            setPlaying(true);
            break;
          case "pause":
            nextPlaying = false;
            setPlaying(false);
            break;
          case "toggle":
            if (s.stepIdx >= s.total - 1) {
              nextStep = 0;
              setStepIdx(0);
              nextPlaying = true;
              setPlaying(true);
            } else {
              nextPlaying = !s.playing;
              setPlaying(nextPlaying);
            }
            break;
          case "step_next":
            nextPlaying = false;
            nextStep = Math.min(s.total - 1, s.stepIdx + 1);
            setPlaying(false);
            setStepIdx(nextStep);
            break;
          case "step_prev":
            nextPlaying = false;
            nextStep = Math.max(0, s.stepIdx - 1);
            setPlaying(false);
            setStepIdx(nextStep);
            break;
          case "reset":
            nextPlaying = false;
            nextStep = 0;
            setPlaying(false);
            setStepIdx(0);
            break;
          case "seek":
            nextPlaying = false;
            nextStep = Math.max(0, Math.min(s.total - 1, Number(step) || 0));
            setPlaying(false);
            setStepIdx(nextStep);
            break;
          default:
            return { ok: false, error: "Unsupported animation action." };
        }
        return { ok: true, kind: "cpp", playing: nextPlaying, step: nextStep, total: s.total, speed: outSpeed };
      },
    });
  }, [busId]);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(events.length > 1);
  }, [events]);

  useEffect(() => {
    if (!playing || events.length <= 1) return;
    if (stepIdx >= events.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((i) => Math.min(events.length - 1, i + 1));
    }, SPEED_MS[speed] || 650);
    return () => clearTimeout(timer);
  }, [playing, stepIdx, events.length, speed]);

  useEffect(() => {
    onActiveLineChange && onActiveLineChange(cur?.line || null);
  }, [cur, onActiveLineChange]);

  // Merge prior variable watches up to safeIdx so TRACE variables stay visible across steps
  const mergedVars = useMemo(() => {
    const out = {};
    for (let i = 0; i <= safeIdx && i < events.length; i++) {
      const ev = events[i];
      if (ev?.vars && typeof ev.vars === "object") {
        Object.assign(out, ev.vars);
      }
      if (ev?.ptrs && typeof ev.ptrs === "object") {
        Object.assign(out, ev.ptrs);
      }
    }
    return out;
  }, [events, safeIdx]);

  if (!events.length) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-6 text-center space-y-2">
        <Sparkles size={18} strokeWidth={1.5} className="mx-auto text-[var(--accent-primary-ink)]" />
        <div className="text-xs text-[var(--text-secondary)] max-w-[46ch] mx-auto leading-relaxed">
          {emptyHint}
        </div>
      </div>
    );
  }

  return (
    <div
      data-mentor-target="cpp-sim-player"
      className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-4"
    >
      {/* Transport Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-mentor-target="viz-play-pause"
            onClick={() => {
              if (safeIdx >= events.length - 1) {
                setStepIdx(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            className="duo-btn inline-flex items-center gap-1.5 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] h-8 px-3 text-xs font-medium"
          >
            {playing ? <Pause size={13} strokeWidth={1.5} /> : <Play size={13} strokeWidth={1.5} />}
            {playing ? "Pause" : safeIdx >= events.length - 1 ? "Replay" : "Play"}
          </button>
          <button
            type="button"
            data-mentor-target="viz-step-prev"
            disabled={safeIdx <= 0}
            onClick={() => { setPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }}
            aria-label="Previous trace step"
            className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-40"
          >
            <SkipBack size={13} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            data-mentor-target="viz-step-next"
            disabled={safeIdx >= events.length - 1}
            onClick={() => { setPlaying(false); setStepIdx((i) => Math.min(events.length - 1, i + 1)); }}
            aria-label="Next trace step"
            className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-40"
          >
            <SkipForward size={13} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            data-mentor-target="viz-reset"
            onClick={() => { setPlaying(false); setStepIdx(0); }}
            aria-label="Reset trace"
            className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)]"
          >
            <RotateCcw size={13} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-0.5 text-[11px] font-mono">
            {[0.5, 1, 2].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`px-2 py-0.5 rounded-md transition-colors ${
                  speed === sp
                    ? "bg-[var(--accent-primary)] text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
            {safeIdx + 1}/{events.length}
          </span>
        </div>
      </div>

      {/* Scrubber */}
      {events.length > 1 && (
        <input
          type="range"
          min={0}
          max={events.length - 1}
          value={safeIdx}
          onChange={(e) => {
            setPlaying(false);
            setStepIdx(Number(e.target.value));
          }}
          aria-label="Simulation frame scrubber"
          className="w-full accent-[var(--accent-primary)]"
        />
      )}

      {/* Visual Stage */}
      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-4 min-h-[140px] flex flex-col justify-center">
        {(cur?.kind === "array" || cur?.kind === "ptrs") && <ArrayOrPtrsCanvas ev={cur} />}
        {cur?.kind === "list" && <LinkedListCanvas ev={cur} />}
        {cur?.kind === "tree" && <TreeCanvas ev={cur} />}
        {cur?.kind === "graph" && <GraphCanvas ev={cur} />}
        {cur?.kind === "map" && <MapCanvas ev={cur} />}
        {(cur?.kind === "stack" || cur?.kind === "queue") && <StackQueueCanvas ev={cur} />}
        {(cur?.kind === "vars" || cur?.kind === "step" || !cur?.kind) && (
          <div className="text-center font-mono text-xs text-[var(--text-secondary)] py-4">
            {cur?.note || `Line ${cur?.line || "?"} variable snapshot`}
          </div>
        )}
      </div>

      {/* Live Variable Watch Chips */}
      {Object.keys(mergedVars).length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(mergedVars).map(([k, v]) => (
            <span key={k} className="studio-keycap h-6 px-2 text-[11px] font-mono gap-1">
              <span className="text-[var(--text-muted)]">{k}:</span>
              <span className="text-[var(--text-main)] font-medium">{JSON.stringify(v)}</span>
            </span>
          ))}
        </div>
      )}

      {/* Active Line + Narration */}
      <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2.5 flex items-start justify-between gap-3 text-xs">
        <span className="text-[var(--text-main)] font-medium leading-snug">
          {cur?.note || (cur?.kind === "vars" ? "Updated variable watch" : "Simulation checkpoint")}
        </span>
        {cur?.line && (
          <span className="shrink-0 font-mono text-[11px] text-[var(--accent-primary-ink)] tabular-nums">
            Line {cur.line}
          </span>
        )}
      </div>
    </div>
  );
});

export default CppSimulationPlayer;
