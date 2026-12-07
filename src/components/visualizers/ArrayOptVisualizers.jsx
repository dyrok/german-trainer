import React, { useState } from "react";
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
  f.push({ h, L, R, area: 0, best: 0, bestPair, activeLine: 0, vars: { L, R, area: 0, maxArea: 0 }, msg: "Start with widest container walls L at 0 and R at 8." });
  while (L < R) {
    const area = (R - L) * Math.min(h[L], h[R]);
    if (area > best) {
      best = area;
      bestPair = [L, R];
    }
    f.push({
      h,
      L,
      R,
      area,
      best,
      bestPair,
      activeLine: 3,
      vars: { L, R, width: R - L, minH: Math.min(h[L], h[R]), area, maxArea: best },
      msg: `Compute width ${R - L} times min wall ${Math.min(h[L], h[R])} to get area ${area}.`,
    });
    if (h[L] < h[R]) {
      L++;
      f.push({ h, L, R, area, best, bestPair, activeLine: 4, vars: { L, R, maxArea: best }, msg: `Left wall is shorter. Move pointer L right to ${L}.` });
    } else {
      R--;
      f.push({ h, L, R, area, best, bestPair, activeLine: 4, vars: { L, R, maxArea: best }, msg: `Right wall is shorter or equal. Move pointer R left to ${R}.` });
    }
  }
  f.push({ h, L, R, area: best, best, bestPair, done: true, activeLine: 1, vars: { maxArea: best }, msg: `Finished. Maximum water area is ${best} between indices [${bestPair.join(", ")}].` });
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
          <div className="flex items-center gap-2 text-xs font-bold text-stone-600 dark:text-slate-300">
            <span>Target:</span>
            {[16, 18, 22, 26].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTarget(t)}
                className={`px-2.5 py-1 rounded-lg font-mono font-bold border ${
                  target === t
                    ? "bg-[#58CC02] text-white border-[#46A302]"
                    : "bg-white dark:bg-[#1B2B33] border-stone-200 dark:border-[#2B3F4A]"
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
      {mode === "water" ? (
        <div className="overflow-x-auto py-2">
          <div className="relative mx-auto flex items-end justify-center gap-2 h-44 px-2">
            {(f.h || []).map((val, idx) => {
              const isL = f.L === idx;
              const isR = f.R === idx;
              const inside = !f.done && f.L != null && idx >= f.L && idx <= f.R;
              const waterH = inside ? Math.min(f.h[f.L], f.h[f.R]) : 0;
              return (
                <div key={idx} className="flex flex-col items-center justify-end h-full relative w-7">
                  <div className="text-[10px] font-mono font-bold text-stone-500 mb-0.5">{val}</div>
                  <div className="relative w-full flex items-end justify-center" style={{ height: 120 }}>
                    {inside && waterH > 0 && (
                      <div
                        className="absolute bottom-0 left-[-4px] right-[-4px] bg-sky-400/25 border-t-2 border-[#1CB0F6] pointer-events-none"
                        style={{ height: `${(waterH / 9) * 100}%` }}
                      />
                    )}
                    <div
                      className={`w-4 rounded-t-md relative z-10 transition-all ${
                        isL
                          ? "bg-[#58CC02]"
                          : isR
                          ? "bg-[#CE82FF]"
                          : inside
                          ? "bg-stone-500 dark:bg-slate-400"
                          : "bg-stone-300 dark:bg-slate-700"
                      }`}
                      style={{ height: `${(val / 9) * 100}%` }}
                    />
                  </div>
                  <div className="h-4 text-[10px] font-mono font-extrabold text-[#1CB0F6]">
                    {isL && isR ? "L/R" : isL ? "L" : isR ? "R" : idx}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 flex-wrap py-4">
          {(f.arr || []).map((val, idx) => {
            const isA = mode === "twosum" ? f.L === idx : f.slow === idx;
            const isB = mode === "twosum" ? f.R === idx : f.fast === idx;
            const hit = f.found?.includes(idx) || f.wrote === idx || (f.done && mode === "dedupe" && idx <= f.slow);
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div className="h-4 text-[10px] font-mono font-extrabold">
                  {isA && <span className="text-[#58CC02]">{mode === "twosum" ? "L" : "slow"}</span>}
                  {isA && isB && " "}
                  {isB && <span className="text-[#1CB0F6]">{mode === "twosum" ? "R" : "fast"}</span>}
                </div>
                <div
                  className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center font-mono text-sm font-extrabold transition-all ${
                    hit
                      ? "bg-[#58CC02] text-white border-[#46A302] scale-105"
                      : isA || isB
                      ? "bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100 border-[#1CB0F6]"
                      : "bg-white dark:bg-[#22343D] text-stone-700 dark:text-slate-200 border-stone-200 dark:border-[#2B3F4A]"
                  }`}
                >
                  {val}
                </div>
                <div className="text-[10px] font-mono text-stone-400">{idx}</div>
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
                <div className="h-4 text-[10px] font-mono font-extrabold">
                  {f.L === idx && <span className="text-[#58CC02]">L</span>}
                  {f.L === idx && f.R === idx && "/"}
                  {f.R === idx && <span className="text-[#1CB0F6]">R</span>}
                </div>
                <div
                  className={`w-10 h-11 rounded-xl border-2 flex items-center justify-center font-mono text-sm font-extrabold transition-all ${
                    isOut
                      ? "bg-rose-50 dark:bg-rose-950/50 border-[#FF4B4B] text-rose-600"
                      : isIn
                      ? "bg-[#58CC02] text-white border-[#46A302] scale-105"
                      : inWin
                      ? "bg-teal-50 dark:bg-teal-950/50 border-[#00CD9C] text-teal-800 dark:text-teal-200 scale-105"
                      : "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-secondary)]"
                  }`}
                >
                  {val}
                </div>
                <div className="text-[10px] font-mono text-stone-400">{idx}</div>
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
          <div className="text-[10px] font-extrabold uppercase text-stone-400 mb-1">Original arr[]</div>
          <div className="flex gap-1.5">
            {(f.arr || []).map((v, i) => {
              const inQuery = f.qL != null && i >= f.qL && i <= f.qR;
              const isAct = f.activeIdx === i;
              return (
                <div
                  key={i}
                  className={`w-10 h-10 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs font-bold ${
                    inQuery
                      ? "bg-[#58CC02]/20 border-[#58CC02] text-stone-900 dark:text-white"
                      : isAct
                      ? "bg-amber-100 dark:bg-amber-900/50 border-[#FFC800] text-amber-900 dark:text-amber-100"
                      : "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)]"
                  }`}
                >
                  <span>{v}</span>
                  <span className="text-[8px] text-stone-400">{i}</span>
                </div>
              );
            })}
          </div>
        </div>

        {mode === "prefix" && f.P && (
          <div>
            <div className="text-[10px] font-extrabold uppercase text-[#1CB0F6] mb-1">Prefix Sum P[] (1-indexed)</div>
            <div className="flex gap-1.5">
              {f.P.map((v, i) => {
                const hi = f.ans != null && (i === f.qR + 1 || i === f.qL);
                return (
                  <div
                    key={i}
                    className={`w-10 h-10 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs font-extrabold ${
                      hi
                        ? "bg-[#1CB0F6] text-white border-[#1899D6] scale-105"
                        : "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200"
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
            <div className="text-[10px] font-extrabold uppercase text-[#CE82FF] mb-1">Suffix Sum S[] (right-to-left)</div>
            <div className="flex gap-1.5">
              {f.S.map((v, i) => (
                <div
                  key={i}
                  className={`w-10 h-10 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs font-extrabold ${
                    f.activeIdx === i
                      ? "bg-[#CE82FF] text-white border-[#A560E8] scale-105"
                      : "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200"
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
              <div className="text-[10px] font-extrabold uppercase text-amber-600 mb-1">Difference Array diff[]</div>
              <div className="flex gap-1.5">
                {f.diff.map((v, i) => (
                  <div
                    key={i}
                    className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center font-mono text-xs font-extrabold ${
                      i === f.qL || i === f.qR + 1
                        ? "bg-[#FFC800] text-stone-900 border-[#E5A400]"
                        : "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200"
                    }`}
                  >
                    {v}
                  </div>
                ))}
              </div>
            </div>
            {f.res && (
              <div>
                <div className="text-[10px] font-extrabold uppercase text-[#58CC02] mb-1">Reconstructed (+5 on [{qL}..{qR}])</div>
                <div className="flex gap-1.5">
                  {f.res.map((v, i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-xl border-2 bg-emerald-50 dark:bg-emerald-950/40 border-[#58CC02] text-emerald-800 dark:text-emerald-200 flex items-center justify-center font-mono text-xs font-extrabold"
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
    minK = arr[0],
    cMin = 0;
  f.push({ arr, total, activeLine: 0, vars: { total }, msg: `Add all items in circular array [${arr.join(", ")}] to get total ${total}.` });
  for (let i = 0; i < arr.length; i++) {
    cMax = Math.max(arr[i], cMax + arr[i]);
    maxK = Math.max(maxK, cMax);
    cMin = Math.min(arr[i], cMin + arr[i]);
    minK = Math.min(minK, cMin);
    f.push({
      arr,
      idx: i,
      total,
      maxK,
      minK,
      activeLine: 1,
      vars: { i, maxKadane: maxK, minKadane: minK },
      msg: `Step ${i}: Best positive streak is ${maxK}. Worst negative dip is ${minK}.`,
    });
  }
  const ans = maxK < 0 ? maxK : Math.max(maxK, total - minK);
  f.push({
    arr,
    total,
    maxK,
    minK,
    ans,
    done: true,
    activeLine: 3,
    vars: { nonWrap: maxK, wrap: `${total} - (${minK}) = ${total - minK}`, answer: ans },
    msg: `Subtract worst dip (${minK}) from total (${total}) to get wrap answer ${total - minK}. Final best is ${ans}.`,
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
      <div className="flex items-center justify-center gap-2 flex-wrap py-5">
        {(f.arr || []).map((v, idx) => {
          const inBest = f.done && f.bestSpan && idx >= f.bestSpan[0] && idx <= f.bestSpan[1];
          const inCur = !f.done && f.start != null && f.idx != null && idx >= f.start && idx <= f.idx;
          const isCur = f.idx === idx;
          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              {f.reset && isCur && <span className="text-[9px] font-extrabold uppercase text-[#FF4B4B]">Reset!</span>}
              <div
                className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center font-mono text-sm font-extrabold transition-all ${
                  inBest
                    ? "bg-[#58CC02] text-white border-[#46A302] scale-110"
                    : isCur
                    ? "bg-[#1CB0F6] text-white border-[#1899D6] scale-105"
                    : inCur
                    ? "bg-teal-50 dark:bg-teal-950/40 border-[#00CD9C] text-teal-800 dark:text-teal-200"
                    : v < 0
                    ? "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/50 text-rose-600 dark:text-rose-300"
                    : "bg-white dark:bg-[#22343D] border-stone-200 dark:border-[#2B3F4A] text-stone-700 dark:text-slate-200"
                }`}
              >
                {v}
              </div>
              <div className="text-[10px] font-mono text-stone-400">{idx}</div>
            </div>
          );
        })}
      </div>
    </VizShell>
  );
}
