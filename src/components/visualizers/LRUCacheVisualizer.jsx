import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Copy, Check, Terminal, FlaskConical, Info } from "lucide-react";
import { AppleSegmentedControl } from "../duolingo/ApplePrimitives.jsx";

/* ─────────────── Shared data (all numbers come from the real C++ program) ─────────────── */

// `./cache_eval --trace`: LRU with 2 slots, 9 moves. order = front (MRU) → back (LRU).
const TRACE = [
  { op: "PUT(1,10)", res: "SET (1/2)", kind: "set", order: [[1, 10]], h: 0, m: 0, e: 0, say: "Key 1 moves in. 1 of 2 slots used." },
  { op: "PUT(2,20)", res: "SET (2/2)", kind: "set", order: [[2, 20], [1, 10]], h: 0, m: 0, e: 0, say: "Key 2 moves in at the front. Both slots are now full." },
  { op: "GET(1)", res: "HIT (val=10)", kind: "hit", order: [[1, 10], [2, 20]], h: 1, m: 0, e: 0, say: "Key 1 is found (a hit), so it jumps to the front as the most recently used." },
  { op: "PUT(3,30)", res: "EVICT 2", kind: "evict", order: [[3, 30], [1, 10]], h: 1, m: 0, e: 1, say: "Full! Key 2 sits at the back (least recently used), so it is thrown out and 3 joins the front." },
  { op: "GET(2)", res: "MISS", kind: "miss", order: [[3, 30], [1, 10]], h: 1, m: 1, e: 1, say: "Key 2 was thrown out a moment ago, so this is a miss. Nothing moves." },
  { op: "PUT(4,40)", res: "EVICT 1", kind: "evict", order: [[4, 40], [3, 30]], h: 1, m: 1, e: 2, say: "Full again. Key 1 is now at the back, so it leaves and 4 joins the front." },
  { op: "GET(1)", res: "MISS", kind: "miss", order: [[4, 40], [3, 30]], h: 1, m: 2, e: 2, say: "Key 1 is gone, so another miss." },
  { op: "GET(3)", res: "HIT (val=30)", kind: "hit", order: [[3, 30], [4, 40]], h: 2, m: 2, e: 2, say: "Key 3 is found and moves to the front." },
  { op: "GET(4)", res: "HIT (val=40)", kind: "hit", order: [[4, 40], [3, 30]], h: 3, m: 2, e: 2, say: "Key 4 is found and moves to the front. Final order: 4 → 3." },
];
const traceLine = (i) =>
  `Op #${String(i + 1).padStart(2, "0")} ${TRACE[i].op.padEnd(9)} -> ${TRACE[i].res.padEnd(13)} | [MRU] ${TRACE[i].order.map(([k]) => k).join(" -> ")} [LRU]`;
const TRACE_TEXT = ["=== Step-by-Step Hand-Worked Trace (C=2) ===", ...TRACE.map((_, i) => traceLine(i))].join("\n");

const KIND_STYLE = {
  hit: "bg-[var(--sem-positive-soft)] text-[var(--sem-positive)] border-[var(--sem-positive-border)]",
  miss: "bg-[var(--sem-negative-soft)] text-[var(--sem-negative)] border-[var(--sem-negative-border)]",
  evict: "bg-[var(--sem-warn-soft)] text-[var(--sem-warn)] border-[var(--sem-warn-border)]",
  set: "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-soft)]",
};
const kindOf = (res) => (res.startsWith("HIT") ? "hit" : res.startsWith("MISS") ? "miss" : res.startsWith("EVICT") ? "evict" : "set");

// Real `./cache_eval` output (C=8, N=2000, seed 42, 5 runs). [policy, hit %, median ms, cost, pointer ops]
const WL_NAMES = { locality: "Locality 80/20", uniform: "Uniform random", cyclic: "Cyclic C+1", scan: "Sequential scan" };
const RESULTS = {
  mac: {
    locality: [["LRU", 82.8, "0.0231", 18807, 11984], ["FIFO", 78.5, "0.0172", 23119, 0], ["No Cache", 0, "0.0018", 100000, 0]],
    uniform: [["LRU", 26.0, "0.0991", 74520, 11984], ["FIFO", 26.4, "0.0573", 74128, 0], ["No Cache", 0, "0.0018", 100000, 0]],
    cyclic: [["LRU", 0, "0.0504", 100000, 11984], ["FIFO", 0, "0.0311", 100000, 0], ["No Cache", 0, "0.0018", 100000, 0]],
    scan: [["LRU", 0, "0.0561", 100000, 11984], ["FIFO", 0, "0.0405", 100000, 0], ["No Cache", 0, "0.0019", 100000, 0]],
  },
  report: {
    locality: [["LRU", 84.2, "0.0280", 17484, null], ["FIFO", 80.1, "0.0163", 21502, null], ["No Cache", 0, "0.0009", 100000, null]],
    uniform: [["LRU", 24.1, "0.0666", 76333, null], ["FIFO", 24.8, "0.0303", 75745, null], ["No Cache", 0, "0.0009", 100000, null]],
    cyclic: [["LRU", 0, null, 100000, null], ["FIFO", 0, null, 100000, null], ["No Cache", 0, null, 100000, null]],
    scan: [["LRU", 0, null, 100000, null], ["FIFO", 0, null, 100000, null], ["No Cache", 0, null, 100000, null]],
  },
};
// Locality 80/20 size scaling from results/summary.csv: [N, LRU hit %, FIFO hit %, LRU ms, FIFO ms, No Cache ms]
const SCALING = [
  ["1,000", 82.3, 77.8, "0.0090", "0.0073", "0.0010"],
  ["10,000", 84.3, 80.0, "0.1003", "0.0794", "0.0098"],
  ["100,000", 83.9, 79.6, "1.2563", "1.1999", "0.1065"],
  ["1,000,000", 84.0, 79.8, "13.1813", "12.1585", "1.0184"],
];

