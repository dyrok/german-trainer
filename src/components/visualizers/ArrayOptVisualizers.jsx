import React, { useState } from "react";
import { motion } from "framer-motion";
import { VizShell, useFramePlayer } from "./VizShell.jsx";

// ───────────────────── 1. TWO-POINTER LAB (3 MODES) ─────────────────────
const TP_PSEUDO = {
  twosum: [
    "int l = 0, r = (int)a.size() - 1;",
    "while (l < r) {",
    "  int sum = a[l] + a[r];",
    "  if (sum == target) return {l, r};",
    "  if (sum < target) ++l; else --r;",
  ],
  dedupe: [
    "int slow = 0; // last unique write index",
    "for (int fast = 1; fast < (int)a.size(); ++fast)",
    "  if (a[fast] != a[slow])",
    "    a[++slow] = a[fast];",
    "return slow + 1; // unique prefix count",
  ],
  water: [
    "int l = 0, r = (int)h.size() - 1, best = 0;",
    "while (l < r) {",
    "  int area = (r - l) * min(h[l], h[r]);",
    "  best = max(best, area);",
    "  if (h[l] < h[r]) ++l; else --r;",
  ],
};

function genTwoPointerFrames(mode, target) {
  const f = [];
  if (mode === "twosum") {
    const arr = [2, 5, 7, 11, 15, 19];
    let L = 0,
      R = arr.length - 1;
    f.push({ arr, L, R, activeLine: 0, vars: { L, R, target, sum: "-" }, msg: `Find two numbers that sum to ${target}. Start L at 0 and R at ${R}.` });
    while (L < R) {
      const sum = arr[L] + arr[R];
      f.push({ arr, L, R, activeLine: 2, vars: { L, R, sum, target }, msg: `Add a[${L}] (${arr[L]}) and a[${R}] (${arr[R]}) to get ${sum}.` });
      if (sum === target) {
        f.push({ arr, L, R, found: [L, R], activeLine: 3, vars: { L, R, sum, target }, msg: `Match found. Pair [${L}, ${R}] equals ${arr[L]} + ${arr[R]} = ${target}.` });
        return f;
      }
      if (sum < target) {
        L++;
        f.push({ arr, L, R, activeLine: 4, vars: { L, R, sum, target }, msg: `Since ${sum} < ${target}, move pointer L right to ${L}.` });
      } else {
        R--;
        f.push({ arr, L, R, activeLine: 4, vars: { L, R, sum, target }, msg: `Since ${sum} > ${target}, move pointer R left to ${R}.` });
      }
    }
    f.push({ arr, L, R, activeLine: 1, vars: { L, R, target }, msg: `Pointers crossed. No pair in the array sums to ${target}.` });
    return f;
  }

  if (mode === "dedupe") {
    const arr = [1, 1, 2, 2, 2, 3, 4, 4];
    let slow = 0;
    f.push({ arr: [...arr], slow, fast: 1, activeLine: 0, vars: { slow, fast: 1, uniqueLen: 1 }, msg: "Pointer slow sits at index 0 holding the first unique number 1." });
    for (let fast = 1; fast < arr.length; fast++) {
      f.push({ arr: [...arr], slow, fast, activeLine: 2, vars: { slow, fast, uniqueLen: slow + 1 }, msg: `Compare a[${fast}] (${arr[fast]}) against unique tail a[${slow}] (${arr[slow]}).` });
      if (arr[fast] !== arr[slow]) {
        slow++;
        arr[slow] = arr[fast];
        f.push({ arr: [...arr], slow, fast, wrote: slow, activeLine: 3, vars: { slow, fast, uniqueLen: slow + 1 }, msg: `Found new value ${arr[fast]}. Move slow to ${slow} and copy ${arr[fast]} there.` });
      }
    }
    f.push({ arr: [...arr], slow, fast: arr.length - 1, done: true, activeLine: 4, vars: { uniqueLen: slow + 1 }, msg: `Done. First ${slow + 1} items [${arr.slice(0, slow + 1).join(", ")}] are unique.` });
    return f;
  }

  // Container With Most Water
  const h = [1, 8, 6, 2, 5, 4, 8, 3, 7];
  let L = 0,
    R = h.length - 1,
    best = 0,
    bestPair = [0, R];
  const initWater = Math.min(h[L], h[R]);
  f.push({ h, L, R, water: initWater, area: (R - L) * initWater, best: 0, bestPair, activeLine: 0, vars: { L, R, width: R - L, minH: initWater, area: 0, maxArea: 0 }, msg: "Start with widest container walls L at 0 and R at 8." });
  while (L < R) {
    const minH = Math.min(h[L], h[R]);
    const area = (R - L) * minH;
    if (area > best) {
      best = area;
      bestPair = [L, R];
    }
    f.push({
      h,
      L,
      R,
      water: minH,
      area,
      best,
      bestPair,
      activeLine: 3,
      vars: { L, R, width: R - L, minH, area, maxArea: best },
      msg: `Compute width ${R - L} times min wall ${minH} to get area ${area}.`,
    });
    if (h[L] < h[R]) {
      L++;
      const nw = L < R ? Math.min(h[L], h[R]) : 0;
      f.push({ h, L, R, water: nw, area, best, bestPair, activeLine: 4, vars: { L, R, maxArea: best }, msg: `Left wall is shorter. Move pointer L right to ${L}.` });
    } else {
      R--;
      const nw = L < R ? Math.min(h[L], h[R]) : 0;
      f.push({ h, L, R, water: nw, area, best, bestPair, activeLine: 4, vars: { L, R, maxArea: best }, msg: `Right wall is shorter or equal. Move pointer R left to ${R}.` });
    }
  }
  const winWater = Math.min(h[bestPair[0]], h[bestPair[1]]);
  f.push({
    h,
    L: bestPair[0],
    R: bestPair[1],
    water: winWater,
    area: best,
    best,
    bestPair,
    done: true,
    activeLine: 1,
    vars: { bestL: bestPair[0], bestR: bestPair[1], width: bestPair[1] - bestPair[0], minH: winWater, maxArea: best },
    msg: `Finished. Maximum water area is ${best} between indices [${bestPair.join(", ")}].`,
  });
  return f;
}

