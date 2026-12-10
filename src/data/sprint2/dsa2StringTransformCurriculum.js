/**
 * Sem 3 Sprint 2 · DSA II · Minimum-Cost String Transformation (Case Study #148), Python version.
 *
 * Source of truth: /Users/ns/code/final-sem3-sprint2/dsa-ii-min-cost-string-transform/
 *   src/main.py, src/results.csv and problem-statement.md, plus the student's study roadmap
 *   (DSA_Viva_Study_Roadmap.md). Every code line in a "Real code" card is copied from main.py.
 *   Every number comes from a real run (`python3 main.py --test`, `python3 main.py cat cut 1 1 5`),
 *   from results.csv, or from running the real naive() with a call counter.
 *
 * Sourced stories (checked on the web before use):
 *   Damerau, Communications of the ACM, March 1964 (more than 80% of misspellings are one slip).
 *   Levenshtein, 1965 (edit distance for error-correcting codes; English translation 1966).
 *   Needleman and Wunsch, Journal of Molecular Biology 48, 1970 (aligning two protein sequences).
 *   Wagner and Fischer, "The String-to-String Correction Problem", Journal of the ACM 21(1), 1974.
 *   Hirschberg, Communications of the ACM 18(6), 1975 (linear-space alignment).
 *   Bellman, Eye of the Hurricane (1984), p. 159, as quoted on Wikipedia, Dynamic programming.
 *   Norvig, "How to Write a Spelling Corrector", 2007.
 *   Paulson, Quora answer ("1+1+1+1+1+1+1+1 ="), as retold at thecoducer.pages.dev, 2019.
 * Scenes: src/components/duolingo/StoryAnimS2Dsa2.jsx and StoryAnimS2Dsa2Part2.jsx. A story card with a
 * `sceneKey` shows that animation; the keys are registered in StoryIllustrations.jsx.
 */

/* ───────────────────────── small builders ───────────────────────── */

const story = (title, body, { visual, sceneKey, char = "byte", badge } = {}) => ({
  kind: "story",
  badge: badge || (sceneKey ? "Watch it run" : "The story"),
  title,
  character: char,
  body,
  visual,
  sceneKey,
});

const steps = (title, items, quickCheck, { char = "nova", badge = "How it works" } = {}) => ({
  kind: "steps",
  badge,
  title,
  character: char,
  steps: items,
  quickCheck,
});

const code = (title, lines, { char = "rex", badge = "Real code · main.py" } = {}) => ({
  kind: "code",
  badge,
  title,
  character: char,
  lines,
});

const qc = (prompt, options, answer, explain) => ({ prompt, options, answer, explain });

const mcq = (prompt, options, answer, explain, extra = {}) => ({ type: "mcq", prompt, options, answer, explain, ...extra });
const predict = (prompt, options, answer, explain, extra = {}) => ({ type: "predict", prompt, options, answer, explain, ...extra });
const tf = (prompt, answer, explain, extra = {}) => ({ type: "truefalse", prompt, answer, explain, ...extra });
const pairs = (prompt, list, explain, extra = {}) => ({ type: "matchpairs", prompt, pairs: list, explain, ...extra });
const fill = (prompt, codeBefore, codeAfter, options, answer, explain, extra = {}) => ({
  type: "fillblank",
  prompt,
  codeBefore,
  codeAfter,
  options,
  answer,
  explain,
  ...extra,
});
const bug = (prompt, lines, bugLine, explain, extra = {}) => ({ type: "spotbug", prompt, lines, bugLine, explain, ...extra });
const order = (prompt, answerTokens, explain, extra = {}) => ({
  type: "codeblocks",
  prompt,
  // Same blocks, shown in a different order, so the learner has to build the sequence.
  tokens: [...answerTokens.slice(2), ...answerTokens.slice(0, 2)],
  answerTokens,
  explain,
  ...extra,
});

const lesson = ({ id, title, subtitle, xp = 25, concept, tag, cards, keyIdea, challenges }) => ({
  id,
  title,
  subtitle,
  xp,
  vizId: null,
  fromScratch: { conceptTitle: concept, zeroPrereqTag: tag, cards },
  keyIdea,
  challenges,
});

const ref = (label, url) => ({ label, url });
const YT = "https://www.youtube.com/watch?v=";
const NISHANTH = YT + "4Pb81ZC4k8I";

