import React, { useState, useRef } from "react";
import { Plus, Shuffle } from "lucide-react";
import { VizShell, useFramePlayer } from "./VizShell.jsx";

function randArr(n = 8, max = 56) {
  return Array.from({ length: n }, () => 8 + Math.floor(Math.random() * max));
}

// ───────────────────── 1. SORTING LAB ─────────────────────
const SORT_PSEUDO = {
  bubble: [
    "for (int i = 0; i < n; ++i)",
    "  for (int j = 0; j < n - 1 - i; ++j)",
    "    if (a[j] > a[j + 1])",
    "      std::swap(a[j], a[j + 1]);",
    "// rightmost suffix is sorted",
  ],
  selection: [
    "for (int i = 0; i < n; ++i) {",
    "  int minIdx = i;",
    "  for (int j = i + 1; j < n; ++j)",
    "    if (a[j] < a[minIdx]) minIdx = j;",
    "  std::swap(a[i], a[minIdx]); }",
  ],
  insertion: [
    "for (int i = 1; i < n; ++i) {",
    "  int j = i; // slide left into sorted prefix",
    "  while (j > 0 && a[j - 1] > a[j])",
    "    std::swap(a[j - 1], a[j--]);",
    "// prefix a[0..i] is sorted }",
  ],
  merge: [
    "void mergeSort(vector<int>& a, int l, int r) {",
    "  if (l >= r) return;",
    "  int mid = l + (r - l) / 2;",
    "  mergeSort(a, l, mid); mergeSort(a, mid+1, r);",
    "  mergeHalves(a, l, mid, r); }",
  ],
};

function genSortFrames(algo, src) {
  const toks = src.map((v, i) => ({ v, id: "t" + i }));
  const f = [];
  const n = toks.length;
  const sorted = new Set();
  const snap = (marks) => f.push({ tokens: toks.map((t) => ({ ...t })), sorted: [...sorted], ...marks });
  snap({ activeLine: 0, msg: "Select Play or Next to trace each comparison and swap." });

  if (algo === "bubble") {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        snap({ compare: [j, j + 1], activeLine: 2, msg: `Compare ${toks[j].v} and ${toks[j + 1].v}.` });
        if (toks[j].v > toks[j + 1].v) {
          [toks[j], toks[j + 1]] = [toks[j + 1], toks[j]];
          snap({ swap: [j, j + 1], activeLine: 3, msg: `Swap ${toks[j + 1].v} and ${toks[j].v} to move the larger item right.` });
        }
      }
      sorted.add(n - 1 - i);
      snap({ activeLine: 4, msg: `Lock sorted value ${toks[n - 1 - i].v} at index ${n - 1 - i}.` });
    }
  } else if (algo === "selection") {
    for (let i = 0; i < n; i++) {
      let mi = i;
      snap({ key: mi, activeLine: 1, msg: `Start pass at index ${i}. Current smallest value is ${toks[mi].v}.` });
      for (let j = i + 1; j < n; j++) {
        snap({ compare: [mi, j], activeLine: 3, msg: `Check if ${toks[j].v} is smaller than ${toks[mi].v}.` });
        if (toks[j].v < toks[mi].v) mi = j;
      }
      if (mi !== i) {
        [toks[i], toks[mi]] = [toks[mi], toks[i]];
        snap({ swap: [i, mi], activeLine: 4, msg: `Swap smallest value ${toks[i].v} into slot ${i}.` });
      }
      sorted.add(i);
    }
  } else if (algo === "insertion") {
    sorted.add(0);
    for (let i = 1; i < n; i++) {
      let j = i;
      snap({ key: i, activeLine: 1, msg: `Pick ${toks[i].v} to place into the sorted left group.` });
      while (j > 0 && toks[j - 1].v > toks[j].v) {
        snap({ compare: [j - 1, j], activeLine: 2, msg: `Since ${toks[j - 1].v} > ${toks[j].v}, move item left.` });
        [toks[j - 1], toks[j]] = [toks[j], toks[j - 1]];
        snap({ swap: [j - 1, j], activeLine: 3, msg: "Swap neighbor pair left." });
        j--;
      }
      for (let k = 0; k <= i; k++) sorted.add(k);
      snap({ activeLine: 4, msg: `Sorted prefix [0..${i}] is now complete.` });
    }
  } else if (algo === "merge") {
    (function ms(lo, hi) {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      snap({ range: [lo, hi], activeLine: 2, msg: `Split range [${lo}..${hi}] at midpoint ${mid}.` });
      ms(lo, mid);
      ms(mid + 1, hi);
      const left = toks.slice(lo, mid + 1);
      const right = toks.slice(mid + 1, hi + 1);
      const merged = [];
      let i = 0,
        j = 0;
      snap({ range: [lo, hi], activeLine: 4, msg: `Merge sorted halves [${lo}..${mid}] and [${mid + 1}..${hi}].` });
      while (i < left.length && j < right.length) merged.push(left[i].v <= right[j].v ? left[i++] : right[j++]);
      while (i < left.length) merged.push(left[i++]);
      while (j < right.length) merged.push(right[j++]);
      for (let k = 0; k < merged.length; k++) toks[lo + k] = merged[k];
      snap({ range: [lo, hi], place: merged.map((_, k) => lo + k), activeLine: 4, msg: `Save merged sorted range [${lo}..${hi}].` });
    })(0, n - 1);
    for (let k = 0; k < n; k++) sorted.add(k);
  }
  snap({ sorted: [...Array(n).keys()], activeLine: -1, msg: "Sorting complete. Every number sits in sorted order." });
  return f;
}

