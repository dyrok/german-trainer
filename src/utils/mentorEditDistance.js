/**
 * Weighted edit distance (insert / delete / substitute) with the full DP table and one traceback.
 * Pure and deterministic. It mirrors the learner's DSA II project (Case #148, edit_distance.cpp):
 *   dp[i][0] = i * del, dp[0][j] = j * ins,
 *   dp[i][j] = min(dp[i-1][j-1] + (a[i-1] == b[j-1] ? 0 : sub), dp[i-1][j] + del, dp[i][j-1] + ins)
 * Walking back from (m, n) the tie order is: equal letters keep (M), then substitute (S),
 * then insert (I), else delete (D). The edit list is reversed so it reads left to right.
 */

export const EDIT_LIMITS = { maxLen: 40, maxCost: 100000, tableMaxLen: 14 };

function cleanCost(value, fallback, name) {
  if (value === undefined || value === null || value === "") return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > EDIT_LIMITS.maxCost) {
    throw new RangeError(`${name} must be a whole number from 0 to ${EDIT_LIMITS.maxCost}.`);
  }
  return n;
}

export function traceEditDistance(rawA, rawB, costs = {}) {
  const a = Array.from(String(rawA ?? ""));
  const b = Array.from(String(rawB ?? ""));
  if (a.length > EDIT_LIMITS.maxLen || b.length > EDIT_LIMITS.maxLen) {
    throw new RangeError(`Use strings of at most ${EDIT_LIMITS.maxLen} characters.`);
  }
  const ins = cleanCost(costs.insert, 1, "Insert cost");
  const del = cleanCost(costs.delete, 1, "Delete cost");
  const sub = cleanCost(costs.substitute, 1, "Substitute cost");
  const m = a.length;
  const n = b.length;

  const table = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) table[i][0] = i * del;
  for (let j = 1; j <= n; j++) table[0][j] = j * ins;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const diag = table[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : sub);
      table[i][j] = Math.min(diag, table[i - 1][j] + del, table[i][j - 1] + ins);
    }
  }

  const edits = [];
  const path = [[m, n]];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    let type = "D";
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) type = "M";
    else if (i > 0 && j > 0 && table[i][j] === table[i - 1][j - 1] + sub) type = "S";
    else if (j > 0 && table[i][j] === table[i][j - 1] + ins) type = "I";
    edits.push({
      type,
      from: type === "I" ? "" : a[i - 1],
      to: type === "D" ? "" : b[j - 1],
      cost: type === "I" ? ins : type === "D" ? del : type === "S" ? sub : 0,
    });
    if (type !== "I") i--;
    if (type !== "D") j--;
    path.push([i, j]);
  }
  edits.reverse();
  path.reverse();

  const counts = { M: 0, S: 0, I: 0, D: 0 };
  for (const edit of edits) counts[edit.type]++;
  return {
    a: a.join(""),
    b: b.join(""),
    costs: { insert: ins, delete: del, substitute: sub },
    total: table[m][n],
    table,
    path,
    edits,
    counts,
    script: edits.map((edit) => (edit.type === "M" ? `M ${edit.from}` : edit.type === "S" ? `S ${edit.from}>${edit.to}` : edit.type === "I" ? `I ${edit.to}` : `D ${edit.from}`)).join(", "),
  };
}

/** One plain sentence explaining where the total comes from. */
export function explainTotal(result) {
  const { counts, costs, total } = result;
  const parts = [];
  if (counts.S) parts.push(`${counts.S} substitute${counts.S > 1 ? "s" : ""} x ${costs.substitute}`);
  if (counts.D) parts.push(`${counts.D} delete${counts.D > 1 ? "s" : ""} x ${costs.delete}`);
  if (counts.I) parts.push(`${counts.I} insert${counts.I > 1 ? "s" : ""} x ${costs.insert}`);
  if (!parts.length) return `Total ${total}: the strings are already equal.`;
  return `Total ${total} = ${parts.join(" + ")}.`;
}
