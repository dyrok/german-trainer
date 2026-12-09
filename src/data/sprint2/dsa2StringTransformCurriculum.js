/**
 * Sem 3 Sprint 2 — DSA II & Weighted Minimum-Cost String Transformation (Case Study #148)
 * Ground-Zero DP Intuition -> Hand-Tracing ("cat"->"cut" & "AB"<->"ABCD") -> edit_distance.cpp
 * Line-by-Line + 3 LIVE C++17 Codédex Coding/Debugging Exercises -> Apple M4 Benchmarks & 20-Mark Viva.
 * Source: /Users/ns/code/final-sem3-sprint2/dsa-ii-min-cost-string-transform/
 */

const mkStory = (title, character, body, visual) => ({
  kind: "story",
  badge: "Step 1 · Plain-English Intuition",
  title,
  character,
  body,
  visual,
});

const mkSteps = (title, character, steps, quickCheck) => ({
  kind: "steps",
  badge: "Step 2 · Mechanics & Math Decoded",
  title,
  character,
  steps,
  quickCheck,
});

const mkCode = (title, character, lines) => ({
  kind: "code",
  badge: "Step 3 · Real C++17 edit_distance.cpp Code",
  title,
  character,
  lines,
});

export const S2_DSA2_COURSE = {
  id: "s2_dsa2",
  title: "S2 · DSA II (String #148)",
  subtitle: "Ground-zero Weighted Edit DP, 3 live C++17 exercises (2D DP, 2-Row Swap, Replay Debug) & M4 benchmarks",
  badge: "S2DP",
  credits: "Sprint 2 Case #148 · Live C++17 Labs",
  langTag: "C++17 · DP · Benchmarks",
  units: [
    /* ───────────────── UNIT 1: WEIGHTED EDIT DISTANCE FROM GROUND ZERO ───────────────── */
    {
      id: "s2dp_u1",
      unitNum: 1,
      co: "Unit 1 · Ground Zero DP",
      title: "Unit 1 · Weighted Edit Distance From Ground Zero",
      subtitle: "Why flat cost-1 Levenshtein lies, hand-tracing 'cat' -> 'cut' & asymmetry ('AB' <-> 'ABCD')",
      guidebook: {
        overview:
          "Dynamic Programming (DP) isn't magic—it is just solving small prefixes on a grid so you never recompute the same question 2 billion times! Case Study #148 extends classic unit-cost Levenshtein (`ins=1, del=1, sub=1`) with domain weights `(insCost, delCost, subCost)` because mutating a SKU digit cleanly differs from inserting a space.",
        keyPoints: [
          "Why Weights Flip Solutions ('cat' -> 'cut'): Under `(1,1,1)`, SUBSTITUTE `'a'->'u'` wins (`cost=1`). Under `(1,1,5)` (expensive substitution!), `DELETE 'a' (1) + INSERT 'u' (1)` beats paying `5` -> flips to **cost `2`** (`MATCH c -> DELETE a -> INSERT u -> MATCH t`)!",
          "Asymmetric Costs ('AB' <-> 'ABCD' under `(ins=1, del=4, sub=10)`): Growing `'AB' -> 'ABCD'` pays `2 x INSERT = 2`, whereas shrinking `'ABCD' -> 'AB'` pays `2 x DELETE = 8`. Unit-cost falsely claimed both cost `2`!",
          "2D Table Coordinates (`dp[i][j]`): Minimum cost converting first `i` chars of A (`0..m`) into first `j` chars of B (`0..n`). Base row `dp[0][j] = j * insCost`; base col `dp[i][0] = i * delCost`.",
        ],
        blueprintLabel: "Core Recurrence & Tie-Breaking Priority",
        blueprintCode: `// Base Cases
dp[i][0] = i * delCost;  // Delete all i prefix chars of A
dp[0][j] = j * insCost;  // Insert all j prefix chars of B

// Recurrence for i = 1..m, j = 1..n
int diag = dp[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : subCost);
int del  = dp[i - 1][j]     + delCost;
int ins  = dp[i][j - 1]     + insCost;
dp[i][j] = min({diag, del, ins});`,
        comparisonTable: {
          headers: ["Pair & Weights", "Unit Cost (1,1,1)", "Weighted DP Result", "Key Lesson"],
          rows: [
            ["`cat` -> `cut` under `(1,1,5)`", "1 (SUBSTITUTE 'a'->'u')", "2 (DELETE 'a' + INSERT 'u')", "DP can skip high-penalty SUBSTITUTE cleanly"],
            ["`AB` -> `ABCD` under `(1,4,10)`", "2 edits", "2 (`2 * 1` INSERT)", "Directional growth costs 2"],
            ["`ABCD` -> `AB` under `(1,4,10)`", "2 edits", "8 (`2 * 4` DELETE)", "Directional shrink costs 4x more (asymmetric!)"],
            ["`cofee` -> `coffee` under `(4,1,2)`", "1 edit", "4 (`1` INSERT 'f')", "Weighted cost matches exact business penalty"],
          ],
        },
        labProblems: [
          "Hand-draw the `4 x 4` DP grid for `A='cat', B='cut'` under `(ins=1, del=1, sub=5)`.",
          "Explain why `'AB' -> 'ABCD'` != `'ABCD' -> 'AB'` when `insCost != delCost`.",
        ],
      },
      lessons: [
        {
          id: "s2dp-u1-l1",
          title: "Why Weights Matter: When 'cat' -> 'cut' Refuses to Substitute",
          subtitle: "Unit-cost Levenshtein vs Weighted `(ins, del, sub)` + directional asymmetry",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Not Every Edit Mistake Costs the Same Dollar",
            zeroPrereqTag: "Ground Zero",
            cards: [
              mkStory(
                "Corrupting a Digit (`1->7`) vs Adding a Hyphen (`apple-pro`)",
                "byte",
                [
                  "Standard **Unit-Cost Levenshtein Distance** charges `$1` equally for Insert, Delete, or Substitute. Under `(1,1,1)`, turning `'cat'` into `'cut'` always swaps `'a' -> 'u'` for `1`.",
                  "Now charge **`(ins=1, del=1, sub=5)`** because silent character swaps in noisy catalog tags carry high risk (`5`!). Suddenly DP inspects `dp[2][2]` (`'ca'->'cu'`) and sees **`DELETE 'a' (1) + INSERT 'u' (1) = 2 < 5`**, flipping the plan to `MATCH c -> DELETE a -> INSERT u -> MATCH t`!",
                  "And when inserting is cheap (`1`) while deleting is risky (`4`), `'AB' -> 'ABCD'` costs **`2`**, whereas `'ABCD' -> 'AB'` costs **`8`** (**Asymmetry**)!",
                ],
                {
                  type: "compare",
                  left: { label: "Unit Cost (1,1,1)", value: "Cost = 1", sub: "cat->cut uses SUB; AB<->ABCD both look like 2" },
                  right: { label: "Weighted (1,1,5) / (1,4,10)", value: "DEL+INS = 2", sub: "Avoids cost-5 SUB; exposes 2 vs 8 asymmetry!" },
                  caption: "Weights reflect real data risk—forcing DP to choose genuinely cheaper edit plans.",
                }
              ),
              mkSteps(
                "3 Edit Operations & Exact Arithmetic Check",
                "nova",
                [
                  "MATCH (`cost = 0` whenever weights >= 0): When `a[i-1] == b[j-1]`, keep both characters diagonally for `dp[i-1][j-1] + 0`.",
                  "SUBSTITUTE (`cost = subCost`): Replace `a[i-1]` with `b[j-1]` -> diagonal move `dp[i-1][j-1] + subCost`.",
                  "DELETE (`cost = delCost`): Drop `a[i-1]` from string A -> vertical move down from top cell `dp[i-1][j] + delCost`.",
                  "INSERT (`cost = insCost`): Insert `b[j-1]` into A -> horizontal move right from left cell `dp[i][j-1] + insCost`.",
                  "Hand Trace `'cat' -> 'cut'` `(1,1,5)`: `dp[1][1]=0 ('c')`, `dp[2][1]=1 ('ca'->'c')`, `dp[1][2]=1 ('c'->'cu')`, so `dp[2][2] = min(0+5, 1+1, 1+1) = 2`! Final `dp[3][3] = 2`!",
                ],
                {
                  prompt: "Under weights `(ins=1, del=4, sub=10)`, what do `'AB' -> 'ABCD'` and `'ABCD' -> 'AB'` cost respectively?",
                  options: ["`2` (grow) and `8` (shrink)", "Both cost `2`"],
                  answer: "`2` (grow) and `8` (shrink)",
                  explain: "Growing inserts 2 chars (`2 * 1 = 2`); shrinking deletes 2 chars (`2 * 4 = 8`).",
                }
              ),
              mkCode("Hand-Checked Examples Inside test_suite.cpp", "rex", [
                ["weightedEditDP('cat', 'cut', 1, 1, 1)", "// minCost=1 -> MATCH c, SUB a->u, MATCH t"],
                ["weightedEditDP('cat', 'cut', 1, 1, 5)", "// minCost=2 -> MATCH c, DEL a, INS u, MATCH t (flipped!)"],
                ["weightedEditDP('AB', 'ABCD', 1, 4, 10)", "// minCost=2 (2 * insCost=1)"],
                ["weightedEditDP('ABCD', 'AB', 1, 4, 10)", "// minCost=8 (2 * delCost=4) — tests asymmetry!"],
              ]),
            ],
          },
          keyIdea: {
            summary: "Assigning explicit weights `(ins, del, sub)` reveals directional asymmetry (`2 vs 8`) and lets DP detour around heavy penalties (`DEL+INS` beats expensive `SUB`).",
            invariant: "Optimal action at `(i,j)` is always `min(diag, del, ins)`.",
            time: "5 min read",
            space: "Weighted DP Intro",
          },
          challenges: [
            {
              type: "predict",
              prompt: "Using weights `(ins=1, del=1, sub=5)`, why does `dp[2][2]` (`'ca' -> 'cu'`) equal `2` instead of `5`?",
              options: [
                "`del (dp[1][2]+1 = 2)` and `ins (dp[2][1]+1 = 2)` both beat `diag (dp[1][1]+5 = 5)`, picking cost `2`",
                "`MATCH` costs 2",
                "Because `DP` skips characters after index 1",
                "Because `a` and `u` are identical",
              ],
              answer: "`del (dp[1][2]+1 = 2)` and `ins (dp[2][1]+1 = 2)` both beat `diag (dp[1][1]+5 = 5)`, picking cost `2`",
              explain: "Whenever `ins + del < sub`, DP routes via `DELETE + INSERT` cleanly rather than paying `sub`!",
            },
            {
              type: "truefalse",
              prompt: "When `insCost = 1, delCost = 4, subCost = 10`, the minimum transformation cost from `A` to `B` is ALWAYS identical to `B` to `A`.",
              answer: false,
              explain: "Asymmetry means `A->B` vs `B->A` swaps Insertions with Deletions (`2` vs `8` for `AB` <-> `ABCD`).",
            },
            {
              type: "fillblank",
              prompt: "Complete the diagonal step cost expression when comparing characters `a[i - 1]` and `b[j - 1]`:",
              codeBefore: "int diagStep = (a[i - 1] == b[j - 1]) ? 0 : ",
              codeAfter: ";",
              options: ["subCost", "delCost", "insCost", "1"],
              answer: "subCost",
              explain: "Matching chars cost `0`; differing chars on the diagonal pay `subCost`.",
            },
            {
              type: "mcq",
              prompt: "Suppose `ins = 2, del = 5, sub = 4` (`'cat' -> 'cut'`). Would `'cat' -> 'cut'` still prefer `DELETE + INSERT` over `SUBSTITUTE`?",
              options: [
                "No! `DELETE(5) + INSERT(2) = 7 > SUB(4)`, so DP chooses `SUBSTITUTE 'a'->'u'` at total cost `4`",
                "Yes, DP always bans `SUBSTITUTE`",
              ],
              answer: "No! `DELETE(5) + INSERT(2) = 7 > SUB(4)`, so DP chooses `SUBSTITUTE 'a'->'u'` at total cost `4`",
              explain: "DP compares exact numeric costs (`4` vs `7`)—never hardcoded assumptions!",
            },
          ],
        },
        {
          id: "s2dp-u1-l2",
          title: "2D DP Table Coordinates & Base Cases Decoded",
          subtitle: "Why the grid has (m+1) x (n+1) cells, filling dp[0][j] & dp[i][0], and avoiding 2.1B recursive calls",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "A Tiny Receipt Notebook That Eliminates 2.1 Billion Repeated Calls",
            zeroPrereqTag: "DP Foundations",
            cards: [
              mkStory(
                "Why Naive Recursion Explodes to 2.11 Billion Calls at 13x13",
                "byte",
                [
                  "Naive recursion branches 3 ways (`Sub, Del, Ins`) at every mismatch—recomputing the exact same substring pair millions of times (`2,114,900,428` calls at `13x13`, taking `2.89 seconds`!).",
                  "DP builds a simple `(m + 1) x (n + 1)` grid `dp[i][j]` meaning: **cost to transform the FIRST `i` characters of `A` into the FIRST `j` characters of `B`**.",
                  "Notice why row `0` (`i = 0`, empty source `\"\"`) costs `j * insCost`, and column `0` (`j = 0`, empty target `\"\"`) costs `i * delCost`!",
                ],
                {
                  type: "compare",
                  left: { label: "Naive Recursion (13x13)", value: "2.89 Seconds", sub: "2,114,900,428 redundant recursive calls!" },
                  right: { label: "Bottom-Up DP (13x13)", value: "0.499 Microsec", sub: "Fills 196 cells once -> 5,780,000x faster!" },
                  caption: "Caching overlapping subproblems inside `dp[i][j]` reduces exponential Θ(3^(m+n)) to crisp Θ(m·n).",
                }
              ),
              mkSteps(
                "The 3 Directions Inside Every `dp[i][j]` Cell",
                "nova",
                [
                  "Table Dimension: `(m + 1)` rows x `(n + 1)` cols (row `0` and col `0` hold empty-string prefixes).",
                  "Diagonal Neighbor (`dp[i - 1][j - 1]`): Handles `a[i - 1]` vs `b[j - 1]` (`MATCH +0` if equal, `SUBSTITUTE +subCost` otherwise).",
                  "Top Neighbor (`dp[i - 1][j]`): Drops extra char `a[i - 1]` from source A (`+ delCost`).",
                  "Left Neighbor (`dp[i][j - 1]`): Inserts missing char `b[j - 1]` into A (`+ insCost`).",
                  "Final Answer: Always sits cleanly at bottom-right corner `dp[m][n]`!",
                ],
                {
                  prompt: "Transforming `A = 'ABC'` (`m=3`) into `B = ''` (`n=0`, empty target) with `delCost = 5`. What does `dp[3][0]` hold?",
                  options: ["3 * 5 = 15 (delete all 3 characters)", "0"],
                  answer: "3 * 5 = 15 (delete all 3 characters)",
                  explain: "Column 0 always transforms `A[0..i-1]` into empty `\"\"` using `i` deletions (`i * delCost`).",
                }
              ),
              mkCode("Base Cases + Nested Loop in weightedEditDP()", "rex", [
                ["vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));", "Extra row 0 & col 0 hold empty prefixes"],
                ["for (int i = 1; i <= m; i++) dp[i][0] = i * delCost;", "First column deletes i chars from A"],
                ["for (int j = 1; j <= n; j++) dp[0][j] = j * insCost;", "First row inserts j chars into empty A"],
                ["dp[i][j] = min({diag, del, ins}); // left-to-right top-to-bottom", "Answer at dp[m][n]"],
              ]),
            ],
          },
          keyIdea: {
            summary: "A `(m+1) x (n+1)` bottom-up DP grid computes every prefix subproblem once in `Θ(m·n)` time, running `5.78M x` faster than naive recursion at `13x13`.",
            invariant: "dp[i][0] = i*delCost; dp[0][j] = j*insCost; min({diag, del, ins}).",
            time: "5 min read",
            space: "2D DP Grid",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the base-case bug below that mixes up Row 0 (`insCost`) and Column 0 (`delCost`) when costs are asymmetric:",
              lines: [
                "vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));",
                "for (int i = 1; i <= m; i++) dp[i][0] = i * delCost;",
                "for (int j = 1; j <= n; j++) dp[0][j] = j * delCost; // WRONG COST!",
                "for (int i = 1; i <= m; i++) for (int j = 1; j <= n; j++) ...",
              ],
              bugLine: 2,
              explain: "Converting empty source `\"\"` (`i = 0`) into `j` chars of target `B` requires **inserting** `j` times (`j * insCost`)!",
            },
            {
              type: "mcq",
              prompt: "Inside `weightedEditDP`, which neighbor cell corresponds to **deleting** character `a[i - 1]`?",
              options: [
                "Top cell `dp[i - 1][j] + delCost` (A shrinks by 1 char, B stays at `j`)",
                "Left cell `dp[i][j - 1] + delCost`",
                "Diagonal cell `dp[i - 1][j - 1] + delCost`",
                "Next cell `dp[i + 1][j]`",
              ],
              answer: "Top cell `dp[i - 1][j] + delCost` (A shrinks by 1 char, B stays at `j`)",
              explain: "`i - 1` consumes `a[i - 1]` via deletion while target length `j` remains unchanged.",
            },
            {
              type: "truefalse",
              prompt: "At `13 x 13` strings, naive recursion makes over 2.11 billion recursive calls because it recalculates identical subproblems `(i, j)` repeatedly along overlapping paths.",
              answer: true,
              explain: "Measured on Apple M4: `2,114,900,428` calls (`2.89 s`) vs `0.499 µs` for 2D DP!",
            },
            {
              type: "codeblocks",
              prompt: "Order the 4 sequential stages inside `weightedEditDP(a, b, ins, del, sub)`:",
              tokens: [
                "3. Fill dp[i][j] using min(diag, del, ins)",
                "1. Call validateCosts(ins, del, sub, m, n)",
                "4. Backtrack from dp[m][n] to (0,0) & reverse steps",
                "2. Initialize dp[i][0] = i*del and dp[0][j] = j*ins",
              ],
              answerTokens: [
                "1. Call validateCosts(ins, del, sub, m, n)",
                "2. Initialize dp[i][0] = i*del and dp[0][j] = j*ins",
                "3. Fill dp[i][j] using min(diag, del, ins)",
                "4. Backtrack from dp[m][n] to (0,0) & reverse steps",
              ],
              explain: "Matches `src/edit_distance.cpp` lines 99–208 verbatim.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 2: DECODING & CODING edit_distance.cpp (2D DP + SAFETY) ───────────────── */
    {
      id: "s2dp_u2",
      unitNum: 2,
      co: "Unit 2 · 2D DP & C++17 Lab",
      title: "Unit 2 · Decoding & Coding edit_distance.cpp",
      subtitle: "validateCosts safety bounds, int vs double, reverse backtracking priority + LIVE C++17 Coding Exercise",
      guidebook: {
        overview:
          "`src/edit_distance.hpp` and `src/edit_distance.cpp` enforce clean modular boundaries (`0` `<iostream>` inside core logic), exact integer bounds (`validateCosts`), and deterministic reverse backtracking so tie cases always yield predictable forward scripts.",
        keyPoints: [
          "`validateCosts` Safety (`edit_distance.cpp` L32–49): Rejects negative costs (`throw invalid_argument`, because negative edges break DAG/DP non-negativity assumptions!), caps individual costs `<= MAX_SAFE_COST (100000)`, and guards `(long long)(lenA + lenB) * maxWeight <= 2,000,000,000LL` before allocating `dp`.",
          "Why `int` Beats `double`: Binary floating-point drift (`0.1 + 0.2 != 0.3`) would cause equality comparisons `dp[i][j] == dp[i-1][j] + delCost` in backtracking to FAIL silently!",
          "Deterministic Backtracking Tie-Break: Pushing steps backwards from `(m, n)` to `(0, 0)` checks **`MATCH/SUBSTITUTE -> INSERT -> DELETE`** first; calling `reverse(steps.begin(), steps.end())` turns that into forward order **`MATCH/SUBSTITUTE -> DELETE -> INSERT`**!",
        ],
        blueprintLabel: "Exact Reverse Backtracking & Validation Logic",
        blueprintCode: `// Reverse Backtracking from (m, n) to (0, 0):
if (i > 0 && j > 0 && dp[i][j] == dp[i-1][j-1] + (a[i-1]==b[j-1] ? 0 : sub)) { ... }
else if (j > 0 && dp[i][j] == dp[i][j-1] + insCost) { ... } // INSERT checked before DELETE!
else { ... }                                                  // DELETE falls through
reverse(steps.begin(), steps.end());
// -> Forward tie-breaking becomes: MATCH / SUBSTITUTE -> DELETE -> INSERT`,
        comparisonTable: {
          headers: ["Design Decision in edit_distance.cpp", "Why We Chose It", "What Breaks Without It"],
          rows: [
            ["Reject weights `< 0`", "Assures matching same chars (`0`) stays optimal", "Negative cycle/path assumptions corrupt cost minimization"],
            ["Cap `MAX_SAFE_COST = 100000` + `2e9 LL` check", "Prevents silent 32-bit `int` wrap-around", "Overflow flips huge valid costs negative cleanly undetected!"],
            ["Exact integers (`int`) instead of `double`", "Exact `==` equality inside backtracking", "Floating drift (`0.1+0.2!=0.3`) makes backtracking skip optimal parent!"],
            ["Zero `<iostream>` in `edit_distance.*`", "High Cohesion + testable in GUI/server/CLI", "Coupling `cout` breaks unit testing & web sandbox judge"],
          ],
        },
        labProblems: [
          "Complete live C++17 Codédex Exercise `s2-dsa2-u2-code` implementing `weightedEditCost`.",
          "Explain why `validateCosts` computes `(long long)(lenA + lenB) * maxWeight` in 64-bit `long long` instead of 32-bit `int`.",
        ],
      },
      lessons: [
        {
          id: "s2dp-u2-l1",
          title: "validateCosts & Why Backtracking Uses Exact ints Over doubles",
          subtitle: "Line-by-line decoding of negative weight guards, 64-bit overflow check & zero-iostream decoupling",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Checking Bridge Weight Limits BEFORE Driving Trucks Onto DP Memory",
            zeroPrereqTag: "Code & Invariants",
            cards: [
              mkStory(
                "Why Floating-Point Numbers Silently Break DP Backtracking",
                "byte",
                [
                  "Every beginner asks: 'Why use `int` costs instead of `double` (`0.1, 0.2`)?' Because in IEEE-754 binary math, **`0.1 + 0.2` does NOT strictly equal `0.3`**!",
                  "Wait—look at line 149 of `edit_distance.cpp`: `if (dp[i][j] == dp[i - 1][j - 1] + stepCost)`. If a tiny `1e-16` float rounding error slips in, ALL equality checks miss and backtracking picks garbage moves!",
                  "Using exact `int` bounded safely by `validateCosts` (`0 <= w <= 100000`, worst-case `(lenA + lenB) * maxWeight <= 2,000,000,000LL` in **64-bit `long long`** BEFORE allocating) guarantees zero drift and zero overflow!",
                ],
                {
                  type: "compare",
                  left: { label: "Unvalidated double", value: "0.1+0.2 != 0.3", sub: "Equality == breaks backtracking & negatives break base cases" },
                  right: { label: "validateCosts + int", value: "100% Exact", sub: "Rejects <0 & >100k; 64-bit product <= 2B guard" },
                  caption: "Validate bounds upfront BEFORE allocating `(m+1) x (n+1)` vectors.",
                }
              ),
              mkSteps(
                "What `validateCosts` and `weightedEditDP` Enforce",
                "nova",
                [
                  "1. Negative Check: `if (ins < 0 || del < 0 || sub < 0) throw invalid_argument(...)` — negative weights make erasing & re-inserting arbitrarily distort shortest cost.",
                  "2. Max Weight Cap: `MAX_SAFE_COST = 100000` stops absurd weights from wrapping `int` during single-cell additions.",
                  "3. 64-Bit Product Pre-Check: Casts `(long long)(lenA + lenB) * (long long)maxWeight > 2000000000LL` BEFORE multiplying (if done in 32-bit `int`, overflow happens silently BEFORE the comparison!).",
                  "4. Zero `<iostream>` Inside `edit_distance.hpp/cpp`: Pure computation only, so `cli_demo.cpp`, `test_suite.cpp`, `benchmark.cpp`, and API judges share exact library calls cleanly.",
                ],
                {
                  prompt: "Why does line 45 of `edit_distance.cpp` cast `(long long)(lenA + lenB) * (long long)maxWeight` BEFORE comparing against `2000000000LL`?",
                  options: [
                    "Multiplying two `int`s directly overflows 32 bits BEFORE `>` ever executes (`undefined behavior` in C++)",
                    "Because `long long` uses half as much RAM",
                  ],
                  answer: "Multiplying two `int`s directly overflows 32 bits BEFORE `>` ever executes (`undefined behavior` in C++)",
                  explain: "Cast BEFORE multiplying (`long long`), never after!",
                }
              ),
              mkCode("validateCosts in src/edit_distance.cpp (Lines 32–49)", "rex", [
                ["if (insCost < 0 || delCost < 0 || subCost < 0) throw invalid_argument(...);", "Blocks negative edit weights"],
                ["if (max({insCost, delCost, subCost}) > MAX_SAFE_COST) throw invalid_argument(...);", "MAX_SAFE_COST = 100000"],
                ["long long worst = (long long)(lenA + lenB) * (long long)maxWeight;", "Cast BEFORE multiply prevents 32-bit UB!"],
                ["if (worst > 2000000000LL) throw invalid_argument(...);", "Safe headroom under INT_MAX (2,147,483,647)"],
              ]),
            ],
          },
          keyIdea: {
            summary: "`edit_distance.cpp` prevents float-drift bugs by sticking to exact `int` weights guarded upfront by `validateCosts` (non-negative, `<= 100,000`, 64-bit worst-case check `<= 2e9`).",
            invariant: "Cast to 64-bit long long BEFORE multiplying costs x length.",
            time: "5 min read",
            space: "C++ Safety",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the C++17 overflow bug in this buggy version of `validateCosts`:",
              lines: [
                "int maxWeight = max({insCost, delCost, subCost});",
                "long long worstCase = (lenA + lenB) * maxWeight; // both sides still 32-bit int!",
                "if (worstCase > 2000000000LL) throw invalid_argument(\"overflow\");",
              ],
              bugLine: 1,
              explain: "In C++, `int * int` multiplies as 32-bit `int` (overflowing silently!) BEFORE assigning to `long long`. Cast `(long long)` FIRST!",
            },
            {
              type: "truefalse",
              prompt: "Choosing exact `int` weights over `double` eliminates IEEE-754 precision equality misses (`dp[i][j] == dp[i-1][j] + delCost`) during backtracking.",
              answer: true,
              explain: "Integer comparisons are bit-exact on every CPU architecture.",
            },
            {
              type: "mcq",
              prompt: "Why does `edit_distance.cpp` forbid `#include <iostream>` or `cout` inside all core algorithm functions?",
              options: [
                "Keeps core algorithmic logic decoupled (clean library API) so CLI, automated test suites, benchmarks & web judges reuse it with zero stdout pollution",
                "Because C++17 removed `std::cout`",
                "So vector allocations become recursive",
                "Because benchmarks cannot measure fast loops with strings",
              ],
              answer: "Keeps core algorithmic logic decoupled (clean library API) so CLI, automated test suites, benchmarks & web judges reuse it with zero stdout pollution",
              explain: "Clean separation makes benchmarking & automated judging deterministic and testable.",
            },
            {
              type: "predict",
              prompt: "Calling `weightedEditDP('ab', 'cd', -2, 1, 1)` triggers what exact response from `edit_distance.cpp`?",
              options: [
                "Throws `std::invalid_argument` inside `validateCosts` immediately without allocating DP vectors",
                "Returns cost `-4` safely",
              ],
              answer: "Throws `std::invalid_argument` inside `validateCosts` immediately without allocating DP vectors",
              explain: "Tested directly in `test_suite.cpp` Adversarial/Invalid section!",
            },
          ],
        },
        {
          id: "s2dp-u2-l2",
          title: "Reverse Backtracking & Tie-Breaking (`MATCH/SUB -> DELETE -> INSERT`)",
          subtitle: "Why checking INSERT BEFORE DELETE while walking backwards outputs DELETE BEFORE INSERT forwards!",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Walking Backwards Reverses Priority Order!",
            zeroPrereqTag: "Backtracking Trick",
            cards: [
              mkStory(
                "One Subtle Viva Trick Question Everyone Misses If They Don't Trace It",
                "byte",
                [
                  "Suppose `'A' -> 'B'` with `ins=1, del=1, sub=2` ties at cost `2`: both `SUBSTITUTE ('A'->'B', cost 2)` AND `DELETE 'A' + INSERT 'B' (1+1 = 2)` win equally! Which sequence should our forward edit script print?",
                  "Our spec promises deterministic forward priority: **`MATCH / SUBSTITUTE -> DELETE -> INSERT`**.",
                  "Now watch `edit_distance.cpp` lines 165–193! It pushes steps **backwards from `(m,n)` to `(0,0)`**, checks Diagonal (`SUB`) first, checks **`INSERT` BEFORE `DELETE`** when reversing, and calls `reverse(steps)` at the end—wait why?! Because reversing `{INSERT, DELETE}` flips it to forward `{DELETE, INSERT}`!!",
                ],
                {
                  type: "compare",
                  left: { label: "Push Backwards ((m,n)->(0,0))", value: "Check INS -> DEL", sub: "Vector records [INSERT('B'), DELETE('A')] backwards" },
                  right: { label: "After reverse(steps)", value: "DEL -> INS Forward", sub: "Final forward steps read: DELETE 'A', then INSERT 'B'!" },
                  caption: "Verified directly by Test 'tieRes' on ('A', 'B', 1, 1, 2) in test_suite.cpp!",
                }
              ),
              mkSteps(
                "Step-by-Step Reverse Trace (`'cat' -> 'cut'` under `(1,1,5)`)",
                "nova",
                [
                  "Start `i=3 ('t'), j=3 ('t')`: Equal! Pushes `MATCH 't'`, steps to `(2, 2)`.",
                  "At `(2, 2)`: Diagonal `dp[1][1] + 5 = 5 != 2`. Left `dp[2][1] + 1 = 2` matches! Checks **`INSERT` first**, pushes `INSERT 'u'`, steps left to `(2, 1)`.",
                  "At `(2, 1)`: Top `dp[1][1] + 1 = 2`? Wait: `dp[2][1]` was `1`, from `dp[1][1]=0 + delCost=1`! Pushes `DELETE 'a'`, steps up to `(1, 1)`.",
                  "At `(1, 1)`: Equal `'c'`! Pushes `MATCH 'c'`, steps to `(0, 0)`.",
                  "`reverse(steps.begin(), steps.end())` flips `[MATCH 't', INSERT 'u', DELETE 'a', MATCH 'c']` -> **`[MATCH 'c', DELETE 'a', INSERT 'u', MATCH 't']`** — human-readable forward order!",
                ],
                {
                  prompt: "If you check `DELETE` before `INSERT` while pushing backwards from `(m, n)` AND still call `reverse(steps)` at the end, what happens on `'cat' -> 'cut' (1,1,5)`?",
                  options: [
                    "Forward steps become `INSERT 'u'` BEFORE `DELETE 'a'` (`[MATCH c, INSERT u, DELETE a, MATCH t]`)",
                    "Nothing changes at all",
                  ],
                  answer: "Forward steps become `INSERT 'u'` BEFORE `DELETE 'a'` (`[MATCH c, INSERT u, DELETE a, MATCH t]`)",
                  explain: "Both cost `2` and produce `'cut'`, yet checking INSERT first in reverse preserves our clean DELETE-then-INSERT forward contract!",
                }
              ),
              mkCode("Backtracking Priority in src/edit_distance.cpp (L141–193)", "rex", [
                ["if (i > 0 && j > 0 && dp[i][j] == dp[i-1][j-1] + stepCost) { push MATCH/SUB; i--; j--; continue; }", "// 1st in reverse"],
                ["if (j > 0 && dp[i][j] == dp[i][j-1] + insCost) { push INSERT; j--; }", "// 2nd in reverse -> becomes LAST forwards!"],
                ["else { push DELETE; i--; }", "// 3rd in reverse -> becomes BEFORE INSERT forwards!"],
                ["reverse(steps.begin(), steps.end());", "// Flips pushed suffix-to-prefix into clean A -> B forward steps"],
              ]),
            ],
          },
          keyIdea: {
            summary: "Checking `MATCH/SUB -> INSERT -> DELETE` while appending backwards from `(m,n)` and calling `reverse(steps)` delivers deterministic forward priority `MATCH/SUB -> DELETE -> INSERT`.",
            invariant: "Check INSERT before DELETE in reverse => forward steps show DELETE before INSERT.",
            time: "5 min read",
            space: "Backtracking Proof",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does `weightedEditDP()` check `INSERT` (`dp[i][j-1] + insCost`) BEFORE `DELETE` inside `while (i > 0 || j > 0)`?",
              options: [
                "Because pushing backwards onto `steps` followed by `reverse(steps)` turns backwards `[INSERT, DELETE]` into clean forward `[DELETE, INSERT]`!",
                "Because deleting costs less memory than inserting",
                "Because C++ `vector` iterates backwards naturally",
                "Because `DP` skips checking `i == 0`",
              ],
              answer: "Because pushing backwards onto `steps` followed by `reverse(steps)` turns backwards `[INSERT, DELETE]` into clean forward `[DELETE, INSERT]`!",
              explain: "Favorite DSA II Viva Question #4—memorize this exact reversal explanation!",
            },
            {
              type: "truefalse",
              prompt: "When transforming `'cat' -> 'cut'` under `(1,1,5)`, `weightedEditDP` outputs exact forward steps: `MATCH 'c' -> DELETE 'a' -> INSERT 'u' -> MATCH 't'`.",
              answer: true,
              explain: "Verified by unit test `Cost sensitivity flip: cat -> cut` in `test_suite.cpp`.",
            },
            {
              type: "fillblank",
              prompt: "Complete the final line that flips backwards-recorded `steps` into left-to-right forward edit sequence order:",
              codeBefore: "// Flip (m,n)->(0,0) steps into (0,0)->(m,n) order:\n",
              codeAfter: "(steps.begin(), steps.end());",
              options: ["reverse", "sort", "unique", "swap"],
              answer: "reverse",
              explain: "`std::reverse(steps.begin(), steps.end());` puts step `0` at string index `0`.",
            },
            {
              type: "predict",
              prompt: "For `weightedEditDP('A', 'B', 1, 1, 2)` (`sub=2` ties `del+ins=2`), which operation wins the forward tie-break because Diagonal is checked FIRST?",
              options: ["SUBSTITUTE 'A' -> 'B' (`cost = 2`)", "DELETE 'A' then INSERT 'B'"],
              answer: "SUBSTITUTE 'A' -> 'B' (`cost = 2`)",
              explain: "Diagonal is checked first during backtracking (cost 2 == dp[0][0] + 2), matching `'tieRes'` test in `test_suite.cpp`!",
            },
          ],
        },
        {
          id: "s2-dsa2-u2-code",
          title: "Code Lab: Implement 2D Weighted Edit Cost in C++17",
          subtitle: "Write the real weighted DP recurrence in live C++17 and pass 'cat'->'cut' (1,1,5) & asymmetry checks",
          xp: 35,
          vizId: null,
          keyIdea: {
            summary: "Implement the core 2D `(m+1) x (n+1)` bottom-up weighted DP loop matching `edit_distance.cpp`.",
            invariant: "Initialize col 0 (`i*delCost`) & row 0 (`j*insCost`), then take min({diag, del, ins}).",
            time: "6 min code",
            space: "Live C++17 Judge",
          },
          challenges: [],
        },
      ],
    },

    /* ───────────────── UNIT 3: SPACE OPTIMIZATION, REPLAY & LIVE C++ DEBUGGING ───────────────── */
    {
      id: "s2dp_u3",
      unitNum: 3,
      co: "Unit 3 · 2-Row DP & Debug",
      title: "Unit 3 · Space-Optimized DP, Replay Verifier & C++ Debug",
      subtitle: "The asymmetric (ins,del) swap bug, why DELETE keeps cursor put + 2 LIVE C++17 Coding & Debug Labs",
      guidebook: {
        overview:
          "At `4096 x 4096`, storing all `4,097` rows eats **`64.44 MB`**! `spaceOptimizedDP` compresses that down to two alternating rows (`32.01 KB` = **`2,061.5x`** less RAM AND `10.7%` faster in L1 cache). Meanwhile `replayAndCheck` guarantees every edit script produced by 2D DP actually transforms `A` into `B`.",
        keyPoints: [
          "Crucial Asymmetric Swap Bug (`edit_distance.cpp` L230): When shrinking memory to `O(min(m, n))` by guaranteeing `n <= m`, if `m < n`, calling `spaceOptimizedDP(b, a, ins, del, sub)` WRONGFULLY calculates `del` for `ins`! You MUST swap **BOTH `(b, a)` AND `(delCost, insCost)`**: turning `A -> B` with `(ins, del)` equals `B -> A` with `(del, ins)`!",
          "Zero-Allocation Swap: `prevRow.swap(currRow)` swaps internal vector pointers in `O(1)`—never copying `4,097` integers each outer step!",
          "`replayAndCheck` Cursor Invariant (`L282–317`): On `MATCH` or `SUBSTITUTE` or `INSERT`, `cursor++` advances past the emitted character; on **`DELETE`**, `working.erase(cursor, 1)` shifts remaining chars left into `cursor`, so `cursor` MUST stay in place!",
        ],
        blueprintLabel: "Asymmetric Swap & Replay Cursor Invariants",
        blueprintCode: `// 1. Asymmetric Two-Row Swap (Crucial!)
if (m < n) return spaceOptimizedDP(b, a, delCost, insCost, subCost); // BOTH strings AND weights!

// 2. O(1) Row Pointer Swap inside loop
prevRow.swap(currRow);

// 3. Replay Cursor Rules
if (step.op == "DELETE") { working.erase(cursor, 1); /* cursor STAYS put! */ }
if (step.op == "INSERT") { working.insert(cursor, 1, step.toChar); cursor++; }`,
        comparisonTable: {
          headers: ["Component", "Buggy Version", "Fixed Case #148 Invariant"],
          rows: [
            ["`spaceOptimizedDP` when `m < n`", "Swap `a, b` ONLY -> `'AB'->'ABCD'` returns `8` instead of `2`!", "Swap `(b, a)` AND `(delCost, insCost)` -> exact `2` & `136 B`!"],
            ["Row Advancement", "`prevRow = currRow;` copies `n+1` ints each row", "`prevRow.swap(currRow);` swaps 3 pointers in `O(1)`"],
            ["`replayAndCheck` on `DELETE`", "`working.erase(cursor, 1); cursor++;` skips every other char!", "`cursor` stays in place because `erase` shifts remaining suffix left"],
          ],
        },
        labProblems: [
          "Solve live C++17 Codédex Exercise `s2-dsa2-u3-code` (`spaceOptimizedCost` passing both `'AB'->'ABCD'` and `'ABCD'->'AB'`).",
          "Solve live C++17 Debug Lab `s2-dsa2-u3-debug` fixing two real injected bugs in `replayCheckCost`!",
        ],
      },
      lessons: [
        {
          id: "s2dp-u3-l1",
          title: "2-Row `spaceOptimizedDP` & Catching the Asymmetric Swap Bug",
          subtitle: "Cutting 64.44 MB -> 32.01 KB cleanly—and why swapping strings without swapping (ins,del) breaks 'AB'->'ABCD'",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "If Moving East Costs $1 and Moving West Costs $4, Walking Backwards Swaps Your Ticket Price!",
            zeroPrereqTag: "Space Optimization",
            cards: [
              mkStory(
                "How Our Asymmetric Test Suite Caught a Real Bug Before Benchmarking",
                "byte",
                [
                  "Filling `dp[i][j]` only EVER reads row `i-1` (`prevRow`) and row `i` (`currRow`)—discarding earlier rows slashes `4096 x 4096` RAM from **`64.44 MB`** down to **`32.01 KB`** (`2,061.5x` smaller)!",
                  "And on skewed pairs like **`'AB'` vs `'16..4000 chars'`**, we swap so the shorter string builds the column length (`136 bytes`!).",
                  "**Wait—here's the bug!** Calling `f('ABCD', 'AB', ins=1, del=4)` calculates **deletions** where `'AB' -> 'ABCD'` needed **insertions**, returning **`8`** instead of **`2`**! Turning `B -> A` costs the exact same iff you **swap BOTH `(b, a)` AND `(delCost, insCost)`**!",
                ],
                {
                  type: "compare",
                  left: { label: "Bug: Swap Strings Only", value: "'AB'->'ABCD' = 8!", sub: "Wrongly pays delCost=4 instead of insCost=1!" },
                  right: { label: "Fix: Swap Strings + Weights", value: "'AB'->'ABCD' = 2", sub: "Passes both 4000x16 & 16x4000 at 136 Bytes!" },
                  caption: "Swap BOTH (b, a) AND (delCost, insCost) so O(min(m, n)) handles asymmetric weights cleanly.",
                }
              ),
              mkSteps(
                "How `prevRow` & `currRow` Work Line by Line",
                "nova",
                [
                  "1. Enforcing `n <= m`: `if (m < n) return spaceOptimizedDP(b, a, delCost, insCost, subCost, ...);` — guarantees vector length `n + 1 = min(m, n) + 1`!",
                  "2. Two Contiguous Rows: Allocate ONLY `vector<int> prevRow(n + 1)` & `currRow(n + 1)` cleanly inside L1 CPU cache (`prevRow[j] = j * insCost`).",
                  "3. Per Row `i = 1..m`: Seed `currRow[0] = i * delCost`, compute `currRow[j] = min(prevRow[j-1] + diag, prevRow[j] + delCost, currRow[j-1] + insCost)`.",
                  "4. Zero-Copy Advance: `prevRow.swap(currRow);` swaps pointer internals in O(1); answer sits in `prevRow[n]`!",
                ],
                {
                  prompt: "Why does `spaceOptimizedDP` return `prevRow[n]` at the very end of the loop instead of `currRow[n]`?",
                  options: [
                    "Because `prevRow.swap(currRow)` executes at the end of EVERY row iteration `i`, placing row `m`'s completed values into `prevRow`!",
                    "Because `currRow` starts empty at length `0`",
                  ],
                  answer: "Because `prevRow.swap(currRow)` executes at the end of EVERY row iteration `i`, placing row `m`'s completed values into `prevRow`!",
                  explain: "Even when `m == 0` (0 loop iterations), `prevRow[n]` still holds `n * insCost` cleanly!",
                }
              ),
              mkCode("spaceOptimizedDP in src/edit_distance.cpp (Lines 220–267)", "rex", [
                ["if (m < n) return spaceOptimizedDP(b, a, delCost, insCost, subCost, mem, ops);", "// Swap strings AND ins/del!"],
                ["vector<int> prevRow(n + 1, 0), currRow(n + 1, 0);", "// Only 2 contiguous rows -> 32.01 KB at 4096x4096!"],
                ["currRow[j] = min({prevRow[j-1]+diag, prevRow[j]+delCost, currRow[j-1]+insCost});", "// Diagonal/Top from prevRow; Left from currRow"],
                ["prevRow.swap(currRow); // ... return prevRow[n];", "// O(1) swap avoids copying n+1 ints"],
              ]),
            ],
          },
          keyIdea: {
            summary: "`spaceOptimizedDP` holds just `2` rows of length `min(m,n) + 1`, using `prevRow.swap(currRow)` and swapping BOTH strings + `(delCost, insCost)` whenever `m < n`.",
            invariant: "Swap (a, b) AND (insCost, delCost) together when m < n.",
            time: "5 min read",
            space: "O(min(m, n)) DP",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the line in `spaceOptimizedDP` that caused the exact `'AB' -> 'ABCD'` asymmetric bug (`returned 8 instead of 2`):",
              lines: [
                "int m = a.size(), n = b.size();",
                "if (m < n) {",
                "  return spaceOptimizedDP(b, a, insCost, delCost, subCost);",
                "}",
              ],
              bugLine: 2,
              explain: "Swapping `a` & `b` turns Insertions into Deletions—so passing `(insCost, delCost)` unswapped applies the wrong weight! Pass `delCost, insCost`!",
            },
            {
              type: "mcq",
              prompt: "Why does `spaceOptimizedDP` return `score` ONLY and leave `steps` reconstruction to `weightedEditDP`?",
              options: [
                "Backtracking needs previous cell arrows from all `m` rows (`O(m·n)` space), unless you run O(2x) runtime Hirschberg divide-and-conquer",
                "Because C++ vectors cannot store strings",
                "Because `steps` only works when strings are empty",
                "Because `prevRow` gets deleted after row 1",
              ],
              answer: "Backtracking needs previous cell arrows from all `m` rows (`O(m·n)` space), unless you run O(2x) runtime Hirschberg divide-and-conquer",
              explain: "Smart real architecture: filter thousands of candidate pairs via `32 KB` `spaceOptimizedDP`, then reconstruct full edit script ONCE on the winner via `weightedEditDP`!",
            },
            {
              type: "truefalse",
              prompt: "At `m == 0`, `for (int i = 1; i <= m; i++)` executes zero times, yet `return prevRow[n];` STILL returns the exact base cost `n * insCost`.",
              answer: true,
              explain: "`prevRow` is initialized with `j * insCost` right before the loop!",
            },
            {
              type: "fillblank",
              prompt: "Swap `prevRow` and `currRow` buffers at the end of row `i` in strict `O(1)` time without copying elements:",
              codeBefore: "prevRow.",
              codeAfter: "(currRow);",
              options: ["swap", "push_back", "assign", "erase"],
              answer: "swap",
              explain: "`vector::swap` exchanges internal heap pointers in 3 assignments (`O(1)` time, `0` copies).",
            },
          ],
        },
        {
          id: "s2dp-u3-l2",
          title: "`replayAndCheck`: Why DELETE Keeps Cursor Fixed While INSERT Steps Forward",
          subtitle: "Independent verification logic (L272–328): catching cursor-shift bugs before submitting",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Re-Playing Your Own Edit Script Independently on a Clean Copy",
            zeroPrereqTag: "Independent Verifier",
            cards: [
              mkStory(
                "The Golden Engineering Rule: Never Grade Your Own Exam Paper Only Inside DP",
                "byte",
                [
                  "How do you PROVE `weightedEditDP`'s `steps` actually transform `'cat'` into `'cut'` cleanly? Write an **independent verifier `replayAndCheck`** that knows zero DP tables—only how to walk `cursor = 0` along a fresh copy `working = a` step by step!",
                  "Watch the **subtle cursor bug** every student hits on `DELETE`: when `working = 'cat'` at `cursor = 1 ('a')`, calling `working.erase(1, 1)` leaves `working = 'ct'`. Notice `'t'` just slid LEFT into slot `1`!",
                  "So on **`DELETE`**, `cursor` MUST **stay at `1`**! Only `MATCH`, `SUBSTITUTE`, and `INSERT` step `cursor++`!",
                ],
                {
                  type: "compare",
                  left: { label: "Buggy DELETE (cursor++)", value: "Skips Next Char!", sub: "erase(1,1) on 'cat' + cursor++ jumps past 't' -> FAILS!" },
                  right: { label: "Correct DELETE", value: "Cursor Stays Put", sub: "Remaining suffix shifts left straight under cursor!" },
                  caption: "At loop end, verify BOTH `cursor == working.size()` AND `working == b`!",
                }
              ),
              mkSteps(
                "All 4 `replayAndCheck` Operations & Final Safety Checks",
                "nova",
                [
                  "`MATCH`: Check `cursor < working.size()`, `working[cursor] == step.fromChar == step.toChar`, `step.cost == 0`, then **`cursor++`**.",
                  "`SUBSTITUTE`: Check `working[cursor] == step.fromChar` and `step.cost == subCost`, set `working[cursor] = step.toChar`, add cost, **`cursor++`**.",
                  "`DELETE`: Check `working[cursor] == step.fromChar` and `step.cost == delCost`, call `working.erase(cursor, 1)`, add cost — **DO NOT increment `cursor`!**",
                  "`INSERT`: Check `cursor <= working.size()` (can insert at end!) and `step.cost == insCost`, call `working.insert(cursor, 1, step.toChar)`, add cost, **`cursor++`**.",
                  "End Guard: Must satisfy **`cursor == (int)working.size()`** (never stopped early!) AND **`working == b`**!",
                ],
                {
                  prompt: "If `working = 'ABCD'` and steps contain `MATCH 'A', DELETE 'B', MATCH 'C', MATCH 'D'`, what index is `cursor` at right BEFORE checking `MATCH 'C'`?",
                  options: ["Index `1` — erasing `'B'` pulled `'C'` left into index `1`", "Index `2`"],
                  answer: "Index `1` — erasing `'B'` pulled `'C'` left into index `1`",
                  explain: "Before `DELETE 'B'`, `working = 'ABCD'`, `cursor = 1`. After `erase(1, 1)`, `working = 'ACD'`, so `'C'` is now sitting right at index `1`!",
                }
              ),
              mkCode("replayAndCheck Cursor Transitions (src/edit_distance.cpp L285–325)", "rex", [
                ["MATCH / SUB -> ... cursor++;", "Moves past current character cleanly"],
                ["DELETE      -> working.erase(cursor, 1); /* cursor STAYS! */", "Next character shifted left into working[cursor]"],
                ["INSERT      -> working.insert(cursor, 1, step.toChar); cursor++;", "Valid even when cursor == working.size() (append!)"],
                ["if (cursor != (int)working.size() || working != b) return invalid;", "Catches truncated/unmatched scripts"],
              ]),
            ],
          },
          keyIdea: {
            summary: "`replayAndCheck` verifies edit scripts blindly on a fresh copy `working = a`: advancing `cursor++` on `MATCH/SUB/INSERT` while keeping `cursor` fixed after `working.erase(cursor, 1)` on `DELETE`.",
            invariant: "DELETE shifts suffix left -> never increment cursor after erase()!",
            time: "5 min read",
            space: "Replay Verifier",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the subtle cursor bug inside this `replayAndCheck` loop that causes every `DELETE` script to fail:",
              lines: [
                "} else if (step.op == \"DELETE\") {",
                "  if (cursor >= (int)working.size() || working[cursor] != step.fromChar) return false;",
                "  working.erase(cursor, 1);",
                "  cursor++; // skips character that shifted left!",
                "}",
              ],
              bugLine: 3,
              explain: "Deleting index `cursor` shifts `working[cursor + 1]` into index `cursor`, so `cursor++` jumps right past it!",
            },
            {
              type: "truefalse",
              prompt: "During `INSERT`, checking `cursor <= (int)working.size()` (less-or-equal) is required because inserting at the very end of `working` (`cursor == working.size()`, e.g., `'AB' -> 'ABCD'`) is completely legal.",
              answer: true,
              explain: "Appending `'C'` and `'D'` after the end of `'AB'` occurs at `cursor == 2 == working.size()`, whereas `MATCH/SUB/DELETE` require strict `< working.size()`!",
            },
            {
              type: "mcq",
              prompt: "Why check `cursor == (int)working.size()` at the end of `replayAndCheck` in addition to `working == b`?",
              options: [
                "If trailing characters of `A` already matched `B`, a buggy short script omitting trailing `MATCH` ops would stop early (`cursor < working.size()`) without matching end-to-end",
                "Because `working.size()` returns byte offsets in negative numbers",
                "It clears RAM after backtracking",
                "To convert `int` into `double`",
              ],
              answer: "If trailing characters of `A` already matched `B`, a buggy short script omitting trailing `MATCH` ops would stop early (`cursor < working.size()`) without matching end-to-end",
              explain: "Guarantees every single source & target character was explicitly accounted for (`steps` consumes full strings).",
            },
            {
              type: "predict",
              prompt: "How many bugs are caught immediately if `steps` returns `[MATCH 'c', DELETE 'a', INSERT 'u']` on `'cat' -> 'cut'` (forgetting `MATCH 't'`)?",
              options: [
                "`working == 'cut'` is true, yet `cursor == 2 != working.size() (3)` -> `replayAndCheck` catches the truncated script!",
                "`replayAndCheck` marks it 100% valid silently",
              ],
              answer: "`working == 'cut'` is true, yet `cursor == 2 != working.size() (3)` -> `replayAndCheck` catches the truncated script!",
              explain: "Verifying BOTH `cursor == working.size()` AND `working == b` makes `replayAndCheck` airtight.",
            },
          ],
        },
        {
          id: "s2-dsa2-u3-code",
          title: "Code Lab: 2-Row Space-Optimized DP with Asymmetric Swap",
          subtitle: "Write spaceOptimizedCost(a, b, ins, del, sub) passing both grow ('AB'->'ABCD'=2) & shrink ('ABCD'->'AB'=8)",
          xp: 40,
          vizId: null,
          keyIdea: {
            summary: "Implement `spaceOptimizedCost` in `O(min(m, n))` space, swapping both `(b, a)` AND `(delCost, insCost)` whenever `m < n`.",
            invariant: "m < n -> recurse(b, a, delCost, insCost, subCost).",
            time: "7 min code",
            space: "Live C++17 Judge",
          },
          challenges: [],
        },
        {
          id: "s2-dsa2-u3-debug",
          title: "Debug Lab: Fix 2 Bugs in `replayCheckCost` (Cursor + Negatives)",
          subtitle: "Real C++17 debugging: reject negative weights and stop advancing cursor after `working.erase(cursor, 1)`",
          xp: 40,
          vizId: null,
          keyIdea: {
            summary: "Debug a broken verifier so valid edit scripts return exact total cost and bad scripts / negative costs return `-1`.",
            invariant: "Check negative weights upfront AND keep cursor fixed on DELETE.",
            time: "6 min debug",
            space: "Live C++17 Judge",
          },
          challenges: [],
        },
      ],
    },

    /* ───────────────── UNIT 4: BENCHMARKS, TRADEOFFS & 20-MARK VIVA ───────────────── */
    {
      id: "s2dp_u4",
      unitNum: 4,
      co: "Unit 4 · Benchmarks & Viva",
      title: "Unit 4 · Apple M4 Benchmarks, Tradeoffs & 20-Mark Viva",
      subtitle: "When Naive beats DP (1x1 & identical 512x512!), 64.44 MB -> 32.01 KB, Hirschberg & full rubric defense",
      guidebook: {
        overview:
          "Verified on Apple M4 (`g++ -O2 -std=c++17`): `26/26` test suite PASS, `58/58` benchmark runs PASS. Examiners love asking about the TWO surprising cases where Naive beat 2D DP and why `spaceOptimizedDP` is faster too (not just smaller) at `4096 x 4096`.",
        keyPoints: [
          "Surprise #1 (Tiny Strings `n = 1..3`): Naive avoids vector heap allocations (`1x1 = 0.0071 µs / 0 B` vs `2D DP 0.0987 µs` — **13.9x faster**!). Crossover happens at **`n = 4`** (`0.6642 µs` vs `0.1870 µs`); at `13x13`, Naive explodes to **`2.89s` (`2.11B` calls)** vs **`0.499 µs`** (**5.78M x faster**!).",
          "Surprise #2 (`512x512` Identical Clean Labels): When all characters match (`a[i-1] == b[j-1]`), Naive walks straight up the main diagonal in **`513` calls (`0.30 µs`)**, while blind 2D DP fills `262,656` cells (`238.07 µs`, `1.05 MB` — **794x slower**!).",
          "Large Scaling (`4096x4096`): `spaceOptimizedDP` shrinks RAM **`64.44 MB -> 32.01 KB` (`2,061.5x`)** AND runs **`10.7%` faster** (`12.78 ms` vs `14.31 ms`) in L1 cache with zero row-vector allocations or backtracking.",
          "Skewed Asymmetric (`4000x16` & `16x4000`): Both directions stay locked at **`136 bytes`** (`3,888x` smaller than 2D DP!).",
          "Recommended Production Pipeline, Honest Limitation & Follow-Up: 3-Stage deploy (`O(n)` trim -> `32 KB` `spaceOptimizedDP` score -> single `weightedEditDP` winner trace); **Limitation**: adjacent transposition (`'hte'->'the'`) costs 2 edits; **Follow-up**: Hirschberg's `O(min(m,n))` linear-space script recovery.",
        ],
        blueprintLabel: "Key M4 Benchmark Numbers & 3-Stage Architecture",
        blueprintCode: `// 1. Surprise Cases Where Naive Wins
1x1 disjoint:     Naive 0.0071 µs (13.9x faster than 2D DP 0.0987 µs) -> Crossover n = 4
512x512 identical: Naive 0.300 µs / 513 calls (794x faster than blind 2D DP 238.07 µs)

// 2. Massive Scaling (4096x4096 & 4000x16 Skewed)
4096x4096:  64.44 MB -> 32.01 KB (2,061.5x less RAM) | 14.31 ms -> 12.78 ms (10.7% faster)
4000x16:    516.3 KB -> 136 B     (3,888x smaller!) | 16x4000: 136 B both ways!

// 3. Production Recommendation
Trim common prefix/suffix (O(n)) -> Score batch via 32 KB spaceOptimizedDP -> Trace winner via weightedEditDP`,
        comparisonTable: {
          headers: ["Regime (`raw_results.csv`)", "Naive Recursion", "Primary 2D DP", "2-Row Space-Opt DP"],
          rows: [
            ["`1 x 1` disjoint", "0.0071 µs (Winner, 0 B)", "0.0987 µs (144 B)", "0.0434 µs (16 B)"],
            ["`13 x 13` disjoint", "2.89 s (2.11B calls!)", "0.499 µs (2,160 B)", "0.181 µs (112 B)"],
            ["`512 x 512` identical", "0.30 µs (513 calls, 794x!)", "238.07 µs (1.05 MB)", "204.51 µs (4.01 KB)"],
            ["`4096 x 4096` disjoint", "Impossible (> universe)", "14.31 ms (64.44 MB)", "12.78 ms (32.01 KB — Winner!)"],
            ["`4000 x 16` skewed", "—", "145.87 µs (516.3 KB)", "48.59 µs (136 Bytes!)"],
          ],
        },
        labProblems: [
          "Answer all 4 Top DSA II Viva Questions cold (`Naive` wins twice, `spaceOptimizedDP` swap bug, `L1` cache speed win, backwards backtracking order).",
          "Run `./src/build/test_suite` and `./src/build/cli_demo` live in 10 seconds.",
        ],
      },
      lessons: [
        {
          id: "s2dp-u4-l1",
          title: "Benchmarks, Surprises & Honest Limitations (`raw_results.csv`)",
          subtitle: "Why Naive won twice, why L1 cache makes 2-Row DP faster at 4096x4096, plus Transpositions & Hirschberg",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Real Hardware Measurements Always Reveal Surprises Theory Hides",
            zeroPrereqTag: "Apple M4 Benchmarks",
            cards: [
              mkStory(
                "Two Times Naive Recursion Beat 2D DP in Real Benchmarks",
                "byte",
                [
                  "Does naive exponential recursion EVER beat `O(m·n)` 2D DP? Wait—check our measured Apple M4 data (`58/58 PASS`)! **Yes, TWICE!**",
                  "1. On tiny **`1x1..3x3`** strings, Naive allocates **zero heap vectors** (`0.0071 µs` vs `0.0987 µs` at `1x1` — **`13.9x` faster**; crossover occurs at **`n = 4`**).",
                  "2. On **identical `512x512`** clean labels, Naive hits `a[i-1] == b[j-1]` every step down the diagonal (`513` calls = **`0.30 µs`**), beating blind 2D DP (`238.07 µs`, `1.05 MB`) by **`794x`**! *(That directly proves why adding an O(n) common prefix/suffix trim before DP supercharges production runs!)*",
                ],
                {
                  type: "compare",
                  left: { label: "2D DP @ 4096x4096", value: "64.44 MB · 14.31 ms", sub: "Allocates 4,097 heap rows + 8,192 trace steps" },
                  right: { label: "1D 2-Row @ 4096x4096", value: "32.01 KB · 12.78 ms", sub: "2,061.5x less RAM + fits L1 cache (10.7% faster!)" },
                  caption: "Honest limitation: adjacent transpositions ('hte'->'the') cost 2 edits (Damerau-Levenshtein / Hirschberg next!).",
                }
              ),
              mkSteps(
                "Every Headline Number & Architectural Choice",
                "nova",
                [
                  "Automated Proof: `test_suite.cpp` = **`26/26 PASS`** (normal, boundary, tie-breaking, adversarial); `benchmark.cpp` = **`58/58 PASS`** (`Apple M4, g++ -O2 -std=c++17`).",
                  "Large Square Win (`4096x4096`): `64.44 MB -> 32.01 KB` (**`2,061.5x`** RAM saved) AND **`12.78 ms` vs `14.31 ms` (`10.7%` faster)**—only 2 contiguous rows fit cleanly inside CPU L1 cache and skip `4,097` heap allocations & `8,192` backtrack checks.",
                  "Skewed Invariance (`4000x16` & `16x4000`): Both ways take exact **`136 bytes`** in `spaceOptimizedDP` (up to **`3,888x`** smaller!).",
                  "3-Stage Production Architecture: `1. O(n) common prefix/suffix trim` -> `2. Score thousands of pairs via 32 KB spaceOptimizedDP` -> `3. Reconstruct audit steps ONCE on best match via weightedEditDP`.",
                  "Honest Limitation & Follow-Up: Adjacent swap `'hte' -> 'the'` costs `DELETE+INSERT` or `2x SUB`; **Hirschberg's algorithm** recovers full script in `O(min(m,n))` linear space at `~2x` runtime.",
                ],
                {
                  prompt: "At `4096 x 4096`, why does `spaceOptimizedDP` actually run `10.7%` FASTER (`12.78 ms` vs `14.31 ms`) even though it has the exact same `Θ(n^2)` time complexity as `weightedEditDP`?",
                  options: [
                    "Allocates only 2 contiguous `32 KB` arrays inside fast CPU L1 cache instead of `4,097` fragmented heap rows (`64.44 MB`) & skips backtracking",
                    "Because C++ compiler switches O(n^2) to O(log n) automatically",
                  ],
                  answer: "Allocates only 2 contiguous `32 KB` arrays inside fast CPU L1 cache instead of `4,097` fragmented heap rows (`64.44 MB`) & skips backtracking",
                  explain: "Cache locality + zero multi-row heap allocation overhead beats asymptotic Big-O ties in real hardware!",
                }
              ),
              mkCode("Measured Benchmark Takeaways (benchmarks/results_summary.md)", "rex", [
                ["Naive vs DP Crossover: n = 4 (1x1 Naive 13.9x faster; 13x13 Naive 2.89s vs 0.499us!)", "Heap allocation dominates tiny inputs"],
                ["512x512 Identical Clean Labels: Naive 0.30us (513 calls) vs DP 238.07us (794x!)", "Motivates O(n) prefix/suffix trim"],
                ["4096x4096 Square: 64.44 MB -> 32.01 KB (2,061.5x) & 10.7% faster (12.78 vs 14.31 ms)", "L1 cache win!"],
                ["Future Work: Damerau-Levenshtein (transpose weight) & Hirschberg O(min(m,n)) script", "Honest limitations"],
              ]),
            ],
          },
          keyIdea: {
            summary: "Apple M4 runs (`58/58 PASS`) show Naive winning at `1x1..3x3` (`n=4` crossover) & `512x512` identical labels (`794x`), while `spaceOptimizedDP` shrinks `4096x4096` RAM `2,061.5x` and runs `10.7%` faster.",
            invariant: "Big-O matches Θ(mn), yet L1 cache + zero heap rows win in practice.",
            time: "5 min read",
            space: "M4 Benchmarks",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "When did `naiveEditDistance` beat `weightedEditDP` by `794x` (`0.30 µs` vs `238.07 µs`) during controlled Apple M4 runs?",
              options: [
                "On **identical `512 x 512`** clean labels (diagonal matches consume only 513 recursive calls vs filling 262,656 DP cells blindly)",
                "On disjoint `13 x 13` strings",
                "On `4096 x 4096` random strings",
                "Never under any input",
              ],
              answer: "On **identical `512 x 512`** clean labels (diagonal matches consume only 513 recursive calls vs filling 262,656 DP cells blindly)",
              explain: "Identical chars take only the `a[i-1]==b[j-1]` diagonal branch with 0 branching explosion!",
            },
            {
              type: "fillblank",
              prompt: "Complete the exact crossover string length `n` on disjoint square strings where 2D DP pulls permanently ahead of Naive recursion:",
              codeBefore: "const CROSSOVER_N = ",
              codeAfter: "; // Naive wins n=1..3 (13.9x at 1x1), loses starting n=4 (0.66us vs 0.19us)",
              options: ["4", "1", "13", "64"],
              answer: "4",
              explain: "1x1–3x3 go to Naive (allocation overhead > recursion); n >= 4 goes cleanly to DP (`5.78M x` ahead by n=13!).",
            },
            {
              type: "truefalse",
              prompt: "Converting `'hte' -> 'the'` via a single adjacent character swap costs 1 operation in `edit_distance.cpp` automatically.",
              answer: false,
              explain: "Honest limitation: basic weighted `(ins, del, sub)` edit distance has no transpose op (`'hte'->'the'` costs `DELETE+INSERT` or `2*SUB`); supporting 1-step swaps requires Damerau-Levenshtein.",
            },
            {
              type: "matchpairs",
              prompt: "Match each Case #148 architecture piece to its job in our 3-Stage Pipeline & Future Work:",
              pairs: [
                ["Stage 1: O(n) Common Trim", "Peels matching prefix/suffix (`512x512` 794x shortcut!)"],
                ["Stage 2: `spaceOptimizedDP`", "Scores large candidate batches in `32.01 KB` L1-hot RAM"],
                ["Stage 3: `weightedEditDP`", "Reconstructs audit edit script ONCE on winning match"],
                ["Future Work: Hirschberg", "O(min(m,n)) space WITH full script at ~2x runtime cost"],
              ],
              explain: "Combines empirical insights from all 3 files directly into a deployable system design.",
            },
          ],
        },
        {
          id: "s2dp-u4-boss",
          title: "DSA II Boss Check: Full 20-Mark Case #148 Viva Defense",
          subtitle: "Final readiness check across (1,1,5) flip, backtrack tie-break, 2-row swap, replay cursor & 2,061x M4 benchmarks",
          kind: "boss",
          xp: 50,
          vizId: null,
          fromScratch: null,
          keyIdea: {
            summary: "You can explain DP theory, write clean C++17 Weighted/Space-Opt DP + Replay Verifier, and cite exact Apple M4 benchmark numbers.",
            invariant: "Exact integer DP + asymmetric swap + independent replay verification.",
            time: "6 min check",
            space: "20 Marks Ready",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Examiner asks: 'Did your naive recursion EVER beat 2D DP in real benchmarks?' Pick the exact verified answer:",
              options: [
                "Yes, twice: at `1x1..3x3` (`0.0071 µs` vs `0.0987 µs` = `13.9x` faster; crossover `n=4`) and identical `512x512` (`0.30 µs` diagonal vs `238.07 µs` = `794x` faster!)",
                "No — 2D DP was faster on every single size including `1x1` and identical strings",
                "Only on `4096x4096` disjoint strings",
                "Because `naiveEditDistance` uses memoization",
              ],
              answer: "Yes, twice: at `1x1..3x3` (`0.0071 µs` vs `0.0987 µs` = `13.9x` faster; crossover `n=4`) and identical `512x512` (`0.30 µs` diagonal vs `238.07 µs` = `794x` faster!)",
              explain: "Zero bluffing—exact numbers straight from `benchmarks/raw_results.csv`.",
            },
            {
              type: "fillblank",
              prompt: "Fill the exact 2D DP -> 1D Space-Opt memory reduction factor measured at `4096 x 4096` (`64.44 MB -> 32.01 KB`):",
              codeBefore: "const MEM_REDUCTION_X = ",
              codeAfter: "; // Plus 10.7% faster (14.31 ms -> 12.78 ms)",
              options: ["2061.5", "10.7", "794.0", "13.9"],
              answer: "2061.5",
              explain: "`67,567,644 B / 32,776 B = 2,061.5x` less heap RAM (and `3,888x` smaller on `4000x16`!).",
            },
            {
              type: "truefalse",
              prompt: "During `test_suite.cpp` (`26/26 PASS`), `spaceOptimizedDP` is cross-checked against `weightedEditDP`, `replayAndCheck`, AND `naiveEditDistance` oracle on all small pairs (`<= 10` chars).",
              answer: true,
              explain: "4-way cross-validation guarantees `weightedEditDP`, `spaceOptimizedDP`, `naiveEditDistance`, and `replayAndCheck` never disagree.",
            },
            {
              type: "matchpairs",
              prompt: "Match each live demo deliverable to what you run in front of the examiner:",
              pairs: [
                ["`./src/build/cli_demo`", "Live `'cat' -> 'cut'` cost flip `(1,1,1)=1` vs `(1,1,5)=2`"],
                ["`./src/build/test_suite`", "Prints `26/26 PASS` (normal, boundary, tie, adversarial)"],
                ["`./src/build/benchmark` / `results_summary.md`", "`58/58 PASS` on Apple M4 (`64.44 MB -> 32.01 KB`, `n=4`)"],
                ["`01-design-doc.md` & `viva-prep.md`", "4 invariants, `(ins,del)` swap proof & Hirschberg future work"],
              ],
              explain: "Every single pillar (4 x 5 marks = 20/20) backed by compiled working C++17 proof.",
            },
          ],
        },
      ],
    },
  ],
};

