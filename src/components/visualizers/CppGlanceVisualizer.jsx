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
        arrowTarget: "Node(20)",
        vars: { score: 50, nickname: "&score" },
        msg: "The & symbol makes score a direct nickname to the original variable with zero copies.",
      },
      {
        activeLine: 0,
        refVal: 60,
        arrowTarget: "Node(20)",
        vars: { score: 60, originalChanged: "YES" },
        msg: "Add 10 to change the original variable from 50 to 60 in O(1) time.",
      },
      {
        activeLine: 1,
        refVal: 60,
        arrowTarget: "Node(30)",
        vars: { "cur->val": 20, "cur->next": "30" },
        msg: "Follow the -> arrow from cur to read the next connected node.",
      },
    ];
  }

  // 5-Second Code Glancing X-Ray
  const lensInfo = {
    container: {
      line: 0,
      badge: "Step 1 · Spot the Container",
      explain: "Look at Line 1. unordered_map<int, int> seen stores value-to-index pairs for O(1) lookup.",
      vars: { speed: "O(1) lookup", role: "Remember seen numbers" },
    },
    loop: {
      line: 1,
      badge: "Step 2 · Spot the Loop Speed",
      explain: "Check the loop count. One for loop runs in fast O(n) linear time.",
      vars: { loops: "1 single loop", complexity: "O(n) linear" },
    },
    returnStmt: {
      line: 3,
      badge: "Step 3 · Spot the Win Condition",
      explain: "Read the return line. Return both indices immediately when need appears in seen.",
      vars: { output: "{seen[need], i}", earlyExit: "Returns right away" },
    },
  }[xray] || {
    line: 0,
    badge: "5-Second X-Ray Scan",
    explain: "Select any X-Ray button below to read C++ code in three fast jumps.",
    vars: {},
  };

  return [
    {
      activeLine: lensInfo.line,
      glanceLens: xray,
      vars: lensInfo.vars,
      msg: `${lensInfo.badge}: ${lensInfo.explain}`,
    },
  ];
}

/**
 * Unit 0 Beginner C++ Basics & 5-Second Code Glancing Visualizer.
 */
export function CppGlanceViz({ initialMode = "basics" }) {
  const [mode, setMode] = useState(
    initialMode === "refs" || initialMode === "glance" ? initialMode : "basics"
  );
  const [xray, setXray] = useState("container");

  const player = useFramePlayer(() => genCppGlanceFrames(mode, xray), [mode, xray]);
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
                onClick={() => setXray(id)}
                className={`inline-flex items-center gap-1 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-all ${
                  xray === id
                    ? "border-[#58CC02] bg-emerald-50 dark:bg-emerald-950/50 text-[#46A302] dark:text-[#89E219]"
                    : "border-stone-200 dark:border-[#2B3F4A] bg-white dark:bg-[#1B2B33] text-stone-600 dark:text-slate-300"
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
          <div className="text-center text-xs font-bold text-stone-400">
            <span className="font-mono text-stone-700 dark:text-slate-200">vector&lt;int&gt; nums</span> = numbered lockers
          </div>
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {(f.boxes || []).map((val, i) => {
              const active = f.activeBox === i;
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-14 h-14 rounded-2xl border-2 font-mono text-lg font-black flex items-center justify-center transition-all ${
                      active
                        ? "border-[#58CC02] bg-[#58CC02] text-white scale-110 shadow-lg"
                        : "border-stone-200 dark:border-[#2B3F4A] bg-stone-50 dark:bg-[#131F24] text-stone-800 dark:text-white"
                    }`}
                  >
                    {val}
                  </div>
                  <span className="text-[10px] font-mono text-stone-400">nums[{i}]</span>
                </div>
              );
            })}
            <div className="px-2 font-black text-stone-400">→</div>
            <div className="flex flex-col items-center gap-1">
              <div className="min-w-[74px] h-14 rounded-2xl border-2 border-[#1CB0F6] bg-sky-50 dark:bg-sky-950/50 px-3 flex flex-col items-center justify-center">
                <span className="text-[9px] font-black uppercase text-[#1899D6]">sum</span>
                <span className="font-mono text-lg font-black text-sky-900 dark:text-sky-100">{f.sum}</span>
              </div>
              <span className="text-[10px] font-mono text-stone-400">jar</span>
            </div>
          </div>
        </div>
      )}

      {mode === "refs" && (
        <div className="grid sm:grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 space-y-1.5">
            <div className="text-[11px] font-black uppercase text-[#46A302] dark:text-[#89E219]">
              &amp; Reference = Same Box
            </div>
            <div className="font-mono text-2xl font-black text-stone-800 dark:text-white">{f.refVal}</div>
            <div className="text-[11px] font-semibold text-stone-500 dark:text-slate-300">
              Changes directly, 0 extra copies
            </div>
          </div>
          <div className="rounded-2xl border-2 border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 space-y-1.5">
            <div className="text-[11px] font-black uppercase text-[#1899D6] dark:text-sky-300">
              -&gt; Arrow = Follow Pointer
            </div>
            <div className="font-mono text-sm font-black text-sky-900 dark:text-sky-100 pt-1">
              Node(20) ──► {f.arrowTarget}
            </div>
            <div className="text-[11px] font-semibold text-stone-500 dark:text-slate-300">
              &quot;Open the box cur points to&quot;
            </div>
          </div>
        </div>
      )}

      {mode === "glance" && (
        <div className="rounded-2xl border-2 border-sky-200 dark:border-sky-800 bg-[#0B1216] p-3.5 space-y-1 font-mono text-xs">
          <div className="flex items-center gap-1.5 text-[10px] font-sans font-extrabold uppercase tracking-wider text-sky-300 mb-2">
            <Sparkles size={12} /> X-Ray Highlighted Line
          </div>
          {GLANCE_PSEUDO.glance.map((line, i) => {
            const lit = f.activeLine === i;
            return (
              <div
                key={i}
                className={`rounded-lg px-2.5 py-1 transition-all ${
                  lit ? "bg-[#58CC02]/25 border-l-4 border-[#58CC02]" : "opacity-55 border-l-4 border-transparent"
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
