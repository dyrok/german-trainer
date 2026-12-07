import React, { useState } from "react";
import { VizShell, useFramePlayer } from "./VizShell.jsx";

const LL_PSEUDO = {
  reverse: [
    "ListNode *prev = nullptr, *cur = head;",
    "while (cur != nullptr) {",
    "  ListNode* nxt = cur->next; // save rest",
    "  cur->next = prev; // flip pointer back",
    "  prev = cur; cur = nxt;",
  ],
  kgroup: [
    "if (countRemaining(cur) < k) return cur;",
    "reverseExactlyK(cur, k); // flip k links",
    "prevTail->next = newHead;",
    "prevTail = groupTail; // advance to next",
  ],
  merge: [
    "ListNode dummy(0), *tail = &dummy;",
    "while (l1 && l2) {",
    "  if (l1->val <= l2->val) tail->next = l1, l1 = l1->next;",
    "  else tail->next = l2, l2 = l2->next;",
    "tail->next = l1 ? l1 : l2; return dummy.next;",
  ],
  floyd: [
    "ListNode *slow = head, *fast = head;",
    "while (fast && fast->next) slow = slow->next, fast = fast->next->next;",
    "if (slow == fast) /* cycle detected! */",
    "slow = head; while (slow != fast) slow=slow->next, fast=fast->next;",
    "prev->next = nullptr; // break loop safely",
  ],
  fastslow: [
    "ListNode dummy(0, head); auto *slow = &dummy, *fast = &dummy;",
    "for (int i = 0; i <= n; ++i) fast = fast->next;",
    "while (fast != nullptr) slow = slow->next, fast = fast->next;",
    "slow->next = slow->next->next; // unlink target",
  ],
};