const SORT_FACTS = {
  bubble: [["Best", "O(n)"], ["Worst", "O(n²)"], ["Space", "O(1)"], ["Stable", "Yes"]],
  selection: [["Best/Worst", "O(n²)"], ["Swaps", "O(n)"], ["Space", "O(1)"], ["Stable", "No"]],
  insertion: [["Best", "O(n)"], ["Worst", "O(n²)"], ["Space", "O(1)"], ["Stable", "Yes"]],
  merge: [["All Cases", "O(n log n)"], ["Space", "O(n)"], ["Stable", "Yes"], ["Paradigm", "Divide & Conquer"]],
};

export function SortingViz() {
  const [algo, setAlgo] = useState("bubble");
  const [src, setSrc] = useState(() => randArr(8));
  const player = useFramePlayer(() => genSortFrames(algo, src), [algo, src]);
  const f = player.frame;
  const toks = f.tokens || src.map((v, k) => ({ v, id: "t" + k }));
  const ids = (player.frames[0]?.tokens || toks).map((t) => t.id);
  const max = Math.max(...toks.map((t) => t.v), 1);
  const idxOf = (id) => toks.findIndex((t) => t.id === id);

  const colorOf = (idx) => {
    if (f.sorted?.includes(idx)) return "bg-[#58CC02]";
    if (f.swap?.includes(idx)) return "bg-[#FF4B4B]";
    if (f.compare?.includes(idx)) return "bg-[#FFC800]";
    if (f.place?.includes(idx) || f.key === idx) return "bg-[#1CB0F6]";
    return "bg-stone-300 dark:bg-slate-600";
  };

  return (
    <VizShell
      title="Sorting Lab"
      subtitle="Slide bars live with synced pseudocode"
      tabs={[
        ["bubble", "Bubble"],
        ["selection", "Selection"],
        ["insertion", "Insertion"],
        ["merge", "Merge"],
      ]}
      activeTab={algo}
      onTab={setAlgo}
      extraToolbar={
        <button
          type="button"
          onClick={() => setSrc(randArr(8))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)]"
        >
          <Shuffle size={13} /> New Random Array
        </button>
      }
      player={player}
      pseudocode={SORT_PSEUDO[algo]}
      activeLine={f.activeLine}
      narration={f.msg}
      facts={SORT_FACTS[algo]}
      howItClicks={
        <p>
          Amber bars compare two numbers. Red bars swap positions. Blue marks active writes, and green locks sorted
          items in place. Merge Sort splits into halves so total work stays O(n log n).
        </p>
      }
    >
      <div className="overflow-x-auto py-1">
        <div className="relative mx-auto" style={{ width: toks.length * 40, height: 175 }}>
          {ids.map((id) => {
            const idx = idxOf(id);
            const tok = toks[idx];
            if (!tok) return null;
            const dim = f.range && (idx < f.range[0] || idx > f.range[1]);
            return (
              <div
                key={id}
                className="absolute bottom-0 h-full flex flex-col justify-end items-center"
                style={{
                  width: 30,
                  transform: `translateX(${idx * 40}px)`,
                  transition: "transform .32s cubic-bezier(.4,0,.2,1)",
                }}
              >
                <div
                  className={`w-full rounded-t-lg transition-colors duration-200 ${colorOf(idx)} ${dim ? "opacity-35" : ""}`}
                  style={{ height: 22 + (tok.v / max) * 124 }}
                />
                <div className="mt-1 text-[11px] font-mono font-bold text-stone-600 dark:text-slate-300">{tok.v}</div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px] font-bold text-stone-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[#FFC800]" /> Compare</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[#FF4B4B]" /> Swap</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[#1CB0F6]" /> Active</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[#58CC02]" /> Sorted</span>
        </div>
      </div>
    </VizShell>
  );
}

// ───────────────────── 2. SEARCH LAB (BINARY vs LINEAR) ─────────────────────
const SEARCH_PSEUDO = {
  binary: [
    "int lo = 0, hi = (int)a.size() - 1;",
    "while (lo <= hi) {",
    "  int mid = lo + (hi - lo) / 2;",
    "  if (a[mid] == target) return mid;",
    "  if (a[mid] < target) lo = mid + 1; else hi = mid - 1;",
  ],
  linear: [
    "for (int i = 0; i < (int)a.size(); ++i)",
    "  if (a[i] == target)",
    "    return i; // found!",
    "return -1;",
  ],
};

function genSearchFrames(mode, arr, target) {
  const f = [];
  if (mode === "linear") {
    f.push({ i: 0, checks: 0, activeLine: 0, msg: `Start linear search for target ${target} at index 0.` });
    for (let i = 0; i < arr.length; i++) {
      f.push({ i, checks: i + 1, activeLine: 1, msg: `Compare arr[${i}] (${arr[i]}) against target ${target}.` });
      if (arr[i] === target) {
        f.push({ i, found: i, checks: i + 1, activeLine: 2, msg: `Found ${target} at index ${i} after ${i + 1} checks.` });
        return f;
      }
    }
    f.push({ checks: arr.length, activeLine: 3, msg: `Target ${target} is not in this array.` });
    return f;
  }

  let lo = 0,
    hi = arr.length - 1,
    checks = 0;
  f.push({ lo, hi, checks, activeLine: 0, msg: `Search sorted array [${lo}..${hi}] for target ${target}.` });
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    checks++;
    f.push({ lo, hi, mid, checks, activeLine: 2, msg: `Check middle index ${mid} holding value ${arr[mid]}.` });
    if (arr[mid] === target) {
      f.push({ lo, hi, mid, found: mid, checks, activeLine: 3, msg: `Found ${target} at index ${mid} in ${checks} checks.` });
      return f;
    }
    if (arr[mid] < target) {
      lo = mid + 1;
      f.push({ lo, hi, mid, checks, activeLine: 4, msg: `Since ${arr[mid]} < ${target}, discard left half and set lo = ${lo}.` });
    } else {
      hi = mid - 1;
      f.push({ lo, hi, mid, checks, activeLine: 4, msg: `Since ${arr[mid]} > ${target}, discard right half and set hi = ${hi}.` });
    }
  }
  f.push({ lo, hi, checks, activeLine: 1, msg: `Bounds crossed. Target ${target} is not in the array.` });
  return f;
}

export function SearchViz() {
  const [mode, setMode] = useState("binary");
  const [data, setData] = useState(() => {
    const arr = [4, 9, 13, 18, 24, 29, 35, 41, 48, 55];
    return { arr, target: 41 };
  });
  const player = useFramePlayer(() => genSearchFrames(mode, data.arr, data.target), [mode, data]);
  const f = player.frame;

  return (
    <VizShell
      title="Search Lab: Binary vs Linear"
      subtitle="Compare halving O(log n) vs scanning O(n)"
      tabs={[
        ["binary", "Binary Search O(log n)"],
        ["linear", "Linear Search O(n)"],
      ]}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        <>
          <span className="text-xs font-bold text-stone-500 dark:text-slate-400">
            Target: <span className="font-mono text-[#1CB0F6]">{data.target}</span> (tap any tile to change target)
          </span>
          <button
            type="button"
            onClick={() => {
              const a = randArr(10, 50).sort((x, y) => x - y);
              setData({ arr: a, target: a[Math.min(a.length - 1, Math.floor(Math.random() * a.length))] });
            }}
            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)]"
          >
            <Shuffle size={12} /> New numbers
          </button>
        </>
      }
      player={player}
      pseudocode={SEARCH_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      whenToUse="LeetCode gives a sorted array or asks for O(log n) speed / first bad version -> Binary Search."
      vars={{ checks: f.checks || 0, ...(mode === "binary" ? { lo: f.lo ?? 0, mid: f.mid ?? "-", hi: f.hi ?? data.arr.length - 1 } : { i: f.i ?? 0 }) }}
      facts={mode === "binary" ? [["Time", "O(log n)"], ["Space", "O(1)"], ["Needs", "Sorted"]] : [["Time", "O(n)"], ["Space", "O(1)"], ["Needs", "None"]]}
      howItClicks={
        <p>
          Select any array number above to set a new target. Compare how few steps Binary Search uses against Linear
          Search.
        </p>
      }
    >
      <div className="flex items-end justify-center gap-1.5 flex-wrap py-3">
        {data.arr.map((v, idx) => {
          const inRange = mode === "binary" ? f.lo != null && idx >= f.lo && idx <= f.hi : true;
          const isMid = mode === "binary" ? f.mid === idx : f.i === idx;
          const isFound = f.found === idx;
          let cls = "bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-soft)] opacity-45";
          if (inRange) cls = "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-strong)]";
          if (isMid) cls = "bg-[var(--sem-warn-soft)] text-[var(--sem-warn)] border-[var(--sem-warn)] border-2 scale-105";
          if (isFound) cls = "bg-[var(--sem-positive)] text-white border-[var(--sem-positive)] border-2 scale-110";
          const tags = [];
          if (mode === "binary") {
            if (f.lo === idx) tags.push("lo");
            if (f.mid === idx) tags.push("mid");
            if (f.hi === idx) tags.push("hi");
          } else if (f.i === idx) {
            tags.push("i");
          }
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setData((d) => ({ ...d, target: v }))}
              className="flex flex-col items-center gap-1 group cursor-pointer"
            >
              <div className="h-4 text-[10px] font-mono font-extrabold text-[#1CB0F6]">{tags.join("/")}</div>
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-sm font-mono font-bold transition-all ${cls}`}>
                {v}
              </div>
              <div className="text-[10px] font-mono text-stone-400">{idx}</div>
            </button>
          );
        })}
      </div>
    </VizShell>
  );
}

// ───────────────────── 3. STACK, QUEUE & DEQUE LAB ─────────────────────
const SQ_PSEUDO = {
  stack: [
    "std::stack<int> st;",
    "st.push(val);     // O(1) onto top",
    "int top = st.top();",
    "st.pop();         // O(1) LIFO removal",
  ],
  queue: [
    "std::queue<int> q;",
    "q.push(val);      // O(1) append at rear",
    "int fr = q.front();",
    "q.pop();          // O(1) FIFO removal",
  ],
  deque: [
    "std::deque<int> dq;",
    "dq.push_front(x); // O(1) at left end",
    "dq.push_back(y);  // O(1) at right end",
    "dq.pop_front();   // O(1) remove either end",
  ],
};

export function StackQueueViz({ initialMode = "stack" }) {
  const validInit = initialMode === "queue" || initialMode === "deque" ? initialMode : "stack";
  const [mode, setMode] = useState(validInit);
  const nextItemId = useRef(4);
  const [items, setItems] = useState([
    { id: 1, v: 12 },
    { id: 2, v: 27 },
    { id: 3, v: 45 },
  ]);
  const [nextVal, setNextVal] = useState(64);
  const [lastOp, setLastOp] = useState(
    validInit === "deque"
      ? "Push or pop at either front or back in O(1) time."
      : "Select Push or Pop to change items in O(1) time."
  );

  const pushOrEnqueue = () => {
    const id = nextItemId.current++;
    setItems((s) => [...s, { id, v: nextVal }]);
    setLastOp(
      mode === "stack"
        ? `Push ${nextVal} onto the stack top in O(1) time.`
        : `Add ${nextVal} to the ${mode === "deque" ? "deque back" : "queue rear"} in O(1) time.`
    );
    setNextVal(Math.floor(Math.random() * 89) + 10);
  };

  const pushFront = () => {
    const id = nextItemId.current++;
    setItems((s) => [{ id, v: nextVal }, ...s]);
    setLastOp(`Push ${nextVal} onto deque front in O(1) time.`);
    setNextVal(Math.floor(Math.random() * 89) + 10);
  };

  const popOrDequeue = () => {
    if (!items.length) return;
    if (mode === "stack") {
      const top = items[items.length - 1].v;
      setItems((s) => s.slice(0, -1));
      setLastOp(`Pop ${top} from the stack top (LIFO order).`);
    } else {
      const front = items[0].v;
      setItems((s) => s.slice(1));
      setLastOp(`Pop ${front} from the ${mode === "deque" ? "deque front" : "queue front (FIFO order)"}.`);
    }
  };

  const popBack = () => {
    if (!items.length) return;
    const back = items[items.length - 1].v;
    setItems((s) => s.slice(0, -1));
    setLastOp(`Pop ${back} from deque back in O(1) time.`);
  };

  return (
    <VizShell
      title="Stack, Queue & Deque"
      subtitle="Interactive O(1) linear container sandbox"
      tabs={[
        ["stack", "Stack (LIFO)"],
        ["queue", "Queue (FIFO)"],
        ["deque", "Deque (Both Ends)"],
      ]}
      activeTab={mode}
      onTab={(m) => {
        setMode(m);
        setItems([
          { id: nextItemId.current++, v: 12 },
          { id: nextItemId.current++, v: 27 },
          { id: nextItemId.current++, v: 45 },
        ]);
        setLastOp(
          m === "stack"
            ? "Open Stack (LIFO) view."
            : m === "queue"
            ? "Open Queue (FIFO) view."
            : "Open Deque (push/pop at both front & back) view."
        );
      }}
      pseudocode={SQ_PSEUDO[mode]}
      activeLine={1}
      narration={lastOp}
      facts={
        mode === "deque"
          ? [["Push Front/Back", "O(1)"], ["Pop Front/Back", "O(1)"], ["Random [i]", "O(1)"]]
          : [["Push/Enqueue", "O(1)"], ["Pop/Dequeue", "O(1)"], ["Peek", "O(1)"]]
      }
      howItClicks={
        mode === "stack" ? (
          <p>Last-In First-Out stacks power function calls, DFS walks, undo buttons, and balanced bracket checks.</p>
        ) : mode === "queue" ? (
          <p>First-In First-Out queues power BFS level walks, task schedules, and waiting lines.</p>
        ) : (
          <p>A Deque (Double-Ended Queue) unlocks O(1) push and pop at BOTH ends — powering sliding-window maximums and undo/redo histories.</p>
        )
      }
    >
      <div className="space-y-4">
        <div className="min-h-[140px] flex items-center justify-center">
          {mode === "stack" ? (
            <div className="flex flex-col-reverse items-center gap-1.5">
              {items.length === 0 && <div className="text-xs font-bold text-[var(--text-muted)]">Empty Stack</div>}
              {items.map((it, idx) => {
                const isTop = idx === items.length - 1;
                return (
                  <div
                    key={it.id}
                    className={`w-32 py-2 rounded-xl border-2 text-center font-mono text-sm font-bold transition-all ${
                      isTop
                        ? "bg-[var(--sem-positive-soft)] border-[var(--sem-positive)] text-[var(--text-main)] scale-105"
                        : "bg-[var(--bg-subtle)] border-[var(--border-soft)] text-[var(--text-main)]"
                    }`}
                  >
                    {it.v} {isTop && <span className="text-[10px] font-sans uppercase text-[var(--sem-positive)] ml-1">← top</span>}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-wrap justify-center">
              {items.length === 0 && <div className="text-xs font-bold text-[var(--text-muted)]">{mode === "deque" ? "Empty Deque" : "Empty Queue"}</div>}
              {items.map((it, idx) => {
                const isFront = idx === 0;
                const isRear = idx === items.length - 1;
                return (
                  <div
                    key={it.id}
                    className={`px-4 py-2.5 rounded-xl border-2 text-center font-mono text-sm font-bold transition-all ${
                      isFront
                        ? "bg-[var(--sem-warn-soft)] border-[var(--sem-warn)] text-[var(--text-main)]"
                        : isRear
                        ? "bg-[var(--sem-info-soft)] border-[var(--sem-info)] text-[var(--text-main)]"
                        : "bg-[var(--bg-subtle)] border-[var(--border-soft)] text-[var(--text-main)]"
                    }`}
                  >
                    <div>{it.v}</div>
                    {isFront && <div className="text-[9px] font-sans font-extrabold uppercase text-[var(--sem-warn)]">front</div>}
                    {isRear && !isFront && <div className="text-[9px] font-sans font-extrabold uppercase text-[var(--sem-info)]">{mode === "deque" ? "back" : "rear"}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {mode === "deque" && (
            <button
              type="button"
              onClick={pushFront}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--sem-warn)] text-white px-3.5 py-2 text-xs font-bold transition-opacity hover:opacity-90"
            >
              <Plus size={14} /> Push Front {nextVal}
            </button>
          )}
          <button
            type="button"
            onClick={pushOrEnqueue}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] text-white px-4 py-2 text-xs font-bold transition-opacity hover:opacity-90"
          >
            <Plus size={14} /> {mode === "stack" ? `Push ${nextVal}` : mode === "deque" ? `Push Back ${nextVal}` : `Enqueue ${nextVal}`}
          </button>
          <button
            type="button"
            disabled={!items.length}
            onClick={popOrDequeue}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-main)] px-4 py-2 text-xs font-bold hover:border-[var(--accent-primary)] disabled:opacity-40"
          >
            {mode === "stack" ? "Pop (Top)" : mode === "deque" ? "Pop Front" : "Dequeue (Front)"}
          </button>
          {mode === "deque" && (
            <button
              type="button"
              disabled={!items.length}
              onClick={popBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3.5 py-2 text-xs font-bold hover:border-[var(--accent-primary)] disabled:opacity-40"
            >
              Pop Back
            </button>
          )}
        </div>
      </div>
    </VizShell>
  );
}

// ───────────────────── 4. BASIC LINKED LIST LAB ─────────────────────
export function LinkedListViz() {
  const [nodes, setNodes] = useState([{ id: 1, v: 10 }, { id: 2, v: 25 }, { id: 3, v: 40 }]);
  const [msg, setMsg] = useState("Select Add or Delete to watch head and tail pointers relink.");
  const nextId = useRef(4);
  const mk = () => ({ id: nextId.current++, v: 10 + Math.floor(Math.random() * 85) });

  return (
    <VizShell
      title="Singly Linked List"
      subtitle="Node data + next pointer links"
      narration={msg}
      facts={[["Insert Head", "O(1)"], ["Delete Head", "O(1)"], ["Access [k]", "O(n)"]]}
      howItClicks={
        <p>
          Adding at head points the new node at old head and updates head. Zero array elements move or shift.
        </p>
      }
    >
      <div className="space-y-4">
        <div className="overflow-x-auto py-5 px-2 flex items-center justify-start sm:justify-center">
          {nodes.length === 0 ? (
            <span className="text-sm font-mono text-stone-400">head → null (empty list)</span>
          ) : (
            <div className="flex items-center gap-1.5">
              {nodes.map((nd, idx) => (
                <div key={nd.id} className="flex items-center gap-1.5">
                  <div className="relative flex flex-col items-center">
                    {idx === 0 && (
                      <span className="absolute -top-5 text-[10px] font-mono font-extrabold text-[var(--sem-positive)] uppercase">
                        head
                      </span>
                    )}
                    <div className="flex items-stretch rounded-xl border-2 border-[var(--sem-positive)] overflow-hidden shadow-sm">
                      <div className="px-3 py-2 font-mono text-sm font-bold text-[var(--text-main)] bg-[var(--sem-positive-soft)]">
                        {nd.v}
                      </div>
                      <div className="px-2 py-2 flex items-center bg-[var(--bg-surface)] border-l border-[var(--border-soft)] text-[var(--accent-primary-ink)] font-mono text-xs font-bold">
                        -&gt;
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <span className="ml-1 text-xs font-mono font-bold text-[var(--text-muted)]">null</span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              const nd = mk();
              setNodes((ns) => [nd, ...ns]);
              setMsg(`Add ${nd.v} at head in O(1) time.`);
            }}
            className="rounded-xl bg-[var(--accent-primary)] text-white px-3.5 py-2 text-xs font-bold transition-opacity hover:opacity-90"
          >
            + Head
          </button>
          <button
            type="button"
            onClick={() => {
              const nd = mk();
              setNodes((ns) => [...ns, nd]);
              setMsg(`Append ${nd.v} at tail.`);
            }}
            className="rounded-xl bg-[var(--cta-bg)] text-[var(--cta-text)] px-3.5 py-2 text-xs font-bold transition-opacity hover:opacity-90"
          >
            + Tail
          </button>
          <button
            type="button"
            disabled={!nodes.length}
            onClick={() => {
              setNodes((ns) => ns.slice(1));
              setMsg("Remove head and move head to head->next in O(1) time.");
            }}
            className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] disabled:opacity-40"
          >
            - Head
          </button>
          <button
            type="button"
            disabled={!nodes.length}
            onClick={() => {
              setNodes((ns) => ns.slice(0, -1));
              setMsg("Remove tail after walking to the node before null.");
            }}
            className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] disabled:opacity-40"
          >
            - Tail
          </button>
        </div>
      </div>
    </VizShell>
  );
}

// ───────────────────── 5. COMPLEXITY BIG-O LAB ─────────────────────
const BIGO_CLASSES = [
  { k: "O(1)", f: () => 1, col: "#58CC02" },
  { k: "O(log n)", f: (n) => Math.log2(n), col: "#1CB0F6" },
  { k: "O(n)", f: (n) => n, col: "#00CD9C" },
  { k: "O(n log n)", f: (n) => n * Math.log2(n), col: "#FF9600" },
  { k: "O(n²)", f: (n) => n * n, col: "#FF4B4B" },
];

export function ComplexityViz() {
  const [n, setN] = useState(16);
  const MAXX = 32,
    W = 320,
    H = 180,
    pad = 10;
  const maxY = Math.log2(MAXX * MAXX + 1);
  const sx = (x) => pad + (x / MAXX) * (W - 2 * pad);
  const sy = (val) => H - pad - (Math.log2(val + 1) / maxY) * (H - 2 * pad);
  const path = (f) => {
    let d = "";
    for (let x = 1; x <= MAXX; x++) d += (x === 1 ? "M" : "L") + sx(x).toFixed(1) + " " + sy(f(x)).toFixed(1) + " ";
    return d;
  };

  return (
    <VizShell
      title="Big-O Growth Chart"
      subtitle="Slide n to compare asymptotic curves"
      narration={`For n = ${n}, O(log n) uses about ${Math.max(1, Math.round(Math.log2(n)))} steps while O(n²) uses ${n * n} steps.`}
      facts={[["Fastest", "O(1) / O(log n)"], ["Practical Sort", "O(n log n)"], ["Nested Loop", "O(n²)"]]}
      howItClicks={
        <p>
          Doubling n doubles O(n) steps and increases O(log n) by one step. Doubling n multiplies O(n²) steps by four.
        </p>
      }
    >
      <div className="space-y-3">
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="max-h-48">
          <line x1={sx(n)} y1={pad} x2={sx(n)} y2={H - pad} stroke="currentColor" className="text-stone-300 dark:text-slate-600" strokeWidth="1.5" strokeDasharray="4 3" />
          {BIGO_CLASSES.map((c) => (
            <path key={c.k} d={path(c.f)} fill="none" stroke={c.col} strokeWidth="2.8" strokeLinecap="round" />
          ))}
          {BIGO_CLASSES.map((c) => (
            <circle key={c.k} cx={sx(n)} cy={sy(c.f(n))} r="4.2" fill={c.col} stroke="#fff" strokeWidth="1" />
          ))}
        </svg>
        <div>
          <div className="flex justify-between text-xs font-bold text-[var(--text-secondary)] mb-1">
            <span>Input size n</span>
            <span className="font-mono text-[var(--accent-primary-ink)]">{n}</span>
          </div>
          <input type="range" aria-label="Input size n" min="2" max={MAXX} value={n} onChange={(e) => setN(+e.target.value)} className="w-full accent-[var(--accent-primary)]" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {BIGO_CLASSES.map((c) => (
            <div key={c.k} className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-center">
              <div className="text-[11px] font-mono font-extrabold" style={{ color: c.col }}>{c.k}</div>
              <div className="text-xs font-mono font-bold text-[var(--text-main)]">≈{Math.max(1, Math.round(c.f(n)))}</div>
            </div>
          ))}
        </div>
      </div>
    </VizShell>
  );
}

// ───────────────────── 6. ARRAY & VECTOR INTERNALS LAB ─────────────────────
const ARR_PSEUDO = {
  memory: [
    "int a[5] = {14, 29, 8, 42, 17};",
    "int val = a[idx]; // addr = base + idx * 4 -> O(1)",
    "// Insert at mid -> shift a[idx..n-1] right in O(n)",
    "a.insert(a.begin() + 1, 99);",
  ],
  vector: [
    "vector<int> v; // size = 0, cap = 0",
    "v.push_back(x);",
    "if (size == cap) reallocate(cap ? cap * 2 : 1);",
    "// Amortized O(1) push_back despite rare O(n) doubles",
  ],
};

function genArrayInternalsFrames(mode, targetIdx) {
  if (mode === "memory") {
    const arr = [14, 29, 8, 42, 17];
    const base = 0x1000;
    const addr = `0x${(base + targetIdx * 4).toString(16)}`;
    return [
      {
        arr,
        hl: -1,
        shifted: [],
        activeLine: 0,
        vars: { base: "0x1000", elemBytes: 4 },
        msg: "Contiguous RAM: 5 ints sit back-to-back with 4 bytes per locker.",
      },
      {
        arr,
        hl: targetIdx,
        shifted: [],
        activeLine: 1,
        vars: { index: targetIdx, address: addr, value: arr[targetIdx] },
        msg: `Instant jump: 0x1000 + ${targetIdx} * 4 = ${addr} reads a[${targetIdx}] = ${arr[targetIdx]} in O(1).`,
      },
      {
        arr: [14, 29, 8, 42, 17],
        hl: 1,
        shifted: [1, 2, 3, 4],
        activeLine: 2,
        vars: { insertAt: 1, shifts: 4 },
        msg: "Middle insert at index 1 forces elements 1..4 to slide one slot right (O(n) work).",
      },
      {
        arr: [14, 99, 29, 8, 42, 17],
        hl: 1,
        shifted: [],
        activeLine: 3,
        vars: { newSize: 6, inserted: 99 },
        msg: "Inserted 99 at index 1 after shifting all trailing items.",
      },
    ];
  }

  // Dynamic vector capacity doubling (1 -> 2 -> 4 -> 8)
  const vals = [10, 20, 30, 40, 50];
  const frames = [
    { arr: [], cap: 1, hl: -1, doubled: false, activeLine: 0, vars: { size: 0, cap: 1 }, msg: "Start with empty vector buffer of capacity 1." },
  ];
  let cap = 1;
  const cur = [];
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i];
    if (cur.length === cap) {
      cap *= 2;
      frames.push({
        arr: [...cur],
        cap,
        hl: -1,
        doubled: true,
        activeLine: 2,
        vars: { size: cur.length, newCap: cap, copied: cur.length },
        msg: `Buffer full! Allocate 2x block (cap = ${cap}) and copy ${cur.length} items.`,
      });
    }
    cur.push(v);
    frames.push({
      arr: [...cur],
      cap,
      hl: cur.length - 1,
      doubled: false,
      activeLine: 1,
      vars: { pushed: v, size: cur.length, cap },
      msg: `push_back(${v}) lands straight into open slot #${cur.length - 1}.`,
    });
  }
  return frames;
}