export const S2_DSA2_QUIZ = [
  { q: "Why does unit-cost Levenshtein (`1,1,1`) fail on noisy catalog tags with risky substitutions (`sub=5`)?", o: ["Flat weights charge 1 equally; weighted DP compares `SUB(5)` vs `DEL(1)+INS(1)=2` and flips `'cat'->'cut'` cleanly to cost `2`", "Levenshtein only handles lowercase vowels", "Unit cost requires `O(n^3)` space", "Weighted DP ignores matching chars"], c: "A" },
  { q: "Under `(ins=1, del=4, sub=10)`, what do `'AB' -> 'ABCD'` and `'ABCD' -> 'AB'` cost?", o: ["`2` (2 insertions) vs `8` (2 deletions) — proving directional asymmetry", "Both cost `2`", "Both cost `10`", "`0` and `0`"], c: "A" },
  { q: "What does cell `dp[i][j]` represent in `weightedEditDP`?", o: ["Minimum cost converting the first `i` characters of source `A` into the first `j` characters of target `B`", "Substring length only", "Memory bytes allocated", "Index of last substitution"], c: "A" },
  { q: "What are the exact base cases for column `0` (`dp[i][0]`) and row `0` (`dp[0][j]`)?", o: ["`dp[i][0] = i * delCost` (delete `i` chars) and `dp[0][j] = j * insCost` (insert `j` chars)", "Both equal `0` always", "`dp[i][0] = i * insCost` and `dp[0][j] = j * delCost`", "`i + j`"], c: "A" },
  { q: "Why does `validateCosts()` reject negative weights (`< 0`) and cap single costs at `MAX_SAFE_COST = 100000`?", o: ["Negative costs break optimal DP non-negativity, while `100000` + `64-bit <= 2e9` prevents silent 32-bit `int` overflow", "C++ `int` cannot represent positive numbers over `1000`", "Vectors require negative weights", "Only doubles support `0`"], c: "A" },
  { q: "Why cast `(long long)(lenA + lenB) * (long long)maxWeight` BEFORE checking `> 2000000000LL`?", o: ["Multiplying two 32-bit `int`s overflows silently BEFORE comparing if not cast to 64-bit `long long` first", "`long long` multiplies slower", "`lenA + lenB` returns a `string`", "Required by C++ namespaces"], c: "A" },
  { q: "Why use exact `int` costs rather than floating-point `double` inside `weightedEditDP`?", o: ["Binary float rounding drift (`0.1 + 0.2 != 0.3`) can make `dp[i][j] == parent + cost` fail silently during backtracking", "`double` costs `100 MB` per cell", "`double` cannot store `1.0`", "Compilers ban `min` on `double`"], c: "A" },
  { q: "Why does `edit_distance.hpp/cpp` forbid `<iostream>` inside all 5 core functions?", o: ["Enforces Clean Decoupling / High Cohesion so CLI, test suite, benchmark & web judges reuse pure functions without console coupling", "Removes header includes completely", "`std::string` conflicts with `<iostream>`", "Makes binary larger"], c: "A" },
  { q: "Why does backwards backtracking (`(m,n) -> (0,0)`) check `MATCH/SUB`, then `INSERT`, then `DELETE` before calling `reverse(steps)`?", o: ["Pushing `INSERT` before `DELETE` backwards produces deterministic forward tie-break priority **`MATCH/SUB -> DELETE -> INSERT`** after `reverse()`", "Checks fastest vector index", "Makes `INSERT` disappear", "Causes DP table to shrink"], c: "A" },
  { q: "On `'A' -> 'B'` with `(ins=1, del=1, sub=2)` (`cost = 2` tie), which step wins our forward priority?", o: ["`SUBSTITUTE 'A' -> 'B'` (diagonal checked 1st)", "`DELETE 'A' + INSERT 'B'`", "`INSERT 'B' + DELETE 'A'`", "Throws `invalid_argument`"], c: "A" },
  { q: "What bug did our asymmetric test catch inside an early version of `spaceOptimizedDP` when `m < n`?", o: ["Swapping `a` & `b` WITHOUT swapping `insCost` and `delCost` returned `8` instead of `2` for `'AB' -> 'ABCD'` `(1,4,10)`", "Using `0` as initial row index", "Missing `#include <string>`", "Swapping `subCost` with `0`"], c: "A" },
  { q: "How much space does `spaceOptimizedDP` allocate and how does it advance from row `i-1` to row `i`?", o: ["Two rows of length `min(m,n) + 1` (`O(min(m,n))`) swapped in `O(1)` via `prevRow.swap(currRow)`", "Full `(m+1)x(n+1)` matrix", "Recursion stack of depth `m+n`", "Linked list of edits"], c: "A" },
  { q: "In `replayAndCheck`, what happens to `cursor` on `DELETE` vs `INSERT / MATCH / SUBSTITUTE`?", o: ["On `DELETE`, `working.erase(cursor, 1)` shifts chars left so `cursor` stays put; on `MATCH/SUB/INSERT`, `cursor++`", "All 4 advance `cursor++`", "All 4 decrement `cursor--`", "Only `DELETE` advances `cursor++`"], c: "A" },
  { q: "Why must `replayAndCheck` assert BOTH `cursor == working.size()` AND `working == b`?", o: ["Guarantees edit steps never stopped short (`trailing unconsumed chars`) while confirming exact string equality `working == b`", "Prevents `string` copy", "Validates weights are float", "Frees DP table memory"], c: "A" },
  { q: "When did `naiveEditDistance` beat 2D DP in controlled Apple M4 runs (`58/58 PASS`)?", o: ["TWICE: at `1x1..3x3` (`0.0071 µs` vs `0.0987 µs`, `13.9x` faster; crossover `n=4`) and identical `512x512` (`0.30 µs` vs `238.07 µs`, `794x` faster)", "Never — naive recursion always loses", "On `4096x4096` disjoint strings", "When weights are negative"], c: "A" },
  { q: "At `13 x 13` disjoint strings, how many recursive calls did `naiveEditDistance` make vs 2D DP runtime?", o: ["`2,114,900,428` calls (`2.89 seconds`) vs `0.499 µs` for 2D DP (`5.78M x` faster!)", "`169` calls (`0.01 µs`)", "`513` calls", "`1,000` calls"], c: "A" },
  { q: "At `4096 x 4096` on Apple M4, what memory and speed gains did `spaceOptimizedDP` achieve over `weightedEditDP`?", o: ["**`64.44 MB -> 32.01 KB`** (**`2,061.5x` less RAM**) AND **`10.7%` faster** (`12.78 ms` vs `14.31 ms`) due to L1 cache fit & zero row-vector allocations", "`64 MB -> 128 MB`", "50x slower runtime", "10% less memory only"], c: "A" },
  { q: "What memory footprint does `spaceOptimizedDP` keep for BOTH skewed `4000 x 16` AND `16 x 4000`?", o: ["Identical **`136 bytes`** in both directions (up to **`3,888x`** smaller than 2D DP!)", "`516.3 KB` and `423.0 KB`", "`64 MB`", "`0 bytes`"], c: "A" },
  { q: "What is our recommended 3-stage deployment architecture, key limitation, and follow-up improvement?", o: ["`O(n)` common trim -> `32 KB` `spaceOptimizedDP` batch score -> single `weightedEditDP` trace; Limit: 2-cost transpositions; Follow-up: Hirschberg `O(min(m,n))` script", "Always run naive recursion in production", "Hardcode `sub=1` forever", "Store 4,097 rows on disk"], c: "A" },
  { q: "What happens if an item is inserted past the current string length during `INSERT` at end of `working` (`'AB' -> 'ABCD'`)?", o: ["Valid iff `cursor == working.size()` (`cursor <= working.size()`); `working.insert(cursor, 1, c)` appends cleanly then `cursor++`", "Crashes with out-of-bounds always", "Ignored silently", "Cursor decreases to 0"], c: "A" },
];

