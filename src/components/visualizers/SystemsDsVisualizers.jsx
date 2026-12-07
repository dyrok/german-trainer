import React, { useState } from "react";
import { VizShell, useFramePlayer } from "./VizShell.jsx";

// ───────────────────── 1. TRIE (PREFIX TREE) LAB ─────────────────────
const TRIE_PSEUDO = {
  insert: [
    "TrieNode* cur = root;",
    "for (char c : word) {",
    "  if (!cur->ch[c - 'a']) cur->ch[c - 'a'] = new TrieNode();",
    "  cur = cur->ch[c - 'a'];",
    "} cur->isEnd = true;",
  ],
  search: [
    "TrieNode* cur = root;",
    "for (char c : word) {",
    "  if (!cur->ch[c - 'a']) return false;",
    "  cur = cur->ch[c - 'a'];",
    "} return prefixOnly ? true : cur->isEnd;",
  ],
};

function buildTrieTree(words) {
  let idCounter = 0;
  const root = { id: "root", ch: "root", children: {}, isEnd: false };
  for (const w of words) {
    let cur = root;
    for (const c of w) {
      if (!cur.children[c]) {
        idCounter++;
        cur.children[c] = { id: `${cur.id}-${c}-${idCounter}`, ch: c, children: {}, isEnd: false };
      }
      cur = cur.children[c];
    }
    cur.isEnd = true;
  }
  return root;
}

function layoutTrie(root) {
  const nodes = [];
  const edges = [];
  let leafX = 0;

  function dfs(node, depth) {
    const keys = Object.keys(node.children).sort();
    const y = 26 + depth * 52;
    if (keys.length === 0) {
      const x = 42 + leafX * 64;
      leafX++;
      nodes.push({ id: node.id, ch: node.ch, x, y, isEnd: node.isEnd });
      return x;
    }
    const childXs = [];
    for (const k of keys) {
      const child = node.children[k];
      const cx = dfs(child, depth + 1);
      childXs.push(cx);
      edges.push({ fromId: node.id, toId: child.id, ch: k });
    }
    const x = (childXs[0] + childXs[childXs.length - 1]) / 2;
    nodes.push({ id: node.id, ch: node.ch, x, y, isEnd: node.isEnd });
    return x;
  }

  dfs(root, 0);
  const posMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const maxX = Math.max(280, ...nodes.map((n) => n.x + 40));
  const maxY = Math.max(150, ...nodes.map((n) => n.y + 30));
  return { nodes, edges, posMap, width: maxX, height: maxY };
}

function cloneTrieNode(n) {
  const ch = {};
  for (const k of Object.keys(n.children)) ch[k] = cloneTrieNode(n.children[k]);
  return { id: n.id, ch: n.ch, children: ch, isEnd: n.isEnd };
}

