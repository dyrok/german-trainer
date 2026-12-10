// Case #148 project workspace data: the real Python codebase plus the missions built on it.
// The raw files in ./dsa2-string-transform/ are a 2026-12-11 copy of the final
// final-sem3-sprint2/dsa-ii-min-cost-string-transform/src/ (main.py, results.csv, runtime.png),
// without any "Roll No:" line. The code runs in the browser with Pyodide (see utils/pyodideRunner.js).
// Check everything with:  bun scripts/check-project-missions.mjs
import MAIN_PY from "./dsa2-string-transform/main.py?raw";
import RESULTS_CSV from "./dsa2-string-transform/results.csv?raw";
import RUNTIME_PNG from "./dsa2-string-transform/runtime.png?url";

// Mission patches are cut straight out of the original file, so a `find` is always an exact
// substring. The start marker must occur exactly once; otherwise this throws and the validator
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
const TABLE_FILL_FIND = span(
  MAIN_PY,
  "for i in range(m + 1):",
  "dp[i - 1][j] + delete, dp[i][j - 1] + ins, dp[i - 1][j - 1] + change\n            )",
);
const TRACEBACK_FIND = span(
  MAIN_PY,
  "i, j = m, n",
  "edits.reverse()  # Traceback starts at the end, so put the steps in order.",
);
const ROW_LOOP_FIND = span(MAIN_PY, "for i in range(1, len(a) + 1):", "prev = cur");
const REPLAY_FIND = span(
  MAIN_PY,
  'pos, result, cost = 0, "", 0',
  "return (result, cost) if pos == len(a) else (None, None)",
);
// The whole line, with the newline and indent before it, so removing it leaves no blank gap.
const COST_SWAP_FIND = "\n        ins, delete = delete, ins  # Reversing direction also reverses these costs.";
// Used by the table-fill starter so a blank table fails with a clean assert, not an IndexError.
const TRACEBACK_DELETE_FIND = 'edits.append(("delete", a[i - 1], ""))';

