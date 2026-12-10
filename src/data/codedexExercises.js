/**
 * Codédex-Style Unified Story-to-Code Exercises for all 35 regular DSA lessons (u0-l1 .. u11-l4).
 * Every entry aligns: Story Animation -> Concept -> Micro Syntax Example -> # Instructions ->
 * Gentle Scaffolded Starter Code -> Progressive Hints -> Live C++17 Rust Judge Harness & Tests.
 */

export const CODEDEX_EXERCISES = {
  // ── UNIT 00: C++ Syntax, Vectors & Pointers ───────────────────────────────
  "u0-l1": {
    lessonId: "u0-l1",
    badge: "01 · Memory & Loops",
    title: "Boxes, Vectors & Loops",
    animKey: "u0-l1",
    filename: "lockers.cpp",
    concept:
      "Think of a C++ `vector<int>` like a hallway of numbered gym lockers sitting right next to each other. Computers always count starting from `0`, so `lockers[0]` opens the very first door. Instead of typing every index by hand, a range-for loop walks down the whole row one locker at a time.",
    exampleCode: `int total = 0;
for (int x : lockers) {
    total += x;
}`,
    exampleNote: "Reads each locker value into x without needing manual i++ index math.",
    instructions: [
      "Create `int total = 0;` right at the top of `lockerTotal`.",
      "Write a `for (int x : lockers)` loop and add each `x` into `total`.",
      "Return `total` so all lockers are summed cleanly.",
    ],
    starterCode: `int lockerTotal(vector<int>& lockers) {
    int total = 0;
    // Step 1: Loop over each item x inside lockers
    // Step 2: Add x to total
    
    return total;
}`,
    solutionCode: `int lockerTotal(vector<int>& lockers) {
    int total = 0;
    for (int x : lockers) {
        total += x;
    }
    return total;
}`,
    hint1: "Write `for (int x : lockers)` just like the short snippet above.",
    hint2: "Inside the loop braces `{ }`, put one line: `total += x;`.",
    harness: {
      mode: "function",
      fnName: "lockerTotal",
      params: [{ name: "lockers", type: "vec_int" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Three lockers", args: [[10, 25, 15]], expected: 50, hidden: false },
      { id: "c2", label: "Empty hallway", args: [[]], expected: 0, hidden: false },
      { id: "c3", label: "Single locker", args: [[42]], expected: 42, hidden: true },
    ],
  },

  "u0-l2": {
    lessonId: "u0-l2",
    badge: "02 · References (&)",
    title: "Share the Live Doc, Don't Photocopy",
    animKey: "u0-l2",
    filename: "references.cpp",
    concept:
      "Passing a plain `vector<int> a` makes a heavy photocopy — edits stay trapped inside your function. Putting `&` on `vector<int>& lockers` shares the live hallway link so changes stick directly onto locker #0.",
    exampleCode: `void boostFirst(vector<int>& row, int extra) {
    if (!row.empty()) {
        row[0] += extra;
    }
}`,
    exampleNote: "No return value needed — edits through & update the caller's vector directly.",
    instructions: [
      "Guard against an empty row with `if (!lockers.empty())`.",
      "Add `bonus` directly into `lockers[0]`.",
    ],
    starterCode: `void boostFrontLocker(vector<int>& lockers, int bonus) {
    // Step 1: Make sure lockers is not empty
    // Step 2: Add bonus directly onto lockers[0]
    
}`,
    solutionCode: `void boostFrontLocker(vector<int>& lockers, int bonus) {
    if (!lockers.empty()) {
        lockers[0] += bonus;
    }
}`,
    hint1: "Check `!lockers.empty()` before touching `lockers[0]`.",
    hint2: "Inside the `if`, write `lockers[0] += bonus;`.",
    harness: {
      mode: "function",
      fnName: "boostFrontLocker",
      params: [
        { name: "lockers", type: "vec_int" },
        { name: "bonus", type: "int" },
      ],
      returnType: "void",
      mutateParamIndex: 0,
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Add +5 bonus", args: [[10, 20, 30], 5], expected: [15, 20, 30], hidden: false },
      { id: "c2", label: "Single locker", args: [[7], 3], expected: [10], hidden: false },
      { id: "c3", label: "Empty safe", args: [[], 9], expected: [], hidden: true },
    ],
  },

  "u0-l3": {
    lessonId: "u0-l3",
    badge: "03 · Code X-Ray",
    title: "Scan in 3 Quick Jumps",
    animKey: "u0-l3",
    filename: "xray.cpp",
    concept:
      "You do not read every word on a restaurant menu to find pizza — your eyes jump straight to the headings. Read any C++ solution in three jumps: (1) Container/Counter, (2) Loop + Filter condition, (3) Return.",
    exampleCode: `int hits = 0;
for (int p : prices) {
    if (p <= budget) hits++;
}
return hits;`,
    exampleNote: "Spot Counter -> Loop -> Filter -> Return at a glance.",
    instructions: [
      "Walk every price `p` inside `prices` with `for (int p : prices)`.",
      "Whenever `p <= budget`, add `1` to `count`.",
      "Return `count` at the bottom.",
    ],
    starterCode: `int countAffordable(vector<int>& prices, int budget) {
    int count = 0;
    // Step 1: Loop over each p in prices
    // Step 2: Increment count when p <= budget
    
    return count;
}`,
    solutionCode: `int countAffordable(vector<int>& prices, int budget) {
    int count = 0;
    for (int p : prices) {
        if (p <= budget) count++;
    }
    return count;
}`,
    hint1: "Compare each `p` against `budget` using `<=`.",
    hint2: "Inside `for (int p : prices)`, write `if (p <= budget) count++;`.",
    harness: {
      mode: "function",
      fnName: "countAffordable",
      params: [
        { name: "prices", type: "vec_int" },
        { name: "budget", type: "int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Menu prices", args: [[12, 8, 25, 10, 5], 10], expected: 3, hidden: false },
      { id: "c2", label: "None affordable", args: [[20, 30], 5], expected: 0, hidden: false },
      { id: "c3", label: "All affordable", args: [[3, 4, 5], 10], expected: 3, hidden: true },
    ],
  },

  // ── UNIT 01: Big-O & Complexity Thinking ──────────────────────────────────
  "u1-l1": {
    lessonId: "u1-l1",
    badge: "04 · Big-O Speed",
    title: "Skip the Nested Handshakes: O(n)",
    animKey: "u1-l1",
    filename: "big_o.cpp",
    concept:
      "Shaking hands with every other guest at a party grows as O(n²). Checking each item once takes only O(n). Instead of nested loops, find the single biggest item (`best`) in one clean linear sweep.",
    exampleCode: `int best = nums[0];
for (int x : nums) {
    best = max(best, x);
}`,
    exampleNote: "Seeding best = nums[0] guarantees even all-negative arrays work.",
    instructions: [
      "Loop through each `x` in `nums` once.",
      "Keep `best` updated with `best = max(best, x);`.",
      "Return `best`.",
    ],
    starterCode: `int findMaxOnePass(vector<int>& nums) {
    int best = nums[0];
    // Step 1: Loop through every x in nums once (O(n))
    // Step 2: Update best = max(best, x)
    
    return best;
}`,
    solutionCode: `int findMaxOnePass(vector<int>& nums) {
    int best = nums[0];
    for (int x : nums) {
        best = max(best, x);
    }
    return best;
}`,
    hint1: "One `for (int x : nums)` loop visits each element a single time.",
    hint2: "Use `best = max(best, x);` inside the loop.",
    harness: {
      mode: "function",
      fnName: "findMaxOnePass",
      params: [{ name: "nums", type: "vec_int" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Mixed list", args: [[3, 9, 2, 14, 6]], expected: 14, hidden: false },
      { id: "c2", label: "Negatives", args: [[-10, -3, -25]], expected: -3, hidden: false },
      { id: "c3", label: "Single", args: [[7]], expected: 7, hidden: true },
    ],
  },

  "u1-l2": {
    lessonId: "u1-l2",
    badge: "05 · Recursion Stack",
    title: "Sticky Notes Stack Up",
    animKey: "u1-l2",
    filename: "recursion.cpp",
    concept:
      "Recursion is like sticking a reminder note on your desk that asks a slightly smaller note for the answer (`n - 1`). Without a base case (`if (n <= 0) return 0;`), notes pile up until the desk overflows!",
    exampleCode: `int sumDown(int n) {
    if (n <= 0) return 0; // Base case stops stacking
    return n + sumDown(n - 1);
}`,
    exampleNote: "Every call waits for one smaller note until n reaches 0.",
    instructions: [
      "Add the base case: `if (n <= 0) return 0;`.",
      "Return `n + sumToN(n - 1)` to unwrap the stacked notes.",
    ],
    starterCode: `int sumToN(int n) {
    // Step 1: Base case when n <= 0 -> return 0
    // Step 2: Return n + sumToN(n - 1)
    
}`,
    solutionCode: `int sumToN(int n) {
    if (n <= 0) return 0;
    return n + sumToN(n - 1);
}`,
    hint1: "Write `if (n <= 0) return 0;` first so recursion always stops.",
    hint2: "Your recursive return is simply `return n + sumToN(n - 1);`.",
    harness: {
      mode: "function",
      fnName: "sumToN",
      params: [{ name: "n", type: "int" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "n = 5", args: [5], expected: 15, hidden: false },
      { id: "c2", label: "n = 0", args: [0], expected: 0, hidden: false },
      { id: "c3", label: "n = 10", args: [10], expected: 55, hidden: true },
    ],
  },

  // ── UNIT 02: Arrays & Binary Search ───────────────────────────────────────
  "u2-l0": {
    lessonId: "u2-l0",
    badge: "06 · Contiguous RAM",
    title: "Direct Index Jump in O(1)",
    animKey: "u2-l0",
    filename: "vector_ends.cpp",
    concept:
      "Because `std::vector<int>` packs elements side by side in RAM, jumping to the front (`nums[0]`) and back (`nums.back()`) takes exact O(1) time — zero loops needed! Just remember to check `nums.empty()` first.",
    exampleCode: `if (nums.empty()) return 0;
return nums[0] + nums.back();`,
    exampleNote: "nums.back() is clean shorthand for nums[nums.size() - 1].",
    instructions: [
      "Return `0` if `nums.empty()` is true.",
      "Otherwise return `nums.front() + nums.back()`.",
    ],
    starterCode: `int sumEnds(vector<int>& nums) {
    // Step 1: Return 0 if nums is empty
    // Step 2: Return first + last element in O(1)
    
}`,
    solutionCode: `int sumEnds(vector<int>& nums) {
    if (nums.empty()) return 0;
    return nums.front() + nums.back();
}`,
    hint1: "Check `if (nums.empty()) return 0;` so calling `.front()` never crashes.",
    hint2: "Then `return nums.front() + nums.back();`.",
    harness: {
      mode: "function",
      fnName: "sumEnds",
      params: [{ name: "nums", type: "vec_int" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Multiple", args: [[10, 20, 30, 40]], expected: 50, hidden: false },
      { id: "c2", label: "Single item", args: [[7]], expected: 14, hidden: false },
      { id: "c3", label: "Empty", args: [[]], expected: 0, hidden: true },
    ],
  },

  "u2-l1": {
    lessonId: "u2-l1",
    badge: "07 · Binary Search",
    title: "Rip the Phonebook in Half",
    animKey: "u2-l1",
    filename: "binary_search.cpp",
    concept:
      "Flipping page 1, 2, 3 takes forever on a huge dictionary. When pages are sorted, inspect `mid = lo + (hi - lo) / 2` and toss the impossible half each turn — cutting 1,000 pages down to ~10 checks.",
    exampleCode: `if (nums[mid] == target) return mid;
if (nums[mid] < target) lo = mid + 1;
else hi = mid - 1;`,
    exampleNote: "Every comparison throws out half of the active window [lo..hi].",
    instructions: [
      "Check if `nums[mid] == target` and return `mid` immediately.",
      "If `nums[mid] < target`, shift `lo = mid + 1`; otherwise shift `hi = mid - 1`.",
    ],
    starterCode: `int binaryFind(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        // Step 1: Return mid when nums[mid] == target
        // Step 2: Shrink lo or hi to halve the search range
        
    }
    return -1;
}`,
    solutionCode: `int binaryFind(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
    hint1: "Target bigger than `nums[mid]`? Search the right half (`lo = mid + 1`).",
    hint2: "Target smaller? Search the left half (`hi = mid - 1`).",
    harness: {
      mode: "function",
      fnName: "binaryFind",
      params: [
        { name: "nums", type: "vec_int" },
        { name: "target", type: "int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Found middle", args: [[2, 5, 8, 12, 16, 23], 12], expected: 3, hidden: false },
      { id: "c2", label: "Missing", args: [[2, 5, 8, 12], 7], expected: -1, hidden: false },
      { id: "c3", label: "First item", args: [[1, 3, 5], 1], expected: 0, hidden: true },
    ],
  },

  // ── UNIT 03: Sorting Algorithms ───────────────────────────────────────────
  "u3-l1": {
    lessonId: "u3-l1",
    badge: "08 · Sorting Order",
    title: "Check If the Deck Is Sorted",
    animKey: "u3-l1",
    filename: "is_sorted.cpp",
    concept:
      "Fast sorting (like Merge Sort's divide-and-zip card decks) promises every card is `<=` the card after it. Before optimizing a list or running binary search, verifying sorted order takes just one check between adjacent neighbors.",
    exampleCode: `for (size_t i = 0; i + 1 < nums.size(); ++i) {
    if (nums[i] > nums[i + 1]) return false;
}`,
    exampleNote: "Using i + 1 < nums.size() stays safe even if nums is empty!",
    instructions: [
      "Loop `size_t i = 0; i + 1 < nums.size(); ++i`.",
      "If any pair satisfies `nums[i] > nums[i + 1]`, return `false` immediately.",
      "Return `true` after the loop.",
    ],
    starterCode: `bool isDeckSorted(vector<int>& nums) {
    // Step 1: Compare each neighbor nums[i] and nums[i + 1]
    // Step 2: Return false if out of order, else true at end
    
    return true;
}`,
    solutionCode: `bool isDeckSorted(vector<int>& nums) {
    for (size_t i = 0; i + 1 < nums.size(); ++i) {
        if (nums[i] > nums[i + 1]) return false;
    }
    return true;
}`,
    hint1: "Safe loop header: `for (size_t i = 0; i + 1 < nums.size(); ++i)`.",
    hint2: "Inside the loop: `if (nums[i] > nums[i + 1]) return false;`.",
    harness: {
      mode: "function",
      fnName: "isDeckSorted",
      params: [{ name: "nums", type: "vec_int" }],
      returnType: "bool",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Sorted deck", args: [[1, 2, 2, 5, 9]], expected: true, hidden: false },
      { id: "c2", label: "Out of order", args: [[1, 4, 3, 5]], expected: false, hidden: false },
      { id: "c3", label: "Empty", args: [[]], expected: true, hidden: true },
    ],
  },

  // ── UNIT 04: Stack, Queue, Deque & Linked List ────────────────────────────
  "u4-l1": {
    lessonId: "u4-l1",
    badge: "09 · LIFO Stack",
    title: "Cafeteria Plates Pop in Reverse",
    animKey: "u4-l1",
    filename: "stack_plates.cpp",
    concept:
      "A `std::stack<int>` works just like cafeteria plates: the last plate dropped on top (`st.push(x)`) is always the first one lifted (`st.top()`, `st.pop()`). Pushing numbers onto a stack and pulling them back out flips their order cleanly.",
    exampleCode: `stack<int> st;
for (int x : nums) st.push(x);
while (!st.empty()) {
    out.push_back(st.top());
    st.pop();
}`,
    exampleNote: "st.pop() removes the top item without returning it — read st.top() first!",
    instructions: [
      "Push every `x` from `nums` onto `stack<int> st`.",
      "While `!st.empty()`, append `st.top()` to `out` and call `st.pop()`.",
    ],
    starterCode: `vector<int> flipPlates(vector<int>& nums) {
    stack<int> st;
    vector<int> out;
    // Step 1: Push all x from nums onto st
    // Step 2: While !st.empty(), push st.top() into out and call st.pop()
    
    return out;
}`,
    solutionCode: `vector<int> flipPlates(vector<int>& nums) {
    stack<int> st;
    vector<int> out;
    for (int x : nums) st.push(x);
    while (!st.empty()) {
        out.push_back(st.top());
        st.pop();
    }
    return out;
}`,
    hint1: "First loop: `for (int x : nums) st.push(x);`.",
    hint2: "Second loop: `while (!st.empty()) { out.push_back(st.top()); st.pop(); }`.",
    harness: {
      mode: "function",
      fnName: "flipPlates",
      params: [{ name: "nums", type: "vec_int" }],
      returnType: "vec_int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Three plates", args: [[1, 2, 3]], expected: [3, 2, 1], hidden: false },
      { id: "c2", label: "Single plate", args: [[9]], expected: [9], hidden: false },
      { id: "c3", label: "Empty tray", args: [[]], expected: [], hidden: true },
    ],
  },

  "u4-l2": {
    lessonId: "u4-l2",
    badge: "10 · Linked Lists",
    title: "Follow the Scavenger Clues",
    animKey: "u4-l2",
    filename: "linked_walk.cpp",
    concept:
      "A linked list isn't parked in numbered slots — each `ListNode*` clue holds a value (`val`) plus a `next` address pointing to the next spot. Follow `head = head->next` until `nullptr` to count all stops.",
    exampleCode: `int count = 0;
while (head != nullptr) {
    count++;
    head = head->next;
}`,
    exampleNote: "Arrow -> follows the pointer inside ListNode* to read val or next.",
    instructions: [
      "Loop `while (head)` from start to `nullptr`.",
      "Increment `stops` once per clue, then step `head = head->next;`.",
    ],
    starterCode: `int countClues(ListNode* head) {
    int stops = 0;
    // Step 1: Loop while (head != nullptr)
    // Step 2: Increment stops and advance head = head->next
    
    return stops;
}`,
    solutionCode: `int countClues(ListNode* head) {
    int stops = 0;
    while (head) {
        stops++;
        head = head->next;
    }
    return stops;
}`,
    hint1: "`while (head)` runs until `head` reaches `nullptr`.",
    hint2: "Inside the loop: `stops++; head = head->next;`.",
    harness: {
      mode: "function",
      fnName: "countClues",
      structKind: "list_node",
      params: [{ name: "head", type: "list_node" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "4 clues", args: [[10, 20, 30, 40]], expected: 4, hidden: false },
      { id: "c2", label: "Empty trail", args: [[]], expected: 0, hidden: false },
      { id: "c3", label: "1 clue", args: [[99]], expected: 1, hidden: true },
    ],
  },

  "u4-l3": {
    lessonId: "u4-l3",
    badge: "11 · Double-Ended Deque",
    title: "Two-Door Subway Boarding",
    animKey: "u4-l3",
    filename: "deque_train.cpp",
    concept:
      "A regular queue only opens the back door for arrivals. `std::deque<int>` opens BOTH ends in O(1) — `push_front(x)` lets VIP riders board at the front, while `push_back(y)` boards the back.",
    exampleCode: `deque<int> dq = {10, 20};
dq.push_front(5);
dq.push_back(30);
return vector<int>(dq.begin(), dq.end());`,
    exampleNote: "You can convert any deque back into a vector cleanly using its iterators.",
    instructions: [
      "Call `dq.push_front(frontRider)` onto the existing `deque<int> dq = {10, 20};`.",
      "Call `dq.push_back(backRider)` onto the back door.",
    ],
    starterCode: `vector<int> boardSubway(int frontRider, int backRider) {
    deque<int> dq = {10, 20};
    // Step 1: Board frontRider at the front of dq
    // Step 2: Board backRider at the back of dq
    
    return vector<int>(dq.begin(), dq.end());
}`,
    solutionCode: `vector<int> boardSubway(int frontRider, int backRider) {
    deque<int> dq = {10, 20};
    dq.push_front(frontRider);
    dq.push_back(backRider);
    return vector<int>(dq.begin(), dq.end());
}`,
    hint1: "Use `.push_front(...)` then `.push_back(...)` on `dq`.",
    hint2: "Write `dq.push_front(frontRider); dq.push_back(backRider);`.",
    harness: {
      mode: "function",
      fnName: "boardSubway",
      params: [
        { name: "frontRider", type: "int" },
        { name: "backRider", type: "int" },
      ],
      returnType: "vec_int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "5 front, 30 back", args: [5, 30], expected: [5, 10, 20, 30], hidden: false },
      { id: "c2", label: "0 front, 99 back", args: [0, 99], expected: [0, 10, 20, 99], hidden: false },
    ],
  },

  // ── UNIT 05: Trees & Binary Search Trees ──────────────────────────────────
  "u5-l1": {
    lessonId: "u5-l1",
    badge: "12 · Tree Anatomy",
    title: "Count Every Treehouse Hut",
    animKey: "u5-l1",
    filename: "tree_huts.cpp",
    concept:
      "Every tree splits from a Main Hub (`root`) into a `root->left` subtree and a `root->right` subtree. To count every hut, ask the left branch how many huts it holds, ask the right branch, and add `1` for yourself.",
    exampleCode: `if (!root) return 0;
return 1 + countHuts(root->left) + countHuts(root->right);`,
    exampleNote: "When root is nullptr (empty sky), there are 0 huts.",
    instructions: [
      "Return `0` if `root` is `nullptr` (`!root`).",
      "Return `1 + countHuts(root->left) + countHuts(root->right)`.",
    ],
    starterCode: `int countHuts(TreeNode* root) {
    // Step 1: If root == nullptr, return 0
    // Step 2: Count root (1) + left subtree + right subtree
    
}`,
    solutionCode: `int countHuts(TreeNode* root) {
    if (!root) return 0;
    return 1 + countHuts(root->left) + countHuts(root->right);
}`,
    hint1: "Base case comes first: `if (!root) return 0;`.",
    hint2: "Add `1` plus recursive calls on `root->left` and `root->right`.",
    harness: {
      mode: "function",
      fnName: "countHuts",
      structKind: "tree_node",
      params: [{ name: "root", type: "tree_node" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "3 huts", args: [[1, 2, 3]], expected: 3, hidden: false },
      { id: "c2", label: "5 huts", args: [[10, 5, 15, 2, null, null, 20]], expected: 5, hidden: false },
      { id: "c3", label: "Empty", args: [[]], expected: 0, hidden: true },
    ],
  },

  "u5-l2": {
    lessonId: "u5-l2",
    badge: "13 · BST Invariant",
    title: "Walk Left to Find the Smallest Key",
    animKey: "u5-l2",
    filename: "bst_min.cpp",
    concept:
      "In a Binary Search Tree, smaller numbers always sit on the `left` and larger numbers sit on the `right` (like `< 50` left, `> 50` right). That single rule guarantees the minimum value lives at the very leftmost leaf!",
    exampleCode: `while (root->left != nullptr) {
    root = root->left;
}
return root->val;`,
    exampleNote: "Guaranteed non-empty root lets you keep walking left until nullptr.",
    instructions: [
      "While `root->left != nullptr`, move down left with `root = root->left;`.",
      "Return `root->val` once no smaller left branch exists.",
    ],
    starterCode: `int bstSmallest(TreeNode* root) {
    // Step 1: Keep walking root = root->left while root->left exists
    // Step 2: Return root->val
    
    return root->val;
}`,
    solutionCode: `int bstSmallest(TreeNode* root) {
    while (root->left != nullptr) {
        root = root->left;
    }
    return root->val;
}`,
    hint1: "You never need to inspect `root->right` to find the smallest key in a BST.",
    hint2: "Loop `while (root->left) root = root->left;` then return `root->val`.",
    harness: {
      mode: "function",
      fnName: "bstSmallest",
      structKind: "tree_node",
      params: [{ name: "root", type: "tree_node" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "BST min 20", args: [[50, 30, 70, 20, 40]], expected: 20, hidden: false },
      { id: "c2", label: "Root is min", args: [[10, null, 25]], expected: 10, hidden: false },
      { id: "c3", label: "Deep left", args: [[8, 4, 12, 2, null]], expected: 2, hidden: true },
    ],
  },

  // ── UNIT 06: Array Patterns ───────────────────────────────────────────────
  "u6-l1": {
    lessonId: "u6-l1",
    badge: "14 · Two Pointers",
    title: "Meet at the Budget on a Sorted Rack",
    animKey: "u6-l1",
    filename: "two_pointers.cpp",
    concept:
      "Two friends start at opposite ends of a sorted thrift rack (`L` on cheapest `$2`, `R` on priciest `$15`). If `sum > budget`, only `R--` lowers the sum; if `sum < budget`, `L++` raises it — finding exact matches in one sweep!",
    exampleCode: `int sum = prices[l] + prices[r];
if (sum == budget) return true;
if (sum < budget) l++;
else r--;`,
    exampleNote: "Two pointers cut O(n²) pairs down to O(n) with O(1) extra memory.",
    instructions: [
      "Compute `int sum = prices[l] + prices[r];` inside `while (l < r)`.",
      "Return `true` when `sum == budget`; move `l++` if too low or `r--` if too high.",
    ],
    starterCode: `bool canBuyPair(vector<int>& prices, int budget) {
    int l = 0, r = (int)prices.size() - 1;
    while (l < r) {
        // Step 1: Compute sum = prices[l] + prices[r]
        // Step 2: Return true if exact, else advance l or shrink r
        
    }
    return false;
}`,
    solutionCode: `bool canBuyPair(vector<int>& prices, int budget) {
    int l = 0, r = (int)prices.size() - 1;
    while (l < r) {
        int sum = prices[l] + prices[r];
        if (sum == budget) return true;
        if (sum < budget) l++;
        else r--;
    }
    return false;
}`,
    hint1: "Compare `prices[l] + prices[r]` to `budget`.",
    hint2: "Write `if (sum == budget) return true; if (sum < budget) l++; else r--;`.",
    harness: {
      mode: "function",
      fnName: "canBuyPair",
      params: [
        { name: "prices", type: "vec_int" },
        { name: "budget", type: "int" },
      ],
      returnType: "bool",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "$2 + $7 = $9", args: [[2, 7, 11, 15], 9], expected: true, hidden: false },
      { id: "c2", label: "No exact pair", args: [[2, 7, 11, 15], 10], expected: false, hidden: false },
      { id: "c3", label: "Too short", args: [[9], 9], expected: false, hidden: true },
    ],
  },

  "u6-l2": {
    lessonId: "u6-l2",
    badge: "15 · Sliding Window",
    title: "Slide the 3-House Frame Right",
    animKey: "u6-l2",
    filename: "sliding_window.cpp",
    concept:
      "Counting a 3-house window from scratch at every step wastes work. Keep your current frame total `win`, add the single house entering on the right (`houses[i]`), and subtract the house leaving on the left (`houses[i - k]`).",
    exampleCode: `for (int i = k; i < (int)houses.size(); ++i) {
    win += houses[i] - houses[i - k];
    best = max(best, win);
}`,
    exampleNote: "Each slide takes only 1 addition and 1 subtraction: O(1) per house.",
    instructions: [
      "Loop `int i = k; i < (int)houses.size(); ++i` after building the initial frame.",
      "Update `win += houses[i] - houses[i - k];` and track `best = max(best, win);`.",
    ],
    starterCode: `int maxHouseWindow(vector<int>& houses, int k) {
    int win = 0;
    for (int i = 0; i < k; ++i) win += houses[i];
    int best = win;
    // Step 1: Slide right from i = k to houses.size() - 1
    // Step 2: Add houses[i], drop houses[i - k], update best
    
    return best;
}`,
    solutionCode: `int maxHouseWindow(vector<int>& houses, int k) {
    int win = 0;
    for (int i = 0; i < k; ++i) win += houses[i];
    int best = win;
    for (int i = k; i < (int)houses.size(); ++i) {
        win += houses[i] - houses[i - k];
        best = max(best, win);
    }
    return best;
}`,
    hint1: "The house exiting the left side of a size-k frame at step `i` is `houses[i - k]`.",
    hint2: "Use `win += houses[i] - houses[i - k]; best = max(best, win);`.",
    harness: {
      mode: "function",
      fnName: "maxHouseWindow",
      params: [
        { name: "houses", type: "vec_int" },
        { name: "k", type: "int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "5 houses, k=3", args: [[3, 5, 2, 8, 1], 3], expected: 15, hidden: false },
      { id: "c2", label: "Negatives", args: [[-2, -5, -1], 2], expected: -6, hidden: false },
      { id: "c3", label: "k = 1", args: [[4, 9, 2], 1], expected: 9, hidden: true },
    ],
  },

  "u6-l3": {
    lessonId: "u6-l3",
    badge: "16 · Prefix Sum Odometer",
    title: "Subtract Two Odometer Readings",
    animKey: "u6-l3",
    filename: "odometer.cpp",
    concept:
      "Your car's odometer already stores cumulative miles from Home (`pref[i]`). To find how far you drove between stop `l` and stop `r` inclusive, just take one O(1) subtraction: `pref[r + 1] - pref[l]`.",
    exampleCode: `vector<int> pref(stops.size() + 1, 0);
for (size_t i = 0; i < stops.size(); ++i)
    pref[i + 1] = pref[i] + stops[i];
return pref[r + 1] - pref[l];`,
    exampleNote: "Padding pref[0] = 0 avoids special-casing l == 0.",
    instructions: [
      "Fill `pref[i + 1] = pref[i] + stops[i]` across all legs.",
      "Return `pref[r + 1] - pref[l]`.",
    ],
    starterCode: `int legDistance(vector<int>& stops, int l, int r) {
    vector<int> pref(stops.size() + 1, 0);
    // Step 1: Build prefix odometer array pref[i + 1] = pref[i] + stops[i]
    // Step 2: Return pref[r + 1] - pref[l]
    
    return 0;
}`,
    solutionCode: `int legDistance(vector<int>& stops, int l, int r) {
    vector<int> pref(stops.size() + 1, 0);
    for (size_t i = 0; i < stops.size(); ++i) {
        pref[i + 1] = pref[i] + stops[i];
    }
    return pref[r + 1] - pref[l];
}`,
    hint1: "Run `for (size_t i = 0; i < stops.size(); ++i)` to populate `pref[i + 1]`.",
    hint2: "Finish with `return pref[r + 1] - pref[l];`.",
    harness: {
      mode: "function",
      fnName: "legDistance",
      params: [
        { name: "stops", type: "vec_int" },
        { name: "l", type: "int" },
        { name: "r", type: "int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Bridge to Park", args: [[3, 6, 2, 5], 1, 2], expected: 8, hidden: false },
      { id: "c2", label: "From Home", args: [[3, 6, 2], 0, 2], expected: 11, hidden: false },
      { id: "c3", label: "Single leg", args: [[4, 9, 1], 1, 1], expected: 9, hidden: true },
    ],
  },

  "u6-l4": {
    lessonId: "u6-l4",
    badge: "17 · Kadane's Reset",
    title: "Drop Negative Baggage on the Boardwalk",
    animKey: "u6-l4",
    filename: "kadane.cpp",
    concept:
      "At every boardwalk stop `x`, you have one simple choice: add `x` to your current streak (`cur + x`), OR drop a losing streak and start fresh at `x` (`max(x, cur + x)`). Keep track of your all-time `best`.",
    exampleCode: `int cur = scores[0], best = scores[0];
for (size_t i = 1; i < scores.size(); ++i) {
    cur = max(scores[i], cur + scores[i]);
    best = max(best, cur);
}`,
    exampleNote: "Never carry a negative bag forward when restarting at scores[i] is higher.",
    instructions: [
      "Loop from `i = 1` up to `scores.size() - 1`.",
      "Update `cur = max(scores[i], cur + scores[i]);` and `best = max(best, cur);`.",
    ],
    starterCode: `int maxStreak(vector<int>& scores) {
    int cur = scores[0], best = scores[0];
    // Step 1: Visit scores[1..end]
    // Step 2: Reset streak with max(scores[i], cur + scores[i]) and update best
    
    return best;
}`,
    solutionCode: `int maxStreak(vector<int>& scores) {
    int cur = scores[0], best = scores[0];
    for (size_t i = 1; i < scores.size(); ++i) {
        cur = max(scores[i], cur + scores[i]);
        best = max(best, cur);
    }
    return best;
}`,
    hint1: "Start at `i = 1` since `scores[0]` already seeded `cur` and `best`.",
    hint2: "Write `cur = max(scores[i], cur + scores[i]); best = max(best, cur);`.",
    harness: {
      mode: "function",
      fnName: "maxStreak",
      params: [{ name: "scores", type: "vec_int" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Drop negative bag", args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, hidden: false },
      { id: "c2", label: "All negative", args: [[-8, -2, -5]], expected: -2, hidden: false },
      { id: "c3", label: "Single stop", args: [[11]], expected: 11, hidden: true },
    ],
  },

  // ── UNIT 07: Linked List Pointer Surgery ──────────────────────────────────
  "u7-l1": {
    lessonId: "u7-l1",
    badge: "18 · Stitch Lists",
    title: "Zip Two Sorted Photo Lines",
    animKey: "u7-l1",
    filename: "merge_lists.cpp",
    concept:
      "Merging two sorted linked lists is like lining up two rows for a school photo: keep a temporary `dummy` anchor so the first stitch never has an awkward `if` branch, pick `a->val <= b->val` each step, then hang whichever line remains.",
    exampleCode: `if (a->val <= b->val) {
    tail->next = a; a = a->next;
} else {
    tail->next = b; b = b->next;
}
tail = tail->next;`,
    exampleNote: "Return dummy.next at the end — zero new ListNode heap allocations!",
    instructions: [
      "Inside `while (a && b)`, attach the smaller node to `tail->next` and advance `tail`.",
      "After the loop, point `tail->next = a ? a : b;`.",
    ],
    starterCode: `ListNode* zipPhotoLines(ListNode* a, ListNode* b) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    while (a && b) {
        // Step 1: Pick smaller front node (a or b) -> attach to tail->next and advance
        
    }
    // Step 2: Attach leftover a or b onto tail->next
    
    return dummy.next;
}`,
    solutionCode: `ListNode* zipPhotoLines(ListNode* a, ListNode* b) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}`,
    hint1: "Always advance `tail = tail->next;` right after picking `a` or `b`.",
    hint2: "Finish outside the loop with `tail->next = a ? a : b;`.",
    harness: {
      mode: "function",
      fnName: "zipPhotoLines",
      structKind: "list_node",
      params: [
        { name: "a", type: "list_node" },
        { name: "b", type: "list_node" },
      ],
      returnType: "list_node",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Two lines", args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6], hidden: false },
      { id: "c2", label: "One empty", args: [[], [7, 8]], expected: [7, 8], hidden: false },
      { id: "c3", label: "Ties", args: [[1, 2], [1, 3]], expected: [1, 1, 2, 3], hidden: true },
    ],
  },

  "u7-l2": {
    lessonId: "u7-l2",
    badge: "19 · Reverse Links",
    title: "Flip the Conga Line Without Dropping Hands",
    animKey: "u7-l2",
    filename: "reverse_ll.cpp",
    concept:
      "If you reverse `curr->next = prev` first, you forget where the rest of the conga line went! Always grab `ListNode* nxt = curr->next` BEFORE turning `curr->next = prev` backward.",
    exampleCode: `ListNode* nxt = curr->next;
curr->next = prev;
prev = curr;
curr = nxt;`,
    exampleNote: "Four exact lines flip the whole chain in O(1) space.",
    instructions: [
      "Save `ListNode* nxt = curr->next;` before cutting the forward link.",
      "Set `curr->next = prev;`, then slide `prev = curr;` and `curr = nxt;`.",
    ],
    starterCode: `ListNode* flipConga(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while (curr) {
        // Step 1: Save nxt = curr->next
        // Step 2: Flip curr->next = prev, then shift prev & curr forward
        
    }
    return prev;
}`,
    solutionCode: `ListNode* flipConga(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while (curr) {
        ListNode* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}`,
    hint1: "Order matters: Save `nxt` -> Flip `curr->next` -> Advance `prev` -> Advance `curr`.",
    hint2: "`prev` holds the former tail when `curr` hits `nullptr`.",
    harness: {
      mode: "function",
      fnName: "flipConga",
      structKind: "list_node",
      params: [{ name: "head", type: "list_node" }],
      returnType: "list_node",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Reverse 4", args: [[1, 2, 3, 4]], expected: [4, 3, 2, 1], hidden: false },
      { id: "c2", label: "Single", args: [[9]], expected: [9], hidden: false },
      { id: "c3", label: "Empty", args: [[]], expected: [], hidden: true },
    ],
  },

  "u7-l3": {
    lessonId: "u7-l3",
    badge: "20 · Floyd's Runners",
    title: "Catch Loops on the Oval Track",
    animKey: "u7-l3",
    filename: "cycle_check.cpp",
    concept:
      "Send a 1x jogger (`slow = slow->next`) and a 2x sprinter (`fast = fast->next->next`) down the track. If the path hits `nullptr`, it ends cleanly; if there is a loop, the faster runner guarantees lapping the jogger (`slow == fast`)!",
    exampleCode: `while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) return true;
}`,
    exampleNote: "Guard BOTH fast and fast->next before taking two hops.",
    instructions: [
      "Advance `slow = slow->next` and `fast = fast->next->next` inside `while (fast && fast->next)`.",
      "Return `true` the instant `slow == fast`.",
    ],
    starterCode: `bool hasLoop(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast && fast->next) {
        // Step 1: Move slow by 1 and fast by 2
        // Step 2: Return true if slow == fast
        
    }
    return false;
}`,
    solutionCode: `bool hasLoop(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}`,
    hint1: "Advance both pointers BEFORE checking `slow == fast`, since both begin at `head`.",
    hint2: "Inside loop: `slow = slow->next; fast = fast->next->next; if (slow == fast) return true;`.",
    harness: {
      mode: "function",
      fnName: "hasLoop",
      structKind: "list_node",
      params: [{ name: "head", type: "list_node" }],
      returnType: "bool",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Oval loop at idx 1", args: [{ vals: [1, 2, 3, 4], cyclePos: 1 }], expected: true, hidden: false },
      { id: "c2", label: "Straight track", args: [{ vals: [1, 2, 3], cyclePos: -1 }], expected: false, hidden: false },
      { id: "c3", label: "Empty", args: [{ vals: [], cyclePos: -1 }], expected: false, hidden: true },
    ],
  },

  "u7-l4": {
    lessonId: "u7-l4",
    badge: "21 · Offset Pointers",
    title: "Spot the Middle Train Car in One Pass",
    animKey: "u7-l4",
    filename: "middle_car.cpp",
    concept:
      "You don't need to count every car twice to find the middle! Just as Floyd's 2x runner laps on loops, stopping the 2x runner at the end leaves the 1x walker standing right on the middle train car.",
    exampleCode: `while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
}
return slow->val;`,
    exampleNote: "On an even train [1, 2, 3, 4], slow stops on the second middle car (3).",
    instructions: [
      "Advance `slow` by 1 and `fast` by 2 while `fast && fast->next`.",
      "Return `slow->val` when the fast scout reaches the end.",
    ],
    starterCode: `int middleCarValue(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    // Step 1: Advance slow (+1) and fast (+2) while fast && fast->next
    // Step 2: Return slow->val
    
    return slow->val;
}`,
    solutionCode: `int middleCarValue(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow->val;
}`,
    hint1: "Condition is `while (fast && fast->next)` so `fast->next->next` is always valid.",
    hint2: "Write `slow = slow->next; fast = fast->next->next;` inside the loop.",
    harness: {
      mode: "function",
      fnName: "middleCarValue",
      structKind: "list_node",
      params: [{ name: "head", type: "list_node" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "5 cars", args: [[10, 20, 30, 40, 50]], expected: 30, hidden: false },
      { id: "c2", label: "4 cars", args: [[1, 2, 3, 4]], expected: 3, hidden: false },
      { id: "c3", label: "1 car", args: [[7]], expected: 7, hidden: true },
    ],
  },

  // ── UNIT 08: Balanced Trees & Heaps ───────────────────────────────────────
  "u8-l1": {
    lessonId: "u8-l1",
    badge: "22 · Tree Traversals",
    title: "Visit Left -> Me -> Right (Inorder)",
    animKey: "u8-l1",
    filename: "inorder.cpp",
    concept:
      "Visiting Left Hut -> Main Hub -> Right Hut (`inorder`) turns any Binary Search Tree directly into a sorted vector. The recursion call stack automatically remembers where to climb back up!",
    exampleCode: `void dfs(TreeNode* cur, vector<int>& out) {
    if (!cur) return;
    dfs(cur->left, out);
    out.push_back(cur->val);
    dfs(cur->right, out);
}`,
    exampleNote: "Swapping out.push_back before dfs gives preorder; putting it last gives postorder.",
    instructions: [
      "Complete the `dfs` helper: return early if `!cur`.",
      "Visit `cur->left`, append `cur->val` into `out`, then visit `cur->right`.",
    ],
    starterCode: `void walkInorder(TreeNode* cur, vector<int>& out) {
    if (!cur) return;
    // Step 1: Recurse on cur->left
    // Step 2: Push cur->val into out, then recurse on cur->right
    
}

vector<int> inorderKeys(TreeNode* root) {
    vector<int> out;
    walkInorder(root, out);
    return out;
}`,
    solutionCode: `void walkInorder(TreeNode* cur, vector<int>& out) {
    if (!cur) return;
    walkInorder(cur->left, out);
    out.push_back(cur->val);
    walkInorder(cur->right, out);
}

vector<int> inorderKeys(TreeNode* root) {
    vector<int> out;
    walkInorder(root, out);
    return out;
}`,
    hint1: "Inorder always follows Left -> Node -> Right.",
    hint2: "Write `walkInorder(cur->left, out); out.push_back(cur->val); walkInorder(cur->right, out);`.",
    harness: {
      mode: "function",
      fnName: "inorderKeys",
      structKind: "tree_node",
      params: [{ name: "root", type: "tree_node" }],
      returnType: "vec_int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Sorted BST output", args: [[4, 2, 6, 1, 3, 5, 7]], expected: [1, 2, 3, 4, 5, 6, 7], hidden: false },
      { id: "c2", label: "Right lean", args: [[1, null, 2, 3]], expected: [1, 3, 2], hidden: false },
      { id: "c3", label: "Empty", args: [[]], expected: [], hidden: true },
    ],
  },

  "u8-l2": {
    lessonId: "u8-l2",
    badge: "23 · BST Successor",
    title: "Promote the Next Qualified Manager",
    animKey: "u8-l2",
    filename: "bst_successor.cpp",
    concept:
      "When Manager 50 leaves the root chair open in a BST, who replaces them without breaking `left < node < right`? Step right ONCE (`root->right`) to the bigger team, then slide all the way left to grab the smallest qualified successor!",
    exampleCode: `TreeNode* cur = root->right;
while (cur->left) cur = cur->left;
return cur->val;`,
    exampleNote: "If root->right is nullptr, there is no larger node underneath (return -1).",
    instructions: [
      "Return `-1` if `!root || !root->right`.",
      "Start `TreeNode* cur = root->right;`, walk `while (cur->left) cur = cur->left;`, and return `cur->val`.",
    ],
    starterCode: `int findSuccessorValue(TreeNode* root) {
    if (!root || !root->right) return -1;
    TreeNode* cur = root->right;
    // Step 1: Walk down cur->left while cur->left exists
    // Step 2: Return cur->val
    
    return cur->val;
}`,
    solutionCode: `int findSuccessorValue(TreeNode* root) {
    if (!root || !root->right) return -1;
    TreeNode* cur = root->right;
    while (cur->left) cur = cur->left;
    return cur->val;
}`,
    hint1: "Only 1 step right (`root->right`), then keep stepping left!",
    hint2: "Write `while (cur->left) cur = cur->left;`.",
    harness: {
      mode: "function",
      fnName: "findSuccessorValue",
      structKind: "tree_node",
      params: [{ name: "root", type: "tree_node" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Promote 55 over 50", args: [[50, 30, 70, null, null, 55, 80]], expected: 55, hidden: false },
      { id: "c2", label: "No right child", args: [[50, 30]], expected: -1, hidden: false },
      { id: "c3", label: "Direct right", args: [[10, 5, 15]], expected: 15, hidden: true },
    ],
  },

  "u8-l3": {
    lessonId: "u8-l3",
    badge: "24 · AVL Balance",
    title: "Check If the Mobile Is Tilting",
    animKey: "u8-l3",
    filename: "avl_balance.cpp",
    concept:
      "An AVL hanging mobile refuses to turn into a lopsided stick. At the root, it checks `balanceFactor = height(left) - height(right)`. Whenever `|balanceFactor| > 1`, an AVL rotation swings the heavy branch upright!",
    exampleCode: `int bf = height(root->left) - height(root->right);`,
    exampleNote: "bf in {-1, 0, +1} means balanced; -2 or +2 triggers a rotation.",
    instructions: [
      "Compute `int lh = treeH(root->left);` and `int rh = treeH(root->right);`.",
      "Return `lh - rh` (the Balance Factor).",
    ],
    starterCode: `int treeH(TreeNode* n) {
    return n ? 1 + max(treeH(n->left), treeH(n->right)) : 0;
}

int balanceFactor(TreeNode* root) {
    if (!root) return 0;
    // Step 1: Compute left and right subtree heights using treeH(...)
    // Step 2: Return leftHeight - rightHeight
    
    return 0;
}`,
    solutionCode: `int treeH(TreeNode* n) {
    return n ? 1 + max(treeH(n->left), treeH(n->right)) : 0;
}

int balanceFactor(TreeNode* root) {
    if (!root) return 0;
    int lh = treeH(root->left);
    int rh = treeH(root->right);
    return lh - rh;
}`,
    hint1: "Balance Factor is always `left height - right height`.",
    hint2: "Return `treeH(root->left) - treeH(root->right);`.",
    harness: {
      mode: "function",
      fnName: "balanceFactor",
      structKind: "tree_node",
      params: [{ name: "root", type: "tree_node" }],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Tipping right (-2)", args: [[10, null, 20, null, 30]], expected: -2, hidden: false },
      { id: "c2", label: "Balanced after rotation", args: [[20, 10, 30]], expected: 0, hidden: false },
      { id: "c3", label: "Left heavy (+1)", args: [[20, 10, null]], expected: 1, hidden: true },
    ],
  },

  "u8-l4": {
    lessonId: "u8-l4",
    badge: "25 · Priority Queue",
    title: "Call the Top ER Priority First",
    animKey: "u8-l4",
    filename: "er_heap.cpp",
    concept:
      "An ER triage board doesn't waste time sorting every patient in the lobby — it uses a `std::priority_queue<int>` max-heap so the highest emergency (`pq.top()`) pops off the top in O(1) peek / O(log n) pop.",
    exampleCode: `priority_queue<int> pq;
for (int p : cases) pq.push(p);
int top = pq.top(); pq.pop();`,
    exampleNote: "C++ priority_queue is a max-heap by default (biggest value sits at pq.top()).",
    instructions: [
      "Push every integer in `urgencies` into `priority_queue<int> pq`.",
      "Pop the top 2 patients (while `!pq.empty() && out.size() < 2`) and return `out`.",
    ],
    starterCode: `vector<int> topTwoEmergencies(vector<int>& urgencies) {
    priority_queue<int> pq;
    for (int u : urgencies) pq.push(u);
    vector<int> out;
    // Step 1: Pop up to 2 highest urgencies using pq.top() & pq.pop()
    
    return out;
}`,
    solutionCode: `vector<int> topTwoEmergencies(vector<int>& urgencies) {
    priority_queue<int> pq;
    for (int u : urgencies) pq.push(u);
    vector<int> out;
    while (!pq.empty() && out.size() < 2) {
        out.push_back(pq.top());
        pq.pop();
    }
    return out;
}`,
    hint1: "Run `while (!pq.empty() && out.size() < 2)`.",
    hint2: "Append `pq.top()` with `out.push_back(...)` before `pq.pop();`.",
    harness: {
      mode: "function",
      fnName: "topTwoEmergencies",
      params: [{ name: "urgencies", type: "vec_int" }],
      returnType: "vec_int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Triage lobby", args: [[3, 9, 1, 14, 7]], expected: [14, 9], hidden: false },
      { id: "c2", label: "Single patient", args: [[5]], expected: [5], hidden: false },
      { id: "c3", label: "Ties", args: [[8, 8, 2]], expected: [8, 8], hidden: true },
    ],
  },

  // ── UNIT 09: Hash Map, Hash Set & Graphs ──────────────────────────────────
  "u9-l1": {
    lessonId: "u9-l1",
    badge: "26 · Hash Map",
    title: "Hang & Count Coats by Ticket",
    animKey: "u9-l1",
    filename: "coat_check.cpp",
    concept:
      "A Hash Map (`unordered_map<int, int>`) works like numbered coat-check hooks: jump straight to `freq[key]` in O(1) expected time instead of hunting down every hanger. Incrementing `freq[ticket]++` counts frequencies cleanly.",
    exampleCode: `unordered_map<int, int> freq;
for (int t : tickets) freq[t]++;
return freq.count(target) ? freq[target] : 0;`,
    exampleNote: "Using freq.count(target) avoids inserting a new zero entry just for checking.",
    instructions: [
      "Tally every `t` in `tickets` via `freq[t]++`.",
      "Return `freq.count(target) ? freq[target] : 0;`.",
    ],
    starterCode: `int countCoats(vector<int>& tickets, int target) {
    unordered_map<int, int> freq;
    // Step 1: Count every ticket in freq
    // Step 2: Safely return count for target (or 0 if absent)
    
    return 0;
}`,
    solutionCode: `int countCoats(vector<int>& tickets, int target) {
    unordered_map<int, int> freq;
    for (int t : tickets) freq[t]++;
    return freq.count(target) ? freq[target] : 0;
}`,
    hint1: "Tally loop: `for (int t : tickets) freq[t]++;`.",
    hint2: "Return `freq[target]` only when `freq.count(target)` is non-zero (or check `.find`).",
    harness: {
      mode: "function",
      fnName: "countCoats",
      params: [
        { name: "tickets", type: "vec_int" },
        { name: "target", type: "int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Coat #14 twice", args: [[14, 2, 14, 9], 14], expected: 2, hidden: false },
      { id: "c2", label: "Not hung", args: [[1, 2, 3], 9], expected: 0, hidden: false },
      { id: "c3", label: "Empty rack", args: [[], 5], expected: 0, hidden: true },
    ],
  },

  "u9-l1b": {
    lessonId: "u9-l1b",
    badge: "27 · Hash Set",
    title: "Spot Repeat Guests Instantly",
    animKey: "u9-l1b",
    filename: "vip_set.cpp",
    concept:
      "When you only care whether an ID was seen before (yes/no wristband, no values attached), use `unordered_set<int> seen`. Checking `seen.count(id)` answers membership in O(1) without scanning past guests!",
    exampleCode: `unordered_set<int> seen;
for (int id : ids) {
    if (seen.count(id)) return true;
    seen.insert(id);
}`,
    exampleNote: "Check BEFORE inserting — otherwise every element would match itself!",
    instructions: [
      "Walk every `id` in `guests`.",
      "If `seen.count(id)` is true, return `true`; otherwise call `seen.insert(id);`.",
    ],
    starterCode: `bool hasRepeatGuest(vector<int>& guests) {
    unordered_set<int> seen;
    for (int id : guests) {
        // Step 1: Return true if seen already contains id
        // Step 2: Otherwise stamp id into seen
        
    }
    return false;
}`,
    solutionCode: `bool hasRepeatGuest(vector<int>& guests) {
    unordered_set<int> seen;
    for (int id : guests) {
        if (seen.count(id)) return true;
        seen.insert(id);
    }
    return false;
}`,
    hint1: "`if (seen.count(id)) return true;` goes first inside the loop.",
    hint2: "Follow it with `seen.insert(id);`.",
    harness: {
      mode: "function",
      fnName: "hasRepeatGuest",
      params: [{ name: "guests", type: "vec_int" }],
      returnType: "bool",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Guest 42 returns", args: [[11, 42, 7, 42]], expected: true, hidden: false },
      { id: "c2", label: "All unique", args: [[1, 2, 3, 4]], expected: false, hidden: false },
      { id: "c3", label: "Empty", args: [[]], expected: false, hidden: true },
    ],
  },

  "u9-l2": {
    lessonId: "u9-l2",
    badge: "28 · Graph Lists",
    title: "Count Roads Leaving One City",
    animKey: "u9-l2",
    filename: "adj_list.cpp",
    concept:
      "Instead of a giant empty N x N spreadsheet listing every disconnected pair on Earth, an Adjacency List (`vector<vector<int>> adj(n)`) keeps a compact address book of real roads. For an undirected road `[u, v]`, append both ends!",
    exampleCode: `vector<vector<int>> adj(n);
for (auto& e : edges) {
    adj[e[0]].push_back(e[1]);
    adj[e[1]].push_back(e[0]);
}`,
    exampleNote: "adj[city].size() immediately tells you that city's degree (number of connections).",
    instructions: [
      "Push `e[1]` into `adj[e[0]]` AND `e[0]` into `adj[e[1]]` for every two-way road.",
      "Return `(int)adj[city].size()`.",
    ],
    starterCode: `int cityDegree(int n, vector<vector<int>>& edges, int city) {
    vector<vector<int>> adj(n);
    for (const auto& e : edges) {
        // Step 1: Add undirected road e[0] <-> e[1] to adj
        
    }
    return (int)adj[city].size();
}`,
    solutionCode: `int cityDegree(int n, vector<vector<int>>& edges, int city) {
    vector<vector<int>> adj(n);
    for (const auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }
    return (int)adj[city].size();
}`,
    hint1: "Two lines inside the loop: push `e[1]` to `adj[e[0]]` and `e[0]` to `adj[e[1]]`.",
    hint2: "Return `(int)adj[city].size();` at the bottom (already written for you).",
    harness: {
      mode: "function",
      fnName: "cityDegree",
      params: [
        { name: "n", type: "int" },
        { name: "edges", type: "vec_vec_int" },
        { name: "city", type: "int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Hub city 0", args: [4, [[0, 1], [0, 2], [0, 3]], 0], expected: 3, hidden: false },
      { id: "c2", label: "Isolated city", args: [4, [[0, 1]], 3], expected: 0, hidden: false },
      { id: "c3", label: "Chain middle", args: [3, [[0, 1], [1, 2]], 1], expected: 2, hidden: true },
    ],
  },

  // ── UNIT 10: Graph Algorithms ─────────────────────────────────────────────
  "u10-l1": {
    lessonId: "u10-l1",
    badge: "29 · BFS Ripples",
    title: "Count Nodes Reached by the Coffee Spill",
    animKey: "u10-l1",
    filename: "bfs_spill.cpp",
    concept:
      "Breadth-First Search spreads outward like spilled coffee using a FIFO `queue<int>`. Mark `vis[v] = true` at the exact instant you enqueue `v` so no island gets visited twice.",
    exampleCode: `while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) {
        if (!vis[v]) { vis[v] = true; q.push(v); }
    }
}`,
    exampleNote: "Count each newly marked node as the coffee reaches it!",
    instructions: [
      "Inside `while (!q.empty())`, pop `int u = q.front(); q.pop();`.",
      "For every unvisited neighbor `v`, mark `vis[v] = true;`, push `v`, and increment `reached`.",
    ],
    starterCode: `int countReached(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);
    for (const auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }
    vector<bool> vis(n, false);
    queue<int> q;
    vis[0] = true; q.push(0);
    int reached = 1;
    // Step 1: BFS from node 0 using q
    // Step 2: Increment reached whenever a fresh node v is visited
    
    return reached;
}`,
    solutionCode: `int countReached(int n, vector<vector<int>>& edges) {
    vector<vector<int>> adj(n);
    for (const auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }
    vector<bool> vis(n, false);
    queue<int> q;
    vis[0] = true; q.push(0);
    int reached = 1;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (!vis[v]) {
                vis[v] = true;
                q.push(v);
                reached++;
            }
        }
    }
    return reached;
}`,
    hint1: "Pop `u`, iterate `for (int v : adj[u])`, check `if (!vis[v])`.",
    hint2: "Inside `if (!vis[v])`: set `vis[v] = true; q.push(v); reached++;`.",
    harness: {
      mode: "function",
      fnName: "countReached",
      params: [
        { name: "n", type: "int" },
        { name: "edges", type: "vec_vec_int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Connected 3 of 5", args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 3, hidden: false },
      { id: "c2", label: "All alone", args: [3, []], expected: 1, hidden: false },
      { id: "c3", label: "All linked", args: [4, [[0, 1], [1, 2], [2, 3]]], expected: 4, hidden: true },
    ],
  },

  "u10-l2": {
    lessonId: "u10-l2",
    badge: "30 · Edge Relaxation",
    title: "Find Faster GPS Detours (Bellman-Ford Step)",
    animKey: "u10-l2",
    filename: "relax_edges.cpp",
    concept:
      "Both Dijkstra and Bellman-Ford share one core trick called **edge relaxation**: if driving to `u` takes `dist[u]` minutes and road `(u -> v)` takes `w` minutes (even negative cashback tolls!), update `dist[v]` whenever `dist[u] + w < dist[v]`.",
    exampleCode: `for (const auto& e : edges) {
    int u = e[0], v = e[1], w = e[2];
    if (dist[u] < INF && dist[u] + w < dist[v])
        dist[v] = dist[u] + w;
}`,
    exampleNote: "Check dist[u] < INF so unreachable nodes never overflow.",
    instructions: [
      "Loop through each directed weighted edge `[u, v, w]` inside `edges`.",
      "Whenever `dist[u] < 1000000 && dist[u] + w < dist[v]`, set `dist[v] = dist[u] + w;`.",
    ],
    starterCode: `vector<int> relaxOnce(vector<int>& dist, vector<vector<int>>& edges) {
    const int INF = 1000000;
    // Step 1: Loop over e = [u, v, w] in edges
    // Step 2: If dist[u] < INF and dist[u] + w < dist[v], update dist[v]
    
    return dist;
}`,
    solutionCode: `vector<int> relaxOnce(vector<int>& dist, vector<vector<int>>& edges) {
    const int INF = 1000000;
    for (const auto& e : edges) {
        int u = e[0], v = e[1], w = e[2];
        if (dist[u] < INF && dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
        }
    }
    return dist;
}`,
    hint1: "Extract `int u = e[0], v = e[1], w = e[2];` inside the loop.",
    hint2: "Guard with `dist[u] < INF` before comparing `dist[u] + w < dist[v]`.",
    harness: {
      mode: "function",
      fnName: "relaxOnce",
      params: [
        { name: "dist", type: "vec_int" },
        { name: "edges", type: "vec_vec_int" },
      ],
      returnType: "vec_int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Negative toll shortcut", args: [[0, 3, 9], [[0, 1, 3], [1, 2, -2]]], expected: [0, 3, 1], hidden: false },
      { id: "c2", label: "Ignore INF", args: [[0, 1000000, 10], [[1, 2, -5]]], expected: [0, 1000000, 10], hidden: false },
    ],
  },

  "u10-l3": {
    lessonId: "u10-l3",
    badge: "31 · Kruskal MST",
    title: "Wire Cabins with the Cheapest Cables",
    animKey: "u10-l3",
    filename: "kruskal_mst.cpp",
    concept:
      "Kruskal's algorithm picks cables from cheapest to most expensive (`e[2]`). If two cabins aren't connected yet (`find(u) != find(v)`), buy that cable and join their islands; otherwise skip it to avoid useless loops!",
    exampleCode: `if (ru != rv) {
    p[ru] = rv;
    cost += w;
}`,
    exampleNote: "Pre-sorting by cost ensures we always connect everything as cheaply as possible.",
    instructions: [
      "Inside the sorted cable loop, check `int ru = findRoot(u), rv = findRoot(v);`.",
      "If `ru != rv`, merge `p[ru] = rv;` and add `w` to `totalCost`.",
    ],
    starterCode: `int minCableCost(int n, vector<vector<int>>& cables) {
    // cables holds [u, v, cost]
    sort(cables.begin(), cables.end(), [](const auto& a, const auto& b) {
        return a[2] < b[2];
    });
    vector<int> p(n);
    iota(p.begin(), p.end(), 0);
    auto findRoot = [&](int x) {
        while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
        return x;
    };
    int totalCost = 0;
    for (const auto& c : cables) {
        int u = c[0], v = c[1], w = c[2];
        // Step 1: Check findRoot(u) != findRoot(v)
        // Step 2: Merge roots and add w to totalCost
        
    }
    return totalCost;
}`,
    solutionCode: `int minCableCost(int n, vector<vector<int>>& cables) {
    sort(cables.begin(), cables.end(), [](const auto& a, const auto& b) {
        return a[2] < b[2];
    });
    vector<int> p(n);
    iota(p.begin(), p.end(), 0);
    auto findRoot = [&](int x) {
        while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
        return x;
    };
    int totalCost = 0;
    for (const auto& c : cables) {
        int u = c[0], v = c[1], w = c[2];
        int ru = findRoot(u), rv = findRoot(v);
        if (ru != rv) {
            p[ru] = rv;
            totalCost += w;
        }
    }
    return totalCost;
}`,
    hint1: "Get `ru = findRoot(u)` and `rv = findRoot(v)` before checking equality.",
    hint2: "When `ru != rv`: set `p[ru] = rv; totalCost += w;`.",
    harness: {
      mode: "function",
      fnName: "minCableCost",
      params: [
        { name: "n", type: "int" },
        { name: "cables", type: "vec_vec_int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "5 cabins skip $9 loop", args: [5, [[0, 1, 2], [1, 3, 2], [1, 2, 3], [2, 4, 4], [3, 4, 9]]], expected: 11, hidden: false },
      { id: "c2", label: "3 cabins triangle", args: [3, [[0, 1, 5], [1, 2, 2], [0, 2, 1]]], expected: 3, hidden: false },
    ],
  },

  // ── UNIT 11: Systems Data Structures ──────────────────────────────────────
  "u11-l1": {
    lessonId: "u11-l1",
    badge: "32 · Trie Prefix Tree",
    title: "Follow Shared Letters in a Spellbook",
    animKey: "u11-l1",
    filename: "trie_prefix.cpp",
    concept:
      "A Trie stores words one character per branch (`int idx = c - 'a'`) so `cat` and `car` share `c -> a` instead of duplicating prefixes. Following each letter slot walks any prefix in O(L) time!",
    exampleCode: `Node* cur = root;