export const S2_DSA2_COURSE = {
  id: "s2_dsa2",
  title: "S2 · DSA II · String Transform (#148)",
  subtitle: "Weighted edit distance in Python: recursion, dynamic programming, benchmarks and the viva",
  badge: "S2DP",
  credits: "Sprint 2 Case #148 · Python",
  langTag: "Python 3 · DP · Viva",
  units: [
    /* ───────────────── UNIT 1: THE PROBLEM ───────────────── */
    {
      id: "s2-dsa2py-u1",
      unitNum: 1,
      co: "Unit 1 · The problem",
      title: "Unit 1 · The problem and cat to cut",
      subtitle: "Cheapest edits, not fewest edits",
      guidebook: {
        overview:
          "Case study #148 asks one question: what is the cheapest list of edits that turns one string into another, when each kind of edit has its own price? The edits are insert, delete and substitute. A match keeps a letter and costs 0. The whole project is one file, `main.py`.",
        keyPoints: [
          "Source is the string you start with. Target is the string you want.",
          "Insert adds a letter, delete removes one, substitute swaps one letter for another. A match keeps a letter for free.",
          "A weight is the price of one kind of edit. The program takes three: insert, delete and substitute.",
          "Levenshtein distance is the special case where all three weights are 1. Weighted edit distance lets them differ.",
          "`cat` to `cut` with costs (1,1,1) is one substitute, cost 1. With (1,1,5) it is delete `a` and insert `u`, cost 2.",
          "Two edits can cost less than one. The number of edits and the total weighted cost are different things.",
        ],
        blueprintLabel: "Real output of: python3 main.py cat cut 1 1 5",
        blueprintCode: `Unit costs : 1
  match 'c' -> 'c'
  substitute 'a' -> 'u'
  match 't' -> 't'
  Replay: PASS
Weighted costs : 2
  match 'c' -> 'c'
  delete 'a' -> ''
  insert '' -> 'u'
  match 't' -> 't'
  Replay: PASS
Two-row weighted cost: 2`,
        comparisonTable: {
          headers: ["Costs (insert, delete, substitute)", "Cheapest plan for cat to cut", "Total"],
          rows: [
            ["(1,1,1)", "Substitute a with u", "1"],
            ["(1,1,2)", "Tie. The code picks substitute", "2"],
            ["(1,1,5)", "Delete a, then insert u", "2"],
          ],
        },
        labProblems: [
          "Run `python3 main.py cat cut 1 1 5` and read the output line by line.",
          "Change the last number to 1, then 2, then 5. When does the plan change?",
          "Open the Case #148 project workspace tile and run the same command there.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u1-l1",
          title: "Cheapest edits, not fewest",
          subtitle: "What goes in, what comes out, and cat to cut",
          concept: "A price on every edit",
          tag: "Ground Zero",
          cards: [
            story(
              "Counting slips: a 1960s idea",
              [
                "In 1964, Damerau studied spelling mistakes for a search system. More than 80% were a single slip: one letter added, dropped, changed or swapped.",
                "So a good question is: how many slips turn one word into another? In 1965 Vladimir Levenshtein defined that count for error-correcting codes. It is now called Levenshtein distance.",
                "Plain counting treats every slip as equal. Case study #148 gives each kind of slip its own price. The question becomes: what is the cheapest list of edits?",
                "Source: Damerau, Communications of the ACM, March 1964. Levenshtein, 1965 (English translation 1966).",
              ],
              {
                visual: {
                  type: "compare",
                  left: { label: "Plain counting (Levenshtein)", value: "Every edit costs 1", sub: "cat to cut is 1" },
                  right: { label: "Weighted (case study #148)", value: "Each edit has a price", sub: "cat to cut is 1 or 2" },
                  caption: "The edits are the same. Only the prices change.",
                },
              }
            ),
            steps(
              "What goes in, what comes out",
              [
                "Input: a source string, a target string, and three costs: insert, delete, substitute.",
                "Costs must be non-negative whole numbers. The program rejects anything else.",
                "Output: the minimum total cost, plus a list of edits that achieves it.",
                "A match means the same letter on both sides. It is free and keeps the letter.",
                "Run it like this: `python3 main.py cat cut 1 1 5`. The last three numbers are insert, delete, substitute.",
              ],
              qc(
                "In `python3 main.py cat cut 1 1 5`, which number is the substitute cost?",
                ["The last one, 5", "The first one, 1", "The middle one, 1"],
                "The last one, 5",
                "The order is A, B, insert cost, delete cost, substitute cost. So the substitute cost is the last number."
              )
            ),
            story(
              "Same words, two price lists",
              [
                "Turn `cat` into `cut`. Make every edit cost 1. Swap `a` for `u`: one substitute, total 1.",
                "Now make a substitute cost 5. That swap costs 5. Delete `a` (1) then insert `u` (1) costs only 2.",
                "So two edits beat one edit. The program minimises total cost, not the number of edits.",
              ],
              {
                sceneKey: "s2py-signboard",
                visual: {
                  type: "compare",
                  left: { label: "Costs (1,1,1)", value: "Cost 1", sub: "Substitute a with u" },
                  right: { label: "Costs (1,1,5)", value: "Cost 2", sub: "Delete a, insert u" },
                  caption: "A dearer substitute makes two cheap edits the better plan.",
                },
              }
            ),
            code("How main() runs it twice", [
              ["for label, costs in [", "main() loops over two cost settings."],
              ['    ("Unit costs", (1, 1, 1)),', "First: every edit costs 1. This is Levenshtein distance."],
              ['    ("Weighted costs", (ins, delete, sub)),', "Second: the three costs you typed."],
              ["]:", ""],
              ["    score, edits = full_dp(a, b, *costs)", "Same function, different costs. It returns the cost and a list of edits."],
              ['print("Two-row weighted cost:", two_row(a, b, ins, delete, sub))', "At the end it also prints the memory-saving score."],
            ]),
          ],
          keyIdea: {
            summary: "Each edit has its own price, so the cheapest plan can use more edits.",
            invariant: "A match costs 0. Insert, delete and substitute cost ins, delete and sub.",
            time: "5 min",
            space: "Weighted cost",
          },
          challenges: [
            predict(
              "Costs are insert 1, delete 1, substitute 5. What is the cheapest cost to turn `cat` into `cut`?",
              ["1", "2", "5", "6"],
              "2",
              "Delete a for 1, insert u for 1. Total 2 beats one substitute at 5."
            ),
            mcq(
              "Which pair is true for cat to cut with costs (1,1,1) and then (1,1,5)?",
              ["1, then 2", "2, then 1", "1, then 1", "5, then 2"],
              "1, then 2",
              "With (1,1,1) one substitute costs 1. With (1,1,5) the plan flips to delete plus insert, cost 2."
            ),
            tf(
              "The cheapest plan always uses the fewest edits.",
              false,
              "Cost is the sum of prices. Two cheap edits (total 2) can beat one costly edit (5).",
              { hint: "Add up the prices. Do not count the edits." }
            ),
            pairs(
              "Match each term to its meaning.",
              [
                ["Source", "The string you start with"],
                ["Target", "The string you want at the end"],
                ["Weight", "The price of one kind of edit"],
                ["Match", "Keep a letter that already agrees, cost 0"],
              ],
              "Source and target are the two strings. Weights are the three prices. A match is free."
            ),
            mcq(
              "What does `python3 main.py cat cut 1 1 5` print first?",
              ["Unit costs : 1", "Weighted costs : 2", "Two-row weighted cost: 2", "Usage"],
              "Unit costs : 1",
              "main() solves with unit costs first, then with your costs, then prints the two-row score."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u1-l2",
          title: "Same words, new prices",
          subtitle: "When the cheapest plan flips, and why direction matters",
          concept: "Read the price tag",
          tag: "Weights",
          cards: [
            story(
              "Prices from a real science paper",
              [
                "In 1970, Needleman and Wunsch compared the amino-acid sequences of two proteins. They laid every pair of positions out as a grid and looked for the best path.",
                "Their method takes a scoring scheme and a gap penalty. So a missing letter and a changed letter can be priced differently. Case study #148 does the same with edit costs.",
                "Watch the substitute price go from 1 to 2 to 5. The cheapest plan flips. At 2 there is a tie, and our code picks substitute.",
                "Source: Needleman and Wunsch, Journal of Molecular Biology, 1970.",
              ],
              {
                sceneKey: "s2py-price-dial",
                visual: {
                  type: "boxes",
                  items: ["sub 1: substitute wins", "sub 2: tie", "sub 5: delete + insert wins"],
                  highlight: [2],
                  caption: "Insert and delete stay at 1. Only the substitute price moves.",
                },
              }
            ),
            steps(
              "Reading the price tag",
              [
                "Plan A: one substitute. It costs `sub`.",
                "Plan B: delete `a`, then insert `u`. It costs `delete + ins`.",
                "Plan B wins only when `delete + ins` is smaller than `sub`.",
                "With (1,1,5): 2 is smaller than 5, so plan B wins. With (1,1,1): 2 is bigger than 1, so plan A wins.",
                "With (1,1,2): 2 equals 2, a tie. The traceback checks substitute first, so it picks substitute.",
              ],
              qc(
                "Costs are (insert 1, delete 1, substitute 2). What weighted cost does `python3 main.py cat cut 1 1 2` print?",
                ["2", "1", "3"],
                "2",
                "Both plans cost 2. The program prints cost 2 with the substitute path."
              )
            ),
            steps(
              "Direction matters",
              [
                "Costs can be asymmetric. Insert and delete may have different prices.",
                "Test case: empty string to `abc` with (2,3,4) costs 6. That is three inserts at 2.",
                "Test case: `abc` to the empty string with (2,3,4) costs 9. That is three deletes at 3.",
                "So turning A into B and turning B into A can cost different amounts.",
                "Remember this. It explains why `two_row()` swaps `ins` and `delete`.",
              ],
              qc(
                "With (insert 2, delete 3, substitute 4), what does `abc` to the empty string cost?",
                ["9", "6", "12"],
                "9",
                "Three deletes at 3 each make 9. It is one of the cases in test()."
              )
            ),
            code("How the three costs get in", [
              ["elif len(sys.argv) == 6:", "Six words on the command line: script, A, B and three costs."],
              ["    a, b = sys.argv[1:3]", "The two strings."],
              ["        ins, delete, sub = map(int, sys.argv[3:])", "The three costs as whole numbers. The text 1.5 fails here."],
              ["        check_costs(ins, delete, sub)", "Then check_costs rejects negative costs."],
            ]),
          ],
          keyIdea: {
            summary: "Change one price and the cheapest plan can flip. Direction matters when insert and delete differ.",
            invariant: "Plan B (delete + insert) beats plan A (substitute) only when delete + ins < sub.",
            time: "5 min",
            space: "Cost models",
          },
          challenges: [
            mcq(
              "Costs are (1,1,2). cat to cut has a tie. Which plan does the program choose?",
              ["Substitute a with u", "Delete a, then insert u", "It reports an error", "It picks at random"],
              "Substitute a with u",
              "The traceback tries match, then substitute, then insert, else delete. Substitute comes first."
            ),
            predict(
              "With costs (2,3,4), what does turning `abc` into an empty string cost?",
              ["9", "6", "4", "12"],
              "9",
              "Three deletes at 3 each make 9."
            ),
            tf(
              "With insert 1 and delete 4, turning A into B always costs the same as turning B into A.",
              false,
              "One direction uses inserts, the other uses deletes. With different prices the totals can differ."
            ),
            fill(
              "Plan B (delete then insert) beats one substitute only when its total is smaller.",
              "delete + ins < ",
              "",
              ["sub", "ins", "delete", "0"],
              "sub",
              "Plan B costs delete + ins. Plan A costs sub. Plan B wins when delete + ins is below sub."
            ),
            mcq(
              "Which input does the program reject?",
              ["A substitute cost of 1.5", "A substitute cost of 0", "An insert cost of 7", "A delete cost of 1"],
              "A substitute cost of 1.5",
              "Costs must be non-negative whole numbers. Zero is allowed, so is 7. 1.5 is not a whole number."
            ),
          ],
        }),
      ],
    },

    /* ───────────────── UNIT 2: RECURSION AND naive() ───────────────── */
    {
      id: "s2-dsa2py-u2",
      unitNum: 2,
      co: "Unit 2 · Recursion",
      title: "Unit 2 · Recursion and naive()",
      subtitle: "Why trying every edit explodes",
      guidebook: {
        overview:
          "`naive()` tries every possible last edit. Inside it, a helper `solve(i, j)` answers: what is the cheapest way to turn the first `i` letters of `a` into the first `j` letters of `b`? It is correct but repeats work, so it is used on short strings, in tests and in the benchmark. It is not used in the normal demo.",
        keyPoints: [
          "A recursive call is a function calling itself on a smaller problem.",
          "A base case is a smaller case answered directly. Here: `i == 0` returns `j * ins`, and `j == 0` returns `i * delete`.",
          "If the last letters match, `solve` makes one recursive call. If they differ, it makes three.",
          "The three calls are delete (`i - 1, j`), insert (`i, j - 1`) and substitute (`i - 1, j - 1`).",
          "The same `(i, j)` gets solved many times. That is the repeated work.",
          "With no matching letters at length 8, `naive()` makes 398,593 `solve` calls for only 81 different `(i, j)` pairs.",
          "Identical strings are cheap: one call per letter. But Python stops deep recursion: 1000 identical letters raise `RecursionError`.",
        ],
        blueprintLabel: "naive() from main.py",
        blueprintCode: `# Try every possible last edit. This is slow, so use short strings only.
def naive(a, b, ins, delete, sub):
    check_costs(ins, delete, sub)

    def solve(i, j):
        if i == 0:
            return j * ins
        if j == 0:
            return i * delete
        if a[i - 1] == b[j - 1]:
            return solve(i - 1, j - 1)
        return min(
            solve(i - 1, j) + delete, solve(i, j - 1) + ins, solve(i - 1, j - 1) + sub
        )

    return solve(len(a), len(b))`,
        comparisonTable: {
          headers: ["Both strings (no matching letters)", "solve calls", "Different (i, j) pairs"],
          rows: [
            ["1 letter", "4", "4"],
            ["2 letters", "19", "9"],
            ["4 letters", "481", "25"],
            ["6 letters", "13,483", "49"],
            ["8 letters", "398,593", "81"],
          ],
        },
        references: [
          ref("Recursion in 100 Seconds, Fireship (about 2 min)", YT + "rf60MejMz3E"),
          ref("Big-O Notation in 100 Seconds, Fireship (about 2 min)", YT + "g2o22C3CRfU"),
        ],
        labProblems: [
          "Trace `solve(3, 3)` for `cat` to `cut` by hand. How many calls do you make in total?",
          "Explain a recursive call, a base case, and why the naive approach repeats work.",
          "Watch the two Fireship videos from the roadmap, then explain exponential growth in your own words.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u2-l1",
          title: "A function that calls itself",
          subtitle: "Base cases, and one call versus three",
          concept: "Recursion in five lines",
          tag: "Recursion",
          cards: [
            story(
              "Norvig and the 442 candidates",
              [
                "In 2007, Peter Norvig wrote a spelling corrector on a plane ride. It tries every string one simple edit away: delete, transpose, replace or insert.",
                "For a word of n letters that is about 54n + 25 strings. For `somthing`, it makes 442 strings, and only 2 of them are real words.",
                "Two edits from `something` make 90,902 strings. Every extra edit multiplies the search.",
                "Our `naive()` also tries every edit. Let us see how, and why it blows up.",
                "Source: Peter Norvig, How to Write a Spelling Corrector, 2007.",
              ],
              {
                sceneKey: "s2py-norvig",
                visual: {
                  type: "boxes",
                  items: ["1 word", "442 strings", "90,902 strings"],
                  highlight: [2],
                  caption: "One edit away, then two edits away. The search grows very fast.",
                },
              }
            ),
            steps(
              "Recursion in five lines",
              [
                "A recursive call is a function calling itself on a smaller problem.",
                "A base case stops the calls. It is a smaller case we can answer directly.",
                "In `solve(i, j)`, `i` and `j` say how many letters of `a` and `b` are still in play.",
                "Base case 1: `i == 0`. The source is used up, so insert the other `j` letters: `j * ins`.",
                "Base case 2: `j == 0`. The target is used up, so delete the other `i` letters: `i * delete`.",
              ],
              qc(
                "With ins = 2, what does `solve(0, 3)` return?",
                ["6", "0", "3"],
                "6",
                "i is 0, so it returns j * ins = 3 * 2 = 6."
              )
            ),
            story(
              "Watch one call become three",
              [
                "Start at `solve(3, 3)` for `cat` to `cut`. The last letters are `t` and `t`, so it makes one call: `solve(2, 2)`.",
                "Now the letters are `a` and `u`. They differ, so it makes three calls: delete, insert and substitute.",
                "The whole run makes 14 calls but visits only 10 different `(i, j)` pairs. `solve(1, 1)` is called 3 times.",
              ],
              {
                sceneKey: "s2py-recursion-tree",
                char: "nova",
                visual: {
                  type: "boxes",
                  items: ["match: 1 call", "mismatch: 3 calls"],
                  highlight: [1],
                  caption: "Equal last letters give one branch. Different last letters give three.",
                },
              }
            ),
            code("naive() and its inner solve()", [
              ["def naive(a, b, ins, delete, sub):", "The slow reference. It tries every possible last edit."],
              ["    check_costs(ins, delete, sub)", "Reject bad costs first."],
              ["    def solve(i, j):", "A helper inside naive. It answers for the first i letters of a and first j of b."],
              ["        if i == 0:", "Base case: nothing left in the source."],
              ["            return j * ins", "Insert all j target letters."],
              ["        if j == 0:", "Base case: nothing left in the target."],
              ["            return i * delete", "Delete all i source letters."],
              ["        if a[i - 1] == b[j - 1]:", "The last letters are equal."],
              ["            return solve(i - 1, j - 1)", "A match is free. One recursive call."],
            ]),
            code("The three-way choice", [
              ["        return min(", "The last letters differ. Try three moves and keep the cheapest."],
              ["            solve(i - 1, j) + delete, solve(i, j - 1) + ins, solve(i - 1, j - 1) + sub", "Delete, insert or substitute, each plus its price."],
              ["        )", ""],
              ["    return solve(len(a), len(b))", "Start with the whole strings."],
            ]),
          ],
          keyIdea: {
            summary: "solve(i, j) stops at a base case, makes one call on a match and three on a mismatch.",
            invariant: "i == 0 returns j * ins. j == 0 returns i * delete.",
            time: "6 min",
            space: "Recursion",
          },
          challenges: [
            predict(
              "In `naive(\"cat\", \"cut\", 1, 1, 5)`, `solve(3, 3)` sees `t` and `t`. How many recursive calls does it make?",
              ["1", "3", "0", "2"],
              "1",
              "Equal last letters: only solve(i - 1, j - 1). One call."
            ),
            predict(
              "`solve(2, 2)` sees `a` and `u`. How many recursive calls does it make?",
              ["3", "1", "2", "0"],
              "3",
              "Different letters: delete, insert and substitute. Three calls."
            ),
            bug(
              "One base case uses the wrong price. Click the line.",
              [
                "def solve(i, j):",
                "    if i == 0:",
                "        return j * delete",
                "    if j == 0:",
                "        return i * delete",
              ],
              2,
              "An empty source needs inserts: `j * ins`. The buggy line charges the delete price."
            ),
            pairs(
              "Match each piece of solve() to its meaning.",
              [
                ["solve(i - 1, j)", "Delete a[i - 1]: add delete"],
                ["solve(i, j - 1)", "Insert b[j - 1]: add ins"],
                ["solve(i - 1, j - 1)", "Match or substitute"],
                ["i == 0", "Base case: insert the rest"],
              ],
              "Moving up in i uses a letter of a. Moving left in j uses a letter of b. The diagonal uses both."
            ),
            tf(
              "naive() is used for the normal `python3 main.py cat cut 1 1 5` demo.",
              false,
              "The normal demo uses full_dp and two_row. naive() is used in tests and the benchmark."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u2-l2",
          title: "Why naive explodes",
          subtitle: "The same question, asked again and again",
          concept: "Repeated work",
          tag: "Exponential",
          cards: [
            story(
              "Same question, asked again",
              [
                "Take `ab` to `xy`, where no letter matches. `solve(2, 2)` makes 19 calls.",
                "But only 9 different `(i, j)` pairs exist. The pair `(1, 1)` is solved three times.",
                "Add one letter to each string and the calls grow about five times. At 8 letters: 398,593 calls for 81 different pairs.",
              ],
              {
                sceneKey: "s2py-explosion",
                visual: {
                  type: "compare",
                  left: { label: "naive, 8 letters", value: "398,593 calls", sub: "median 16.489 ms" },
                  right: { label: "full_dp, 8 letters", value: "64 cells", sub: "median 0.0068 ms" },
                  caption: "Same answer. The table never repeats a question.",
                },
              }
            ),
            steps(
              "Exponential growth in plain words",
              [
                "Exponential growth means each extra letter multiplies the work.",
                "For naive on mismatched strings, calls grow about 5 times per extra letter: 481, 2,524, 13,483, 72,958, 398,593.",
                "Dynamic programming work grows with the number of cells, `m * n`. At 8 letters that is 64.",
                "Benchmark, length 8: naive median 16.489 ms, full_dp median 0.0068 ms.",
              ],
              qc(
                "Both strings get one letter longer (no matches). What happens to naive's calls?",
                ["They multiply by about 5", "They go up by 1", "They stay the same"],
                "They multiply by about 5",
                "From 4 to 5 letters: 481 to 2,524 calls. From 7 to 8: 72,958 to 398,593."
              )
            ),
            steps(
              "When naive is not slow",
              [
                "If both strings are identical, every last letter matches. Then `solve` makes one call per step.",
                "For `cat` to `cat` that is just 4 calls.",
                "So plain recursion is not always slow.",
                "But Python limits recursion depth. In a test, 900 identical letters worked and 1000 raised `RecursionError`.",
              ],
              qc(
                "Why is `cat` to `cat` cheap for naive()?",
                ["Every last letter matches, so there is one call per step", "Naive has a cache", "Python skips equal strings"],
                "Every last letter matches, so there is one call per step",
                "A match gives a single recursive call, so the calls form one chain of length 4."
              )
            ),
          ],
          keyIdea: {
            summary: "naive() asks the same (i, j) many times, so its calls explode. A table asks each once.",
            invariant: "Calls multiply about 5 times per extra letter on mismatched strings.",
            time: "6 min",
            space: "Exponential time",
          },
          challenges: [
            predict(
              "For `ab` to `xy` (no matches), `solve(2, 2)` makes 19 calls. How many different (i, j) pairs does it visit?",
              ["9", "19", "4", "3"],
              "9",
              "i and j each go from 0 to 2: 3 x 3 = 9 pairs. Many calls repeat them."
            ),
            mcq(
              "Which sentence names the real problem with naive()?",
              [
                "It solves the same smaller problem many times",
                "It uses too little memory",
                "It cannot handle matches",
                "It returns the wrong answer",
              ],
              "It solves the same smaller problem many times",
              "Its answers are right, but repeated subproblems make the calls multiply."
            ),
            tf(
              "At length 8 with no matching letters, naive() needs about 16.489 ms and full_dp() about 0.0068 ms.",
              true,
              "Those are the medians in results.csv. naive is about 2,400 times slower here."
            ),
            pairs(
              "Match each case to what happens.",
              [
                ["Mismatched strings, naive", "Calls multiply with each letter"],
                ["Identical strings, naive", "One call per letter, depth limit applies"],
                ["full_dp", "Fills m x n cells once"],
                ["Base case", "Answered directly, no more calls"],
              ],
              "Matches shrink the tree to one chain. Mismatches branch three ways."
            ),
            predict(
              "What error does Python raise when naive() recurses 1000 levels deep?",
              ["RecursionError", "ValueError", "IndexError", "MemoryError"],
              "RecursionError",
              "Python's default recursion limit is 1000 frames."
            ),
          ],
        }),
      ],
    },

    /* ───────────────── UNIT 3: DYNAMIC PROGRAMMING IDEAS ───────────────── */
    {
      id: "s2-dsa2py-u3",
      unitNum: 3,
      co: "Unit 3 · DP ideas",
      title: "Unit 3 · Dynamic programming ideas",
      subtitle: "Overlapping subproblems, optimal substructure, memoization and tabulation",
      guidebook: {
        overview:
          "Dynamic programming (DP) fixes the repeated work. Two ideas make it possible. Overlapping subproblems: the same small problem appears in many branches. Optimal substructure: a best answer is built from best smaller answers. Memoization stores answers while recursing. Tabulation fills a table from small cases upward. `full_dp()` uses tabulation. `naive()` does not memoize.",
        keyPoints: [
          "A subproblem here is: the first `i` letters of `a` against the first `j` letters of `b`.",
          "Overlapping subproblems: different branches ask for the same `(i, j)`. `solve(1, 1)` runs 3 times for cat to cut.",
          "Optimal substructure: remove the last step of a cheapest edit list. What remains is a cheapest list for the smaller problem.",
          "Memoization is top-down: recurse, and keep a notebook of answers.",
          "Tabulation is bottom-up: fill a table from the smallest cases to the full problem.",
          "Your main solution uses tabulation. The naive baseline does not use memoization.",
        ],
        blueprintLabel: "Tabulation in full_dp()",
        blueprintCode: `    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i * delete
    for j in range(n + 1):
        dp[0][j] = j * ins
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            change = 0 if a[i - 1] == b[j - 1] else sub
            dp[i][j] = min(
                dp[i - 1][j] + delete, dp[i][j - 1] + ins, dp[i - 1][j - 1] + change
            )`,
        comparisonTable: {
          headers: ["Term", "Meaning", "In this project"],
          rows: [
            ["Overlapping subproblems", "The same smaller problem appears in many branches", "solve(1, 1) runs 3 times for cat to cut"],
            ["Optimal substructure", "A best answer is built from best smaller answers", "dp[i][j] comes from three neighbours"],
            ["Memoization", "Store answers while recursing, top-down", "Not used"],
            ["Tabulation", "Fill a table from small cases upward", "Used by full_dp()"],
          ],
        },
        references: [
          ref("Learn Dynamic Programming with Animations, freeCodeCamp. Start 0:00 to 14:09", YT + "66hDgWottdA"),
          ref("Edit-distance section of that video, 57:48 to about 1:01:34", YT + "66hDgWottdA&t=3468s"),
        ],
        labProblems: [
          "Explain overlapping subproblems and optimal substructure in your own words.",
          "Which call runs 3 times when naive() solves cat to cut?",
          "Watch the freeCodeCamp video from 0:00 to 14:09. Pause and explain memoization versus tabulation.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u3-l1",
          title: "Remember, don't redo",
          subtitle: "Where the name came from, and overlapping subproblems",
          concept: "Store each answer once",
          tag: "DP basics",
          cards: [
            story(
              "A name chosen to dodge a boss",
              [
                "In the fall of 1950, Richard Bellman was at RAND, working on maths for step-by-step decisions. He needed a name for it.",
                "He later wrote that the Secretary of Defense, Wilson, had a \"pathological fear and hatred\" of the word research. Bellman wanted a name that would not upset him.",
                "He chose \"dynamic programming\". It sounds active and is hard to object to. Here, programming means planning or scheduling, not typing code.",
                "Today it means: split a problem into small subproblems and store every answer.",
                "Source: Bellman, Eye of the Hurricane (1984), p. 159, as quoted on Wikipedia, Dynamic programming.",
              ],
              {
                sceneKey: "s2py-bellman",
                visual: {
                  type: "compare",
                  left: { label: "1950 at RAND", value: "\"research\"", sub: "Disliked by the Secretary of Defense" },
                  right: { label: "The new name", value: "\"dynamic programming\"", sub: "Hard to object to" },
                  caption: "The name was chosen for politics. The idea is about remembering.",
                },
              }
            ),
            story(
              "The 1 + 1 + 1 trick",
              [
                "A famous explanation by Jonathan Paulson: write a row of eight 1s with plus signs, and ask for the total. It is 8.",
                "Now write one more 1 at the front. The answer, 9, comes at once, because you remembered 8.",
                "That is DP: remember answers to smaller problems, so you never recount.",
                "In `naive()`, `solve(1, 1)` is recounted 3 times for cat to cut. DP counts it once and stores it.",
                "Source: Jonathan Paulson, Quora answer, as retold at thecoducer.pages.dev (2019).",
              ],
              {
                sceneKey: "s2py-ones",
                char: "nova",
                visual: {
                  type: "boxes",
                  items: ["8 ones: count = 8", "one more 1: just add 1", "answer 9"],
                  highlight: [2],
                  caption: "Reusing the remembered 8 is the whole trick.",
                },
              }
            ),
            steps(
              "Overlapping subproblems",
              [
                "A subproblem is a smaller version of the same question.",
                "Here it is: the first `i` letters of `a` against the first `j` letters of `b`.",
                "Overlapping means different branches ask for the same `(i, j)`.",
                "`naive()` asks `solve(1, 1)` three times for cat to cut.",
                "Store each answer once and the repeats disappear.",
              ],
              qc(
                "What are overlapping subproblems?",
                [
                  "The same smaller problem appears in several branches",
                  "Two strings that share memory",
                  "Edits that touch the same letter",
                ],
                "The same smaller problem appears in several branches",
                "Different branches of the recursion reach the same (i, j), so the same work is repeated."
              )
            ),
          ],
          keyIdea: {
            summary: "DP remembers the answer to every small problem so nothing is solved twice.",
            invariant: "A subproblem is the first i letters of a against the first j letters of b.",
            time: "6 min",
            space: "Remembering",
          },
          challenges: [
            mcq(
              "Why did Bellman choose the name dynamic programming?",
              [
                "To shield his work from a boss who disliked the word research",
                "He invented a programming language",
                "It was named after a computer",
                "It sounded boring on purpose",
              ],
              "To shield his work from a boss who disliked the word research",
              "Bellman's autobiography says the Secretary of Defense disliked the word research. Dynamic programming was hard to object to."
            ),
            tf(
              "Dynamic programming means writing code in a dynamic programming language.",
              false,
              "Programming here means planning or scheduling. It is a way of solving problems, not a language."
            ),
            predict(
              "In naive() for cat to cut, how many times is solve(1, 1) called?",
              ["3", "1", "2", "14"],
              "3",
              "A call counter on the real naive() shows 14 calls, 10 different pairs, and (1, 1) called 3 times."
            ),
            mcq(
              "Paulson's 1 + 1 + 1 story teaches which idea?",
              ["Remembering smaller answers", "Sorting", "Recursion depth", "Big-O of loops"],
              "Remembering smaller answers",
              "The total for nine 1s reuses the remembered total for eight."
            ),
            pairs(
              "Match each term to its meaning.",
              [
                ["Overlapping subproblems", "The same small problem appears again"],
                ["Subproblem", "First i letters against first j letters"],
                ["Base case", "Answered directly, such as an empty prefix"],
                ["Bellman", "Named dynamic programming at RAND"],
              ],
              "These four words come up again in the viva."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u3-l2",
          title: "Best answers from best answers",
          subtitle: "Optimal substructure, memoization and tabulation",
          concept: "Two ways to remember",
          tag: "DP basics",
          cards: [
            steps(
              "Optimal substructure",
              [
                "Look at the last step of a cheapest edit list: a match, a substitute, a delete or an insert.",
                "Remove that last step. What is left is an edit list for a smaller problem.",
                "It must be a cheapest one. A cheaper one could be swapped in to make the whole list cheaper.",
                "So a cheapest answer is built from cheapest smaller answers. That is optimal substructure.",
              ],
              qc(
                "Which sentence is optimal substructure?",
                [
                  "A cheapest answer is built from cheapest answers to smaller problems",
                  "Every solution has the same cost",
                  "The strings are always optimal prefixes",
                ],
                "A cheapest answer is built from cheapest answers to smaller problems",
                "That is why each table cell only needs the cheapest values of its three neighbours."
              )
            ),
            story(
              "Two ways to remember",
              [
                "Memoization is top-down. You recurse as usual, but keep a notebook. Before solving `(i, j)`, look in the notebook.",
                "Tabulation is bottom-up. You fill a table from the smallest cases up to the full problem.",
                "Your main solution, `full_dp()`, uses tabulation. The naive baseline does not use memoization.",
              ],
              {
                sceneKey: "s2py-memo-tab",
                visual: {
                  type: "compare",
                  left: { label: "Memoization", value: "Top-down", sub: "Recursion plus a notebook" },
                  right: { label: "Tabulation", value: "Bottom-up", sub: "A table, small to large. Used in full_dp()" },
                  caption: "Both store answers. Only the order of work differs.",
                },
              }
            ),
            code("Tabulation in full_dp()", [
              ["dp = [[0] * (n + 1) for _ in range(m + 1)]", "Make the empty table: m + 1 rows and n + 1 columns."],
              ["for i in range(1, m + 1):", "Rows from small to large."],
              ["    for j in range(1, n + 1):", "Columns from small to large."],
              ["        change = 0 if a[i - 1] == b[j - 1] else sub", "Same letters: free. Different letters: pay sub."],
              ["        dp[i][j] = min(", "Each cell keeps the cheapest of three moves."],
              ["            dp[i - 1][j] + delete, dp[i][j - 1] + ins, dp[i - 1][j - 1] + change", "Above plus delete, left plus insert, diagonal plus change."],
              ["        )", ""],
            ]),
            steps(
              "Watch, pause, explain",
              [
                "Roadmap video: Learn Dynamic Programming with Animations, freeCodeCamp.",
                "Short on time? Watch 0:00 to 14:09: recursion, repeated work, memoization, tabulation.",
                "Then jump to the edit-distance section at 57:48, until about 1:01:34.",
                "Pause often. Explain overlapping subproblems and optimal substructure in your own words.",
              ],
              qc(
                "Which idea does `full_dp()` use?",
                ["Tabulation", "Memoization", "Plain recursion"],
                "Tabulation",
                "It fills a table with loops from small cases up. It has no recursion at all."
              )
            ),
          ],
          keyIdea: {
            summary: "A best answer is built from best smaller answers. full_dp() stores them with tabulation.",
            invariant: "naive() has no memoization. full_dp() fills a table, small to large.",
            time: "6 min",
            space: "DP ideas",
          },
          challenges: [
            mcq(
              "Which method does full_dp() use?",
              ["Tabulation", "Memoization", "Plain recursion", "Hirschberg"],
              "Tabulation",
              "Nested loops fill the table from small cases up."
            ),
            mcq(
              "Which statement about naive() is true?",
              ["It does not use memoization", "It memoizes with a dict", "It uses tabulation", "It uses two rows"],
              "It does not use memoization",
              "solve(i, j) recomputes answers every time. That is why it explodes."
            ),
            pairs(
              "Match each idea to its meaning.",
              [
                ["Memoization", "Recursion plus a notebook, top-down"],
                ["Tabulation", "Fill a table from small cases up"],
                ["Optimal substructure", "Best big answer from best small answers"],
                ["Overlapping subproblems", "Same small problem asked many times"],
              ],
              "Overlapping subproblems make storing worthwhile. Optimal substructure makes the table correct."
            ),
            tf(
              "Tabulation fills the table from the full problem down to the empty strings.",
              false,
              "Tabulation goes the other way: from empty and tiny prefixes up to the full strings."
            ),
            order(
              "Put the stages of full_dp() in order.",
              [
                "Make the table",
                "Fill the first column and first row",
                "Fill the other cells with the cheapest of three moves",
                "Walk back to build the edits",
                "Return dp[m][n] and the edits",
              ],
              "This is the order inside full_dp(), lines 41 to 74 of main.py."
            ),
          ],
        }),
      ],
    },

    /* ───────────────── UNIT 4: THE TABLE ───────────────── */
    {
      id: "s2-dsa2py-u4",
      unitNum: 4,
      co: "Unit 4 · The table",
      title: "Unit 4 · The DP table",
      subtitle: "dp[i][j], the edges, the three moves, a to b and cat to cut",
      guidebook: {
        overview:
          "In `full_dp()`, `dp[i][j]` is the minimum cost to turn the first `i` characters of the source into the first `j` characters of the target. The table has `m + 1` rows and `n + 1` columns. The first column is deletions and the first row is insertions. Every other cell takes the minimum of three moves. The bottom-right cell is the answer.",
        keyPoints: [
          "First row: build the target from an empty source with insertions. `dp[0][j] = j * ins`.",
          "First column: reduce the source to an empty target with deletions. `dp[i][0] = i * delete`.",
          "Above plus the delete cost. Left plus the insert cost. Diagonal plus 0 for a match, or the substitute cost for a mismatch.",
          "Keep the smallest of the three. The bottom-right cell `dp[m][n]` is the minimum cost.",
          "For `a` to `b` with (1,1,5) the answer is 2. For `cat` to `cut` with (1,1,5) it is 2 as well.",
          "Many visualizers use unit costs and may put the strings on different axes. Check the labels before reading arrows.",
        ],
        blueprintLabel: "The table fill in full_dp()",
        blueprintCode: `    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i * delete
    for j in range(n + 1):
        dp[0][j] = j * ins
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            change = 0 if a[i - 1] == b[j - 1] else sub
            dp[i][j] = min(
                dp[i - 1][j] + delete, dp[i][j - 1] + ins, dp[i - 1][j - 1] + change
            )`,
        comparisonTable: {
          headers: ["Neighbour", "Move", "Formula"],
          rows: [
            ["Above, dp[i-1][j]", "Delete a[i-1]", "+ delete"],
            ["Left, dp[i][j-1]", "Insert b[j-1]", "+ ins"],
            ["Diagonal, dp[i-1][j-1]", "Match or substitute", "+ 0 or + sub"],
          ],
        },
        references: [
          ref("Edit Distance: Dynamic Programming Visualized (about 4 min)", YT + "K21k-5s9w6g"),
          ref("Edit Distance Visually Explained, Hello Byte (about 8.5 min, Python)", YT + "c3KYnQ-VEhs"),
          ref("Interactive edit-distance visualizer, Gregory Friedman", "https://gregoryfriedman.com/projects/levenshtein-visualizer/"),
          ref("Weighted edit-distance visualizer (change the costs)", "https://www.mysimulator.uk/algorithms/2d-dynamic-programming-edit-distance/"),
        ],
        labProblems: [
          "Draw the table for `a` to `b` with insert 1, delete 1, substitute 5. The answer is 2.",
          "Draw `cat` to `cut` with (1,1,5) without looking. Check it against the real output.",
          "Step through the Friedman visualizer with short words, then follow its traceback. It puts the source down the rows, like `dp[i][j]`.",
          "Use the weighted visualizer and change the costs to see the table change.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u4-l1",
          title: "What dp[i][j] means",
          subtitle: "Prefixes, the first row and the first column",
          concept: "One table of small answers",
          tag: "The table",
          cards: [
            story(
              "The 1974 table",
              [
                "In 1974, Robert Wagner and Michael Fischer published \"The String-to-String Correction Problem\". Their table became the standard way to compute edit distance.",
                "One table. Rows are prefixes of the source. Columns are prefixes of the target.",
                "Cell `dp[2][2]` means: the cheapest way to turn `ca` into `cu`. The answer to the whole job sits in the last cell.",
                "Source: Wagner and Fischer, Journal of the ACM, 21(1), 1974.",
              ],
              {
                sceneKey: "s2py-table-meaning",
                visual: {
                  type: "boxes",
                  items: ["ca", "to", "cu"],
                  highlight: [1],
                  caption: "dp[2][2] is the cost of turning the first 2 letters of cat into the first 2 of cut.",
                },
              }
            ),
            steps(
              "Reading the table",
              [
                "A prefix is the first part of a string. `ca` is a prefix of `cat`.",
                "`i` counts how many letters of the source are used. `j` counts the target letters.",
                "The table has `m + 1` rows and `n + 1` columns, because the empty prefix counts too.",
                "Row 0 is the empty source. Column 0 is the empty target.",
                "The bottom-right cell, `dp[m][n]`, is the final answer.",
              ],
              qc(
                "For `cat` to `cut`, how many rows and columns does the table have?",
                ["4 and 4", "3 and 3", "4 and 3"],
                "4 and 4",
                "Each string has 3 letters, plus one empty prefix: 3 + 1 = 4 rows and 4 columns."
              )
            ),
            steps(
              "The first row and the first column",
              [
                "First row, `dp[0][j]`: empty source to the first `j` target letters. Only inserts help: `j * ins`.",
                "First column, `dp[i][0]`: first `i` source letters to an empty target. Only deletes help: `i * delete`.",
                "For cat to cut with (1,1,5): row 0 is 0, 1, 2, 3. Column 0 is 0, 1, 2, 3.",
                "With delete 4, column 0 would climb in steps of 4: 0, 4, 8, 12.",
              ],
              qc(
                "Delete costs 3. What is `dp[2][0]`?",
                ["6", "3", "2"],
                "6",
                "Column 0 deletes every letter: 2 deletes at 3 each make 6."
              )
            ),
            code("Setting up the table and its edges", [
              ["m, n = len(a), len(b)", "m source letters, n target letters."],
              ["dp = [[0] * (n + 1) for _ in range(m + 1)]", "m + 1 rows, n + 1 columns, all 0 for now."],
              ["for i in range(m + 1):", "Walk down the first column."],
              ["    dp[i][0] = i * delete", "i letters to nothing: i deletes."],
              ["for j in range(n + 1):", "Walk along the first row."],
              ["    dp[0][j] = j * ins", "Nothing to j letters: j inserts."],
            ]),
          ],
          keyIdea: {
            summary: "dp[i][j] is the cheapest cost for the first i source letters and the first j target letters.",
            invariant: "dp[0][j] = j * ins, dp[i][0] = i * delete, and the answer is dp[m][n].",
            time: "6 min",
            space: "(m+1) x (n+1) table",
          },
          challenges: [
            predict(
              "What does dp[2][2] mean for cat to cut?",
              [
                "The cheapest cost to turn ca into cu",
                "The cheapest cost to turn cat into cut",
                "The number of matching letters",
                "The cost of the last edit",
              ],
              "The cheapest cost to turn ca into cu",
              "dp[i][j] uses the first i letters of the source and the first j letters of the target."
            ),
            predict(
              "Source is empty and the target is `abc`. Insert costs 2. What is dp[0][3]?",
              ["6", "3", "2", "0"],
              "6",
              "Three inserts at 2 each. This is one of the cases in test()."
            ),
            mcq(
              "Where is the final answer stored?",
              ["dp[m][n], bottom-right", "dp[0][0], top-left", "dp[m][0], bottom-left", "dp[0][n], top-right"],
              "dp[m][n], bottom-right",
              "The bottom-right cell uses the whole source and the whole target."
            ),
            fill(
              "Fill the first column with the right price.",
              "dp[i][0] = i * ",
              "",
              ["delete", "ins", "sub", "0"],
              "delete",
              "Column 0 turns i letters into nothing, so it deletes them."
            ),
            bug(
              "One line fills the first column with the wrong price. Click it.",
              [
                "dp = [[0] * (n + 1) for _ in range(m + 1)]",
                "for i in range(m + 1):",
                "    dp[i][0] = i * ins",
                "for j in range(n + 1):",
                "    dp[0][j] = j * ins",
              ],
              2,
              "Column 0 means deleting letters: `dp[i][0] = i * delete`."
            ),
            tf(
              "The table has only m rows and n columns.",
              false,
              "It has m + 1 rows and n + 1 columns, because the empty prefix needs a row and a column."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u4-l2",
          title: "Three moves into one cell",
          subtitle: "Fill the table for a to b: the answer is 2",
          concept: "Keep the cheapest of three",
          tag: "The table",
          cards: [
            story(
              "A one-cell puzzle: a to b",
              [
                "Turn `a` into `b` with insert 1, delete 1, substitute 5. The table is only 2 by 2.",
                "First row: 0, 1. First column: 0, 1. One cell is left: `dp[1][1]`.",
                "Above plus delete: 1 + 1 = 2. Left plus insert: 1 + 1 = 2. Diagonal plus substitute: 0 + 5 = 5.",
                "The smallest is 2. So a to b costs 2: delete `a`, insert `b`.",
                "Check it: `python3 main.py a b 1 1 5` prints Weighted costs : 2.",
              ],
              {
                sceneKey: "s2py-fill-ab",
                visual: {
                  type: "boxes",
                  items: ["above: 2", "left: 2", "diagonal: 5"],
                  highlight: [0, 1],
                  caption: "The cheapest of the three is 2.",
                },
              }
            ),
            steps(
              "The three moves",
              [
                "Above, `dp[i-1][j]` plus `delete`: drop `a[i-1]`.",
                "Left, `dp[i][j-1]` plus `ins`: add `b[j-1]`.",
                "Diagonal, `dp[i-1][j-1]` plus `change`: use one letter from each.",
                "`change` is 0 when the letters match, else `sub`.",
                "Keep the smallest of the three.",
              ],
              qc(
                "Which neighbour gives the delete move?",
                ["The cell above", "The cell to the left", "The diagonal cell"],
                "The cell above",
                "Moving up uses one more source letter and no target letter: that is a delete."
              )
            ),
            code("The cell rule", [
              ["for i in range(1, m + 1):", "Rows 1 to m. Row 0 is already done."],
              ["    for j in range(1, n + 1):", "Columns 1 to n. Column 0 is already done."],
              ["        change = 0 if a[i - 1] == b[j - 1] else sub", "Diagonal price: 0 for a match, sub for a mismatch."],
              ["        dp[i][j] = min(", "Take the smallest of three candidates."],
              ["            dp[i - 1][j] + delete, dp[i][j - 1] + ins, dp[i - 1][j - 1] + change", "Above, left, diagonal."],
              ["        )", ""],
            ]),
          ],
          keyIdea: {
            summary: "Each inner cell is the smallest of: above + delete, left + insert, diagonal + change.",
            invariant: "change is 0 for equal letters and sub for different letters.",
            time: "6 min",
            space: "Cell rule",
          },
          challenges: [
            predict(
              "Costs (1,1,5), a to b. What goes in the blank, dp[1][1]?",
              ["2", "5", "1", "0"],
              "2",
              "Candidates: above 1 + 1 = 2, left 1 + 1 = 2, diagonal 0 + 5 = 5. The smallest is 2.",
              { stateBox: "a to b, costs (1,1,5)\n       \"\"  b\n\"\"      0   1\na       1   ?" }
            ),
            predict(
              "Now the letters match: `a` to `a`, any costs. What is dp[1][1]?",
              ["0", "1", "2", "5"],
              "0",
              "The diagonal adds 0 for a match: 0 + 0 = 0. Costs are never negative, so 0 is the smallest."
            ),
            mcq(
              "Which neighbour gives the insert move?",
              ["Left: dp[i][j-1]", "Above: dp[i-1][j]", "Diagonal: dp[i-1][j-1]", "Below: dp[i+1][j]"],
              "Left: dp[i][j-1]",
              "Moving left uses one more target letter and no source letter: that is an insert."
            ),
            fill(
              "Finish the diagonal price.",
              "change = 0 if a[i - 1] == b[j - 1] else ",
              "",
              ["sub", "ins", "delete", "1"],
              "sub",
              "Different letters on the diagonal mean a substitute, so they pay sub."
            ),
            tf(
              "A diagonal move on two different letters costs delete + ins.",
              false,
              "It costs sub. The delete plus insert route is a separate path through the table."
            ),
            mcq(
              "A cell has candidates 7, 4 and 9. What does it store?",
              ["4", "7", "9", "20"],
              "4",
              "Each cell keeps the minimum of its candidates."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u4-l3",
          title: "Fill cat to cut",
          subtitle: "The full 4 by 4 table, cell by cell",
          concept: "Fill the table yourself",
          tag: "The table",
          cards: [
            story(
              "Fill the whole table",
              [
                "Costs: insert 1, delete 1, substitute 5. Source `cat` goes down the side, target `cut` across the top.",
                "Row `c`: the `c` matches, so `dp[1][1]` is 0. The diagonal is free.",
                "Row `a`: `a` and `u` differ. The cheapest route into `dp[2][2]` is 2, from above or from the left.",
                "Row `t`: `t` matches `t`, so `dp[3][3]` copies the diagonal, `dp[2][2]`, which is 2.",
                "The answer is 2, the same as the program printed.",
              ],
              {
                sceneKey: "s2py-fill-catcut",
                visual: {
                  type: "boxes",
                  items: ["0 1 2 3", "1 0 1 2", "2 1 2 3", "3 2 3 2"],
                  highlight: [3],
                  caption: "Rows are: empty, c, a, t. The bottom-right 2 is the answer.",
                },
              }
            ),
            steps(
              "The finished table, row by row",
              [
                "Row for the empty prefix: 0, 1, 2, 3.",
                "Row for `c`: 1, 0, 1, 2.",
                "Row for `ca`: 2, 1, 2, 3.",
                "Row for `cat`: 3, 2, 3, 2.",
                "The bottom-right cell is 2.",
              ],
              qc(
                "Why is `dp[1][1]` equal to 0?",
                ["c matches c, so the diagonal adds 0", "Insert is free", "Delete is free"],
                "c matches c, so the diagonal adds 0",
                "dp[0][0] is 0 and a match adds 0, so the cell is 0."
              )
            ),
            steps(
              "Same words, unit costs",
              [
                "Now use (1,1,1). Row 0 and column 0 do not change.",
                "Row for `ca`: 2, 1, 1, 2. Row for `cat`: 3, 2, 2, 1.",
                "`dp[2][2]` drops from 2 to 1: substitute now costs 0 + 1.",
                "The answer is 1, one substitute. Different prices, different table.",
              ],
              qc(
                "With unit costs (1,1,1), what is the bottom-right cell for cat to cut?",
                ["1", "2", "3"],
                "1",
                "The path is match, substitute, match. The substitute costs 1."
              )
            ),
          ],
          keyIdea: {
            summary: "For cat to cut with (1,1,5) the table ends in 2. With (1,1,1) it ends in 1.",
            invariant: "Free diagonals sit where letters match: dp[1][1] and dp[3][3].",
            time: "7 min",
            space: "Worked example",
          },
          challenges: [
            predict(
              "Costs (1,1,5). What is the blank, dp[2][2]?",
              ["2", "5", "1", "3"],
              "2",
              "Above: dp[1][2] + 1 = 2. Left: dp[2][1] + 1 = 2. Diagonal: dp[1][1] + 5 = 5. The smallest is 2.",
              { stateBox: "         \"\"  c  u  t\n\"\"        0  1  2  3\nc         1  0  1  2\na         2  1  ?  3" }
            ),
            predict(
              "In the finished (1,1,5) table, what is dp[3][1]? That is cat to c.",
              ["2", "1", "3", "0"],
              "2",
              "Keep the c and delete a and t: two deletes at 1 each.",
              { stateBox: "         \"\"  c  u  t\n\"\"        0  1  2  3\nc         1  0  1  2\na         2  1  2  3\nt         3  ?  3  2" }
            ),
            predict(
              "dp[3][3] copies its diagonal because t matches t. Which value does it copy?",
              ["2", "0", "3", "5"],
              "2",
              "The diagonal cell is dp[2][2], which is 2."
            ),
            predict(
              "With unit costs (1,1,1), what is dp[2][2] for cat to cut?",
              ["1", "2", "0", "5"],
              "1",
              "Diagonal: dp[1][1] + 1 = 1. That beats 2 from above or the left."
            ),
            tf(
              "The cat to cut tables for (1,1,5) and (1,1,1) are identical.",
              false,
              "Different substitute prices change dp[2][2] and the cells that depend on it."
            ),
            mcq(
              "Which cells of the cat to cut table are free diagonal matches?",
              ["dp[1][1] and dp[3][3]", "dp[2][2] and dp[3][3]", "dp[1][1] and dp[2][2]", "None"],
              "dp[1][1] and dp[3][3]",
              "c matches c at (1,1) and t matches t at (3,3). a and u differ at (2,2)."
            ),
          ],
        }),
      ],
    },

    /* ───────────────── UNIT 5: TRACEBACK ───────────────── */
    {
      id: "s2-dsa2py-u5",
      unitNum: 5,
      co: "Unit 5 · Traceback",
      title: "Unit 5 · Traceback and ties",
      subtitle: "From the final cost back to the edit list",
      guidebook: {
        overview:
          "The table alone gives only the cost. To get the edits, `full_dp()` walks back from `dp[m][n]` to `dp[0][0]`. At each cell it asks which move produced the value, in a fixed order: match, then substitute, then insert, else delete. The steps are collected from the end, so `edits.reverse()` puts them in reading order.",
        keyPoints: [
          "Start at `(m, n)`. Stop at `(0, 0)`. The loop runs while `i > 0 or j > 0`.",
          "If both letters exist and are equal, write a match and move diagonally.",
          "Else if `dp[i][j] == dp[i - 1][j - 1] + sub`, write a substitute and move diagonally.",
          "Else if `dp[i][j] == dp[i][j - 1] + ins`, write an insert and move left.",
          "Otherwise write a delete and move up.",
          "A tie means two or more paths cost the same. The code picks one by its order and returns just that one.",
        ],
        blueprintLabel: "The traceback in full_dp()",
        blueprintCode: `    edits = []
    i, j = m, n
    while i > 0 or j > 0:
        if i and j and a[i - 1] == b[j - 1]:
            edits.append(("match", a[i - 1], b[j - 1]))
            i -= 1
            j -= 1
        elif i and j and dp[i][j] == dp[i - 1][j - 1] + sub:
            edits.append(("substitute", a[i - 1], b[j - 1]))
            i -= 1
            j -= 1
        elif j and dp[i][j] == dp[i][j - 1] + ins:
            edits.append(("insert", "", b[j - 1]))
            j -= 1
        else:
            edits.append(("delete", a[i - 1], ""))
            i -= 1
    edits.reverse()  # Traceback starts at the end, so put the steps in order.
    return dp[m][n], edits`,
        comparisonTable: {
          headers: ["Order", "Check", "Edit written", "Moves to"],
          rows: [
            ["1", "Letters equal", "match", "(i-1, j-1)"],
            ["2", "dp[i][j] == dp[i-1][j-1] + sub", "substitute", "(i-1, j-1)"],
            ["3", "dp[i][j] == dp[i][j-1] + ins", "insert", "(i, j-1)"],
            ["4", "Anything else", "delete", "(i-1, j)"],
          ],
        },
        references: [
          ref("Interactive edit-distance visualizer: step through the table, then follow the traceback", "https://gregoryfriedman.com/projects/levenshtein-visualizer/"),
        ],
        labProblems: [
          "Trace back the cat to cut (1,1,5) table by hand and write the four edits.",
          "Change the last number to 2. What changes in the path, and why?",
          "In the Friedman visualizer, check which arrow means insert, delete and substitute before you read a path.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u5-l1",
          title: "Walk back from the corner",
          subtitle: "The four-way question at every cell",
          concept: "Follow the table home",
          tag: "Traceback",
          cards: [
            story(
              "Following the arrows home",
              [
                "Once the table is full, the answer 2 sits in the corner. But what are the edits?",
                "Walk back from `dp[3][3]`. At each cell, find which neighbour made that value.",
                "The roadmap's interactive visualizer shows this with arrows and lights the path when the table is done. Our code does it with `if` and `elif`.",
                "Source for the visualizer: Gregory Friedman, Levenshtein visualizer (linked in the roadmap).",
              ],
              {
                sceneKey: "s2py-traceback",
                visual: {
                  type: "arrows",
                  nodes: ["(3,3) match t", "(2,2) insert u", "(2,1) delete a", "(1,1) match c", "(0,0) done"],
                  caption: "The path back, found from the end. Costs (1,1,5).",
                },
              }
            ),
            steps(
              "Walk it for cat to cut",
              [
                "At `(3, 3)`: `t` equals `t`. Write match `t`. Move to `(2, 2)`.",
                "At `(2, 2)`: `a` differs from `u`. Substitute needs `dp[1][1] + 5 = 5`, but the cell holds 2. Not that.",
                "Insert fits: `dp[2][1] + 1 = 2`. Write insert `u`. Move to `(2, 1)`.",
                "At `(2, 1)`: neither substitute nor insert fits. So delete `a`. Move to `(1, 1)`.",
                "At `(1, 1)`: `c` equals `c`. Write match `c`. Move to `(0, 0)`. Done.",
              ],
              qc(
                "At (2, 2) with (1,1,5), why is substitute not chosen?",
                ["dp[1][1] + 5 is 5, not 2", "a equals u", "Substitute is not allowed"],
                "dp[1][1] + 5 is 5, not 2",
                "The traceback only accepts a move whose cost adds up to the value in the cell."
              )
            ),
            code("The loop and the match case", [
              ["edits = []", "A list to collect the steps."],
              ["i, j = m, n", "Start at the bottom-right cell."],
              ["while i > 0 or j > 0:", "Stop only at the top-left corner."],
              ["    if i and j and a[i - 1] == b[j - 1]:", "Both letters exist and are equal: a free match."],
              ['        edits.append(("match", a[i - 1], b[j - 1]))', "Record the match."],
              ["        i -= 1", "Move up..."],
              ["        j -= 1", "...and left: one step diagonally."],
            ]),
            code("Substitute, insert, delete", [
              ["    elif i and j and dp[i][j] == dp[i - 1][j - 1] + sub:", "The diagonal explains this cell with a substitute."],
              ['        edits.append(("substitute", a[i - 1], b[j - 1]))', "Record the substitute."],
              ["    elif j and dp[i][j] == dp[i][j - 1] + ins:", "The left neighbour explains it with an insert."],
              ['        edits.append(("insert", "", b[j - 1]))', "Record the insert. It uses a letter of b only."],
              ["    else:", "Nothing else fits, so it must be a delete."],
              ['        edits.append(("delete", a[i - 1], ""))', "Record the delete. It uses a letter of a only."],
              ["        i -= 1", "A delete moves up only."],
            ]),
          ],
          keyIdea: {
            summary: "Walk back from dp[m][n]: match, else substitute, else insert, else delete.",
            invariant: "A move is accepted only if its cost adds up to the value in the cell.",
            time: "7 min",
            space: "Traceback",
          },
          challenges: [
            predict(
              "The traceback starts at which cell?",
              ["dp[m][n]", "dp[0][0]", "dp[m][0]", "dp[0][n]"],
              "dp[m][n]",
              "It starts at the full answer and walks back to the empty corner."
            ),
            order(
              "Put the edits in the order the traceback finds them for cat to cut with (1,1,5).",
              ["match t", "insert u", "delete a", "match c"],
              "It finds the last edit first: match t, insert u, delete a, match c. edits.reverse() flips it later."
            ),
            predict(
              "At cell (2, 1) of the (1,1,5) table, which edit does the traceback write?",
              ["delete a", "insert u", "match a", "substitute a for c"],
              "delete a",
              "a differs from c. Substitute needs 1 plus 5, insert needs 2 plus 1, neither equals 1. So it is a delete."
            ),
            tf(
              "The traceback loop ends when i and j are both 0.",
              true,
              "The condition is while i > 0 or j > 0. It stops only at the top-left corner."
            ),
            bug(
              "This match test is missing a guard. Click the buggy line.",
              [
                "while i > 0 or j > 0:",
                "    if a[i - 1] == b[j - 1]:",
                '        edits.append(("match", a[i - 1], b[j - 1]))',
                "        i -= 1",
                "        j -= 1",
              ],
              1,
              "Without `i and j`, when i or j is 0 the index -1 silently wraps to the last letter in Python."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u5-l2",
          title: "Ties and edits.reverse()",
          subtitle: "Why the code picks one path, and why the list is flipped",
          concept: "Order decides the tie",
          tag: "Traceback",
          cards: [
            story(
              "Two equally cheap routes",
              [
                "Sometimes two routes cost the same. Take costs (1,1,2) for cat to cut. At `dp[2][2]` all three moves give 2.",
                "The code decides by order: match, then substitute, then insert, else delete.",
                "So it substitutes: match `c`, substitute `a` for `u`, match `t`. Cost 2.",
                "Delete `a` then insert `u` also costs 2, but the code returns only one list. With (1,1,5) the substitute is too dear, so it returns match, delete, insert, match.",
              ],
              {
                sceneKey: "s2py-tiebreak",
                visual: {
                  type: "compare",
                  left: { label: "Costs (1,1,2)", value: "match, substitute, match", sub: "Cost 2" },
                  right: { label: "Costs (1,1,5)", value: "match, delete, insert, match", sub: "Cost 2" },
                  caption: "The cost is 2 in both. The path depends on the prices and the check order.",
                },
              }
            ),
            steps(
              "What tie-breaking means",
              [
                "A tie: two or more routes with the same total cost.",
                "Different routes can mean different edit lists.",
                "The cost is the same. The path may differ.",
                "This code's order is match, substitute, insert, delete.",
                "Another program may break ties differently and print a different, equally cheap list.",
              ],
              qc(
                "Two programs print different edit lists with the same cost. Is one of them wrong?",
                ["Not necessarily: they may break ties differently", "Yes, always", "Only if the costs are 0"],
                "Not necessarily: they may break ties differently",
                "If both lists replay to the target at the same cost, both are cheapest. They differ only in tie-breaking."
              )
            ),
            steps(
              "Why reverse the list?",
              [
                "The traceback starts at the end of the strings. So it finds the last edit first.",
                "For cat to cut with (1,1,5) it finds: match t, insert u, delete a, match c.",
                "`edits.reverse()` flips it to reading order: match c, delete a, insert u, match t.",
                "Then `return dp[m][n], edits` hands back the cost and the list.",
              ],
              qc(
                "Without edits.reverse(), the list for cat to cut with (1,1,5) would start with...",
                ["match t", "match c", "delete a"],
                "match t",
                "The traceback collects the steps from the last letters back to the first."
              )
            ),
            code("The end of full_dp()", [
              ["edits.reverse()  # Traceback starts at the end, so put the steps in order.", "Flip the list into reading order."],
              ["return dp[m][n], edits", "Return the minimum cost and one cheapest edit list."],
            ]),
          ],
          keyIdea: {
            summary: "Ties are broken by the check order. The steps are found backwards, then reversed.",
            invariant: "Order: match, substitute, insert, else delete. Then edits.reverse().",
            time: "6 min",
            space: "Ties",
          },
          challenges: [
            predict(
              "Costs (1,1,2). Which edit list does full_dp(\"cat\", \"cut\", 1, 1, 2) return?",
              [
                "match c, substitute a to u, match t",
                "match c, delete a, insert u, match t",
                "delete all, insert all",
                "match c, insert u, delete a, match t",
              ],
              "match c, substitute a to u, match t",
              "At the tie, the substitute check comes before the insert check. Cost 2."
            ),
            mcq(
              "What is the check order in the traceback?",
              [
                "Match, substitute, insert, delete",
                "Delete, insert, substitute, match",
                "Substitute, match, delete, insert",
                "Insert, delete, match, substitute",
              ],
              "Match, substitute, insert, delete",
              "Match first, then substitute, then insert. Anything else is a delete."
            ),
            tf(
              "When costs tie, full_dp() returns every cheapest edit list.",
              false,
              "It returns exactly one list, chosen by its check order."
            ),
            mcq(
              "What does edits.reverse() fix?",
              [
                "The steps are collected last-to-first",
                "The costs are in the wrong order",
                "The table is upside down",
                "The strings are reversed",
              ],
              "The steps are collected last-to-first",
              "The traceback starts at the end, so the list needs flipping into reading order."
            ),
            mcq(
              "Which pair of plans is a tie with insert 1, delete 1, substitute 2?",
              [
                "Substitute a for u: 2, or delete a and insert u: 1 + 1 = 2",
                "Substitute a for u: 1, or delete a and insert u: 2",
                "Substitute a for u: 5, or delete a and insert u: 2",
                "Substitute a for u: 3, or delete a and insert u: 2",
              ],
              "Substitute a for u: 2, or delete a and insert u: 1 + 1 = 2",
              "Both cost 2, so the check order decides."
            ),
          ],
        }),
      ],
    },

    /* ───────────────── UNIT 6: two_row() ───────────────── */
    {
      id: "s2-dsa2py-u6",
      unitNum: 6,
      co: "Unit 6 · Two rows",
      title: "Unit 6 · two_row() and the cost swap",
      subtitle: "Keep only two rows, and why insert and delete swap",
      guidebook: {
        overview:
          "A row of the table depends only on the row above it. So `two_row()` keeps just `prev` and `cur`. That cuts memory from a full `(m + 1) x (n + 1)` table to two short rows. It returns the score only, not the edits. When `b` is longer than `a`, it swaps the two strings to keep rows short, and it must also swap the insert and delete costs.",
        keyPoints: [
          "`prev` is the row above. `cur` is the row being built. After each row, `prev = cur`.",
          "Each cell uses `prev[j]` (above), `cur[j - 1]` (left) and `prev[j - 1]` (diagonal).",
          "The answer is `prev[-1]`: the last cell of the last row.",
          "Without the table, there is no traceback. `two_row()` returns a score only.",
          "Reversing the job turns every insert into a delete, and every delete into an insert. So `ins, delete = delete, ins`.",
          "At length 128 (results.csv): full_dp peaks at 138,192 bytes, two_row at 3,248 bytes.",
          "Hirschberg's method (1975) can recover the edits in linear memory. This project does not implement it.",
        ],
        blueprintLabel: "two_row() from main.py",
        blueprintCode: `# Keep only the previous and current rows when the edit list is not needed.
def two_row(a, b, ins, delete, sub):
    check_costs(ins, delete, sub)
    if len(b) > len(a):
        a, b = b, a
        ins, delete = delete, ins  # Reversing direction also reverses these costs.
    prev = [j * ins for j in range(len(b) + 1)]
    for i in range(1, len(a) + 1):
        cur = [i * delete] + [0] * len(b)
        for j in range(1, len(b) + 1):
            change = 0 if a[i - 1] == b[j - 1] else sub
            cur[j] = min(prev[j] + delete, cur[j - 1] + ins, prev[j - 1] + change)
        prev = cur
    return prev[-1]`,
        comparisonTable: {
          headers: ["Function", "Memory at length 128", "Returns"],
          rows: [
            ["full_dp", "138,192 bytes peak", "Score and one cheapest path"],
            ["two_row", "3,248 bytes peak", "Score only"],
          ],
        },
        labProblems: [
          "Hand-run `two_row(\"cat\", \"cut\", 1, 1, 5)`. Write `prev` after each row.",
          "Explain why `ins, delete = delete, ins` is needed.",
          "Run `python3 main.py ab abcd 1 4 10` and then `python3 main.py abcd ab 1 4 10`. Compare the weighted costs: 2 and 8.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u6-l1",
          title: "Keep only two rows",
          subtitle: "prev, cur, and what you give up",
          concept: "A two-line whiteboard",
          tag: "Space saving",
          cards: [
            story(
              "Picture a two-line whiteboard",
              [
                "Picture a teacher whose whiteboard holds only two lines. She writes line 1. To write line 2 she only looks at line 1.",
                "Then she wipes line 1 and uses the space for line 3. She never needs older lines.",
                "That is `two_row()`: the previous row `prev` and the current row `cur`. Older rows are never needed again.",
                "At length 128 this cut peak memory from 138,192 bytes to 3,248 bytes (tracemalloc, results.csv).",
              ],
              {
                sceneKey: "s2py-two-rows",
                visual: {
                  type: "compare",
                  left: { label: "full_dp, length 128", value: "138,192 B", sub: "Whole table plus edits" },
                  right: { label: "two_row, length 128", value: "3,248 B", sub: "Two rows" },
                  caption: "Same score, much less memory.",
                },
              }
            ),
            steps(
              "How two_row() works",
              [
                "`prev` starts as row 0: `j * ins` for each `j`.",
                "For each row `i`, `cur` starts with `i * delete`. That is the first column.",
                "Each other cell uses `prev[j]` (above), `cur[j - 1]` (left) and `prev[j - 1]` (diagonal).",
                "After the row, `prev = cur`. The old row is gone.",
                "Return `prev[-1]`: the last cell of the last row.",
              ],
              qc(
                "Why does two_row() return prev[-1]?",
                [
                  "After the last row, prev = cur holds the finished last row",
                  "cur is empty",
                  "prev is the first row",
                ],
                "After the last row, prev = cur holds the finished last row",
                "Each loop ends with prev = cur. So after row m, the final row is in prev."
              )
            ),
            code("The row loop", [
              ["prev = [j * ins for j in range(len(b) + 1)]", "Row 0: j inserts for each j."],
              ["for i in range(1, len(a) + 1):", "One new row per letter of a."],
              ["    cur = [i * delete] + [0] * len(b)", "Start the row with i deletes. The rest are 0 for now."],
              ["    for j in range(1, len(b) + 1):", "Fill the rest of the row."],
              ["        change = 0 if a[i - 1] == b[j - 1] else sub", "Diagonal price."],
              ["        cur[j] = min(prev[j] + delete, cur[j - 1] + ins, prev[j - 1] + change)", "Above, left, diagonal."],
              ["    prev = cur", "The new row becomes the old row."],
              ["return prev[-1]", "The last cell is the score."],
            ]),
            steps(
              "What it gives up",
              [
                "Only two rows exist, so no full table is left.",
                "Without the table, the traceback cannot run.",
                "So `two_row()` returns a score only. `full_dp()` returns a score and one edit list.",
                "Memory at length 128: 3,248 bytes against 138,192 bytes.",
              ],
              qc(
                "Which function gives you the edit list?",
                ["full_dp", "two_row", "Both"],
                "full_dp",
                "full_dp keeps the whole table and traces it back. two_row overwrites old rows."
              )
            ),
          ],
          keyIdea: {
            summary: "Two rows are enough for the score. The edits are the price you pay.",
            invariant: "Each row reads only the row above, so prev and cur are all that is kept.",
            time: "6 min",
            space: "O(min(m, n) + 1) rows",
          },
          challenges: [
            predict(
              "two_row(\"cat\", \"cut\", 1, 1, 5): what is cur for i = 2?",
              ["[2, 1, 2, 3]", "[2, 1, 1, 2]", "[1, 0, 1, 2]", "[2, 0, 2, 3]"],
              "[2, 1, 2, 3]",
              "cur starts with 2 * delete = 2, then 1, 2, 3. It matches the row for `ca` in the table.",
              { stateBox: "prev = [0, 1, 2, 3]\ni = 1 (c): cur = [1, 0, 1, 2]\ni = 2 (a): cur = ?" }
            ),
            predict(
              "What does two_row(\"cat\", \"cut\", 1, 1, 5) return?",
              ["2", "1", "3", "5"],
              "2",
              "prev[-1] after the last row is 2, the same as full_dp."
            ),
            tf("two_row() returns the edit list.", false, "It returns the score only. The older rows needed for a traceback are overwritten."),
            fill(
              "Finish the last line of the row loop.",
              "prev = ",
              "",
              ["cur", "[0]", "prev", "dp"],
              "cur",
              "The finished row becomes the previous row for the next pass."
            ),
            mcq(
              "Why are only two rows needed?",
              [
                "Each row depends only on the row above it",
                "Rows repeat every second line",
                "Python limits tables to two rows",
                "The edit list is stored in them",
              ],
              "Each row depends only on the row above it",
              "Older rows are never read again, so they can be thrown away."
            ),
            pairs(
              "Match each name to its place in the table.",
              [
                ["prev[j]", "The cell above"],
                ["cur[j - 1]", "The cell to the left"],
                ["prev[j - 1]", "The diagonal cell"],
                ["cur[0]", "i * delete"],
              ],
              "These three neighbours plus the first-column start are all two_row() needs."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u6-l2",
          title: "Why insert and delete swap",
          subtitle: "ab to abcd with prices (1, 4, 10)",
          concept: "Read the job backwards",
          tag: "Direction",
          cards: [
            story(
              "Read the job backwards",
              [
                "To keep rows short, `two_row()` puts the shorter string along the row. If `b` is longer, it swaps `a` and `b`.",
                "That reads the job backwards. `ab` to `abcd` needs two inserts. `abcd` to `ab` needs two deletes.",
                "So the prices must swap too: `ins, delete = delete, ins`.",
                "With (1,4,10) the real answer is 2. Swap only the strings and you would get 8.",
              ],
              {
                sceneKey: "s2py-swap",
                visual: {
                  type: "compare",
                  left: { label: "Swap strings and prices", value: "Result 2", sub: "ab to abcd with (1,4,10)" },
                  right: { label: "Swap strings only", value: "Result 8", sub: "Two deletes at 4: wrong" },
                  caption: "A to B with (ins, delete) costs the same as B to A with (delete, ins).",
                },
              }
            ),
            code("The swap in two_row()", [
              ["if len(b) > len(a):", "b is longer: swap to keep rows short."],
              ["    a, b = b, a", "Swap the strings."],
              ["    ins, delete = delete, ins  # Reversing direction also reverses these costs.", "Swap the prices too."],
            ]),
            steps(
              "Check it by hand",
              [
                "Original: `ab` to `abcd`, ins 1, delete 4. Two inserts: 2.",
                "After the swap: `abcd` to `ab`, ins 4, delete 1. Two deletes: 2.",
                "Both agree.",
                "Without swapping prices: `abcd` to `ab` with delete 4 gives 2 x 4 = 8. Wrong.",
                "The test suite checks this symmetry: `assert two_row(b, a, delete, ins, sub) == cost`.",
              ],
              qc(
                "Costs (1,4,10). two_row(\"ab\", \"abcd\", 1, 4, 10) returns...",
                ["2", "8", "4"],
                "2",
                "The strings and the prices swap together, so it still computes two inserts at 1."
              )
            ),
            story(
              "Getting the edits in less memory",
              [
                "A fair question: can we keep the edit list too, in less memory?",
                "In 1975, Hirschberg showed how to find an optimal path in linear space, by divide and conquer, for longest common subsequences. It adapts to edit distance.",
                "This project does not code it. The problem statement names Hirschberg as one possible alternative.",
                "Source: Hirschberg, Communications of the ACM, 18(6), 1975.",
              ],
              {
                char: "nova",
                visual: {
                  type: "boxes",
                  items: ["full_dp: path, big table", "two_row: no path, tiny memory", "Hirschberg: path, linear memory"],
                  highlight: [2],
                  caption: "Hirschberg is an idea, not something this project implements.",
                },
              }
            ),
          ],
          keyIdea: {
            summary: "When two_row() flips the job, an insert becomes a delete, so the prices swap too.",
            invariant: "cost(A to B, ins, delete, sub) = cost(B to A, delete, ins, sub).",
            time: "6 min",
            space: "Direction",
          },
          challenges: [
            predict(
              "Costs (1,4,10). What does two_row(\"ab\", \"abcd\", 1, 4, 10) return?",
              ["2", "8", "4", "10"],
              "2",
              "Two inserts at 1. The swap inside two_row keeps this correct."
            ),
            bug(
              "This version returns 8 for ab to abcd with (1,4,10). Click the buggy line.",
              [
                "def two_row(a, b, ins, delete, sub):",
                "    check_costs(ins, delete, sub)",
                "    if len(b) > len(a):",
                "        a, b = b, a",
                "    prev = [j * ins for j in range(len(b) + 1)]",
              ],
              3,
              "It swaps only the strings. The next line should be `ins, delete = delete, ins`."
            ),
            mcq(
              "Why must insert and delete costs swap when the direction reverses?",
              [
                "An insert in one direction is a delete in the other",
                "Python needs the arguments in order",
                "To save memory",
                "To avoid recursion",
              ],
              "An insert in one direction is a delete in the other",
              "Read ab to abcd backwards and every insert of c or d becomes a delete."
            ),
            tf(
              "A to B with (ins, delete) always costs the same as B to A with (delete, ins).",
              true,
              "Same edits read in the other direction, with the prices swapped."
            ),
            mcq(
              "What does `assert two_row(b, a, delete, ins, sub) == cost` check in test()?",
              [
                "Reversing the job with swapped prices gives the same cost",
                "The table is square",
                "The edits are sorted",
                "Recursion depth stays small",
              ],
              "Reversing the job with swapped prices gives the same cost",
              "It is the invariant behind the swap inside two_row()."
            ),
            mcq(
              "Which method could return the edits in linear memory? It is named in the problem statement but not coded.",
              ["Hirschberg's method", "Memoization", "Tabulation", "Sorting"],
              "Hirschberg's method",
              "Hirschberg's divide-and-conquer method finds the path without keeping the full table."
            ),
          ],
        }),
      ],
    },

    /* ───────────────── UNIT 7: replay, test(), check_costs() ───────────────── */
    {
      id: "s2-dsa2py-u7",
      unitNum: 7,
      co: "Unit 7 · Checking",
      title: "Unit 7 · replay(), test() and check_costs()",
      subtitle: "How the answer is checked, and what replay does not prove",
      guidebook: {
        overview:
          "`replay()` applies an edit list to the source and adds up its cost on its own. `test()` compares known answers, invalid costs and many small cases across the methods. `check_costs()` rejects bad costs. Replay checks that a path is valid and has the claimed price. It does not prove that the price is the minimum.",
        keyPoints: [
          "`replay()` walks `pos` along `a`, builds `result`, and adds up `cost`. It returns `(result, cost)`, or `(None, None)` if the edits do not fit.",
          "Match, substitute and delete use a letter of `a`. Insert does not. Delete writes nothing. At the end `pos` must equal `len(a)`.",
          "`test()` runs 12 known cases, 3 invalid costs and 1125 small comparisons. It prints `PASS: 12 test cases, 3 invalid costs and 1125 small comparisons`.",
          "The sweep is 15 strings x 15 strings x 5 cost settings. The strings use `a` and `b` with length 0 to 3.",
          "`check_costs()` uses `type(x) is not int`. That rejects 1.5 and `\"x\"`, and also `True` and `False`, because their type is `bool`.",
          "Replay does not prove minimality. Agreement between `full_dp`, `naive` and `two_row` on small cases does.",
          "Python strings are Unicode code points. A visible character can be more than one code point.",
        ],
        blueprintLabel: "replay() from main.py",
        blueprintCode: `# Apply the edit list and independently add its cost.
def replay(a, edits, ins, delete, sub):
    pos, result, cost = 0, "", 0
    for action, old, new in edits:
        if action != "insert":
            if pos >= len(a) or a[pos] != old:
                return None, None
            pos += 1
        if action == "match":
            if old != new:
                return None, None
            result += new
        elif action == "substitute":
            result += new
            cost += sub
        elif action == "insert":
            result += new
            cost += ins
        elif action == "delete":
            cost += delete
        else:
            return None, None
    return (result, cost) if pos == len(a) else (None, None)`,
        comparisonTable: {
          headers: ["Check", "What it catches", "What it misses"],
          rows: [
            ["replay", "Wrong letters, unused letters, wrong price of a path", "A valid path that is not the cheapest"],
            ["full_dp vs naive vs two_row", "A wrong minimum on small cases", "Large inputs (naive is too slow)"],
            ["check_costs", "Negative, float, string and bool costs", "Nothing about the strings"],
          ],
        },
        labProblems: [
          "Run `python3 main.py --test` and read the PASS line.",
          "In the project workspace, break one line of full_dp and see which test fails.",
          "Explain in one sentence what replay does not prove.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u7-l1",
          title: "replay(): redo the edits",
          subtitle: "A second pair of eyes on the edit list",
          concept: "Re-add the receipt",
          tag: "Verification",
          cards: [
            story(
              "Re-add the receipt",
              [
                "A shop owner trusts her till. But at night she re-adds every receipt by hand to be sure.",
                "`replay()` is that second count. It takes the edit list, applies it letter by letter, and adds up the price itself.",
                "It never looks at the DP table. So it checks the edit list from the outside.",
                "Here it replays match `c`, delete `a`, insert `u`, match `t` on `cat` with (1,1,5). It builds `cut` at cost 2.",
              ],
              {
                sceneKey: "s2py-replay",
                visual: {
                  type: "boxes",
                  items: ["pos 0", "pos 1", "pos 2", "pos 2", "pos 3"],
                  highlight: [4],
                  caption: "pos moves on for match, substitute and delete. It stays for insert.",
                },
              }
            ),
            steps(
              "The replay rules",
              [
                "`pos` points at the next unused letter of `a`.",
                "Match, substitute and delete each use one letter of `a`. `pos` moves on.",
                "Insert uses no letter of `a`. `pos` stays.",
                "Match and substitute write the new letter to `result`. Delete writes nothing.",
                "At the end `pos` must equal `len(a)`, or replay returns `(None, None)`.",
              ],
              qc(
                "On an insert, what happens to pos?",
                ["It stays", "It moves on by one", "It goes back by one"],
                "It stays",
                "An insert adds a letter of the target. It uses no letter of the source."
              )
            ),
            code("replay(): the letter check", [
              ["def replay(a, edits, ins, delete, sub):", "Source, edit list, three costs."],
              ['    pos, result, cost = 0, "", 0', "pos: next unused letter. result: string built so far. cost: price so far."],
              ["    for action, old, new in edits:", "Go through the edits in order."],
              ['        if action != "insert":', "Match, substitute and delete use a letter of a."],
              ["            if pos >= len(a) or a[pos] != old:", "No letters left, or the wrong letter."],
              ["                return None, None", "Reject the edit list."],
              ["            pos += 1", "Use that letter."],
            ]),
            code("replay(): result and cost", [
              ['        if action == "match":', "A match must keep an equal letter."],
              ["            if old != new:", ""],
              ["                return None, None", "A match with two different letters is invalid."],
              ["            result += new", ""],
              ['        elif action == "substitute":', ""],
              ["            result += new", "Write the new letter."],
              ["            cost += sub", "Pay the substitute price."],
              ['        elif action == "insert":', ""],
              ["            result += new", ""],
              ["            cost += ins", "Pay the insert price."],
              ['        elif action == "delete":', ""],
              ["            cost += delete", "Pay the delete price. Nothing is written."],
              ["        else:", ""],
              ["            return None, None", "Unknown action: reject."],
              ["    return (result, cost) if pos == len(a) else (None, None)", "Valid only if every letter of a was used."],
            ]),
          ],
          keyIdea: {
            summary: "replay() redoes the edits on the source and prices them independently of the table.",
            invariant: "pos == len(a) at the end, result is the target, and cost is the claimed price.",
            time: "7 min",
            space: "Verification",
          },
          challenges: [
            predict(
              "edits: match c, delete a, insert u, match t. What does replay(\"cat\", edits, 1, 1, 5) return?",
              ["('cut', 2)", "('cat', 0)", "('cut', 5)", "(None, None)"],
              "('cut', 2)",
              "c, then delete a (cost 1), insert u (cost 1), then t. The result is cut at cost 2."
            ),
            predict(
              "The same edits, but replay is given the source \"dog\". What does it return?",
              ["(None, None)", "('cut', 2)", "('dog', 2)", "('cut', 0)"],
              "(None, None)",
              "The first match expects a[0] to be c, but it is d. Replay rejects the list."
            ),
            tf("A delete writes nothing to result.", true, "It uses a letter of the source and adds the delete price, but writes no letter."),
            fill(
              "An insert adds which price?",
              "cost += ",
              "",
              ["ins", "delete", "sub", "1"],
              "ins",
              "An insert pays the insert price. A delete pays delete. A substitute pays sub."
            ),
            mcq(
              "Replaying a substitute path for cat to cut under (1,1,5) gives ('cut', 5). What does that tell you?",
              [
                "The path is valid and costs 5, but not that 5 is the minimum",
                "The path is optimal",
                "The path is invalid",
                "The DP table is wrong",
              ],
              "The path is valid and costs 5, but not that 5 is the minimum",
              "Replay checks validity and price only. Another path costs 2."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u7-l2",
          title: "test(), check_costs() and the limits",
          subtitle: "1125 comparisons, bad costs, and what replay does not prove",
          concept: "Three ways to trust an answer",
          tag: "Verification",
          cards: [
            story(
              "Three kinds of proof",
              [
                "Imagine testing a new calculator three ways: known answers, bad inputs, and many small sums checked against a trusted one.",
                "`test()` does exactly that. It has 12 known cases, 3 bad costs that must raise `ValueError`, and 1125 small comparisons.",
                "The 1125 are 15 strings x 15 strings x 5 cost settings. On each, `full_dp`, `naive` and `two_row` must agree, and `replay` must pass.",
                "Run `python3 main.py --test`. It prints `PASS: 12 test cases, 3 invalid costs and 1125 small comparisons`.",
              ],
              {
                sceneKey: "s2py-tests",
                visual: {
                  type: "boxes",
                  items: ["12 cases", "3 invalid costs", "1125 comparisons"],
                  highlight: [2],
                  caption: "Known answers, bad inputs, and a sweep against naive().",
                },
              }
            ),
            code("check_costs()", [
              ["def check_costs(ins, delete, sub):", "Called first by every method."],
              ["    if any(type(x) is not int or x < 0 for x in (ins, delete, sub)):", "True if any cost is not a plain int, or is negative."],
              ['        raise ValueError("Costs must be non-negative whole numbers")', "Stop with an error."],
            ]),
            steps(
              "What check_costs() rejects",
              [
                "`type(x) is not int` rejects `1.5` and `\"x\"`.",
                "It also rejects `True` and `False`, because their type is `bool`, not `int`.",
                "`x < 0` rejects negative numbers.",
                "Zero is allowed. A free insert is a valid cost.",
              ],
              qc(
                "Which cost does check_costs() reject?",
                ["True", "0", "7", "3"],
                "True",
                "True looks like 1, but its type is bool. `type(True) is not int` is true, so it is rejected."
              )
            ),
            code("One test case and the checks inside", [
              ["for a, b, ins, delete, sub, expected in cases:", "Each of the 12 hand-written cases."],
              ["    cost, edits = full_dp(a, b, ins, delete, sub)", "Run full_dp."],
              ["    assert cost == expected and two_row(a, b, ins, delete, sub) == expected", "Known answer, and two_row agrees."],
              ["    assert naive(a, b, ins, delete, sub) == expected", "The oracle agrees."],
              ["    assert replay(a, edits, ins, delete, sub) == (b, cost)", "The edits really turn a into b at that cost."],
              ["    assert two_row(b, a, delete, ins, sub) == cost", "Reversed job, swapped prices, same cost."],
            ]),
            steps(
              "What replay does not prove",
              [
                "Replay checks that a path turns `a` into `b` and adds up a price.",
                "It does not check that no cheaper path exists.",
                "For cat to cut with (1,1,5), the substitute path replays to `('cut', 5)`. Valid, but not cheapest.",
                "The minimum is checked by comparing `full_dp` with `naive`, an independent method, on small cases.",
              ],
              qc(
                "Which check tells you that 2 is the cheapest cost for cat to cut?",
                [
                  "Comparing full_dp with naive and two_row",
                  "replay alone",
                  "check_costs",
                  "Printing the edits",
                ],
                "Comparing full_dp with naive and two_row",
                "Three independent methods agreeing on every small case is the evidence for the minimum."
              )
            ),
            steps(
              "A note on Unicode",
              [
                "Python strings are sequences of Unicode code points.",
                "A visible character can be more than one code point.",
                "Test: `café` with one é has length 4. With an e plus an accent it has length 5.",
                "The program compares code points. For these two strings full_dp gives cost 2 with unit costs.",
              ],
              qc(
                "What does the program compare: the letters you see, or code points?",
                ["Code points", "Pixels", "Words"],
                "Code points",
                "That is why two visually identical strings can have a non-zero distance."
              )
            ),
          ],
          keyIdea: {
            summary: "test() checks known answers, bad inputs and 1125 small cases. Replay checks the path, not the minimum.",
            invariant: "full_dp, naive and two_row agree, and replay returns (b, cost).",
            time: "8 min",
            space: "Verification",
          },
          challenges: [
            predict(
              "Which of these costs does check_costs() reject?",
              ["True", "0", "7", "3"],
              "True",
              "type(True) is bool, not int, so it is rejected."
            ),
            tf(
              "replay() proves that the reported cost is the minimum.",
              false,
              "It proves the path is valid and priced as claimed. Minimality is checked by comparing methods."
            ),
            predict(
              "The sweep runs 15 strings x 15 strings x 5 cost settings. How many comparisons is that?",
              ["1125", "225", "75", "900"],
              "1125",
              "15 x 15 = 225, and 225 x 5 = 1125. The PASS line prints that number."
            ),
            mcq(
              "Which strings does the sweep use?",
              [
                "All strings over a and b with length 0 to 3",
                "Random dictionary words",
                "Only strings of length 3",
                "Only identical pairs",
              ],
              "All strings over a and b with length 0 to 3",
              "That is 1 + 2 + 4 + 8 = 15 strings."
            ),
            mcq(
              "Why does test() compare naive() with full_dp()?",
              [
                "naive is a separate method, so it works as an oracle on small cases",
                "naive is faster",
                "naive prints the edits",
                "To warm up the cache",
              ],
              "naive is a separate method, so it works as an oracle on small cases",
              "A different method reaching the same answer is evidence the DP is right."
            ),
            predict(
              "`café` with one é and `café` written as e plus an accent have which lengths in Python?",
              ["4 and 5", "4 and 4", "5 and 5", "3 and 4"],
              "4 and 5",
              "The accent is its own code point. len() counts code points."
            ),
          ],
        }),
        {
          id: "s2-dsa2py-u7-project",
          title: "Hands-on: Case #148 project workspace",
          subtitle: "Run, break and fix the real project",
          workspaceId: "dsa2-string-transform",
          xp: 60,
          vizId: null,
          keyIdea: {
            summary: "Practise on the real project in the workspace: run it, read it, break it and fix it.",
            invariant: "A mission is cleared only when the real checks pass.",
            time: "15-40 min",
            space: "Project workspace",
          },
          challenges: [],
        },
      ],
    },

    /* ───────────────── UNIT 8: THE BENCHMARK ───────────────── */
    {
      id: "s2-dsa2py-u8",
      unitNum: 8,
      co: "Unit 8 · Benchmark",
      title: "Unit 8 · The benchmark",
      subtitle: "5 samples, the median, tracemalloc and the real numbers",
      guidebook: {
        overview:
          "`benchmark()` times three methods on strings of `a` repeated against `b` repeated, so no letter matches, with unit costs. For each length it takes 5 timings and reports the median. Memory is measured in a separate run with `tracemalloc`. `naive` only runs up to length 8. The graph needs `matplotlib`, and running the benchmark overwrites `results.csv` and `runtime.png`.",
        keyPoints: [
          "Lengths: 2, 4, 6, 8, 16, 32, 64, 128. The strings are `\"a\" * size` and `\"b\" * size`.",
          "Five samples per method and length. The median ignores one odd timing.",
          "`tracemalloc` reports traced Python allocations, not the memory of the whole process.",
          "Length 8: naive 16.489 ms, full_dp 0.0068 ms, two_row 0.0053 ms (medians).",
          "Length 128: full_dp 1.139 ms and 138,192 bytes. two_row 0.915 ms and 3,248 bytes.",
          "Timings vary by run and machine. Check the current `results.csv` before quoting numbers.",
          "`python3 main.py --benchmark` overwrites results.csv and runtime.png. The report holds results from an earlier run.",
        ],
        blueprintLabel: "Medians from results.csv (milliseconds)",
        blueprintCode: `length  naive      full_dp   two_row
2       0.0017     0.0019    0.0011
4       0.0210     0.0026    0.0019
6       0.5607     0.0043    0.0032
8       16.489     0.0068    0.0053
16      -          0.0215    0.0170
32      -          0.0776    0.0610
64      -          0.2991    0.2333
128     -          1.139     0.915`,
        comparisonTable: {
          headers: ["Length", "naive (ms)", "full_dp (ms, bytes)", "two_row (ms, bytes)"],
          rows: [
            ["8", "16.489", "0.0068, 840 B", "0.0053, 392 B"],
            ["32", "not run", "0.0776, 9,288 B", "0.0610, 848 B"],
            ["64", "not run", "0.2991, 34,920 B", "0.2333, 1,648 B"],
            ["128", "not run", "1.139, 138,192 B", "0.915, 3,248 B"],
          ],
        },
        labProblems: [
          "Open results.csv and find the median_ms column for length 8. Which method is fastest?",
          "Explain why the benchmark takes five samples and reports the median.",
          "Say one limitation of the benchmark and one follow-up experiment.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u8-l1",
          title: "How the benchmark measures",
          subtitle: "5 samples, the median and tracemalloc",
          concept: "Measure fairly",
          tag: "Benchmark",
          cards: [
            story(
              "A runner never runs the same time twice",
              [
                "Time a runner over 100 metres five times and you get five slightly different times. One slow start can spoil an average.",
                "The middle value, the median, ignores that one odd time. So `benchmark()` takes 5 samples and reports the median.",
                "Real example: naive at length 8 gave 16.590, 16.467, 16.399, 16.489 and 16.556 ms. The median is 16.489 ms.",
              ],
              {
                sceneKey: "s2py-samples",
                visual: {
                  type: "boxes",
                  items: ["16.399", "16.467", "16.489", "16.556", "16.590"],
                  highlight: [2],
                  caption: "Sorted samples in ms. The middle one is the median.",
                },
              }
            ),
            code("Timing one method", [
              ["for size in (2, 4, 6, 8, 16, 32, 64, 128):", "Eight lengths."],
              ['    a, b = "a" * size, "b" * size', "Two strings with no letter in common."],
              ["    if size <= 8:", "naive is far too slow beyond length 8."],
              ['        methods.insert(0, ("naive", naive))', "So naive only joins in up to 8."],
              ["    expected = size  # Each mismatch costs one with unit weights.", "The known answer is the length."],
              ["    for name, method in methods:", "Run each method in turn."],
              ["        for _ in range(5):", "Five samples per method."],
              ["            start = time.perf_counter()", "Start the clock."],
              ["            result = method(a, b, 1, 1, 1)", "Run the method with unit costs."],
              ["            samples.append((time.perf_counter() - start) * 1000)", "Save the time in milliseconds."],
              ["            assert score == expected", "Every timed answer is checked."],
            ]),
            code("Memory and the median", [
              ["tracemalloc.start()", "Start tracking Python allocations."],
              ["method(a, b, 1, 1, 1)", "One extra run, only to measure memory."],
              ["_, peak = tracemalloc.get_traced_memory()", "The peak, in bytes."],
              ["tracemalloc.stop()", "Stop tracking."],
              ["statistics.median(samples),", "The median of the five timings."],
            ]),
            steps(
              "What each CSV column means",
              [
                "`median_ms`: the middle of the 5 timings, in milliseconds.",
                "`peak_bytes`: peak memory from `tracemalloc` for one extra run.",
                "`dp_cells`: `size * size` for the DP methods. Empty for naive.",
                "`cost`: the expected answer, equal to the length.",
                "`correct`: PASS when every check passed.",
              ],
              qc(
                "What does tracemalloc report?",
                [
                  "Peak traced Python allocations, not total process memory",
                  "The whole computer's memory",
                  "CPU temperature",
                ],
                "Peak traced Python allocations, not total process memory",
                "It only counts memory that Python allocates and tracemalloc traces."
              )
            ),
            steps(
              "Careful before you quote",
              [
                "`python3 main.py --benchmark` needs `matplotlib`. The demo and tests do not.",
                "It overwrites `results.csv` and `runtime.png` in `src`.",
                "The report holds results from an earlier run. Check or update it if you re-run.",
                "Timings vary by run and machine. Quote numbers from the current results.csv.",
              ],
              qc(
                "You re-run the benchmark. What do you check afterwards?",
                ["The report numbers against the new results.csv", "Nothing", "Only runtime.png"],
                "The report numbers against the new results.csv",
                "The files are overwritten, so numbers in the report may no longer match."
              )
            ),
          ],
          keyIdea: {
            summary: "Five samples and the median make the timing fair. tracemalloc gives a separate memory peak.",
            invariant: "Every timed answer is asserted equal to the known cost.",
            time: "7 min",
            space: "Benchmark method",
          },
          challenges: [
            mcq(
              "Why does the benchmark take 5 samples and report the median?",
              [
                "One odd timing does not move the median",
                "The median is always the fastest",
                "Five is the most Python allows",
                "The median equals the mean",
              ],
              "One odd timing does not move the median",
              "Timings jitter. The middle value resists one unusually slow or fast run."
            ),
            predict(
              "The 5 samples are 16.590, 16.467, 16.399, 16.489 and 16.556 ms. What is the median?",
              ["16.489", "16.500", "16.399", "16.590"],
              "16.489",
              "Sorted: 16.399, 16.467, 16.489, 16.556, 16.590. The middle one is 16.489. The mean, 16.500, is a decoy."
            ),
            tf(
              "tracemalloc reports the memory of the whole Python process.",
              false,
              "It reports traced Python allocations only."
            ),
            mcq(
              "Why does naive stop at length 8?",
              [
                "It becomes far too slow after that",
                "Python cannot run longer strings",
                "It runs out of memory at 9",
                "matplotlib limits it",
              ],
              "It becomes far too slow after that",
              "The code says `if size <= 8`. At length 8 it already needs 398,593 calls."
            ),
            mcq(
              "What does running `python3 main.py --benchmark` do to files in src?",
              ["Overwrites results.csv and runtime.png", "Nothing", "Deletes main.py", "Only prints text"],
              "Overwrites results.csv and runtime.png",
              "It writes both files. Check the report if you re-run."
            ),
            pairs(
              "Match each column to its meaning.",
              [
                ["median_ms", "Middle of the 5 timings"],
                ["peak_bytes", "tracemalloc peak, one extra run"],
                ["dp_cells", "size x size, empty for naive"],
                ["correct", "PASS if all checks passed"],
              ],
              "These are the columns in results.csv."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u8-l2",
          title: "The real numbers",
          subtitle: "Who wins, by how much, and the limits",
          concept: "Read the results",
          tag: "Benchmark",
          cards: [
            story(
              "A race with a small surprise",
              [
                "Here is the race on strings with no matching letters. Medians in milliseconds.",
                "Length 2: naive 0.0017, full_dp 0.0019. Naive wins by a hair, because full_dp builds a table first.",
                "Length 8: naive 16.489, full_dp 0.0068. That is about 2,400 times slower.",
                "Length 128: full_dp 1.139 ms and 138,192 bytes. two_row 0.915 ms and 3,248 bytes.",
              ],
              {
                sceneKey: "s2py-race",
                visual: {
                  type: "compare",
                  left: { label: "Length 8, naive", value: "16.489 ms", sub: "full_dp: 0.0068 ms" },
                  right: { label: "Length 128, memory", value: "138,192 B vs 3,248 B", sub: "full_dp vs two_row" },
                  caption: "naive explodes. two_row saves memory.",
                },
              }
            ),
            steps(
              "Read the table",
              [
                "Time: naive explodes. full_dp and two_row grow gently.",
                "Memory: full_dp grows with the table. two_row grows slowly: 3,248 bytes at length 128.",
                "two_row was faster than full_dp at every length in results.csv.",
                "At length 128 it used about 42 times less memory: 138,192 divided by 3,248.",
              ],
              qc(
                "At length 128, how much less memory did two_row use than full_dp?",
                ["About 42 times", "About 2 times", "The same"],
                "About 42 times",
                "138,192 / 3,248 is about 42.5."
              )
            ),
            steps(
              "Why is two_row a bit faster?",
              [
                "Both do the same number of cell updates: 16,384 at length 128.",
                "full_dp also builds a whole table and an edit list.",
                "So it does more work around the loops.",
                "The benchmark does not time those parts separately. So this is a likely reason, not a measured one.",
              ],
              qc(
                "Both methods fill 16,384 cells at length 128. What differs?",
                ["full_dp also builds the table of rows and an edit list", "two_row skips half the cells", "Their Big-O time differs"],
                "full_dp also builds the table of rows and an edit list",
                "The cell count is equal. The extra work is around the loops."
              )
            ),
            steps(
              "Limits and a next step",
              [
                "All inputs are `a * n` against `b * n`: no letter matches. Real labels share letters.",
                "Only unit costs (1,1,1) are timed.",
                "One machine, one Python build, five samples. Memory is traced Python allocations only.",
                "A next experiment: real mistyped labels, with weights chosen from the data, and a check on accuracy.",
              ],
              qc(
                "Which is a real limitation of this benchmark?",
                [
                  "All inputs are a * n against b * n with unit costs",
                  "It ran on 100 machines",
                  "It times the edit list for two_row",
                  "It uses random typos",
                ],
                "All inputs are a * n against b * n with unit costs",
                "The benchmark is simple and controlled. It does not show behaviour on real labels."
              )
            ),
          ],
          keyIdea: {
            summary: "naive explodes by length 8. two_row uses far less memory than full_dp, and is slightly faster.",
            invariant: "Quote numbers from the current results.csv, and say what the benchmark does not cover.",
            time: "7 min",
            space: "Results",
          },
          challenges: [
            predict(
              "At length 8, which method has the smallest median time?",
              ["two_row, 0.0053 ms", "full_dp, 0.0068 ms", "naive, 16.489 ms"],
              "two_row, 0.0053 ms",
              "two_row 0.0053, full_dp 0.0068 and naive 16.489 ms."
            ),
            predict(
              "At length 128, what is the full_dp peak in bytes?",
              ["138,192", "3,248", "16,384", "1,139"],
              "138,192",
              "16,384 is the cell count. 3,248 is two_row. 1,139 is the time in microseconds."
            ),
            tf(
              "At length 2, naive was slightly faster than full_dp.",
              true,
              "naive 0.0017 ms against full_dp 0.0019 ms. A table has a set-up cost."
            ),
            mcq(
              "Which is the best one-line summary of the benchmark?",
              [
                "naive explodes by length 8, and two_row uses far less memory than full_dp",
                "full_dp is always the fastest",
                "two_row has a better time complexity",
                "naive is best on long strings",
              ],
              "naive explodes by length 8, and two_row uses far less memory than full_dp",
              "Time and memory are the two stories. Big-O time of full_dp and two_row is the same."
            ),
            mcq(
              "Which statement is a safe thing to say about the timings?",
              [
                "They vary by run and machine, so quote the current results.csv",
                "They are exact and never change",
                "They prove DP is fastest on every input",
                "They include the edit list for two_row",
              ],
              "They vary by run and machine, so quote the current results.csv",
              "That is the honest caution from the roadmap."
            ),
          ],
        }),
      ],
    },

    /* ───────────────── UNIT 9: COMPLEXITY ───────────────── */
    {
      id: "s2-dsa2py-u9",
      unitNum: 9,
      co: "Unit 9 · Complexity",
      title: "Unit 9 · Complexity and trade-offs",
      subtitle: "Time and space for naive, full_dp and two_row",
      guidebook: {
        overview:
          "Let `m` and `n` be the lengths of the two strings. Naive recursion takes exponential time in the worst case. Full DP and two-row DP take O(mn + m + n) time. The difference is memory and what they return. For non-empty strings, the DP bounds are commonly written O(mn) time. The traceback can add O(m + n).",
        keyPoints: [
          "Naive recursion: exponential worst case, O(m + n) call stack, returns a score.",
          "Full DP: O(mn + m + n) time. It keeps an O((m + 1)(n + 1)) table and returns a score and one optimal path.",
          "Two-row DP: O(mn + m + n) time, O(min(m, n) + 1) for the rows, returns a score only.",
          "Plain recursion is not always slow. Identical strings follow matches directly, though Python's recursion depth is still a limit.",
          "Same Big-O time does not mean same speed. Two-row was faster in every row of results.csv, and used far less memory.",
          "Doubling both lengths multiplies the cells by 4. full_dp time went 0.0776, 0.2991, 1.139 ms for lengths 32, 64, 128.",
        ],
        blueprintLabel: "The complexity table",
        blueprintCode: `Method          Time                   Extra space                         Returns
Naive           exponential (worst)    O(m + n) call stack                 score
Full DP         O(mn + m + n)          O((m+1)(n+1)) table + edit list     score + one optimal path
Two-row DP      O(mn + m + n)          O(min(m, n) + 1) for rows           score only`,
        comparisonTable: {
          headers: ["Length", "DP cells", "full_dp time (ms)", "full_dp peak", "two_row peak"],
          rows: [
            ["32", "1,024", "0.0776", "9,288 B", "848 B"],
            ["64", "4,096", "0.2991", "34,920 B", "1,648 B"],
            ["128", "16,384", "1.139", "138,192 B", "3,248 B"],
          ],
        },
        labProblems: [
          "Say what O(mn) means in your own words, using the cells in the table.",
          "From results.csv, check what happens to full_dp time when the length doubles.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u9-l1",
          title: "Time and space, side by side",
          subtitle: "What O(mn) means and what each method returns",
          concept: "Cells are the cost",
          tag: "Complexity",
          cards: [
            story(
              "Double the length, quadruple the work",
              [
                "Look at full_dp in results.csv. Length 32 has 1,024 cells and takes 0.0776 ms. Length 64 has 4,096 cells: 0.2991 ms. Length 128 has 16,384: 1.139 ms.",
                "Doubling the length makes 4 times the cells. The time grew about 3.9 and then 3.8 times.",
                "That is the shape of O(mn). Double both sides, and the work is about 4 times larger.",
                "full_dp peak memory grows about 4 times per step: 9,288, 34,920, 138,192 bytes. two_row grows about 2 times: 848, 1,648, 3,248.",
              ],
              {
                sceneKey: "s2py-grow",
                visual: {
                  type: "boxes",
                  items: ["32: 1,024 cells", "64: 4,096 cells", "128: 16,384 cells"],
                  highlight: [2],
                  caption: "Each doubling of the length makes 4 times the cells.",
                },
              }
            ),
            steps(
              "Reading the complexity table",
              [
                "Let `m` and `n` be the two string lengths.",
                "Naive: exponential time in the worst case. Extra space: O(m + n) for the call stack. Returns the score.",
                "full_dp: time O(mn + m + n). Space O((m + 1)(n + 1)) for the table, plus the edit list. Returns score and one optimal path.",
                "two_row: time O(mn + m + n). Space O(min(m, n) + 1) for the rows. Returns the score only.",
                "For non-empty strings, DP time is usually written O(mn). The traceback adds O(m + n).",
              ],
              qc(
                "Which method has exponential time in the worst case?",
                ["naive", "full_dp", "two_row"],
                "naive",
                "naive repeats subproblems. The DP methods fill each of the m x n cells once."
              )
            ),
            steps(
              "Same Big-O, different cost",
              [
                "full_dp and two_row have the same time bound. Two-row saves memory, not Big-O time.",
                "`m * n` is the number of cells. Each cell does a constant amount of work.",
                "Naive's call stack is at most `m + n` deep, because each call removes at least one letter.",
                "Plain recursion is not always slow: identical strings follow matches directly, though depth is limited.",
              ],
              qc(
                "Which statement is correct?",
                [
                  "two_row has the same time bound as full_dp but uses less memory",
                  "two_row is O(n) time",
                  "full_dp is exponential",
                ],
                "two_row has the same time bound as full_dp but uses less memory",
                "Both fill m x n cells. Two-row keeps only two rows of them."
              )
            ),
          ],
          keyIdea: {
            summary: "DP is O(mn) in time. Full DP uses an O(mn) table. Two-row uses O(min(m, n)) and returns a score only.",
            invariant: "Naive: exponential time. Full DP and two-row: O(mn + m + n) time.",
            time: "6 min",
            space: "Complexity",
          },
          challenges: [
            pairs(
              "Match each method to its cost.",
              [
                ["naive", "Exponential time, O(m + n) call stack"],
                ["full_dp", "O(mn) time, O((m+1)(n+1)) table"],
                ["two_row", "O(mn) time, O(min(m, n) + 1) rows"],
                ["Traceback", "Adds O(m + n)"],
              ],
              "This is the complexity table from the roadmap."
            ),
            mcq(
              "What does two_row give up?",
              ["The edit list", "The score", "Correctness", "Speed"],
              "The edit list",
              "It returns a score only."
            ),
            predict(
              "full_dp on two strings of length 64 fills how many cells? (dp_cells in results.csv)",
              ["4096", "64", "128", "256"],
              "4096",
              "64 x 64 = 4,096."
            ),
            tf(
              "two_row has a better time complexity than full_dp.",
              false,
              "Both are O(mn + m + n). Two-row saves memory."
            ),
            mcq(
              "Length goes from 64 to 128. The DP cells are multiplied by...",
              ["4", "2", "8", "16"],
              "4",
              "(2n) x (2n) = 4 x n x n."
            ),
          ],
        }),
      ],
    },

    /* ───────────────── UNIT 10: VIVA REHEARSAL ───────────────── */
    {
      id: "s2-dsa2py-u10",
      unitNum: 10,
      co: "Unit 10 · Viva",
      title: "Unit 10 · Viva rehearsal",
      subtitle: "The 60-second explanation, 13 questions and the last drill",
      guidebook: {
        overview:
          "Say your answers out loud. First the 60-second explanation, then the 13 questions from the roadmap with model answers, then the last practice drill. Tap each card, say your own answer first, then check it against the model answer.",
        keyPoints: [
          "Your 60-second explanation has five beats: the problem, the three methods, the unit-cost comparison, the checks, the benchmark.",
          "Back each claim with something you can run or open, such as `--test` or a row of results.csv.",
          "Know what replay does not prove, and what two_row gives up.",
          "Quote numbers from the current results.csv, and say that timings vary by run and machine.",
          "Have one limitation and one follow-up experiment ready.",
        ],
        blueprintLabel: "Commands to have ready",
        blueprintCode: `python3 main.py cat cut 1 1 5      # unit cost 1, weighted cost 2, Replay PASS, two-row 2
python3 main.py --test            # PASS: 12 test cases, 3 invalid costs and 1125 small comparisons
python3 main.py --benchmark       # needs matplotlib, overwrites results.csv and runtime.png`,
        comparisonTable: {
          headers: ["Question group", "Cards", "Key evidence"],
          rows: [
            ["Problem, table, edges, why DP (Q1 to Q4)", "Lesson 2", "dp[i][j], row 0 and column 0, naive 16.489 ms vs full_dp 0.0068 ms"],
            ["More edits, traceback, ties, two rows (Q5 to Q8)", "Lesson 3", "cat to cut: 1 vs 2, match-substitute-insert-delete, 3,248 B vs 138,192 B"],
            ["Swap, tests, O(mn), benchmark, limits (Q9 to Q13)", "Lesson 4", "ab to abcd 2 vs 8, 1125 comparisons, 0.0776, 0.2991, 1.139 ms"],
          ],
        },
        labProblems: [
          "Say the 60-second explanation out loud without looking.",
          "Answer each of the 13 questions out loud before you tap the model answer.",
          "Do the last drill with a blank sheet of paper.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u10-l1",
          title: "Your 60-second explanation",
          subtitle: "Five beats, with proof for each",
          concept: "Say it in one minute",
          tag: "Viva",
          cards: [
            story(
              "Say it in one minute",
              [
                "Examiners often start with: explain your project. You have about a minute.",
                "Say it in five beats: the problem, the three methods, the comparison, the checks, the benchmark.",
                "Read it out loud twice, then try without looking.",
              ],
              {
                sceneKey: "s2py-pitch",
                visual: {
                  type: "arrows",
                  nodes: ["Problem", "Three methods", "Unit-cost compare", "Checks", "Benchmark"],
                  caption: "Five beats, one minute.",
                },
              }
            ),
            steps(
              "The 60-second explanation",
              [
                "My case study finds the minimum cost to transform one string into another using insertions, deletions, and substitutions.",
                "Each operation can have a different cost.",
                "I implemented naive recursion as a reference for small inputs,",
                "a full dynamic programming table that gives the minimum cost and an edit sequence,",
                "and a two-row version that saves memory when only the score is needed.",
                "I compare the weighted result with unit-cost Levenshtein distance.",
                "I check the methods against each other on small cases and replay the edits,",
                "then benchmark their time and memory on selected inputs.",
              ],
              qc(
                "In your explanation, what is naive recursion?",
                ["A reference for small inputs", "The main solution", "The fastest method"],
                "A reference for small inputs",
                "naive() is the oracle for tests and benchmarks, not the normal demo."
              )
            ),
            steps(
              "Add the proof",
              [
                "Problem: run `python3 main.py cat cut 1 1 5`. Unit cost 1, weighted cost 2.",
                "Three methods: `naive()`, `full_dp()` and `two_row()` in `main.py`.",
                "Checks: `python3 main.py --test` prints PASS: 12 test cases, 3 invalid costs and 1125 small comparisons.",
                "Benchmark: at length 128, full_dp peaks at 138,192 bytes and two_row at 3,248 bytes.",
                "Say that timings vary by run and machine.",
              ],
              qc(
                "Which command shows unit cost against weighted cost?",
                ["python3 main.py cat cut 1 1 5", "python3 main.py --test", "python3 main.py --benchmark"],
                "python3 main.py cat cut 1 1 5",
                "It prints Unit costs : 1 and Weighted costs : 2."
              )
            ),
          ],
          keyIdea: {
            summary: "Five beats: problem, three methods, comparison, checks, benchmark. Back each with a command or a number.",
            invariant: "naive is the reference, full_dp gives cost and edits, two_row gives the score with less memory.",
            time: "5 min",
            space: "60 seconds",
          },
          challenges: [
            order(
              "Put the five beats of your explanation in order.",
              [
                "The problem: cheapest edits with different prices",
                "Three methods: naive, full_dp, two_row",
                "Compare with unit-cost Levenshtein",
                "Check with tests and replay",
                "Benchmark time and memory",
              ],
              "Problem, methods, comparison, checks, benchmark."
            ),
            mcq(
              "Which command prints PASS: 12 test cases, 3 invalid costs and 1125 small comparisons?",
              ["python3 main.py --test", "python3 main.py cat cut 1 1 5", "python3 main.py --benchmark", "python3 main.py"],
              "python3 main.py --test",
              "--test runs test() and prints that PASS line."
            ),
            fill(
              "Finish the sentence: the two-row version saves ___ when only the score is needed.",
              "two_row saves ",
              " when only the score is needed",
              ["memory", "correctness", "the edit list", "time complexity"],
              "memory",
              "It keeps two rows instead of the whole table."
            ),
            tf(
              "In your explanation, naive recursion is the main solution.",
              false,
              "It is a reference for small inputs. full_dp is the main solution."
            ),
            mcq(
              "Which statement belongs in the explanation?",
              [
                "I compare the weighted result with unit-cost Levenshtein distance",
                "I use a neural network",
                "My program works on every input",
                "Two-row returns the edit list",
              ],
              "I compare the weighted result with unit-cost Levenshtein distance",
              "main() solves with unit costs and then with your costs."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u10-l2",
          title: "Questions 1 to 4",
          subtitle: "Problem, dp[i][j], the edges, why DP",
          concept: "Answer out loud",
          tag: "Viva",
          cards: [
            steps(
              "Q1 · What is the problem, and what are its inputs and outputs?",
              [
                "Problem: find the cheapest list of edits that turns a source string into a target string.",
                "Edits are insert, delete and substitute. Each has its own cost. A match is free.",
                "Inputs: the source, the target, and three non-negative whole-number costs.",
                "Outputs: the minimum total cost, and from `full_dp` one list of edits that achieves it.",
              ],
              qc(
                "What does full_dp return?",
                ["The cost and one edit list", "Only the cost", "Only the edit list"],
                "The cost and one edit list",
                "return dp[m][n], edits."
              ),
              { badge: "Viva Q1", char: "byte" }
            ),
            steps(
              "Q2 · What does dp[i][j] represent?",
              [
                "The minimum cost to turn the first `i` characters of the source into the first `j` characters of the target.",
                "Example: `dp[2][2]` for cat to cut is the cost of turning `ca` into `cu`.",
                "The final answer is `dp[m][n]`.",
              ],
              qc(
                "dp[3][3] for cat to cut means...",
                ["The cost of turning cat into cut", "The cost of one edit", "The number of matches"],
                "The cost of turning cat into cut",
                "i = 3 uses all of cat and j = 3 uses all of cut."
              ),
              { badge: "Viva Q2", char: "byte" }
            ),
            steps(
              "Q3 · How are the first row and column initialised, and why?",
              [
                "Row 0: `dp[0][j] = j * ins`. An empty source becomes `j` target letters only by inserting.",
                "Column 0: `dp[i][0] = i * delete`. `i` source letters become empty only by deleting.",
                "These are the base cases. Every other cell builds on them.",
              ],
              qc(
                "Why is dp[0][j] = j * ins?",
                ["From an empty source, only inserts can build j letters", "Because ins is the cheapest", "Because j is a position"],
                "From an empty source, only inserts can build j letters",
                "There is nothing to delete or substitute when the source is empty."
              ),
              { badge: "Viva Q3", char: "byte" }
            ),
            steps(
              "Q4 · Why is dynamic programming useful here?",
              [
                "Naive recursion solves the same `(i, j)` again and again.",
                "A cheapest answer is built from cheapest smaller answers: optimal substructure.",
                "DP stores each answer once: about `m * n` cells instead of exponential calls.",
                "Evidence: at length 8, naive takes 16.489 ms and full_dp 0.0068 ms.",
              ],
              qc(
                "Which two ideas make DP work here?",
                [
                  "Overlapping subproblems and optimal substructure",
                  "Sorting and hashing",
                  "Pointers and recursion depth",
                ],
                "Overlapping subproblems and optimal substructure",
                "Repeated subproblems make storing worthwhile. Optimal substructure makes the table correct."
              ),
              { badge: "Viva Q4", char: "byte" }
            ),
          ],
          keyIdea: {
            summary: "Q1 to Q4: the problem, what dp[i][j] means, the base cases, and why DP beats naive.",
            invariant: "dp[0][j] = j * ins, dp[i][0] = i * delete, answer dp[m][n].",
            time: "8 min",
            space: "Viva answers",
          },
          challenges: [
            mcq(
              "The examiner asks: what does dp[i][j] represent?",
              [
                "The minimum cost to turn the first i source characters into the first j target characters",
                "The number of edits in the final answer",
                "The memory used so far",
                "The position of the last substitute",
              ],
              "The minimum cost to turn the first i source characters into the first j target characters",
              "That is the exact definition from the roadmap."
            ),
            predict(
              "With insert 2, what is dp[0][3] for an empty source and target abc?",
              ["6", "3", "2", "0"],
              "6",
              "j * ins = 3 * 2 = 6."
            ),
            mcq(
              "Which evidence best supports why DP is useful?",
              [
                "At length 8, naive takes 16.489 ms and full_dp 0.0068 ms",
                "Both have the same time",
                "full_dp uses no memory",
                "naive returns edits",
              ],
              "At length 8, naive takes 16.489 ms and full_dp 0.0068 ms",
              "It is a real row of results.csv."
            ),
            tf(
              "full_dp returns only the minimum cost.",
              false,
              "It returns the cost and one optimal edit list."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u10-l3",
          title: "Questions 5 to 8",
          subtitle: "More edits, traceback, ties, two rows",
          concept: "Answer out loud",
          tag: "Viva",
          cards: [
            steps(
              "Q5 · Why can a path with more edits cost less?",
              [
                "Cost is the sum of prices, not a count of edits.",
                "cat to cut with (1,1,5): one substitute costs 5.",
                "Delete `a` (1) plus insert `u` (1) is two edits but costs 2.",
                "So I minimise total weighted cost, not the number of edits.",
              ],
              qc(
                "cat to cut with (1,1,5): which is cheaper?",
                ["Delete a and insert u, cost 2", "Substitute, cost 5", "They tie"],
                "Delete a and insert u, cost 2",
                "Two cheap edits beat one dear one."
              ),
              { badge: "Viva Q5", char: "byte" }
            ),
            steps(
              "Q6 · How does traceback reconstruct an edit sequence?",
              [
                "Start at `dp[m][n]`. Repeat until `i` and `j` are both 0.",
                "If the letters are equal, write a match and go diagonally.",
                "Else check substitute, then insert. Otherwise it is a delete.",
                "Edits are found last to first, so `edits.reverse()` puts them in order.",
              ],
              qc(
                "Why is edits.reverse() needed?",
                ["The traceback finds the last edit first", "The strings are reversed", "The costs are reversed"],
                "The traceback finds the last edit first",
                "It starts at the end of the strings."
              ),
              { badge: "Viva Q6", char: "byte" }
            ),
            steps(
              "Q7 · What happens if two edit paths have the same cost?",
              [
                "That is a tie. The minimum cost is the same, but more than one edit list exists.",
                "My traceback picks by order: match, substitute, insert, then delete.",
                "With (1,1,2), cat to cut gives match, substitute, match. Delete then insert also costs 2.",
                "Another program may print a different, equally cheap list. That is not a bug.",
              ],
              qc(
                "With (1,1,2), which list does full_dp return for cat to cut?",
                ["match c, substitute a to u, match t", "match c, delete a, insert u, match t", "Both lists"],
                "match c, substitute a to u, match t",
                "Substitute is checked before insert."
              ),
              { badge: "Viva Q7", char: "byte" }
            ),
            steps(
              "Q8 · Why can two-row DP use less memory? What does it give up?",
              [
                "Each row depends only on the row above, so only `prev` and `cur` are kept.",
                "Memory is O(min(m, n) + 1) instead of (m + 1)(n + 1) cells.",
                "It gives up the table, so it cannot trace back. It returns the score only.",
                "At length 128: 3,248 bytes against 138,192 bytes (tracemalloc).",
              ],
              qc(
                "What does two_row give up?",
                ["The edit list", "The score", "Correctness"],
                "The edit list",
                "The older rows are overwritten, so the traceback cannot run."
              ),
              { badge: "Viva Q8", char: "byte" }
            ),
          ],
          keyIdea: {
            summary: "Q5 to Q8: weighted cost, traceback, ties and the two-row trade-off.",
            invariant: "Order: match, substitute, insert, delete. Two-row keeps prev and cur and returns a score only.",
            time: "8 min",
            space: "Viva answers",
          },
          challenges: [
            mcq(
              "The examiner asks: why can two edits cost less than one?",
              [
                "Cost is a sum of prices, not a count of edits",
                "Python rounds costs",
                "The table counts edits",
                "Insert is always free",
              ],
              "Cost is a sum of prices, not a count of edits",
              "Delete 1 plus insert 1 is 2, which is less than a substitute at 5."
            ),
            order(
              "Put the traceback steps in order.",
              [
                "Start at dp[m][n]",
                "Match if the letters are equal",
                "Else substitute, then insert, else delete",
                "Stop at (0, 0)",
                "Reverse the list",
              ],
              "Walk back, choose by the fixed order, stop at the corner, then reverse."
            ),
            tf(
              "When two paths tie, the code returns all cheapest edit lists.",
              false,
              "It returns one list, chosen by its check order."
            ),
            predict(
              "At length 128, roughly how many times less memory does two_row use than full_dp?",
              ["42", "4", "420", "2"],
              "42",
              "138,192 / 3,248 is about 42.5."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u10-l4",
          title: "Questions 9 to 13",
          subtitle: "Swap, checks, O(mn), the benchmark, limits",
          concept: "Answer out loud",
          tag: "Viva",
          cards: [
            steps(
              "Q9 · Why must insertion and deletion costs swap when the direction reverses?",
              [
                "A to B and B to A are the same job read in opposite directions.",
                "An insert in one direction is a delete in the other.",
                "`two_row` swaps the strings to keep rows short. So it also runs `ins, delete = delete, ins`.",
                "ab to abcd with (1,4,10) costs 2. Swapping the strings only gives 8.",
              ],
              qc(
                "Swap the strings but not the costs. ab to abcd with (1,4,10) gives...",
                ["8", "2", "4"],
                "8",
                "Two deletes at 4 each."
              ),
              { badge: "Viva Q9", char: "byte" }
            ),
            steps(
              "Q10 · How do tests and replay check the answer? What does replay not prove?",
              [
                "`test()` checks 12 known cases, 3 invalid costs and 1125 small comparisons.",
                "On each, `full_dp`, `naive` and `two_row` must agree, and `replay` must return `b` at that cost.",
                "Replay checks that the edits form a valid path and cost the claimed price.",
                "It does not prove the price is the minimum. Agreement with `naive` on small cases does.",
              ],
              qc(
                "What does replay not prove?",
                ["That the cost is the minimum", "That the path is valid", "That the path costs what is claimed"],
                "That the cost is the minimum",
                "A valid path can still be too expensive. The substitute path replays to 5."
              ),
              { badge: "Viva Q10", char: "byte" }
            ),
            steps(
              "Q11 · What do O(mn) time and space mean?",
              [
                "`m` and `n` are the string lengths. O(mn) grows with the number of table cells.",
                "Double both lengths and the work is about 4 times larger.",
                "In results.csv, full_dp time went 0.0776, 0.2991, 1.139 ms for lengths 32, 64, 128.",
                "Full DP space is O(mn) too. Two-row space is O(min(m, n)).",
              ],
              qc(
                "Both lengths double. The work becomes about...",
                ["4 times larger", "2 times larger", "8 times larger"],
                "4 times larger",
                "(2m) x (2n) = 4mn."
              ),
              { badge: "Viva Q11", char: "byte" }
            ),
            steps(
              "Q12 · What does your benchmark measure, and what are its limitations?",
              [
                "Time: 5 samples per method and length, median in milliseconds.",
                "Memory: peak traced Python allocations from `tracemalloc`, not total process memory.",
                "Inputs are `a * n` against `b * n` with unit costs, on one machine. naive runs only to length 8.",
                "Timings vary by run. Check the current results.csv before quoting numbers.",
              ],
              qc(
                "What does tracemalloc measure?",
                ["Peak traced Python allocations", "Total process memory", "CPU time"],
                "Peak traced Python allocations",
                "It is not the memory of the whole process."
              ),
              { badge: "Viva Q12", char: "byte" }
            ),
            steps(
              "Q13 · What is one limitation? What experiment would you do next?",
              [
                "Limitation: there is no swap move. `hte` to `the` costs 2 edits, not 1.",
                "Another: the benchmark uses only `a * n` against `b * n` with unit costs.",
                "Next experiment: take real mistyped labels with known corrections. Choose weights on one half and test on the other, against unit costs.",
                "Or code Hirschberg's method to get the edits in linear memory. Use your own report's follow-up if it differs.",
              ],
              qc(
                "hte to the with unit costs costs how many edits in this program?",
                ["2", "1", "3"],
                "2",
                "Two substitutes. A single swap needs Damerau-Levenshtein distance."
              ),
              { badge: "Viva Q13", char: "byte" }
            ),
          ],
          keyIdea: {
            summary: "Q9 to Q13: the cost swap, checks, O(mn), the benchmark and one limitation.",
            invariant: "A valid replay is not a proof of the minimum. Quote numbers from the current results.csv.",
            time: "9 min",
            space: "Viva answers",
          },
          challenges: [
            mcq(
              "The examiner asks: what does replay not prove?",
              [
                "That the reported cost is the minimum",
                "That the path is valid",
                "That the strings are equal",
                "That costs are whole numbers",
              ],
              "That the reported cost is the minimum",
              "Replay prices a path. It does not look for a cheaper one."
            ),
            predict(
              "ab to abcd with (1,4,10). Swapping only the strings gives what?",
              ["8", "2", "4", "10"],
              "8",
              "abcd to ab with delete 4 costs 2 x 4."
            ),
            mcq(
              "Which limitation is real for this project?",
              [
                "There is no swap move, so hte to the costs 2 edits",
                "It cannot handle empty strings",
                "It only works on lowercase letters",
                "It needs decimal costs",
              ],
              "There is no swap move, so hte to the costs 2 edits",
              "Empty strings are tested. Letters are compared as Unicode code points."
            ),
            predict(
              "full_dp time went 0.0776, 0.2991, 1.139 ms for lengths 32, 64, 128. About how much slower per doubling?",
              ["4 times", "2 times", "16 times", "No change"],
              "4 times",
              "About 3.9 and 3.8 times, matching 4 times the cells."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u10-l5",
          title: "The last practice drill",
          subtitle: "Five tasks on a blank sheet",
          concept: "Draw it, trace it, say it",
          tag: "Viva",
          cards: [
            story(
              "The last drill",
              [
                "Take a blank sheet. You will do five things, in order, without looking.",
                "Use the same example each time: cat to cut.",
                "If you get stuck, tap back to the lesson, then try again.",
              ],
              {
                sceneKey: "s2py-drill",
                visual: {
                  type: "arrows",
                  nodes: ["Explain cat to cut", "Draw a table", "Trace full_dp", "Explain two_row", "Discuss one result"],
                  caption: "Five drills.",
                },
              }
            ),
            steps(
              "Drills 1 and 2",
              [
                "Drill 1: explain cat to cut for both unit and weighted costs. Unit (1,1,1): substitute, cost 1. Weighted (1,1,5): delete a, insert u, cost 2.",
                "Say why two edits can cost less than one: cost is a sum of prices.",
                "Drill 2: draw and fill a small table. Try a to b with (1,1,5). Row 0: 0, 1. Column 0: 0, 1. The last cell is 2.",
                "Then try cat to cut. The last row should be 3, 2, 3, 2.",
              ],
              qc(
                "What is the last row of the cat to cut table with (1,1,5)?",
                ["3, 2, 3, 2", "3, 2, 2, 1", "0, 1, 2, 3"],
                "3, 2, 3, 2",
                "The bottom-right 2 is the answer. (3, 2, 2, 1) is the unit-cost row."
              ),
              { badge: "Drill", char: "nova" }
            ),
            steps(
              "Drills 3 and 4",
              [
                "Drill 3: trace the sections of `full_dp()`. Make the table, fill row 0 and column 0, fill the cells, trace back, reverse, return.",
                "Say the check order: match, substitute, insert, delete.",
                "Drill 4: explain `two_row()`. Two rows, `prev` and `cur`, score only.",
                "Explain the swap: reversing the direction turns inserts into deletes, so `ins, delete = delete, ins`.",
              ],
              qc(
                "Which line does the cost swap in two_row()?",
                ["ins, delete = delete, ins", "a, b = b, a", "prev = cur"],
                "ins, delete = delete, ins",
                "a, b = b, a swaps the strings. The next line swaps the prices."
              ),
              { badge: "Drill", char: "nova" }
            ),
            steps(
              "Drill 5",
              [
                "Pick one result from the current benchmark. For example: at length 128, full_dp peaks at 138,192 bytes and two_row at 3,248 bytes.",
                "Say how it was measured: 5 samples and the median for time. A separate tracemalloc run for memory.",
                "Say its limits: strings are `a * n` against `b * n`, unit costs, one machine. Timings vary.",
                "Say one limitation of the project and one follow-up experiment.",
              ],
              qc(
                "Which sentence is a fair statement about the benchmark?",
                [
                  "At length 128 two_row used about 42 times less traced memory, on this machine",
                  "two_row is always 42 times better",
                  "The benchmark proves the best algorithm",
                ],
                "At length 128 two_row used about 42 times less traced memory, on this machine",
                "State the number, say what was measured, and keep the claim small."
              ),
              { badge: "Drill", char: "nova" }
            ),
          ],
          keyIdea: {
            summary: "Explain cat to cut, draw a table, trace full_dp, explain two_row, discuss one result with limits.",
            invariant: "Use one example throughout: cat to cut.",
            time: "10 min",
            space: "Last drill",
          },
          challenges: [
            predict(
              "Costs (1,1,5). Fill the blank: what is dp[3][3] for cat to cut?",
              ["2", "1", "3", "5"],
              "2",
              "The t matches the t, so dp[3][3] copies dp[2][2], which is 2.",
              { stateBox: "         \"\"  c  u  t\n\"\"        0  1  2  3\nc         1  0  1  2\na         2  1  2  3\nt         3  2  3  ?" }
            ),
            order(
              "Put the sections of full_dp() in order.",
              [
                "check_costs",
                "Fill the first column and first row",
                "Fill the other cells",
                "Trace back",
                "edits.reverse() and return",
              ],
              "This is the order inside full_dp()."
            ),
            mcq(
              "What is the weighted edit list for cat to cut with (1,1,5)?",
              [
                "match c, delete a, insert u, match t",
                "match c, substitute a to u, match t",
                "delete cat, insert cut",
                "match c, insert u, delete a, match t",
              ],
              "match c, delete a, insert u, match t",
              "That is the real output of python3 main.py cat cut 1 1 5."
            ),
            fill(
              "Finish the line that swaps the prices in two_row().",
              "ins, delete = ",
              "",
              ["delete, ins", "ins, delete", "sub, ins", "0, 0"],
              "delete, ins",
              "The insert price becomes the delete price and the other way round."
            ),
            tf(
              "A benchmark number is safe to quote without saying how it was measured.",
              false,
              "Say the method, the input and the machine, and say that timings vary."
            ),
          ],
        }),
        {
          id: "s2-dsa2py-u10-boss",
          title: "Boss check: the full viva",
          subtitle: "One last check across the whole project",
          kind: "boss",
          xp: 50,
          vizId: null,
          fromScratch: null,
          keyIdea: {
            summary: "You can explain the problem, the table, traceback, two rows, the checks and the benchmark.",
            invariant: "dp[i][j], base cases, the cost swap, replay is not a proof of the minimum.",
            time: "8 min",
            space: "Whole project",
          },
          challenges: [
            mcq(
              "The examiner asks: why can a path with more edits cost less?",
              [
                "Cost is the sum of prices: delete 1 plus insert 1 is 2, below a substitute at 5",
                "Python rounds costs",
                "Insert is always free",
                "The table counts edits",
              ],
              "Cost is the sum of prices: delete 1 plus insert 1 is 2, below a substitute at 5",
              "The program minimises total weighted cost, not the number of edits."
            ),
            predict(
              "The first row of the table for cat to cut with insert cost 1 is...",
              ["0, 1, 2, 3", "0, 0, 0, 0", "3, 2, 1, 0", "0, 5, 10, 15"],
              "0, 1, 2, 3",
              "dp[0][j] = j * ins."
            ),
            order(
              "Put the checks of the traceback in order.",
              ["Letters equal: match", "Equals diagonal plus sub: substitute", "Equals left plus ins: insert", "Otherwise: delete"],
              "Match, substitute, insert, delete."
            ),
            mcq(
              "Why does two_row swap ins and delete when b is longer than a?",
              [
                "Reading the job backwards turns inserts into deletes",
                "To save memory",
                "To avoid a recursion error",
                "Because b is a prefix of a",
              ],
              "Reading the job backwards turns inserts into deletes",
              "Swapping the strings alone would give 8 instead of 2 for ab to abcd with (1,4,10)."
            ),
            tf(
              "check_costs() rejects True and False.",
              true,
              "type(True) is bool, not int."
            ),
            mcq(
              "Which statement about replay is correct?",
              [
                "It checks the path is valid and priced as claimed, not that the price is minimal",
                "It proves the minimum",
                "It runs naive recursion",
                "It compares two_row with full_dp",
              ],
              "It checks the path is valid and priced as claimed, not that the price is minimal",
              "Minimality comes from comparing independent methods."
            ),
            pairs(
              "Match each command or file to what it shows.",
              [
                ["python3 main.py cat cut 1 1 5", "Unit cost 1 against weighted cost 2"],
                ["python3 main.py --test", "PASS: 12 test cases, 3 invalid costs and 1125 small comparisons"],
                ["results.csv", "Medians, peak bytes and PASS per length"],
                ["python3 main.py --benchmark", "Overwrites results.csv and runtime.png"],
              ],
              "Each claim has something you can run or open."
            ),
          ],
        },
      ],
    },

    /* ───────────────── UNIT 11: WIDER SYLLABUS SPRINT ───────────────── */
    {
      id: "s2-dsa2py-u11",
      unitNum: 11,
      co: "Unit 11 · Wider syllabus",
      title: "Unit 11 · Wider DSA II syllabus sprint",
      subtitle: "Short recaps for modules I to V, with where to learn more",
      guidebook: {
        overview:
          "The DP course covers your case study. It is not a complete course for your full syllabus. These short recaps cover modules I to V, point to the matching lessons in the app (C++ DSA (1 & 2), Part 2, Units 6 to 10), and give the roadmap's video chapters. A short overview cannot establish mastery of every item. Check any gaps with your syllabus links.",
        keyPoints: [
          "Module I, array optimization: C++ DSA Part 2, Unit 6. Video chapters: arrays and strings 20:34, patterns 3:08:01.",
          "Module II, linked lists: Unit 7. Video chapter: linked lists 31:20.",
          "Module III, trees and heaps: Unit 8. Chapters: trees 59:41, BST 1:08:06, balanced trees 1:15:09, heaps 1:28:27.",
          "Module IV, hashing and graph representation: Unit 9. Chapters: hash tables 48:58, graphs 2:10:39.",
          "Module V, graph algorithms: Unit 10. Chapters: graphs 2:10:39, weighted graphs 2:22:25.",
          "The overview's chapter list does not confirm coverage of Floyd's cycle detection, Bellman-Ford, Prim and Kruskal. The app's Units 7 and 10 cover them.",
        ],
        blueprintLabel: "Roadmap video: Nishanth, DSA full course in C++ (3 h 16 min)",
        blueprintCode: `Arrays and strings   20:34     https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=1234s
Linked lists         31:20     https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=1880s
Hash tables          48:58     https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=2938s
Trees                59:41     https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=3581s
Binary search trees  1:08:06   https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=4086s
Balanced trees       1:15:09   https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=4509s
Heaps                1:28:27   https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=5307s
Graphs               2:10:39   https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=7839s
Weighted graphs      2:22:25   https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=8545s
Patterns             3:08:01   https://www.youtube.com/watch?v=4Pb81ZC4k8I&t=11281s`,
        comparisonTable: {
          headers: ["Module", "App lessons", "Video chapter"],
          rows: [
            ["I. Array optimization", "Part 2, Unit 6", "20:34 and 3:08:01"],
            ["II. Linked lists", "Part 2, Unit 7", "31:20"],
            ["III. Trees and heaps", "Part 2, Unit 8", "59:41, 1:08:06, 1:15:09, 1:28:27"],
            ["IV. Hashing and graph representation", "Part 2, Unit 9", "48:58 and 2:10:39"],
            ["V. Graph algorithms", "Part 2, Unit 10", "2:10:39 and 2:22:25"],
          ],
        },
        references: [
          ref("Nishanth: Data Structures and Algorithms Full Course in C++ (3 h 16 min)", NISHANTH),
          ref("VisuAlgo: linked lists", "https://visualgo.net/en/list"),
          ref("VisuAlgo: binary search trees", "https://visualgo.net/en/bst"),
          ref("VisuAlgo: heaps", "https://visualgo.net/en/heap"),
          ref("VisuAlgo: graph representation", "https://visualgo.net/en/graphds"),
          ref("Data Structures, Full Course Using C and C++, MyCodeSchool / freeCodeCamp", YT + "B31LgI4Y4DQ"),
          ref("Data Structures and Algorithms Full Course, Bro Code (uses Java)", YT + "CBYHwZcbD-s"),
        ],
        labProblems: [
          "For each module, say two things you could be asked, and find where the app teaches them.",
          "Check the topics the overview does not confirm, such as Floyd's cycle detection, Bellman-Ford, Prim and Kruskal.",
        ],
      },
      lessons: [
        lesson({
          id: "s2-dsa2py-u11-l1",
          title: "Modules I and II: arrays and linked lists",
          subtitle: "Pointers, windows, sums, reversing and cycles",
          concept: "A map of the syllabus",
          tag: "Wider syllabus",
          cards: [
            story(
              "Your map for the rest of the syllabus",
              [
                "Your case study is one project. Your viva may also cover the wider syllabus, modules I to V.",
                "This unit gives a short recap of each module and tells you where to learn more.",
                "Each recap points to the matching lesson in this app and to a chapter of the roadmap's C++ overview video.",
              ],
              {
                sceneKey: "s2py-syllabus",
                visual: {
                  type: "arrows",
                  nodes: ["I Arrays", "II Linked lists", "III Trees + heaps", "IV Hashing + graph forms", "V Graph algorithms"],
                  caption: "Five modules. Units 6 to 10 of Part 2 in the app.",
                },
              }
            ),
            steps(
              "Module I · Array optimization",
              [
                "Two pointers: scan from both ends, or one fast and one slow, instead of nested loops.",
                "Sliding window: keep a moving range. Fixed size, or grow and shrink as needed.",
                "Prefix sums answer range-sum queries fast. Suffix sums work from the end. Difference arrays make range updates cheap.",
                "Kadane's algorithm finds the best subarray sum in one pass, O(n).",
                "In the app: C++ DSA (1 & 2), Part 2, Unit 6. Video: arrays and strings 20:34, patterns 3:08:01.",
              ],
              qc(
                "Kadane's algorithm finds...",
                ["The maximum subarray sum in one pass", "The shortest path", "A sorted array"],
                "The maximum subarray sum in one pass",
                "It keeps the best sum ending here and the best sum so far."
              ),
              { badge: "Module I" }
            ),
            steps(
              "Module II · Linked lists",
              [
                "Merge two sorted lists by walking both and linking the smaller node each time.",
                "Reverse a list by flipping each `next` pointer. Reverse in groups of k does it block by block.",
                "Floyd's cycle detection: a slow pointer moves 1 step, a fast pointer 2. If they meet, there is a loop.",
                "Fast and slow pointers also find the middle. Loop removal cuts the last link of the loop.",
                "In the app: Part 2, Unit 7. Video: linked lists 31:20.",
              ],
              qc(
                "In Floyd's cycle detection, how do the two pointers move?",
                ["Slow by 1, fast by 2", "Both by 1", "Slow by 2, fast by 1"],
                "Slow by 1, fast by 2",
                "If the list has a loop, the fast pointer eventually catches the slow one."
              ),
              { badge: "Module II" }
            ),
          ],
          keyIdea: {
            summary: "Module I: pointers, windows, prefix sums, Kadane. Module II: merge, reverse, Floyd, fast and slow.",
            invariant: "Part 2, Units 6 and 7 in the app teach these.",
            time: "8 min",
            space: "Modules I and II",
          },
          challenges: [
            pairs(
              "Match each technique to its use.",
              [
                ["Prefix sums", "Fast range-sum queries"],
                ["Sliding window", "Best range of a given or varying size"],
                ["Kadane's algorithm", "Maximum subarray sum in O(n)"],
                ["Difference array", "Cheap range updates"],
              ],
              "These are the Module I items from the roadmap."
            ),
            mcq(
              "How does Floyd's cycle detection tell that a linked list has a loop?",
              [
                "The fast pointer meets the slow pointer",
                "The list is longer than expected",
                "A node holds the value 0",
                "The head changes",
              ],
              "The fast pointer meets the slow pointer",
              "Without a loop, the fast pointer reaches the end instead."
            ),
            tf(
              "Reversing a linked list flips each node's next pointer.",
              true,
              "You keep prev, cur and next, and point each node back at the previous one."
            ),
            mcq(
              "Which problem do fast and slow pointers also solve?",
              ["Finding the middle node", "Sorting the list", "Hashing keys", "Finding the shortest path"],
              "Finding the middle node",
              "When the fast pointer reaches the end, the slow pointer is at the middle."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u11-l2",
          title: "Module III: trees and heaps",
          subtitle: "Traversals, BST, AVL, red-black, heaps",
          concept: "Ordered and balanced structures",
          tag: "Wider syllabus",
          cards: [
            steps(
              "Module III · Trees and heaps",
              [
                "Traversals: pre-order, in-order and post-order. In-order on a BST gives sorted order.",
                "BST operations: search, insert and delete. Delete has three cases: no child, one child, two children.",
                "AVL trees keep balance with rotations. Red-black trees keep balance with colour rules.",
                "Heaps are complete trees stored in an array. Heapify fixes order. Heap sort is O(n log n). Priority queues use heaps.",
                "In the app: Part 2, Unit 8. Video: trees 59:41, BST 1:08:06, balanced trees 1:15:09, heaps 1:28:27.",
              ],
              qc(
                "In-order traversal of a binary search tree visits the keys...",
                ["In sorted order", "In random order", "Largest first only"],
                "In sorted order",
                "Left subtree, node, right subtree: smaller keys come first."
              ),
              { badge: "Module III" }
            ),
            steps(
              "Balance and heaps in one line each",
              [
                "A skewed BST degrades to O(n). Balanced trees keep height near log n.",
                "An AVL rotation restores balance when a node's two subtrees differ in height by more than 1.",
                "A min-heap keeps the smallest key at the root. A max-heap keeps the largest.",
                "Insert and remove in a heap cost O(log n).",
              ],
              qc(
                "A min-heap keeps which key at the root?",
                ["The smallest", "The largest", "The newest"],
                "The smallest",
                "A max-heap keeps the largest at the root."
              ),
              { badge: "Module III" }
            ),
          ],
          keyIdea: {
            summary: "Trees: traversals and BST. Balance: AVL rotations. Heaps: root holds the min or max, O(log n) updates.",
            invariant: "Part 2, Unit 8 in the app teaches these.",
            time: "7 min",
            space: "Module III",
          },
          challenges: [
            mcq(
              "How many cases does BST delete have?",
              ["Three: no child, one child, two children", "One", "Two", "Four"],
              "Three: no child, one child, two children",
              "The two-children case usually uses the in-order successor."
            ),
            pairs(
              "Match each structure to its idea.",
              [
                ["AVL tree", "Rotations keep heights balanced"],
                ["Red-black tree", "Colour rules keep it roughly balanced"],
                ["Min-heap", "Smallest key at the root"],
                ["Heap sort", "O(n log n) using a heap"],
              ],
              "These are the Module III items."
            ),
            tf(
              "An unbalanced BST can degrade to O(n) search.",
              true,
              "A skewed tree is like a linked list."
            ),
            mcq(
              "A priority queue is usually built on which structure?",
              ["A heap", "A hash table", "A stack", "A trie"],
              "A heap",
              "A heap gives the highest or lowest priority in O(1) and updates in O(log n)."
            ),
          ],
        }),
        lesson({
          id: "s2-dsa2py-u11-l3",
          title: "Modules IV and V: hashing and graphs",
          subtitle: "Collisions, representations and graph algorithms",
          concept: "Lookup and paths",
          tag: "Wider syllabus",
          cards: [
            steps(
              "Module IV · Hashing and graph representation",
              [
                "A hash function maps a key to a slot. Two keys can land in the same slot: a collision.",
                "Chaining keeps a list per slot. Linear and quadratic probing look for the next free slot.",
                "Graphs can be directed or undirected, and weighted or not.",
                "An adjacency matrix uses a V by V grid. An adjacency list stores each vertex's neighbours.",
                "In the app: Part 2, Unit 9. Video: hash tables 48:58, graphs 2:10:39.",
              ],
              qc(
                "Which representation is better for a sparse graph?",
                ["Adjacency list", "Adjacency matrix", "Neither"],
                "Adjacency list",
                "A list uses O(V + E) space. A matrix uses O(V x V) even when most cells are empty."
              ),
              { badge: "Module IV" }
            ),
            steps(
              "Module V · Graph algorithms",
              [
                "BFS uses a queue and finds shortest paths in unweighted graphs. DFS goes deep first. Both find connected components.",
                "Dijkstra finds shortest paths with non-negative weights.",
                "Bellman-Ford allows negative edges and can detect negative cycles.",
                "Prim and Kruskal build a minimum spanning tree. Kruskal sorts edges and uses union-find. Prim grows from one vertex.",
                "In the app: Part 2, Unit 10. Video: graphs 2:10:39, weighted graphs 2:22:25.",
              ],
              qc(
                "Which algorithm can handle negative edge weights and detect negative cycles?",
                ["Bellman-Ford", "Dijkstra", "BFS"],
                "Bellman-Ford",
                "Dijkstra needs non-negative weights."
              ),
              { badge: "Module V" }
            ),
            steps(
              "Check separately",
              [
                "The roadmap warns that the overview's chapter list does not confirm detailed coverage of every required algorithm.",
                "Check Floyd's cycle detection, Bellman-Ford, Prim and Kruskal with your syllabus links or other lessons.",
                "The app's Part 2 lessons cover them: Unit 7 for Floyd, Unit 10 for Bellman-Ford, Prim and Kruskal.",
                "VisuAlgo has visual tools for linked lists, BSTs, heaps and graph representation.",
              ],
              qc(
                "Where does the app teach Kruskal and Prim?",
                ["Part 2, Unit 10", "Part 2, Unit 6", "Part 1, Unit 2"],
                "Part 2, Unit 10",
                "Unit 10 covers BFS, DFS, Dijkstra, Bellman-Ford, Kruskal and Prim."
              ),
              { badge: "Check" }
            ),
          ],
          keyIdea: {
            summary: "Module IV: hash collisions and graph forms. Module V: BFS, DFS, Dijkstra, Bellman-Ford, Prim, Kruskal.",
            invariant: "Part 2, Units 9 and 10 in the app teach these.",
            time: "9 min",
            space: "Modules IV and V",
          },
          challenges: [
            pairs(
              "Match each algorithm to its job.",
              [
                ["BFS", "Shortest path in an unweighted graph"],
                ["Dijkstra", "Shortest path, non-negative weights"],
                ["Bellman-Ford", "Shortest path, negative edges allowed"],
                ["Kruskal", "Minimum spanning tree by sorted edges"],
              ],
              "These are the Module V items."
            ),
            mcq(
              "How do chaining and linear probing differ?",
              [
                "Chaining keeps a list per slot. Probing looks for the next free slot",
                "Chaining is for graphs only",
                "Probing needs a sorted array",
                "They are the same",
              ],
              "Chaining keeps a list per slot. Probing looks for the next free slot",
              "Both handle collisions."
            ),
            tf(
              "Dijkstra's algorithm works correctly with negative edge weights.",
              false,
              "Use Bellman-Ford when negative edges are possible."
            ),
            mcq(
              "An adjacency matrix for V vertices uses how much space?",
              ["O(V x V)", "O(V + E)", "O(log V)", "O(1)"],
              "O(V x V)",
              "It stores a cell for every pair of vertices."
            ),
          ],
        }),
      ],
    },
  ],
};

/* ───────────────── QUIZ, FLASHCARDS, BLITZ ───────────────── */

export const S2_DSA2_QUIZ = [
  { q: "What does weighted edit distance add to Levenshtein distance?", o: ["A separate price for insert, delete and substitute", "A fourth move that swaps two letters", "A faster sort", "Support for decimals only"], c: "A" },
  { q: "With costs (insert 1, delete 1, substitute 5), what does cat to cut cost?", o: ["1", "5", "2", "6"], c: "C" },
  { q: "Why can two edits cost less than one?", o: ["Edits are free", "Python rounds costs", "The table counts edits", "Cost is the sum of prices, not a count of edits"], c: "D" },
  { q: "What does check_costs() reject?", o: ["Costs that are not plain non-negative whole numbers, including 1.5, \"x\" and True", "Only negative costs", "Only zero", "Costs above 100"], c: "A" },
  { q: "In naive(), how many recursive calls does solve(i, j) make when the last letters differ?", o: ["One", "Three", "Two", "None"], c: "B" },
  { q: "What is the base case solve(0, j) in naive()?", o: ["0", "j * delete", "j * ins", "j * sub"], c: "C" },
  { q: "What is the main problem with naive()?", o: ["It uses too little memory", "It returns wrong answers", "It cannot handle matches", "It solves the same smaller problem many times"], c: "D" },
  { q: "Which two ideas make dynamic programming work?", o: ["Overlapping subproblems and optimal substructure", "Sorting and hashing", "Pointers and queues", "Greedy choice and randomness"], c: "A" },
  { q: "Which method does full_dp() use?", o: ["Memoization", "Tabulation", "Plain recursion", "Hirschberg's method"], c: "B" },
  { q: "What does dp[i][j] store?", o: ["The number of matches", "The memory used", "The minimum cost to turn the first i source characters into the first j target characters", "The last edit made"], c: "C" },
  { q: "How are the first row and first column set?", o: ["dp[0][j] = j * delete and dp[i][0] = i * ins", "Both are 0", "dp[0][j] = j and dp[i][0] = i", "dp[0][j] = j * ins and dp[i][0] = i * delete"], c: "D" },
  { q: "For a to b with (1,1,5), what is dp[1][1]?", o: ["2", "5", "1", "0"], c: "A" },
  { q: "In the traceback, in what order are the moves checked?", o: ["Delete, insert, substitute, match", "Match, substitute, insert, delete", "Substitute, match, delete, insert", "Insert, delete, match, substitute"], c: "B" },
  { q: "With (1,1,2), which list does full_dp return for cat to cut?", o: ["match c, delete a, insert u, match t", "delete all, insert all", "match c, substitute a to u, match t", "It returns an error"], c: "C" },
  { q: "Why does two_row() swap ins and delete when b is longer than a?", o: ["To save memory", "To avoid recursion", "To sort the strings", "Reading the job backwards turns inserts into deletes"], c: "D" },
  { q: "What does two_row() give up?", o: ["The edit list", "The score", "Correctness", "Unicode support"], c: "A" },
  { q: "What does replay() not prove?", o: ["That the path is valid", "That the reported cost is the minimum", "That the path costs what is claimed", "That every letter of a was used"], c: "B" },
  { q: "What does python3 main.py --test print?", o: ["Unit cost 1 and weighted cost 2", "The results table", "PASS: 12 test cases, 3 invalid costs and 1125 small comparisons", "A runtime graph"], c: "C" },
  { q: "Why does the benchmark take 5 samples and report the median?", o: ["Five is a Python limit", "The median is the fastest sample", "It gives the exact time", "One odd timing does not move the median"], c: "D" },
  { q: "At length 128 in results.csv, what are the peak bytes for full_dp and two_row?", o: ["138,192 and 3,248", "3,248 and 138,192", "16,384 and 128", "1,139 and 915"], c: "A" },
  { q: "What does tracemalloc report?", o: ["Total process memory", "Peak traced Python allocations", "CPU time", "Disk use"], c: "B" },
  { q: "What is the time complexity of full_dp and two_row?", o: ["Exponential", "O(n)", "O(mn + m + n), commonly O(mn)", "O(log n)"], c: "C" },
];

export const S2_DSA2_MODULE_CARDS = [
  ["S2DP · Unit 1 Problem", "What is weighted edit distance?", "The cheapest list of insert, delete and substitute edits that turns a source into a target, when each edit has its own price."],
  ["S2DP · Unit 1 Problem", "How do costs (1,1,5) change cat to cut?", "With (1,1,1) it costs 1: substitute a with u. With (1,1,5) it costs 2: delete a, insert u."],
  ["S2DP · Unit 1 Problem", "Why can two edits cost less than one?", "Cost is the sum of prices, not a count of edits. Delete 1 plus insert 1 is 2, below a substitute at 5."],
  ["S2DP · Unit 2 Recursion", "What are the base cases of solve(i, j)?", "i == 0 returns j * ins. j == 0 returns i * delete."],
  ["S2DP · Unit 2 Recursion", "Why does naive() explode?", "It solves the same (i, j) again and again. At length 8 it makes 398,593 calls for 81 different pairs."],
  ["S2DP · Unit 3 DP ideas", "What are overlapping subproblems?", "The same smaller problem appears in several branches. solve(1, 1) runs 3 times for cat to cut."],
  ["S2DP · Unit 3 DP ideas", "What is optimal substructure?", "A cheapest answer is built from cheapest answers to smaller problems."],
  ["S2DP · Unit 3 DP ideas", "Memoization or tabulation in this project?", "full_dp() uses tabulation: a table filled from small cases up. naive() has no memoization."],
  ["S2DP · Unit 4 Table", "What does dp[i][j] mean?", "The minimum cost to turn the first i characters of the source into the first j characters of the target."],
  ["S2DP · Unit 4 Table", "How are row 0 and column 0 set?", "dp[0][j] = j * ins and dp[i][0] = i * delete."],
  ["S2DP · Unit 4 Table", "What are the three moves into a cell?", "Above plus delete, left plus insert, diagonal plus 0 for a match or sub for a mismatch. Keep the smallest."],
  ["S2DP · Unit 5 Traceback", "How does the traceback work?", "Start at dp[m][n]. Check match, then substitute, then insert, else delete. Save each step, then edits.reverse()."],
  ["S2DP · Unit 5 Traceback", "What happens on a tie?", "Several paths cost the same. The code picks one by its check order, so (1,1,2) gives match, substitute, match."],
  ["S2DP · Unit 6 Two rows", "Why are two rows enough?", "Each row depends only on the row above. Keep prev and cur. It returns the score only."],
  ["S2DP · Unit 6 Two rows", "Why do ins and delete swap in two_row()?", "Swapping the strings reads the job backwards, so inserts become deletes. ab to abcd with (1,4,10) is 2, not 8."],
  ["S2DP · Unit 7 Checks", "What does replay() check?", "That the edits turn a into b and cost the claimed price. It does not prove that price is the minimum."],
  ["S2DP · Unit 7 Checks", "What does test() cover?", "12 known cases, 3 invalid costs (-1, 1.5, \"x\") and 1125 small comparisons across the methods."],
  ["S2DP · Unit 7 Checks", "What does check_costs() reject?", "Negative costs, floats, strings and also True and False, because type(x) is not int."],
  ["S2DP · Unit 8 Benchmark", "Why 5 samples and the median?", "Timings jitter. The median ignores one odd run. At length 8 naive's samples gave a median of 16.489 ms."],
  ["S2DP · Unit 8 Benchmark", "What are the headline numbers?", "Length 8: naive 16.489 ms, full_dp 0.0068 ms. Length 128: full_dp 138,192 B, two_row 3,248 B."],
  ["S2DP · Unit 8 Benchmark", "What does tracemalloc measure?", "Peak traced Python allocations, not total process memory."],
  ["S2DP · Unit 9 Complexity", "Time and space of the three methods?", "Naive: exponential time, O(m + n) stack. full_dp: O(mn) time, O((m+1)(n+1)) table. two_row: O(mn) time, O(min(m, n) + 1) rows."],
  ["S2DP · Unit 10 Viva", "What is one limitation and one next experiment?", "No swap move: hte to the costs 2. Next: test accuracy on real mistyped labels with weights chosen from data."],
];

const allLessons = S2_DSA2_COURSE.units.flatMap((u) => u.lessons);
const pick = (lessonId, idx) => allLessons.find((l) => l.id === lessonId).challenges[idx];

export const S2_DSA2_MIXED_BLITZ = {
  id: "s2_dsa2-blitz",
  title: "DSA II · String Transform Viva Blitz",
  subtitle: "Ten mixed questions from the whole project",
  xp: 40,
  kind: "blitz",
  challenges: [
    pick("s2-dsa2py-u1-l1", 0),
    pick("s2-dsa2py-u2-l1", 1),
    pick("s2-dsa2py-u3-l2", 0),
    pick("s2-dsa2py-u4-l2", 0),
    pick("s2-dsa2py-u4-l3", 0),
    pick("s2-dsa2py-u5-l2", 0),
    pick("s2-dsa2py-u6-l2", 0),
    pick("s2-dsa2py-u7-l2", 0),
    pick("s2-dsa2py-u8-l1", 1),
    pick("s2-dsa2py-u9-l1", 1),
  ],
};