export const DSA2_PROJECT = {
  id: "dsa2-string-transform",
  runtime: "python",
  // Bump when the files change, so edits saved against older code never load.
  storageVersion: 3,
  subject: "s2_dsa2",
  title: "Case #148 · Project workspace",
  subtitle: "The real Python code: read it, run it in your browser, break it, fix it.",
  rootLabel: "dsa-ii-min-cost-string-transform/src",
  files: [
    // kind: "doc" | "source" | "image". Images are shown, never edited or sent to Python.
    { path: "main.py", kind: "source", content: MAIN_PY },
    {
      path: "results.csv",
      kind: "doc",
      content: RESULTS_CSV,
      readOnly: true,
      note: "The benchmark output used in the report: 20 rows, every row PASS. Times are medians in milliseconds.",
    },
    {
      path: "runtime.png",
      kind: "image",
      src: RUNTIME_PNG,
      readOnly: true,
      note: "The graph the benchmark drew: median time against string length for full_dp and two_row.",
    },
  ],
  targets: [
    {
      id: "tests",
      label: "Run tests",
      tab: "tests",
      command: "python3 main.py",
      entry: "main.py",
      args: ["--test"],
      timeoutMs: 30000,
    },
    {
      id: "demo",
      label: "Run demo",
      tab: "demo",
      command: "python3 main.py",
      entry: "main.py",
      args: ["cat", "cut", "1", "1", "5"],
      editableArgs: true,
      timeoutMs: 20000,
    },
    {
      id: "benchmark",
      label: "Run benchmark",
      tab: "benchmark",
      command: "python3 main.py",
      entry: "main.py",
      args: ["--benchmark"],
      packages: ["matplotlib"],
      timeoutMs: 90000,
      note: "Times all three methods and draws the graph with matplotlib. The first benchmark downloads matplotlib (about 13 MB more).",
    },
  ],
  missions: [
    {
      id: "m1-tour",
      title: "Tour the project",
      level: "Warm-up",
      brief: "Nothing is broken here. Run the tests and check that they pass. Then run the demo on cat and cut.",
      steps: [
        "Open main.py and find test(). Its cases are tuples: A, B, insert, delete, substitute, expected cost.",
        "Click Run tests. The first run loads Python into your browser, which takes a few seconds.",
        "Read the last line. It should start with PASS: and say 12 test cases.",
        "Scan main.py for the four workers: naive, full_dp, two_row and replay.",
      ],
      target: "tests",
      patches: [],
      focus: { file: "main.py", find: "def test():" },
      goal: { type: "output", includes: ["PASS: 12 test cases"] },
      hints: [
        "A failing check stops the run with a traceback that ends in AssertionError. A pass prints one PASS: line.",
        "The 1125 small comparisons are every pair of short a and b strings, under five cost settings.",
      ],
      explain:
        "test() checks 12 hand-worked cases, 3 invalid costs and 1125 small pairs. For each pair the table DP, the two-row DP, naive recursion and the replay check must agree. The first check that disagrees stops the run with an AssertionError.",
    },
    {
      id: "m2-read-the-demo",
      title: "Read the demo output",
      level: "Warm-up",
      brief:
        "Run the demo on cat and cut with insert 1, delete 1 and substitute 5. Read both edit lists, then change the costs.",
      steps: [
        "Run the demo with the default args: cat cut 1 1 5.",
        "Find the line Weighted costs : 2 and read the four steps under it.",
        "Change the last three args to 1 1 1 and run again.",
        "The weighted cost drops to 1, because one substitute is now cheap.",
      ],
      target: "demo",
      patches: [],
      focus: { file: "main.py", find: "for label, costs in [" },
      goal: { type: "output", includes: ["Unit costs : 1", "Weighted costs : 2", "Replay: PASS"] },
      hints: [
        "The args are A, B, then the insert, delete and substitute costs, in that order.",
        "With substitute at 5, delete a then insert u costs 2. That beats one substitute at 5.",
        "Each step line shows the action, the old letter and the new letter. An insert has an empty old letter.",
      ],
      explain:
        "main() runs full_dp twice: once with every cost 1, which is plain Levenshtein, and once with your costs. It replays each edit list to check it, and two_row must report the same weighted cost.",
    },
    {
      id: "m3-fill-table",
      title: "Write the table fill",
      level: "Core",
      brief:
        "The table fill in full_dp is blank. Write the first column, the first row and the cell rule. Passing means the PASS: line appears.",
      steps: [
        "Open main.py and find full_dp. Read the TODO block.",
        "Write the first column and the first row of dp.",
        "Write the rule that fills every other dp[i][j] from its three neighbours.",
        "Run the tests until the PASS: line appears.",
      ],
      target: "tests",
      patches: [
        {
          file: "main.py",
          find: TABLE_FILL_FIND,
          replace: [
            "# TODO (mission 3): fill the table dp, which holds only zeros for now.",
            "    #   First column: dp[i][0] is the cost of deleting the first i letters of a.",
            "    #   First row: dp[0][j] is the cost of inserting the first j letters of b.",
            "    #   Every other cell dp[i][j] is the cheapest of three moves:",
            "    #     delete a[i - 1]: dp[i - 1][j] + delete",
            "    #     insert b[j - 1]: dp[i][j - 1] + ins",
            "    #     keep or change: dp[i - 1][j - 1] + change, where change is 0 for equal letters, else sub",
            "    pass",
          ].join("\n"),
        },
        {
          // With a blank table the traceback could step off the top edge. This keeps the run alive,
          // so the learner sees a clean AssertionError. It is harmless once the table is right.
          file: "main.py",
          find: TRACEBACK_DELETE_FIND,
          replace: [
            "if i == 0:  # starter safety net (not in the real code), you can leave it",
            '                edits.append(("insert", "", b[j - 1]))',
            "                j -= 1",
            "                continue",
            '            edits.append(("delete", a[i - 1], ""))',
          ].join("\n"),
        },
      ],
      focus: { file: "main.py", find: "# TODO (mission 3): fill the table dp, which holds only zeros for now." },
      goal: { type: "output", includes: ["PASS: 12 test cases"] },
      hints: [
        "Turning the first i letters of a into nothing takes i deletes, so dp[i][0] = i * delete.",
        "Making the first j letters of b from nothing takes j inserts, so dp[0][j] = j * ins.",
        "For the cell rule, work out the three options and keep the smallest with min(...).",
      ],
      explain:
        "dp[i][j] is the cheapest way to turn the first i letters of a into the first j letters of b. The edges are pure deletes or pure inserts. Every other cell picks the cheapest of three moves.",
    },
    {
      id: "m4-traceback",
      title: "Write the traceback",
      level: "Core",
      brief:
        "full_dp gets the right cost, but its edit list is a dear placeholder. Write the traceback from the last cell.",
      steps: [
        "Find the traceback TODO in full_dp.",
        "Start at i, j = m, n and loop while i > 0 or j > 0.",
        "At each cell choose match, substitute, insert or delete, append the step and move back.",
        "Delete the placeholder line and reverse the list at the end. Run the tests until PASS: appears.",
      ],
      target: "tests",
      patches: [
        {
          file: "main.py",
          find: TRACEBACK_FIND,
          replace: [
            "# TODO (mission 4): trace back from dp[m][n] to dp[0][0] and fill edits.",
            "    #   Start with i, j = m, n and loop while i > 0 or j > 0.",
            '    #   Same letters: ("match", a[i - 1], b[j - 1]), then i and j both go down.',
            '    #   Else if dp[i][j] == dp[i - 1][j - 1] + sub: ("substitute", a[i - 1], b[j - 1]), both go down.',
            '    #   Else if dp[i][j] == dp[i][j - 1] + ins: ("insert", "", b[j - 1]), only j goes down.',
            '    #   Otherwise: ("delete", a[i - 1], ""), only i goes down.',
            "    #   The steps come out backwards, so reverse the list at the end.",
            "    # Starter placeholder (delete it): a valid but dear list, delete all of a, then insert all of b.",
            '    edits = [("delete", ch, "") for ch in a] + [("insert", "", ch) for ch in b]',
          ].join("\n"),
        },
      ],
      focus: { file: "main.py", find: "# TODO (mission 4): trace back from dp[m][n] to dp[0][0] and fill edits." },
      goal: { type: "output", includes: ["PASS: 12 test cases"] },
      hints: [
        "Check that i and j are both non-zero before you read a[i - 1] or b[j - 1].",
        "An insert uses no letter of a, so only j goes down. A delete uses no letter of b, so only i goes down.",
        'Example step: edits.append(("insert", "", b[j - 1])) and then j -= 1.',
      ],
      explain:
        "The table stores costs, not moves. The traceback asks which neighbour each cost came from. A fixed tie order gives the same edit list every time.",
    },
    {
      id: "m5-two-rows",
      title: "Fill the two-row DP",
      level: "Core",
      brief: "two_row keeps only two rows of the table, but its row loop is blank. Fill it so its cost matches full_dp.",
      steps: [
        "Find two_row in main.py. prev holds the row above and cur is the row you fill.",
        "For each row i, start cur with i * delete, then fill each cur[j] like a cell of the full table.",
        "Set prev = cur at the end of each row.",
        "Run the tests until the PASS: line appears.",
      ],
      target: "tests",
      patches: [
        {
          file: "main.py",
          find: ROW_LOOP_FIND,
          replace: [
            "# TODO (mission 5): for each row i from 1 to len(a), build the row cur from prev (the row above).",
            "    #   cur starts with i * delete, then cur[j] is the smallest of the diagonal,",
            "    #   up (prev[j] + delete) and left (cur[j - 1] + ins). Then prev = cur.",
            "    pass",
          ].join("\n"),
        },
      ],
      focus: { file: "main.py", find: "# TODO (mission 5): for each row i from 1 to len(a), build the row cur from prev (the row above)." },
      goal: { type: "output", includes: ["PASS: 12 test cases"] },
      hints: [
        "cur[j] uses prev[j - 1] for the diagonal, prev[j] for up and cur[j - 1] for left.",
        "cur = [i * delete] + [0] * len(b) makes a fresh row with its first cell set.",
        "After the last row the answer sits in prev[-1], which the function already returns.",
      ],
      explain:
        "Each row of the table needs only the row above it. Two rows give the same cost with memory for just min(m, n) + 1 numbers. The price is that no edit list can be rebuilt.",
    },
    {
      id: "m6-write-the-checker",
      title: "Write the replay checker",
      level: "Core",
      brief: "replay should check an edit list on its own, but right now it rejects every list. Write the real check.",
      steps: [
        "Find replay in main.py. Right now it returns None, None.",
        "Walk the edits, building a result string and moving through a.",
        "Return the result and the cost only if all of a was used.",
        "Run the tests. Every case must replay to exactly (b, cost).",
      ],
      target: "tests",
      patches: [
        {
          file: "main.py",
          find: REPLAY_FIND,
          replace: [
            "# TODO (mission 6): replay the edits on a and add up their cost.",
            "    #   Every action except insert uses the next letter of a. That letter a[pos] must equal old,",
            "    #   or the list is wrong, so return None, None.",
            '    #   A match needs old == new. match, substitute and insert add new to the result.',
            '    #   substitute costs sub, insert costs ins and delete costs delete. Any other action is wrong.',
            "    #   At the end all of a must be used (pos == len(a)). Then return result, cost.",
            "    return None, None  # starter: rejects every list",
          ].join("\n"),
        },
      ],
      focus: { file: "main.py", find: "# TODO (mission 6): replay the edits on a and add up their cost." },
      goal: { type: "output", includes: ["PASS: 12 test cases"] },
      hints: [
        "Keep pos for the next unused letter of a. Every action except insert uses a[pos].",
        "Reject a match whose old and new letters differ, and any action that is not one of the four.",
        "Costs: substitute adds sub, insert adds ins, delete adds delete, match adds nothing.",
      ],
      explain:
        "A checker that does not trust the DP can catch mistakes the DP cannot see in itself. It rebuilds b from a using only the edit list, then adds up the cost again.",
    },
    {
      id: "m7-cost-swap",
      title: "Find the swap bug",
      level: "Core",
      brief: "Someone tidied two_row and now some tests fail. Find the bug. Passing means the PASS: line appears.",
      steps: [
        "Run the tests and read the AssertionError. Note the line it points at.",
        "Run the demo with a ab 2 5 3. Compare Weighted costs with Two-row weighted cost.",
        "Read the start of two_row, where it swaps a and b.",
        "Fix it and run the tests until PASS: appears.",
      ],
      target: "tests",
      patches: [{ file: "main.py", find: COST_SWAP_FIND, replace: "" }],
      focus: { file: "main.py", find: "if len(b) > len(a):" },
      goal: { type: "output", includes: ["PASS: 12 test cases"] },
      hints: [
        "full_dp and two_row disagree only when the insert and delete costs differ.",
        "Turning b into a is the reverse job. Every insert becomes a delete.",
        "When a and b swap places, the insert and delete costs must swap too.",
      ],
      explain:
        "cost(A to B) with (ins, delete) equals cost(B to A) with (delete, ins). two_row swaps the strings to keep its rows short, so it must swap the two costs as well.",
    },
    {
      id: "m8-add-your-test",
      title: "Add your own test",
      level: "Stretch",
      brief:
        "The suite has 12 cases. Add one more tuple to the cases list with strings and costs you pick, and the cost you work out by hand.",
      steps: [
        "Open main.py and find the cases list inside test().",
        "Pick two short strings and three costs. Work out the cheapest cost on paper.",
        "Add a tuple: A, B, insert, delete, substitute, expected cost.",
        "Run the tests and look for 13 test cases. If it fails, check your hand-worked cost first.",
      ],
      target: "tests",
      patches: [],
      focus: { file: "main.py", find: '("sameword", "sameword", 2, 3, 4, 0),' },
      goal: { type: "output", includes: ["PASS: 13 test cases"] },
      hints: [
        "Each tuple is (a, b, ins, delete, sub, expected), like the ones above it.",
        'Example: ("flaw", "lawn", 1, 1, 1, 2), because you delete f and insert n. Cost 2.',
      ],
      explain:
        "Your case runs through full_dp, two_row, naive recursion, replay and the reverse-direction check. It proves they all agree with your hand-worked cost.",
    },
  ],
};

export default DSA2_PROJECT;