for (char c : prefix) {
    int idx = c - 'a';
    if (!cur->ch[idx]) return false;
    cur = cur->ch[idx];
}
return true;`,
    exampleNote: "c - 'a' converts lowercase 'a'..'z' cleanly to array slots 0..25.",
    instructions: [
      "Compute `int idx = c - 'a'` for each char `c` in `prefix`.",
      "If `!cur->ch[idx]` is null, return `false`; otherwise step `cur = cur->ch[idx];`.",
    ],
    starterCode: `struct TrieNode {
    TrieNode* ch[26] = {};
    bool isEnd = false;
};

bool trieStartsWith(vector<string>& dict, string prefix) {
    TrieNode* root = new TrieNode();
    for (const string& w : dict) {
        TrieNode* cur = root;
        for (char c : w) {
            if (!cur->ch[c - 'a']) cur->ch[c - 'a'] = new TrieNode();
            cur = cur->ch[c - 'a'];
        }
        cur->isEnd = true;
    }
    TrieNode* cur = root;
    for (char c : prefix) {
        // Step 1: Compute idx = c - 'a'
        // Step 2: Return false if !cur->ch[idx], else advance cur
        
    }
    return true;
}`,
    solutionCode: `struct TrieNode {
    TrieNode* ch[26] = {};
    bool isEnd = false;
};