const BENCH_TEXT = `=== Policy Comparison (C=8, N=2000, seed=42) ===
Workload        | Policy   |  Hit % |  Med ms |     Cost | Ptr Ops
----------------+----------+--------+---------+----------+--------
locality_80_20  | LRU      |  82.8% |  0.0231 |    18807 |   11984
locality_80_20  | FIFO     |  78.5% |  0.0172 |    23119 |       0
locality_80_20  | No-Cache |   0.0% |  0.0018 |   100000 |       0
uniform_random  | LRU      |  26.0% |  0.0991 |    74520 |   11984
uniform_random  | FIFO     |  26.4% |  0.0573 |    74128 |       0
uniform_random  | No-Cache |   0.0% |  0.0018 |   100000 |       0
cyclic_c_plus_1 | LRU      |   0.0% |  0.0504 |   100000 |   11984
cyclic_c_plus_1 | FIFO     |   0.0% |  0.0311 |   100000 |       0
cyclic_c_plus_1 | No-Cache |   0.0% |  0.0018 |   100000 |       0
sequential_scan | LRU      |   0.0% |  0.0561 |   100000 |   11984
sequential_scan | FIFO     |   0.0% |  0.0405 |   100000 |       0
sequential_scan | No-Cache |   0.0% |  0.0019 |   100000 |       0
[OK] saved results/summary.csv (24 rows)`;

const TEST_NAMES = [
  ["empty_trace (C=3)", "A brand-new cache has 0 hits, 0 misses and a valid empty chain."],
  ["capacity_1 (C=1)", "With only one slot, adding key 2 pushes key 1 out."],
  ["repeated_single_key (C=4)", "Asking for the same key 10 times = 1 miss, then 9 hits, 0 evictions."],
  ["put_update_no_growth (C=2)", "PUT on an existing key updates it without growing. Then LRU throws out key 2, FIFO throws out key 1."],
  ["c2_hand_worked_trace (C=2)", "The 9-move trace gives exactly the expected hits, misses and final order 4 → 3."],
  ["invalid_capacity (C<=0)", "A cache with 0 slots is refused (it throws an error)."],
  ["random_400_step_fuzz_and_cyclic (C=4)", "400 random moves never break a single prev/next link, and Cyclic C+1 gives 0 hits for all three."],
];
const TEST_OUTPUT = TEST_NAMES.map(([n]) => `[PASS] ${n}`).join("\n");
const TEST_FILE = "// unit tests for edge cases, hand-worked trace, and doubly linked list invariants\n#include \"../src/fifo_cache.hpp\"\n#include \"../src/lru_cache.hpp\"\n#include \"../src/no_cache.hpp\"\n#include \"../src/workloads.hpp\"\n#include <cassert>\n#include <iostream>\n#include <random>\n#include <unordered_set>\n\nstatic void check_dll(const LRUCache& lru) {\n    // check dummy sentinel boundaries and every prev/next link\n    assert(lru.head->prev == nullptr && lru.tail->next == nullptr);\n    std::unordered_set<int> seen;\n    Node* cur = lru.head->next;\n    while (cur != lru.tail) {\n        assert(cur->prev->next == cur && cur->next->prev == cur);\n        assert(lru.map.at(cur->key) == cur);\n        seen.insert(cur->key);\n        cur = cur->next;\n    }\n    assert(seen.size() == lru.map.size());\n    assert((int)lru.map.size() <= lru.capacity);\n}\n\nint main() {\n    int val = 0;\n\n    // 1. empty trace should have 0 ops and no crash\n    LRUCache empty_lru(3);\n    assert(empty_lru.hits + empty_lru.misses == 0);\n    check_dll(empty_lru);\n    std::cout << \"[PASS] empty_trace (C=3)\\n\";\n\n    // 2. capacity = 1 keeps only latest key\n    LRUCache cap1(1);\n    cap1.put(1, 10);\n    assert(cap1.get(1, val) && val == 10);\n    cap1.put(2, 20);\n    assert(!cap1.get(1, val) && cap1.get(2, val) && val == 20);\n    check_dll(cap1);\n    std::cout << \"[PASS] capacity_1 (C=1)\\n\";\n\n    // 3. repeated access to one key gives 1 miss then all hits\n    LRUCache rep(4);\n    for (int i = 0; i < 10; i++) {\n        if (!rep.get(7, val)) rep.put(7, 70);\n    }\n    assert(rep.misses == 1 && rep.hits == 9 && rep.evictions == 0);\n    check_dll(rep);\n    std::cout << \"[PASS] repeated_single_key (C=4)\\n\";\n\n    // 4. put on existing key updates value and moves to mru without growing size\n    LRUCache upd(2);\n    upd.put(1, 10); upd.put(2, 20); upd.put(1, 99);\n    assert(upd.map.size() == 2 && upd.evictions == 0);\n    upd.put(3, 30); // should evict key 2 because key 1 moved to mru\n    assert(upd.get(1, val) && val == 99 && !upd.get(2, val));\n    check_dll(upd);\n\n    FIFOCache f_upd(2);\n    f_upd.put(1, 10); f_upd.put(2, 20); f_upd.put(1, 99);\n    f_upd.put(3, 30); // fifo keeps insertion age so key 1 gets evicted\n    assert(!f_upd.get(1, val) && f_upd.get(2, val) && val == 20);\n    std::cout << \"[PASS] put_update_no_growth (C=2)\\n\";\n\n    // 5. hand-worked C=2 reference trace\n    LRUCache ref(2);\n    ref.put(1, 10); ref.put(2, 20);\n    assert(ref.get(1, val) && val == 10);\n    ref.put(3, 30); assert(!ref.get(2, val));\n    ref.put(4, 40); assert(!ref.get(1, val));\n    assert(ref.get(3, val) && val == 30 && ref.get(4, val) && val == 40);\n    assert((ref.order_keys() == std::vector<int>{4, 3}));\n    check_dll(ref);\n    std::cout << \"[PASS] c2_hand_worked_trace (C=2)\\n\";\n\n    // 6. invalid capacity throws\n    bool threw = false;\n    try { LRUCache bad(0); } catch (const std::invalid_argument&) { threw = true; }\n    assert(threw);\n    std::cout << \"[PASS] invalid_capacity (C<=0)\\n\";\n\n    // 7. 400-step random fuzz checking dll invariants after every op\n    LRUCache fuzz(4);\n    std::mt19937 rng(99);\n    for (int i = 0; i < 400; i++) {\n        int k = rng() % 8;\n        if (rng() % 2 == 0) fuzz.get(k, val);\n        else fuzz.put(k, k * 10);\n        check_dll(fuzz);\n    }\n    // cyclic C+1 must give 0 hits on both lru and fifo\n    LRUCache cyc_l(4); FIFOCache cyc_f(4); NoCache nc(4);\n    for (int k : cyclic_c_plus_1(50, 4)) {\n        if (!cyc_l.get(k, val)) cyc_l.put(k, k);\n        if (!cyc_f.get(k, val)) cyc_f.put(k, k);\n        nc.get(k, val);\n    }\n    assert(cyc_l.hits == 0 && cyc_f.hits == 0 && nc.hits == 0);\n    std::cout << \"[PASS] random_400_step_fuzz_and_cyclic (C=4)\\n\";\n    return 0;\n}";

