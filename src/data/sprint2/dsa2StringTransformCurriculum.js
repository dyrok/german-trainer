/**
 * Sem 3 Sprint 2 · DSA II · Minimum-Cost String Transformation (Case Study #148)
 * Weighted edit distance from zero: costs for insert, delete and substitute, the DP table,
 * the walk back, two-row DP, the replay check, 3 live C++17 labs and the Apple M4 benchmarks.
 *
 * Source: /Users/ns/code/final-sem3-sprint2/dsa-ii-min-cost-string-transform/
 * Every DP table and edit script in this file was re-checked by compiling src/ with
 * g++ -std=c++17 -O2 (tests.cpp: 30 passed, 0 failed). Benchmark numbers are the
 * medians in src/results.csv (87 rows, all PASS).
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
    /* ───────────────── UNIT 1: COSTS AND THE DP TABLE ───────────────── */
    {
      id: "s2dp_u1",
      unitNum: 1,
      co: "Unit 1 · From zero",
      title: "Unit 1 · Why edits have prices",
      subtitle: "Weighted edit distance, the DP table, and its first row and column",
      guidebook: {
        overview:
          "Edit distance is the cheapest way to turn one word into another using three edits: insert, delete and substitute. Classic Levenshtein distance charges 1 for every edit. Case Study #148 gives each edit its own cost, `(ins, del, sub)`, because some mistakes are riskier than others. Dynamic programming finds the cheapest plan by filling a table of small answers.",
        keyPoints: [
          "Insert adds a letter, delete removes a letter, and substitute swaps one letter for another.",
          "A match keeps a letter that is already right, and it always costs 0.",
          "With costs (1,1,1), `cat` to `cut` costs 1: substitute a with u.",
          "With costs (1,1,5), the same job costs 2: delete a for 1, then insert u for 1.",
          "`dp[i][j]` is the cheapest cost to turn the first `i` letters of A into the first `j` letters of B.",
          "Row 0 is `j * ins` because you start empty and insert. Column 0 is `i * del` because you delete everything.",
        ],
        blueprintLabel: "The base cases and the recurrence in fullDP",
        blueprintCode: `// Base cases (edit_distance.cpp, fullDP, lines 55-56)
for (int i = 1; i <= m; i++) dp[i][0] = i * del;   // turn i letters into "" by deleting
for (int j = 1; j <= n; j++) dp[0][j] = j * ins;   // turn "" into j letters by inserting

// Every other box (lines 59 and 61)
int diag = dp[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : sub);  // match or substitute
dp[i][j] = min(min(diag, dp[i - 1][j] + del), dp[i][j - 1] + ins);  // top = delete, left = insert`,
        comparisonTable: {
          headers: ["Pair and costs (ins, del, sub)", "Unit cost (1,1,1)", "Weighted cost", "What it shows"],
          rows: [
            ["`cat` to `cut`, (1,1,5)", "1, one substitute", "2, delete a and insert u", "A costly substitute is avoided"],
            ["`AB` to `ABCD`, (1,4,10)", "2", "2, two inserts at 1 each", "Growing is cheap here"],
            ["`ABCD` to `AB`, (1,4,10)", "2", "8, two deletes at 4 each", "Shrinking costs four times more"],
            ["`cofee` to `coffee`, (4,1,2)", "1", "4, one insert at 4", "Same plan, real price"],
          ],
        },
        labProblems: [
          "Draw the 4 by 4 table for `cat` to `cut` with costs (1,1,5). What is in the bottom-right box?",
          "Why does `AB` to `ABCD` cost 2 but `ABCD` to `AB` cost 8 with costs (1,4,10)?",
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
                  "This is **weighted edit distance**: insert, delete and substitute each have their own cost. With equal costs (1,1,1), the project's `cat` to `cut` costs 1, one substitute. With costs (1,1,5), it costs 2: delete a, then insert u.",
                ],
                {
                  type: "compare",
                  left: { label: "Equal costs (1,1,1)", value: "Cost 1", sub: "Substitute a with u" },
                  right: { label: "Costly substitute (1,1,5)", value: "Cost 2", sub: "Delete a, then insert u" },
                  caption: "When a substitute costs 5, a delete and an insert at 1 each are cheaper.",
                }
              ),
              mkSteps(
                "The four moves and their costs",
                "nova",
                [
                  "Match: the letters are already the same, so you keep it. A match always costs 0.",
                  "Substitute: swap one letter for another, like a into u. It costs `sub`.",
                  "Delete: remove a letter from the old word. It costs `del`.",
                  "Insert: add a letter that the new word needs. It costs `ins`.",
                  "The cheapest plan depends on the costs. With (1,1,5), one substitute at 5 loses to a delete plus an insert at 1 + 1 = 2.",
                ],
                {
                  prompt: "Costs are (ins 1, del 4, sub 10). What do `AB` to `ABCD` and `ABCD` to `AB` cost?",
                  options: ["2 and 8", "2 and 2", "8 and 2"],
                  answer: "2 and 8",
                  explain: "Growing needs two inserts at 1 each, so 2. Shrinking needs two deletes at 4 each, so 8.",
                }
              ),
              mkCode("The cat to cut checks in tests.cpp", "rex", [
                ["testPair(\"cat\", \"cut\", 1, 1, 1, 1, \"MSM\");", "Equal costs (1,1,1): cost 1, with the path M S M: match c, substitute a, match t."],
                ["testPair(\"cat\", \"cut\", 1, 1, 5, 2, \"MDIM\");", "A substitute now costs 5, so the path flips to M D I M: match c, delete a, insert u, match t. Cost 2."],
                ["testPair(\"AB\", \"ABCD\", 1, 4, 10, 2, \"MMII\");", "Growing `AB` to `ABCD` with insert cost 1 must cost 2."],
                ["testPair(\"ABCD\", \"AB\", 1, 4, 10, 8, \"MMDD\");", "Shrinking `ABCD` to `AB` with delete cost 4 must cost 8."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Each edit can have its own cost, and the cheapest plan changes when the costs change.",
            invariant: "A match costs 0. Insert, delete and substitute cost ins, del and sub.",
            time: "5 min",
            space: "Weighted cost",
          },
          challenges: [
            {
              type: "predict",
              prompt: "Costs are (ins 1, del 1, sub 5). What is the cheapest cost to turn `cat` into `cut`?",
              options: ["1", "2", "5", "6"],
              answer: "2",
              explain: "Delete a for 1 and insert u for 1. That makes 2, which is cheaper than one substitute at 5.",
            },
            {
              type: "truefalse",
              prompt: "With costs (ins 1, del 4, sub 10), turning A into B always costs the same as turning B into A.",
              answer: false,
              explain: "One direction uses inserts and the other uses deletes. `AB` to `ABCD` costs 2, but `ABCD` to `AB` costs 8.",
            },
            {
              type: "mcq",
              prompt: "Costs are (ins 2, del 5, sub 4). Which plan wins for `cat` to `cut`?",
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
              prompt: "Match each move to its cost.",
              pairs: [
                ["Match", "Always 0"],
                ["Substitute", "sub"],
                ["Delete", "del"],
                ["Insert", "ins"],
              ],
              explain: "A match keeps a letter that is already right, so it is free. Each other move has its own cost.",
            },
            {
              type: "fillblank",
              prompt: "Finish the diagonal step: same letters are free, different letters pay the substitute cost.",
              codeBefore: "int diag = dp[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : ",
              codeAfter: ");",
              options: ["sub", "del", "ins", "1"],
              answer: "sub",
              explain: "Different letters on the diagonal mean a substitute, so they pay `sub`.",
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
                  "Our naive recursion is like Aarav. At every mismatch it tries three moves, and it solves the same small piece again and again. For two 13-letter words with nothing in common it made 2,114,900,428 calls and took 3.24 seconds.",
                  "**Dynamic programming** is Diya's chart. Box `dp[i][j]` stores the cheapest cost to turn the first `i` letters of A into the first `j` letters of B. For 13 letters the chart has 14 × 14 = 196 boxes, and the project's full table finished in 0.45 microseconds.",
                ],
                {
                  type: "compare",
                  left: { label: "Naive recursion, 13 letters", value: "3.24 seconds", sub: "2,114,900,428 calls" },
                  right: { label: "DP table, 13 letters", value: "0.45 µs", sub: "196 boxes, each filled once" },
                  caption: "Saving each small answer once turns billions of calls into a few hundred boxes.",
                }
              ),
              mkSteps(
                "How the table is laid out",
                "nova",
                [
                  "The table has `m + 1` rows and `n + 1` columns. Row 0 and column 0 stand for the empty word.",
                  "Row 0: turning nothing into the first `j` letters needs `j` inserts. So `dp[0][j] = j * ins`.",
                  "Column 0: turning the first `i` letters into nothing needs `i` deletes. So `dp[i][0] = i * del`.",
                  "Every other box looks at three neighbours: diagonal for a match or substitute, top for a delete, and left for an insert. It keeps the cheapest.",
                  "The final answer sits in the bottom-right box, `dp[m][n]`.",
                ],
                {
                  prompt: "A is `abc` and B is empty. The delete cost is 5. What is `dp[3][0]`?",
                  options: ["15", "0", "3"],
                  answer: "15",
                  explain: "Column 0 means deleting every letter. Three deletes at 5 each make 15, as in the test `abc -> empty` with costs (2,5,4).",
                }
              ),
              mkCode("Building the table in fullDP", "rex", [
                ["vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));", "Make a table with one extra row and one extra column for the empty word."],
                ["for (int i = 1; i <= m; i++) dp[i][0] = i * del;", "Column 0: delete all i letters."],
                ["for (int j = 1; j <= n; j++) dp[0][j] = j * ins;", "Row 0: insert all j letters."],
                ["dp[i][j] = min(min(diag, dp[i - 1][j] + del), dp[i][j - 1] + ins);", "Every other box keeps the cheapest of its three neighbours."],
              ]),
            ],
          },
          keyIdea: {
            summary: "DP saves each small answer in a table, so no small answer is ever worked out twice.",
            invariant: "dp[0][j] = j × ins, dp[i][0] = i × del, and the answer is dp[m][n].",
            time: "5 min",
            space: "(m+1) × (n+1) table",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "One line fills row 0 with the wrong cost. Click it.",
              lines: [
                "vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));",
                "for (int i = 1; i <= m; i++) dp[i][0] = i * del;",
                "for (int j = 1; j <= n; j++) dp[0][j] = j * del;",
                "for (int i = 1; i <= m; i++) for (int j = 1; j <= n; j++) { ... }",
              ],
              bugLine: 2,
              explain: "Row 0 starts from an empty word, so it needs inserts: `dp[0][j] = j * ins`.",
            },
            {
              type: "mcq",
              prompt: "Which neighbour means deleting the letter `a[i - 1]`?",
              options: [
                "The top box, dp[i-1][j], plus del",
                "The left box, dp[i][j-1], plus del",
                "The diagonal box, dp[i-1][j-1], plus del",
                "The box below, dp[i+1][j]",
              ],
              answer: "The top box, dp[i-1][j], plus del",
              explain: "Moving up uses one less letter of A while B stays the same. That is a delete.",
            },
            {
              type: "truefalse",
              prompt: "For two 13-letter words, naive recursion made over 2 billion calls because it solves the same small pieces again and again.",
              answer: true,
              explain: "The benchmark counted 2,114,900,428 calls in 3.24 seconds. The full table finished in 0.45 µs.",
            },
            {
              type: "codeblocks",
              prompt: "Put the four stages of `fullDP` in order.",
              tokens: [
                "Fill every box with the cheapest move",
                "Check the input with validInput",
                "Walk back from dp[m][n] and reverse the steps",
                "Fill row 0 and column 0",
              ],
              answerTokens: [
                "Check the input with validInput",
                "Fill row 0 and column 0",
                "Fill every box with the cheapest move",
                "Walk back from dp[m][n] and reverse the steps",
              ],
              explain: "This is the order inside `fullDP`, lines 50 to 79 of edit_distance.cpp.",
            },
            {
              type: "predict",
              prompt: "Costs are (1,1,5), A is `cat` and B is `cut`. What numbers fill row 0?",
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
      subtitle: "Safe input, whole-number costs, the walk back, and your first live lab",
      guidebook: {
        overview:
          "The core code lives in `edit_distance.h` and `edit_distance.cpp`. It prints nothing, so `main.cpp`, `tests.cpp` and `benchmark.cpp` all call the same functions. `validInput` checks the strings and the costs before any table is built, and every method returns -1 for bad input. After the table is filled, the code walks back from the last box to recover the edit steps.",
        keyPoints: [
          "`validInput` rejects any negative cost. With costs of 0 or more, keeping an equal letter is never worse, and the walk back relies on that.",
          "It also rejects any cost above `MAX_COST = 100000` and any string longer than `MAX_LEN = 10000`.",
          "The worst total is 10,000 × 100,000 + 10,000 × 100,000 = 2,000,000,000, which still fits in a 32-bit `int`.",
          "Costs are whole numbers (`int`), so the walk-back test `dp[i][j] == dp[i][j - 1] + ins` is always exact.",
          "`main.cpp` reads each cost from text with `readCost`, which rejects things like `abc`, `1.5` and an empty string.",
          "The walk back keeps an equal letter first, then tries substitute, then insert, then delete.",
          "The steps are saved from the end, so `reverse` puts them in reading order.",
        ],
        blueprintLabel: "validInput and the walk back",
        blueprintCode: `// validInput (edit_distance.cpp, lines 13-17)
if ((int)a.size() > MAX_LEN || (int)b.size() > MAX_LEN) return false;
if (ins < 0 || del < 0 || sub < 0) return false;
return ins <= MAX_COST && del <= MAX_COST && sub <= MAX_COST;

// The walk back in fullDP (lines 67-77)
while (i > 0 || j > 0) {
    char type = 'D';
    if (i > 0 && j > 0 && a[i - 1] == b[j - 1]) type = 'M';
    else if (i > 0 && j > 0 && dp[i][j] == dp[i - 1][j - 1] + sub) type = 'S';
    else if (j > 0 && dp[i][j] == dp[i][j - 1] + ins) type = 'I';
    edits.push_back({type, type == 'I' ? '-' : a[i - 1], type == 'D' ? '-' : b[j - 1]});
    if (type != 'I') i--;
    if (type != 'D') j--;
}
reverse(edits.begin(), edits.end());`,
        comparisonTable: {
          headers: ["Design choice", "Why", "What breaks without it"],
          rows: [
            ["Reject costs below 0", "Keeping an equal letter stays the best choice", "The match-first rule in the walk back is no longer safe"],
            ["Cap costs at 100,000 and strings at 10,000", "Every total fits in an int, at most 2,000,000,000", "A huge total wraps around to a wrong number"],
            ["Whole-number costs (int)", "Equality checks are exact", "With double, 0.1 + 0.2 is not exactly 0.3"],
            ["Nothing is printed in edit_distance.cpp", "main, tests and benchmark share one core", "Printing gets mixed into timings and tests"],
          ],
        },
        labProblems: [
          "Solve the live lab `s2-dsa2-u2-code`: write `tableCost`.",
          "Why do a limit of 10,000 letters and a limit of 100,000 per cost keep every total inside an int?",
        ],
      },
      lessons: [
        {
          id: "s2dp-u2-l1",
          title: "Safe input and whole-number costs",
          subtitle: "validInput, and why the code uses int instead of double",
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
                  "Our project does the same. All costs are **whole numbers** (`int`), so the walk-back test `dp[i][j] == dp[i][j - 1] + ins` is always exact. Before any table is built, `validInput` rejects negative costs, costs above 100,000 and strings longer than 10,000 letters, and the methods return -1.",
                ],
                {
                  type: "compare",
                  left: { label: "Decimal costs (double)", value: "0.1 + 0.2 ≠ 0.3", sub: "Exact equality checks can fail" },
                  right: { label: "Whole numbers (int)", value: "10 + 20 = 30", sub: "Exact every time, and validInput keeps them small" },
                  caption: "Whole-number costs keep every equality check in the walk back exact.",
                }
              ),
              mkSteps(
                "What validInput checks",
                "nova",
                [
                  "Short strings: both A and B must be at most `MAX_LEN = 10000` letters.",
                  "No negative costs. If `ins`, `del` or `sub` is below 0, it returns false.",
                  "No giant costs. Any cost above `MAX_COST = 100000` is rejected.",
                  "Why those two limits? The worst total is 10,000 × 100,000 + 10,000 × 100,000 = 2,000,000,000. The biggest `int` is 2,147,483,647, so every total fits.",
                  "Bad input gives -1 from `naiveCost`, `fullDP` and `twoRowDP`. Nothing is printed in `edit_distance.cpp`: `main.cpp` prints the error message.",
                ],
                {
                  prompt: "Why does the project limit strings to 10,000 letters and each cost to 100,000?",
                  options: [
                    "So the biggest possible total, 2,000,000,000, still fits in an int",
                    "Because C++ cannot store a longer string",
                    "So the table fits on the screen",
                  ],
                  answer: "So the biggest possible total, 2,000,000,000, still fits in an int",
                  explain: "10,000 letters at 100,000 each, for both the deletes and the inserts, adds up to 2,000,000,000. The biggest int is 2,147,483,647.",
                }
              ),
              mkCode("validInput and readCost in edit_distance.cpp", "rex", [
                ["if ((int)a.size() > MAX_LEN || (int)b.size() > MAX_LEN) return false;", "Stop at once if either string is longer than 10,000 letters."],
                ["if (ins < 0 || del < 0 || sub < 0) return false;", "Stop if any cost is negative."],
                ["return ins <= MAX_COST && del <= MAX_COST && sub <= MAX_COST;", "Every cost must be at most 100,000."],
                ["if (!validInput(a, b, ins, del, sub)) return -1;", "Every method checks first, and returns -1 on bad input."],
                ["if (text.empty() || text.size() > 7) return false;", "readCost, used by main.cpp: 7 digits can never overflow an int."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Costs are whole numbers checked by validInput, so every sum is exact and no total can overflow.",
            invariant: "Each cost is from 0 to 100,000 and each string is at most 10,000 letters, so a total is at most 2,000,000,000.",
            time: "5 min",
            space: "C++ safety",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "This version of validInput lets a bad cost through. Click the line.",
              lines: [
                "if ((int)a.size() > MAX_LEN || (int)b.size() > MAX_LEN) return false;",
                "if (ins < 0 || del < 0) return false;",
                "return ins <= MAX_COST && del <= MAX_COST && sub <= MAX_COST;",
              ],
              bugLine: 1,
              explain: "`sub` is never checked for being negative. The real line is `if (ins < 0 || del < 0 || sub < 0) return false;`.",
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
                "So main.cpp, tests.cpp and benchmark.cpp can reuse the same core",
                "Because C++17 removed cout",
                "Because cout makes vectors slower to allocate",
                "Because the benchmark cannot time strings",
              ],
              answer: "So main.cpp, tests.cpp and benchmark.cpp can reuse the same core",
              explain: "The core only computes. Each caller decides what to print, so timings and tests stay clean.",
            },
            {
              type: "predict",
              prompt: "What does `twoRowDP(\"a\", \"b\", 1, 1, -3)` return?",
              options: [
                "-1, because validInput rejects the negative cost",
                "-3",
                "1",
                "It throws an exception",
              ],
              answer: "-1, because validInput rejects the negative cost",
              explain: "`validInput` runs first and returns false, so the method returns -1 before any row is made. The test suite checks that all three methods return -1 for a negative cost.",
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
                "The walk back, box by box (cat to cut, costs 1,1,5)",
                "nova",
                [
                  "Start at `dp[3][3] = 2`. The letters t and t are equal, so save match t and move diagonally to `dp[2][2]`.",
                  "At `dp[2][2] = 2`, a and u differ. The diagonal gives `dp[1][1] + 5 = 5`, which does not fit. The left box gives `dp[2][1] + 1 = 2`, so save insert u and move left.",
                  "At `dp[2][1] = 1`, a and c differ. The diagonal gives `dp[1][0] + 5 = 6` and the left box gives `dp[2][0] + 1 = 3`. Neither fits, so the code saves delete a and moves up.",
                  "At `dp[1][1] = 0`, c equals c. Save match c and stop at `dp[0][0]`.",
                  "The saved list runs backwards, so `reverse` flips it. Because insert is tried before delete, the forward list shows delete a before insert u.",
                ],
                {
                  prompt: "If the walk back tried delete before insert, what would the forward steps for `cat` to `cut` be?",
                  options: [
                    "Match c, insert u, delete a, match t",
                    "Match c, delete a, insert u, match t",
                    "Match c, substitute a with u, match t",
                  ],
                  answer: "Match c, insert u, delete a, match t",
                  explain: "Both orders cost 2. With delete tried first, delete a is saved before insert u, so after the flip it comes after insert u.",
                }
              ),
              mkCode("The walk back in edit_distance.cpp, lines 67 to 77", "rex", [
                ["char type = 'D';", "Start by assuming a delete. The lines below must prove anything else."],
                ["if (i > 0 && j > 0 && a[i - 1] == b[j - 1]) type = 'M';", "Equal letters: always keep them. That is a match."],
                ["else if (i > 0 && j > 0 && dp[i][j] == dp[i - 1][j - 1] + sub) type = 'S';", "Next, the diagonal with the substitute cost: a substitute."],
                ["else if (j > 0 && dp[i][j] == dp[i][j - 1] + ins) type = 'I';", "Next, the left box: an insert."],
                ["reverse(edits.begin(), edits.end());", "The steps were saved from the end, so flip them into reading order."],
              ]),
            ],
          },
          keyIdea: {
            summary: "The walk back starts at dp[m][n], picks a neighbour that explains each number, then reverses the saved steps.",
            invariant: "Keep equal letters first, then substitute, then insert, then delete. Reverse at the end.",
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
              prompt: "For `cat` to `cut` with costs (1,1,5), the forward steps are match c, delete a, insert u, match t.",
              answer: true,
              explain: "tests.cpp checks the path `MDIM` for this pair: match, delete, insert, match.",
            },
            {
              type: "fillblank",
              prompt: "Finish the line that puts the saved steps into reading order.",
              codeBefore: "// edits were saved from (m, n) back to (0, 0)\n",
              codeAfter: "(edits.begin(), edits.end());",
              options: ["reverse", "sort", "unique", "swap"],
              answer: "reverse",
              explain: "`reverse` flips the list, so the first edit comes first.",
            },
            {
              type: "predict",
              prompt: "For `a` to `b` with costs (1,1,2), a substitute costs 2, and a delete plus an insert also costs 2. Which does the code pick?",
              options: ["Substitute a with b", "Delete a, then insert b", "Insert b, then delete a", "It returns -1"],
              answer: "Substitute a with b",
              explain: "The substitute is tried before insert and delete, and `dp[0][0] + 2` fits. tests.cpp checks this tie: `\"a\" -> \"b\" (1,1,2)` must give the path `S`.",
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
            invariant: "Column 0 is i × del, row 0 is j × ins, then take the cheapest of three.",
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
      subtitle: "Two-row DP, the cost swap, and the replay checker, plus two live labs",
      guidebook: {
        overview:
          "When you only need the cost, two rows of the table are enough. At 4096 × 4096 that cuts memory from 67,239,964 bytes to 32,776 bytes. To keep the rows short, the code puts the shorter string along the row, and then it must swap the insert and delete costs too. Finally, `replayOk` replays the edit steps on A to prove they really give B at the claimed cost.",
        keyPoints: [
          "Each new row reads only the row above it, so `twoRowDP` keeps just `prev` and `cur`.",
          "`swap(prev, cur)` swaps the two rows in O(1) time without copying any numbers.",
          "If `b` is longer than `a`, the function calls itself with `(b, a)` and with `del` and `ins` swapped.",
          "Swapping only the strings gives the wrong answer: `AB` to `ABCD` with (1,4,10) returns 8 instead of 2.",
          "In `replayOk`, `pos` is the next unused letter of A. A match, a substitute and a delete each use one letter of A, so `pos` moves on by one.",
          "An insert uses no letter of A, so `pos` stays put. A delete writes nothing to `result`.",
          "At the end, `pos` must equal the length of A, `result` must equal B, and `priceOf` must equal the claimed cost.",
        ],
        blueprintLabel: "The swap rule, the row swap and the replay pointer",
        blueprintCode: `// twoRowDP (edit_distance.cpp, line 86)
if (b.size() > a.size()) return twoRowDP(b, a, del, ins, sub);

// End of each row (line 97)
swap(prev, cur);  // this row becomes the old row, nothing is copied

// replayOk (lines 121-126): which steps use a letter of a, and which write a letter
if (e.type != 'I') {  // match, substitute and delete each use one letter of a
    if (pos >= (int)a.size() || a[pos] != e.from) return false;
    pos++;
}
if (e.type == 'M' && e.from != e.to) return false;
if (e.type != 'D') result += e.to;`,
        comparisonTable: {
          headers: ["Part", "Buggy version", "Correct version"],
          rows: [
            ["`twoRowDP` when b is longer", "Swap the strings only: `AB` to `ABCD` gives 8", "Swap the strings and the two costs: gives 2"],
            ["Moving to the next row", "prev = cur copies n + 1 numbers", "swap(prev, cur) takes O(1) time"],
            ["`replayOk` on a delete", "Writes the '-' placeholder into result, so the word is wrong", "A delete uses a letter of A and writes nothing"],
            ["`replayOk` at the end", "Forgets pos == a.size(), so a script that leaves letters of A unused can pass", "Checks that every letter of A was used"],
          ],
        },
        labProblems: [
          "Solve the live lab `s2-dsa2-u3-code`: write `twoRowDP` so that both `AB` to `ABCD` and `ABCD` to `AB` pass.",
          "Solve the debug lab `s2-dsa2-u3-debug`: fix the two bugs in `replayOk`.",
        ],
      },
      lessons: [
        {
          id: "s2dp-u3-l1",
          title: "Two rows and the cost swap",
          subtitle: "Cutting memory to two rows, and the bug when strings are flipped",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Flip the job, flip the costs",
            zeroPrereqTag: "Space saving",
            cards: [
              mkStory(
                "Mr. Pillai's coach bills at the Kollam yard",
                "byte",
                [
                  "Mr. Pillai is a clerk at the Kollam railway yard. Each line of his cost sheet only needs the line above it, so he keeps just two sheets and reuses them. He writes the shorter train across the top to keep the sheets short.",
                  "The yard charges ₹1 to attach a coach and ₹4 to detach one. Adding coaches C and D to a two-coach train needs two attaches, so ₹2. But when he flipped the trains to keep the sheet short, he forgot to flip the prices and billed ₹8.",
                  "This is the **two-row DP**, `twoRowDP`. It keeps only `prev` and `cur`, and at 4096 × 4096 that cuts memory from 67,239,964 bytes to 32,776 bytes. When `b` is longer than `a` it swaps the strings and the insert and delete costs together, so `AB` to `ABCD` stays 2.",
                ],
                {
                  type: "compare",
                  left: { label: "Bug: swap the strings only", value: "Bill: ₹8", sub: "Pays the delete price 4 twice" },
                  right: { label: "Fix: swap strings and prices", value: "Bill: ₹2", sub: "Pays the insert price 1 twice" },
                  caption: "Turning A into B with (ins, del) costs the same as turning B into A with (del, ins).",
                }
              ),
              mkSteps(
                "How twoRowDP works",
                "nova",
                [
                  "If `b` is longer than `a`, call `twoRowDP(b, a, del, ins, sub)`. Now each row has `min(m, n) + 1` boxes.",
                  "Make two rows, `prev` and `cur`. Fill row 0 with `prev[j] = j * ins`.",
                  "For each row `i`, set `cur[0] = i * del`. Fill the rest from `prev[j - 1]`, `prev[j]` and `cur[j - 1]`.",
                  "Call `swap(prev, cur)` at the end of each row. It takes O(1) time and copies nothing.",
                  "Return `prev[n]`. After the last swap, the finished row lives in `prev`.",
                ],
                {
                  prompt: "Why does the function return `prev[n]` and not `cur[n]`?",
                  options: [
                    "The swap after the last row moves the finished row into prev",
                    "cur is always empty",
                    "prev holds the first row of the table",
                  ],
                  answer: "The swap after the last row moves the finished row into prev",
                  explain: "Each row ends with `swap(prev, cur)`. So after row `m`, its values sit in `prev`.",
                }
              ),
              mkCode("twoRowDP in edit_distance.cpp, lines 82 to 100", "rex", [
                ["if (b.size() > a.size()) return twoRowDP(b, a, del, ins, sub);", "Flip the strings and swap the insert and delete costs together."],
                ["vector<int> prev(n + 1, 0), cur(n + 1, 0);", "Only two rows. At 4096 × 4096 they take 32,776 bytes."],
                ["cur[j] = min(min(diag, prev[j] + del), cur[j - 1] + ins);", "The diagonal and the top come from prev. The left comes from cur."],
                ["swap(prev, cur);", "Swap in O(1) time, nothing is copied."],
                ["return prev[n];", "After the last swap, the finished row is in prev."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Two rows are enough for the cost. When b is longer than a, swap the strings and the insert and delete costs together.",
            invariant: "A to B with (ins, del) costs the same as B to A with (del, ins).",
            time: "5 min",
            space: "Θ(min(m, n)) memory",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "This flip returns 8 instead of 2 for `AB` to `ABCD` with (1,4,10). Click the buggy line.",
              lines: [
                "if (!validInput(a, b, ins, del, sub)) return -1;",
                "if (b.size() > a.size())",
                "  return twoRowDP(b, a, ins, del, sub);",
                "int m = a.size(), n = b.size();",
              ],
              bugLine: 2,
              explain: "Flipping the strings turns inserts into deletes. So the call must pass `del, ins` in swapped order.",
            },
            {
              type: "mcq",
              prompt: "Why can't `twoRowDP` give you the edit steps?",
              options: [
                "It throws away old rows, and the walk back needs the whole table",
                "Vectors cannot store strings",
                "It only works on empty strings",
                "The swap deletes prev",
              ],
              answer: "It throws away old rows, and the walk back needs the whole table",
              explain: "The walk back reads boxes from every row. So the report scores candidates with two rows and builds the full table once, for the winner.",
            },
            {
              type: "truefalse",
              prompt: "For `\"\"` to `\"abc\"` with costs (2,5,4), `twoRowDP` flips the strings, runs its row loop 3 times, and returns 6.",
              answer: true,
              explain: "B is longer, so the call becomes `twoRowDP(\"abc\", \"\", 5, 2, 4)`. Each row has one box, `cur[0] = i * del` uses the swapped delete cost 2, and after 3 rows the answer is 6.",
            },
            {
              type: "fillblank",
              prompt: "Swap the two rows in O(1) time without copying.",
              codeBefore: "// this row becomes the old row, nothing is copied\n",
              codeAfter: "(prev, cur);",
              options: ["swap", "push_back", "assign", "erase"],
              answer: "swap",
              explain: "`swap` on two vectors swaps their inner pointers, so no numbers are copied.",
            },
          ],
        },
        {
          id: "s2dp-u3-l2",
          title: "Replaying the steps to prove them",
          subtitle: "How replayOk works, and why a delete writes nothing",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Check the work on a clean sheet",
            zeroPrereqTag: "Independent check",
            cards: [
              mkStory(
                "Meera the proofreader and her pointing finger",
                "byte",
                [
                  "Meera checks proofs at a newspaper office in Kolkata. A junior hands her a fix list for the word \"cat\": keep c, delete a, add u, keep t. Each delete or add costs 1, and Meera applies the list herself, without trusting the junior.",
                  "Her finger rests on one letter of the old word, and she writes the corrected word on a clean sheet. Keep c: the finger moves on and she writes c. Delete a: the finger moves on, but she writes nothing. Add u: no old letter is used, so the finger stays on t, and she writes u. Keep t: the finger moves past the end and she writes t.",
                  "This is the project's **replay check**, `replayOk`. `pos` is the finger on A and `result` is the clean sheet. At the end it checks that `pos` is at the end of A, that `result` equals `cut`, and that `priceOf` adds up to the claimed total of 2.",
                ],
                {
                  type: "compare",
                  left: { label: "Delete a", value: "pos moves on", sub: "Uses a letter of A, writes nothing" },
                  right: { label: "Insert u", value: "pos stays put", sub: "Uses no letter of A, writes u" },
                  caption: "At the end, pos must be at the end of A and result must equal B.",
                }
              ),
              mkSteps(
                "The four replay rules",
                "nova",
                [
                  "Match: the letter at `pos` must equal the step's `from` letter, and `from` must equal `to`. Then `pos` moves on and the letter is written to `result`.",
                  "Substitute: check the letter at `pos`. Then `pos` moves on and the new letter, `to`, is written to `result`.",
                  "Delete: check the letter at `pos`, then `pos` moves on. Nothing is written to `result`.",
                  "Insert: it uses no letter of A, so `pos` stays put. The new letter, `to`, is written to `result`.",
                  "At the end, `pos` must equal the length of A, `result` must equal B, and `priceOf` must equal the claimed cost.",
                ],
                {
                  prompt: "The steps for `ABCD` to `AB` are match A, match B, delete C, delete D. After the last step, what are `result` and `pos`?",
                  options: ["result is AB, pos is 4", "result is ABCD, pos is 2", "result is AB, pos is 2"],
                  answer: "result is AB, pos is 4",
                  explain: "A delete moves `pos` on but writes nothing, so `result` stays AB while `pos` reaches 4, the end of ABCD.",
                }
              ),
              mkCode("replayOk in edit_distance.cpp, lines 114 to 129", "rex", [
                ["if (pos >= (int)a.size() || a[pos] != e.from) return false;", "The step must name the letter of A that is really at `pos`."],
                ["if (e.type == 'M' && e.from != e.to) return false;", "A match must keep the same letter."],
                ["if (e.type != 'D') result += e.to;", "Every step except a delete writes a letter to the output."],
                ["return pos == (int)a.size() && result == b && priceOf(edits, ins, del, sub) == cost;", "Every letter of A used, the output equals B, and the costs add up to the claimed cost."],
              ]),
            ],
          },
          keyIdea: {
            summary: "replayOk applies the steps to A with a pointer. A delete moves the pointer and writes nothing, and an insert writes a letter and leaves the pointer alone.",
            invariant: "At the end, pos == a.size(), result == b and priceOf(edits) == cost.",
            time: "5 min",
            space: "Replay check",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "This end of replayOk lets a script that forgot the last deletes pass. Click the bug.",
              lines: [
                "if (e.type == 'M' && e.from != e.to) return false;",
                "if (e.type != 'D') result += e.to;",
                "}",
                "return result == b && priceOf(edits, ins, del, sub) == cost;",
              ],
              bugLine: 3,
              explain: "The check `pos == (int)a.size()` is missing. For `ABCD` to `AB`, a script with only match A and match B builds AB at cost 0, but C and D were never used.",
            },
            {
              type: "truefalse",
              prompt: "An insert does not move `pos`, because it uses no letter of A.",
              answer: true,
              explain: "`AB` to `ABCD` adds C and D after the last letter. `pos` is already at the end of A, and the inserts only grow `result`.",
            },
            {
              type: "mcq",
              prompt: "Why check `pos == a.size()` as well as `result == b`?",
              options: [
                "A script that leaves letters of A unused can still build B",
                "It frees the table's memory",
                "It turns int costs into double",
                "It makes the replay run faster",
              ],
              answer: "A script that leaves letters of A unused can still build B",
              explain: "For `ABCD` to `AB`, only match A and match B builds AB at cost 0. The word and the cost both look right, but C and D were never deleted, and `pos` catches it.",
            },
            {
              type: "predict",
              prompt: "A buggy script for `cat` to `cut` with costs (1,1,5) is match c, delete a, insert u. It forgot match t. What does the replay say?",
              options: [
                "Fails: result is cu, not cut, and pos stops at 2",
                "Passes: the cost is 2",
                "Fails: result is ct",
                "Passes with cost 0",
              ],
              answer: "Fails: result is cu, not cut, and pos stops at 2",
              explain: "After insert u, `result` is `cu` and `pos` is 2. Both the word and the end check fail. tests.cpp checks this kind of list that stops early with `replay rejects a list that stops early`.",
            },
          ],
        },
        {
          id: "s2-dsa2-u3-code",
          title: "Code lab: two rows with the cost swap",
          subtitle: "Write twoRowDP so both the growing and shrinking tests pass",
          xp: 40,
          vizId: null,
          keyIdea: {
            summary: "Keep two rows, and flip the strings and the costs together when b is longer than a.",
            invariant: "If b is longer, call it again with (b, a, del, ins, sub).",
            time: "7 min code",
            space: "Live C++17 judge",
          },
          challenges: [],
        },
        {
          id: "s2-dsa2-u3-debug",
          title: "Debug lab: fix the replay checker",
          subtitle: "A delete writes nothing, and every letter of A must be used",
          xp: 40,
          vizId: null,
          keyIdea: {
            summary: "Fix two bugs so valid scripts pass and scripts that leave letters of A unused fail.",
            invariant: "A delete writes nothing to result, and the end check needs pos == a.size().",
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
          "The project ran 30 tests and 87 benchmark rows on an Apple M4, and all of them passed. Most rows used costs (2,3,4). The skewed rows used (1,4,10), and the `random_unit` rows used (1,1,1). The numbers hold two surprises where naive recursion beats the full table. They also show that two rows save both memory and time.",
        keyPoints: [
          "Tiny words: at 1 × 1, naive took 0.0075 µs and the full table took 0.0596 µs, so naive was 7.9 times faster. At 2 × 2 naive still won, 0.0313 µs against 0.0983 µs.",
          "At 3 × 3 it is a near tie, 0.142 µs against 0.130 µs. From 4 letters on, the full table clearly wins. At 13 × 13, naive needed 3.24 seconds and the table needed 0.45 µs.",
          "Identical 2048-letter words: naive needed only 2,049 calls and 0.77 µs, while the full table took 3.61 ms.",
          "One wrong letter in 16 ends that: naive needs 185,171 calls and 244.3 µs, and the table needs 0.53 µs.",
          "At 4096 × 4096, two rows cut memory from 67,239,964 bytes to 32,776 bytes, about 2,050 times less.",
          "The two-row DP was also faster in every row where both ran: 12.58 ms against 13.69 ms at 4096 (8% less), and 50.19 ms against 56.45 ms at 8192 (11% less).",
          "The skewed runs, 4000 × 16 and 16 × 4000, used only 136 bytes each in the two-row DP.",
          "Costs change the answer, not the running time: random strings of 4096 took 13.66 ms with unit costs and 13.71 ms with (2,3,4), and the costs were 3,741 and 13,196.",
          "Timing noise: four runs of the same benchmark moved one median by up to 26%, so a gap of a few percent means nothing.",
        ],
        blueprintLabel: "Key numbers from results.csv (medians)",
        blueprintCode: `// Naive wins on tiny words (costs 2,3,4)
1 x 1        naive 0.0075 us      full table 0.0596 us    two rows 0.0234 us
2 x 2        naive 0.0313 us      full table 0.0983 us    two rows 0.0265 us
4 x 4        naive 0.7345 us      full table 0.1549 us    (the table wins from here)
13 x 13      naive 3,235,280 us (2,114,900,428 calls)     full table 0.4513 us    two rows 0.1613 us

// Naive wins on identical words
2048 x 2048  naive 0.7720 us (2,049 calls)    full table 3,610.3 us

// Two rows win on big words
4096 x 4096  full table 13,685.9 us, 67,239,964 B     two rows 12,583.5 us, 32,776 B
4000 x 16    full table 368,092 B     two rows 136 B   (costs 1,4,10)`,
        comparisonTable: {
          headers: ["Case", "Naive recursion", "Full table DP", "Two-row DP"],
          rows: [
            ["1 × 1, different letters", "0.0075 µs, fastest", "0.0596 µs, 64 B", "0.0234 µs, 16 B"],
            ["13 × 13, different letters", "3.24 s, 2.11 billion calls", "0.45 µs, 1,120 B", "0.16 µs, 112 B"],
            ["2048 × 2048, identical", "0.77 µs, 2,049 calls", "3.61 ms, 16.8 MB", "3.30 ms, 16.4 KB"],
            ["4096 × 4096, different letters", "Not run, far too slow", "13.69 ms, 67.2 MB", "12.58 ms, 32.8 KB"],
            ["4000 × 16, skewed", "Not run", "118.8 µs, 368.1 KB", "48.7 µs, 136 B"],
          ],
        },
        labProblems: [
          "Say out loud: when did naive recursion beat the full table, and why?",
          "In the src folder, build and run `./tests` and `./main cat cut 1 1 5`, then read the output line by line.",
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
                  "Our benchmark found the same thing. For 1-letter words, naive recursion took 0.0075 µs and the full table took 0.0596 µs, because the DP first sets up its table. From 4 letters on, the DP clearly wins.",
                  "This is **theory versus reality**: Big-O ignores setup costs. Naive also won on identical 2048-letter words, 0.77 µs against 3.61 ms, because matching letters let it walk straight down. But one wrong letter in 16 already costs naive 185,171 calls, so naive beats the table only when the words are equal or one or two letters long.",
                ],
                {
                  type: "compare",
                  left: { label: "1 × 1 words", value: "Naive 0.0075 µs", sub: "Full table 0.0596 µs, setup costs more than the work" },
                  right: { label: "2048 × 2048 identical words", value: "Naive 0.77 µs", sub: "Full table 3.61 ms, it still fills every box" },
                  caption: "Big-O shows the trend. Real timings also count setup work.",
                }
              ),
              mkSteps(
                "Every number you need for the viva",
                "nova",
                [
                  "Tests: `tests.cpp` passes 30 out of 30, across normal, boundary, invariant, adversarial and invalid cases.",
                  "Benchmarks: all 87 rows in `results.csv` passed, on an Apple M4 with `-O2`.",
                  "Big words: at 4096 × 4096, two rows cut memory from 67,239,964 bytes to 32,776 bytes. That is about 2,050 times less.",
                  "The two rows also took 8% less time, 12.58 ms against 13.69 ms. The full table builds 4,097 row vectors and walks back, but the report did not time those parts one by one.",
                  "Limit: swapping two side-by-side letters, like `hte` to `the`, costs two edits, not one. The report's follow-up is an accuracy test on 200 mistyped labels.",
                ],
                {
                  prompt: "Both DPs do the same Θ(m·n) work at 4096 × 4096. What is the likely reason the two-row version is faster?",
                  options: [
                    "It sets up two small rows instead of 4,097, and skips the walk back",
                    "The compiler turns it into O(log n)",
                    "It skips half of the boxes",
                  ],
                  answer: "It sets up two small rows instead of 4,097, and skips the walk back",
                  explain: "Same Big-O, but less to set up and touch. The report did not time these parts separately, so this is the likely reason, not a measured one.",
                }
              ),
              mkCode("How benchmark.cpp measures", "rex", [
                ["for (int n : {1, 2, 3, 4, 6, 8, 10, 12, 13})", "Naive only runs up to 13 letters. At 13 × 13 it already needs 2,114,900,428 calls and 3.24 seconds."],
                ["while (times.size() < 7) {", "Each row is timed 7 times. The median of the 7 goes into median_us."],
                ["bytes = (m + 1) * (n + 1) * sizeof(int) + (m + 1) * sizeof(vector<int>);", "Full table memory: 67,239,964 bytes at 4096 × 4096."],
                ["bytes = 2 * (min(m, n) + 1) * sizeof(int);", "Two rows: 32,776 bytes at 4096 × 4096, and 136 bytes for both 4000 × 16 and 16 × 4000."],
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
              prompt: "When was naive recursion thousands of times faster than the full table?",
              options: [
                "On identical 2048-letter words",
                "On different 13-letter words",
                "On different 4096-letter words",
                "Never",
              ],
              answer: "On identical 2048-letter words",
              explain: "Every letter matches, so naive goes straight down in 2,049 calls and 0.77 µs. The full table still fills all 4,194,304 cells and takes 3.61 ms.",
            },
            {
              type: "fillblank",
              prompt: "From which word length is the full table clearly faster than naive recursion?",
              codeBefore: "const int CROSSOVER_N = ",
              codeAfter: "; // naive wins at 1 and 2 letters, 3 is a near tie",
              options: ["4", "1", "13", "64"],
              answer: "4",
              explain: "At 4 × 4, naive took 0.7345 µs and the full table took 0.1549 µs. At 3 × 3 it was 0.142 µs against 0.130 µs, too close to call.",
            },
            {
              type: "truefalse",
              prompt: "In this project, turning `hte` into `the` costs a single swap move.",
              answer: false,
              explain: "There is no swap move. With costs (1,1,1) it costs 2 substitutes. A one-move swap needs Damerau-Levenshtein distance.",
            },
            {
              type: "matchpairs",
              prompt: "Match each stage of the recommended pipeline to its job.",
              pairs: [
                ["twoRowDP", "Scores every candidate label with little memory"],
                ["fullDP", "Builds the edit list once, for the winner"],
                ["naiveCost", "Checks the others, in tests only"],
                ["Hirschberg (future work)", "Edit steps in linear memory, at up to about twice the cell work"],
              ],
              explain: "Cheap scoring comes first, and the full table runs only once. Hirschberg is an idea the report did not code.",
            },
          ],
        },
        {
          id: "s2-dsa2-project",
          title: "Project workspace: the whole codebase",
          subtitle: "Read every file, run the real tests, then fix 5 broken versions",
          workspaceId: "dsa2-string-transform",
          xp: 60,
          vizId: null,
          keyIdea: {
            summary: "All seven project files in one window: edit the C++ files, build, and run the 30 real tests.",
            invariant: "A mission is cleared only when the real tests report 0 failures.",
            time: "15-40 min",
            space: "Live multi-file C++17 build",
          },
          challenges: [],
        },
        {
          id: "s2dp-u4-boss",
          title: "Boss check: the full viva",
          subtitle: "One last check on costs, the walk back, two rows, replay and benchmarks",
          kind: "boss",
          xp: 50,
          vizId: null,
          fromScratch: null,
          keyIdea: {
            summary: "You can explain the DP, the code, the checks and the benchmark numbers.",
            invariant: "Whole-number DP, the cost swap, and an independent replay check.",
            time: "6 min check",
            space: "20 marks ready",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "The examiner asks: did naive recursion ever beat your full table DP?",
              options: [
                "Yes, on 1 and 2 letter words and on identical 2048-letter words",
                "No, the full table won every run",
                "Only on 4096-letter words",
                "Only when the costs were negative",
              ],
              answer: "Yes, on 1 and 2 letter words and on identical 2048-letter words",
              explain: "At 1 × 1 naive was 7.9 times faster than the full table. On identical 2048-letter words it took 0.77 µs against 3.61 ms.",
            },
            {
              type: "fillblank",
              prompt: "At 4096 × 4096, memory fell from 67,239,964 bytes to 32,776 bytes. By how many times?",
              codeBefore: "const double MEM_REDUCTION_X = ",
              codeAfter: "; // and about 8% less time",
              options: ["2051.5", "8.1", "4676.7", "7.9"],
              answer: "2051.5",
              explain: "67,239,964 bytes divided by 32,776 bytes is exactly 2,051.5, about 2,050 times less.",
            },
            {
              type: "truefalse",
              prompt: "For test pairs of 10 letters or fewer, `testPair` also checks the answer against naive recursion.",
              answer: true,
              explain: "It compares the full table, the two-row DP and the replay check. For strings up to 10 letters it also asks `naiveCost`, the oracle.",
            },
            {
              type: "matchpairs",
              prompt: "Match each command or file to what it shows the examiner.",
              pairs: [
                ["./main cat cut 1 1 5", "Unit cost 1 against weighted cost 2"],
                ["./tests", "30 passed, 0 failed"],
                ["results.csv", "87 benchmark rows, all marked PASS"],
                ["report.docx, Part A", "Five rules and the cat to cut tables"],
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
  { q: "What does weighted edit distance add to classic Levenshtein distance?", o: ["A separate cost for insert, delete and substitute", "A fourth move that swaps two letters", "Support for decimal costs only", "A faster way to sort strings"], c: "A" },
  { q: "With costs (ins 1, del 1, sub 5), what does cat to cut cost?", o: ["1", "5", "2", "6"], c: "C" },
  { q: "With costs (ins 1, del 4, sub 10), what do AB to ABCD and ABCD to AB cost?", o: ["2 and 2", "8 and 2", "10 and 10", "2 and 8"], c: "D" },
  { q: "What does dp[i][j] store?", o: ["The cheapest cost from the first i letters of A to the first j of B", "The number of letters that match", "The memory used so far", "The position of the last substitute"], c: "A" },
  { q: "What are the base cases of the table?", o: ["Row 0 and column 0 are all zeros", "dp[0][j] = j × ins and dp[i][0] = i × del", "dp[0][j] = j × del and dp[i][0] = i × ins", "dp[i][0] = i + 1"], c: "B" },
  { q: "Why does validInput reject negative costs?", o: ["Keeping an equal letter is only never-worse when costs are 0 or more", "C++ cannot store negative numbers", "Negative costs make the table bigger", "Only doubles can be negative"], c: "A" },
  { q: "Why do the limits say strings up to 10,000 letters and costs up to 100,000?", o: ["long long is slower than int", "The biggest possible total, 2,000,000,000, still fits in an int", "Longer strings cannot be stored in a vector", "It makes the table print nicely"], c: "B" },
  { q: "Why does the project use int costs instead of double?", o: ["double cannot store 1.0", "int uses more memory", "Whole numbers keep the walk-back equality checks exact", "The min function does not work on double"], c: "C" },
  { q: "Why is there no cout inside edit_distance.cpp?", o: ["To make the program smaller", "Because C++17 removed cout", "Because cout breaks vectors", "So main, tests and benchmark can all reuse the core"], c: "D" },
  { q: "In the walk back, in what order are the moves tried?", o: ["Match, then substitute, then insert, then delete", "Delete, then insert, then match", "Insert, then match, then delete", "All four at random"], c: "A" },
  { q: "For A to B with costs (1,1,2), which step does the code choose?", o: ["Delete A, then insert B", "Substitute A with B", "Insert B, then delete A", "It returns -1"], c: "B" },
  { q: "What goes wrong if twoRowDP swaps only the strings when b is longer?", o: ["It crashes on empty strings", "It uses more memory", "AB to ABCD with (1,4,10) returns 8 instead of 2", "It returns the steps in reverse"], c: "C" },
  { q: "How much memory does twoRowDP need?", o: ["A full (m+1) × (n+1) table", "A call stack of depth m + n", "A linked list of edits", "Two rows of length min(m, n) + 1"], c: "D" },
  { q: "In replayOk, what happens to pos on an insert?", o: ["It stays put, because an insert uses no letter of A", "It moves forward by one", "It moves back by one", "It jumps to the end"], c: "A" },
  { q: "Why must replayOk check that pos reached the end of A?", o: ["To free the table memory", "So a script that leaves letters of A unused is caught", "To turn costs into decimals", "To make the replay faster"], c: "B" },
  { q: "When did naive recursion beat the full table?", o: ["Never", "Only on 4096-letter words", "On 1 and 2 letter words and on identical words", "Only with negative costs"], c: "C" },
  { q: "How many calls did naive recursion make for two different 13-letter words?", o: ["169", "2,049", "196", "2,114,900,428"], c: "D" },
  { q: "At 4096 × 4096, what did the two-row DP save?", o: ["Memory fell from 67.2 MB to 32.8 KB, and time fell about 8%", "Memory doubled but time halved", "Nothing, it was slower", "Only 10% of the memory"], c: "A" },
  { q: "How much memory did the two-row DP use for both 4000 × 16 and 16 × 4000?", o: ["368,092 bytes", "136 bytes", "64 MB", "0 bytes"], c: "B" },
  { q: "What is the main limit of this model?", o: ["It cannot handle empty strings", "It needs decimal costs", "Swapping two side-by-side letters costs two edits, not one", "It only works on lowercase letters"], c: "C" },
];

export const S2_DSA2_MODULE_CARDS = [
  ["S2DP · Unit 1 Costs", "What is weighted edit distance?", "The cheapest way to turn one string into another when insert, delete and substitute each have their own cost."],
  ["S2DP · Unit 1 Costs", "How do costs (1,1,5) change cat to cut?", "With (1,1,1) it costs 1, one substitute. With (1,1,5) it costs 2: delete a, then insert u."],
  ["S2DP · Unit 1 Costs", "Why do AB to ABCD and ABCD to AB differ with (1,4,10)?", "Growing needs two inserts at 1 each, so 2. Shrinking needs two deletes at 4 each, so 8."],
  ["S2DP · Unit 1 Table", "What does dp[i][j] mean?", "The cheapest cost to turn the first i letters of A into the first j letters of B."],
  ["S2DP · Unit 1 Table", "What are the base cases?", "Row 0 is dp[0][j] = j × ins. Column 0 is dp[i][0] = i × del."],
  ["S2DP · Unit 1 Table", "Which neighbour means which move?", "The diagonal is a match or substitute, the top is a delete, and the left is an insert. Keep the cheapest."],
  ["S2DP · Unit 2 Code", "What does validInput check?", "No negative cost, no cost above 100,000, and no string longer than 10,000 letters. Otherwise the methods return -1."],
  ["S2DP · Unit 2 Code", "Why int costs and not double?", "Whole numbers add up exactly. With double, 0.1 + 0.2 is not exactly 0.3, so equality checks can fail."],
  ["S2DP · Unit 2 Code", "Why is there no cout in edit_distance.cpp?", "The core only computes, so main.cpp, tests.cpp and benchmark.cpp can all reuse it."],
  ["S2DP · Unit 2 Walk back", "How does the walk back work?", "Start at dp[m][n]. Keep equal letters, else try substitute, then insert, then delete. Save each step, then reverse the list."],
  ["S2DP · Unit 2 Walk back", "Why try insert before delete?", "After reverse, a tied delete then appears before the insert in the forward list."],
  ["S2DP · Unit 3 Two rows", "Why are two rows enough for the cost?", "Each row only reads the row above it. Older rows are never needed again."],
  ["S2DP · Unit 3 Two rows", "What must you swap when b is longer than a?", "Both the strings and the insert and delete costs. Otherwise AB to ABCD with (1,4,10) gives 8, not 2."],
  ["S2DP · Unit 3 Replay", "What does pos mean in replayOk?", "The next unused letter of A. A match, substitute and delete move it on. An insert leaves it where it is."],
  ["S2DP · Unit 3 Replay", "What does replayOk check at the end?", "pos has reached the end of A, result equals B, and the costs of the steps add up to the claimed cost."],
  ["S2DP · Unit 4 Benchmarks", "When does naive beat the full table on tiny words?", "At 1 and 2 letters. At 1 × 1, naive took 0.0075 µs and the full table 0.0596 µs. From 4 letters on, the table clearly wins."],
  ["S2DP · Unit 4 Benchmarks", "Why was naive so fast on identical 2048-letter words?", "Every letter matches, so it goes straight down in 2,049 calls and 0.77 µs. The full table still fills every box and takes 3.61 ms."],
  ["S2DP · Unit 4 Benchmarks", "What did two rows save at 4096 × 4096?", "Memory fell from 67,239,964 bytes to 32,776 bytes, and time fell from 13.69 ms to 12.58 ms."],
  ["S2DP · Unit 4 Limits", "What is the main limit of the model?", "Swapping two side-by-side letters, like hte to the, costs two edits. Damerau-Levenshtein adds a swap move."],
  ["S2DP · Unit 4 Follow-up", "What is the follow-up experiment?", "Test accuracy, not speed: 200 mistyped labels with known answers, pick costs on one half and check them on the other half against unit costs."],
];

export const S2_DSA2_MIXED_BLITZ = {
  id: "s2_dsa2-blitz",
  title: "DSA II · String Transform Viva Blitz",
  subtitle: "Eight mixed questions from costs, code, two rows, replay and benchmarks",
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
    S2_DSA2_COURSE.units[3].lessons.find((l) => l.id === "s2dp-u4-boss").challenges[0],
  ],
};