bool trieStartsWith(vector<string>& dict, string prefix) {
    TrieNode* root = new TrieNode();
    for (const string& w : dict) {
        TrieNode* cur = root;
        for (char c : w) {
            if (!cur->ch[c - 'a']) cur->ch[c - 'a'] = new TrieNode();
            cur = cur->ch[c - 'a'];
        }
        cur->isEnd = true;
    }
    TrieNode* cur = root;
    for (char c : prefix) {
        int idx = c - 'a';
        if (!cur->ch[idx]) return false;
        cur = cur->ch[idx];
    }
    return true;
}`,
    hint1: "Map lowercase letter `c` with `int idx = c - 'a';`.",
    hint2: "Return `false` when `cur->ch[idx] == nullptr`, else `cur = cur->ch[idx];`.",
    harness: {
      mode: "function",
      fnName: "trieStartsWith",
      params: [
        { name: "dict", type: "vec_string" },
        { name: "prefix", type: "string" },
      ],
      returnType: "bool",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Shared ca* prefix", args: [["cat", "car"], "ca"], expected: true, hidden: false },
      { id: "c2", label: "Missing prefix", args: [["cat", "car"], "do"], expected: false, hidden: false },
      { id: "c3", label: "Exact word", args: [["dog"], "dog"], expected: true, hidden: true },
    ],
  },

  "u11-l2": {
    lessonId: "u11-l2",
    badge: "33 · Disjoint Set",
    title: "Find the Clique Boss with Path Compression",
    animKey: "u11-l2",
    filename: "union_find.cpp",
    concept:
      "In a party clique `parent` array, the leader points to themselves (`parent[x] == x`). Path compression rewires `parent[x]` straight to the leader as it walks back up, keeping future lookups practically O(1).",
    exampleCode: `int findBoss(vector<int>& p, int x) {
    if (p[x] == x) return x;
    return p[x] = findBoss(p, p[x]);
}`,
    exampleNote: "Assigning p[x] = findBoss(...) flattens tall chains automatically.",
    instructions: [
      "Complete `findBoss`: if `p[x] == x` return `x`; else return `p[x] = findBoss(p, p[x]);`.",
      "Use it in `sameClique` to return `findBoss(p, a) == findBoss(p, b)`.",
    ],
    starterCode: `int findBoss(vector<int>& p, int x) {
    // Step 1: If p[x] == x, return x
    // Step 2: Return p[x] = findBoss(p, p[x])
    
    return x;
}

