// Case #148 project workspace data: the real C++17 codebase plus the missions built on it.
// The raw files in ./dsa2-string-transform/ are a 2026-12-10 copy of the final, beginner-style
// final-sem3-sprint2/dsa-ii-min-cost-string-transform/src/, without the name/roll-number header line.
// Check everything with:  bun scripts/check-project-missions.mjs
import EDIT_H from "./dsa2-string-transform/edit_distance.h?raw";
import EDIT_CPP from "./dsa2-string-transform/edit_distance.cpp?raw";
import TESTS_CPP from "./dsa2-string-transform/tests.cpp?raw";
import MAIN_CPP from "./dsa2-string-transform/main.cpp?raw";
import BENCH_CPP from "./dsa2-string-transform/benchmark.cpp?raw";
import PLOT_PY from "./dsa2-string-transform/plot.py?raw";
import RESULTS_CSV from "./dsa2-string-transform/results.csv?raw";

// Mission patches are cut straight out of the original files, so a `find` is always an exact
// substring. Both markers must occur exactly once; otherwise this throws and the validator
// (scripts/check-project-missions.mjs) names the mission that no longer fits the source.
function span(src, from, to = from) {
  const start = src.indexOf(from);
  if (start < 0 || src.indexOf(from, start + 1) >= 0) {
    throw new Error(`dsa2 project: start marker is missing or not unique: ${JSON.stringify(from)}`);
  }
  const end = src.indexOf(to, start);
  if (end < 0) {
    throw new Error(`dsa2 project: end marker not found after start: ${JSON.stringify(to)}`);
  }
  return src.slice(start, end + to.length);
}

// Starter text goes where the first character of `find` was, so the first line carries no indent.
const BASE_CASES_FIND = span(
  EDIT_CPP,
  "for (int i = 1; i <= m; i++) dp[i][0] = i * del;",
  "for (int j = 1; j <= n; j++) dp[0][j] = j * ins;",
);
const FILL_CELL_FIND = span(
  EDIT_CPP,
  "int diag = dp[i - 1][j - 1]",
  "dp[i][j] = min(min(diag, dp[i - 1][j] + del), dp[i][j - 1] + ins);",
);
const WALK_FIND = span(EDIT_CPP, "int i = m, j = n;\n    while (i > 0 || j > 0) {", "reverse(edits.begin(), edits.end());");
const ROW_LOOP_FIND = span(
  EDIT_CPP,
  "cur[0] = i * del;",
  "swap(prev, cur);  // this row becomes the old row, nothing is copied",
);
const REPLAY_FIND = span(
  EDIT_CPP,
  'string result = "";',
  "return pos == (int)a.size() && result == b && priceOf(edits, ins, del, sub) == cost;",
);
const PRICE_SWAP_FIND = span(
  EDIT_CPP,
  "// keep the shorter string along the row. Turning b into a is the reverse job,",
  "if (b.size() > a.size()) return twoRowDP(b, a, del, ins, sub);",
);