export function TwoPointerViz({ initialMode = "twosum" }) {
  const [mode, setMode] = useState(initialMode);
  const [target, setTarget] = useState(18);
  const player = useFramePlayer(() => genTwoPointerFrames(mode, target), [mode, target]);
  const f = player.frame;

  return (
    <VizShell
      title="Two-Pointer Technique"
      subtitle="Converging L/R & Slow/Fast in-place scans"
      tabs={[
        ["twosum", "Two Sum II"],
        ["dedupe", "Remove Duplicates"],
        ["water", "Container Water"],
      ]}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode === "twosum" && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--text-secondary)]">
            <span>Target:</span>
            {[16, 18, 22, 26].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTarget(t)}
                className={`px-2.5 py-1 rounded-lg font-mono font-bold border transition-colors ${
                  target === t
                    ? "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent"
                    : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)] hover:border-[var(--border-strong)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )
      }
      player={player}
      pseudocode={TP_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={[["Time", "O(n)"], ["Space", "O(1)"], ["Replaces", "O(n²) pairs"]]}
      howItClicks={
        <p>
          Two pointers replace nested loops because each check safely eliminates one side. In Two Sum II, L raises the
          sum. In Container Water, stepping past the taller wall can only lower height.
        </p>
      }
    >
      {mode === "water" ? (() => {
        const arr = f.h || [];
        const activeL = f.done && Array.isArray(f.bestPair) ? f.bestPair[0] : (f.L ?? 0);
        const activeR = f.done && Array.isArray(f.bestPair) ? f.bestPair[1] : (f.R ?? Math.max(0, arr.length - 1));
        const hasSpan = activeR > activeL && arr[activeL] != null && arr[activeR] != null;
        const activeWater = hasSpan ? Math.min(arr[activeL], arr[activeR]) : 0;
        const maxVal = Math.max(...arr, 1);
        const BASE_Y = 154;
        const MAX_BAR_H = 112;
        const stepX = 42;
        const startX = 42;
        const barW = 18;
        const cx = (idx) => startX + idx * stepX;
        const xL = cx(activeL);
        const xR = cx(activeR);
        const waterSpanW = Math.max(0, xR - xL);
        const waterPxH = hasSpan ? Math.max(0, (activeWater / maxVal) * MAX_BAR_H) : 0;
        const waterTopY = BASE_Y - waterPxH;
        const liveArea = hasSpan ? (activeR - activeL) * activeWater : 0;
        const badgeX = Math.min(350, Math.max(70, (xL + xR) / 2));
        const badgeY = Math.max(18, waterTopY - 12);
        const accentFill = f.done ? "var(--sem-positive-soft)" : "var(--sem-info-soft)";
        const accentStroke = f.done ? "var(--sem-positive)" : "var(--sem-info)";

        return (
          <div className="py-2">
            <svg viewBox="0 0 420 198" className="w-full max-w-[440px] mx-auto block overflow-visible">
              {/* Soft horizontal baseline */}
              <line x1={18} y1={BASE_Y} x2={402} y2={BASE_Y} stroke="var(--border-strong)" strokeWidth="1.5" strokeLinecap="round" />

              {/* Single continuous water volume trapped cleanly behind active walls L and R */}
              {hasSpan && waterPxH > 0 && (
                <motion.g
                  initial={false}
                  animate={{ x: xL, y: waterTopY }}
                  transition={{ type: "spring", stiffness: 280, damping: 28 }}
                >
                  <motion.rect
                    x={0}
                    y={0}
                    width={waterSpanW}
                    height={waterPxH}
                    rx={2}
                    initial={false}
                    animate={{ width: waterSpanW, height: waterPxH }}
                    transition={{ type: "spring", stiffness: 280, damping: 28 }}
                    fill={f.done ? "rgba(22, 163, 74, 0.22)" : "rgba(14, 165, 233, 0.22)"}
                  />
                  {/* Subtle water depth shimmer line */}
                  {waterPxH > 22 && (
                    <motion.line
                      x1={6}
                      y1={Math.round(waterPxH * 0.45)}
                      x2={Math.max(6, waterSpanW - 6)}
                      y2={Math.round(waterPxH * 0.45)}
                      initial={false}
                      animate={{ x2: Math.max(6, waterSpanW - 6), y1: Math.round(waterPxH * 0.45), y2: Math.round(waterPxH * 0.45) }}
                      transition={{ type: "spring", stiffness: 280, damping: 28 }}
                      stroke={accentStroke}
                      strokeOpacity="0.28"
                      strokeWidth="1"
                      strokeDasharray="6 6"
                    />
                  )}
                  {/* Water surface meniscus strictly between L and R */}
                  <motion.line
                    x1={0}
                    y1={0}
                    x2={waterSpanW}
                    y2={0}
                    initial={false}
                    animate={{ x2: waterSpanW }}
                    transition={{ type: "spring", stiffness: 280, damping: 28 }}
                    stroke={accentStroke}
                    strokeWidth="2.5"
                    strokeDasharray={f.done ? undefined : "5 3"}
                    strokeLinecap="round"
                  />
                </motion.g>
              )}

              {/* Wall bars rendered over water so water stops flush at inner faces */}
              {arr.map((val, idx) => {
                const isL = activeL === idx;
                const isR = activeR === idx;
                const isBetween = idx > activeL && idx < activeR;
                const bh = Math.max(8, (val / maxVal) * MAX_BAR_H);
                const bx = cx(idx) - barW / 2;
                const by = BASE_Y - bh;
                const barFill = isL
                  ? (f.done ? "var(--sem-positive)" : "var(--accent-primary)")
                  : isR
                  ? (f.done ? "var(--sem-positive)" : "var(--sem-info)")
                  : isBetween
                  ? "var(--text-muted)"
                  : "var(--border-strong)";

                return (
                  <g key={idx}>
                    <rect
                      x={bx}
                      y={by}
                      width={barW}
                      height={bh}
                      rx={5}
                      fill={barFill}
                      fillOpacity={isL || isR ? 1 : isBetween ? 0.48 : 0.42}
                    />
                    {/* Wall height value */}
                    <text
                      x={cx(idx)}
                      y={by - 6}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight={isL || isR ? "800" : "600"}
                      fill={isL || isR ? "var(--text-main)" : "var(--text-muted)"}
                    >
                      {val}
                    </text>
                    {/* Index below baseline */}
                    <text
                      x={cx(idx)}
                      y={BASE_Y + 14}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                      fill="var(--text-muted)"
                    >
                      {idx}
                    </text>
                    {/* L / R pointer badge */}
                    {(isL || isR) && (
                      <g transform={`translate(${cx(idx)}, ${BASE_Y + 30})`}>
                        <rect
                          x={isL && isR ? -15 : -11}
                          y={-11}
                          width={isL && isR ? 30 : 22}
                          height={16}
                          rx={5}
                          fill={f.done ? "var(--sem-positive)" : isL ? "var(--accent-primary)" : "var(--sem-info)"}
                        />
                        <text
                          x={0}
                          y={0.5}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="800"
                          fill="#ffffff"
                        >
                          {isL && isR ? "L/R" : f.done ? (isL ? "L*" : "R*") : isL ? "L" : "R"}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Floating area callout pill centered above water meniscus */}
              {hasSpan && (
                <motion.g
                  initial={false}
                  animate={{ x: badgeX, y: badgeY }}
                  transition={{ type: "spring", stiffness: 280, damping: 28 }}
                >
                  <rect
                    x={-54}
                    y={-12}
                    width={108}
                    height={21}
                    rx={10.5}
                    fill="var(--bg-surface)"
                    stroke={accentStroke}
                    strokeWidth="1.5"
                  />
                  <rect
                    x={-54}
                    y={-12}
                    width={108}
                    height={21}
                    rx={10.5}
                    fill={accentFill}
                    fillOpacity="0.65"
                  />
                  <text
                    x={0}
                    y={2}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="800"
                    fill="var(--text-main)"
                  >
                    {f.done ? `BEST ${activeR - activeL}×${activeWater}=${liveArea}` : `${activeR - activeL}×${activeWater} = ${liveArea}`}
                  </text>
                </motion.g>
              )}
            </svg>
          </div>
        );
      })() : (
        <div className="flex items-center justify-center gap-2 flex-wrap py-4">
          {(f.arr || []).map((val, idx) => {
            const isA = mode === "twosum" ? f.L === idx : f.slow === idx;
            const isB = mode === "twosum" ? f.R === idx : f.fast === idx;
            const hit = f.found?.includes(idx) || f.wrote === idx || (f.done && mode === "dedupe" && idx <= f.slow);
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div className="h-4 text-[10px] font-mono font-extrabold whitespace-nowrap">
                  {isA && <span className="text-[var(--accent-primary-ink)]">{mode === "twosum" ? "L" : "slow"}</span>}
                  {isA && isB && " "}
                  {isB && <span className="text-[var(--sem-info)]">{mode === "twosum" ? "R" : "fast"}</span>}
                </div>
                <div
                  className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center font-mono text-sm font-extrabold transition-all ${
                    hit
                      ? "bg-[var(--sem-positive)] text-white border-[var(--sem-positive)] scale-105"
                      : isA || isB
                      ? "bg-[var(--sem-info-soft)] text-[var(--text-main)] border-[var(--sem-info)]"
                      : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                  }`}
                >
                  {val}
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)]">{idx}</div>
              </div>
            );
          })}
        </div>
      )}
    </VizShell>
  );
}