bool sameClique(vector<int>& p, int a, int b) {
    return findBoss(p, a) == findBoss(p, b);
}`,
    solutionCode: `int findBoss(vector<int>& p, int x) {
    if (p[x] == x) return x;
    return p[x] = findBoss(p, p[x]);
}

bool sameClique(vector<int>& p, int a, int b) {
    return findBoss(p, a) == findBoss(p, b);
}`,
    hint1: "Base case: `if (p[x] == x) return x;`.",
    hint2: "Compress the chain on the way back: `return p[x] = findBoss(p, p[x]);`.",
    harness: {
      mode: "function",
      fnName: "sameClique",
      params: [
        { name: "p", type: "vec_int" },
        { name: "a", type: "int" },
        { name: "b", type: "int" },
      ],
      returnType: "bool",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Connected chain 3->2->1->0", args: [[0, 0, 1, 2, 4], 3, 1], expected: true, hidden: false },
      { id: "c2", label: "Different cliques", args: [[0, 0, 1, 2, 4], 3, 4], expected: false, hidden: false },
    ],
  },

  "u11-l3": {
    lessonId: "u11-l3",
    badge: "34 · Bloom Filter",
    title: "Check Light Switches in O(1) Memory",
    animKey: "u11-l3",
    filename: "bloom_bits.cpp",
    concept:
      "A Bloom Filter packs millions of checks into a tiny bit array. Every item lights up two bit switches (`h1` and `h2`). If EITHER switch is still `0`, you know with 100% certainty the item was NEVER added!",
    exampleCode: `int h1 = key % bits.size();
