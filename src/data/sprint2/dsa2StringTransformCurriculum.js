/**
 * Sem 3 Sprint 2 · DSA II · Minimum-Cost String Transformation (Case Study #148)
 * Weighted edit distance from zero: prices for insert, delete and substitute, the DP table,
 * the walk back, two-row DP, the replay check, 3 live C++17 labs and the Apple M4 benchmarks.
 *
 * Source: /Users/ns/code/final-sem3-sprint2/dsa-ii-min-cost-string-transform/
 * Every DP table and edit script in this file was re-checked by compiling src/ with
 * clang++ -std=c++17 -O2 (test_suite: 26 passed, 0 failed). Benchmark numbers are the
 * medians in benchmarks/raw_results.csv (58 rows, all PASS).
 * Story animations: src/components/duolingo/StoryAnimS2Dsa2.jsx (S2DSA2_STORY_SCENES).
 */

const mkStory = (title, character, body, visual) => ({
  kind: "story",
  badge: "Step 1 · The real-life story",
  title,
  character,
  body,
  visual,
});

const mkSteps = (title, character, steps, quickCheck) => ({
  kind: "steps",
  badge: "Step 2 · How it works",
  title,
  character,
  steps,
  quickCheck,
});

const mkCode = (title, character, lines) => ({
  kind: "code",
  badge: "Step 3 · From the real project",
  title,
  character,
  lines,
});

