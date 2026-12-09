import React, { useState } from "react";
import { X, BookOpen, ExternalLink, PlayCircle, FlaskConical, Code2, Copy, Check, Award } from "lucide-react";
import { DuoBtn } from "./Mascot.jsx";
import { CppBlock, RichText } from "./CppCode.jsx";
import { AppleSheetModal } from "./ApplePrimitives.jsx";

const UNIT_CPP_IDIOMS = {
  u0: `// Core C++ patterns used across DSA\nvector<int> a = {4, 7, 2};       // growable array\nvoid addOne(int& x) { ++x; }     // '&' edits original (no copy)\nfor (int v : a) cout << v;       // range-for loop\nListNode* nxt = cur->next;       // '->' follows pointer arrow`,
  u1: `// Match constraints to complexity in C++17\nfor (int i = 0; i < n; ++i) sum += a[i]; // O(n) <= 10^8 ops/sec\nstd::sort(a.begin(), a.end());          // O(n log n) std::sort`,
  u2: `// Overflow-safe Binary Search in C++17\nint lo = 0, hi = (int)a.size() - 1;\nwhile (lo <= hi) {\n  int mid = lo + (hi - lo) / 2;\n  if (a[mid] == target) return mid;\n  if (a[mid] < target) lo = mid + 1; else hi = mid - 1;\n}`,
  u3: `// Merge two sorted subarrays in C++17 STL\nstd::vector<int> tmp;\nstd::merge(a.begin()+l, a.begin()+m+1,\n           a.begin()+m+1, a.begin()+r+1, std::back_inserter(tmp));`,
  u4: `// C++17 STL Stack (LIFO), Queue (FIFO) & Deque (Double-Ended)\nstd::stack<int> st; st.push(x); int top = st.top(); st.pop();\nstd::queue<int> q;  q.push(x);  int fr  = q.front(); q.pop();\nstd::deque<int> dq; dq.push_front(x); dq.push_back(y); dq.pop_front();`,
  u5: `// Recursive Binary Tree In-order DFS (C++17)\nvoid inorder(TreeNode* root, vector<int>& out) {\n  if (!root) return;\n  inorder(root->left, out);\n  out.push_back(root->val);\n  inorder(root->right, out);\n}`,
  u6: `// Sliding Window + Prefix Sum C++17 Templates\nfor (int i = k; i < n; ++i)\n  win += a[i] - a[i - k], best = max(best, win);\n\nvector<long long> P(n + 1, 0);\nfor (int i = 0; i < n; ++i) P[i + 1] = P[i] + a[i]; // range [l..r] = P[r+1] - P[l]`,
  u7: `// Iterative ListNode* Reverse & Floyd Cycle (C++17)\nListNode *prev = nullptr, *cur = head;\nwhile (cur) { ListNode* nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }\n\nListNode *slow = head, *fast = head;\nwhile (fast && fast->next) { slow = slow->next; fast = fast->next->next; if (slow == fast) break; }`,
  u8: `// C++17 Min-Heap (priority_queue) vs Max-Heap\npriority_queue<int> maxH; // default max-heap\npriority_queue<int, vector<int>, greater<int>> minH; // min-heap in O(log n)`,
  u9: `// Unordered Hash Map, Hash Set + Weighted Adjacency List (C++17)\nunordered_map<int, int> seen;\nunordered_set<int> vis; // vis.insert(x); vis.count(x) -> O(1) avg\nvector<vector<pair<int,int>>> adj(V); // adj[u].push_back({v, w})`,
  u10: `// C++17 Dijkstra with Min-Heap & Structured Bindings\nusing P = pair<int, int>; // {dist, node}\npriority_queue<P, vector<P>, greater<P>> pq;\npq.push({0, src}); dist[src] = 0;\nwhile (!pq.empty()) {\n  auto [d, u] = pq.top(); pq.pop();\n  if (d > dist[u]) continue;\n  for (auto [v, w] : adj[u]) if (d + w < dist[v]) pq.push({dist[v] = d + w, v});\n}`,
  u11: `// C++17 Systems Data Structures: Trie, Union-Find, Bloom Filter, LRU\nstruct TrieNode { TrieNode* ch[26]{}; bool end = false; };\nint find(int x, vector<int>& p) { return p[x] == x ? x : p[x] = find(p[x], p); }\nstd::bitset<1024> bloom; // multi-hash probabilistic membership\nstd::list<pair<int,int>> lru; unordered_map<int, list<pair<int,int>>::iterator> mp;`,
};