function genAdvLLFrames(mode) {
  const f = [];
  if (mode === "reverse") {
    const vals = [10, 20, 30, 40];
    let prev = -1,
      curr = 0;
    const dirs = [1, 1, 1, 1]; // 1 = forward, -1 = reversed
    f.push({ vals, prev, curr, dirs: [...dirs], activeLine: 0, vars: { prev: "null", curr: "10" }, msg: "Set prev to null. Set curr to node 10." });
    while (curr < vals.length) {
      const nxt = curr + 1;
      f.push({ vals, prev, curr, nxt, dirs: [...dirs], activeLine: 2, vars: { prev: prev < 0 ? "null" : vals[prev], curr: vals[curr], nxt: nxt < vals.length ? vals[nxt] : "null" }, msg: `Save next node ${nxt < vals.length ? vals[nxt] : "null"} inside nxt.` });
      dirs[curr] = -1;
      f.push({ vals, prev, curr, nxt, dirs: [...dirs], flipped: curr, activeLine: 3, vars: { flipped: `${vals[curr]} -> ${prev < 0 ? "null" : vals[prev]}` }, msg: `Point node ${vals[curr]} backward to ${prev < 0 ? "null" : vals[prev]}.` });
      prev = curr;
      curr = nxt;
      f.push({ vals, prev, curr, dirs: [...dirs], activeLine: 4, vars: { prev: vals[prev], curr: curr < vals.length ? vals[curr] : "null" }, msg: `Move prev to ${vals[prev]}. Move curr to ${curr < vals.length ? vals[curr] : "null"}.` });
    }
    f.push({ vals, prev, curr, dirs: [...dirs], done: true, activeLine: 1, vars: { newHead: "40" }, msg: "List reversed. New head sits on node 40." });
    return f;
  }

  if (mode === "kgroup") {
    const vals = [1, 2, 3, 4, 5];
    f.push({ vals, groups: [[0, 1], [2, 3], [4]], k: 2, order: [1, 2, 3, 4, 5], activeLine: 0, msg: "Reverse [1, 2, 3, 4, 5] in groups of 2 nodes." });
    f.push({ vals: [2, 1, 3, 4, 5], k: 2, doneIdx: [0, 1], activeLine: 1, msg: "Reverse group 1 from [1, 2] to [2, 1]." });
    f.push({ vals: [2, 1, 4, 3, 5], k: 2, doneIdx: [0, 1, 2, 3], activeLine: 2, msg: "Reverse group 2 to [4, 3]. Connect node 1 to node 4." });
    f.push({ vals: [2, 1, 4, 3, 5], k: 2, doneIdx: [0, 1, 2, 3], tailLeft: 4, activeLine: 0, msg: "Keep trailing [5] untouched because its length is less than k." });
    return f;
  }

  if (mode === "merge") {
    const l1 = [1, 4, 7],
      l2 = [2, 3, 8];
    let i = 0,
      j = 0,
      merged = [];
    f.push({ l1, l2, i, j, merged: [], activeLine: 0, msg: "Compare front node of List A [1, 4, 7] and List B [2, 3, 8]." });
    while (i < l1.length && j < l2.length) {
      if (l1[i] <= l2[j]) {
        merged.push(l1[i]);
        f.push({ l1, l2, i: i + 1, j, merged: [...merged], activeLine: 2, msg: `Since ${l1[i]} <= ${l2[j]}, attach ${l1[i]} from List A.` });
        i++;
      } else {
        merged.push(l2[j]);
        f.push({ l1, l2, i, j: j + 1, merged: [...merged], activeLine: 3, msg: `Since ${l2[j]} < ${l1[i]}, attach ${l2[j]} from List B.` });
        j++;
      }
    }
    const rem = i < l1.length ? l1.slice(i) : l2.slice(j);
    merged = [...merged, ...rem];
    f.push({ l1, l2, i: l1.length, j: l2.length, merged, done: true, activeLine: 4, msg: `Attach the leftover tail [${rem.join(", ")}] in O(1) time.` });
    return f;
  }

  if (mode === "floyd") {
    // 5 nodes: 0 -> 1 -> 2 -> 3 -> 4 -> back to 2!
    const vals = [10, 20, 30, 40, 50];
    const nextOf = (idx) => (idx === 4 ? 2 : idx + 1);
    let slow = 0,
      fast = 0;
    f.push({ vals, slow, fast, loopStart: 2, activeLine: 0, vars: { slow: 10, fast: 10 }, msg: "Nodes 30, 40, and 50 loop back to 30. Start slow and fast at 10." });
    for (let step = 0; step < 5; step++) {
      slow = nextOf(slow);
      fast = nextOf(nextOf(fast));
      const met = slow === fast;
      f.push({
        vals,
        slow,
        fast,
        loopStart: 2,
        met,
        activeLine: met ? 2 : 1,
        vars: { slow: vals[slow], fast: vals[fast] },
        msg: met ? `Cycle found. Both pointers meet at node ${vals[slow]}.` : `Move slow 1 step to ${vals[slow]}. Move fast 2 steps to ${vals[fast]}.`,
      });
      if (met) break;
    }
    slow = 0;
    f.push({ vals, slow, fast, loopStart: 2, phase2: true, activeLine: 3, vars: { slow: vals[slow], fast: vals[fast] }, msg: "Phase 2: Set slow back to head 10. Keep fast at the meeting node." });
    while (slow !== fast) {
      slow = nextOf(slow);
      fast = nextOf(fast);
      f.push({
        vals,
        slow,
        fast,
        loopStart: 2,
        phase2: true,
        activeLine: 3,
        vars: { slow: vals[slow], fast: vals[fast] },
        msg: slow === fast ? `Both pointers meet at loop start ${vals[slow]}.` : `Move both pointers 1 step: slow is ${vals[slow]}, fast is ${vals[fast]}.`,
      });
    }
    f.push({
      vals,
      slow,
      fast,
      loopBroken: true,
      activeLine: 4,
      vars: { entry: vals[slow], removedEdge: "50 -> null" },
      msg: "Set node 50 next pointer to null. Loop is safely removed.",
    });
    return f;
  }

  // Fast & Slow: Delete Nth from end (n = 2 on [10, 20, 30, 40])
  const vals = ["D", 10, 20, 30, 40];
  let slow = 0,
    fast = 0;
  f.push({ vals, slow, fast, activeLine: 0, vars: { n: 2, slow: "D", fast: "D" }, msg: "Delete 2nd node from end (30). Start slow and fast on dummy D." });
  for (let step = 0; step < 3; step++) {
    fast++;
    f.push({ vals, slow, fast, activeLine: 1, vars: { slow: vals[slow], fast: vals[fast] ?? "null" }, msg: `Move fast forward step ${step + 1} of 3 to open a gap of 3.` });
  }
  while (fast < vals.length) {
    slow++;
    fast++;
    f.push({
      vals,
      slow,
      fast,
      activeLine: 2,
      vars: { slow: vals[slow], fast: vals[fast] ?? "null" },
      msg: fast >= vals.length ? `Fast reached null. Slow stops at ${vals[slow]} right before target 30.` : `Move both 1 step: slow is at ${vals[slow]}, fast is at ${vals[fast]}.`,
    });
  }
  f.push({
    vals: ["D", 10, 20, 40],
    slow,
    deleted: 30,
    activeLine: 3,
    vars: { removed: 30 },
    msg: "Set node 20 next pointer to 40. Target 30 is removed in one pass.",
  });
  return f;
}

