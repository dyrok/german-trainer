import React, { useState } from "react";
import { VizShell, useFramePlayer } from "./VizShell.jsx";

// ───────────────────── 1. HASHING, HASH MAP & HASH SET LAB ─────────────────────
const HASH_PSEUDO = {
  linear: ["int idx = key % M;", "for (int i = 0; i < M; ++i) {", "  int pos = (idx + i) % M;", "  if (table[pos] == EMPTY) { table[pos] = key; break; }"],
  quadratic: ["int idx = key % M;", "for (int i = 0; i < M; ++i) {", "  int pos = (idx + i * i) % M;", "  if (table[pos] == EMPTY) { table[pos] = key; break; }"],
  chaining: ["int idx = key % M;", "vector<list<int>> bucket(M); bucket[idx].push_back(key);", "// Colliding keys append in O(1) to slot list"],
  hashset: ["unordered_set<int> seen;", "if (!seen.insert(key).second) // O(1) dup check!", "  skipDuplicate();", "bool has = seen.count(query); // O(1) membership"],
};

function genHashFrames(strategy, keys, M = 7) {
  const f = [];
  const isBucketSet = strategy === "chaining" || strategy === "hashset";
  const table = isBucketSet ? Array.from({ length: M }, () => []) : Array(M).fill(null);
  let totalProbes = 0;

  f.push({ table: structuredClone(table), M, totalProbes, activeLine: 0, vars: { slots: M, fullness: "0%", checks: 0 }, msg: `Pick a hook with slot = key % ${M} (${strategy === "hashset" ? "Hash Set: unique keys only" : strategy} mode).` });

  if (strategy === "hashset") {
    const uniqueSet = new Set();
    for (let ki = 0; ki < keys.length; ki++) {
      const k = keys[ki];
      const h = ((k % M) + M) % M;
      totalProbes++;
      const isDup = uniqueSet.has(k);
      if (!isDup) {
        uniqueSet.add(k);
        table[h].push(k);
      }
      f.push({
        table: structuredClone(table),
        M,
        hl: h,
        collided: isDup,
        totalProbes,
        activeLine: isDup ? 1 : 0,
        vars: { key: k, "h(k)": h, size: uniqueSet.size, duplicate: isDup ? "IGNORED" : "INSERTED" },
        msg: isDup
          ? `${k} already exists in bucket ${h} — Hash Set ignores duplicates in O(1)!`
          : `Insert unique key ${k} into bucket ${h}. Total unique items: ${uniqueSet.size}.`,
      });
    }
    return f;
  }

  for (let ki = 0; ki < keys.length; ki++) {
    const k = keys[ki];
    const h = k % M;
    if (strategy === "chaining") {
      totalProbes++;
      const collided = table[h].length > 0;
      table[h].push(k);
      f.push({
        table: structuredClone(table),
        M,
        hl: h,
        collided,
        totalProbes,
        activeLine: 1,
        vars: { key: k, "h(k)": h, load: ((ki + 1) / M).toFixed(2), totalProbes },
        msg: collided ? `Collision at bucket ${h}. Append ${k} to the bucket list.` : `Place ${k} into open bucket ${h}.`,
      });
    } else {
      let placed = false;
      for (let i = 0; i < M; i++) {
        totalProbes++;
        const pos = strategy === "linear" ? (h + i) % M : (h + i * i) % M;
        if (table[pos] === null) {
          table[pos] = k;
          placed = true;
          f.push({
            table: [...table],
            M,
            hl: pos,
            collided: i > 0,
            totalProbes,
            activeLine: 3,
            vars: { key: k, "h(k)": h, probeStep: i, slot: pos, load: ((ki + 1) / M).toFixed(2), totalProbes },
            msg: i === 0 ? `Place ${k} at open slot ${pos} with zero collisions.` : `Place ${k} at open slot ${pos} after ${i} probe steps.`,
          });
          break;
        } else {
          f.push({
            table: [...table],
            M,
            hl: pos,
            collided: true,
            totalProbes,
            activeLine: 2,
            vars: { key: k, trySlot: pos, occupiedBy: table[pos], i },
            msg: `Collision at slot ${pos} (${table[pos]}). Probe next offset (${strategy === "linear" ? "+1" : `+${(i + 1) * (i + 1)}`}).`,
          });
        }
      }
      if (!placed) break;
    }
  }
  return f;
}