function genTrieFrames(mode, words, query) {
  const cleanWord = (query || "car").toLowerCase().replace(/[^a-z]/g, "").slice(0, 7) || "car";
  const frames = [];

  if (mode === "insert") {
    // Progressive insertion: start WITHOUT target's newly inserted nodes (unless already present from base)
    const baseWords = words.filter((w) => w !== cleanWord);
    const root = buildTrieTree(baseWords);
    let idSeq = 100;
    const path = ["root"];
    let cur = root;

    frames.push({
      root: cloneTrieNode(root),
      path: [...path],
      fail: false,
      found: false,
      activeLine: 0,
      vars: { query: cleanWord, mode, step: "root" },
      msg: `Start at root to insert "${cleanWord}".`,
    });

    for (let i = 0; i < cleanWord.length; i++) {
      const c = cleanWord[i];
      const created = !cur.children[c];
      if (created) {
        idSeq++;
        cur.children[c] = { id: `${cur.id}-${c}-${idSeq}`, ch: c, children: {}, isEnd: false };
      }
      cur = cur.children[c];
      path.push(cur.id);
      frames.push({
        root: cloneTrieNode(root),
        path: [...path],
        fail: false,
        found: false,
        activeLine: created ? 2 : 3,
        vars: { char: c, prefix: cleanWord.slice(0, i + 1), created },
        msg: created
          ? `Create new TrieNode('${c}') under "${cleanWord.slice(0, i) || "*"}"!`
          : `Reuse existing branch '${c}' (prefix "${cleanWord.slice(0, i + 1)}").`,
      });
    }

    cur.isEnd = true;
    frames.push({
      root: cloneTrieNode(root),
      path: [...path],
      fail: false,
      found: true,
      activeLine: 4,
      vars: { word: cleanWord, isEnd: true, match: true },
      msg: `Mark terminal node isEnd = true for "${cleanWord}".`,
    });
    return frames;
  }

  const root = buildTrieTree(words);
  const path = ["root"];
  let cur = root;

  frames.push({
    root,
    path: [...path],
    fail: false,
    found: false,
    activeLine: 0,
    vars: { query: cleanWord, mode, step: "root" },
    msg: `Start at root to trace "${cleanWord}".`,
  });

  for (let i = 0; i < cleanWord.length; i++) {
    const c = cleanWord[i];
    const nxt = cur.children[c];
    if (!nxt) {
      frames.push({
        root,
        path: [...path],
        fail: true,
        found: false,
        activeLine: 2,
        vars: { char: c, index: i, result: false },
        msg: `Missing branch '${c}' — "${cleanWord}" is not in the Trie!`,
      });
      return frames;
    }
    cur = nxt;
    path.push(cur.id);
    frames.push({
      root,
      path: [...path],
      fail: false,
      found: false,
      activeLine: 3,
      vars: { char: c, prefix: cleanWord.slice(0, i + 1), isEnd: cur.isEnd },
      msg: `Follow branch '${c}' (prefix "${cleanWord.slice(0, i + 1)}").`,
    });
  }

  const ok = mode === "prefix" ? true : cur.isEnd;
  frames.push({
    root,
    path: [...path],
    fail: !ok,
    found: ok,
    activeLine: 4,
    vars: { word: cleanWord, isEnd: cur.isEnd, match: ok },
    msg: ok
      ? mode === "prefix"
        ? `Prefix "${cleanWord}" exists in O(L) steps!`
        : `Exact word "${cleanWord}" found (isEnd = true)!`
      : `Prefix "${cleanWord}" exists, but isEnd is false — not a complete word!`,
  });

  return frames;
}