export function AdvLinkedListViz({ initialMode = "floyd" }) {
  const [mode, setMode] = useState(initialMode);
  const player = useFramePlayer(() => genAdvLLFrames(mode), [mode]);
  const f = player.frame;

  return (
    <VizShell
      title="Advanced Linked Lists Lab"
      subtitle="Pointer surgery, K-groups & Floyd's Cycle Removal"
      tabs={[
        ["floyd", "Floyd Cycle + Remove"],
        ["reverse", "Reverse List"],
        ["kgroup", "Reverse K-Group"],
        ["merge", "Merge 2 Sorted"],
        ["fastslow", "Delete Nth End"],
      ]}
      activeTab={mode}
      onTab={setMode}
      player={player}
      pseudocode={LL_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={[["Time", "O(n)"], ["Space", "O(1)"], ["Technique", "In-place Pointers"]]}
      howItClicks={
        <p>
          Most linked list bugs happen when you overwrite .next before saving it, or omit a dummy head node. Watch each
          pointer label move before any arrow changes.
        </p>
      }
    >
      {mode === "merge" ? (
        <div className="space-y-3 py-2 text-xs">
          {[
            ["List A", f.l1 || [], f.i],
            ["List B", f.l2 || [], f.j],
          ].map(([label, arr, ptr]) => (
            <div key={label} className="flex items-center gap-2 overflow-x-auto">
              <span className="w-14 font-semibold text-[var(--text-secondary)] shrink-0">{label}</span>
              <div className="flex items-center gap-1.5">
                {arr.map((v, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-1.5 rounded-xl border-2 font-mono font-bold ${
                      idx < ptr
                        ? "opacity-30 border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                        : idx === ptr
                        ? "bg-[var(--accent-primary)] text-white border-transparent"
                        : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                    }`}
                  >
                    {v}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-stone-200 dark:border-[#2B3F4A]">
            <span className="w-14 font-extrabold text-[#58CC02] shrink-0">Merged</span>
            <div className="flex items-center gap-1.5">
              {(f.merged || []).map((v, idx) => (
                <div key={idx} className="px-3 py-1.5 rounded-xl bg-[#58CC02] text-white font-mono font-bold">
                  {v}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : mode === "floyd" ? (
        <div className="overflow-x-auto py-2">
          <svg viewBox="0 0 380 120" className="w-full max-w-[380px] mx-auto overflow-visible">
            {/* Cycle back-edge from node 4 (x=320) to node 2 (x=180) */}
            {!f.loopBroken && (
              <path
                d="M 320 62 C 320 108, 180 108, 180 68"
                fill="none"
                stroke={f.met ? "#FF4B4B" : "#1CB0F6"}
                strokeWidth="2.5"
                strokeDasharray={f.phase2 ? "4 3" : "none"}
              />
            )}
            {(f.vals || []).map((v, idx) => {
              const x = 40 + idx * 70;
              const isSlow = f.slow === idx;
              const isFast = f.fast === idx;
              return (
                <g key={idx}>
                  {idx < f.vals.length - 1 && (
                    <line x1={x + 20} y1="44" x2={x + 50} y2="44" stroke="#94a3b8" strokeWidth="2.5" />
                  )}
                  <circle
                    cx={x}
                    cy="44"
                    r="20"
                    fill={isSlow && isFast ? "#FF4B4B" : isSlow ? "#58CC02" : isFast ? "#1CB0F6" : "#fff"}
                    stroke={idx === 2 && !f.loopBroken ? "#FFC800" : "#00CD9C"}
                    strokeWidth="3"
                  />
                  <text
                    x={x}
                    y="48"
                    textAnchor="middle"
                    fontSize="12"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fill={isSlow || isFast ? "#fff" : "#1f2937"}
                  >
                    {v}
                  </text>
                  {(isSlow || isFast) && (
                    <text x={x} y="16" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill={isSlow ? "#58CC02" : "#1CB0F6"}>
                      {isSlow && isFast ? "S/F" : isSlow ? "slow" : "fast"}
                    </text>
                  )}
                </g>
              );
            })}
            {f.loopBroken && (
              <text x="355" y="48" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#58CC02">
                → null
              </text>
            )}
          </svg>
        </div>
      ) : (
        <div className="overflow-x-auto py-5 flex items-center justify-center gap-2">
          {(f.vals || []).map((v, idx) => {
            const isPrev = f.prev === idx;
            const isCurr = f.curr === idx || f.slow === idx;
            const isNxt = f.nxt === idx || f.fast === idx;
            const revArrow = f.dirs && f.dirs[idx] === -1;
            return (
              <div key={idx} className="flex items-center gap-1.5">
                <div className="flex flex-col items-center gap-1">
                  <div className="h-4 text-[10px] font-mono font-extrabold">
                    {isPrev && <span className="text-amber-500">prev </span>}
                    {isCurr && <span className="text-[#58CC02]">{mode === "fastslow" ? "slow" : "curr"} </span>}
                    {isNxt && <span className="text-[#1CB0F6]">{mode === "fastslow" ? "fast" : "nxt"}</span>}
                  </div>
                  <div
                    className={`px-3.5 py-2 rounded-xl border-2 font-mono text-sm font-extrabold ${
                      f.doneIdx?.includes(idx) || f.done
                        ? "bg-[var(--sem-positive)] text-white border-[var(--sem-positive)]"
                        : isCurr
                        ? "bg-[var(--sem-info-soft)] border-[var(--sem-info)] text-[var(--sem-info)]"
                        : "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)]"
                    }`}
                  >
                    {v}
                  </div>
                </div>
                {idx < (f.vals || []).length - 1 && (
                  <span className={`font-mono text-base font-extrabold ${revArrow ? "text-[#58CC02]" : "text-stone-400"}`}>
                    {revArrow ? "←" : "→"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </VizShell>
  );
}