// ───────────────────── 2. SLIDING WINDOW LAB (FIXED + VARIABLE) ─────────────────────
const SW_PSEUDO = {
  fixed: [
    "int win = accumulate(a.begin(), a.begin()+k, 0), best = win;",
    "for (int i = k; i < (int)a.size(); ++i) {",
    "  win += a[i] - a[i - k]; // slide right",
    "  best = max(best, win);",
    "return best;",
  ],
  variable: [
    "int l = 0, best = 0; unordered_set<char> seen;",
    "for (int r = 0; r < (int)s.size(); ++r) {",
    "  while (seen.count(s[r]))",
    "    seen.erase(s[l++]);",
    "  seen.insert(s[r]); best = max(best, r - l + 1);",
  ],
};

function genSlidingFrames(mode, k, text) {
  const f = [];
  if (mode === "fixed") {
    const arr = [2, 1, 5, 1, 3, 2, 6, 1];
    let sum = 0;
    for (let i = 0; i < k; i++) sum += arr[i];
    let best = sum,
      bestL = 0;
    f.push({ arr, L: 0, R: k - 1, sum, best, activeLine: 0, vars: { k, winSum: sum, maxSum: best }, msg: `Sum the first ${k} items [0..${k - 1}] to get ${sum}.` });
    for (let i = k; i < arr.length; i++) {
      const out = arr[i - k],
        inn = arr[i];
      sum = sum + inn - out;
      if (sum > best) {
        best = sum;
        bestL = i - k + 1;
      }
      f.push({
        arr,
        L: i - k + 1,
        R: i,
        dropIdx: i - k,
        addIdx: i,
        sum,
        best,
        activeLine: 2,
        vars: { out: `-${out}`, in: `+${inn}`, winSum: sum, maxSum: best },
        msg: `Subtract old left ${out} and add new right ${inn}. Window sum becomes ${sum}.`,
      });
    }
    f.push({ arr, L: bestL, R: bestL + k - 1, sum: best, best, done: true, activeLine: 4, vars: { maxSum: best }, msg: `Best window [${bestL}..${bestL + k - 1}] gives maximum sum ${best}.` });
    return f;
  }

  // Variable window: Longest Substring Without Repeating Characters
  const chars = text.split("");
  const seen = new Set();
  let L = 0,
    best = 0,
    bestRange = [0, 0];
  f.push({ chars, L: 0, R: -1, seen: [], best: 0, activeLine: 0, vars: { L: 0, best: 0 }, msg: `Find the longest unique substring inside "${text}".` });
  for (let R = 0; R < chars.length; R++) {
    const ch = chars[R];
    while (seen.has(ch)) {
      f.push({
        chars,
        L,
        R,
        dup: ch,
        seen: [...seen],
        best,
        activeLine: 3,
        vars: { L, R, duplicate: ch, best },
        msg: `Duplicate '${ch}' appeared. Remove '${chars[L]}' at L and move L to ${L + 1}.`,
      });
      seen.delete(chars[L]);
      L++;
    }
    seen.add(ch);
    if (R - L + 1 > best) {
      best = R - L + 1;
      bestRange = [L, R];
    }
    f.push({
      chars,
      L,
      R,
      seen: [...seen],
      best,
      activeLine: 4,
      vars: { L, R, len: R - L + 1, best },
      msg: `Add '${ch}'. Valid window "${chars.slice(L, R + 1).join("")}" has length ${R - L + 1}.`,
    });
  }
  f.push({
    chars,
    L: bestRange[0],
    R: bestRange[1],
    seen: [...seen],
    best,
    done: true,
    activeLine: 1,
    vars: { best },
    msg: `Done. Longest unique substring "${chars.slice(bestRange[0], bestRange[1] + 1).join("")}" has length ${best}.`,
  });
  return f;
}

