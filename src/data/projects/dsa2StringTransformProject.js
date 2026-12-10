// Case #148 project workspace data: the real C++17 codebase plus the missions built on it.
// The raw files in ./dsa2-string-transform/ are a 2026-12-10 snapshot of
// final-sem3-sprint2/dsa-ii-min-cost-string-transform/project-deliverables/src/.
// Check everything with:  bun scripts/check-project-missions.mjs
import README_MD from "./dsa2-string-transform/README.md?raw";
import EDIT_HPP from "./dsa2-string-transform/edit_distance.hpp?raw";
import EDIT_CPP from "./dsa2-string-transform/edit_distance.cpp?raw";
import TEST_CPP from "./dsa2-string-transform/test_suite.cpp?raw";
import DEMO_CPP from "./dsa2-string-transform/cli_demo.cpp?raw";
import BENCH_CPP from "./dsa2-string-transform/benchmark.cpp?raw";
import BUILD_SH from "./dsa2-string-transform/build_and_run.sh?raw";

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
  "for (int i = 1; i <= m; i++) {\n        dp[i][0] = i * delCost;",
  "dp[0][j] = j * insCost;\n    }",
);
const FILL_CELL_FIND = span(
  EDIT_CPP,
  "// Diagonal move costs 0 if chars match, or subCost if they differ",
  "dp[i][j] = min(costDiag, min(costDel, costIns));",
);
const WALK_SAFETY_FIND = span(
  EDIT_CPP,
  "} else {\n            // Otherwise we came from top cell (DELETE a[i - 1])",
);
const BACKTRACK_FIND = span(
  EDIT_CPP,
  "int i = m;\n    int j = n;\n\n    while (i > 0 || j > 0) {",
  "reverse(steps.begin(), steps.end());",
);
const ROW_LOOP_FIND = span(
  EDIT_CPP,
  "// Compute row i using only prevRow and currRow",
  "prevRow.swap(currRow);\n    }",
);
const PRICE_SWAP_FIND = span(
  EDIT_CPP,
  "// Important: Turning A -> B with (ins, del) costs the exact same as",
  "return spaceOptimizedDP(b, a, delCost, insCost, subCost, memoryBytes, opsCount);",
);