export const S2_DSA2_COURSE = {
  id: "s2_dsa2",
  title: "S2 · DSA II · String Transform (#148)",
  subtitle: "Weighted edit distance with DP, from zero, plus 3 live C++17 labs",
  badge: "S2DP",
  credits: "Sprint 2 Case #148 · Live C++17 Labs",
  langTag: "C++17 · DP · Benchmarks",
  units: [
    /* ───────────────── UNIT 1: PRICES AND THE DP TABLE ───────────────── */
    {
      id: "s2dp_u1",
      unitNum: 1,
      co: "Unit 1 · From zero",
      title: "Unit 1 · Why edits have prices",
      subtitle: "Weighted edit distance, the DP table, and its first row and column",
      guidebook: {
        overview:
          "Edit distance is the cheapest way to turn one word into another using three edits: insert, delete and substitute. Classic Levenshtein distance charges 1 for every edit. Case Study #148 gives each edit its own price, `(insCost, delCost, subCost)`, because some mistakes are riskier than others. Dynamic programming finds the cheapest plan by filling a table of small answers.",
        keyPoints: [
          "Insert adds a letter, delete removes a letter, and substitute swaps one letter for another.",
          "A match keeps a letter that is already right, and it always costs 0.",
          "With prices (1,1,1), `cat` to `cut` costs 1: substitute a with u.",
          "With prices (1,1,5), the same job costs 2: delete a for 1, then insert u for 1.",
          "`dp[i][j]` is the cheapest cost to turn the first `i` letters of A into the first `j` letters of B.",
          "Row 0 is `j * insCost` because you start empty and insert. Column 0 is `i * delCost` because you delete everything.",
        ],
        blueprintLabel: "The base cases and the recurrence in weightedEditDP",
        blueprintCode: `// Base cases (edit_distance.cpp, lines 109-114)
dp[i][0] = i * delCost;   // turn i letters into "" by deleting
dp[0][j] = j * insCost;   // turn "" into j letters by inserting

// Every other box (lines 122-128)
int diagStep = (a[i - 1] == b[j - 1]) ? 0 : subCost;
int costDiag = dp[i - 1][j - 1] + diagStep; // match or substitute
int costDel  = dp[i - 1][j]     + delCost;  // delete a[i - 1]
int costIns  = dp[i][j - 1]     + insCost;  // insert b[j - 1]
dp[i][j] = min(costDiag, min(costDel, costIns));`,
        comparisonTable: {
          headers: ["Pair and prices (ins, del, sub)", "Unit cost (1,1,1)", "Weighted cost", "What it shows"],
          rows: [
            ["`cat` to `cut`, (1,1,5)", "1, one substitute", "2, delete a and insert u", "A costly substitute is avoided"],
            ["`AB` to `ABCD`, (1,4,10)", "2", "2, two inserts at 1 each", "Growing is cheap here"],
            ["`ABCD` to `AB`, (1,4,10)", "2", "8, two deletes at 4 each", "Shrinking costs four times more"],
            ["`cofee` to `coffee`, (4,1,2)", "1", "4, one insert at 4", "Same plan, real price"],
          ],
        },
        labProblems: [
          "Draw the 4 by 4 table for `cat` to `cut` with prices (1,1,5). What is in the bottom-right box?",
          "Why does `AB` to `ABCD` cost 2 but `ABCD` to `AB` cost 8 with prices (1,4,10)?",
        ],
      },
      lessons: [
        {
          id: "s2dp-u1-l1",
          title: "Why some edits cost more",
          subtitle: "Unit cost versus weighted cost on cat to cut",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Not every fix has the same price",
            zeroPrereqTag: "Ground Zero",
            cards: [
              mkStory(
                "Imran's signboard and the price of a letter",
                "byte",
                [
                  "Imran is turning his old pet shop in Lucknow into a hair salon. The board says \"cat\" in stick-on letters, and he wants it to say \"cut\". The sign maker charges ₹1 to peel off a letter and ₹1 to stick on a new one.",
                  "Repainting the a into a u on the spot is fiddly, so he charges ₹5 for that. Peeling off the a and sticking on a u costs only ₹1 + ₹1 = ₹2, so that plan wins.",
                  "This is **weighted edit distance**: insert, delete and substitute each have their own price. With equal prices (1,1,1), the project's `cat` to `cut` costs 1, one substitute. With prices (1,1,5), it costs 2: delete a, then insert u.",
                ],
                {
                  type: "compare",
                  left: { label: "Equal prices (1,1,1)", value: "Cost 1", sub: "Substitute a with u" },
                  right: { label: "Costly substitute (1,1,5)", value: "Cost 2", sub: "Delete a, then insert u" },
                  caption: "When a substitute costs 5, a delete and an insert at 1 each are cheaper.",
                }
              ),
              mkSteps(
                "The four moves and their prices",
                "nova",
                [
                  "Match: the letters are already the same, so you keep it. A match always costs 0.",
                  "Substitute: swap one letter for another, like a into u. It costs `subCost`.",
                  "Delete: remove a letter from the old word. It costs `delCost`.",
                  "Insert: add a letter that the new word needs. It costs `insCost`.",
                  "The cheapest plan depends on the prices. With (1,1,5), one substitute at 5 loses to a delete plus an insert at 1 + 1 = 2.",
                ],
                {
                  prompt: "Prices are (ins 1, del 4, sub 10). What do `AB` to `ABCD` and `ABCD` to `AB` cost?",
                  options: ["2 and 8", "2 and 2", "8 and 2"],
                  answer: "2 and 8",
                  explain: "Growing needs two inserts at 1 each, so 2. Shrinking needs two deletes at 4 each, so 8.",
                }
              ),
              mkCode("The cat to cut checks in test_suite.cpp", "rex", [
                ["unitCostLevenshtein(\"cat\", \"cut\");", "Equal prices (1,1,1): cost 1, with match c, substitute a, match t."],
                ["weightedEditDP(\"cat\", \"cut\", 1, 1, 5);", "A substitute now costs 5, so the plan flips to match c, delete a, insert u, match t. Cost 2."],
                ["verifyAllMethods(..., \"AB\", \"ABCD\", 1, 4, 10, 2);", "Growing `AB` to `ABCD` with insert price 1 must cost 2."],
                ["verifyAllMethods(..., \"ABCD\", \"AB\", 1, 4, 10, 8);", "Shrinking `ABCD` to `AB` with delete price 4 must cost 8."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Each edit can have its own price, and the cheapest plan changes when the prices change.",
            invariant: "A match costs 0. Insert, delete and substitute cost insCost, delCost and subCost.",
            time: "5 min",
            space: "Weighted cost",
          },
          challenges: [
            {
              type: "predict",
              prompt: "Prices are (ins 1, del 1, sub 5). What is the cheapest cost to turn `cat` into `cut`?",
              options: ["1", "2", "5", "6"],
              answer: "2",
              explain: "Delete a for 1 and insert u for 1. That makes 2, which is cheaper than one substitute at 5.",
            },
            {
              type: "truefalse",
              prompt: "With prices (ins 1, del 4, sub 10), turning A into B always costs the same as turning B into A.",
              answer: false,
              explain: "One direction uses inserts and the other uses deletes. `AB` to `ABCD` costs 2, but `ABCD` to `AB` costs 8.",
            },
            {
              type: "mcq",
              prompt: "Prices are (ins 2, del 5, sub 4). Which plan wins for `cat` to `cut`?",
              options: [
                "Substitute a with u, total 4",
                "Delete a and insert u, total 7",
                "Delete all, then insert all, total 21",
                "Both plans tie at 4",
              ],
              answer: "Substitute a with u, total 4",
              explain: "A delete plus an insert costs 5 + 2 = 7, which is more than one substitute at 4.",
            },
            {
              type: "matchpairs",
              prompt: "Match each move to its price.",
              pairs: [
                ["Match", "Always 0"],
                ["Substitute", "subCost"],
                ["Delete", "delCost"],
                ["Insert", "insCost"],
              ],
              explain: "A match keeps a letter that is already right, so it is free. Each other move has its own price.",
            },
            {
              type: "fillblank",
              prompt: "Finish the diagonal step: same letters are free, different letters pay the substitute price.",
              codeBefore: "int diagStep = (a[i - 1] == b[j - 1]) ? 0 : ",
              codeAfter: ";",
              options: ["subCost", "delCost", "insCost", "1"],
              answer: "subCost",
              explain: "Different letters on the diagonal mean a substitute, so they pay `subCost`.",
            },
          ],
        },
        {
          id: "s2dp-u1-l2",
          title: "The DP table and its edges",
          subtitle: "What each box means, and why row 0 and column 0 come first",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Write each small answer once",
            zeroPrereqTag: "DP basics",
            cards: [
              mkStory(
                "Aarav's fingers and Diya's times-table chart",
                "byte",
                [
                  "Aarav is 9 and does his maths homework in Indore. Each time he needs 7 × 8, he counts on his fingers all over again to reach 56. His sister Diya writes a times-table chart once and just reads the box she needs.",
                  "Our naive recursion is like Aarav. At every mismatch it tries three moves, and it solves the same small piece again and again. For two 13-letter words it made 2,114,900,428 calls and took 2.89 seconds.",
                  "**Dynamic programming** is Diya's chart. Box `dp[i][j]` stores the cheapest cost to turn the first `i` letters of A into the first `j` letters of B. For 13 letters the chart has 14 × 14 = 196 boxes, and the project's DP finished in 0.499 microseconds.",
                ],
                {
                  type: "compare",
                  left: { label: "Naive recursion, 13 letters", value: "2.89 seconds", sub: "2,114,900,428 calls" },
                  right: { label: "DP table, 13 letters", value: "0.499 µs", sub: "196 boxes, each filled once" },
                  caption: "Saving each small answer once turns billions of calls into a few hundred boxes.",
                }
              ),
              mkSteps(
                "How the table is laid out",
                "nova",
                [
                  "The table has `m + 1` rows and `n + 1` columns. Row 0 and column 0 stand for the empty word.",
                  "Row 0: turning nothing into the first `j` letters needs `j` inserts. So `dp[0][j] = j * insCost`.",
                  "Column 0: turning the first `i` letters into nothing needs `i` deletes. So `dp[i][0] = i * delCost`.",
                  "Every other box looks at three neighbours: diagonal for a match or substitute, top for a delete, and left for an insert. It keeps the cheapest.",
                  "The final answer sits in the bottom-right box, `dp[m][n]`.",
                ],
                {
                  prompt: "A is `ABC` and B is empty. The delete price is 5. What is `dp[3][0]`?",
                  options: ["15", "0", "3"],
                  answer: "15",
                  explain: "Column 0 means deleting every letter. Three deletes at 5 each make 15, as in the test `ABC -> empty`.",
                }
              ),
              mkCode("Building the table in weightedEditDP", "rex", [
                ["vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));", "Make a table with one extra row and one extra column for the empty word."],
                ["for (int i = 1; i <= m; i++) dp[i][0] = i * delCost;", "Column 0: delete all i letters."],
                ["for (int j = 1; j <= n; j++) dp[0][j] = j * insCost;", "Row 0: insert all j letters."],
                ["dp[i][j] = min(costDiag, min(costDel, costIns));", "Every other box keeps the cheapest of its three neighbours."],
              ]),
            ],
          },
          keyIdea: {
            summary: "DP saves each small answer in a table, so no small answer is ever worked out twice.",
            invariant: "dp[0][j] = j × insCost, dp[i][0] = i × delCost, and the answer is dp[m][n].",
            time: "5 min",
            space: "(m+1) × (n+1) table",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "One line fills row 0 with the wrong price. Click it.",
              lines: [
                "vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));",
                "for (int i = 1; i <= m; i++) dp[i][0] = i * delCost;",
                "for (int j = 1; j <= n; j++) dp[0][j] = j * delCost;",
                "for (int i = 1; i <= m; i++) for (int j = 1; j <= n; j++) { ... }",
              ],
              bugLine: 2,
              explain: "Row 0 starts from an empty word, so it needs inserts: `dp[0][j] = j * insCost`.",
            },
            {
              type: "mcq",
              prompt: "Which neighbour means deleting the letter `a[i - 1]`?",
              options: [
                "The top box, dp[i-1][j], plus delCost",
                "The left box, dp[i][j-1], plus delCost",
                "The diagonal box, dp[i-1][j-1], plus delCost",
                "The box below, dp[i+1][j]",
              ],
              answer: "The top box, dp[i-1][j], plus delCost",
              explain: "Moving up uses one less letter of A while B stays the same. That is a delete.",
            },
            {
              type: "truefalse",
              prompt: "For two 13-letter words, naive recursion made over 2 billion calls because it solves the same small pieces again and again.",
              answer: true,
              explain: "The benchmark counted 2,114,900,428 calls in 2.89 seconds. The DP finished in 0.499 microseconds.",
            },
            {
              type: "codeblocks",
              prompt: "Put the four stages of `weightedEditDP` in order.",
              tokens: [
                "Fill every box with the cheapest move",
                "Check the prices with validateCosts",
                "Walk back from dp[m][n] and reverse the steps",
                "Fill row 0 and column 0",
              ],
              answerTokens: [
                "Check the prices with validateCosts",
                "Fill row 0 and column 0",
                "Fill every box with the cheapest move",
                "Walk back from dp[m][n] and reverse the steps",
              ],
              explain: "This is the order inside `weightedEditDP`, lines 99 to 208 of edit_distance.cpp.",
            },
            {
              type: "predict",
              prompt: "Prices are (1,1,5), A is `cat` and B is `cut`. What numbers fill row 0?",
              options: ["0, 1, 2, 3", "0, 0, 0, 0", "0, 5, 10, 15", "3, 2, 1, 0"],
              answer: "0, 1, 2, 3",
              explain: "Row 0 turns an empty word into c, cu and cut by inserting. Each insert costs 1.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 2: INSIDE edit_distance.cpp ───────────────── */
    {
      id: "s2dp_u2",
      unitNum: 2,
      co: "Unit 2 · Code and C++ lab",
      title: "Unit 2 · Inside edit_distance.cpp",
      subtitle: "Safe prices, whole-number costs, the walk back, and your first live lab",
      guidebook: {
        overview:
          "The core code lives in `edit_distance.hpp` and `edit_distance.cpp`. It has no `cout` or `cin`, so the tests, the benchmarks and the CLI demo all call the same functions. `validateCosts` checks the prices before any table is built. After the table is filled, the code walks back from the last box to recover the edit steps.",
        keyPoints: [
          "`validateCosts` rejects any negative price, because add-and-remove loops would then look cheaper and cheaper.",
          "It also rejects any price above `MAX_SAFE_COST = 100000`.",
          "It works out `(lenA + lenB) * maxWeight` in 64-bit `long long` and rejects anything above 2,000,000,000, so no total can overflow an `int`.",
          "Costs are whole numbers (`int`), so the walk-back test `dp[i][j] == neighbour + cost` is always exact.",
          "The walk back checks the diagonal first, then the left box for an insert, then the top box for a delete.",
          "The steps are saved from the end, so `reverse` puts them in reading order.",
        ],
        blueprintLabel: "validateCosts and the walk back",
        blueprintCode: `// validateCosts (edit_distance.cpp, lines 32-49)
if (insCost < 0 || delCost < 0 || subCost < 0) throw invalid_argument(...);
if (insCost > MAX_SAFE_COST || delCost > MAX_SAFE_COST || subCost > MAX_SAFE_COST) throw invalid_argument(...);
long long worstCaseTotal = (long long)(lenA + lenB) * (long long)maxWeight;
if (worstCaseTotal > 2000000000LL) throw invalid_argument(...);

// Walk back (lines 141-193)
while (i > 0 || j > 0) {
    if (diagonal explains dp[i][j]) { save MATCH or SUBSTITUTE; i--; j--; continue; }
    if (j > 0 && dp[i][j] == dp[i][j - 1] + insCost) { save INSERT; j--; }
    else { save DELETE; i--; }
}
reverse(steps.begin(), steps.end());`,
        comparisonTable: {
          headers: ["Design choice", "Why", "What breaks without it"],
          rows: [
            ["Reject prices below 0", "A match at 0 stays the best choice", "Add-and-remove loops look cheaper and cheaper"],
            ["Cap prices at 100,000 and check in 64-bit", "Every total fits in an int", "A huge total wraps around to a wrong number"],
            ["Whole-number costs (int)", "Equality checks are exact", "With double, 0.1 + 0.2 is not exactly 0.3"],
            ["No cout inside the edit_distance files", "Tests, benchmarks and the demo share one core", "Printing gets mixed into timings and tests"],
          ],
        },
        labProblems: [
          "Solve the live lab `s2-dsa2-u2-code`: write `weightedEditCost`.",
          "Why does `validateCosts` cast to `long long` before it multiplies?",
        ],
      },
      lessons: [
        {
          id: "s2dp-u2-l1",
          title: "Safe prices and whole-number costs",
          subtitle: "validateCosts, and why the code uses int instead of double",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Count in paise, check at the gate",
            zeroPrereqTag: "Code safety",
            cards: [
              mkStory(
                "Sunita's billing app and the missing paisa",
                "byte",
                [
                  "Sunita runs a kirana store in Jaipur. Her nephew Karan writes a billing app that stores prices as decimals, like ₹0.10 and ₹0.20. The app then checks that the bill total equals ₹0.30.",
                  "The check fails. Inside a computer, 0.1 + 0.2 comes out as 0.30000000000000004, not exactly 0.3. Karan switches to whole paise, and 10 + 20 is exactly 30 every time.",
                  "Our project does the same. All costs are **whole numbers** (`int`), so the walk-back test `dp[i][j] == neighbour + cost` is always exact. Before any table is built, `validateCosts` rejects negative prices and any price above 100,000.",
                ],
                {
                  type: "compare",
                  left: { label: "Decimal prices (double)", value: "0.1 + 0.2 ≠ 0.3", sub: "Exact equality checks can fail" },
                  right: { label: "Whole numbers (int)", value: "10 + 20 = 30", sub: "Exact every time, checked by validateCosts" },
                  caption: "Whole-number costs keep every equality check in the walk back exact.",
                }
              ),
              mkSteps(
                "What validateCosts checks",
                "nova",
                [
                  "No negative prices. If any price is below 0, it throws `invalid_argument`.",
                  "No giant prices. Any price above `MAX_SAFE_COST = 100000` is rejected.",
                  "No overflow. It works out `(lenA + lenB) * maxWeight` in 64-bit `long long` and rejects anything above 2,000,000,000.",
                  "Why 2,000,000,000? The biggest `int` is 2,147,483,647, so every total stays safely below it.",
                  "No printing. `edit_distance.cpp` has no `cout`, so the tests, the benchmarks and the demo all reuse the same code.",
                ],
                {
                  prompt: "Why does line 45 cast to `long long` before multiplying?",
                  options: [
                    "Two big ints multiplied together can overflow before the check runs",
                    "long long uses less memory than int",
                    "C++ cannot compare an int with 2000000000",
                  ],
                  answer: "Two big ints multiplied together can overflow before the check runs",
                  explain: "An `int` times an `int` is worked out as an `int`. Casting first makes the multiply happen in 64 bits.",
                }
              ),
              mkCode("validateCosts in edit_distance.cpp, lines 32 to 49", "rex", [
                ["if (insCost < 0 || delCost < 0 || subCost < 0) throw invalid_argument(...);", "Stop at once if any price is negative."],
                ["if (insCost > MAX_SAFE_COST || ...) throw invalid_argument(...);", "Stop if any price is above 100,000."],
                ["long long worstCaseTotal = (long long)(lenA + lenB) * (long long)maxWeight;", "Work out the biggest possible total in 64 bits."],
                ["if (worstCaseTotal > 2000000000LL) throw invalid_argument(...);", "Stop if that total could overflow an int."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Costs are whole numbers checked by validateCosts, so every sum is exact and no total can overflow.",
            invariant: "Each price is from 0 to 100,000, and (m + n) × the biggest price is at most 2,000,000,000.",
            time: "5 min",
            space: "C++ safety",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "This version of the overflow check has a bug. Click the line.",
              lines: [
                "int maxWeight = max({insCost, delCost, subCost});",
                "long long worstCase = (lenA + lenB) * maxWeight;",
                "if (worstCase > 2000000000LL) throw invalid_argument(\"overflow\");",
              ],
              bugLine: 1,
              explain: "`(lenA + lenB) * maxWeight` is multiplied as an `int` first and can overflow. Cast to `long long` before multiplying.",
            },
            {
              type: "truefalse",
              prompt: "Using whole-number `int` costs instead of `double` keeps the equality checks in the walk back exact.",
              answer: true,
              explain: "Whole numbers add up exactly. Decimals like 0.1 and 0.2 can pick up tiny rounding errors.",
            },
            {
              type: "mcq",
              prompt: "Why is there no `cout` inside `edit_distance.cpp`?",
              options: [
                "So tests, benchmarks and the demo can reuse the same core",
                "Because C++17 removed cout",
                "Because cout makes vectors slower to allocate",
                "Because the benchmark cannot time strings",
              ],
              answer: "So tests, benchmarks and the demo can reuse the same core",
              explain: "The core only computes. Each caller decides what to print, so timings and tests stay clean.",
            },
            {
              type: "predict",
              prompt: "What does `weightedEditDP(\"ab\", \"cd\", -2, 1, 1)` do?",
              options: [
                "Throws invalid_argument before building the table",
                "Returns -4",
                "Returns 2",
                "Builds the table, then throws",
              ],
              answer: "Throws invalid_argument before building the table",
              explain: "`validateCosts` runs on line 103, before the table is made on line 106. The test suite checks the same rule with an insert price of -1.",
            },
          ],
        },
        {
          id: "s2dp-u2-l2",
          title: "Walking back to find the steps",
          subtitle: "How the code recovers the edit steps, and why it reverses them",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Retrace from the end, then flip the list",
            zeroPrereqTag: "Backtracking",
            cards: [
              mkStory(
                "Kavya retraces her walk to the temple",
                "byte",
                [
                  "Kavya walked from home to the Meenakshi temple in Madurai. On the way she passed a bus stop and a flower shop. Her grandmother asks her to describe the route.",
                  "Standing at the temple, Kavya can only remember it backwards: temple, flower shop, bus stop, home. So she writes the list from the end and flips it before reading it out.",
                  "The DP **walk back** does the same. It starts at the last box and steps to a neighbour that explains the number, saving one edit each time. For `cat` to `cut` with (1,1,5) it saves match t, insert u, delete a, match c. Then `reverse` flips it to match c, delete a, insert u, match t.",
                ],
                {
                  type: "compare",
                  left: { label: "Saved while walking back", value: "t, u, a, c", sub: "Match t, insert u, delete a, match c" },
                  right: { label: "After reverse()", value: "c, a, u, t", sub: "Match c, delete a, insert u, match t" },
                  caption: "The walk back saves the steps from the end, so the code flips them at the end.",
                }
              ),
              mkSteps(
                "The walk back, box by box (cat to cut, prices 1,1,5)",
                "nova",
                [
                  "Start at `dp[3][3] = 2`. The letters t and t match, so save match t and move diagonally to `dp[2][2]`.",
                  "At `dp[2][2] = 2`, the diagonal gives 0 + 5 = 5, which does not fit. The left box gives 1 + 1 = 2, so save insert u and move left.",
                  "At `dp[2][1] = 1`, the diagonal and the left box do not fit. The top box gives 0 + 1 = 1, so save delete a and move up.",
                  "At `dp[1][1] = 0`, c matches c. Save match c and stop at `dp[0][0]`.",
                  "The saved list runs backwards, so `reverse` flips it. Because insert is checked before delete, the forward script shows delete a before insert u.",
                ],
                {
                  prompt: "If the walk back checked delete before insert, what would the forward steps for `cat` to `cut` be?",
                  options: [
                    "Match c, insert u, delete a, match t",
                    "Match c, delete a, insert u, match t",
                    "Match c, substitute a with u, match t",
                  ],
                  answer: "Match c, insert u, delete a, match t",
                  explain: "Both orders cost 2. With delete checked first, delete a is saved before insert u, so after the flip it comes after insert u.",
                }
              ),
              mkCode("The walk back in edit_distance.cpp, lines 141 to 193", "rex", [
                ["if (dp[i][j] == dp[i - 1][j - 1] + stepCost) { ...; i--; j--; continue; }", "First try the diagonal: a match or a substitute."],
                ["if (j > 0 && dp[i][j] == dp[i][j - 1] + insCost) { ...; j--; }", "Next try the left box: an insert."],
                ["else { ...; i--; }", "Otherwise it must be the top box: a delete."],
                ["reverse(steps.begin(), steps.end());", "The steps were saved from the end, so flip them into reading order."],
              ]),
            ],
          },
          keyIdea: {
            summary: "The walk back starts at dp[m][n], picks a neighbour that explains each number, then reverses the saved steps.",
            invariant: "Check the diagonal, then insert, then delete. Reverse at the end.",
            time: "5 min",
            space: "At most m + n steps",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does the walk back check insert before delete?",
              options: [
                "After reverse, a tied delete then shows up before the insert",
                "Deleting uses more memory than inserting",
                "A vector can only be read backwards",
                "Insert is always cheaper than delete",
              ],
              answer: "After reverse, a tied delete then shows up before the insert",
              explain: "Steps are saved from the end. Checking insert first saves it earlier, so after the flip it comes later than the delete.",
            },
            {
              type: "truefalse",
              prompt: "For `cat` to `cut` with prices (1,1,5), the forward steps are match c, delete a, insert u, match t.",
              answer: true,
              explain: "The test called `Cost sensitivity flip` in test_suite.cpp checks that step 2 is a delete and step 3 is an insert.",
            },
            {
              type: "fillblank",
              prompt: "Finish the line that puts the saved steps into reading order.",
              codeBefore: "// steps were saved from (m, n) back to (0, 0)\n",
              codeAfter: "(steps.begin(), steps.end());",
              options: ["reverse", "sort", "unique", "swap"],
              answer: "reverse",
              explain: "`reverse` flips the list, so the first edit comes first.",
            },
            {
              type: "predict",
              prompt: "For `A` to `B` with prices (1,1,2), a substitute costs 2, and a delete plus an insert also costs 2. Which does the code pick?",
              options: ["Substitute A with B", "Delete A, then insert B", "Insert B, then delete A", "It throws an error"],
              answer: "Substitute A with B",
              explain: "The diagonal is checked first, and 0 + 2 = 2 fits. The test `deterministic tie prefers SUBSTITUTE` checks this.",
            },
          ],
        },
        {
          id: "s2-dsa2-u2-code",
          title: "Code lab: fill the weighted edit table",
          subtitle: "Write the real DP in C++17 and pass the cat to cut tests",
          xp: 35,
          vizId: null,
          keyIdea: {
            summary: "Build the (m+1) × (n+1) table and fill every box with the cheapest move.",
            invariant: "Column 0 is i × delCost, row 0 is j × insCost, then take the cheapest of three.",
            time: "6 min code",
            space: "Live C++17 judge",
          },
          challenges: [],
        },
      ],
    },

    /* ───────────────── UNIT 3: TWO ROWS AND THE REPLAY CHECK ───────────────── */
    {
      id: "s2dp_u3",
      unitNum: 3,
      co: "Unit 3 · Two rows and replay",
      title: "Unit 3 · Saving memory and checking the answer",
      subtitle: "Two-row DP, the price swap, and the replay checker, plus two live labs",
      guidebook: {
        overview:
          "When you only need the cost, two rows of the table are enough. At 4096 × 4096 that cuts memory from 64.44 MB to 32.01 KB. To keep the rows short, the code puts the shorter string along the row, and then it must swap the insert and delete prices too. Finally, `replayAndCheck` replays the edit steps on a fresh copy to prove they work.",
        keyPoints: [
          "Each new row reads only the row above it, so `spaceOptimizedDP` keeps just `prevRow` and `currRow`.",
          "`prevRow.swap(currRow)` swaps the two rows in O(1) time without copying any numbers.",
          "If `m < n`, the function calls itself with `(b, a)` and with `delCost` and `insCost` swapped.",
          "Swapping only the strings gives the wrong answer: `AB` to `ABCD` with (1,4,10) returns 8 instead of 2.",
          "In `replayAndCheck`, a match, a substitute and an insert each move the cursor forward by one.",
          "On a delete the cursor stays put, because `erase` slides the next letter into its spot.",
        ],
        blueprintLabel: "The swap rule, the row swap and the replay cursor",
        blueprintCode: `// spaceOptimizedDP (edit_distance.cpp, lines 230-232)
if (m < n) {
    return spaceOptimizedDP(b, a, delCost, insCost, subCost, memoryBytes, opsCount);
}

// End of each row (line 262)
prevRow.swap(currRow);

// replayAndCheck cursor rules (lines 299-313)
// DELETE: working.erase(cursor, 1);               cursor stays
// INSERT: working.insert(cursor, 1, step.toChar); cursor++;`,
        comparisonTable: {
          headers: ["Part", "Buggy version", "Correct version"],
          rows: [
            ["`spaceOptimizedDP` when m < n", "Swap the strings only: `AB` to `ABCD` gives 8", "Swap the strings and the two prices: gives 2"],
            ["Moving to the next row", "prevRow = currRow copies n + 1 numbers", "prevRow.swap(currRow) takes O(1) time"],
            ["replayAndCheck on a delete", "erase, then cursor++, skips the next letter", "erase, and the cursor stays put"],
          ],
        },
        labProblems: [
          "Solve the live lab `s2-dsa2-u3-code`: write `spaceOptimizedCost` so that both `AB` to `ABCD` and `ABCD` to `AB` pass.",
          "Solve the debug lab `s2-dsa2-u3-debug`: fix the two bugs in `replayCheckCost`.",
        ],
      },
      lessons: [
        {
          id: "s2dp-u3-l1",
          title: "Two rows and the price swap",
          subtitle: "Cutting memory to two rows, and the bug when strings are flipped",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Flip the job, flip the prices",
            zeroPrereqTag: "Space saving",
            cards: [
              mkStory(
                "Mr. Pillai's coach bills at the Kollam yard",
                "byte",
                [
                  "Mr. Pillai is a clerk at the Kollam railway yard. Each line of his cost sheet only needs the line above it, so he keeps just two sheets and reuses them. He writes the shorter train across the top to keep the sheets short.",
                  "The yard charges ₹1 to attach a coach and ₹4 to detach one. Adding coaches C and D to a two-coach train needs two attaches, so ₹2. But when he flipped the trains to keep the sheet short, he forgot to flip the prices and billed ₹8.",
                  "This is the **two-row DP**, `spaceOptimizedDP`. It keeps only `prevRow` and `currRow`, and at 4096 × 4096 that cuts memory from 64.44 MB to 32.01 KB. When `m < n` it swaps the strings and the insert and delete prices together, so `AB` to `ABCD` stays 2.",
                ],
                {
                  type: "compare",
                  left: { label: "Bug: swap the strings only", value: "Bill: ₹8", sub: "Pays the delete price 4 twice" },
                  right: { label: "Fix: swap strings and prices", value: "Bill: ₹2", sub: "Pays the insert price 1 twice" },
                  caption: "Turning A into B with (ins, del) costs the same as turning B into A with (del, ins).",
                }
              ),
              mkSteps(
                "How spaceOptimizedDP works",
                "nova",
                [
                  "If `m < n`, call `spaceOptimizedDP(b, a, delCost, insCost, ...)`. Now each row has `min(m, n) + 1` boxes.",
                  "Make two rows, `prevRow` and `currRow`. Fill row 0 with `prevRow[j] = j * insCost`.",
                  "For each row `i`, set `currRow[0] = i * delCost`. Fill the rest from `prevRow[j-1]`, `prevRow[j]` and `currRow[j-1]`.",
                  "Call `prevRow.swap(currRow)` at the end of each row. It takes O(1) time and copies nothing.",
                  "Return `prevRow[n]`. After the last swap, the finished row lives in `prevRow`.",
                ],
                {
                  prompt: "Why does the function return `prevRow[n]` and not `currRow[n]`?",
                  options: [
                    "The swap after the last row moves the finished row into prevRow",
                    "currRow is always empty",
                    "prevRow holds the first row of the table",
                  ],
                  answer: "The swap after the last row moves the finished row into prevRow",
                  explain: "Each row ends with `prevRow.swap(currRow)`. So after row `m`, its values sit in `prevRow`.",
                }
              ),
              mkCode("spaceOptimizedDP in edit_distance.cpp, lines 220 to 267", "rex", [
                ["if (m < n) return spaceOptimizedDP(b, a, delCost, insCost, subCost, ...);", "Flip the strings and swap the insert and delete prices together."],
                ["vector<int> prevRow(n + 1, 0); vector<int> currRow(n + 1, 0);", "Only two rows. At 4096 × 4096 they take 32.01 KB."],
                ["currRow[j] = min(costDiag, min(costDel, costIns));", "The diagonal and the top come from prevRow. The left comes from currRow."],
                ["prevRow.swap(currRow); ... return prevRow[n];", "Swap in O(1) time, and read the answer from prevRow at the end."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Two rows are enough for the cost. When m < n, swap the strings and the insert and delete prices together.",
            invariant: "A to B with (ins, del) costs the same as B to A with (del, ins).",
            time: "5 min",
            space: "O(min(m, n)) memory",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "This flip returns 8 instead of 2 for `AB` to `ABCD` with (1,4,10). Click the buggy line.",
              lines: [
                "int m = a.size(), n = b.size();",
                "if (m < n) {",
                "  return spaceOptimizedDP(b, a, insCost, delCost, subCost);",
                "}",
              ],
              bugLine: 2,
              explain: "Flipping the strings turns inserts into deletes. So the call must pass `delCost, insCost` in swapped order.",
            },
            {
              type: "mcq",
              prompt: "Why can't `spaceOptimizedDP` give you the edit steps?",
              options: [
                "It throws away old rows, and the walk back needs the whole table",
                "Vectors cannot store strings",
                "It only works on empty strings",
                "The swap deletes prevRow",
              ],
              answer: "It throws away old rows, and the walk back needs the whole table",
              explain: "The walk back reads boxes from every row. So the project scores with two rows and builds the full table once for the winner.",
            },
            {
              type: "truefalse",
              prompt: "If `m` is 0, the row loop never runs, but `prevRow[n]` still holds `n * insCost`.",
              answer: true,
              explain: "Row 0 is filled before the loop, so the answer is already there.",
            },
            {
              type: "fillblank",
              prompt: "Swap the two rows in O(1) time without copying.",
              codeBefore: "prevRow.",
              codeAfter: "(currRow);",
              options: ["swap", "push_back", "assign", "erase"],
              answer: "swap",
              explain: "`vector::swap` swaps the inner pointers, so no numbers are copied.",
            },
          ],
        },
        {
          id: "s2dp-u3-l2",
          title: "Replaying the steps to prove them",
          subtitle: "How replayAndCheck works, and why a delete keeps the cursor still",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Check the work on a fresh copy",
            zeroPrereqTag: "Independent check",
            cards: [
              mkStory(
                "Meera the proofreader and her pointing finger",
                "byte",
                [
                  "Meera checks proofs at a newspaper office in Kolkata. A junior hands her a fix list for the word \"cat\": keep c, delete a, add u, keep t. Each delete or add costs 1, and Meera applies the list herself on a fresh copy.",
                  "Her finger points at one letter at a time. When she deletes a, the t slides left under her finger. If she moved her finger on now, she would skip the t completely.",
                  "This is the project's **replay check**, `replayAndCheck`. It copies A into `working` and moves a `cursor`, and on a delete the cursor stays put. At the end it checks that the cursor reached the end, that `working` equals `cut`, and it adds up a total cost of 2.",
                ],
                {
                  type: "compare",
                  left: { label: "Buggy delete", value: "cursor++", sub: "Skips the letter that slid left" },
                  right: { label: "Correct delete", value: "Cursor stays", sub: "The next letter is already under it" },
                  caption: "At the end, the cursor must be at the end and working must equal B.",
                }
              ),
              mkSteps(
                "The four replay rules",
                "nova",
                [
                  "Match: the letter under the cursor must equal the step's letter, and the cost must be 0. Then `cursor++`.",
                  "Substitute: check the letter, change it to the new one and add `subCost`. Then `cursor++`.",
                  "Delete: check the letter, call `working.erase(cursor, 1)` and add `delCost`. The cursor does not move.",
                  "Insert: the cursor may sit at the very end. Call `working.insert(cursor, 1, c)`, add `insCost`, then `cursor++`.",
                  "At the end, `cursor` must equal `working.size()` and `working` must equal B.",
                ],
                {
                  prompt: "`working` is `ABCD`. The steps are match A, delete B, match C, match D. Where is the cursor just before match C?",
                  options: ["At index 1, where C slid after the delete", "At index 2", "At index 3"],
                  answer: "At index 1, where C slid after the delete",
                  explain: "After match A the cursor is at 1. Deleting B slides C into index 1, and the cursor stays there.",
                }
              ),
              mkCode("replayAndCheck in edit_distance.cpp, lines 272 to 328", "rex", [
                ["working.erase(cursor, 1);", "Delete: the next letter slides left into the cursor's spot, so there is no cursor++."],
                ["working.insert(cursor, 1, step.toChar); cursor++;", "Insert: this works even at the very end of the word."],
                ["if (cursor != (int)working.size()) return ReplayResult{false, ...};", "Fail if the steps stopped before the end."],
                ["if (working != b) return ReplayResult{false, ...};", "Fail if the final word is not B."],
              ]),
            ],
          },
          keyIdea: {
            summary: "replayAndCheck applies the steps to a fresh copy of A. A delete keeps the cursor still, and every other move steps it forward.",
            invariant: "At the end, cursor == working.size() and working == b.",
            time: "5 min",
            space: "Replay check",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "This delete branch makes valid scripts fail. Click the bug.",
              lines: [
                "} else if (step.op == \"DELETE\") {",
                "  if (cursor >= (int)working.size() || working[cursor] != step.fromChar) return false;",
                "  working.erase(cursor, 1);",
                "  cursor++;",
                "}",
              ],
              bugLine: 3,
              explain: "After `erase`, the next letter is already at `cursor`. Moving on skips it.",
            },
            {
              type: "truefalse",
              prompt: "An insert may happen when the cursor equals `working.size()`, which means at the very end.",
              answer: true,
              explain: "`AB` to `ABCD` adds C and D after the last letter. That is why insert checks `cursor <= working.size()`.",
            },
            {
              type: "mcq",
              prompt: "Why check `cursor == working.size()` as well as `working == b`?",
              options: [
                "A script that stops early can still leave working equal to b",
                "It frees the table's memory",
                "It turns int costs into double",
                "It makes the replay run faster",
              ],
              answer: "A script that stops early can still leave working equal to b",
              explain: "The test suite replays an empty script on `AB` to `AB`. The word already matches, but the cursor is at 0, so it fails.",
            },
            {
              type: "predict",
              prompt: "A buggy script for `cat` to `cut` is match c, delete a, insert u. It forgot match t. What does the replay say?",
              options: [
                "Fails: working is cut, but the steps stopped early",
                "Passes: working equals cut",
                "Fails: working is ct",
                "Passes with cost 0",
              ],
              answer: "Fails: working is cut, but the steps stopped early",
              explain: "After insert u, `working` is `cut` but the cursor is at 2 and the size is 3. So the replay reports that the steps stopped before the end.",
            },
          ],
        },
        {
          id: "s2-dsa2-u3-code",
          title: "Code lab: two rows with the price swap",
          subtitle: "Write spaceOptimizedCost so both the growing and shrinking tests pass",
          xp: 40,
          vizId: null,
          keyIdea: {
            summary: "Keep two rows, and flip the strings and the prices together when m < n.",
            invariant: "If m < n, call it again with (b, a, delCost, insCost, subCost).",
            time: "7 min code",
            space: "Live C++17 judge",
          },
          challenges: [],
        },
        {
          id: "s2-dsa2-u3-debug",
          title: "Debug lab: fix the replay checker",
          subtitle: "Reject negative prices and keep the cursor still after a delete",
          xp: 40,
          vizId: null,
          keyIdea: {
            summary: "Fix two bugs so valid scripts return their cost and bad ones return -1.",
            invariant: "Check the prices first, and never move the cursor after erase.",
            time: "6 min debug",
            space: "Live C++17 judge",
          },
          challenges: [],
        },
      ],
    },

    /* ───────────────── UNIT 4: BENCHMARKS AND THE VIVA ───────────────── */
    {
      id: "s2dp_u4",
      unitNum: 4,
      co: "Unit 4 · Benchmarks and viva",
      title: "Unit 4 · What the benchmarks showed",
      subtitle: "When naive wins, why two rows are faster, and the viva check",
      guidebook: {
        overview:
          "The project ran 26 tests and 58 benchmark runs on an Apple M4, and all of them passed. The square runs used prices (2,3,4), and the skewed runs used (1,4,10). The numbers hold two surprises where naive recursion beats the 2D DP. They also show that two rows save both memory and time.",
        keyPoints: [
          "Tiny words: at 1 × 1, naive took 0.0071 µs and the 2D DP took 0.0987 µs, so naive was 13.9 times faster.",
          "From 4 letters on, the 2D DP wins. At 13 × 13, naive needed 2.89 seconds and the DP needed 0.499 µs.",
          "Identical 512-letter words: naive needed only 513 calls and 0.30 µs, while the 2D DP took 238.07 µs.",
          "At 4096 × 4096, two rows cut memory from 64.44 MB to 32.01 KB, which is 2,061 times less.",
          "The two-row DP also took 10.7% less time there: 12.78 ms against 14.31 ms.",
          "The skewed runs, 4000 × 16 and 16 × 4000, used only 136 bytes each in the two-row DP.",
        ],
        blueprintLabel: "Key numbers from raw_results.csv (medians)",
        blueprintCode: `// Naive wins on tiny words (prices 2,3,4)
1 x 1        naive 0.0071 us     2D DP 0.0987 us    (13.9x)
4 x 4        naive 0.6642 us     2D DP 0.1870 us    (DP wins from here)
13 x 13      naive 2,887,269 us (2,114,900,428 calls)   2D DP 0.4992 us

// Naive wins on identical words
512 x 512    naive 0.3000 us (513 calls)   2D DP 238.0667 us   (794x)

// Two rows win on big words
4096 x 4096  2D DP 14,306 us, 67,567,644 B    two rows 12,779 us, 32,776 B
4000 x 16    2D DP 528,732 B                  two rows 136 B   (prices 1,4,10)`,
        comparisonTable: {
          headers: ["Case", "Naive recursion", "2D DP", "Two-row DP"],
          rows: [
            ["1 × 1, different letters", "0.0071 µs, fastest", "0.0987 µs, 144 B", "0.0434 µs, 16 B"],
            ["13 × 13, different letters", "2.89 s, 2.11 billion calls", "0.499 µs, 2,160 B", "0.181 µs, 112 B"],
            ["512 × 512, identical", "0.30 µs, 513 calls", "238.07 µs, 1.05 MB", "204.51 µs, 4.01 KB"],
            ["4096 × 4096, different letters", "Not run, far too slow", "14.31 ms, 64.44 MB", "12.78 ms, 32.01 KB"],
            ["4000 × 16, skewed", "Not run", "145.87 µs, 516.3 KB", "48.59 µs, 136 B"],
          ],
        },
        labProblems: [
          "Say out loud: when did naive recursion beat the 2D DP, and why?",
          "Run `./src/build/test_suite` and `./src/build/cli_demo cat cut 1 1 5`, then read the output line by line.",
        ],
      },
      lessons: [
        {
          id: "s2dp-u4-l1",
          title: "Benchmarks, surprises and limits",
          subtitle: "When naive wins, why two rows are faster, and what the model misses",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Real timings can surprise the theory",
            zeroPrereqTag: "Benchmarks",
            cards: [
              mkStory(
                "Dev walks to the chai stall but drives to work",
                "byte",
                [
                  "Dev lives in Bengaluru. The chai stall is 50 metres away, so he walks, because getting the car out would take longer. For his 12 km trip to the office, the car wins easily.",
                  "Our benchmark found the same thing. For 1-letter words, naive recursion took 0.0071 µs and the 2D DP took 0.0987 µs, because the DP first sets up its table. From 4 letters on, the DP wins.",
                  "This is **theory versus reality**: Big-O ignores setup costs. Naive also won on identical 512-letter words, 0.30 µs against 238.07 µs, because matching letters let it walk straight down. So the project trims matching starts and ends before running DP.",
                ],
                {
                  type: "compare",
                  left: { label: "1 × 1 words", value: "Naive 0.0071 µs", sub: "2D DP 0.0987 µs, setup costs more than the work" },
                  right: { label: "512 × 512 identical words", value: "Naive 0.30 µs", sub: "2D DP 238.07 µs, it still fills every box" },
                  caption: "Big-O shows the trend. Real timings also count setup work.",
                }
              ),
              mkSteps(
                "Every number you need for the viva",
                "nova",
                [
                  "Tests: `test_suite.cpp` passes 26 out of 26, across normal, boundary, adversarial and invalid cases.",
                  "Benchmarks: all 58 runs in `raw_results.csv` passed, on an Apple M4 with `-O2`.",
                  "Big words: at 4096 × 4096, two rows cut memory from 64.44 MB to 32.01 KB. That is about 2,061 times less.",
                  "The two rows also took 10.7% less time, 12.78 ms against 14.31 ms. They skip 4,097 row allocations and the 4,096-step walk back.",
                  "Limit: swapping two side-by-side letters, like `hte` to `the`, costs two edits, not one. The follow-up is Hirschberg's method, which rebuilds the steps in linear memory.",
                ],
                {
                  prompt: "Both DPs do the same Θ(m·n) work at 4096 × 4096. Why is the two-row version faster?",
                  options: [
                    "It sets up two small rows instead of 4,097, and skips the walk back",
                    "The compiler turns it into O(log n)",
                    "It skips half of the boxes",
                  ],
                  answer: "It sets up two small rows instead of 4,097, and skips the walk back",
                  explain: "Same Big-O, but far less memory to set up and touch. The two small rows also fit in the fast CPU cache.",
                }
              ),
              mkCode("Takeaways from benchmarks/results_summary.md", "rex", [
                ["1x1: naive 0.0071 us vs 2D DP 0.0987 us", "Naive is 13.9 times faster on tiny words. From 4 letters on, the DP wins."],
                ["512x512 identical: naive 0.3000 us (513 calls) vs 2D DP 238.07 us", "Naive is 794 times faster when every letter matches."],
                ["4096x4096: 64.44 MB vs 32.01 KB, 14.31 ms vs 12.78 ms", "Two rows use 2,061 times less memory and 10.7% less time."],
                ["4000x16 and 16x4000: 136 B in the two-row DP", "Flipping the strings and prices keeps the short side as the row."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Naive wins on tiny and identical words. Two rows win on big words, in memory and in time.",
            invariant: "The same Big-O can still mean different real speed.",
            time: "5 min",
            space: "Apple M4 results",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "When was naive recursion 794 times faster than the 2D DP?",
              options: [
                "On identical 512-letter words",
                "On different 13-letter words",
                "On different 4096-letter words",
                "Never",
              ],
              answer: "On identical 512-letter words",
              explain: "Every letter matches, so naive goes straight down in 513 calls. The 2D DP still fills all 262,144 inner boxes.",
            },
            {
              type: "fillblank",
              prompt: "From which word length did the 2D DP start beating naive recursion?",
              codeBefore: "const int CROSSOVER_N = ",
              codeAfter: "; // naive wins at 1, 2 and 3 letters",
              options: ["4", "1", "13", "64"],
              answer: "4",
              explain: "At 4 × 4, naive took 0.6642 µs and the 2D DP took 0.1870 µs.",
            },
            {
              type: "truefalse",
              prompt: "In this project, turning `hte` into `the` costs a single swap move.",
              answer: false,
              explain: "There is no swap move. With prices (1,1,1) it costs 2 substitutes. A one-move swap needs Damerau-Levenshtein distance.",
            },
            {
              type: "matchpairs",
              prompt: "Match each stage of the recommended pipeline to its job.",
              pairs: [
                ["Trim matching ends", "Removes letters that already match at the start and end"],
                ["spaceOptimizedDP", "Scores many candidates using little memory"],
                ["weightedEditDP", "Builds the edit steps once for the best match"],
                ["Hirschberg (future work)", "Edit steps in linear memory, at about twice the time"],
              ],
              explain: "Cheap steps come first, and the full table runs only once. Hirschberg is the follow-up experiment.",
            },
          ],
        },
        {
          id: "s2-dsa2-project",
          title: "Project workspace: the whole codebase",
          subtitle: "Read every file, run the real test suite, then fix 7 broken versions",
          workspaceId: "dsa2-string-transform",
          xp: 60,
          vizId: null,
          keyIdea: {
            summary: "All six project files in one window: edit any of them, build, and run the 26 real checks.",
            invariant: "A mission is cleared only when the real test suite reports 0 failures.",
            time: "15-40 min",
            space: "Live multi-file C++17 build",
          },
          challenges: [],
        },
        {
          id: "s2dp-u4-boss",
          title: "Boss check: the full viva",
          subtitle: "One last check on prices, the walk back, two rows, replay and benchmarks",
          kind: "boss",
          xp: 50,
          vizId: null,
          fromScratch: null,
          keyIdea: {
            summary: "You can explain the DP, the code, the checks and the benchmark numbers.",
            invariant: "Whole-number DP, the price swap, and an independent replay check.",
            time: "6 min check",
            space: "20 marks ready",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "The examiner asks: did naive recursion ever beat your 2D DP?",
              options: [
                "Yes, on 1 to 3 letter words and on identical 512-letter words",
                "No, the 2D DP won every run",
                "Only on 4096-letter words",
                "Only when the prices were negative",
              ],
              answer: "Yes, on 1 to 3 letter words and on identical 512-letter words",
              explain: "At 1 × 1 naive was 13.9 times faster. On identical 512-letter words it was 794 times faster.",
            },
            {
              type: "fillblank",
              prompt: "At 4096 × 4096, memory fell from 64.44 MB to 32.01 KB. By how many times?",
              codeBefore: "const double MEM_REDUCTION_X = ",
              codeAfter: "; // and 10.7% less time",
              options: ["2061.5", "10.7", "794.0", "13.9"],
              answer: "2061.5",
              explain: "67,567,644 bytes divided by 32,776 bytes is about 2,061.5.",
            },
            {
              type: "truefalse",
              prompt: "For test pairs of 10 letters or fewer, `verifyAllMethods` also checks the answer against naive recursion.",
              answer: true,
              explain: "It compares the 2D DP, the two-row DP and the replay check. For small pairs it also asks the naive oracle.",
            },
            {
              type: "matchpairs",
              prompt: "Match each command or file to what it shows the examiner.",
              pairs: [
                ["./src/build/cli_demo cat cut 1 1 5", "Unit cost 1 against weighted cost 2"],
                ["./src/build/test_suite", "26 passed, 0 failed"],
                ["benchmarks/raw_results.csv", "58 benchmark runs, all marked PASS"],
                ["01-algorithm-design-doc.md", "Four invariants and the cat to cut table"],
              ],
              explain: "Each part of the 20 marks has proof you can run or open.",
            },
          ],
        },
      ],
    },
  ],
};

export const S2_DSA2_QUIZ = [
  { q: "What does weighted edit distance add to classic Levenshtein distance?", o: ["A separate price for insert, delete and substitute", "A fourth move that swaps two letters", "Support for decimal prices only", "A faster way to sort strings"], c: "A" },
  { q: "With prices (ins 1, del 1, sub 5), what does cat to cut cost?", o: ["1", "5", "2", "6"], c: "C" },
  { q: "With prices (ins 1, del 4, sub 10), what do AB to ABCD and ABCD to AB cost?", o: ["2 and 2", "8 and 2", "10 and 10", "2 and 8"], c: "D" },
  { q: "What does dp[i][j] store?", o: ["The cheapest cost from the first i letters of A to the first j of B", "The number of letters that match", "The memory used so far", "The position of the last substitute"], c: "A" },
  { q: "What are the base cases of the table?", o: ["Row 0 and column 0 are all zeros", "dp[0][j] = j × insCost and dp[i][0] = i × delCost", "dp[0][j] = j × delCost and dp[i][0] = i × insCost", "dp[i][0] = i + 1"], c: "B" },
  { q: "Why does validateCosts reject negative prices?", o: ["Add-and-remove loops would look cheaper and cheaper", "C++ cannot store negative numbers", "Negative prices make the table bigger", "Only doubles can be negative"], c: "A" },
  { q: "Why cast to long long before multiplying (lenA + lenB) by maxWeight?", o: ["long long is faster than int", "The int multiply could overflow before the check runs", "Strings need long long lengths", "It saves memory"], c: "B" },
  { q: "Why does the project use int costs instead of double?", o: ["double cannot store 1.0", "int uses more memory", "Whole numbers keep the walk-back equality checks exact", "The min function does not work on double"], c: "C" },
  { q: "Why is there no cout inside edit_distance.cpp?", o: ["To make the program smaller", "Because C++17 removed cout", "Because cout breaks vectors", "So tests, benchmarks and the demo can all reuse the core"], c: "D" },
  { q: "In the walk back, in what order are the moves checked?", o: ["Diagonal, then insert, then delete", "Delete, then insert, then diagonal", "Insert, then diagonal, then delete", "All three at random"], c: "A" },
  { q: "For A to B with prices (1,1,2), which step does the code choose?", o: ["Delete A, then insert B", "Substitute A with B", "Insert B, then delete A", "It throws an error"], c: "B" },
  { q: "What goes wrong if spaceOptimizedDP swaps only the strings when m < n?", o: ["It crashes on empty strings", "It uses more memory", "AB to ABCD with (1,4,10) returns 8 instead of 2", "It returns the steps in reverse"], c: "C" },
  { q: "How much memory does spaceOptimizedDP need?", o: ["A full (m+1) × (n+1) table", "A call stack of depth m + n", "A linked list of edits", "Two rows of length min(m, n) + 1"], c: "D" },
  { q: "In replayAndCheck, what happens to the cursor on a delete?", o: ["It stays put, because the next letter slides into its spot", "It moves forward by one", "It moves back by one", "It jumps to the end"], c: "A" },
  { q: "Why must the replay end with the cursor equal to working.size()?", o: ["To free the table memory", "So a script that stops early is caught", "To turn costs into decimals", "To make the replay faster"], c: "B" },
  { q: "When did naive recursion beat the 2D DP?", o: ["Never", "Only on 4096-letter words", "On 1 to 3 letter words and on identical 512-letter words", "Only with negative prices"], c: "C" },
  { q: "How many calls did naive recursion make for two different 13-letter words?", o: ["169", "513", "196", "2,114,900,428"], c: "D" },
  { q: "At 4096 × 4096, what did the two-row DP save?", o: ["Memory fell from 64.44 MB to 32.01 KB, and time fell 10.7%", "Memory doubled but time halved", "Nothing, it was slower", "Only 10% of the memory"], c: "A" },
  { q: "How much memory did the two-row DP use for both 4000 × 16 and 16 × 4000?", o: ["516.3 KB", "136 bytes", "64 MB", "0 bytes"], c: "B" },
  { q: "What is the main limit of this model?", o: ["It cannot handle empty strings", "It needs decimal prices", "Swapping two side-by-side letters costs two edits, not one", "It only works on lowercase letters"], c: "C" },
];

export const S2_DSA2_MODULE_CARDS = [
  ["S2DP · Unit 1 Prices", "What is weighted edit distance?", "The cheapest way to turn one string into another when insert, delete and substitute each have their own price."],
  ["S2DP · Unit 1 Prices", "How do prices (1,1,5) change cat to cut?", "With (1,1,1) it costs 1, one substitute. With (1,1,5) it costs 2: delete a, then insert u."],
  ["S2DP · Unit 1 Prices", "Why do AB to ABCD and ABCD to AB differ with (1,4,10)?", "Growing needs two inserts at 1 each, so 2. Shrinking needs two deletes at 4 each, so 8."],
  ["S2DP · Unit 1 Table", "What does dp[i][j] mean?", "The cheapest cost to turn the first i letters of A into the first j letters of B."],
  ["S2DP · Unit 1 Table", "What are the base cases?", "Row 0 is dp[0][j] = j × insCost. Column 0 is dp[i][0] = i × delCost."],
  ["S2DP · Unit 1 Table", "Which neighbour means which move?", "The diagonal is a match or substitute, the top is a delete, and the left is an insert. Keep the cheapest."],
  ["S2DP · Unit 2 Code", "What does validateCosts check?", "No negative prices, no price above 100,000, and (m + n) × the biggest price at most 2,000,000,000."],
  ["S2DP · Unit 2 Code", "Why int costs and not double?", "Whole numbers add up exactly. With double, 0.1 + 0.2 is not exactly 0.3, so equality checks can fail."],
  ["S2DP · Unit 2 Code", "Why is there no cout in edit_distance.cpp?", "The core only computes, so the tests, the benchmarks and the CLI demo can all reuse it."],
  ["S2DP · Unit 2 Walk back", "How does the walk back work?", "Start at dp[m][n]. Check the diagonal, then insert, then delete. Save each step, then reverse the list."],
  ["S2DP · Unit 2 Walk back", "Why check insert before delete?", "After reverse, a tied delete then appears before the insert in the forward script."],
  ["S2DP · Unit 3 Two rows", "Why are two rows enough for the cost?", "Each row only reads the row above it. Older rows are never needed again."],
  ["S2DP · Unit 3 Two rows", "What must you swap when m < n?", "Both the strings and the insert and delete prices. Otherwise AB to ABCD with (1,4,10) gives 8, not 2."],
  ["S2DP · Unit 3 Replay", "Why does the cursor stay put on a delete?", "erase slides the next letter into the cursor's spot. Moving on would skip it."],
  ["S2DP · Unit 3 Replay", "Why may an insert happen at cursor == working.size()?", "Adding letters at the very end, like AB to ABCD, inserts after the last letter."],
  ["S2DP · Unit 4 Benchmarks", "When does naive beat the 2D DP on tiny words?", "At 1 to 3 letters. At 1 × 1, naive took 0.0071 µs and the 2D DP 0.0987 µs. From 4 letters on, DP wins."],
  ["S2DP · Unit 4 Benchmarks", "Why was naive 794 times faster on identical 512-letter words?", "Every letter matches, so it goes straight down in 513 calls. The 2D DP still fills every box."],
  ["S2DP · Unit 4 Benchmarks", "What did two rows save at 4096 × 4096?", "Memory fell from 64.44 MB to 32.01 KB, and time fell from 14.31 ms to 12.78 ms."],
  ["S2DP · Unit 4 Limits", "What is the main limit of the model?", "Swapping two side-by-side letters, like hte to the, costs two edits. Damerau-Levenshtein adds a swap move."],
  ["S2DP · Unit 4 Follow-up", "What is the follow-up experiment?", "Hirschberg's method: the full edit steps in linear memory, at about twice the time of the 2D DP."],
];

export const S2_DSA2_MIXED_BLITZ = {
  id: "s2_dsa2-blitz",
  title: "DSA II · String Transform Viva Blitz",
  subtitle: "Eight mixed questions from prices, code, two rows, replay and benchmarks",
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