export const DSA2_PROJECT = {
  id: "dsa2-string-transform",
  // Bump when the files change, so edits saved against older code never load.
  storageVersion: 2,
  subject: "s2_dsa2",
  title: "Case #148 · Project workspace",
  subtitle: "The real C++17 codebase: read it, run it, break it, fix it.",
  rootLabel: "dsa-ii-min-cost-string-transform/src",
  files: [
    // kind: "doc" | "header" | "source" | "script". runnable:false means it can be read/edited but never compiled here.
    { path: "edit_distance.h", kind: "header", content: EDIT_H },
    { path: "edit_distance.cpp", kind: "source", content: EDIT_CPP },
    { path: "tests.cpp", kind: "source", content: TESTS_CPP },
    { path: "main.cpp", kind: "source", content: MAIN_CPP },
    {
      path: "benchmark.cpp",
      kind: "source",
      content: BENCH_CPP,
      runnable: false,
      note: "Times all three methods up to 4096 × 4096 and writes results.csv with <fstream>, so it runs on the Mac (./benchmark), not in the browser sandbox.",
    },
    {
      path: "plot.py",
      kind: "script",
      content: PLOT_PY,
      readOnly: true,
      runnable: false,
      note: "Python with matplotlib: draws the three graphs from results.csv. Run it on the Mac with python3 plot.py.",
    },
    {
      path: "results.csv",
      kind: "doc",
      content: RESULTS_CSV,
      readOnly: true,
      note: "The benchmark output used in the report: 87 rows, every row PASS. Medians are in microseconds.",
    },
  ],
  targets: [
    {
      id: "tests",
      label: "Run tests",
      command: "./tests",
      sources: ["edit_distance.cpp", "tests.cpp"],
      args: [],
      stdin: "",
      report: "pass-fail",
    },
    {
      id: "demo",
      label: "Run demo",
      command: "./main",
      sources: ["edit_distance.cpp", "main.cpp"],
      args: ["cat", "cut", "1", "1", "5"],
      editableArgs: true,
      stdin: "",
    },
  ],
  missions: [
    {
      id: "m1-tour",
      title: "Tour the project",
      level: "Warm-up",
      brief: "Nothing is broken here. Run the tests and check that all 30 pass. Then run the demo on cat and cut.",
      steps: [
        "Open tests.cpp and find main(). Every test group starts there.",
        "Click Run tests and read the last line. It should say 30 passed, 0 failed.",
        "Open main.cpp and see how it reads its five arguments.",
        "Click Run demo with the default args: cat cut 1 1 5.",
      ],
      target: "tests",
      patches: [],
      focus: { file: "tests.cpp", find: "int main() {" },
      goal: { type: "all-pass", minPass: 30 },
      hints: [
        "Each test prints one [PASS] or [FAIL] line. The last line counts them.",
        "One test fills a 3000 by 3000 table, so give the run a second or two.",
      ],
      explain:
        "tests.cpp checks normal, boundary, invariant, adversarial and invalid inputs. Each pair goes through the full DP, the two-row DP and the replay check. Short pairs also go through naive recursion.",
    },
    {
      id: "m2-read-the-demo",
      title: "Read the demo output",
      level: "Warm-up",
      brief:
        "Run the demo on cat and cut with insert 1, delete 1 and substitute 5. Read both edit lists, then change the costs.",
      steps: [
        "Run the demo with the default args: cat cut 1 1 5.",
        "Find the line Your costs (1,1,5): cost 2 and read the four steps under it.",
        "Change the last three args to 1 1 1 and run again.",
        "The cost drops to 1, because one substitute is now cheap.",
      ],
      target: "demo",
      patches: [],
      focus: { file: "main.cpp", find: "int cost = fullDP(a, b, ins, del, sub, weighted);" },
      goal: { type: "output", includes: ["Your costs (1,1,5): cost 2", "Replay check: PASS"] },
      hints: [
        "The args are A, B, then the insert, delete and substitute costs, in that order.",
        "With substitute at 5, delete a then insert u costs 2. That beats one substitute at 5.",
      ],
      explain:
        "main.cpp runs fullDP twice: once with every cost 1, which is plain Levenshtein, and once with your costs. It also prices the unit-cost path with your costs, to show why the cheapest list changes.",
    },
    {
      id: "m3-fill-table",
      title: "Write the table fill",
      level: "Core",
      brief:
        "The table fill in fullDP is blank. Write the first column, the first row and the cell rule. Passing means all 30 tests pass.",
      steps: [
        "Open edit_distance.cpp and find fullDP. Read the two TODO blocks.",
        "Write the first column and the first row of dp.",
        "Write the rule that fills every other dp[i][j] from its three neighbours.",
        "Run the tests until they show 30 passed.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: BASE_CASES_FIND,
          replace: [
            "// TODO (mission 3, part 1): fill the first column and the first row of dp.",
            "    //   dp[i][0] is the cost of deleting the first i letters of a.",
            "    //   dp[0][j] is the cost of inserting the first j letters of b.",
            "    //   You need one short loop for each.",
          ].join("\n"),
        },
        {
          file: "edit_distance.cpp",
          find: FILL_CELL_FIND,
          replace: [
            "// TODO (mission 3, part 2): fill dp[i][j] from the three cells next to it.",
            "            //   Diagonal: dp[i - 1][j - 1], plus 0 if the letters match or sub if they differ.",
            "            //   Up (delete a[i - 1]): dp[i - 1][j] + del.",
            "            //   Left (insert b[j - 1]): dp[i][j - 1] + ins.",
            "            //   Store the smallest of the three in dp[i][j].",
          ].join("\n"),
        },
        {
          // Without the table, the walk back could step off the top edge. This keeps the run alive,
          // so the learner sees clean [FAIL] lines instead of a crash. It is harmless once solved.
          file: "edit_distance.cpp",
          find: "char type = 'D';",
          replace: "char type = 'D';\n        if (i == 0) type = 'I';  // starter safety net (not in the real code), you can leave it",
        },
      ],
      focus: {
        file: "edit_distance.cpp",
        find: "int fullDP(const string &a, const string &b, int ins, int del, int sub, vector<Edit> &edits) {",
      },
      goal: { type: "all-pass", minPass: 30 },
      hints: [
        "Turning the first i letters of a into nothing takes i deletes, so dp[i][0] = i * del.",
        "Making the first j letters of b from nothing takes j inserts, so dp[0][j] = j * ins.",
        "For the cell rule, work out the three options and keep the smallest with min.",
      ],
      explain:
        "dp[i][j] is the cheapest way to turn the first i letters of a into the first j letters of b. The edges are pure deletes or pure inserts. Every other cell picks the cheapest of three moves.",
    },
    {
      id: "m4-walk-back",
      title: "Write the walk back",
      level: "Core",
      brief:
        "fullDP gets the right cost, but its edit list is a dear placeholder. Write the walk back from the last cell.",
      steps: [
        "Find the walk-back TODO in fullDP and delete the two placeholder loops.",
        "Start at i = m and j = n, and loop while i > 0 or j > 0.",
        "At each cell choose match, substitute, insert or delete, push the edit and step back.",
        "Reverse the list at the end, then run the tests until 30 pass.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: WALK_FIND,
          replace: [
            "// TODO (mission 4): walk back from dp[m][n] to dp[0][0] and fill edits.",
            "    //   Same letters: 'M'. Else if dp[i][j] == dp[i - 1][j - 1] + sub: 'S'.",
            "    //   Else if dp[i][j] == dp[i][j - 1] + ins: 'I'. Otherwise: 'D'.",
            "    //   Push {type, from, to} with '-' for the missing letter, then move i and/or j.",
            "    //   The list comes out backwards, so reverse it at the end.",
            "    // Starter placeholder (replace it): a valid but dear list, delete all of a then insert all of b.",
            "    for (int k = 0; k < m; k++) edits.push_back({'D', a[k], '-'});",
            "    for (int k = 0; k < n; k++) edits.push_back({'I', '-', b[k]});",
          ].join("\n"),
        },
      ],
      focus: { file: "edit_distance.cpp", find: "// walk back. On a tie: keep or substitute first, then insert, then delete." },
      goal: { type: "all-pass", minPass: 30 },
      hints: [
        "Check i > 0 && j > 0 before you read a[i - 1] or b[j - 1].",
        "An insert uses no letter of a, so only j goes down. A delete uses no letter of b, so only i goes down.",
        "Example push: edits.push_back({'I', '-', b[j - 1]}); then j--.",
      ],
      explain:
        "The table stores costs, not moves. Walking back asks which neighbour each cost came from. A fixed tie order gives the same edit list every time, and the path tests check it.",
    },
    {
      id: "m5-two-rows",
      title: "Fill the two-row DP",
      level: "Core",
      brief: "twoRowDP keeps only two rows of the table, but its row loop is blank. Fill it so its score matches fullDP.",
      steps: [
        "Find twoRowDP in edit_distance.cpp. prev holds the row above and cur the row you fill.",
        "Set cur[0] for row i, then fill each cur[j] like a cell of the full table.",
        "Swap prev and cur at the end of each row.",
        "Run the tests until 30 pass.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: ROW_LOOP_FIND,
          replace: [
            "// TODO (mission 5): fill row i into cur, using prev as the row above.",
            "        //   cur[0] costs i deletes. cur[j] is the smallest of the diagonal,",
            "        //   up (prev[j] + del) and left (cur[j - 1] + ins).",
            "        //   Add n to opCount, then swap(prev, cur) so this row becomes the row above.",
          ].join("\n"),
        },
      ],
      focus: { file: "edit_distance.cpp", find: "int twoRowDP(const string &a, const string &b, int ins, int del, int sub) {" },
      goal: { type: "all-pass", minPass: 30 },
      hints: [
        "cur[j] uses prev[j - 1] for the diagonal, prev[j] for up and cur[j - 1] for left.",
        "swap(prev, cur) swaps two vectors in O(1). Nothing is copied.",
        "After the last swap the answer sits in prev[n], which the function already returns.",
      ],
      explain:
        "Each row of the table needs only the row above it. Two rows give the same score with O(min(m, n)) memory. The price is that no edit list can be rebuilt.",
    },
    {
      id: "m6-write-the-checker",
      title: "Write the replay checker",
      level: "Core",
      brief: "replayOk should check an edit list on its own, but right now it says yes to everything. Write the real check.",
      steps: [
        "Find replayOk in edit_distance.cpp. Right now it just returns true.",
        "Walk the edits, building a result string and moving through a.",
        "Return true only if all of a was used, the result equals b and the price matches.",
        "Run the tests. The three replay-rejects tests must pass too.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: REPLAY_FIND,
          replace: [
            "// TODO (mission 6): replay the edits on a and check the claimed cost.",
            "    //   M, S and D each use the next letter of a, and it must equal e.from.",
            "    //   M, S and I add e.to to the result. A match must have from == to.",
            "    //   At the end: all of a is used, result == b and priceOf(...) == cost.",
            "    return true;  // starter: trusts every list",
          ].join("\n"),
        },
      ],
      focus: { file: "edit_distance.cpp", find: "bool replayOk(const string &a, const string &b, const vector<Edit> &edits," },
      goal: { type: "all-pass", minPass: 30 },
      hints: [
        "Keep an int pos for the next unused letter of a, and a string result.",
        "Reject any type that is not M, S, D or I.",
        "priceOf(edits, ins, del, sub) already adds up the cost of a list.",
      ],
      explain:
        "A checker that does not trust the DP can catch mistakes the DP cannot see in itself. It rebuilds b from a using only the edit list, then prices the list again.",
    },
    {
      id: "m7-price-swap",
      title: "Find the swap bug",
      level: "Core",
      brief: "Someone tidied twoRowDP and now some tests fail. Find the bug. Passing means all 30 tests pass.",
      steps: [
        "Run the tests and read which [FAIL] lines appear.",
        "Pick a failing pair, for example AB to ABCD with insert 1 and delete 4.",
        "Read the line in twoRowDP that swaps a and b.",
        "Fix it and run the tests until 30 pass.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: PRICE_SWAP_FIND,
          replace: [
            "// keep the shorter string along the row",
            "    if (b.size() > a.size()) return twoRowDP(b, a, ins, del, sub);",
          ].join("\n"),
        },
      ],
      focus: { file: "edit_distance.cpp", find: "if (b.size() > a.size()) return twoRowDP(b, a, ins, del, sub);" },
      goal: { type: "all-pass", minPass: 30 },
      hints: [
        "The full DP and the two-row DP disagree. The two-row one changes the strings before it starts.",
        "Turning b into a is the reverse job. Every insert becomes a delete.",
        "When the strings swap places, the insert and delete costs must swap too.",
      ],
      explain:
        "cost(A to B) with (ins, del) equals cost(B to A) with (del, ins). twoRowDP swaps the strings to keep its rows short, so it must swap the two costs as well.",
    },
    {
      id: "m8-add-your-test",
      title: "Add your own test",
      level: "Stretch",
      brief:
        "The suite has 30 tests. Add one more testPair with strings and costs you pick, and the cost you work out by hand.",
      steps: [
        "Open tests.cpp and find the normal group in main().",
        "Pick two short strings and three costs. Work out the cheapest cost on paper.",
        'Add a testPair call with your strings, costs and expected cost. Use "" for the path.',
        "Run the tests and look for 31 passed. If yours fails, check your hand-worked cost first.",
      ],
      target: "tests",
      patches: [],
      focus: { file: "tests.cpp", find: 'testPair("cat", "cut", 1, 1, 5, 2, "MDIM");' },
      goal: { type: "all-pass", minPass: 31 },
      hints: [
        "testPair takes a, b, then ins, del, sub, the expected cost and the expected path.",
        'Example: testPair("flaw", "lawn", 1, 1, 1, 2, ""); Delete f, insert n. Cost 2.',
      ],
      explain:
        "testPair runs the full DP, the two-row DP, the replay check and, for short strings, naive recursion on one case. Your test proves all four agree with your hand-worked cost.",
    },
  ],
};

export default DSA2_PROJECT;
