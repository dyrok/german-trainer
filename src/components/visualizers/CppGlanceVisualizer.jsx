import React, { useState } from "react";
import { Eye, Sparkles } from "lucide-react";
import { VizShell, useFramePlayer } from "./VizShell.jsx";
import { CppLine } from "../duolingo/CppCode.jsx";

const GLANCE_PSEUDO = {
  basics: [
    "vector<int> nums = {4, 7, 2};",
    "int sum = 0;",
    "for (int x : nums)",
    "  sum += x;",
    "return sum;",
  ],
  refs: [
    "void addTen(int& score) { score += 10; }",
    "ListNode* nxt = cur->next;",
    "// '&' = nickname to same box (zero copy!)",
    "// '->' = follow arrow to next node",
  ],
  glance: [
    "unordered_map<int, int> seen;",
    "for (int i = 0; i < (int)nums.size(); ++i) {",
    "  int need = target - nums[i];",
    "  if (seen.count(need)) return {seen[need], i};",
    "  seen[nums[i]] = i;",
    "}",
  ],
};

function genCppGlanceFrames(mode, xray) {
  if (mode === "basics") {
    return [
      {
        activeLine: 0,
        boxes: [4, 7, 2],
        activeBox: -1,
        sum: "?",
        x: "-",
        vars: { container: "vector<int>", size: 3 },
        msg: "Line 1 makes three numbered lockers holding 4, 7, and 2.",
      },
      {
        activeLine: 1,
        boxes: [4, 7, 2],
        activeBox: -1,
        sum: 0,
        x: "-",
        vars: { sum: 0 },
        msg: "Line 2 sets the empty total jar sum to 0.",
      },
      {
        activeLine: 3,
        boxes: [4, 7, 2],
        activeBox: 0,
        sum: 4,
        x: 4,
        vars: { x: 4, sum: 4 },
        msg: "Read first value 4 from locker 0. Add 4 to make sum 4.",
      },
      {
        activeLine: 3,
        boxes: [4, 7, 2],
        activeBox: 1,
        sum: 11,
        x: 7,
        vars: { x: 7, sum: 11 },
        msg: "Read next value 7 from locker 1. Add 7 to make sum 11.",
      },
      {
        activeLine: 3,
        boxes: [4, 7, 2],
        activeBox: 2,
        sum: 13,
        x: 2,
        vars: { x: 2, sum: 13 },
        msg: "Read last value 2 from locker 2. Add 2 to make sum 13.",
      },
      {
        activeLine: 4,
        boxes: [4, 7, 2],
        activeBox: -1,
        sum: 13,
        x: "done",
        vars: { return: 13 },
        msg: "Line 5 returns the final total sum 13.",
      },
    ];
  }

  if (mode === "refs") {
    return [
      {
        activeLine: 0,
        refVal: 50,
        arrowFrom: "cur",
        arrowTarget: "Node(20)",
        vars: { score: 50, nickname: "&score" },
        msg: "The & symbol makes score a direct nickname to the original variable with zero copies.",
      },
      {
        activeLine: 0,
        refVal: 60,
        arrowFrom: "cur",
        arrowTarget: "Node(20)",
        vars: { score: 60, originalChanged: "YES" },
        msg: "Add 10 to change the original variable from 50 to 60 in O(1) time.",
      },
      {
        activeLine: 1,
        refVal: 60,
        arrowFrom: "cur->next",
        arrowTarget: "Node(30)",
        vars: { "cur->val": 20, "cur->next": "30" },
        msg: "Follow the -> arrow from cur to read the next connected node.",
      },
    ];
  }

  // 5-Second Code Glancing X-Ray — 3 steps so Play / Prev / Next scrub naturally
  return [
    {
      activeLine: 0,
      glanceLens: "container",
      vars: { speed: "O(1) lookup", role: "Remember seen numbers" },
      msg: "Step 1 · Spot the Container: Look at Line 1. unordered_map<int, int> seen stores value-to-index pairs for O(1) lookup.",
    },
    {
      activeLine: 1,
      glanceLens: "loop",
      vars: { loops: "1 single loop", complexity: "O(n) linear" },
      msg: "Step 2 · Spot the Loop Speed: Check the loop count. One for loop runs in fast O(n) linear time.",
    },
    {
      activeLine: 3,
      glanceLens: "returnStmt",
      vars: { output: "{seen[need], i}", earlyExit: "Returns right away" },
      msg: "Step 3 · Spot the Win Condition: Read the return line. Return both indices immediately when need appears in seen.",
    },
  ];
}

const XRAY_LENS_INDEX = { container: 0, loop: 1, returnStmt: 2 };

/**
 * Unit 0 Beginner C++ Basics & 5-Second Code Glancing Visualizer.
 */