int h2 = (key * 3 + 1) % bits.size();
return bits[h1] == 1 && bits[h2] == 1;`,
    exampleNote: "Zero false negatives: a 0 means definitely absent.",
    instructions: [
      "Compute `int h1 = key % n;` and `int h2 = (key * 3 + 1) % n;`.",
      "Return `true` only if BOTH `bits[h1] == 1` and `bits[h2] == 1`.",
    ],
    starterCode: `bool mightBeInside(vector<int>& bits, int key) {
    int n = (int)bits.size();
    // Step 1: Compute h1 = key % n and h2 = (key * 3 + 1) % n
    // Step 2: Return true iff bits[h1] == 1 && bits[h2] == 1
    
    return false;
}`,
    solutionCode: `bool mightBeInside(vector<int>& bits, int key) {
    int n = (int)bits.size();
    int h1 = key % n;
    int h2 = (key * 3 + 1) % n;
    return bits[h1] == 1 && bits[h2] == 1;
}`,
    hint1: "Mod `% n` keeps both probes safely inside `[0, n - 1]`.",
    hint2: "Write `return bits[h1] == 1 && bits[h2] == 1;`.",
    harness: {
      mode: "function",
      fnName: "mightBeInside",
      params: [
        { name: "bits", type: "vec_int" },
        { name: "key", type: "int" },
      ],
      returnType: "bool",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Key 7 hits [1] and [4]", args: [[0, 1, 0, 0, 1, 0], 7], expected: true, hidden: false },
      { id: "c2", label: "Key 2 misses at [2]=0", args: [[0, 1, 0, 0, 1, 0], 2], expected: false, hidden: false },
    ],
  },

  "u11-l4": {
    lessonId: "u11-l4",
    badge: "35 · LRU Recency Desk",
    title: "Bring Touched Items to the Front, Evict the Oldest",
    animKey: "u11-l4",
    filename: "lru_desk.cpp",
    concept:
      "Your workbench only fits `cap` items at a time. Whenever you touch a tag `x`, erase its old position and move it to the fresh `front`. Whenever a newcomer makes `desk.size() > cap`, kick out the dustiest item from `back`!",
    exampleCode: `desk.remove(x);