export function UnitGuidebook({ unit, onClose, onLaunchViz }) {
  const [copiedIdiom, setCopiedIdiom] = useState(false);

  const gb = unit?.guidebook || {};
  const vizIds = [...new Set((unit?.lessons || []).map((l) => l.vizId).filter(Boolean))];
  const summaryText = gb.summary || gb.overview;
  const keyBullets = gb.mentalModels || gb.keyPoints || [];
  const blueprintCode = gb.blueprintCode || UNIT_CPP_IDIOMS[unit?.id];
  const blueprintLabel = gb.blueprintLabel || "C++17 STL reference blueprint";
  const certificates = gb.certificates || [];

  return (
    <AppleSheetModal
      isOpen={!!unit}
      onClose={onClose}
      maxWidth="max-w-2xl"
      ariaLabel={unit ? `Guidebook Unit ${unit.unitNum}` : "Guidebook"}
    >
      {unit && (
        <>
          <div className="bg-[var(--bg-subtle)] border-b border-[var(--border-soft)] px-6 py-4 flex items-start justify-between gap-4 shrink-0">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
                <BookOpen size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>Guidebook · {unit.co ? `${unit.co} · ` : ""}Unit {String(unit.unitNum).padStart(2, "0")}</span>
              </div>
              <h2 className="font-studio text-xl font-medium text-[var(--text-main)] leading-snug">
                {unit.title}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">{unit.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close guidebook"
              className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] shrink-0 transition-colors"
            >
              <X size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-6 text-sm">
            {summaryText && (
              <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-4 leading-relaxed text-[var(--text-main)] max-w-[65ch]">
                <RichText text={summaryText} />
              </div>
            )}

            {keyBullets.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono text-[var(--text-muted)]">
                  Key principles and mental models
                </h3>
                <ol className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl bg-[var(--bg-surface)]">
                  {keyBullets.map((m, i) => (
                    <li key={i} className="flex items-start gap-3 px-4 py-3 text-sm text-[var(--text-main)]">
                      <span className="studio-keycap w-7 h-6 text-[11px] font-medium shrink-0 mt-0.5">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="leading-relaxed"><RichText text={m} /></span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {blueprintCode && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-mono text-[var(--text-muted)] inline-flex items-center gap-2">
                    <Code2 size={16} strokeWidth={1.5} aria-hidden="true" /> {blueprintLabel}
                  </h3>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(blueprintCode);
                        setCopiedIdiom(true);
                        setTimeout(() => setCopiedIdiom(false), 1600);
                      } catch {}
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] h-8 px-3 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] transition-colors"
                  >
                    {copiedIdiom ? <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-[var(--sem-positive)]" /> : <Copy size={14} strokeWidth={1.5} aria-hidden="true" />}
                    {copiedIdiom ? "Copied" : "Copy snippet"}
                  </button>
                </div>
                <CppBlock code={blueprintCode} />
              </div>
            )}

            {gb.comparisonTable && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono text-[var(--text-muted)]">Reference matrix</h3>
                <div className="overflow-x-auto rounded-xl border border-[var(--border-soft)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[var(--bg-subtle)] text-[var(--text-main)]">
                        {gb.comparisonTable.headers.map((h) => (
                          <th key={h} className="px-4 py-3 font-medium border-b border-[var(--border-soft)]">
                            <RichText text={h} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-soft)]">
                      {gb.comparisonTable.rows.map((row, ri) => (
                        <tr key={ri} className="bg-[var(--bg-surface)]">
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`px-4 py-3 ${
                                ci === 0 ? "font-medium text-[var(--text-main)]" : "font-mono text-[var(--text-secondary)] tabular-nums"
                              }`}
                            >
                              <RichText text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {vizIds.length > 0 && onLaunchViz && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono text-[var(--text-muted)]">Interactive labs in this unit</h3>
                <div className="flex flex-wrap gap-2">
                  {vizIds.map((vid) => (
                    <button
                      key={vid}
                      type="button"
                      onClick={() => {
                        onClose();
                        onLaunchViz(vid);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] h-9 px-3 text-xs font-medium text-[var(--accent-primary-ink)] hover:opacity-90 transition-opacity"
                    >
                      <PlayCircle size={16} strokeWidth={1.5} aria-hidden="true" /> Open {vid} lab
                    </button>
                  ))}
                </div>
              </div>
            )}

            {gb.labProblems && gb.labProblems.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono text-[var(--text-muted)] inline-flex items-center gap-2">
                  <FlaskConical size={16} strokeWidth={1.5} aria-hidden="true" /> Syllabus lab exercises
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
                  {gb.labProblems.map((p, i) => (
                    <li key={i}><RichText text={p} /></li>
                  ))}
                </ul>
              </div>
            )}

            {certificates.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono text-[var(--text-muted)] inline-flex items-center gap-2">
                  <Award size={16} strokeWidth={1.5} aria-hidden="true" /> Certification tracks
                </h3>
                <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl bg-[var(--bg-surface)]">
                  {certificates.map((cert, i) => (
                    <div key={i} className="px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-[var(--text-main)]">{cert.title}</span>
                      <span className="font-mono text-[var(--text-muted)] tabular-nums">
                        {cert.provider} · {cert.hours} · {cert.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {gb.references && gb.references.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono text-[var(--text-muted)]">Textbooks and official references</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {gb.references.map((r, i) => (
                    <a
                      key={i}
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 h-10 text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] transition-colors"
                    >
                      <span className="truncate">{r.label}</span>
                      <ExternalLink size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[var(--text-muted)]" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[var(--border-soft)] px-6 py-3 flex justify-end shrink-0 bg-[var(--bg-subtle)]">
            <DuoBtn variant="primary" size="sm" onClick={onClose}>
              Done reading
            </DuoBtn>
          </div>
        </>
      )}
    </AppleSheetModal>
  );
}
