import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { VizShell, useFramePlayer } from "./VizShell.jsx";

// ─── Shared BST Helpers ───
function cloneTree(n) {
  return n ? { key: n.key, left: cloneTree(n.left), right: cloneTree(n.right) } : null;
}
function bstInsertPure(root, key) {
  if (!root) return { key, left: null, right: null };
  const c = cloneTree(root);
  if (key < c.key) c.left = bstInsertPure(c.left, key);
  else if (key > c.key) c.right = bstInsertPure(c.right, key);
  return c;
}
function bstContains(root, key) {
  let cur = root;
  while (cur) {
    if (key === cur.key) return true;
    cur = key < cur.key ? cur.left : cur.right;
  }
  return false;
}
function layoutBinaryTree(root) {
  const nodes = [];
  const edges = [];
  const pos = new Map();
  let x = 0;
  (function walk(n, d, side) {
    if (!n) return;
    walk(n.left, d + 1, "L");
    const px = x++;
    pos.set(n, { x: px, y: d });
    nodes.push({ key: n.key, x: px, y: d, color: n.color, bf: n.bf, side });
    walk(n.right, d + 1, "R");
  })(root, 0, "root");
  (function link(n) {
    if (!n) return;
    const p = pos.get(n);
    if (n.left) {
      const lp = pos.get(n.left);
      edges.push([p.x, p.y, lp.x, lp.y]);
    }
    if (n.right) {
      const rp = pos.get(n.right);
      edges.push([p.x, p.y, rp.x, rp.y]);
    }
    link(n.left);
    link(n.right);
  })(root);
  return { nodes, edges, width: Math.max(x, 1), levels: Math.max(...nodes.map((n) => n.y), 0) + 1 };
}

function genTraversalFrames(root, order) {
  const frames = [];
  const stack = [];
  const output = [];
  const visited = [];
  frames.push({ active: null, stack: [], output: [], visited: [], activeLine: 0, msg: `Start ${order.toUpperCase()}-order DFS walk from root.` });

  (function dfs(n) {
    if (!n) return;
    stack.push(`dfs(${n.key})`);
    frames.push({ active: n.key, stack: [...stack], output: [...output], visited: [...visited], activeLine: 1, msg: `Push dfs(${n.key}) onto the Call Stack.` });
    if (order === "pre") {
      output.push(n.key);
      visited.push(n.key);
      frames.push({ active: n.key, stack: [...stack], output: [...output], visited: [...visited], activeLine: 2, msg: `Preorder: record ${n.key} before child subtrees.` });
    }
    if (n.left) dfs(n.left);
    if (order === "in") {
      output.push(n.key);
      visited.push(n.key);
      frames.push({ active: n.key, stack: [...stack], output: [...output], visited: [...visited], activeLine: 2, msg: `Inorder: record ${n.key} after left subtree finishes.` });
    }
    if (n.right) dfs(n.right);
    if (order === "post") {
      output.push(n.key);
      visited.push(n.key);
      frames.push({ active: n.key, stack: [...stack], output: [...output], visited: [...visited], activeLine: 2, msg: `Postorder: record ${n.key} after both subtrees finish.` });
    }
    stack.pop();
    frames.push({ active: null, stack: [...stack], output: [...output], visited: [...visited], activeLine: 3, msg: `Return from dfs(${n.key}) and pop frame.` });
  })(root);

  frames.push({ active: null, stack: [], output: [...output], visited: [...visited], activeLine: -1, msg: `Done. Visit order is [${output.join(" -> ")}].` });
  return frames;
}

const TRAV_PSEUDO = {
  in: ["void dfs(TreeNode* node) {", "  if (!node) return;", "  dfs(node->left); visit(node); dfs(node->right);", "} // pop call frame"],
  pre: ["void dfs(TreeNode* node) {", "  if (!node) return;", "  visit(node); dfs(node->left); dfs(node->right);", "} // pop call frame"],
  post: ["void dfs(TreeNode* node) {", "  if (!node) return;", "  dfs(node->left); dfs(node->right); visit(node);", "} // pop call frame"],
};