export function HashingViz({ initialMode = "linear" }) {
  const validInit = ["linear", "quadratic", "chaining", "hashset"].includes(initialMode) ? initialMode : "linear";
  const [strategy, setStrategy] = useState(validInit);
  const [keys, setKeys] = useState(() => (validInit === "hashset" ? [14, 21, 14, 7, 21, 15] : [14, 21, 28, 7, 15, 22]));
  const [inp, setInp] = useState("");
  const M = 7;
  const player = useFramePlayer(() => genHashFrames(strategy, keys, M), [strategy, keys]);
  const f = player.frame;

  return (
    <VizShell
      title="Hash Table, Hash Set & Collisions"
      subtitle="Compare Linear Probing, Quadratic Probing, Chaining & Unique Hash Set"
      tabs={[
        ["linear", "Linear Probing"],
        ["quadratic", "Quadratic Probing"],
        ["chaining", "Chaining"],
        ["hashset", "Hash Set (Unique)"],
      ]}
      activeTab={strategy}
      onTab={(next) => {
        setStrategy(next);
        if (next === "hashset") setKeys([14, 21, 14, 7, 21, 15]);
      }}
      extraToolbar={
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            value={inp}
            onChange={(e) => setInp(e.target.value)}
            placeholder="Number..."
            aria-label="Number to insert into hash table"
            className="w-24 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-2.5 py-1.5 text-xs font-mono"
          />
          <button
            type="button"
            onClick={() => {
              const v = parseInt(inp, 10);
              if (!isNaN(v) && keys.length < 7) {
                setKeys((ks) => [...ks, v]);
                setInp("");
              }
            }}
            className="rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] px-3 py-1.5 text-xs font-medium"
          >
            + Insert
          </button>
          <button
            type="button"
            onClick={() =>
              setKeys(strategy === "hashset" ? [14, 21, 14, 7, 21, 15] : [14, 21, 28, 7, 15, 22])
            }
            className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium"
          >
            {strategy === "hashset" ? "Test Duplicates" : "Test Collisions"}
          </button>
        </div>
      }
      player={player}
      pseudocode={HASH_PSEUDO[strategy]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      whenToUse="LeetCode asks for 'Two Sum', 'frequencies', or 'have we seen this duplicate?' -> unordered_map / unordered_set."
      facts={[["Avg Lookup", "O(1)"], ["Worst", "O(n)"], ["Keep Fullness", "< 75%"]]}
      howItClicks={
        strategy === "hashset" ? (
          <p>
            A Hash Set (<code>unordered_set</code>) stores unique keys with zero values attached. Trying to insert 14 or 21 twice is rejected in O(1) time.
          </p>
        ) : (
          <p>
            Keys 14, 21, 28, and 7 all hash to slot 0. Linear Probing packs slots 0..3 together, Quadratic Probing leaps
            over clumps, and Chaining isolates buckets.
          </p>
        )
      }
    >
      <div className="grid grid-cols-7 gap-1.5 py-2">
        {(f.table || []).map((cell, idx) => {
          const isHl = f.hl === idx;
          return (
            <div
              key={idx}
              className={`rounded-xl border-2 p-2 text-center min-h-[76px] flex flex-col justify-between transition-all ${
                isHl && f.collided
                  ? "bg-rose-50 dark:bg-rose-950/50 border-[#FF4B4B]"
                  : isHl
                  ? "bg-emerald-50 dark:bg-emerald-950/50 border-[#58CC02]"
                  : "bg-stone-50 dark:bg-[#131F24] border-stone-200 dark:border-[#2B3F4A]"
              }`}
            >
              <span className="text-[10px] font-mono font-bold text-stone-400">[{idx}]</span>
              {Array.isArray(cell) ? (
                <div className="space-y-1">
                  {cell.length === 0 ? (
                    <span className="text-[11px] font-mono text-stone-300">—</span>
                  ) : (
                    cell.map((v, k) => (
                      <div key={k} className="rounded bg-[#1CB0F6] text-white text-[11px] font-mono font-bold py-0.5">
                        {v}
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="text-sm font-mono font-extrabold text-stone-800 dark:text-white">
                  {cell ?? <span className="text-stone-300 dark:text-slate-600">—</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </VizShell>
  );
}

// ───────────────────── 2. GRAPH REPRESENTATION LAB (MATRIX vs LIST) ─────────────────────
const GRAPH_NODES = [
  { id: 0, x: 60, y: 34 },
  { id: 1, x: 185, y: 24 },
  { id: 2, x: 185, y: 120 },
  { id: 3, x: 60, y: 112 },
];

export function GraphRepViz() {
  const [directed, setDirected] = useState(false);
  const [weighted, setWeighted] = useState(true);
  const [edgeText, setEdgeText] = useState("0 1 4\n0 3 2\n1 2 5\n2 3 3\n1 3 1");
  const [hoverV, setHoverV] = useState(null);

  const V = 4;
  const edges = edgeText
    .split("\n")
    .map((l) => l.trim().split(/\s+/).map(Number))
    .filter((a) => a.length >= 2 && a[0] >= 0 && a[0] < V && a[1] >= 0 && a[1] < V)
    .map(([u, v, w]) => [u, v, isNaN(w) ? 1 : w]);

  const matrix = Array.from({ length: V }, () => Array(V).fill(0));
  const adjList = Array.from({ length: V }, () => []);
  edges.forEach(([u, v, w]) => {
    const val = weighted ? w : 1;
    matrix[u][v] = val;
    adjList[u].push([v, val]);
    if (!directed && u !== v) {
      matrix[v][u] = val;
      adjList[v].push([u, val]);
    }
  });

  return (
    <VizShell
      title="Graph Representation: Matrix vs List"
      subtitle="Toggle Directed / Weighted & edit edge list"
      extraToolbar={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDirected((d) => !d)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              directed ? "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent" : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
            }`}
          >
            {directed ? "One-Way (u -> v)" : "Two-Way (u — v)"}
          </button>
          <button
            type="button"
            onClick={() => setWeighted((w) => !w)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              weighted ? "bg-[var(--accent-primary)] text-white border-transparent" : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
            }`}
          >
            {weighted ? "Weighted Costs" : "Unweighted"}
          </button>
        </div>
      }
      narration={`Matrix stores ${V * V} cells (O(V²)); List stores ${adjList.reduce((a, b) => a + b.length, 0)} neighbor entries (O(V + E)). Point at a vertex to highlight links.`}
      facts={[["Matrix Space", `O(V²) = ${V * V}`], ["List Space", `O(V+E)`], ["Edge Check", "O(1) Matrix / O(deg) List"]]}
      howItClicks={
        <p>
          An Adjacency Matrix checks an edge in O(1) time but allocates V² cells. An Adjacency List stores only real
          edges and saves memory on sparse maps.
        </p>
      }
    >
      <div className="grid gap-3 md:grid-cols-12 items-start">
        {/* SVG Graph + Edge Input */}
        <div className="md:col-span-5 space-y-2">
          <svg viewBox="0 0 250 148" className="w-full rounded-xl bg-stone-50 dark:bg-[#131F24] border border-stone-200 dark:border-[#2B3F4A]">
            <defs>
              <marker id="arrow-g" viewBox="0 0 10 10" refX="21" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1CB0F6" />
              </marker>
            </defs>
            {edges.map(([u, v, w], idx) => {
              const a = GRAPH_NODES[u],
                b = GRAPH_NODES[v];
              const hi = hoverV === u || (!directed && hoverV === v);
              return (
                <g key={idx}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={hi ? "#58CC02" : "#94a3b8"}
                    strokeWidth={hi ? 3 : 2}
                    markerEnd={directed ? "url(#arrow-g)" : undefined}
                  />
                  {weighted && (
                    <text
                      x={(a.x + b.x) / 2}
                      y={(a.y + b.y) / 2 - 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="800"
                      fill="#FF9600"
                    >
                      {w}
                    </text>
                  )}
                </g>
              );
            })}
            {GRAPH_NODES.map((n) => (
              <g key={n.id} onMouseEnter={() => setHoverV(n.id)} onMouseLeave={() => setHoverV(null)} className="cursor-pointer">
                <circle cx={n.x} cy={n.y} r="15" fill={hoverV === n.id ? "#58CC02" : "#1CB0F6"} stroke="#fff" strokeWidth="2" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill="#fff">
                  {n.id}
                </text>
              </g>
            ))}
          </svg>
          <div>
            <label className="block text-[10px] font-mono uppercase text-[var(--text-muted)] mb-1">Road connections (from to cost)</label>
            <textarea
              rows={3}
              value={edgeText}
              onChange={(e) => setEdgeText(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-2.5 py-1.5 text-xs font-mono"
            />
          </div>
        </div>

        {/* Synchronized Matrix + List */}
        <div className="md:col-span-7 space-y-2.5">
          <div>
            <div className="text-[10px] font-extrabold uppercase text-stone-400 mb-1">Adjacency Matrix ({V}×{V})</div>
            <table className="w-full text-center font-mono text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-1 text-stone-400" />
                  {[0, 1, 2, 3].map((j) => (
                    <th key={j} className="p-1 text-stone-400">{j}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, r) => (
                  <tr key={r} className={hoverV === r ? "bg-[#58CC02]/15" : ""}>
                    <th className="p-1 text-stone-400">{r}</th>
                    {row.map((val, c) => (
                      <td
                        key={c}
                        className={`border border-stone-200 dark:border-[#2B3F4A] p-1 font-bold ${
                          val ? "text-[#1CB0F6]" : "text-stone-300 dark:text-slate-600"
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase text-stone-400 mb-1">Adjacency List</div>
            <div className="space-y-1 font-mono text-xs">
              {adjList.map((nbrs, u) => (
                <div
                  key={u}
                  className={`rounded-lg border px-2.5 py-1 flex items-center gap-2 ${
                    hoverV === u
                      ? "border-[#58CC02] bg-emerald-50 dark:bg-emerald-950/40"
                      : "border-stone-200 dark:border-[#2B3F4A] bg-stone-50 dark:bg-[#131F24]"
                  }`}
                >
                  <span className="font-extrabold text-[#1CB0F6]">{u}:</span>
                  <span>
                    {nbrs.length ? nbrs.map(([v, w]) => (weighted ? `(${v},w=${w})` : v)).join(" → ") : "∅"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </VizShell>
  );
}

// ───────────────────── 3. GRAPH ALGORITHMS: BFS/DFS/CC, DIJKSTRA/BELLMAN-FORD, KRUSKAL/PRIM ─────────────────────
const GA_NODES = [
  { id: 0, x: 45, y: 78 },
  { id: 1, x: 135, y: 26 },
  { id: 2, x: 135, y: 130 },
  { id: 3, x: 245, y: 26 },
  { id: 4, x: 245, y: 130 },
  { id: 5, x: 325, y: 78 },
];

const GA_EDGES_POS = [
  [0, 1, 4],
  [0, 2, 2],
  [1, 2, 1],
  [1, 3, 5],
  [2, 3, 8],
  [2, 4, 10],
  [3, 4, 2],
  [3, 5, 6],
  [4, 5, 3],
];

const GA_PSEUDO = {
  bfs: ["queue<int> q({0}); vector<bool> vis(V,false); vis[0]=1;", "while (!q.empty()) {", "  int u = q.front(); q.pop();", "  for (int v : adj[u]) if (!vis[v]) vis[v]=1, q.push(v);"],
  dfs: ["stack<int> st({0}); vector<bool> vis(V,false);", "while (!st.empty()) {", "  int u = st.top(); st.pop(); if (vis[u]) continue;", "  vis[u] = true; for (int v : adj[u]) st.push(v);"],
  cc: ["for (int u = 0; u < V; ++u)", "  if (!vis[u])", "    ++components, dfs(u, adj, vis);"],
  dijkstra: ["dist[0] = 0; pq.push({0, 0}); // min-heap<pair>", "while (!pq.empty()) {", "  auto [d, u] = pq.top(); pq.pop();", "  for (auto [v,w]: adj[u]) if (d+w < dist[v]) pq.push({dist[v]=d+w, v});"],
  bellman: ["dist[0] = 0; for (int p = 1; p < V; ++p)", "  for (auto [u, v, w] : edges) relax(u, v, w);", "// Pass V: if dist[v] drops -> NEGATIVE CYCLE!"],
  kruskal: ["std::sort(edges.begin(), edges.end(), byWeight);", "for (auto [u, v, w] : edges)", "  if (dsu.find(u) != dsu.find(v)) dsu.unite(u, v), mstW += w;"],
  prim: ["vector<bool> inMst(V, false); pq.push({0, 0});", "while (!pq.empty()) {", "  auto [w, u] = pq.top(); pq.pop(); if (inMst[u]) continue;", "  inMst[u]=true; mstW+=w; pushEdges(u);"],
};

function genGraphAlgoFrames(algo) {
  const f = [];
  if (algo === "bfs") {
    const adj = Array.from({ length: 6 }, () => []);
    GA_EDGES_POS.forEach(([u, v]) => {
      adj[u].push(v);
      adj[v].push(u);
    });
    const vis = new Set([0]),
      q = [0],
      order = [];
    f.push({ visited: [...vis], frontier: [...q], order: [], activeLine: 0, msg: "BFS: Put starting node 0 into the Queue." });
    while (q.length) {
      const u = q.shift();
      order.push(u);
      f.push({ curr: u, visited: [...vis], frontier: [...q], order: [...order], activeLine: 2, msg: `Take ${u} from Queue front. Inspect neighbors [${adj[u].join(", ")}].` });
      for (const v of adj[u]) {
        if (!vis.has(v)) {
          vis.add(v);
          q.push(v);
          f.push({ curr: u, edge: [u, v], visited: [...vis], frontier: [...q], order: [...order], activeLine: 3, msg: `Visit new node ${v} from ${u} and push ${v} to Queue [${q.join(", ")}].` });
        }
      }
    }
    return f;
  }

  if (algo === "dfs") {
    const adj = Array.from({ length: 6 }, () => []);
    GA_EDGES_POS.forEach(([u, v]) => {
      adj[u].push(v);
      adj[v].push(u);
    });
    const vis = new Set(),
      st = [0],
      order = [];
    f.push({ visited: [], frontier: [...st], order: [], activeLine: 0, msg: "DFS: Push starting node 0 onto the Stack." });
    while (st.length) {
      const u = st.pop();
      if (vis.has(u)) continue;
      vis.add(u);
      order.push(u);
      for (const v of [...adj[u]].reverse()) if (!vis.has(v)) st.push(v);
      f.push({ curr: u, visited: [...vis], frontier: [...st], order: [...order], activeLine: 3, msg: `Pop and visit node ${u}. Stack holds [${st.join(", ")}].` });
    }
    return f;
  }

  if (algo === "cc") {
    // Disjoint 2-component graph: {0,1,2} and {3,4,5}
    const ccEdges = [[0, 1, 1], [1, 2, 1], [3, 4, 1], [4, 5, 1]];
    f.push({ customEdges: ccEdges, compMap: {}, activeLine: 0, msg: "Scan vertices 0..5 to find separate graph islands." });
    f.push({ customEdges: ccEdges, compMap: { 0: 1, 1: 1, 2: 1 }, activeLine: 2, msg: "Run DFS from 0 to label Island #1: {0, 1, 2}." });
    f.push({ customEdges: ccEdges, compMap: { 0: 1, 1: 1, 2: 1, 3: 2, 4: 2, 5: 2 }, activeLine: 2, msg: "Run DFS from 3 to label Island #2: {3, 4, 5}. Total islands = 2." });
    return f;
  }

  if (algo === "dijkstra") {
    const adj = Array.from({ length: 6 }, () => []);
    GA_EDGES_POS.forEach(([u, v, w]) => {
      adj[u].push([v, w]);
      adj[v].push([u, w]);
    });
    const dist = [0, Infinity, Infinity, Infinity, Infinity, Infinity];
    const done = new Set();
    f.push({ dist: [...dist], done: [], activeLine: 0, msg: "Dijkstra: Set dist[0] to 0 and all others to infinity." });
    for (let step = 0; step < 6; step++) {
      let u = -1;
      for (let i = 0; i < 6; i++) if (!done.has(i) && (u === -1 || dist[i] < dist[u])) u = i;
      if (u === -1 || dist[u] === Infinity) break;
      done.add(u);
      f.push({ curr: u, dist: [...dist], done: [...done], activeLine: 2, msg: `Lock closest node ${u} with shortest distance ${dist[u]}.` });
      for (const [v, w] of adj[u]) {
        if (!done.has(v) && dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          f.push({ curr: u, edge: [u, v], dist: [...dist], done: [...done], activeLine: 3, msg: `Relax edge ${u} to ${v} (cost ${w}). Set dist[${v}] = ${dist[v]}.` });
        }
      }
    }
    return f;
  }

  if (algo === "bellman") {
    // Directed negative-cycle demonstration on nodes 0..3
    const negEdges = [[0, 1, 4], [1, 2, -6], [2, 3, 2], [3, 1, 1]];
    const dist = [0, Infinity, Infinity, Infinity, Infinity, Infinity];
    f.push({ customEdges: negEdges, directed: true, dist: [...dist], activeLine: 0, msg: "Bellman-Ford handles negative roads. Loop 1 -> 2 -> 3 -> 1 sums to -3." });
    for (let pass = 1; pass <= 3; pass++) {
      for (const [u, v, w] of negEdges) {
        if (dist[u] !== Infinity && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
      }
      f.push({ customEdges: negEdges, directed: true, dist: [...dist], activeLine: 1, vars: { pass }, msg: `Finish pass ${pass} of 3. Distances become [${dist.slice(0, 4).map((x) => (x === Infinity ? "∞" : x)).join(", ")}].` });
    }
    f.push({ customEdges: negEdges, directed: true, dist: [...dist], negCycle: true, activeLine: 2, vars: { pass: 4, status: "CYCLE!" }, msg: "Pass 4 still lowers dist[2]. Negative weight cycle found." });
    return f;
  }

  if (algo === "kruskal") {
    const sorted = [...GA_EDGES_POS].sort((a, b) => a[2] - b[2]);
    const parent = [0, 1, 2, 3, 4, 5];
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const mst = [];
    let totalW = 0;
    f.push({ mst: [], totalW: 0, activeLine: 0, msg: "Kruskal: Sort all edges from lowest weight to highest." });
    for (const [u, v, w] of sorted) {
      const pu = find(u),
        pv = find(v);
      if (pu !== pv) {
        parent[pu] = pv;
        mst.push([u, v]);
        totalW += w;
        f.push({ mst: [...mst], edge: [u, v], totalW, activeLine: 2, vars: { edge: `(${u},${v}) w=${w}`, mstWeight: totalW }, msg: `Add edge (${u}, ${v}) with weight ${w}. Total weight becomes ${totalW}.` });
      } else {
        f.push({ mst: [...mst], rejectEdge: [u, v], totalW, activeLine: 2, vars: { edge: `(${u},${v}) w=${w}`, status: "Cycle!" }, msg: `Skip edge (${u}, ${v}) with weight ${w} because it creates a loop.` });
      }
      if (mst.length === 5) break;
    }
    return f;
  }

  // Prim's MST
  const adj = Array.from({ length: 6 }, () => []);
  GA_EDGES_POS.forEach(([u, v, w]) => {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  });
  const vis = new Set([0]),
    mst = [];
  let totalW = 0;
  f.push({ visited: [0], mst: [], totalW: 0, activeLine: 0, msg: "Prim: Start tree growth from vertex 0." });
  while (vis.size < 6) {
    let best = null;
    for (const u of vis) {
      for (const [v, w] of adj[u]) {
        if (!vis.has(v) && (!best || w < best[2])) best = [u, v, w];
      }
    }
    if (!best) break;
    const [u, v, w] = best;
    vis.add(v);
    mst.push([u, v]);
    totalW += w;
    f.push({ visited: [...vis], mst: [...mst], edge: [u, v], totalW, activeLine: 2, vars: { added: `${u}-${v} (${w})`, mstWeight: totalW }, msg: `Add cheapest bridge (${u}, ${v}) with weight ${w}. Total becomes ${totalW}.` });
  }
  return f;
}

export function GraphAlgoViz({ initialMode = "traversal" }) {
  const defaultAlgo = initialMode === "shortest" ? "dijkstra" : initialMode === "mst" ? "kruskal" : "bfs";
  const [algo, setAlgo] = useState(defaultAlgo);
  const player = useFramePlayer(() => genGraphAlgoFrames(algo), [algo]);
  const f = player.frame;
  const edges = f.customEdges || GA_EDGES_POS;
  const hasEdge = (list, u, v) => (list || []).some(([a, b]) => (a === u && b === v) || (a === v && b === u));

  return (
    <VizShell
      title="Graph Algorithms Lab"
      subtitle="Traversals, Shortest Paths (Dijkstra / Bellman-Ford) & MST (Kruskal / Prim)"
      tabs={[
        ["bfs", "BFS"],
        ["dfs", "DFS"],
        ["cc", "Components"],
        ["dijkstra", "Dijkstra"],
        ["bellman", "Bellman-Ford (-Cycle)"],
        ["kruskal", "Kruskal MST"],
        ["prim", "Prim MST"],
      ]}
      activeTab={algo}
      onTab={setAlgo}
      player={player}
      pseudocode={GA_PSEUDO[algo]}
      activeLine={f.activeLine}
      narration={f.msg}
      vars={f.vars}
      facts={
        algo === "dijkstra"
          ? [["Time", "O((V+E) log V)"], ["Neg Edges", "Unsafe"]]
          : algo === "bellman"
          ? [["Time", "O(V·E)"], ["Neg Cycle", "Detects on Pass V"]]
          : algo === "kruskal" || algo === "prim"
          ? [["MST Edges", "V - 1"], ["Total Cost", String(f.totalW ?? 0)]]
          : [["Time", "O(V + E)"], ["Space", "O(V)"]]
      }
      howItClicks={
        <p>
          Dijkstra and Bellman-Ford minimize distance from one source vertex. Kruskal and Prim minimize total wire
          length across all V - 1 edges.
        </p>
      }
    >
      <div className="space-y-3">
        <svg viewBox="0 0 370 156" className="w-full max-w-[370px] mx-auto">
          {edges.map(([u, v, w], idx) => {
            const a = GA_NODES[u],
              b = GA_NODES[v];
            const inMst = hasEdge(f.mst, u, v);
            const isCurEdge = f.edge && ((f.edge[0] === u && f.edge[1] === v) || (f.edge[0] === v && f.edge[1] === u));
            const isRej = f.rejectEdge && ((f.rejectEdge[0] === u && f.rejectEdge[1] === v) || (f.rejectEdge[0] === v && f.rejectEdge[1] === u));
            const stroke = f.negCycle || isRej ? "#FF4B4B" : isCurEdge ? "#1CB0F6" : inMst ? "#58CC02" : "#94a3b8";
            return (
              <g key={idx}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={stroke} strokeWidth={inMst || isCurEdge || isRej ? 3.5 : 2} strokeDasharray={isRej ? "4 3" : "none"} />
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 4}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="800"
                  fill={w < 0 ? "#FF4B4B" : "#FF9600"}
                >
                  {w}
                </text>
              </g>
            );
          })}
          {GA_NODES.slice(0, algo === "bellman" ? 4 : 6).map((n) => {
            const isCur = f.curr === n.id;
            const isVis = f.visited?.includes(n.id) || f.done?.includes(n.id);
            const comp = f.compMap?.[n.id];
            const fill = isCur ? "#1CB0F6" : comp === 1 ? "#58CC02" : comp === 2 ? "#CE82FF" : isVis ? "#58CC02" : "#fff";
            return (
              <g key={n.id}>
                <circle cx={n.x} cy={n.y} r="16" fill={fill} stroke="#00CD9C" strokeWidth="2.5" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill={isCur || isVis || comp ? "#fff" : "#1f2937"}>
                  {n.id}
                </text>
                {f.dist && (
                  <text x={n.x} y={n.y + 27} textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill="#1CB0F6">
                    d={f.dist[n.id] === Infinity ? "∞" : f.dist[n.id]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {f.order && (
          <div className="flex items-center justify-center gap-2 text-xs font-mono">
            <span className="font-sans font-extrabold text-stone-400">Visit Order:</span>
            <span className="font-bold text-[#58CC02]">{f.order.length ? f.order.join(" → ") : "—"}</span>
          </div>
        )}
      </div>
    </VizShell>
  );
}