export const S2_DSA2_MODULE_CARDS = [
  ["S2DP · Unit 1 Ground Zero", "How does Weighted `(1,1,5)` flip `'cat' -> 'cut'` vs Unit `(1,1,1)`?", "Unit uses `SUB 'a'->'u'` (cost 1). Under `(1,1,5)`, `DEL 'a' (1) + INS 'u' (1) = 2 < 5` flips edit path cleanly!"],
  ["S2DP · Unit 1 Ground Zero", "Why are `'AB' -> 'ABCD'` (`2`) vs `'ABCD' -> 'AB'` (`8`) different under `(1,4,10)`?", "Growing pays `2 * insCost(1) = 2`; shrinking pays `2 * delCost(4) = 8` — exposing directional edit asymmetry."],
  ["S2DP · Unit 1 Ground Zero", "Meaning of `dp[i][j]` and base column/row initialization?", "Cost of transforming first `i` chars of `A` into first `j` chars of `B`. `dp[i][0] = i*delCost`; `dp[0][j] = j*insCost`."],
  ["S2DP · Unit 1 Ground Zero", "Three transitions for every cell `(i, j)` in 2D DP?", "`diag = dp[i-1][j-1] + (equal ? 0 : sub)`, `del = dp[i-1][j] + del`, `ins = dp[i][j-1] + ins` -> take `min`."],
  ["S2DP · Unit 2 edit_distance.cpp", "Three checks inside `validateCosts()` + 64-bit cast rule?", "1. Rejects weights `< 0`; 2. Caps weights `<= MAX_SAFE_COST (100000)`; 3. Casts `(long long)(lenA+lenB) * maxWeight <= 2B` BEFORE multiply."],
  ["S2DP · Unit 2 edit_distance.cpp", "Why use exact `int` weights instead of `double` (`0.1, 0.2`)?", "IEEE-754 float drift (`0.1+0.2 != 0.3`) silently breaks exact `dp[i][j] == parent + cost` checks in backtracking."],
  ["S2DP · Unit 2 edit_distance.cpp", "Why zero `<iostream>` inside `edit_distance.hpp/cpp`?", "Strict Separation of Concerns: keeps algorithm pure for CLI, automated tests (`26/26`), benchmarks (`58/58`), and web judges."],
  ["S2DP · Unit 2 Backtracking", "Why check `INSERT` BEFORE `DELETE` when walking `(m,n) -> (0,0)` backwards?", "Appending backwards followed by `reverse(steps)` converts `[INSERT, DELETE]` into forward **`MATCH/SUB -> DELETE -> INSERT`**."],
  ["S2DP · Unit 2 Backtracking", "Which step wins `'A' -> 'B'` tie (`ins=1, del=1, sub=2`)?", "`SUBSTITUTE 'A' -> 'B'` (`cost=2`) because diagonal (`MATCH/SUB`) is checked first in backtracking."],
  ["S2DP · Unit 3 Space-Opt", "State the exact bug fixed in `spaceOptimizedDP` when `m < n`.", "Swapping `(b, a)` alone turned Inserts into Deletes (`8` vs `2` on `'AB'->'ABCD'`); must swap BOTH `(b, a)` AND `(delCost, insCost)`!"],
  ["S2DP · Unit 3 Space-Opt", "How does `prevRow.swap(currRow)` boost speed as well as RAM?", "Swaps vector pointers in `O(1)` with `0` copies across `2` tiny L1-hot arrays, eliminating `m+1` row allocations."],
  ["S2DP · Unit 3 Replay", "Why does `cursor` STAY in place after `working.erase(cursor, 1)` on `DELETE`?", "Erasing `working[cursor]` pulls the remaining suffix left into `cursor`; incrementing would skip the next character!"],
  ["S2DP · Unit 3 Replay", "Why does `INSERT` allow `cursor <= working.size()` while others require `<`?", "Appending characters at the end (`'AB' -> 'ABCD'`) inserts at exact index `working.size()` cleanly."],
  ["S2DP · Unit 4 Benchmarks", "Tiny-string surprise: when does `naiveEditDistance` beat `weightedEditDP`?", "For `n = 1..3`: at `1x1`, Naive (`0.0071 µs`, `0 B`) beats 2D DP (`0.0987 µs`) by **`13.9x`**. Crossover occurs at **`n = 4`**."],
  ["S2DP · Unit 4 Benchmarks", "Explosion at `13x13`: Naive vs 2D DP (`results_summary.md`)?", "Naive explodes to **`2,114,900,428` calls (`2.89 s`)** vs `0.499 µs` (`5.78M x` faster!)."],
  ["S2DP · Unit 4 Benchmarks", "Identical `512x512` surprise: why was Naive `794x` faster (`0.30 µs` vs `238.07 µs`)?", "Matched diagonal (`a[i-1] == b[j-1]`) takes 1 branch (`513` calls) vs blind 2D DP filling `262,656` cells!"],
  ["S2DP · Unit 4 Benchmarks", "Memory & Speed win at `4096 x 4096` (`2D DP` vs `1D Space-Opt`)?", "`64.44 MB -> 32.01 KB` (**`2,061.5x` RAM cut**) + **`10.7%` faster** (`12.78 ms` vs `14.31 ms`) in L1 cache."],
  ["S2DP · Unit 4 Benchmarks", "Skewed `4000 x 16` & `16 x 4000` footprint in `spaceOptimizedDP`?", "Constant **`136 bytes`** both directions (`3,888x` smaller than `516.3 KB` 2D DP)."],
  ["S2DP · Unit 4 Limitations", "What is the key algorithmic limitation of basic Weighted Edit Distance?", "Adjacent transpositions (`'hte' -> 'the'`) cost 2 operations instead of 1 swap weight (needs Damerau-Levenshtein)."],
  ["S2DP · Unit 4 Follow-up", "How would you get linear `O(min(m,n))` memory WITH full edit steps?", "Combine **Hirschberg's divide-and-conquer** with our linear 2-row DP (`O(min(m,n))` space at `~2x` runtime)."],
];

export const S2_DSA2_MIXED_BLITZ = {
  id: "s2_dsa2-blitz",
  title: "DSA II · String Transform (#148) Viva Blitz",
  subtitle: "Mixed active check across Weighted DP, validateCosts, Backtracking, 2-Row Swap, Replay & Benchmarks",
  xp: 40,
  kind: "blitz",
  challenges: [
    S2_DSA2_COURSE.units[0].lessons[0].challenges[0],
    S2_DSA2_COURSE.units[0].lessons[1].challenges[0],
    S2_DSA2_COURSE.units[1].lessons[0].challenges[0],
    S2_DSA2_COURSE.units[1].lessons[1].challenges[0],
    S2_DSA2_COURSE.units[2].lessons[0].challenges[0],
    S2_DSA2_COURSE.units[2].lessons[1].challenges[0],
    S2_DSA2_COURSE.units[3].lessons[0].challenges[0],
    S2_DSA2_COURSE.units[3].lessons[1].challenges[0],
  ],
};
