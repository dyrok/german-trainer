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
        activeLine: isDup ? 2 : 1,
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
    const h = ((k % M) + M) % M;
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
          const hasMoreProbes = i < M - 1;
          f.push({
            table: [...table],
            M,
            hl: pos,
            collided: true,
            totalProbes,
            activeLine: 2,
            vars: { key: k, trySlot: pos, occupiedBy: table[pos], i },
            msg: hasMoreProbes
              ? `Collision at slot ${pos} (${table[pos]}). Probe next offset (${strategy === "linear" ? "+1" : `+${(i + 1) * (i + 1)}`}).`
              : `Collision at slot ${pos} (${table[pos]}). No remaining probe offsets.`,
          });
        }
      }
      if (!placed) {
        f.push({
          table: [...table],
          M,
          hl: h,
          collided: true,
          totalProbes,
          activeLine: 2,
          vars: { key: k, "h(k)": h, status: "FULL / CYCLE" },
          msg: strategy === "quadratic"
            ? `Quadratic cycle exhausted for ${k} — no open slot found among reachable squares.`
            : `Table full — no open slot left for ${k}.`,
        });
        break;
      }
    }
  }
  return f;
}

const DEFAULT_HASH_KEYS = [14, 21, 28, 7, 15, 22];
const DEFAULT_SET_KEYS = [14, 21, 14, 7, 21, 15];