/* ─────────────── Tiny JS twins of the C++ caches ─────────────── */

class LRUSim {
  constructor(cap) { this.cap = cap; this.map = new Map(); this.order = []; this.hits = 0; this.misses = 0; this.evictions = 0; }
  toFront(k) { this.order = [k, ...this.order.filter((x) => x !== k)]; }
  get(k) {
    if (!this.map.has(k)) { this.misses++; return "MISS"; }
    this.hits++; this.toFront(k); return "HIT";
  }
  put(k, v) {
    if (this.map.has(k)) { this.map.set(k, v); this.toFront(k); return "UPDATE · moves to front"; }
    let res = "SET";
    if (this.map.size >= this.cap) {
      const victim = this.order[this.order.length - 1];
      this.order = this.order.slice(0, -1); this.map.delete(victim); this.evictions++; res = `EVICT ${victim}`;
    }
    this.map.set(k, v); this.order = [k, ...this.order]; return res;
  }
}

class FIFOSim {
  constructor(cap) { this.cap = cap; this.map = new Map(); this.queue = []; this.hits = 0; this.misses = 0; this.evictions = 0; }
  get(k) {
    if (!this.map.has(k)) { this.misses++; return "MISS"; }
    this.hits++; return "HIT"; // a FIFO hit never reorders anything
  }
  put(k, v) {
    if (this.map.has(k)) { this.map.set(k, v); return "UPDATE · keeps its place"; }
    let res = "SET";
    if (this.map.size >= this.cap) { const victim = this.queue.shift(); this.map.delete(victim); this.evictions++; res = `EVICT ${victim}`; }
    this.queue.push(k); this.map.set(k, v); return res;
  }
}

// Same loop as main.cpp: GET first, PUT only on a miss.
function simulate(policy, trace, cap) {
  const c = policy === "LRU" ? new LRUSim(cap) : policy === "FIFO" ? new FIFOSim(cap) : null;
  const hitAt = new Uint32Array(trace.length + 1);
  const evAt = new Uint32Array(trace.length + 1);
  trace.forEach((k, i) => {
    let hit = false, ev = false;
    if (c) {
      hit = c.get(k) === "HIT";
      if (!hit) ev = c.put(k, k).startsWith("EVICT");
    }
    hitAt[i + 1] = hitAt[i] + (hit ? 1 : 0);
    evAt[i + 1] = evAt[i] + (ev ? 1 : 0);
  });
  return { hitAt, evAt };
}

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeTrace(kind, n, cap) {
  const rng = mulberry32(42);
  return Array.from({ length: n }, (_, i) => {
    if (kind === "locality") return rng() < 0.8 ? Math.floor(rng() * 2) : 2 + Math.floor(rng() * 30);
    if (kind === "uniform") return Math.floor(rng() * 32);
    if (kind === "cyclic") return i % (cap + 1);
    return i % 16;
  });
}

/* ─────────────── Small UI pieces ─────────────── */

function Badge({ res }) {
  return <span className={`inline-flex items-center h-6 px-2 rounded-md border text-[11px] font-mono font-medium ${KIND_STYLE[kindOf(res)]}`}>{res}</span>;
}

function Stat({ label, value, tone }) {
  return (
    <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 py-2">
      <div className="text-[11px] text-[var(--text-muted)]">{label}</div>
      <div className={`font-mono text-base font-medium tabular-nums ${tone || "text-[var(--text-main)]"}`}>{value}</div>
    </div>
  );
}

// head ⇄ nodes ⇄ tail. items = [[key, value]] in display order.
function Chain({ items, ends = ["head", "tail"], arrow = "⇄", compact = false, flash }) {
  const size = compact ? "w-10 h-10" : "w-14 h-12";
  return (
    <div className="flex items-center gap-1 min-w-max">
      <span className="h-8 px-2 rounded-md border border-dashed border-[var(--border-strong)] text-[10px] font-mono text-[var(--text-muted)] flex items-center">{ends[0]}</span>
      {items.length === 0 ? (
        <>
          <span className="text-xs font-mono text-[var(--text-muted)]" aria-hidden="true">{arrow}</span>
          <span className="px-2 text-[11px] font-mono text-[var(--text-muted)]">empty</span>
          <span className="text-xs font-mono text-[var(--text-muted)]" aria-hidden="true">{arrow}</span>
        </>
      ) : (
        <>
          {items.map(([k, v]) => (
            <React.Fragment key={k}>
              <span className="text-xs font-mono text-[var(--text-muted)]" aria-hidden="true">{arrow}</span>
              <motion.div
                layout
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`${size} rounded-lg border flex flex-col items-center justify-center bg-[var(--bg-surface)] ${
                  flash === k ? "border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary-soft)]" : "border-[var(--border-strong)]"
                }`}
              >
                <span className="font-mono text-sm font-medium text-[var(--text-main)] leading-none">{k}</span>
                <span className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5">{v}</span>
              </motion.div>
            </React.Fragment>
          ))}
          <span className="text-xs font-mono text-[var(--text-muted)]" aria-hidden="true">{arrow}</span>
        </>
      )}
      <span className="h-8 px-2 rounded-md border border-dashed border-[var(--border-strong)] text-[10px] font-mono text-[var(--text-muted)] flex items-center">{ends[1]}</span>
    </div>
  );
}