// ───────────────────── 1. TREE TRAVERSALS & 3-CASE BST ─────────────────────
export function TreeTraversalBSTViz({ initialMode = "traversals" }) {
  const [mode, setMode] = useState(initialMode === "delete" ? "bst" : initialMode);
  const [order, setOrder] = useState("in");
  const [valInput, setValInput] = useState("");
  const [bstMsg, setBstMsg] = useState("Insert keys or select a BST delete preset button above.");
  const [root, setRoot] = useState(() => {
    let r = null;
    [50, 30, 70, 20, 40, 60, 80].forEach((k) => (r = bstInsertPure(r, k)));
    return r;
  });

  const player = useFramePlayer(() => genTraversalFrames(root, order), [root, order, mode]);
  const f = player.frame;
  const { nodes, edges, width, levels } = layoutBinaryTree(root);
  const W = width * 46 + 24,
    H = levels * 54 + 24;
  const px = (x) => 24 + x * 46,
    py = (y) => 26 + y * 54;

  const deleteKey = (target) => {
    let note = "";
    function del(n, k) {
      if (!n) return null;
      if (k < n.key) return { ...n, left: del(n.left, k) };
      if (k > n.key) return { ...n, right: del(n.right, k) };
      if (!n.left && !n.right) {
        if (!note) note = `Case 1 (Leaf): remove ${k} directly.`;
        return null;
      }
      if (!n.left || !n.right) {
        if (!note) note = `Case 2 (One Child): promote single child to replace ${k}.`;
        return n.left || n.right;
      }
      let succ = n.right;
      while (succ.left) succ = succ.left;
      if (!note) note = `Case 3 (Two Children): copy successor ${succ.key} into ${k}, then remove ${succ.key}.`;
      return { ...n, key: succ.key, right: del(n.right, succ.key) };
    }
    const nextRoot = del(root, target);
    setRoot(nextRoot);
    setBstMsg(note || `Key ${target} is not in the BST.`);
  };

  const resetTree = () => {
    let r = null;
    [50, 30, 70, 20, 40, 60, 80].forEach((k) => (r = bstInsertPure(r, k)));
    setRoot(r);
    setBstMsg("Reset BST to balanced values [50, 30, 70, 20, 40, 60, 80].");
  };

  return (
    <VizShell
      title="Tree Walks & Binary Search Tree"
      subtitle="Watch how trees visit every room or insert sorted keys"
      tabs={[
        ["traversals", "Tree Walk (Order)"],
        ["bst", "Add & Remove (BST)"],
      ]}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode === "traversals" ? (
          <div className="flex flex-wrap gap-1.5">
            {[
              ["in", "In-order (Sorted)"],
              ["pre", "Pre-order (Top-Down)"],
              ["post", "Post-order (Kids First)"],
            ].map(([o, lbl]) => (
              <button
                key={o}
                type="button"
                onClick={() => setOrder(o)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  order === o ? "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent" : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="number"
              value={valInput}
              onChange={(e) => setValInput(e.target.value)}
              placeholder="Number..."
              aria-label="Number to insert or delete in BST"
              className="w-24 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-2.5 py-1.5 text-xs font-mono"
            />
            <button
              type="button"
              onClick={() => {
                const k = parseInt(valInput, 10);
                if (!isNaN(k)) {
                  if (bstContains(root, k)) {
                    setBstMsg(`Key ${k} is already in the BST (duplicates ignored).`);
                  } else {
                    setRoot((r) => bstInsertPure(r, k));
                    setBstMsg(`Insert ${k} using left-smaller, right-bigger comparisons.`);
                  }
                  setValInput("");
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] px-3 py-1.5 text-xs font-medium"
            >
              <Plus size={12} /> Insert
            </button>
            <button
              type="button"
              onClick={() => {
                const k = parseInt(valInput, 10);
                if (!isNaN(k)) {
                  deleteKey(k);
                  setValInput("");
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--sem-negative)] text-white px-3 py-1.5 text-xs font-medium"
            >
              <Trash2 size={12} /> Delete
            </button>
            <button type="button" onClick={() => deleteKey(20)} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-2.5 py-1.5 text-[11px] font-medium">
              Del Leaf (20)
            </button>
            <button type="button" onClick={() => deleteKey(50)} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-2.5 py-1.5 text-[11px] font-medium">
              Del Root (50)
            </button>
            <button type="button" onClick={resetTree} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-2.5 py-1.5 text-[11px] font-medium">
              Reset
            </button>
          </div>
        )
      }
      player={mode === "traversals" ? player : null}
      pseudocode={mode === "traversals" ? TRAV_PSEUDO[order] : null}
      activeLine={f.activeLine}
      narration={mode === "traversals" ? f.msg : bstMsg}
      facts={[["Inorder on BST", "Sorted"], ["Balanced h", "O(log n)"], ["Delete 2-child", "Inorder Successor"]]}
      howItClicks={
        <p>
          Inorder, Preorder, and Postorder follow the exact same tree walk. Only the moment you record the root value
          changes. Two-child BST delete uses the smallest right-subtree successor to keep sorted order.
        </p>
      }
    >
      <div className="grid gap-3 sm:grid-cols-12 items-center">
        <div className={`${mode === "traversals" ? "sm:col-span-8" : "sm:col-span-12"} overflow-x-auto`}>
          {root ? (
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-h-56 mx-auto">
              {edges.map(([x1, y1, x2, y2], k) => (
                <line key={k} x1={px(x1)} y1={py(y1)} x2={px(x2)} y2={py(y2)} stroke="var(--border-strong)" strokeWidth="2" />
              ))}
              {nodes.map((n) => {
                const isAct = mode === "traversals" && f.active === n.key;
                const isVis = mode === "traversals" && f.visited?.includes(n.key);
                return (
                  <g key={n.key}>
                    <circle
                      cx={px(n.x)}
                      cy={py(n.y)}
                      r="16"
                      fill={isAct ? "var(--sem-info)" : isVis ? "var(--sem-positive)" : "var(--bg-surface)"}
                      stroke={isAct ? "var(--sem-info)" : isVis ? "var(--sem-positive)" : "var(--sem-positive)"}
                      strokeWidth="2.5"
                    />
                    <text
                      x={px(n.x)}
                      y={py(n.y) + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                      fill={isAct || isVis ? "#ffffff" : "var(--text-main)"}
                    >
                      {n.key}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="text-center text-xs text-stone-400 py-8">Empty tree</div>
          )}
        </div>

        {mode === "traversals" && (
          <div className="sm:col-span-4 space-y-2">
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-2.5">
              <div className="text-[10px] font-mono uppercase text-[var(--text-muted)] mb-1.5">Waiting Visits (Call Stack)</div>
              <div className="flex flex-col-reverse gap-1 min-h-[80px]">
                {(f.stack || []).length === 0 ? (
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">(empty)</span>
                ) : (
                  (f.stack || []).map((s, idx) => (
                    <div key={idx} className="rounded-lg bg-[var(--sem-info-soft)] border border-[var(--sem-info-border)] px-2 py-1 text-[11px] font-mono font-bold text-[var(--sem-info)]">
                      {s}
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-2">
              <div className="text-[10px] font-mono uppercase text-[var(--sem-positive)]">Visited Order</div>
              <div className="text-xs font-mono font-bold text-[var(--text-main)] mt-0.5">
                {(f.output || []).length ? f.output.join(" -> ") : "—"}
              </div>
            </div>
          </div>
        )}
      </div>
    </VizShell>
  );
}

// ───────────────────── 2. BALANCED TREES: AVL ROTATIONS & RED-BLACK ─────────────────────
const AVL_PRESETS = {
  LL: {
    label: "LL (Right Rotate)",
    pseudo: ["avlInsert(root, 10); // BF(30) = +2 (LL)", "root = rotateRight(node30);", "// Balanced C++ subtree root = 20"],
    frames: [
      {
        tree: { key: 30, bf: "+2", left: { key: 20, bf: "+1", left: { key: 10, bf: "0" } } },
        bad: 30,
        activeLine: 0,
        msg: "Insert 10. Node 30 reaches Balance Factor +2 (straight left lean).",
      },
      {
        tree: { key: 20, bf: "0", left: { key: 10, bf: "0" }, right: { key: 30, bf: "0" } },
        activeLine: 1,
        msg: "Rotate node 30 right. Node 20 rises to root with Balance Factor 0.",
      },
    ],
  },
  RR: {
    label: "RR (Left Rotate)",
    pseudo: ["avlInsert(root, 30); // BF(10) = -2 (RR)", "root = rotateLeft(node10);", "// Balanced C++ subtree root = 20"],
    frames: [
      {
        tree: { key: 10, bf: "-2", right: { key: 20, bf: "-1", right: { key: 30, bf: "0" } } },
        bad: 10,
        activeLine: 0,
        msg: "Insert 30. Node 10 reaches Balance Factor -2 (straight right lean).",
      },
      {
        tree: { key: 20, bf: "0", left: { key: 10, bf: "0" }, right: { key: 30, bf: "0" } },
        activeLine: 1,
        msg: "Rotate node 10 left. Node 20 rises to root.",
      },
    ],
  },
  LR: {
    label: "LR (Double Rotate)",
    pseudo: ["avlInsert(root, 20); // BF(30)=+2, BF(10)=-1", "node30->left = rotateLeft(node10); // LL spine", "return rotateRight(node30); // balanced!"],
    frames: [
      {
        tree: { key: 30, bf: "+2", left: { key: 10, bf: "-1", right: { key: 20, bf: "0" } } },
        bad: 30,
        activeLine: 0,
        msg: "Insert 20. Node 30 has a bent Left-Right zigzag imbalance.",
      },
      {
        tree: { key: 30, bf: "+2", left: { key: 20, bf: "+1", left: { key: 10, bf: "0" } } },
        bad: 30,
        activeLine: 1,
        msg: "Step 1: Rotate child 10 left to straighten into a Left-Left line.",
      },
      {
        tree: { key: 20, bf: "0", left: { key: 10, bf: "0" }, right: { key: 30, bf: "0" } },
        activeLine: 2,
        msg: "Step 2: Rotate parent 30 right to lift 20 into balance.",
      },
    ],
  },
  RL: {
    label: "RL (Double Rotate)",
    pseudo: ["avlInsert(root, 20); // BF(10)=-2, BF(30)=+1", "node10->right = rotateRight(node30); // RR spine", "return rotateLeft(node10); // balanced!"],
    frames: [
      {
        tree: { key: 10, bf: "-2", right: { key: 30, bf: "+1", left: { key: 20, bf: "0" } } },
        bad: 10,
        activeLine: 0,
        msg: "Insert 20. Node 10 has a bent Right-Left zigzag imbalance.",
      },
      {
        tree: { key: 10, bf: "-2", right: { key: 20, bf: "-1", right: { key: 30, bf: "0" } } },
        bad: 10,
        activeLine: 1,
        msg: "Step 1: Rotate child 30 right to straighten into a Right-Right line.",
      },
      {
        tree: { key: 20, bf: "0", left: { key: 10, bf: "0" }, right: { key: 30, bf: "0" } },
        activeLine: 2,
        msg: "Step 2: Rotate parent 10 left to lift 20 into balance.",
      },
    ],
  },
};

const RBT_DEMO = {
  key: 20,
  color: "B",
  left: { key: 10, color: "R", left: { key: 5, color: "B" }, right: { key: 15, color: "B" } },
  right: { key: 30, color: "R", left: { key: 25, color: "B" }, right: { key: 40, color: "B" } },
};

export function BalancedTreeViz() {
  const [tab, setTab] = useState("avl");
  const [caseType, setCaseType] = useState("LR");
  const player = useFramePlayer(() => AVL_PRESETS[caseType].frames, [caseType]);
  const f = player.frame;
  const activeTree = tab === "avl" ? f.tree : RBT_DEMO;
  const { nodes, edges, width, levels } = layoutBinaryTree(activeTree);
  const W = width * 54 + 84,
    H = levels * 60 + 32;
  const px = (x) => 42 + x * 54,
    py = (y) => 28 + y * 60;

  return (
    <VizShell
      title="Balanced Trees: AVL & Red-Black"
      subtitle="Watch Balance Factor violations fix via rotations"
      tabs={[
        ["avl", "AVL Rotations"],
        ["rbt", "Red-Black Inspector"],
      ]}
      activeTab={tab}
      onTab={(t) => {
        player.pause();
        setTab(t);
      }}
      extraToolbar={
        tab === "avl" && (
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(AVL_PRESETS).map(([k, p]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCaseType(k)}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
                  caseType === k ? "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent" : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        )
      }
      player={tab === "avl" ? player : null}
      pseudocode={tab === "avl" ? AVL_PRESETS[caseType].pseudo : null}
      activeLine={f.activeLine}
      narration={tab === "avl" ? f.msg : "Valid Red-Black Tree: Root is Black, no Red-Red edges, and every path has Black-Height 2."}
      facts={[["AVL Search", "O(log n)"], ["RBT Height", "<= 2·log₂(n+1)"], ["RBT Rotations", "<= 2"]]}
      howItClicks={
        <p>
          AVL trees keep stricter height balance for slightly faster reads. Red-Black trees allow up to two rotations per
          edit so C++ std::map updates run fast.
        </p>
      }
    >
      <div className="space-y-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-h-56 mx-auto overflow-visible">
          {edges.map(([x1, y1, x2, y2], k) => (
            <line key={k} x1={px(x1)} y1={py(y1)} x2={px(x2)} y2={py(y2)} stroke="var(--border-strong)" strokeWidth="2.5" />
          ))}
          {nodes.map((n) => {
            const isBad = tab === "avl" && f.bad === n.key;
            const fill =
              tab === "rbt"
                ? n.color === "R"
                  ? "var(--sem-negative)"
                  : "#1F2937"
                : isBad
                ? "var(--sem-negative)"
                : "var(--sem-positive)";
            const cx = px(n.x);
            const cy = py(n.y);
            // Place BF pill on the outer side of the node so diagonal parent/child edges never cross it
            const bfOnLeft = n.side === "L";
            const bfCenterX = bfOnLeft ? cx - 40 : cx + 40;
            const bfCenterY = cy - 4;
            return (
              <g key={n.key}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="17"
                  fill={fill}
                  stroke={tab === "rbt" && n.color !== "R" ? "var(--border-strong)" : "var(--bg-surface)"}
                  strokeWidth="2"
                />
                <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill="#ffffff">
                  {n.key}
                </text>
                {tab === "avl" && n.bf != null && (
                  <g transform={`translate(${bfCenterX}, ${bfCenterY})`}>
                    <rect
                      x={-20}
                      y={-8.5}
                      width={40}
                      height={16}
                      rx={5}
                      fill="var(--bg-surface)"
                      stroke={isBad ? "var(--sem-negative)" : "var(--sem-info-border)"}
                      strokeWidth="1"
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="800"
                      fill={isBad ? "var(--sem-negative)" : "var(--sem-info)"}
                    >
                      BF:{n.bf}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
        {tab === "rbt" && (
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {[
              "1. Every node is Red or Black",
              "2. Root is always Black (20)",
              "3. No Red parent has a Red child",
              "4. Every path to NIL has equal Black count (2)",
            ].map((rule) => (
              <div key={rule} className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1.5 font-bold text-emerald-800 dark:text-emerald-200">
                ✓ {rule}
              </div>
            ))}
          </div>
        )}
      </div>
    </VizShell>
  );
}

// ───────────────────── 3. BINARY HEAP, HEAPIFY & HEAP SORT ─────────────────────
const HEAP_PSEUDO = {
  heapify: [
    "for (int i = n / 2 - 1; i >= 0; --i)",
    "  siftDown(a, n, i);",
    "// Bottom-up std::make_heap runs in O(n)!",
  ],
  heapsort: [
    "buildMaxHeap(a); // O(n)",
    "for (int end = n - 1; end > 0; --end) {",
    "  std::swap(a[0], a[end]); // lock max at end",
    "  siftDown(a, end, 0);",
  ],
};

function genHeapFrames(kind, mode) {
  const src = [35, 12, 48, 7, 25, 19, 4];
  const a = [...src];
  const n = a.length;
  const better = (x, y) => (kind === "min" ? x < y : x > y);
  const f = [];

  if (mode === "heapify") {
    f.push({ arr: [...a], activeLine: 0, msg: `Build a ${kind === "min" ? "Min-Heap" : "Max-Heap"} bottom-up from [${a.join(", ")}].` });
    for (let start = Math.floor(n / 2) - 1; start >= 0; start--) {
      let i = start;
      while (true) {
        const l = 2 * i + 1,
          r = 2 * i + 2;
        let pick = i;
        if (l < n && better(a[l], a[pick])) pick = l;
        if (r < n && better(a[r], a[pick])) pick = r;
        if (pick === i) break;
        f.push({ arr: [...a], swap: [i, pick], activeLine: 1, msg: `Sift down: swap index ${i} (${a[i]}) with child ${pick} (${a[pick]}).` });
        [a[i], a[pick]] = [a[pick], a[i]];
        i = pick;
      }
      f.push({ arr: [...a], locked: [start], activeLine: 1, msg: `Subtree at index ${start} now obeys the heap rule.` });
    }
    f.push({ arr: [...a], done: true, activeLine: 2, msg: `Heap built in O(n) time. Root holds ${a[0]}.` });
    return f;
  }

  // Heap Sort (uses Max-Heap for ascending sort)
  const h = [...src];
  const siftMax = (len, idx, record) => {
    let i = idx;
    while (true) {
      const l = 2 * i + 1,
        r = 2 * i + 2;
      let big = i;
      if (l < len && h[l] > h[big]) big = l;
      if (r < len && h[r] > h[big]) big = r;
      if (big === i) break;
      if (record) f.push({ arr: [...h], limit: len, swap: [i, big], activeLine: 3, msg: `Sift down max value: swap ${h[i]} and ${h[big]}.` });
      [h[i], h[big]] = [h[big], h[i]];
      i = big;
    }
  };
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftMax(n, i, false);
  f.push({ arr: [...h], limit: n, activeLine: 0, msg: `Build Max-Heap first. Root holds largest number ${h[0]}.` });
  for (let end = n - 1; end > 0; end--) {
    f.push({ arr: [...h], limit: end + 1, swap: [0, end], activeLine: 2, msg: `Swap top root ${h[0]} into sorted end slot ${end}.` });
    [h[0], h[end]] = [h[end], h[0]];
    siftMax(end, 0, true);
  }
  f.push({ arr: [...h], limit: 0, done: true, activeLine: -1, msg: `Heap Sort complete. Result is [${h.join(", ")}].` });
  return f;
}

export function HeapViz() {
  const [kind, setKind] = useState("min");
  const [mode, setMode] = useState("heapify");
  const player = useFramePlayer(() => genHeapFrames(kind, mode), [kind, mode]);
  const f = player.frame;
  const arr = f.arr || [];

  // Fixed complete-binary-tree coordinates for up to 7 nodes
  const coords = [
    [160, 24],
    [85, 72],
    [235, 72],
    [45, 122],
    [125, 122],
    [195, 122],
    [275, 122],
  ];

  return (
    <VizShell
      title="Heaps, Heapify & Heap Sort"
      subtitle="Synchronized Complete Binary Tree + Array view"
      tabs={[
        ["heapify", "Build Heapify O(n)"],
        ["heapsort", "Heap Sort O(n log n)"],
      ]}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode === "heapify" && (
          <div className="flex gap-1.5">
            {["min", "max"].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
                  kind === k ? "bg-[var(--cta-bg)] text-[var(--cta-text)] border-transparent" : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                }`}
              >
                {k === "min" ? "Min-Heap" : "Max-Heap"}
              </button>
            ))}
          </div>
        )
      }
      player={player}
      pseudocode={HEAP_PSEUDO[mode]}
      activeLine={f.activeLine}
      narration={f.msg}
      facts={[["Build Heapify", "O(n)"], ["Push/Pop PQ", "O(log n)"], ["Heap Sort", "O(n log n), O(1) space"]]}
      howItClicks={
        <p>
          Parent index i connects directly to left child 2i+1 and right child 2i+2 inside one array. Bottom-up Heapify
          runs in O(n) total work.
        </p>
      }
    >
      <div className="space-y-3">
        <svg viewBox="0 0 320 150" className="w-full max-w-[320px] mx-auto">
          {arr.map((_, idx) => {
            if (idx === 0) return null;
            const p = Math.floor((idx - 1) / 2);
            const sortedOut = f.limit != null && idx >= f.limit;
            return (
              <line
                key={"e" + idx}
                x1={coords[p][0]}
                y1={coords[p][1]}
                x2={coords[idx][0]}
                y2={coords[idx][1]}
                stroke={sortedOut ? "var(--border-soft)" : "var(--border-strong)"}
                strokeOpacity={sortedOut ? 0.35 : 1}
                strokeWidth="2"
                strokeDasharray={sortedOut ? "3 3" : "none"}
              />
            );
          })}
          {arr.map((val, idx) => {
            const [cx, cy] = coords[idx];
            const isSwap = f.swap?.includes(idx);
            const isLocked = f.locked?.includes(idx);
            const sortedOut = f.limit != null && idx >= f.limit;
            return (
              <g key={idx}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="16"
                  fill={isSwap ? "var(--sem-negative)" : isLocked || sortedOut || f.done ? "var(--sem-positive)" : "var(--sem-info)"}
                  stroke="var(--bg-surface)"
                  strokeWidth="2"
                />
                <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="800" fill="#ffffff">
                  {val}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Backing Array Strip */}
        <div className="flex justify-center gap-1.5 flex-wrap">
          {arr.map((val, idx) => {
            const isSwap = f.swap?.includes(idx);
            const isLocked = f.locked?.includes(idx);
            const sortedOut = f.limit != null && idx >= f.limit;
            return (
              <div
                key={idx}
                className={`w-10 h-10 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs font-extrabold ${
                  isSwap
                    ? "bg-[var(--sem-negative)] text-white border-[var(--sem-negative)]"
                    : isLocked || sortedOut || f.done
                    ? "bg-[var(--sem-positive)] text-white border-[var(--sem-positive)]"
                    : "bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-soft)]"
                }`}
              >
                <span>{val}</span>
                <span className="text-[8px] opacity-65">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </div>
    </VizShell>
  );
}