export function SlidingWindowViz({ initialMode = "fixed" }) {
  const [mode, setMode] = useState(initialMode);
  const [k, setK] = useState(3);
  const [str, setStr] = useState("abcabcbb");
  const player = useFramePlayer(() => genSlidingFrames(mode, k, str), [mode, k, str]);
  const f = player.frame;

  return (
    <VizShell
      title="Sliding Window Lab"
      subtitle="Fixed size k vs dynamic expand-and-shrink"
      tabs={[
        ["fixed", "Fixed Window (Max Sum)"],
        ["variable", "Variable Window (Unique Substring)"],
      ]}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode === "fixed" ? (
          <div className="flex items-center gap-2 text-xs font-bold text-stone-600 dark:text-slate-300">
            <span>Window k:</span>
            {[2, 3, 4].map((kv) => (
              <button
                key={kv}
                type="button"
                onClick={() => setK(kv)}
                className={`px-2.5 py-1 rounded-lg font-mono border ${
                  k === kv ? "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent" : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                }`}
              >
                {kv}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-bold text-stone-600 dark:text-slate-300">
            <span>Preset:</span>
            {["abcabcbb", "pwwkew", "dvdf"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStr(s)}
                className={`px-2.5 py-1 rounded-lg font-mono border ${
                  str === s ? "bg-[var(--accent-primary)] text-white border-transparent" : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )
      }
      player={player}
      pseudocode={SW_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={[["Time", "O(n)"], ["Fixed Space", "O(1)"], ["Variable Space", "O(alphabet)"]]}
      howItClicks={
        <p>
          Fixed windows subtract the leaving left value and add the entering right value in O(1) time. Variable windows
          expand right pointer R and advance left pointer L only when rules break.
        </p>
      }
    >
      <div className="space-y-3 py-3">
        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {(mode === "fixed" ? f.arr || [] : f.chars || []).map((val, idx) => {
            const inWin = f.L != null && f.R != null && idx >= f.L && idx <= f.R;
            const isOut = f.dropIdx === idx;
            const isIn = f.addIdx === idx;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div className="h-4 text-[10px] font-mono font-extrabold whitespace-nowrap">
                  {f.L === idx && <span className="text-[var(--sem-positive)]">L</span>}
                  {f.L === idx && f.R === idx && "/"}
                  {f.R === idx && <span className="text-[var(--sem-info)]">R</span>}
                </div>
                <div
                  className={`w-10 h-11 rounded-xl border-2 flex items-center justify-center font-mono text-sm font-extrabold transition-all ${
                    isOut
                      ? "bg-[var(--sem-negative-soft)] border-[var(--sem-negative)] text-[var(--sem-negative)]"
                      : isIn
                      ? "bg-[var(--sem-positive)] text-white border-[var(--sem-positive)] scale-105"
                      : inWin
                      ? "bg-[var(--sem-info-soft)] border-[var(--sem-info)] text-[var(--text-main)] scale-105"
                      : "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-secondary)]"
                  }`}
                >
                  {val}
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)]">{idx}</div>
              </div>
            );
          })}
        </div>
        {mode === "variable" && f.seen && (
          <div className="flex items-center justify-center gap-1.5 flex-wrap text-xs">
            <span className="text-stone-400 font-bold">Active Set:</span>
            {f.seen.length === 0 ? (
              <span className="font-mono text-stone-400">{"{}"}</span>
            ) : (
              f.seen.map((c) => (
                <span key={c} className="rounded-lg bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200 px-2 py-0.5 font-mono font-bold">
                  {c}
                </span>
              ))
            )}
          </div>
        )}
      </div>
    </VizShell>
  );
}

// ───────────────────── 3. PREFIX SUM, SUFFIX SUM & DIFFERENCE ARRAY ─────────────────────
const PS_PSEUDO = {
  prefix: [
    "vector<long long> P(n + 1, 0);",
    "for (int i = 0; i < n; ++i) P[i+1] = P[i] + a[i];",
    "// O(1) Range Sum Query [l..r]:",
    "long long ans = P[r + 1] - P[l];",
  ],
  suffix: [
    "vector<long long> S(n); S[n - 1] = a[n - 1];",
    "for (int i = n - 2; i >= 0; --i)",
    "  S[i] = a[i] + S[i + 1];",
    "// Right-to-left cumulative suffix sums ready",
  ],
  diff: [
    "diff[0] = a[0]; diff[i] = a[i] - a[i - 1];",
    "diff[l] += v; if (r + 1 < n) diff[r + 1] -= v;",
    "for (int i = 0; i < n; ++i) res[i] = (i ? res[i-1] : 0) + diff[i];",
  ],
};

function genPrefixFrames(mode, qL, qR, diffVal) {
  const arr = [3, 1, 4, 2, 5, 2];
  const f = [];
  if (mode === "prefix") {
    const P = [0];
    f.push({ arr, P: [...P], activeIdx: -1, activeLine: 0, msg: "Set starting prefix sum P[0] to 0." });
    for (let i = 0; i < arr.length; i++) {
      P.push(P[i] + arr[i]);
      f.push({ arr, P: [...P], activeIdx: i, activeLine: 1, msg: `Add P[${i}] (${P[i]}) and arr[${i}] (${arr[i]}) to store P[${i + 1}] = ${P[i + 1]}.` });
    }
    const ans = P[qR + 1] - P[qL];
    f.push({
      arr,
      P: [...P],
      qL,
      qR,
      ans,
      activeLine: 3,
      vars: { L: qL, R: qR, "P[R+1]": P[qR + 1], "P[L]": P[qL], sum: ans },
      msg: `Subtract P[${qL}] (${P[qL]}) from P[${qR + 1}] (${P[qR + 1]}) to get ${ans} in O(1) time.`,
    });
    return f;
  }

  if (mode === "suffix") {
    const S = Array(arr.length).fill(null);
    S[arr.length - 1] = arr[arr.length - 1];
    f.push({ arr, S: [...S], activeIdx: arr.length - 1, activeLine: 0, msg: `Set rightmost suffix entry S[${arr.length - 1}] to ${S[arr.length - 1]}.` });
    for (let i = arr.length - 2; i >= 0; i--) {
      S[i] = arr[i] + S[i + 1];
      f.push({ arr, S: [...S], activeIdx: i, activeLine: 2, msg: `Move left to index ${i}. Add arr[${i}] (${arr[i]}) and S[${i + 1}] (${S[i + 1]}) to get ${S[i]}.` });
    }
    f.push({ arr, S: [...S], done: true, activeLine: 3, msg: `Suffix sum array complete: [${S.join(", ")}].` });
    return f;
  }

  // Difference Array
  const diff = arr.map((v, i) => (i === 0 ? v : v - arr[i - 1]));
  f.push({ arr, diff: [...diff], activeLine: 0, msg: `Build starting difference array: [${diff.join(", ")}].` });
  diff[qL] += diffVal;
  if (qR + 1 < diff.length) diff[qR + 1] -= diffVal;
  f.push({
    arr,
    diff: [...diff],
    qL,
    qR,
    activeLine: 1,
    vars: { range: `[${qL}..${qR}]`, add: `+${diffVal}` },
    msg: `Add ${diffVal} at diff[${qL}] and subtract ${diffVal} at index ${qR + 1} in O(1) time.`,
  });
  const res = [];
  for (let i = 0; i < diff.length; i++) {
    res.push(i === 0 ? diff[0] : res[i - 1] + diff[i]);
    f.push({ arr, diff: [...diff], res: [...res], qL, qR, activeIdx: i, activeLine: 2, msg: `Compute running sum to rebuild updated value ${res[i]} at index ${i}.` });
  }
  return f;
}

export function PrefixSuffixViz({ initialMode = "prefix" }) {
  const [mode, setMode] = useState(initialMode);
  const [qL, setQL] = useState(1);
  const [qR, setQR] = useState(4);
  const player = useFramePlayer(() => genPrefixFrames(mode, qL, qR, 5), [mode, qL, qR]);
  const f = player.frame;

  return (
    <VizShell
      title="Prefix Sum, Suffix Sum & Difference Arrays"
      subtitle="O(1) range queries & O(1) range updates"
      tabs={[
        ["prefix", "Prefix Sum"],
        ["suffix", "Suffix Sum"],
        ["diff", "Difference Array"],
      ]}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode !== "suffix" && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-stone-600 dark:text-slate-300">
            <span>Range L..R:</span>
            {[
              [0, 3],
              [1, 4],
              [2, 5],
            ].map(([l, r]) => (
              <button
                key={`${l}-${r}`}
                type="button"
                onClick={() => {
                  setQL(l);
                  setQR(r);
                }}
                className={`px-2.5 py-1 rounded-lg font-mono border ${
                  qL === l && qR === r
                    ? "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent"
                    : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                }`}
              >
                [{l}..{r}]
              </button>
            ))}
          </div>
        )
      }
      player={player}
      pseudocode={PS_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={[["Build", "O(n)"], ["Query / Update", "O(1)"], ["Space", "O(n)"]]}
      howItClicks={
        <p>
          Prefix sums store totals from index 0 so subtracting P[L] isolates [L..R]. Suffix sums walk right to left.
          Difference arrays add range updates using two endpoints only.
        </p>
      }
    >
      <div className="space-y-3 py-2 overflow-x-auto">
        <div>
          <div className="text-[10px] font-extrabold uppercase text-[var(--text-muted)] mb-1">Original arr[]</div>
          <div className="flex gap-1.5">
            {(f.arr || []).map((v, i) => {
              const inQuery = f.qL != null && i >= f.qL && i <= f.qR;
              const isAct = f.activeIdx === i;
              return (
                <div
                  key={i}
                  className={`w-10 h-10 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs font-bold ${
                    inQuery
                      ? "bg-[var(--sem-positive-soft)] border-[var(--sem-positive)] text-[var(--text-main)]"
                      : isAct
                      ? "bg-[var(--sem-warn-soft)] border-[var(--sem-warn)] text-[var(--text-main)]"
                      : "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)]"
                  }`}
                >
                  <span>{v}</span>
                  <span className="text-[8px] text-[var(--text-muted)]">{i}</span>
                </div>
              );
            })}
          </div>
        </div>

        {mode === "prefix" && f.P && (
          <div>
            <div className="text-[10px] font-extrabold uppercase text-[var(--sem-info)] mb-1">Prefix Sum P[] (1-indexed)</div>
            <div className="flex gap-1.5">
              {f.P.map((v, i) => {
                const hi = f.ans != null && (i === f.qR + 1 || i === f.qL);
                return (
                  <div
                    key={i}
                    className={`w-10 h-10 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs font-extrabold ${
                      hi
                        ? "bg-[var(--sem-info)] text-white border-[var(--sem-info)] scale-105"
                        : "bg-[var(--sem-info-soft)] border-[var(--sem-info-border)] text-[var(--text-main)]"
                    }`}
                  >
                    <span>{v}</span>
                    <span className="text-[8px] opacity-70">{i}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {mode === "suffix" && f.S && (
          <div>
            <div className="text-[10px] font-extrabold uppercase text-[var(--accent-primary-ink)] mb-1">Suffix Sum S[] (right-to-left)</div>
            <div className="flex gap-1.5">
              {f.S.map((v, i) => (
                <div
                  key={i}
                  className={`w-10 h-10 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs font-extrabold ${
                    f.activeIdx === i
                      ? "bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] scale-105"
                      : "bg-[var(--accent-primary-soft)] border-[var(--border-strong)] text-[var(--text-main)]"
                  }`}
                >
                  <span>{v ?? "-"}</span>
                  <span className="text-[8px] opacity-70">{i}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === "diff" && f.diff && (
          <div className="space-y-2">
            <div>
              <div className="text-[10px] font-extrabold uppercase text-[var(--sem-warn)] mb-1">Difference Array diff[]</div>
              <div className="flex gap-1.5">
                {f.diff.map((v, i) => (
                  <div
                    key={i}
                    className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center font-mono text-xs font-extrabold ${
                      i === f.qL || i === f.qR + 1
                        ? "bg-[var(--sem-warn)] text-white border-[var(--sem-warn)]"
                        : "bg-[var(--sem-warn-soft)] border-[var(--sem-warn-border)] text-[var(--text-main)]"
                    }`}
                  >
                    {v}
                  </div>
                ))}
              </div>
            </div>
            {f.res && (
              <div>
                <div className="text-[10px] font-extrabold uppercase text-[var(--sem-positive)] mb-1">Reconstructed (+5 on [{qL}..{qR}])</div>
                <div className="flex gap-1.5">
                  {f.res.map((v, i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-xl border-2 bg-[var(--sem-positive-soft)] border-[var(--sem-positive)] text-[var(--text-main)] flex items-center justify-center font-mono text-xs font-extrabold"
                    >
                      {v}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </VizShell>
  );
}

// ───────────────────── 4. KADANE'S ALGORITHM (+ CIRCULAR) ─────────────────────
const KADANE_PSEUDO = {
  standard: [
    "int cur = a[0], best = a[0];",
    "for (int i = 1; i < (int)a.size(); ++i) {",
    "  if (cur < 0) cur = a[i]; // drop negative luggage",
    "  else cur += a[i];",
    "  best = max(best, cur);",
  ],
  circular: [
    "int total = accumulate(a.begin(), a.end(), 0);",
    "int maxK = kadaneMax(a), minK = kadaneMin(a);",
    "if (maxK < 0) return maxK; // all-negative guard",
    "return max(maxK, total - minK);",
  ],
};

function genKadaneFrames(mode) {
  const arr = mode === "standard" ? [-2, 1, -3, 4, -1, 2, 1, -5, 4] : [5, -3, -2, 5];
  const f = [];
  if (mode === "standard") {
    let curr = arr[0],
      best = arr[0],
      start = 0,
      bestSpan = [0, 0];
    f.push({ arr, idx: 0, start: 0, bestSpan: [0, 0], curr, best, activeLine: 0, vars: { curr, best }, msg: `Set both curr and best to first value ${arr[0]}.` });
    for (let i = 1; i < arr.length; i++) {
      const reset = curr < 0;
      if (reset) {
        curr = arr[i];
        start = i;
      } else {
        curr += arr[i];
      }
      if (curr > best) {
        best = curr;
        bestSpan = [start, i];
      }
      f.push({
        arr,
        idx: i,
        start,
        bestSpan: [...bestSpan],
        curr,
        best,
        reset,
        activeLine: reset ? 2 : 3,
        vars: { i, val: arr[i], currSum: curr, bestSum: best },
        msg: reset
          ? `Previous sum dropped below 0. Start fresh at arr[${i}] = ${arr[i]}.`
          : `Add arr[${i}] (${arr[i]}) to get curr = ${curr}. Best is ${best}.`,
      });
    }
    f.push({
      arr,
      idx: arr.length - 1,
      start: bestSpan[0],
      bestSpan,
      curr,
      best,
      done: true,
      activeLine: 4,
      vars: { maxSubarraySum: best },
      msg: `Done. Subarray [${bestSpan[0]}..${bestSpan[1]}] holds maximum sum ${best}.`,
    });
    return f;
  }

  // Circular subarray visualization
  const total = arr.reduce((a, b) => a + b, 0);
  let maxK = arr[0],
    cMax = 0,
    maxS = 0,
    bestSpan = [0, 0],
    minK = arr[0],
    cMin = 0,
    minS = 0,
    minSpan = [0, 0];
  f.push({ arr, total, activeLine: 0, vars: { total }, msg: `Add all items in circular array [${arr.join(", ")}] to get total ${total}.` });
  for (let i = 0; i < arr.length; i++) {
    if (cMax < 0) { cMax = arr[i]; maxS = i; } else { cMax += arr[i]; }
    if (cMax > maxK) { maxK = cMax; bestSpan = [maxS, i]; }
    if (cMin > 0) { cMin = arr[i]; minS = i; } else { cMin += arr[i]; }
    if (cMin < minK) { minK = cMin; minSpan = [minS, i]; }
    f.push({
      arr,
      idx: i,
      total,
      maxK,
      minK,
      bestSpan: [...bestSpan],
      minSpan: [...minSpan],
      activeLine: 1,
      vars: { i, maxKadane: maxK, minKadane: minK },
      msg: `Step ${i}: Best positive streak is ${maxK}. Worst negative dip is ${minK}.`,
    });
  }
  const wrapAns = total - minK;
  const useWrap = maxK >= 0 && minK < 0 && wrapAns > maxK && !(minSpan[0] === 0 && minSpan[1] === arr.length - 1);
  const ans = maxK < 0 ? maxK : Math.max(maxK, wrapAns);
  f.push({
    arr,
    total,
    maxK,
    minK,
    bestSpan,
    minSpan,
    useWrap,
    ans,
    done: true,
    activeLine: 3,
    vars: { nonWrap: maxK, wrap: `${total} - (${minK}) = ${wrapAns}`, answer: ans },
    msg: `Subtract worst dip (${minK}) from total (${total}) to get wrap answer ${wrapAns}. Final best is ${ans}.`,
  });
  return f;
}

export function KadaneViz({ initialMode = "standard" }) {
  const [mode, setMode] = useState(initialMode);
  const player = useFramePlayer(() => genKadaneFrames(mode), [mode]);
  const f = player.frame;

  return (
    <VizShell
      title="Kadane's Algorithm"
      subtitle="Linear Maximum Subarray & Circular wrap-around"
      tabs={[
        ["standard", "Standard Kadane's"],
        ["circular", "Circular Subarray"],
      ]}
      activeTab={mode}
      onTab={setMode}
      player={player}
      pseudocode={KADANE_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={[["Time", "O(n)"], ["Space", "O(1)"], ["Brute Force", "O(n²)"]]}
      howItClicks={
        <p>
          A negative prefix lowers every next element, so Kadane drops it right away. Circular wrap sums subtract the
          worst middle subarray from the full array total.
        </p>
      }
    >
      <div className="space-y-2.5 py-4">
        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {(f.arr || []).map((v, idx) => {
            const inWrapBest = f.done && mode === "circular" && f.useWrap && f.minSpan && (idx < f.minSpan[0] || idx > f.minSpan[1]);
            const inDipSkip = f.done && mode === "circular" && f.useWrap && f.minSpan && idx >= f.minSpan[0] && idx <= f.minSpan[1];
            const inBest = (f.done && mode === "standard" && f.bestSpan && idx >= f.bestSpan[0] && idx <= f.bestSpan[1])
              || (f.done && mode === "circular" && !f.useWrap && f.bestSpan && idx >= f.bestSpan[0] && idx <= f.bestSpan[1])
              || inWrapBest;
            const inCur = !f.done && f.start != null && f.idx != null && idx >= f.start && idx <= f.idx;
            const isCur = f.idx === idx;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div className="h-3.5 text-[9px] font-extrabold uppercase whitespace-nowrap">
                  {f.reset && isCur ? (
                    <span className="text-[var(--sem-negative)]">Reset</span>
                  ) : inDipSkip ? (
                    <span className="text-[var(--sem-negative)]">skip</span>
                  ) : inWrapBest ? (
                    <span className="text-[var(--sem-positive)]">wrap</span>
                  ) : null}
                </div>
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-2 flex items-center justify-center font-mono text-xs sm:text-sm font-extrabold transition-all ${
                    inBest
                      ? "bg-[var(--sem-positive)] text-white border-[var(--sem-positive)] scale-105"
                      : inDipSkip
                      ? "border-dashed bg-[var(--sem-negative-soft)] border-[var(--sem-negative)] text-[var(--sem-negative)] opacity-80"
                      : isCur
                      ? "bg-[var(--sem-info)] text-white border-[var(--sem-info)] scale-105"
                      : inCur
                      ? "bg-[var(--sem-info-soft)] border-[var(--sem-info)] text-[var(--text-main)]"
                      : v < 0
                      ? "bg-[var(--sem-negative-soft)] border-[var(--sem-negative-border)] text-[var(--sem-negative)]"
                      : "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)]"
                  }`}
                >
                  {v}
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)]">{idx}</div>
              </div>
            );
          })}
        </div>
        {f.done && mode === "circular" && f.useWrap && (
          <div className="text-center text-[11px] font-mono text-[var(--text-secondary)]">
            Wrap outer items ({f.total} − ({f.minK}) = <span className="font-bold text-[var(--sem-positive)]">{f.ans}</span>) beats linear max ({f.maxK})
          </div>
        )}
      </div>
    </VizShell>
  );
}