export function HashingViz({ initialMode = "linear" }) {
  const validInit = ["linear", "quadratic", "chaining", "hashset"].includes(initialMode) ? initialMode : "linear";
  const [strategy, setStrategy] = useState(validInit);
  const [keys, setKeys] = useState(() => (validInit === "hashset" ? [...DEFAULT_SET_KEYS] : [...DEFAULT_HASH_KEYS]));
  const [inp, setInp] = useState("");
  const M = 7;
  const maxKeys = strategy === "chaining" || strategy === "hashset" ? 12 : M;
  const isAtCap = keys.length >= maxKeys;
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
        const wasSet = strategy === "hashset";
        setStrategy(next);
        if (next === "hashset") {
          setKeys([...DEFAULT_SET_KEYS]);
        } else if (wasSet) {
          setKeys([...DEFAULT_HASH_KEYS]);
        } else if (next !== "chaining" && keys.length > M) {
          setKeys((ks) => ks.slice(0, M));
        }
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
            disabled={isAtCap}
            onClick={() => {
              const v = parseInt(inp, 10);
              if (!isNaN(v) && keys.length < maxKeys) {
                setKeys((ks) => [...ks, v]);
                setInp("");
              }
            }}
            className="rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] px-3 py-1.5 text-xs font-medium disabled:opacity-45"
          >
            {isAtCap ? `Full (${maxKeys})` : "+ Insert"}
          </button>
          <button
            type="button"
            onClick={() =>
              setKeys(strategy === "hashset" ? [...DEFAULT_SET_KEYS] : [...DEFAULT_HASH_KEYS])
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
      <div className="overflow-x-auto py-2">
        <div className="grid grid-cols-7 gap-1.5 min-w-[336px]">
          {(f.table || []).map((cell, idx) => {
            const isHl = f.hl === idx;
            return (
              <div
                key={idx}
                className={`rounded-xl border-2 p-1.5 sm:p-2 text-center min-h-[76px] flex flex-col justify-between transition-all ${
                  isHl && f.collided
                    ? "bg-[var(--sem-negative-soft)] border-[var(--sem-negative)]"
                    : isHl
                    ? "bg-[var(--sem-positive-soft)] border-[var(--sem-positive)]"
                    : "bg-[var(--bg-subtle)] border-[var(--border-soft)]"
                }`}
              >
                <span className="text-[10px] font-mono font-bold text-[var(--text-muted)]">[{idx}]</span>
                {Array.isArray(cell) ? (
                  <div className="space-y-1">
                    {cell.length === 0 ? (
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">—</span>
                    ) : (
                      cell.map((v, k) => (
                        <div key={k} className="rounded bg-[var(--sem-info)] text-white text-[11px] font-mono font-bold py-0.5">
                          {v}
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="text-xs sm:text-sm font-mono font-extrabold text-[var(--text-main)]">
                    {cell ?? <span className="text-[var(--text-muted)]">—</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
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
    .filter((a) => a.length >= 2 && Number.isInteger(a[0]) && Number.isInteger(a[1]) && a[0] >= 0 && a[0] < V && a[1] >= 0 && a[1] < V)
    .map(([u, v, w]) => [u, v, Number.isFinite(w) ? w : 1]);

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
          <svg viewBox="0 0 250 148" className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)]">
            <defs>
              <marker id="rep-arrow" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--border-strong)" />
              </marker>
              <marker id="rep-arrow-hi" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--sem-positive)" />
              </marker>
            </defs>
            {edges.map(([u, v, w], idx) => {
              const a = GRAPH_NODES[u],
                b = GRAPH_NODES[v];
              const hi = hoverV === u || (!directed && hoverV === v);
              const strokeCol = hi ? "var(--sem-positive)" : "var(--border-strong)";
              const marker = directed ? (hi ? "url(#rep-arrow-hi)" : "url(#rep-arrow)") : undefined;

              if (u === v) {
                const lx = a.x;
                const ly = a.y - 26;
                return (
                  <g key={idx}>
                    <path
                      d={`M ${a.x - 9} ${a.y - 12} C ${a.x - 18} ${a.y - 38}, ${a.x + 18} ${a.y - 38}, ${a.x + 10} ${a.y - 14}`}
                      fill="none"
                      stroke={strokeCol}
                      strokeWidth={hi ? 2.8 : 2}
                      markerEnd={marker}
                    />
                    {weighted && (
                      <g transform={`translate(${lx}, ${ly})`}>
                        <rect x={-9} y={-7} width={18} height={14} rx={4} fill="var(--bg-surface)" stroke="var(--border-soft)" strokeWidth="0.8" />
                        <text x={0} y={3} textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill="var(--sem-warn)">
                          {w}
                        </text>
                      </g>
                    )}
                  </g>
                );
              }

              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const dist = Math.hypot(dx, dy) || 1;
              const ux = dx / dist;
              const uy = dy / dist;
              const rPad = 17;
              const hasOpp = directed && edges.some(([ou, ov]) => ou === v && ov === u);
              const curveSign = hasOpp ? (u < v ? 1 : -1) : 0;
              const x1 = a.x + ux * rPad;
              const y1 = a.y + uy * rPad;
              const x2 = b.x - ux * (directed ? rPad + 1 : rPad);
              const y2 = b.y - uy * (directed ? rPad + 1 : rPad);
              const mx = (x1 + x2) / 2 - uy * (curveSign * 16);
              const my = (y1 + y2) / 2 + ux * (curveSign * 16);
              const wx = curveSign ? (a.x + b.x) / 2 - uy * (curveSign * 14) : (a.x + b.x) / 2;
              const wy = curveSign ? (a.y + b.y) / 2 + ux * (curveSign * 14) : (a.y + b.y) / 2;

              return (
                <g key={idx}>
                  {curveSign ? (
                    <path
                      d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
                      fill="none"
                      stroke={strokeCol}
                      strokeWidth={hi ? 2.8 : 2}
                      markerEnd={marker}
                    />
                  ) : (
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={strokeCol}
                      strokeWidth={hi ? 2.8 : 2}
                      markerEnd={marker}
                    />
                  )}
                  {weighted && (
                    <g transform={`translate(${wx}, ${wy})`}>
                      <rect x={-9} y={-7} width={18} height={14} rx={4} fill="var(--bg-surface)" stroke="var(--border-soft)" strokeWidth="0.8" />
                      <text
                        x={0}
                        y={3}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="800"
                        fill="var(--sem-warn)"
                      >
                        {w}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
            {GRAPH_NODES.map((n) => (
              <g key={n.id} onMouseEnter={() => setHoverV(n.id)} onMouseLeave={() => setHoverV(null)} className="cursor-pointer">
                <circle cx={n.x} cy={n.y} r="15" fill={hoverV === n.id ? "var(--sem-positive)" : "var(--sem-info)"} stroke="var(--bg-surface)" strokeWidth="2" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill="#ffffff">
                  {n.id}
                </text>
              </g>
            ))}
          </svg>
          <div>
            <label className="block text-[10px] font-mono uppercase text-[var(--text-muted)] mb-1">Road connections (from to cost)</label>
            <textarea
              rows={5}
              value={edgeText}
              onChange={(e) => setEdgeText(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-2.5 py-1.5 text-xs font-mono"
            />
          </div>
        </div>

        {/* Synchronized Matrix + List */}
        <div className="md:col-span-7 space-y-2.5">
          <div>
            <div className="text-[10px] font-extrabold uppercase text-[var(--text-muted)] mb-1">Adjacency Matrix ({V}×{V})</div>
            <table className="w-full text-center font-mono text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-1 text-[var(--text-muted)]" />
                  {[0, 1, 2, 3].map((j) => (
                    <th key={j} className="p-1 text-[var(--text-muted)]">{j}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, r) => (
                  <tr key={r} className={hoverV === r ? "bg-[var(--sem-positive-soft)]" : ""}>
                    <th className="p-1 text-[var(--text-muted)]">{r}</th>
                    {row.map((val, c) => (
                      <td
                        key={c}
                        className={`border border-[var(--border-soft)] p-1 font-bold ${
                          val ? "text-[var(--sem-info)]" : "text-[var(--text-muted)] opacity-50"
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
            <div className="text-[10px] font-extrabold uppercase text-[var(--text-muted)] mb-1">Adjacency List</div>
            <div className="space-y-1 font-mono text-xs">
              {adjList.map((nbrs, u) => (
                <div
                  key={u}
                  className={`rounded-lg border px-2.5 py-1 flex items-center gap-2 ${
                    hoverV === u
                      ? "border-[var(--sem-positive)] bg-[var(--sem-positive-soft)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-subtle)]"
                  }`}
                >
                  <span className="font-extrabold text-[var(--sem-info)]">{u}:</span>
                  <span className="text-[var(--text-main)]">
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
    f.push({ visited: [...vis], frontier: [], order: [...order], activeLine: 1, msg: `Stack empty — DFS complete. Visit order is [${order.join(" -> ")}].` });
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
    for (const [u, v, w] of negEdges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
    f.push({
      customEdges: negEdges,
      directed: true,
      dist: [...dist],
      negCycle: true,
      cycleEdges: [[1, 2], [2, 3], [3, 1]],
      activeLine: 2,
      vars: { pass: 4, "dist[2]": dist[2], status: "CYCLE!" },
      msg: `Pass 4 still lowers dist[2] to ${dist[2]}. Negative weight cycle (1 → 2 → 3 → 1) found!`,
    });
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
    f.push({ visited: [...vis], mst: [...mst], edge: [u, v], totalW, activeLine: 3, vars: { added: `${u}-${v} (${w})`, mstWeight: totalW }, msg: `Add cheapest bridge (${u}, ${v}) with weight ${w}. Total becomes ${totalW}.` });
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
        <svg viewBox="0 0 370 174" className="w-full max-w-[370px] mx-auto">
          <defs>
            <marker id="ga-arrow" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--border-strong)" />
            </marker>
            <marker id="ga-arrow-red" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--sem-negative)" />
            </marker>
          </defs>
          {edges.map(([u, v, w], idx) => {
            const a = GA_NODES[u],
              b = GA_NODES[v];
            const inMst = hasEdge(f.mst, u, v);
            const isCurEdge = f.edge && ((f.edge[0] === u && f.edge[1] === v) || (f.edge[0] === v && f.edge[1] === u));
            const isCycle = f.negCycle && (f.cycleEdges || []).some(([cu, cv]) => cu === u && cv === v);
            const isRej = f.rejectEdge && ((f.rejectEdge[0] === u && f.rejectEdge[1] === v) || (f.rejectEdge[0] === v && f.rejectEdge[1] === u));
            const stroke = isCycle || isRej ? "var(--sem-negative)" : isCurEdge ? "var(--sem-info)" : inMst ? "var(--sem-positive)" : "var(--border-strong)";
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;
            const rPad = 17;
            const x1 = f.directed ? a.x + ux * rPad : a.x;
            const y1 = f.directed ? a.y + uy * rPad : a.y;
            const x2 = f.directed ? b.x - ux * (rPad + 1) : b.x;
            const y2 = f.directed ? b.y - uy * (rPad + 1) : b.y;
            const showWeight = algo !== "bfs" && algo !== "dfs" && algo !== "cc";
            return (
              <g key={idx}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={stroke}
                  strokeWidth={inMst || isCurEdge || isRej || isCycle ? 3.2 : 2}
                  strokeDasharray={isRej ? "4 3" : "none"}
                  markerEnd={f.directed ? (isCycle ? "url(#ga-arrow-red)" : "url(#ga-arrow)") : undefined}
                />
                {showWeight && (
                  <g transform={`translate(${(a.x + b.x) / 2}, ${(a.y + b.y) / 2})`}>
                    <rect x={-10} y={-7.5} width={20} height={15} rx={4} fill="var(--bg-surface)" stroke="var(--border-soft)" strokeWidth="0.8" />
                    <text
                      x={0}
                      y={3.2}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="800"
                      fill={w < 0 ? "var(--sem-negative)" : "var(--sem-warn)"}
                    >
                      {w}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
          {GA_NODES.slice(0, algo === "bellman" ? 4 : 6).map((n) => {
            const isCur = f.curr === n.id;
            const isVis = f.visited?.includes(n.id) || f.done?.includes(n.id);
            const comp = f.compMap?.[n.id];
            const fill = isCur
              ? "var(--sem-info)"
              : comp === 1
              ? "var(--sem-positive)"
              : comp === 2
              ? "var(--accent-primary)"
              : isVis
              ? "var(--sem-positive)"
              : "var(--bg-surface)";
            return (
              <g key={n.id}>
                <circle cx={n.x} cy={n.y} r="16" fill={fill} stroke="var(--sem-positive)" strokeWidth="2.4" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill={isCur || isVis || comp ? "#ffffff" : "var(--text-main)"}>
                  {n.id}
                </text>
                {f.dist && (
                  <text x={n.x} y={n.y + 28} textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill="var(--sem-info)">
                    d={f.dist[n.id] === Infinity ? "∞" : f.dist[n.id]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {(f.order || f.frontier) && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono">
            {f.frontier && (algo === "bfs" || algo === "dfs") && (
              <div className="flex items-center gap-1.5">
                <span className="font-sans font-extrabold text-[var(--text-muted)]">{algo === "bfs" ? "Queue:" : "Stack:"}</span>
                <span className="font-bold text-[var(--sem-info)]">[{f.frontier.join(", ")}]</span>
              </div>
            )}
            {f.order && (
              <div className="flex items-center gap-1.5">
                <span className="font-sans font-extrabold text-[var(--text-muted)]">Visit Order:</span>
                <span className="font-bold text-[var(--sem-positive)]">{f.order.length ? f.order.join(" → ") : "—"}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </VizShell>
  );
}