export function TrieViz({ initialMode = "search" }) {
  const initM = initialMode === "insert" || initialMode === "prefix" ? initialMode : "search";
  const [mode, setMode] = useState(initM);
  const [words, setWords] = useState(["cat", "car", "card", "dog"]);
  const [query, setQuery] = useState(initM === "insert" ? "cart" : "car");
  const [inp, setInp] = useState(initM === "insert" ? "cart" : "car");
  const atWordCap = words.length >= 7;

  const player = useFramePlayer(() => genTrieFrames(mode, words, query), [mode, words, query]);
  const f = player.frame;
  const layout = layoutTrie(f.root || buildTrieTree(words));
  const pathSet = new Set(f.path || []);

  return (
    <VizShell
      title="Trie (Prefix Tree)"
      subtitle="Share common word prefixes across character branches in O(L) time"
      tabs={[
        ["search", "Exact Search"],
        ["prefix", "Prefix Match"],
        ["insert", "Insert Word"],
      ]}
      activeTab={mode}
      onTab={(next) => {
        setMode(next);
        if (next === "insert" && words.includes(query)) {
          const fresh = "cart";
          setQuery(fresh);
          setInp(fresh);
        }
      }}
      extraToolbar={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="text"
            value={inp}
            maxLength={7}
            onChange={(e) => setInp(e.target.value)}
            placeholder="word (a-z)"
            aria-label="Word to trace or insert in Trie"
            className="w-28 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-xs text-[var(--text-main)]"
          />
          <button
            type="button"
            disabled={mode === "insert" && atWordCap && !words.includes(inp.toLowerCase().replace(/[^a-z]/g, "").slice(0, 7))}
            onClick={() => {
              const clean = inp.toLowerCase().replace(/[^a-z]/g, "").slice(0, 7);
              if (!clean) return;
              if (mode === "insert" && !words.includes(clean) && words.length < 7) {
                setWords((w) => [...w, clean]);
              }
              setQuery(clean);
            }}
            className="duo-btn rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] px-3 py-1 text-xs font-medium disabled:opacity-45"
          >
            {mode === "insert" ? (atWordCap ? "Max 7 Words" : "+ Add & Trace") : "Trace"}
          </button>
          {["cat", "ca", "cab"].map((presetW) => (
            <button
              key={presetW}
              type="button"
              onClick={() => {
                setInp(presetW);
                if (mode === "insert" && !words.includes(presetW) && words.length < 7) {
                  setWords((w) => [...w, presetW]);
                }
                setQuery(presetW);
              }}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs ${
                query === presetW
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)] font-bold"
                  : "border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              "{presetW}"
            </button>
          ))}
        </div>
      }
      player={player}
      pseudocode={TRIE_PSEUDO[mode === "insert" ? "insert" : "search"]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={[["Lookup", "O(L)"], ["Alphabet", "26 slots"], ["Space", "Shared prefixes"]]}
      howItClicks={
        <p>
          Unlike a hash table that hashes whole words, a Trie shares every common prefix (<code>c → a → r</code> serves both <code>car</code> and <code>card</code>) and powers autocomplete in O(word length) time.
        </p>
      }
    >
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="w-full max-w-[440px] mx-auto h-auto">
          {layout.edges.map((e, i) => {
            const p1 = layout.posMap[e.fromId];
            const p2 = layout.posMap[e.toId];
            if (!p1 || !p2) return null;
            const active = pathSet.has(e.fromId) && pathSet.has(e.toId);
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={active ? (f.fail ? "var(--sem-negative)" : "var(--accent-primary)") : "var(--border-strong)"}
                strokeWidth={active ? "2.5" : "1.5"}
              />
            );
          })}
          {layout.nodes.map((n) => {
            const active = pathSet.has(n.id);
            const isTerm = active && n.id === f.path[f.path.length - 1];
            const fill = isTerm && f.fail
              ? "var(--sem-negative)"
              : isTerm && f.found
              ? "var(--sem-positive)"
              : active
              ? "var(--accent-primary)"
              : n.isEnd
              ? "var(--sem-positive-soft)"
              : "var(--bg-surface)";
            const stroke = isTerm && f.fail
              ? "var(--sem-negative)"
              : isTerm && f.found
              ? "var(--sem-positive)"
              : active
              ? "var(--accent-primary)"
              : n.isEnd
              ? "var(--sem-positive)"
              : "var(--border-strong)";
            return (
              <g key={n.id}>
                <circle cx={n.x} cy={n.y} r="15" fill={fill} stroke={stroke} strokeWidth={n.isEnd ? "2.2" : "1.5"} />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                  fill={active ? "#ffffff" : "var(--text-main)"}
                >
                  {n.ch === "root" ? "*" : n.ch}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </VizShell>
  );
}

// ───────────────────── 2. DISJOINT SET (UNION-FIND) LAB ─────────────────────
const DSU_PSEUDO = [
  "int find(int x) {",
  "  return parent[x] == x ? x : (parent[x] = find(parent[x]));",
  "}",
  "void unite(int a, int b) {",
  "  a = find(a); b = find(b); if (a == b) return;",
  "  if (rank[a] < rank[b]) swap(a, b);",
  "  parent[b] = a; if (rank[a] == rank[b]) rank[a]++;",
  "}",
];

function genDsuFrames() {
  const n = 6;
  const parent = [0, 1, 2, 3, 4, 5];
  const rank = [0, 0, 0, 0, 0, 0];
  const frames = [];

  const pushFrame = (hl, activeLine, msg, extra = {}) =>
    frames.push({
      parent: [...parent],
      rank: [...rank],
      hl,
      activeLine,
      vars: { components: parent.filter((p, i) => p === i).length, ...extra },
      msg,
    });

  pushFrame([], 0, "Start with 6 separate components: every node is its own leader (parent[i] = i).");

  const unions = [
    [0, 1],
    [2, 3],
    [4, 5],
    [1, 3],
    [5, 3],
  ];

  for (const [u, v] of unions) {
    let ru = u;
    while (parent[ru] !== ru) ru = parent[ru];
    let rv = v;
    while (parent[rv] !== rv) rv = parent[rv];
    pushFrame([u, v], 4, `unite(${u}, ${v}): leaders are find(${u})=${ru} and find(${v})=${rv}.`);

    if (ru !== rv) {
      let a = ru;
      let b = rv;
      if (rank[a] < rank[b]) [a, b] = [b, a];
      parent[b] = a;
      if (rank[a] === rank[b]) rank[a]++;
      pushFrame([a, b], 6, `Attach root ${b} under higher-rank leader ${a} (parent[${b}] = ${a}).`);
    }
  }

  // Path compression demo on find(5): 5 -> 4 -> 0
  pushFrame([5, 4, 0], 1, "Call find(5): walks 5 -> 4 -> 0 and wires 5 directly to group boss 0.");
  parent[5] = 0;
  pushFrame([5, 0], 1, "Shortcut complete! Member 5 now points straight to boss 0 in nearly O(1) time.");

  return frames;
}

export function UnionFindViz() {
  const player = useFramePlayer(() => genDsuFrames(), []);
  const f = player.frame;
  const parent = f.parent || [0, 1, 2, 3, 4, 5];
  const rank = f.rank || [0, 0, 0, 0, 0, 0];
  const hlSet = new Set(f.hl || []);

  // Place nodes cleanly in a responsive arc/forest layout based on depth from root
  const W = 380;
  const H = 170;
  const depthOf = (i) => {
    let d = 0;
    let cur = i;
    while (parent[cur] !== cur && d < 6) {
      cur = parent[cur];
      d++;
    }
    return d;
  };
  const coords = parent.map((_, i) => ({
    x: 38 + i * 60,
    y: 34 + depthOf(i) * 48,
  }));

  return (
    <VizShell
      title="Disjoint Set (Union-Find)"
      subtitle="Merge friend groups & flatten paths straight to the boss in nearly O(1) time"
      player={player}
      pseudocode={DSU_PSEUDO}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={[["Find / Union", "O(α(n)) ≈ O(1)"], ["Optimizations", "Rank + Compression"], ["Used In", "Kruskal MST & Islands"]]}
      howItClicks={
        <p>
          Union-Find tracks which items share a group using only a flat <code>parent[]</code> array. Path Compression flattens chains during <code>find()</code> so repeated queries drop to a single step.
        </p>
      }
    >
      <div className="space-y-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[400px] mx-auto h-auto">
          {parent.map((p, i) => {
            if (p === i) return null;
            const c = coords[i];
            const pc = coords[p];
            const isLong = Math.abs(i - p) > 1;
            const stroke = hlSet.has(i) ? "var(--accent-primary)" : "var(--border-strong)";
            const width = hlSet.has(i) ? "2.4" : "1.6";
            if (isLong) {
              // Curve long jumps upward/around intermediate siblings so compressed 5 -> 0 avoids slicing Node 4
              const mx = (c.x + pc.x) / 2;
              const arcY = Math.max(8, Math.min(c.y, pc.y) - 34);
              return (
                <path
                  key={`e-${i}`}
                  d={`M ${c.x} ${c.y} Q ${mx} ${arcY} ${pc.x} ${pc.y}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={width}
                />
              );
            }
            return (
              <line
                key={`e-${i}`}
                x1={c.x}
                y1={c.y}
                x2={pc.x}
                y2={pc.y}
                stroke={stroke}
                strokeWidth={width}
              />
            );
          })}
          {coords.map((pt, i) => {
            const isRoot = parent[i] === i;
            const isHl = hlSet.has(i);
            return (
              <g key={i}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="16"
                  fill={isHl ? "var(--accent-primary)" : isRoot ? "var(--sem-positive-soft)" : "var(--bg-surface)"}
                  stroke={isHl ? "var(--accent-primary)" : isRoot ? "var(--sem-positive)" : "var(--border-strong)"}
                  strokeWidth="1.8"
                />
                <text
                  x={pt.x}
                  y={pt.y + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                  fill={isHl ? "#ffffff" : "var(--text-main)"}
                >
                  {i}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center font-mono text-xs">
          {parent.map((p, i) => (
            <div
              key={i}
              className={`rounded-lg border px-2 py-1.5 ${
                hlSet.has(i)
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
                  : "border-[var(--border-soft)] bg-[var(--bg-subtle)]"
              }`}
            >
              <div className="text-[10px] text-[var(--text-muted)]">node {i}</div>
              <div className="font-bold text-[var(--text-main)]">p={p}</div>
              <div className="text-[10px] text-[var(--text-muted)]">r={rank[i]}</div>
            </div>
          ))}
        </div>
      </div>
    </VizShell>
  );
}

// ───────────────────── 3. BLOOM FILTER LAB ─────────────────────
const BLOOM_PSEUDO = [
  "bitset<16> bits;",
  "void add(const string& key) {",
  "  for (int idx : hashes(key)) bits[idx] = 1;",
  "}",
  "bool mightContain(const string& key) {",
  "  for (int idx : hashes(key)) if (!bits[idx]) return false;",
  "  return true; // 0% false negatives, small false positive risk",
  "}",
];

function bloomProbes(word, m = 16) {
  let h1 = 0, h2 = 7, h3 = 13;
  for (let i = 0; i < word.length; i++) {
    const c = word.charCodeAt(i);
    h1 = (h1 * 31 + c) % m;
    h2 = (h2 * 17 + c * 3 + i) % m;
    h3 = (h3 * 29 + c * 7 + i * 5) % m;
  }
  return [h1, h2, h3];
}

function genBloomFrames(inserted, query) {
  const bits = Array(16).fill(0);
  const soFar = [];
  const frames = [
    { bits: [...bits], probe: [], insertedSoFar: [], status: "init", activeLine: 0, vars: { bits: 16, hashes: 3 }, msg: "Empty 16-bit Bloom Filter bit array (all zeros)." },
  ];

  for (const w of inserted) {
    const p = bloomProbes(w);
    p.forEach((b) => { bits[b] = 1; });
    soFar.push(w);
    frames.push({
      bits: [...bits],
      probe: p,
      insertedSoFar: [...soFar],
      status: "add",
      activeLine: 2,
      vars: { added: w, setBits: p.join(",") },
      msg: `Insert "${w}": flip bits [${p.join(", ")}] to 1.`,
    });
  }

  const qp = bloomProbes(query);
  const allOne = qp.every((b) => bits[b] === 1);
  const actuallyIn = inserted.includes(query);
  frames.push({
    bits: [...bits],
    probe: qp,
    insertedSoFar: [...soFar],
    status: !allOne ? "negative" : actuallyIn ? "true_pos" : "false_pos",
    activeLine: !allOne ? 5 : 6,
    vars: { query, checkBits: qp.join(","), allOne, actuallyInserted: actuallyIn },
    msg: !allOne
      ? `Query "${query}" probes [${qp.join(", ")}] — found a 0 bit! Guaranteed NOT present.`
      : actuallyIn
      ? `Query "${query}" probes [${qp.join(", ")}] — all 1s (True Positive).`
      : `Query "${query}" probes [${qp.join(", ")}] — all 1s ONLY from hash overlap with earlier words! False Positive!`,
  });

  return frames;
}

export function BloomFilterViz() {
  const inserted = ["apple", "berry", "mango"];
  const absentWord = "kiwi";
  const collisionWord = React.useMemo(() => {
    const bits = Array(16).fill(0);
    inserted.forEach((w) => bloomProbes(w).forEach((b) => { bits[b] = 1; }));
    const candidates = ["almond", "carrot", "koala", "zebra", "cheese"];
    return candidates.find((c) => !inserted.includes(c) && bloomProbes(c).every((b) => bits[b] === 1)) || "almond";
  }, []);

  const [query, setQuery] = useState("berry");
  const player = useFramePlayer(() => genBloomFrames(inserted, query), [query]);
  const f = player.frame;
  const probeSet = new Set(f.probe || []);

  return (
    <VizShell
      title="Bloom Filter (Space-Saving Membership Checklist)"
      subtitle="Tiny bit checklist: 100% certain 'Not Here', rare overlap 'Probably Here'"
      extraToolbar={
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setQuery("berry")}
            className={`rounded-lg border px-2.5 py-1 font-mono ${query === "berry" ? "border-[var(--sem-positive)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]" : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)]"}`}
          >
            Check "berry" (Present)
          </button>
          <button
            type="button"
            onClick={() => setQuery(absentWord)}
            className={`rounded-lg border px-2.5 py-1 font-mono ${query === absentWord ? "border-[var(--sem-info)] bg-[var(--sem-info-soft)] text-[var(--sem-info)]" : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)]"}`}
          >
            Check "{absentWord}" (Absent)
          </button>
          <button
            type="button"
            onClick={() => setQuery(collisionWord)}
            className={`rounded-lg border px-2.5 py-1 font-mono ${query === collisionWord ? "border-[var(--sem-warn)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]" : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)]"}`}
          >
            Check "{collisionWord}" (False Alarm!)
          </button>
        </div>
      }
      player={player}
      pseudocode={BLOOM_PSEUDO}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      whenToUse="Massive datasets (blocked URLs / spam) where checking 'definitely never seen?' must fit in tiny RAM."
      facts={[["Lookup", "O(3 stamps)"], ["False Negatives", "0% (Never!)"], ["Memory", "~10 bits/item"]]}
      howItClicks={
        <p>
          A Bloom Filter saves huge RAM by flipping <code>k</code> bits per key without saving the key itself. A <code>0</code> bit proves absence 100%, while <code>1</code> bits mean "probably present."
        </p>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-8 gap-1.5">
          {(f.bits || Array(16).fill(0)).map((b, idx) => {
            const isProbe = probeSet.has(idx);
            const probeStyle = isProbe && b === 0
              ? "border-[var(--sem-negative)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
              : isProbe && f.status === "false_pos"
              ? "border-[var(--sem-warn)] bg-[var(--sem-warn)] text-white"
              : isProbe && f.status === "true_pos"
              ? "border-[var(--sem-positive)] bg-[var(--sem-positive)] text-white"
              : isProbe
              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
              : b === 1
              ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
              : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)]";
            return (
              <div
                key={idx}
                className={`rounded-lg border-2 py-2 text-center font-mono text-xs font-bold tabular-nums transition-colors ${probeStyle}`}
              >
                <div className="text-[9px] opacity-70">{idx}</div>
                <div>{b}</div>
              </div>
            );
          })}
        </div>
        <div className="text-center text-xs font-mono text-[var(--text-muted)]">
          Inserted so far: {(f.insertedSoFar || []).length ? f.insertedSoFar.join(", ") : "none yet"}
        </div>
      </div>
    </VizShell>
  );
}