export const DSA2_PROJECT = {
  id: "dsa2-string-transform",
  subject: "s2_dsa2",
  title: "Case #148 · Project workspace",
  subtitle: "The real C++17 codebase: read it, run it, break it, fix it.",
  rootLabel: "dsa-ii-min-cost-string-transform/src",
  files: [
    // kind: "doc" | "header" | "source" | "script". runnable:false means it can be read/edited but never compiled here.
    { path: "README.md", kind: "doc", content: README_MD, readOnly: true },
    { path: "edit_distance.hpp", kind: "header", content: EDIT_HPP },
    { path: "edit_distance.cpp", kind: "source", content: EDIT_CPP },
    { path: "test_suite.cpp", kind: "source", content: TEST_CPP },
    { path: "cli_demo.cpp", kind: "source", content: DEMO_CPP },
    {
      path: "benchmark.cpp",
      kind: "source",
      content: BENCH_CPP,
      runnable: false,
      note: "Writes a CSV with <fstream> and times 4096 × 4096 tables, so it runs on the Mac (./build/benchmark), not in the browser sandbox.",
    },
    { path: "build_and_run.sh", kind: "script", content: BUILD_SH, readOnly: true },
  ],
  targets: [
    {
      id: "tests",
      label: "Run test suite",
      command: "./build/test_suite",
      sources: ["edit_distance.cpp", "test_suite.cpp"],
      args: [],
      stdin: "",
      report: "pass-fail",
    },
    {
      id: "demo",
      label: "Run CLI demo",
      command: "./build/cli_demo",
      sources: ["edit_distance.cpp", "cli_demo.cpp"],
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
      brief:
        "Nothing is broken here. Run the test suite and check that all 26 checks pass. Then run the demo on cat and cut.",
      steps: [
        "Open test_suite.cpp and find main(), where every check starts.",
        "Click Run test suite and read the last line. It should say 26 passed, 0 failed.",
        "Click Run CLI demo with the default args: cat cut 1 1 5.",
        "Read the Weighted 2D DP block and note which edit steps it picked.",
      ],
      target: "tests",
      patches: [],
      focus: { file: "test_suite.cpp", find: "int main() {" },
      goal: { type: "all-pass", minPass: 26 },
      hints: [
        "Each check prints one [PASS] or [FAIL] line. The summary at the bottom counts them.",
        "The suite builds a 2500 by 2500 table, so give the run a few seconds.",
      ],
      explain:
        "test_suite.cpp prints one [PASS] or [FAIL] line per check and exits with an error code if any fail. The 26 checks cover normal, boundary, adversarial and invalid inputs.",
    },
    {
      id: "m2-read-the-demo",
      title: "Read the demo output",
      level: "Warm-up",
      brief:
        "Run the demo on cat and cut with insert 1, delete 1, substitute 5. Find the Weighted 2D DP line and read its cost. Then change the costs and watch the cost change.",
      steps: [
        "Run the CLI demo with the default args: cat cut 1 1 5.",
        "Find the line that starts with Weighted 2D DP. It says minCost=2, steps=4.",
        "Change the last three args to 1 1 1 and run again.",
        "Read the new Weighted 2D DP line. The cost drops to 1 because one substitute is now cheap.",
      ],
      target: "demo",
      patches: [],
      focus: {
        file: "cli_demo.cpp",
        find: "EditResult weightedRes = weightedEditDP(source, target, insCost, delCost, subCost);",
      },
      goal: {
        type: "output",
        includes: ["Weighted 2D DP -> minCost=2, steps=4", "Replay Verification: PASS"],
      },
      hints: [
        "The args are the source, the target, then the insert, delete and substitute costs, in that order.",
        "With substitute at 5, the cheaper plan is delete a, then insert u. That is two steps of cost 1.",
      ],
      explain:
        "cli_demo.cpp calls unitCostLevenshtein and weightedEditDP on the same strings. When a substitute costs 5, delete plus insert (cost 2) beats it. At (1,1,1) the single substitute costs 1 and wins.",
    },
    {
      id: "m3-fill-table",
      title: "Write the weighted table fill",
      level: "Core",
      brief:
        "The table fill in weightedEditDP is blank. Write the first column, the first row and the cell rule. Passing means all 26 checks pass.",
      steps: [
        "Open edit_distance.cpp and find weightedEditDP. Read the two TODO blocks.",
        "Write the base cases: the first column and the first row of dp.",
        "Write the rule that fills every other dp[i][j] from its three neighbours.",
        "Run the test suite until it shows 26 passed.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: BASE_CASES_FIND,
          replace: [
            "// TODO (mission 3, part 1): fill the first column and the first row of dp.",
            "    //   First column: dp[i][0] is the cost of deleting the first i chars of A.",
            "    //   First row:    dp[0][j] is the cost of inserting the first j chars of B.",
            "    //   You need one short loop for each.",
          ].join("\n"),
        },
        {
          file: "edit_distance.cpp",
          find: FILL_CELL_FIND,
          replace: [
            "// TODO (mission 3, part 2): fill dp[i][j] from the three cells next to it.",
            "            //   Diagonal (MATCH or SUBSTITUTE): dp[i-1][j-1], plus 0 on a match or subCost on a mismatch.",
            "            //   Up (DELETE a[i-1]):             dp[i-1][j] plus delCost.",
            "            //   Left (INSERT b[j-1]):           dp[i][j-1] plus insCost.",
            "            //   Store the smallest of the three in dp[i][j].",
          ].join("\n"),
        },
        {
          // Without the table, the backtracking walk can fall off the top edge. This keeps the run
          // alive so the learner sees clean [FAIL] lines instead of a crash.
          file: "edit_distance.cpp",
          find: WALK_SAFETY_FIND,
          replace: [
            "} else if (i == 0) {",
            "            // Starter safety net (not in the real code): a half-built table can walk off the top edge.",
            "            // Delete it once your table is right.",
            "            break;",
            "        } else {",
            "            // Otherwise we came from top cell (DELETE a[i - 1])",
          ].join("\n"),
        },
      ],
      focus: { file: "edit_distance.cpp", find: "TODO (mission 3, part 1)" },
      goal: { type: "all-pass", minPass: 26 },
      hints: [
        "dp[i][j] is the cheapest way to turn the first i chars of A into the first j chars of B. Each cell reads three neighbours.",
        "The diagonal step costs 0 when a[i - 1] equals b[j - 1]. Otherwise it costs subCost. Take min() of the three options.",
        "First column: dp[i][0] = i * delCost. First row: dp[0][j] = j * insCost. Those are the empty-string cases.",
      ],
      explain:
        "weightedEditDP stores the cheapest cost for every pair of prefixes. Each cell needs only its diagonal, upper and left neighbours, so two plain loops fill the table. The first row and column are the cases with an empty string.",
    },
    {
      id: "m4-edit-path",
      title: "Rebuild the edit path",
      level: "Core",
      brief:
        "The table is correct, but the backtracking walk is blank. The cost is right and the edit script is empty. Write the walk from the bottom-right cell back to the top-left.",
      steps: [
        "Open weightedEditDP and read the note above the TODO block.",
        "Walk from dp[m][n] to dp[0][0]. At each cell pick MATCH or SUBSTITUTE, then INSERT, then DELETE.",
        "Record one EditStep for each move, with every field filled in.",
        "Put the steps in forward order and run the test suite until it shows 26 passed.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: BACKTRACK_FIND,
          replace: [
            "// TODO (mission 4): walk back from dp[m][n] to dp[0][0] and record one EditStep per move.",
            "    //   Start with i = m and j = n. Keep going until both are 0.",
            "    //   Try the moves in the order of the note above: diagonal, then INSERT (left), then DELETE (up).",
            "    //   Each EditStep needs op, posA, posB, fromChar, toChar and cost. Use '-' for a missing char.",
            "    //   The steps come out from end to start, so put them in forward order before you finish.",
          ].join("\n"),
        },
      ],
      focus: { file: "edit_distance.cpp", find: "TODO (mission 4)" },
      goal: { type: "all-pass", minPass: 26 },
      hints: [
        "Use a while loop that runs while i > 0 or j > 0. In each pass, move to exactly one neighbour cell.",
        "Check the diagonal first, and only when i > 0 and j > 0. It fits when dp[i][j] equals dp[i - 1][j - 1] plus 0 or subCost.",
        "Next check INSERT: j > 0 and dp[i][j] == dp[i][j - 1] + insCost. If it fails, the move was a DELETE. Finish with reverse(steps.begin(), steps.end()).",
      ],
      explain:
        "weightedEditDP walks the table backwards and asks which neighbour each cost came from. It tries INSERT before DELETE, so the forward script prefers DELETE first. The steps are pushed end first, so the final reverse puts them in order. replayAndCheck then proves the script really turns A into B.",
    },
    {
      id: "m5-two-rows",
      title: "Two rows are enough",
      level: "Core",
      brief:
        "The row loop of spaceOptimizedDP is blank, so it returns the wrong cost. Write it so only two rows are kept in memory. Passing means all 26 checks pass.",
      steps: [
        "Open spaceOptimizedDP and read the TODO block. The swap and row 0 are already done.",
        "For each row i, set currRow[0], then fill currRow[1..n] from prevRow and currRow.",
        "Make currRow the new prevRow without copying it.",
        "Run the test suite until it shows 26 passed.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: ROW_LOOP_FIND,
          replace: [
            "// TODO (mission 5): compute rows 1..m using only prevRow and currRow.",
            "    //   Row 0 is already in prevRow. For each row i from 1 to m:",
            "    //     currRow[0] is the cost of deleting the first i chars of A.",
            "    //     currRow[j] for j = 1..n is the smallest of diagonal, DELETE and INSERT, like the 2D table.",
            "    //       Diagonal and DELETE read prevRow. INSERT reads currRow[j - 1].",
            "    //     Then make currRow the new prevRow without copying it.",
            "    //   Add one to opsCount for every cell you fill.",
            "    //   After the last row, the answer sits in prevRow[n].",
          ].join("\n"),
        },
      ],
      focus: { file: "edit_distance.cpp", find: "TODO (mission 5)" },
      goal: { type: "all-pass", minPass: 26 },
      hints: [
        "Row i only needs row i - 1. The cell above is prevRow[j], the diagonal is prevRow[j - 1], and the left cell is currRow[j - 1].",
        "The 2D version used dp[i - 1][j - 1], dp[i - 1][j] and dp[i][j - 1]. Replace dp[i - 1] with prevRow and dp[i] with currRow.",
        "End each row with prevRow.swap(currRow). It swaps the vectors in O(1), so the finished row becomes the previous one.",
      ],
      explain:
        "spaceOptimizedDP computes each row from the one before it, so two vectors replace the whole table. Memory drops to O(min(m, n)) after the swap makes the second string the shorter one. The test suite checks it against the 2D answer on every case.",
    },
    {
      id: "m6-price-swap",
      title: "Bug hunt: the price swap",
      level: "Stretch",
      brief:
        "A real bug is planted. The cost for AB → ABCD with weights (1,4,10) comes out wrong in one method. Find it and fix it. Passing means all 26 checks pass.",
      steps: [
        "Run the test suite and list the [FAIL] names. Look for AB -> ABCD.",
        "Run the CLI demo with args AB ABCD 1 4 10. Compare the Weighted 2D DP cost with the Score-Only 1D DP cost.",
        "Work out which method is right. Turning AB into ABCD means inserting C and D, so the cost is 2.",
        "Find where the wrong method treats the strings as flipped, fix it, and run the suite again.",
      ],
      target: "tests",
      patches: [
        {
          file: "edit_distance.cpp",
          find: PRICE_SWAP_FIND,
          replace: [
            "if (m < n) {",
            "        return spaceOptimizedDP(b, a, insCost, delCost, subCost, memoryBytes, opsCount);",
          ].join("\n"),
        },
      ],
      focus: { file: "edit_distance.cpp", find: "int spaceOptimizedDP(const string& a, const string& b," },
      goal: { type: "all-pass", minPass: 26 },
      hints: [
        "The 2D DP and the 1D DP disagree. The wrong one is the method that changes the strings before it starts.",
        "Look at spaceOptimizedDP. When m < n it calls itself with b and a swapped. Ask what that does to inserting and deleting.",
        "Going from B back to A turns every INSERT into a DELETE. The recursive call must swap delCost and insCost as well.",
      ],
      explain:
        "Turning A into B with (ins, del) costs the same as turning B into A with (del, ins). spaceOptimizedDP flips the strings to keep its rows short, so it must flip insCost and delCost too. Without that, it breaks whenever the lengths differ and the two prices differ.",
    },
    {
      id: "m7-add-your-test",
      title: "Add your own test",
      level: "Stretch",
      brief:
        "The suite has 26 checks. Add one more. Call verifyAllMethods for two strings and costs of your choice, with the cost you worked out by hand. Passing means 27 checks pass.",
      steps: [
        "Open test_suite.cpp and find the Normal Cases section in main().",
        "Pick two short strings and three costs. Work out the cheapest cost on paper.",
        "Add a verifyAllMethods call with a new name, your strings, your costs and your expected cost.",
        "Run the test suite and look for 27 passed. If your line says FAIL, check your hand-worked cost first.",
      ],
      target: "tests",
      patches: [],
      focus: { file: "test_suite.cpp", find: 'verifyAllMethods("Normal: kitten -> sitting (2,2,3)",' },
      goal: { type: "all-pass", minPass: 27 },
      hints: [
        "verifyAllMethods takes a test name, string a, string b, then insCost, delCost, subCost and the expected cost.",
        'Example: verifyAllMethods("Mine: flaw -> lawn (1,1,1)", "flaw", "lawn", 1, 1, 1, 2); Delete f, insert n. Cost 2.',
      ],
      explain:
        "verifyAllMethods runs the 2D DP, the two-row DP, the replay check and, for short strings, the naive oracle on one case. A new case proves all four agree with your hand-worked cost. That is how the real suite grew.",
    },
  ],
};

export default DSA2_PROJECT;