export function CppGlanceViz({ initialMode = "basics" }) {
  const [mode, setMode] = useState(
    initialMode === "refs" || initialMode === "glance" ? initialMode : "basics"
  );

  const player = useFramePlayer(() => genCppGlanceFrames(mode), [mode]);
  const f = player.frame;

  return (
    <VizShell
      title="C++ Basics & Code Glancing"
      subtitle="Zero-jargon C++ primer: boxes, shortcuts (& / ->) and 5-second code X-Ray"
      tabs={[
        ["basics", "C++ in 60s"],
        ["refs", "& vs -> Arrows"],
        ["glance", "5-Sec Code Glance"],
      ]}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode === "glance" ? (
          <div className="flex flex-wrap gap-1.5 w-full">
            {[
              ["container", "1. Spot Container"],
              ["loop", "2. Spot Loop Speed"],
              ["returnStmt", "3. Spot Return"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => player.jumpTo(XRAY_LENS_INDEX[id])}
                className={`inline-flex items-center gap-1 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-all ${
                  f.glanceLens === id
                    ? "border-[var(--sem-positive)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                    : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                <Eye size={13} /> {label}
              </button>
            ))}
          </div>
        ) : null
      }
      player={player}
      pseudocode={GLANCE_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={
        mode === "basics"
          ? [["vector<int>", "Growable array"], ["for (int x : v)", "Auto visit all"]]
          : mode === "refs"
          ? [["int& x", "No copy nickname"], ["p->next", "Follow arrow"]]
          : [["Scan time", "~5 seconds"], ["Scan order", "Container -> Loop -> Return"]]
      }
      howItClicks={
        <p>
          Read unfamiliar C++ functions in three quick jumps. Spot the Container first, count the Loops second, and check
          the Return line last.
        </p>
      }
    >
      {mode === "basics" && (
        <div className="space-y-4">
          <div className="text-center text-xs font-bold text-[var(--text-muted)]">
            <span className="font-mono text-[var(--text-main)]">vector&lt;int&gt; nums</span> = numbered lockers
          </div>
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {(f.boxes || []).map((val, i) => {
              const active = f.activeBox === i;
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-14 h-14 rounded-2xl border-2 font-mono text-lg font-black flex items-center justify-center transition-all ${
                      active
                        ? "border-[var(--sem-positive)] bg-[var(--sem-positive)] text-white scale-110 shadow-lg"
                        : "border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-main)]"
                    }`}
                  >
                    {val}
                  </div>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">nums[{i}]</span>
                </div>
              );
            })}
            <div className="px-2 font-black text-[var(--text-muted)]">→</div>
            <div className="flex flex-col items-center gap-1">
              <div className="min-w-[74px] h-14 rounded-2xl border-2 border-[var(--sem-info)] bg-[var(--sem-info-soft)] px-3 flex flex-col items-center justify-center">
                <span className="text-[9px] font-black uppercase text-[var(--sem-info)]">sum</span>
                <span className="font-mono text-lg font-black text-[var(--text-main)]">{f.sum}</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">jar</span>
            </div>
          </div>
        </div>
      )}

      {mode === "refs" && (
        <div className="grid sm:grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl border-2 border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] p-3 space-y-1.5">
            <div className="text-[11px] font-black uppercase text-[var(--sem-positive)]">
              &amp; Reference = Same Box
            </div>
            <div className="font-mono text-2xl font-black text-[var(--text-main)]">{f.refVal}</div>
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
              Changes directly, 0 extra copies
            </div>
          </div>
          <div className="rounded-2xl border-2 border-[var(--sem-info-border)] bg-[var(--sem-info-soft)] p-3 space-y-1.5">
            <div className="text-[11px] font-black uppercase text-[var(--sem-info)]">
              -&gt; Arrow = Follow Pointer
            </div>
            <div className="font-mono text-sm font-black text-[var(--text-main)] pt-1">
              {f.arrowFrom || "cur"} ──► {f.arrowTarget}
            </div>
            <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
              &quot;Open the box cur points to&quot;
            </div>
          </div>
        </div>
      )}

      {mode === "glance" && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#141415] p-3.5 space-y-1 font-mono text-xs overflow-x-auto">
          <div className="flex items-center gap-1.5 text-[10px] font-sans font-extrabold uppercase tracking-wider text-sky-300 mb-2">
            <Sparkles size={12} /> X-Ray Highlighted Line
          </div>
          {GLANCE_PSEUDO.glance.map((line, i) => {
            const lit = f.activeLine === i;
            return (
              <div
                key={i}
                className={`rounded-lg px-2.5 py-1 transition-all whitespace-pre ${
                  lit ? "bg-[var(--sem-positive)]/25 border-l-4 border-[var(--sem-positive)]" : "opacity-55 border-l-4 border-transparent"
                }`}
              >
                <CppLine code={line} />
              </div>
            );
          })}
        </div>
      )}
    </VizShell>
  );
}