function CodeBlock({ text, label, copy = true }) {
  const [copied, setCopied] = useState(false);
  const timerRef = React.useRef(null);
  React.useEffect(() => () => clearTimeout(timerRef.current), []);
  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1400);
  };
  return (
    <div className="relative rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] min-w-0">
      {label && <div className="px-3 pt-2 text-[11px] font-mono text-[var(--text-muted)]">{label}</div>}
      <pre className={`px-3 py-2.5 ${copy ? "pr-12" : ""} text-[11.5px] leading-relaxed font-mono text-[var(--text-main)] overflow-x-auto whitespace-pre`}>{text}</pre>
      {copy && (
        <button
          type="button"
          onClick={doCopy}
          aria-label={copied ? "Copied" : "Copy to clipboard"}
          className="absolute top-1.5 right-1.5 h-8 w-8 rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
        >
          {copied ? <Check size={14} strokeWidth={2} className="text-[var(--sem-positive)]" /> : <Copy size={14} strokeWidth={1.5} />}
        </button>
      )}
    </div>
  );
}

const Section = ({ n, title, children }) => (
  <section className="space-y-2.5">
    <h3 className="text-sm font-medium text-[var(--text-main)] flex items-center gap-2">
      <span className="studio-keycap w-6 h-6 text-[11px] font-mono shrink-0">{n}</span>
      {title}
    </h3>
    {children}
  </section>
);

const Hint = ({ children }) => (
  <p className="text-xs text-[var(--text-secondary)] leading-relaxed flex gap-2">
    <Info size={14} strokeWidth={1.5} className="shrink-0 mt-0.5 text-[var(--text-muted)]" aria-hidden="true" />
    <span>{children}</span>
  </p>
);

const btn = "duo-btn inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] disabled:opacity-40 disabled:pointer-events-none";

/* ─────────────── Tab 1: Step through the real trace ─────────────── */

function TraceTab() {
  const [step, setStep] = useState(0); // 0 = before move 1, 9 = after move 9
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) setStep((s) => Math.min(TRACE.length, s + 1));
    }, 1200);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    if (step >= TRACE.length) setPlaying(false);
  }, [step]);

  const cur = step > 0 ? TRACE[step - 1] : null;
  const order = cur ? cur.order : [];
  const flash = cur && (cur.kind === "hit" || cur.op.startsWith("PUT")) ? cur.order[0][0] : null;

  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
        This is the program's own demo (<span className="font-mono">./cache_eval --trace</span>): an LRU cache with only <b>2 slots</b>, doing 9 moves.
      </p>

      <div className="flex flex-wrap gap-1.5">
        {TRACE.map((t, i) => (
          <button
            key={t.op + i}
            type="button"
            onClick={() => { setPlaying(false); setStep(i + 1); }}
            className={`h-7 px-2 rounded-md border text-[11px] font-mono transition-colors ${
              step === i + 1 ? "border-[var(--accent-primary)] text-[var(--accent-primary-ink)] bg-[var(--accent-primary-soft)]" : step > i ? "border-[var(--border-soft)] text-[var(--text-secondary)]" : "border-[var(--border-soft)] text-[var(--text-muted)]"
            }`}
          >
            {t.op}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-medium text-[var(--text-main)]">
            {cur ? <>Move {step} of 9 · <span className="font-mono">{cur.op}</span></> : "Ready: the cache is empty"}
          </div>
          {cur && <Badge res={cur.res} />}
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed min-h-[2.5em]">
          {cur ? cur.say : "Press Next or Play to run the 9 moves one by one."}
        </p>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)] max-w-[280px]">
            <span>front = most recent (MRU)</span>
            <span>back = LRU</span>
          </div>
          <div className="overflow-x-auto pb-1">
            <Chain items={order} flash={flash} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3">
            <div className="text-[11px] font-mono text-[var(--text-muted)] mb-1.5">Hash map (the clipboard): key → node</div>
            {order.length === 0 ? (
              <div className="text-xs text-[var(--text-muted)]">nothing stored yet</div>
            ) : (
              [...order].sort((a, b) => a[0] - b[0]).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between text-xs font-mono py-0.5">
                  <span className="text-[var(--text-main)]">{k}</span>
                  <span className="text-[var(--text-muted)]">→ node({k}, {v})</span>
                </div>
              ))
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Hits" value={cur ? cur.h : 0} tone="text-[var(--sem-positive)]" />
            <Stat label="Misses" value={cur ? cur.m : 0} tone="text-[var(--sem-negative)]" />
            <Stat label="Evicted" value={cur ? cur.e : 0} tone="text-[var(--sem-warn)]" />
          </div>
        </div>

        <pre className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-3 py-2 text-[11px] font-mono text-[var(--text-main)] overflow-x-auto whitespace-pre">
          {cur ? traceLine(step - 1) : "$ ./cache_eval --trace"}
        </pre>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btn} onClick={() => { setPlaying(false); setStep(0); }} aria-label="Reset"><RotateCcw size={14} strokeWidth={1.5} /> Reset</button>
        <button type="button" className={btn} disabled={step === 0} onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}><SkipBack size={14} strokeWidth={1.5} /> Prev</button>
        <button
          type="button"
          className={`${btn} border-[var(--accent-primary-border)] text-[var(--accent-primary-ink)]`}
          onClick={() => {
            if (playing) return setPlaying(false);
            if (step >= TRACE.length) setStep(0);
            setPlaying(true);
          }}
        >
          {playing ? <Pause size={14} strokeWidth={1.5} /> : <Play size={14} strokeWidth={1.5} />} {playing ? "Pause" : "Play"}
        </button>
        <button type="button" className={btn} disabled={step >= TRACE.length} onClick={() => { setPlaying(false); setStep((s) => Math.min(TRACE.length, s + 1)); }}>Next <SkipForward size={14} strokeWidth={1.5} /></button>
      </div>

      <Playground />
    </div>
  );
}