desk.push_front(x);
if ((int)desk.size() > cap) desk.pop_back();`,
    exampleNote: "Paired with an unordered_map iterator, real LRU caches splice in strict O(1).",
    instructions: [
      "Inside `for (int x : accessOrder)`, remove any previous copy of `x` (`desk.remove(x);`) and insert at the front (`desk.push_front(x);`).",
      "If `(int)desk.size() > cap`, drop the oldest item with `desk.pop_back();`.",
    ],
    starterCode: `vector<int> simulateDesk(int cap, vector<int>& accessOrder) {
    list<int> desk;
    for (int x : accessOrder) {
        // Step 1: Move x to front (desk.remove(x); desk.push_front(x);)
        // Step 2: If (int)desk.size() > cap, call desk.pop_back()
        
    }
    return vector<int>(desk.begin(), desk.end());
}`,
    solutionCode: `vector<int> simulateDesk(int cap, vector<int>& accessOrder) {
    list<int> desk;
    for (int x : accessOrder) {
        desk.remove(x);
        desk.push_front(x);
        if ((int)desk.size() > cap) {
            desk.pop_back();
        }
    }
    return vector<int>(desk.begin(), desk.end());
}`,
    hint1: "Three short lines inside `for (int x : accessOrder)`.",
    hint2: "Use `desk.remove(x); desk.push_front(x); if ((int)desk.size() > cap) desk.pop_back();`.",
    harness: {
      mode: "function",
      fnName: "simulateDesk",
      params: [
        { name: "cap", type: "int" },
        { name: "accessOrder", type: "vec_int" },
      ],
      returnType: "vec_int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Touch 1, then 3 evicts 2", args: [2, [1, 2, 1, 3]], expected: [3, 1], hidden: false },
      { id: "c2", label: "Fits in cap", args: [3, [5, 6, 7]], expected: [7, 6, 5], hidden: false },
    ],
  },

  // ── SEM 3 SPRINT 2 · DSA II · Weighted String Transformation (Case #148) ──
  "s2-dsa2-u2-code": {
    lessonId: "s2-dsa2-u2-code",
    badge: "S2 · DSA II · Code Lab 1",
    title: "Fill the weighted edit table",
    animKey: "s2-dsa2-u2-code",
    filename: "edit_distance.cpp",
    concept:
      "Each box `dp[i][j]` answers one small question: what is the cheapest way to turn the first `i` letters of `a` into the first `j` letters of `b`? Column 0 means deleting everything, so `dp[i][0] = i * del`. Row 0 means inserting everything, so `dp[0][j] = j * ins`. Every other box keeps the cheapest of three moves: the diagonal (a match costs 0, a substitute costs `sub`), the box above (delete `a[i - 1]`), or the box to the left (insert `b[j - 1]`).",
    exampleCode: `int diag = dp[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : sub);