export function ArrayInternalsViz({ initialMode = "memory" }) {
  const [mode, setMode] = useState(initialMode === "vector" ? "vector" : "memory");
  const [idx, setIdx] = useState(3);
  const player = useFramePlayer(() => genArrayInternalsFrames(mode, idx), [mode, idx]);
  const f = player.frame;

  return (
    <VizShell
      title="Array & Dynamic Vector Internals"
      subtitle="Contiguous O(1) memory addressing vs dynamic 2x vector growth"
      tabs={[
        ["memory", "Static Array RAM"],
        ["vector", "Dynamic Vector (2x Grow)"],
      ]}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode === "memory" && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <span className="text-[var(--text-muted)]">Read index:</span>
            {[0, 1, 2, 3, 4].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIdx(i)}
                className={`rounded-lg border px-2.5 py-1 transition-colors ${
                  idx === i
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)] font-bold"
                    : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                a[{i}]
              </button>
            ))}
          </div>
        )
      }
      player={player}
      pseudocode={ARR_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={
        mode === "memory"
          ? [["a[i] Read", "O(1)"], ["Middle Insert", "O(n)"], ["Layout", "Contiguous"]]
          : [["push_back", "Amortized O(1)"], ["Growth", "2x Capacity"], ["Cache Locality", "High"]]
      }
      howItClicks={
        mode === "memory" ? (
          <p>Arrays jump straight to any element in 1 arithmetic step (<code>base + i * 4</code>), making reads O(1) and middle insertions O(n).</p>
        ) : (
          <p><code>std::vector</code> doubles capacity (1 → 2 → 4 → 8) when full so most <code>push_back</code> calls take O(1) time.</p>
        )
      }
    >
      {mode === "memory" ? (
        <div className="flex flex-wrap justify-center gap-2 py-2">
          {(f.arr || []).map((val, i) => {
            const isHl = f.hl === i;
            const isShift = (f.shifted || []).includes(i);
            const addr = `0x${(0x1000 + i * 4).toString(16)}`;
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-mono text-[var(--text-muted)]">{addr}</span>
                <div
                  className={`min-w-[52px] px-3 py-2.5 rounded-xl border-2 font-mono text-sm font-bold text-center tabular-nums transition-colors ${
                    isHl
                      ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white"
                      : isShift
                      ? "bg-[var(--sem-warn-soft)] border-[var(--sem-warn-border)] text-[var(--sem-warn)]"
                      : "bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-main)]"
                  }`}
                >
                  {val}
                </div>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">[{i}]</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3 py-2">
          <div className="flex flex-wrap justify-center gap-2">
            {Array.from({ length: f.cap || 1 }).map((_, i) => {
              const filled = i < (f.arr || []).length;
              const isHl = f.hl === i;
              return (
                <div
                  key={i}
                  className={`w-12 h-12 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs font-bold tabular-nums transition-colors ${
                    isHl
                      ? "bg-[var(--sem-positive)] border-[var(--sem-positive)] text-white"
                      : filled
                      ? "bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-main)]"
                      : "border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                  }`}
                >
                  <span>{filled ? f.arr[i] : "·"}</span>
                  <span className="text-[9px] opacity-70">[{i}]</span>
                </div>
              );
            })}
          </div>
          {f.doubled && (
            <div className="text-center text-xs font-mono text-[var(--sem-warn)]">
              Reallocated buffer to capacity {f.cap}
            </div>
          )}
        </div>
      )}
    </VizShell>
  );
}