function replay(ops, cap) {
  const lru = new LRUSim(cap);
  const fifo = new FIFOSim(cap);
  const log = ops.map(({ type, key }) => {
    const a = type === "get" ? lru.get(key) : lru.put(key, key * 10);
    const b = type === "get" ? fifo.get(key) : fifo.put(key, key * 10);
    const norm = (r) => (r.startsWith("UPDATE") ? "UPDATE" : r);
    return { label: `${type.toUpperCase()} ${key}`, lru: a, fifo: b, differ: norm(a) !== norm(b) };
  });
  return {
    lru,
    fifo,
    log,
    lruItems: lru.order.map((k) => [k, lru.map.get(k)]),
    fifoItems: fifo.queue.map((k) => [k, fifo.map.get(k)]),
  };
}

function Playground() {
  const [cap, setCap] = useState(2);
  const [key, setKey] = useState(1);
  const [ops, setOps] = useState([]);
  const sim = useMemo(() => replay(ops, cap), [ops, cap]);
  const add = (type) => setOps((o) => [...o, { type, key }]);

  return (
    <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-medium text-[var(--text-main)]">Try your own</div>
          <div className="text-[11px] text-[var(--text-muted)]">Same moves go to LRU and FIFO, so you can see where they disagree.</div>
        </div>
        <button
          type="button"
          className={btn}
          onClick={() => { setCap(2); setOps([{ type: "put", key: 1 }, { type: "put", key: 2 }, { type: "get", key: 1 }, { type: "put", key: 3 }]); }}
        >
          Load the classic example
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--text-muted)]">Slots:</span>
        {[1, 2, 3, 4].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => { setCap(c); setOps([]); }}
            className={`w-8 h-8 rounded-md border font-mono ${cap === c ? "border-[var(--accent-primary)] text-[var(--accent-primary-ink)] bg-[var(--accent-primary-soft)]" : "border-[var(--border-soft)] text-[var(--text-secondary)]"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-[var(--text-muted)] mr-1">Key:</span>
        {Array.from({ length: 10 }, (_, k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKey(k)}
            aria-pressed={key === k}
            className={`w-7 h-7 rounded-md border text-xs font-mono ${key === k ? "border-[var(--accent-primary)] text-[var(--accent-primary-ink)] bg-[var(--accent-primary-soft)]" : "border-[var(--border-soft)] text-[var(--text-secondary)]"}`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${btn} border-[var(--accent-primary-border)] text-[var(--accent-primary-ink)]`} onClick={() => add("get")}>GET {key}</button>
        <button type="button" className={btn} onClick={() => add("put")}>PUT {key} (value {key * 10})</button>
        <button type="button" className={btn} disabled={!ops.length} onClick={() => setOps([])}>Clear</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          { name: "LRU", items: sim.lruItems, ends: ["MRU", "LRU"], arrow: "⇄", c: sim.lru, rule: "Every use moves a key to the front. The back one leaves." },
          { name: "FIFO", items: sim.fifoItems, ends: ["oldest", "newest"], arrow: "→", c: sim.fifo, rule: "Using a key changes nothing. The oldest arrival leaves." },
        ].map((p) => (
          <div key={p.name} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3 space-y-2 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-main)]">{p.name}</span>
              <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">{p.c.hits} hit · {p.c.misses} miss · {p.c.evictions} out</span>
            </div>
            <div className="overflow-x-auto pb-1"><Chain items={p.items} ends={p.ends} arrow={p.arrow} compact /></div>
            <div className="text-[11px] text-[var(--text-muted)]">{p.rule}</div>
          </div>
        ))}
      </div>

      {sim.log.length > 0 && (
        <div className="space-y-1">
          {sim.log.slice(-6).reverse().map((l, i) => (
            <div key={sim.log.length - i} className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md px-2 py-1 text-[11px] font-mono ${l.differ ? "bg-[var(--sem-warn-soft)]" : ""}`}>
              <span className="w-12 text-[var(--text-main)]">{l.label}</span>
              <span className="text-[var(--text-secondary)]">LRU: {l.lru}</span>
              <span className="text-[var(--text-secondary)]">FIFO: {l.fifo}</span>
              {l.differ && <span className="text-[var(--sem-warn)] font-sans font-medium">different!</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────── Tab 2: Policy race in the browser ─────────────── */

const N_REQ = 400;

function RaceTab() {
  const [wl, setWl] = useState("locality");
  const [cap, setCap] = useState(8);
  const [pos, setPos] = useState(N_REQ);
  const [running, setRunning] = useState(false);

  const trace = useMemo(() => makeTrace(wl, N_REQ, cap), [wl, cap]);
  const sims = useMemo(
    () => ["LRU", "FIFO", "No Cache"].map((p) => ({ name: p, ...simulate(p, trace, cap) })),
    [trace, cap]
  );

  useEffect(() => { setRunning(false); setPos(N_REQ); }, [wl, cap]);
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      if (document.hidden) return;
      setPos((p) => Math.min(N_REQ, p + 6));
    }, 40);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (pos >= N_REQ) setRunning(false);
  }, [pos]);

  const stats = sims.map((s) => {
    const hits = s.hitAt[pos];
    const misses = pos - hits;
    return { name: s.name, hits, misses, ev: s.evAt[pos], pct: pos ? (hits / pos) * 100 : 0, cost: hits + misses * 50 };
  });
  const [lruS, fifoS] = stats;
  const lruHits = sims[0].hitAt;
  const recent = trace.slice(Math.max(0, pos - 16), pos).map((k, j) => {
    const i = Math.max(0, pos - 16) + j;
    return { k, i, hit: lruHits[i + 1] > lruHits[i] };
  });

  const takeaway = {
    locality: "Two 'regular' keys get 80% of requests. LRU keeps moving them to the front, so they almost never get thrown out — LRU beats FIFO.",
    uniform: `Every key is equally likely, so "recently used" tells you nothing. Both land near ${cap} slots ÷ 32 keys ≈ ${Math.round((Math.min(cap, 32) / 32) * 100)}%.`,
    cyclic: `${cap + 1} keys take turns in ${cap} slots — the cache always throws out the one that's needed next, so 0% hits.`,
    scan:
      cap >= 16
        ? "All 16 keys fit now, so after the first lap every request is a hit."
        : `16 keys walk past ${cap} slots in order. Each key is gone before it comes back — 0% hits. Slide to 16 to see it flip.`,
  }[wl];

  return (
    <div className="space-y-4">
      <AppleSegmentedControl
        layoutId="lru-race-wl"
        value={wl}
        onChange={setWl}
        items={[
          { id: "locality", label: "Locality 80/20", shortLabel: "Locality" },
          { id: "uniform", label: "Uniform random", shortLabel: "Random" },
          { id: "cyclic", label: "Cyclic C+1", shortLabel: "Cyclic" },
          { id: "scan", label: "Sequential scan", shortLabel: "Scan" },
        ]}
      />

      <label className="block space-y-1.5">
        <span className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)]">Cache slots (capacity)</span>
          <span className="font-mono text-[var(--text-main)] tabular-nums">{cap}</span>
        </span>
        <input type="range" min={2} max={16} value={cap} onChange={(e) => setCap(+e.target.value)} className="w-full accent-[var(--accent-primary)]" />
      </label>

      <div className="space-y-2.5">
        {stats.map((s) => {
          const best = s.name !== "No Cache" && pos > 0 && s.cost === Math.min(lruS.cost, fifoS.cost) && lruS.cost !== fifoS.cost;
          return (
            <div key={s.name} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="text-xs font-medium text-[var(--text-main)] inline-flex items-center gap-2">
                  {s.name}
                  {best && <span className="rounded px-1.5 py-0.5 text-[10px] font-mono bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]">lowest cost</span>}
                </span>
                <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                  {s.hits} hits · {s.misses} misses · {s.ev} evicted · cost {s.cost.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div className="h-full rounded-full bg-[var(--sem-positive)] transition-[width] duration-150" style={{ width: `${s.pct}%` }} />
                </div>
                <span className="w-12 text-right text-xs font-mono font-medium tabular-nums text-[var(--text-main)]">{s.pct.toFixed(1)}%</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">Last requests (LRU) · {pos}/{N_REQ}</span>
          <button type="button" className={btn} onClick={() => { setPos(0); setRunning(true); }} disabled={running}>
            <Play size={14} strokeWidth={1.5} /> Replay
          </button>
        </div>
        <div className="flex flex-wrap gap-1 min-h-[28px]">
          {recent.map((r) => (
            <span
              key={r.i}
              className={`w-7 h-7 rounded-md text-[11px] font-mono flex items-center justify-center border ${
                r.hit ? "bg-[var(--sem-positive-soft)] border-[var(--sem-positive-border)] text-[var(--sem-positive)]" : "bg-[var(--sem-negative-soft)] border-[var(--sem-negative-border)] text-[var(--sem-negative)]"
              }`}
              title={r.hit ? `key ${r.k}: hit` : `key ${r.k}: miss`}
            >
              {r.k}
            </span>
          ))}
        </div>
        <div className="text-[10px] text-[var(--text-muted)]">Green = found in the cache (hit) · Red = had to fetch it (miss)</div>
      </div>

      <div className="rounded-lg border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] px-3 py-2.5 text-xs text-[var(--text-main)] leading-relaxed">{takeaway}</div>
      <p className="text-[11px] text-[var(--text-muted)]">
        Simulated in your browser with its own random numbers ({N_REQ} requests, cost = hits × 1 + misses × 50) — the real C++ results are in the Results tab.
      </p>
    </div>
  );
}

/* ─────────────── Tab 3: Real C++ results ─────────────── */

function ResultsTab() {
  const [src, setSrc] = useState("mac");
  const data = RESULTS[src];
  return (
    <div className="space-y-5">
      <AppleSegmentedControl
        layoutId="lru-results-src"
        value={src}
        onChange={setSrc}
        items={[
          { id: "mac", label: "This Mac (Apple clang)", shortLabel: "This Mac" },
          { id: "report", label: "Project report (g++)", shortLabel: "Report" },
        ]}
      />
      <p className="text-[11px] font-mono text-[var(--text-muted)]">Capacity 8 · 2,000 requests per workload · seed 42 · 5 timed runs (median)</p>

      <div className="space-y-2.5">
        {Object.keys(WL_NAMES).map((w) => {
          const [lru, fifo] = data[w];
          return (
            <div key={w} className="space-y-1">
              <div className="text-xs font-medium text-[var(--text-main)]">{WL_NAMES[w]}</div>
              {[lru, fifo].map(([p, pct]) => (
                <div key={p} className="flex items-center gap-2">
                  <span className="w-10 text-[11px] font-mono text-[var(--text-muted)]">{p}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${p === "LRU" ? "bg-[var(--accent-primary)]" : "bg-[var(--sem-info)]"}`}
                      initial={false}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.35 }}
                    />
                  </div>
                  <span className="w-12 text-right text-xs font-mono tabular-nums text-[var(--text-main)]">{pct.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--border-soft)]">
        <table className="w-full min-w-[480px] text-xs">
          <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)]">
            <tr>
              {["Workload", "Policy", "Hit %", "Median ms", "Cost", "Pointer ops"].map((h) => (
                <th key={h} className="px-3 py-2 text-left font-medium whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.keys(WL_NAMES).flatMap((w) =>
              data[w].map(([p, pct, ms, cost, ptr], i) => (
                <tr key={w + p} className="border-t border-[var(--border-soft)]">
                  <td className="px-3 py-1.5 whitespace-nowrap text-[var(--text-secondary)]">{i === 0 ? WL_NAMES[w] : ""}</td>
                  <td className="px-3 py-1.5 font-medium text-[var(--text-main)] whitespace-nowrap">{p}</td>
                  <td className="px-3 py-1.5 font-mono tabular-nums">{pct.toFixed(1)}</td>
                  <td className="px-3 py-1.5 font-mono tabular-nums">{ms ?? "—"}</td>
                  <td className="px-3 py-1.5 font-mono tabular-nums">{cost.toLocaleString()}</td>
                  <td className="px-3 py-1.5 font-mono tabular-nums">{ptr == null ? "—" : ptr.toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {[
          ["Why LRU wins Locality", "The two 'regular' keys get used again and again. Each use moves them to the front, so LRU never throws them out. FIFO throws them out just because they arrived early."],
          ["Why Uniform is a tie", "Every key is equally likely, so 'recently used' predicts nothing. Both sit near 8 slots ÷ 32 keys = 25%. The small gap is luck."],
          ["Why Cyclic & Scan get 0%", "More keys take turns than the cache can hold (9 in 8 slots, or 16 in 8). The key thrown out is always the next one needed. This is called thrashing."],
          ["Why No Cache looks 'fastest'", "It does no work at all, and the program doesn't simulate the slow fetch. Its real price is the cost column: 2,000 misses × 50 = 100,000."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3 space-y-1">
            <div className="text-xs font-medium text-[var(--text-main)]">{t}</div>
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">{d}</div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="text-xs font-medium text-[var(--text-main)]">Bigger traces (Locality 80/20, from results/summary.csv)</div>
        <div className="overflow-x-auto rounded-lg border border-[var(--border-soft)]">
          <table className="w-full min-w-[460px] text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)]">
              <tr>
                {["Requests", "LRU hit %", "FIFO hit %", "LRU ms", "FIFO ms", "No Cache ms"].map((h) => (
                  <th key={h} className="px-3 py-2 text-left font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SCALING.map((r) => (
                <tr key={r[0]} className="border-t border-[var(--border-soft)] font-mono tabular-nums">
                  {r.map((c, i) => (
                    <td key={i} className="px-3 py-1.5">{typeof c === "number" ? c.toFixed(1) : c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Hint>10× more requests ≈ 10× more time: each GET/PUT is O(1) on average, so total time grows in a straight line. LRU stays about 4 points ahead of FIFO at every size.</Hint>
      </div>

      <div className="space-y-2">
        <Hint>
          <b>Why your numbers may not match the report:</b> the random generator (std::mt19937) is identical everywhere, but uniform_int_distribution and uniform_real_distribution are written differently in Mac's library (libc++) and g++'s (libstdc++). So the "random" requests differ slightly. Hit counts repeat exactly on the same machine; times change every run.
        </Hint>
        <Hint>
          <b>Why LRU pointer ops = 11,984 in every workload:</b> a hit costs 6 pointer writes (unlink 2 + add_front 4), and a miss that evicts also costs 6. So the first 8 fills × 4 = 32, plus 1,992 × 6 = 11,952, gives 11,984 no matter the pattern. FIFO and No Cache never count pointer writes.
        </Hint>
      </div>
    </div>
  );
}

/* ─────────────── Tab 4: Run & test ─────────────── */

const SETUP = {
  mac: "xcode-select --install\ng++ --version",
  windows: "# Easiest: WSL (PowerShell as admin, then restart)\nwsl --install\n# then inside Ubuntu:\nsudo apt update && sudo apt install -y g++ unzip make\ng++ --version",
  linux: "sudo apt update && sudo apt install -y g++ unzip make\ng++ --version",
};
const RUN = {
  unix: "unzip code.zip -d lru && cd lru\ng++ -std=c++17 -O2 -Wall -Wextra main.cpp -o cache_eval\n./cache_eval --trace\n./cache_eval",
  powershell: "# MinGW-w64 / MSYS2 g++ on PATH\nExpand-Archive code.zip -DestinationPath lru; cd lru\ng++ -std=c++17 -O2 -Wall -Wextra main.cpp -o cache_eval.exe\n.\\cache_eval.exe --trace\n.\\cache_eval.exe",
};
const TEST_CMDS = "mkdir -p tests\n# save the file below as tests/test_caches.cpp, then:\ng++ -std=c++17 -O2 -Wall -Wextra tests/test_caches.cpp -o run_tests\n./run_tests";

const FLAGS = [
  ["--trace", "Run the 9-move LRU demo (capacity 2)"],
  ["--bench", "Run the full comparison (this is the default)"],
  ["--capacity N", "Cache slots, default 8 (must be 1 or more)"],
  ["--seed N", "Random seed, default 42 (same seed = same requests)"],
  ["--runs N", "Timed runs, default 5 (must be 1 or more)"],
];

const EXPERIMENTS = [
  ["./cache_eval --capacity 16", "Sequential scan jumps from 0% to 99.2% for LRU and FIFO: all 16 keys fit, so only the first 16 requests miss (cost 2,784). Locality: LRU 88.4% vs FIFO 86.7%. Uniform: 51.3% both."],
  ["./cache_eval --capacity 1", "Locality falls to 31.5% and Uniform to 3.8%, and LRU = FIFO exactly — with one slot there's no choice about who leaves."],
  ["./cache_eval --seed 7", "Random workloads change (Locality LRU 84.2% / FIFO 80.0%, Uniform 24.1% / 23.6%) but Cyclic and Scan stay 0% — they don't use random numbers."],
];

const TROUBLE = [
  ["g++: command not found", "Install the compiler first (step 1), then open a new terminal."],
  ["Errors about <filesystem>", "Keep -std=c++17 in the command. Very old compilers (before GCC 9) may also need -lstdc++fs at the end."],
  ["Where is summary.csv?", "In a results folder inside whatever folder you ran the command from."],
  ["Permission denied / not found", "Run it from inside the lru folder and start with ./ (or .\\ on PowerShell)."],
  ["Numbers differ from the report", "Expected — see the note in the Results tab. The pattern (who wins where) stays the same."],
];

function RunTab() {
  const [os, setOs] = useState("mac");
  return (
    <div className="space-y-6">
      <Section n="1" title="Check you have a C++ compiler">
        <AppleSegmentedControl
          layoutId="lru-run-os"
          value={os}
          onChange={setOs}
          items={[{ id: "mac", label: "macOS" }, { id: "windows", label: "Windows" }, { id: "linux", label: "Linux" }]}
        />
        <CodeBlock text={SETUP[os]} />
        {os === "mac" && <Hint>On a Mac, "g++" is really Apple clang. That's fine — it builds this project.</Hint>}
        {os === "windows" && <Hint>No WSL? Install MSYS2 (msys2.org), run <span className="font-mono">pacman -S mingw-w64-ucrt-x86_64-gcc</span> in the UCRT64 terminal, then use the PowerShell commands in step 2.</Hint>}
      </Section>

      <Section n="2" title="Run it (only code.zip needed)">
        <CodeBlock label={os === "windows" ? "WSL / Git Bash" : "Terminal"} text={RUN.unix} />
        {os === "windows" && <CodeBlock label="PowerShell" text={RUN.powershell} />}
        <Hint>The first command makes the program, <span className="font-mono">--trace</span> shows the 9-move demo, and the last one runs the full comparison and writes <span className="font-mono">results/summary.csv</span> (24 rows — opens in Excel or Google Sheets).</Hint>
      </Section>

      <Section n="3" title="What you should see">
        <CodeBlock label="./cache_eval --trace" text={TRACE_TEXT} copy={false} />
        <CodeBlock label="./cache_eval (times change every run)" text={BENCH_TEXT} copy={false} />
      </Section>

      <Section n="4" title="Test it">
        <Hint>code.zip has no tests folder. Make one inside the lru folder (next to src/) and save the test file there — it reaches the code with ../src/.</Hint>
        <CodeBlock text={TEST_CMDS} />
        <details className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] group">
          <summary className="cursor-pointer px-3 py-2.5 text-xs font-medium text-[var(--text-main)] flex items-center gap-2">
            <FlaskConical size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" /> Show tests/test_caches.cpp
          </summary>
          <div className="p-2 pt-0"><CodeBlock text={TEST_FILE} label="tests/test_caches.cpp" /></div>
        </details>
        <CodeBlock label="Expected output" text={TEST_OUTPUT} copy={false} />
        <div className="rounded-lg border border-[var(--border-soft)] divide-y divide-[var(--border-soft)]">
          {TEST_NAMES.map(([n, d], i) => (
            <div key={n} className="px-3 py-2 flex gap-3 text-xs">
              <span className="font-mono text-[var(--text-muted)] w-4 shrink-0">{i + 1}</span>
              <div className="min-w-0">
                <div className="font-mono text-[var(--text-main)] break-words">{n}</div>
                <div className="text-[var(--text-secondary)] leading-relaxed">{d}</div>
              </div>
            </div>
          ))}
        </div>
        <Hint>If a check fails, the program stops and prints the file and line of the failed <span className="font-mono">assert</span>. No output after a [PASS] line = the next test failed.</Hint>
        <CodeBlock label="With the full project folder (has a Makefile)" text={"make test    # build + run the 7 tests\nmake demo    # the 9-move trace\nmake bench   # tests first, then the benchmark"} />
      </Section>

      <Section n="5" title="Settings you can change">
        <div className="rounded-lg border border-[var(--border-soft)] divide-y divide-[var(--border-soft)]">
          {FLAGS.map(([f, d]) => (
            <div key={f} className="px-3 py-2 flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
              <span className="font-mono text-[var(--text-main)] w-28 shrink-0">{f}</span>
              <span className="text-[var(--text-secondary)]">{d}</span>
            </div>
          ))}
        </div>
        <CodeBlock label="Wrong settings are refused (exit code 1)" text={"$ ./cache_eval --foo\n[ERR] unknown option: --foo (use --trace or --bench)\n$ ./cache_eval --capacity 0\n[ERR] capacity and runs must be >= 1"} copy={false} />
      </Section>

      <Section n="6" title="Three 2-minute experiments">
        <div className="space-y-2">
          {EXPERIMENTS.map(([cmd, what]) => (
            <div key={cmd} className="space-y-1.5">
              <CodeBlock text={cmd} />
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed pl-1">{what}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section n="7" title="If something goes wrong">
        <div className="rounded-lg border border-[var(--border-soft)] divide-y divide-[var(--border-soft)]">
          {TROUBLE.map(([p, f]) => (
            <div key={p} className="px-3 py-2 text-xs space-y-0.5">
              <div className="font-medium text-[var(--text-main)]">{p}</div>
              <div className="text-[var(--text-secondary)] leading-relaxed">{f}</div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ─────────────── Shell ─────────────── */

const MODES = ["trace", "race", "results", "run"];

/**
 * LRU Cache Policy Evaluator lab:
 *  - trace   : step through `./cache_eval --trace` + try your own LRU vs FIFO moves
 *  - race    : LRU vs FIFO vs No Cache on the four workloads (browser simulation)
 *  - results : the real C++ benchmark numbers (this Mac vs the project report)
 *  - run     : how to build, run and test the project, with copyable commands
 */
export function LRUCacheViz({ initialMode = "trace" }) {
  const [mode, setMode] = useState(MODES.includes(initialMode) ? initialMode : "trace");
  return (
    <div className="studio-card p-4 sm:p-5 space-y-5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AppleSegmentedControl
          layoutId="lru-lab-tabs"
          value={mode}
          onChange={setMode}
          items={[
            { id: "trace", label: "Step through", shortLabel: "Trace" },
            { id: "race", label: "Policy race", shortLabel: "Race" },
            { id: "results", label: "Real results", shortLabel: "Results" },
            { id: "run", label: "Run & test", shortLabel: "Run" },
          ]}
        />
        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-muted)]">
          <Terminal size={14} strokeWidth={1.5} /> C++17 · main.cpp + 4 headers
        </span>
      </div>
      {mode === "trace" && <TraceTab />}
      {mode === "race" && <RaceTab />}
      {mode === "results" && <ResultsTab />}
      {mode === "run" && <RunTab />}
    </div>
  );
}

export default LRUCacheViz;