dp[i][j] = min(min(diag, dp[i - 1][j] + del), dp[i][j - 1] + ins);`,
    exampleNote: "These two lines fill every inner box of the table in `fullDP` in edit_distance.cpp. The real `fullDP` then walks back to build the edit list. This lab stops after the table: `tableCost` returns `dp[m][n]` only. With costs (1,1,5), `cat` to `cut` costs 2, a delete plus an insert, because one substitute now costs 5.",
    instructions: [
      "Run the starter code first. The table is never filled, so `tableCost` returns 0 for every pair and the visible tests fail.",
      "Fill column 0: `dp[i][0] = i * del` for every `i` from 1 to `m`.",
      "Fill row 0: `dp[0][j] = j * ins` for every `j` from 1 to `n`.",
      "For every `i` from 1 to `m` and every `j` from 1 to `n`, work out `diag` (0 if the letters are equal, else `sub`, added to `dp[i - 1][j - 1]`). Then set `dp[i][j]` to the smallest of `diag`, `dp[i - 1][j] + del` and `dp[i][j - 1] + ins`.",
    ],
    starterCode: `// tableCost: the table part of fullDP in edit_distance.cpp (cost only, no edit list)
int tableCost(const string &a, const string &b, int ins, int del, int sub) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));  // dp[i][j] = best cost for prefixes

    // Step 1: column 0 -> dp[i][0] = i * del

    // Step 2: row 0    -> dp[0][j] = j * ins

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            // Step 3: diag = dp[i - 1][j - 1] + (0 if the letters are equal, else sub)
            // Step 4: dp[i][j] = the smallest of diag, dp[i - 1][j] + del and dp[i][j - 1] + ins

        }
    }
    return dp[m][n];
}`,
    solutionCode: `// tableCost: the table part of fullDP in edit_distance.cpp (cost only, no edit list)
int tableCost(const string &a, const string &b, int ins, int del, int sub) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));  // dp[i][j] = best cost for prefixes
    for (int i = 1; i <= m; i++) dp[i][0] = i * del;
    for (int j = 1; j <= n; j++) dp[0][j] = j * ins;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            int diag = dp[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : sub);
            dp[i][j] = min(min(diag, dp[i - 1][j] + del), dp[i][j - 1] + ins);
        }
    }
    return dp[m][n];
}`,
    hint1: "The edges are two short loops: `for (int i = 1; i <= m; i++) dp[i][0] = i * del;` and the same idea for row 0 with `j`, `n` and `ins`.",
    hint2: "Inside the double loop, first work out `int diag = dp[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : sub);`. Then set `dp[i][j] = min(min(diag, dp[i - 1][j] + del), dp[i][j - 1] + ins);`.",
    harness: {
      mode: "function",
      fnName: "tableCost",
      params: [
        { name: "a", type: "string" },
        { name: "b", type: "string" },
        { name: "ins", type: "int" },
        { name: "del", type: "int" },
        { name: "sub", type: "int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "\"cat\" -> \"cut\" with (1,1,1)", args: ["cat", "cut", 1, 1, 1], expected: 1, hidden: false },
      { id: "c2", label: "\"cat\" -> \"cut\" with (1,1,5)", args: ["cat", "cut", 1, 1, 5], expected: 2, hidden: false },
      { id: "c3", label: "Grow \"AB\" -> \"ABCD\" with (1,4,10)", args: ["AB", "ABCD", 1, 4, 10], expected: 2, hidden: false },
      { id: "c4", label: "Empty source -> \"abc\" with (2,5,4)", args: ["", "abc", 2, 5, 4], expected: 6, hidden: false },
      { id: "c5", label: "Shrink \"ABCD\" -> \"AB\" with (1,4,10)", args: ["ABCD", "AB", 1, 4, 10], expected: 8, hidden: true },
      { id: "c6", label: "\"abc\" -> empty with (2,5,4)", args: ["abc", "", 2, 5, 4], expected: 15, hidden: true },
      { id: "c7", label: "\"apple-pro\" -> \"apple pro\" with (1,1,5)", args: ["apple-pro", "apple pro", 1, 1, 5], expected: 2, hidden: true },
      { id: "c8", label: "\"kitten\" -> \"sitting\" with (2,2,3)", args: ["kitten", "sitting", 2, 2, 3], expected: 8, hidden: true },
      { id: "c9", label: "Free inserts \"ac\" -> \"abcd\" with (0,3,5)", args: ["ac", "abcd", 0, 3, 5], expected: 0, hidden: true },
    ],
  },

  "s2-dsa2-u3-code": {
    lessonId: "s2-dsa2-u3-code",
    badge: "S2 · DSA II · Code Lab 2",
    title: "Two rows are enough, but swap the prices",
    animKey: "s2-dsa2-u3-code",
    filename: "edit_distance.cpp",
    concept:
      "Each row of the table only reads the row above it. So you can keep just two rows, `prev` and `cur`, and call `swap(prev, cur)` after each row. To keep the rows short, solve the job the other way round when `b` is longer than `a`. The trap: turning `a` into `b` with `(ins, del)` costs the same as turning `b` into `a` with `(del, ins)`. If you flip the strings but not the costs, `AB` to `ABCD` with (1,4,10) wrongly returns 8 instead of 2.",
    exampleCode: `if (b.size() > a.size()) return twoRowDP(b, a, del, ins, sub);
cur[j] = min(min(diag, prev[j] + del), cur[j - 1] + ins);`,
    exampleNote: "The first line is the guard near the top of `twoRowDP` in edit_distance.cpp: the strings flip and the insert and delete costs swap together. In the 4096 × 4096 benchmark, two rows took 32,776 bytes where the full table took 67,239,964 bytes. Like the real function, this one returns -1 for bad input, and `validInput` is already written for you.",
    instructions: [
      "Run the starter code first. The rows are never filled, so every normal test fails. Only the two bad-input tests pass, because `validInput` is already there.",
      "Step 1: if `b` is longer than `a`, return `twoRowDP(b, a, del, ins, sub)`. Now each row has `min(m, n) + 1` boxes. This step only saves memory, but if you flip the strings you must swap `ins` and `del` too, or the grow test returns 8 instead of 2.",
      "Step 2: fill row 0 with `prev[j] = j * ins`.",
      "Step 3: for each `i`, set `cur[0] = i * del`. Fill `cur[j]` from `prev[j - 1]` for the diagonal, `prev[j] + del` for a delete and `cur[j - 1] + ins` for an insert.",
      "Step 4: call `swap(prev, cur)` at the end of each row. Return `prev[n]`, because after the last swap the finished row is in `prev`.",
    ],
    starterCode: `const int MAX_COST = 100000;  // biggest cost allowed for one operation
const int MAX_LEN = 10000;    // longest string allowed, so a total cost still fits in an int

// given: true if both strings are short enough and every cost is from 0 to MAX_COST
bool validInput(const string &a, const string &b, int ins, int del, int sub) {
    if ((int)a.size() > MAX_LEN || (int)b.size() > MAX_LEN) return false;
    if (ins < 0 || del < 0 || sub < 0) return false;
    return ins <= MAX_COST && del <= MAX_COST && sub <= MAX_COST;
}

// score only: keep two rows of the table, so there is no edit list
int twoRowDP(const string &a, const string &b, int ins, int del, int sub) {
    if (!validInput(a, b, ins, del, sub)) return -1;
    // Step 1: if b is longer than a, solve B -> A instead (swap the strings AND ins <-> del)

    int m = a.size(), n = b.size();
    vector<int> prev(n + 1, 0), cur(n + 1, 0);
    // Step 2: row 0 -> prev[j] = j * ins

    for (int i = 1; i <= m; i++) {
        // Step 3: cur[0] = i * del, then fill cur[1..n] from prev[j - 1], prev[j] and cur[j - 1]

        // Step 4: swap(prev, cur);
    }
    return prev[n];
}`,
    solutionCode: `const int MAX_COST = 100000;  // biggest cost allowed for one operation
const int MAX_LEN = 10000;    // longest string allowed, so a total cost still fits in an int

// given: true if both strings are short enough and every cost is from 0 to MAX_COST
bool validInput(const string &a, const string &b, int ins, int del, int sub) {
    if ((int)a.size() > MAX_LEN || (int)b.size() > MAX_LEN) return false;
    if (ins < 0 || del < 0 || sub < 0) return false;
    return ins <= MAX_COST && del <= MAX_COST && sub <= MAX_COST;
}

// score only: keep two rows of the table, so there is no edit list
int twoRowDP(const string &a, const string &b, int ins, int del, int sub) {
    if (!validInput(a, b, ins, del, sub)) return -1;
    // keep the shorter string along the row. Turning b into a is the reverse job,
    // so the insert and delete costs must change places as well.
    if (b.size() > a.size()) return twoRowDP(b, a, del, ins, sub);
    int m = a.size(), n = b.size();
    vector<int> prev(n + 1, 0), cur(n + 1, 0);
    for (int j = 0; j <= n; j++) prev[j] = j * ins;
    for (int i = 1; i <= m; i++) {
        cur[0] = i * del;
        for (int j = 1; j <= n; j++) {
            int diag = prev[j - 1] + (a[i - 1] == b[j - 1] ? 0 : sub);
            cur[j] = min(min(diag, prev[j] + del), cur[j - 1] + ins);
        }
        swap(prev, cur);  // this row becomes the old row, nothing is copied
    }
    return prev[n];
}`,
    hint1: "The flip is one line, but the order of the costs matters: `return twoRowDP(b, a, del, ins, sub);`. The strings swap and so do `ins` and `del`.",
    hint2: "Inside the inner loop, the diagonal is `prev[j - 1] + (a[i - 1] == b[j - 1] ? 0 : sub)`, a delete is `prev[j] + del` and an insert is `cur[j - 1] + ins`. After the inner loop, call `swap(prev, cur);`.",
    harness: {
      mode: "function",
      fnName: "twoRowDP",
      params: [
        { name: "a", type: "string" },
        { name: "b", type: "string" },
        { name: "ins", type: "int" },
        { name: "del", type: "int" },
        { name: "sub", type: "int" },
      ],
      returnType: "int",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Grow \"AB\" -> \"ABCD\" with (1,4,10)", args: ["AB", "ABCD", 1, 4, 10], expected: 2, hidden: false },
      { id: "c2", label: "Shrink \"ABCD\" -> \"AB\" with (1,4,10)", args: ["ABCD", "AB", 1, 4, 10], expected: 8, hidden: false },
      { id: "c3", label: "\"cat\" -> \"cut\" with (1,1,5)", args: ["cat", "cut", 1, 1, 5], expected: 2, hidden: false },
      { id: "c4", label: "Short source \"a\" -> \"xyz\" with (2,7,1)", args: ["a", "xyz", 2, 7, 1], expected: 5, hidden: true },
      { id: "c5", label: "Smallest swap trap \"A\" -> \"AB\" with (1,4,10)", args: ["A", "AB", 1, 4, 10], expected: 1, hidden: true },
      { id: "c6", label: "Empty source -> \"abc\" with (2,5,4)", args: ["", "abc", 2, 5, 4], expected: 6, hidden: true },
      { id: "c7", label: "\"kitten\" -> \"sitting\" with (2,2,3)", args: ["kitten", "sitting", 2, 2, 3], expected: 8, hidden: true },
      { id: "c8", label: "Negative cost is rejected", args: ["a", "b", 1, 1, -3], expected: -1, hidden: true },
      { id: "c9", label: "Cost above 100000 is rejected", args: ["a", "b", 100001, 1, 1], expected: -1, hidden: true },
    ],
  },

  "s2-dsa2-u3-debug": {
    lessonId: "s2-dsa2-u3-debug",
    badge: "S2 · DSA II · Debug Lab",
    title: "Find the 2 bugs in the replay checker",
    animKey: "s2-dsa2-u3-debug",
    filename: "edit_distance.cpp",
    concept:
      "`replayOk` in edit_distance.cpp does not trust the DP. It reads the edit list one step at a time. `pos` is the next unused letter of `a`, and `result` is the output built so far. A match, a substitute and a delete each use one letter of `a`, so `pos` moves on. A match, a substitute and an insert each write one letter to `result`, but a delete writes nothing. At the end, `pos` must have reached the end of `a`, `result` must equal `b`, and `priceOf` must equal the claimed cost. This version has 2 bugs.",
    exampleCode: `if (e.type != 'I') {  // match, substitute and delete each use one letter of a
    if (pos >= (int)a.size() || a[pos] != e.from) return false;
    pos++;
}`,
    exampleNote: "Each step in this lab is three letters: type, from, to. So `Mcc` keeps c, `Sau` substitutes a with u, `Da-` deletes a and `I-u` inserts u, where `-` means no letter. `checkScript` turns the steps into `Edit` structs and calls `replayOk`. It should return true only if the script really turns `a` into `b` at the claimed cost.",
    instructions: [
      "Run the starter code first. Two of the visible tests fail: a valid script with a delete returns false, and a script that forgets to delete the end of `a` returns true.",
      "Bug 1: a delete writes nothing to the output. Only add `e.to` to `result` when the step is not a delete.",
      "Bug 2: the last line forgets to check that every letter of `a` was used. Put `pos == (int)a.size()` back into the return.",
      "Keep everything else the same and click Check Answer.",
    ],
    starterCode: `// one step of the edit list, copied from edit_distance.h
struct Edit {
    char type;  // 'M' match, 'S' substitute, 'D' delete, 'I' insert
    char from;  // letter used from A ('-' for an insert)
    char to;    // letter written to the output ('-' for a delete)
};

// what an edit list costs under the given weights (a match is free)
int priceOf(const vector<Edit> &edits, int ins, int del, int sub) {
    int total = 0;
    for (int k = 0; k < (int)edits.size(); k++) {
        if (edits[k].type == 'I') total += ins;
        if (edits[k].type == 'D') total += del;
        if (edits[k].type == 'S') total += sub;
    }
    return total;
}

// separate checker: apply the edits to a, and see that we get b at the claimed cost
// 2 bugs are hidden in this function. Find and fix them.
bool replayOk(const string &a, const string &b, const vector<Edit> &edits,
              int ins, int del, int sub, int cost) {
    string result = "";
    int pos = 0;  // next unused letter of a
    for (int k = 0; k < (int)edits.size(); k++) {
        Edit e = edits[k];
        if (e.type != 'M' && e.type != 'S' && e.type != 'D' && e.type != 'I') return false;
        if (e.type != 'I') {  // match, substitute and delete each use one letter of a
            if (pos >= (int)a.size() || a[pos] != e.from) return false;
            pos++;
        }
        if (e.type == 'M' && e.from != e.to) return false;
        result += e.to;
    }
    return result == b && priceOf(edits, ins, del, sub) == cost;
}

// given: the lab calls this one. "Mcc" = match c, "Sau" = substitute a with u,
// "Da-" = delete a, "I-u" = insert u. It builds the edit list and runs replayOk.
bool checkScript(const string &a, const string &b, const vector<string> &steps,
                 int ins, int del, int sub, int cost) {
    vector<Edit> edits;
    for (int k = 0; k < (int)steps.size(); k++) {
        if (steps[k].size() != 3) return false;
        edits.push_back({steps[k][0], steps[k][1], steps[k][2]});
    }
    return replayOk(a, b, edits, ins, del, sub, cost);
}`,
    solutionCode: `// one step of the edit list, copied from edit_distance.h
struct Edit {
    char type;  // 'M' match, 'S' substitute, 'D' delete, 'I' insert
    char from;  // letter used from A ('-' for an insert)
    char to;    // letter written to the output ('-' for a delete)
};

// what an edit list costs under the given weights (a match is free)
int priceOf(const vector<Edit> &edits, int ins, int del, int sub) {
    int total = 0;
    for (int k = 0; k < (int)edits.size(); k++) {
        if (edits[k].type == 'I') total += ins;
        if (edits[k].type == 'D') total += del;
        if (edits[k].type == 'S') total += sub;
    }
    return total;
}

// separate checker: apply the edits to a, and see that we get b at the claimed cost
bool replayOk(const string &a, const string &b, const vector<Edit> &edits,
              int ins, int del, int sub, int cost) {
    string result = "";
    int pos = 0;  // next unused letter of a
    for (int k = 0; k < (int)edits.size(); k++) {
        Edit e = edits[k];
        if (e.type != 'M' && e.type != 'S' && e.type != 'D' && e.type != 'I') return false;
        if (e.type != 'I') {  // match, substitute and delete each use one letter of a
            if (pos >= (int)a.size() || a[pos] != e.from) return false;
            pos++;
        }
        if (e.type == 'M' && e.from != e.to) return false;
        if (e.type != 'D') result += e.to;
    }
    return pos == (int)a.size() && result == b && priceOf(edits, ins, del, sub) == cost;
}

// given: the lab calls this one. "Mcc" = match c, "Sau" = substitute a with u,
// "Da-" = delete a, "I-u" = insert u. It builds the edit list and runs replayOk.
bool checkScript(const string &a, const string &b, const vector<string> &steps,
                 int ins, int del, int sub, int cost) {
    vector<Edit> edits;
    for (int k = 0; k < (int)steps.size(); k++) {
        if (steps[k].size() != 3) return false;
        edits.push_back({steps[k][0], steps[k][1], steps[k][2]});
    }
    return replayOk(a, b, edits, ins, del, sub, cost);
}`,
    hint1: "Trace `cat` to `cut` with Mcc, Da-, I-u, Mtt. After the delete, what does the buggy line put into `result`? Then trace `ABCD` to `AB` with only MAA and MBB. How far did `pos` get, and does the last line ask?",
    hint2: "Bug 1: the line must read `if (e.type != 'D') result += e.to;`. Bug 2: the last line must start with `return pos == (int)a.size() && result == b && ...`.",
    harness: {
      mode: "function",
      fnName: "checkScript",
      params: [
        { name: "a", type: "string" },
        { name: "b", type: "string" },
        { name: "steps", type: "vec_string" },
        { name: "ins", type: "int" },
        { name: "del", type: "int" },
        { name: "sub", type: "int" },
        { name: "cost", type: "int" },
      ],
      returnType: "bool",
      compare: "exact",
    },
    tests: [
      { id: "c1", label: "Substitute script \"cat\" -> \"cut\" at cost 1", args: ["cat", "cut", ["Mcc", "Sau", "Mtt"], 1, 1, 1, 1], expected: true, hidden: false },
      { id: "c2", label: "Delete + insert script with (1,1,5) at cost 2", args: ["cat", "cut", ["Mcc", "Da-", "I-u", "Mtt"], 1, 1, 5, 2], expected: true, hidden: false },
      { id: "c3", label: "Script forgets to delete C and D", args: ["ABCD", "AB", ["MAA", "MBB"], 1, 4, 10, 0], expected: false, hidden: false },
      { id: "c4", label: "Two deletes \"ABCD\" -> \"AB\" at cost 8", args: ["ABCD", "AB", ["MAA", "MBB", "DC-", "DD-"], 1, 4, 10, 8], expected: true, hidden: true },
      { id: "c5", label: "Wrong claimed cost", args: ["cat", "cut", ["Mcc", "Sau", "Mtt"], 1, 1, 1, 2], expected: false, hidden: true },
      { id: "c6", label: "A changed edit gives the wrong word", args: ["cat", "cut", ["Mcc", "Sax", "Mtt"], 1, 1, 1, 1], expected: false, hidden: true },
      { id: "c7", label: "Insert into empty source at cost 4", args: ["", "hi", ["I-h", "I-i"], 2, 3, 4, 4], expected: true, hidden: true },
      { id: "c8", label: "Unknown step type", args: ["ab", "ab", ["Maa", "Xbb"], 1, 1, 1, 0], expected: false, hidden: true },
      { id: "c9", label: "A match must keep the same letter", args: ["ab", "bb", ["Mab", "Mbb"], 1, 1, 1, 0], expected: false, hidden: true },
      { id: "c10", label: "Script runs past the end of A", args: ["a", "ab", ["Maa", "Mbb"], 1, 1, 1, 0], expected: false, hidden: true },
    ],
  },
};
