/**
 * Hands-on C++17 Module Coding Bosses (replacing unit Boss Quizzes),
 * Multi-Module Synthesis Capstones (every 2 modules), and Live Simulation Presets.
 */

export const MODULE_BOSS_LABS = {
  "u0-boss": {
    id: "u0-boss",
    unitId: "u0",
    unitLabel: "00 · C++ Syntax, Vectors & Pointers",
    title: "Coding Boss: Lockers & References",
    subtitle: "Write real vector loops and pass-by-reference swaps from scratch",
    xp: 45,
    vizId: "cppglance",
    syntaxChecklist: [
      { sym: "vector<int>& nums", role: "Pass vector by reference (&) so edits modify the caller's array with zero copy" },
      { sym: "for (int x : nums)", role: "Range-based loop visiting every element cleanly" },
      { sym: "swap(nums[l], nums[r])", role: "Built-in O(1) swap inside <algorithm>" },
    ],
    tasks: [
      {
        taskId: "u0-t1",
        title: "Task 1: Array Min, Max & Sum",
        difficulty: "Easy",
        prompt:
          "Given a non-empty `vector<int>& nums`, return a 3-element `vector<int>` containing `{minVal, maxVal, sum}` using a single linear pass.",
        examples: [
          { input: "nums = [4, 7, 2, 9]", output: "[2, 9, 22]" },
          { input: "nums = [-5, -1, -3]", output: "[-5, -1, -9]" },
        ],
        constraints: ["1 <= nums.size() <= 10^4", "-10^4 <= nums[i] <= 10^4"],
        starterCode: `vector<int> arrayStats(vector<int>& nums) {
    int mn = nums[0], mx = nums[0], sum = 0;
    // Step 1: Loop over each x in nums and update mn, mx, and sum
    // Step 2: Return {mn, mx, sum}
    
    return {mn, mx, sum};
}`,
        solutionCode: `vector<int> arrayStats(vector<int>& nums) {
    int mn = nums[0], mx = nums[0], sum = 0;
    for (int x : nums) {
        mn = min(mn, x);
        mx = max(mx, x);
        sum += x;
    }
    return {mn, mx, sum};
}`,
        hint1: "Initialize `mn = nums[0]`, `mx = nums[0]`, `sum = 0` so negative arrays work too.",
        hint2: "Inside `for (int x : nums)`, call `mn = min(mn, x); mx = max(mx, x); sum += x;`.",
        harness: {
          mode: "function",
          fnName: "arrayStats",
          params: [{ name: "nums", type: "vec_int" }],
          returnType: "vec_int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Sample 1", args: [[4, 7, 2, 9]], expected: [2, 9, 22], hidden: false },
          { id: "c2", label: "Negatives", args: [[-5, -1, -3]], expected: [-5, -1, -9], hidden: false },
          { id: "c3", label: "Single", args: [[42]], expected: [42, 42, 42], hidden: true },
          { id: "c4", label: "Mixed", args: [[-10, 0, 10, 5]], expected: [-10, 10, 5], hidden: true },
        ],
      },
      {
        taskId: "u0-t2",
        title: "Task 2: In-Place Reference Reversal",
        difficulty: "Easy",
        prompt:
          "Reverse `vector<int>& nums` completely in-place (modifying the parameter passed by reference `&`) without allocating a second vector.",
        examples: [
          { input: "nums = [1, 2, 3, 4, 5]", output: "[5, 4, 3, 2, 1]" },
          { input: "nums = [10, 20]", output: "[20, 10]" },
        ],
        constraints: ["0 <= nums.size() <= 10^4", "O(1) extra space required"],
        starterCode: `void reverseInPlace(vector<int>& nums) {
    int l = 0, r = (int)nums.size() - 1;
    // Step 1: While l < r, swap nums[l] and nums[r]
    // Step 2: Move l forward (++l) and r backward (--r)
    
}`,
        solutionCode: `void reverseInPlace(vector<int>& nums) {
    int l = 0, r = (int)nums.size() - 1;
    while (l < r) {
        swap(nums[l++], nums[r--]);
    }
}`,
        hint1: "Watch out for unsigned overflow when `nums` is empty: cast `(int)nums.size() - 1`.",
        hint2: "Loop `while (l < r)` and execute `swap(nums[l++], nums[r--]);`.",
        harness: {
          mode: "function",
          fnName: "reverseInPlace",
          params: [{ name: "nums", type: "vec_int" }],
          returnType: "void",
          mutateParamIndex: 0,
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Odd length", args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1], hidden: false },
          { id: "c2", label: "Pair", args: [[10, 20]], expected: [20, 10], hidden: false },
          { id: "c3", label: "Empty", args: [[]], expected: [], hidden: true },
          { id: "c4", label: "Even", args: [[7, 3, 9, 1]], expected: [1, 9, 3, 7], hidden: true },
        ],
      },
    ],
  },

  "u1-boss": {
    id: "u1-boss",
    unitId: "u1",
    unitLabel: "01 · Big-O & Complexity Thinking",
    title: "Coding Boss: Beat O(n²) Max Spread",
    subtitle: "Trade an O(n²) nested pair loop for one O(n) single pass tracking min and max",
    xp: 50,
    vizId: "complexity",
    syntaxChecklist: [
      { sym: "int mn = nums[0], mx = nums[0];", role: "Track running minimum and maximum in O(1) space" },
      { sym: "for (int x : nums)", role: "Scan the array exactly once -> O(n) time" },
      { sym: "return mx - mn;", role: "Largest difference in a single sweep (0 when all equal)" },
    ],
    tasks: [
      {
        taskId: "u1-t1",
        title: "Largest Difference in O(n)",
        difficulty: "Easy",
        prompt:
          "Given a non-empty `vector<int>& nums`, return the maximum difference `nums[i] - nums[j]` across any two indices in O(n) time (without nested O(n²) loops).",
        examples: [
          { input: "nums = [7, 2, 9, 4]", output: "7" },
          { input: "nums = [-5, -1, -8]", output: "7" },
        ],
        constraints: ["1 <= nums.size() <= 10^5", "Use a single O(n) pass"],
        starterCode: `int maxSpread(vector<int>& nums) {
    int mn = nums[0], mx = nums[0];
    // Step 1: Loop over each x in nums
    // Step 2: Update mn = min(mn, x) and mx = max(mx, x)
    
    return mx - mn;
}`,
        solutionCode: `int maxSpread(vector<int>& nums) {
    int mn = nums[0], mx = nums[0];
    for (int x : nums) {
        mn = min(mn, x);
        mx = max(mx, x);
    }
    return mx - mn;
}`,
        hint1: "Comparing every pair `(i, j)` takes O(n²) steps. Tracking the smallest (`mn`) and largest (`mx`) value in one loop takes O(n) steps!",
        hint2: "Inside `for (int x : nums)`, write `mn = min(mn, x); mx = max(mx, x);`, then return `mx - mn;`.",
        harness: {
          mode: "function",
          fnName: "maxSpread",
          params: [{ name: "nums", type: "vec_int" }],
          returnType: "int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Mixed values", args: [[7, 2, 9, 4]], expected: 7, hidden: false },
          { id: "c2", label: "All negative", args: [[-5, -1, -8]], expected: 7, hidden: false },
          { id: "c3", label: "Single item", args: [[42]], expected: 0, hidden: true },
          { id: "c4", label: "All equal", args: [[5, 5, 5]], expected: 0, hidden: true },
        ],
      },
    ],
  },

  "u2-boss": {
    id: "u2-boss",
    unitId: "u2",
    unitLabel: "02 · Arrays & Binary Search",
    title: "Coding Boss: Overflow-Safe Binary Search",
    subtitle: "Write halving boundaries without off-by-one bugs",
    xp: 50,
    vizId: "search",
    syntaxChecklist: [
      { sym: "int mid = lo + (hi - lo) / 2;", role: "Prevents signed 32-bit overflow vs (lo + hi) / 2" },
      { sym: "while (lo <= hi)", role: "Inclusive search interval [lo, hi]" },
      { sym: "return lo;", role: "Lower-bound insertion point when loop finishes" },
    ],
    tasks: [
      {
        taskId: "u2-t1",
        title: "Search Insert Position",
        difficulty: "Easy",
        prompt:
          "Given a strictly sorted `vector<int>& nums` and `target`, return its index if found. Otherwise return the index where `target` would be inserted in sorted order. Must run in O(log n).",
        examples: [
          { input: "nums = [1, 3, 5, 6], target = 5", output: "2" },
          { input: "nums = [1, 3, 5, 6], target = 2", output: "1" },
          { input: "nums = [1, 3, 5, 6], target = 7", output: "4" },
        ],
        constraints: ["1 <= nums.size() <= 10^4", "Strictly increasing elements"],
        starterCode: `int searchInsert(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        // Step 1: If nums[mid] == target return mid
        // Step 2: Else shift lo = mid + 1 or hi = mid - 1
        
    }
    return lo;
}`,
        solutionCode: `int searchInsert(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return lo;
}`,
        hint1: "Track `[lo, hi]`. When `nums[mid] < target`, all indices `<= mid` are too small, so `lo = mid + 1`.",
        hint2: "At loop exit without a match, `lo` always points to the first element `>= target` (or `nums.size()`).",
        harness: {
          mode: "function",
          fnName: "searchInsert",
          params: [
            { name: "nums", type: "vec_int" },
            { name: "target", type: "int" },
          ],
          returnType: "int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Exact match", args: [[1, 3, 5, 6], 5], expected: 2, hidden: false },
          { id: "c2", label: "Insert middle", args: [[1, 3, 5, 6], 2], expected: 1, hidden: false },
          { id: "c3", label: "Insert end", args: [[1, 3, 5, 6], 7], expected: 4, hidden: false },
          { id: "c4", label: "Insert front", args: [[2, 4, 8], 0], expected: 0, hidden: true },
        ],
      },
    ],
  },

  "u3-boss": {
    id: "u3-boss",
    unitId: "u3",
    unitLabel: "03 · Sorting Algorithms",
    title: "Coding Boss: Linear Merge Step",
    subtitle: "Write the two-finger zip routine at the heart of Merge Sort",
    xp: 50,
    vizId: "sorting",
    syntaxChecklist: [
      { sym: "out.reserve(a.size() + b.size())", role: "Pre-allocates exact capacity in O(1) reallocs" },
      { sym: "while (i < n && j < m)", role: "Compare heads and advance the smaller pointer" },
      { sym: "out.push_back(a[i++])", role: "Drain whichever sorted tail remains" },
    ],
    tasks: [
      {
        taskId: "u3-t1",
        title: "Merge Two Sorted Vectors",
        difficulty: "Easy",
        prompt:
          "Given two already-sorted vectors `a` and `b`, zip them into a single sorted `vector<int>` in O(n + m) time without calling `std::sort`.",
        examples: [
          { input: "a = [1, 4, 6], b = [2, 3, 7]", output: "[1, 2, 3, 4, 6, 7]" },
          { input: "a = [], b = [5, 9]", output: "[5, 9]" },
        ],
        constraints: ["0 <= a.size(), b.size() <= 10^4", "O(n + m) time"],
        starterCode: `vector<int> mergeSorted(vector<int>& a, vector<int>& b) {
    vector<int> out;
    out.reserve(a.size() + b.size());
    size_t i = 0, j = 0;
    // Step 1: While both i < a.size() and j < b.size(), push smaller item
    // Step 2: Drain remaining tail from a or b
    
    return out;
}`,
        solutionCode: `vector<int> mergeSorted(vector<int>& a, vector<int>& b) {
    vector<int> out;
    out.reserve(a.size() + b.size());
    size_t i = 0, j = 0;
    while (i < a.size() && j < b.size()) {
        if (a[i] <= b[j]) out.push_back(a[i++]);
        else out.push_back(b[j++]);
    }
    while (i < a.size()) out.push_back(a[i++]);
    while (j < b.size()) out.push_back(b[j++]);
    return out;
}`,
        hint1: "After the `while (i < a.size() && j < b.size())` loop finishes, at most one vector still has leftovers.",
        hint2: "Use `a[i] <= b[j]` (less-or-equal) to preserve stability when values tie.",
        harness: {
          mode: "function",
          fnName: "mergeSorted",
          params: [
            { name: "a", type: "vec_int" },
            { name: "b", type: "vec_int" },
          ],
          returnType: "vec_int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Interleaved", args: [[1, 4, 6], [2, 3, 7]], expected: [1, 2, 3, 4, 6, 7], hidden: false },
          { id: "c2", label: "One empty", args: [[], [5, 9]], expected: [5, 9], hidden: false },
          { id: "c3", label: "Duplicates", args: [[1, 2, 2], [2, 3]], expected: [1, 2, 2, 2, 3], hidden: true },
          { id: "c4", label: "Negatives", args: [[-5, 0], [-3, 2]], expected: [-5, -3, 0, 2], hidden: true },
        ],
      },
    ],
  },

  "u4-boss": {
    id: "u4-boss",
    unitId: "u4",
    unitLabel: "04 · Stack, Queue, Deque & Linked List",
    title: "Coding Boss: Balanced Brackets Stack",
    subtitle: "Enforce LIFO closing order using std::stack<char>",
    xp: 50,
    vizId: "stackqueue",
    syntaxChecklist: [
      { sym: "stack<char> st;", role: "LIFO container matching most recently opened bracket" },
      { sym: "st.empty() || st.top() != c", role: "Guard st.top() with !st.empty() before reading!" },
      { sym: "return st.empty();", role: "Ensure zero unclosed openers remain at the end" },
    ],
    tasks: [
      {
        taskId: "u4-t1",
        title: "Valid Parentheses Matcher",
        difficulty: "Easy",
        prompt:
          "Given a string `s` containing only `'('`, `')'`, `'{'`, `'}'`, `'['`, `']'`, return `true` if every opener closes in exact reverse order, else `false`.",
        examples: [
          { input: 's = "({[]})"', output: "true" },
          { input: 's = "(]"', output: "false" },
          { input: 's = "((("', output: "false" },
        ],
        constraints: ["1 <= s.size() <= 10^4", "Guard against calling .top() on an empty stack"],
        starterCode: `bool isValidBrackets(string s) {
    stack<char> st;
    for (char c : s) {
        // Step 1: If opener ('(', '{', '['), push matching closer
        // Step 2: Otherwise check !st.empty() && st.top() == c, then pop
        
    }
    return st.empty();
}`,
        solutionCode: `bool isValidBrackets(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '{') st.push('}');
        else if (c == '[') st.push(']');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}`,
        hint1: "Trick: whenever you read `'('`, push `')'` onto the stack so closing checks become `st.top() == c`.",
        hint2: "Always check `st.empty()` BEFORE calling `st.top()` to avoid undefined behavior.",
        harness: {
          mode: "function",
          fnName: "isValidBrackets",
          params: [{ name: "s", type: "string" }],
          returnType: "bool",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Nested", args: ["({[]})"], expected: true, hidden: false },
          { id: "c2", label: "Mismatch", args: ["(]"], expected: false, hidden: false },
          { id: "c3", label: "Unclosed", args: ["((("], expected: false, hidden: false },
          { id: "c4", label: "Closer first", args: [")("], expected: false, hidden: true },
          { id: "c5", label: "Sequential", args: ["()[]{}"], expected: true, hidden: true },
        ],
      },
    ],
  },

  "u5-boss": {
    id: "u5-boss",
    unitId: "u5",
    unitLabel: "05 · Trees & Binary Search Trees",
    title: "Coding Boss: Trees & BST Search",
    subtitle: "Write recursive TreeNode* depth and ordered BST lookup in C++17",
    xp: 60,
    vizId: "treebst",
    syntaxChecklist: [
      { sym: "if (!root) return ...;", role: "Null base case first before touching root->val or root->left" },
      { sym: "1 + max(maxDepth(root->left), maxDepth(root->right))", role: "Bottom-up postorder height" },
      { sym: "target < root->val ? root->left : root->right", role: "O(h) directed BST branch" },
    ],
    tasks: [
      {
        taskId: "u5-t1",
        title: "Task 1: Maximum Binary Tree Depth",
        difficulty: "Easy",
        prompt:
          "Given the root of a binary tree (`TreeNode*`), return its maximum depth (number of nodes along the longest root-to-leaf path). An empty tree has depth `0`.",
        examples: [
          { input: "root = [3, 9, 20, null, null, 15, 7]", output: "3" },
          { input: "root = []", output: "0" },
        ],
        constraints: ["TreeNode has members: val, left, right"],
        starterCode: `int maxDepth(TreeNode* root) {
    // Step 1: Base case — return 0 if root is nullptr
    // Step 2: Return 1 + max(left depth, right depth)
    
}`,
        solutionCode: `int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}`,
        hint1: "If `root == nullptr`, return `0` immediately.",
        hint2: "Return `1 + max(maxDepth(root->left), maxDepth(root->right));`.",
        harness: {
          mode: "function",
          fnName: "maxDepth",
          structKind: "tree_node",
          params: [{ name: "root", type: "tree_node" }],
          returnType: "int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Depth 3", args: [[3, 9, 20, null, null, 15, 7]], expected: 3, hidden: false },
          { id: "c2", label: "Empty", args: [[]], expected: 0, hidden: false },
          { id: "c3", label: "Skewed", args: [[1, 2, null, 3]], expected: 3, hidden: true },
          { id: "c4", label: "Single", args: [[42]], expected: 1, hidden: true },
        ],
      },
      {
        taskId: "u5-t2",
        title: "Task 2: BST Target Search",
        difficulty: "Easy",
        prompt:
          "Given a Binary Search Tree `TreeNode* root` and integer `target`, return `true` if `target` exists in the BST without exploring irrelevant subtrees.",
        examples: [
          { input: "root = [8, 3, 10, 1, 6], target = 6", output: "true" },
          { input: "root = [8, 3, 10, 1, 6], target = 5", output: "false" },
        ],
        constraints: ["BST invariant: left < root->val < right"],
        starterCode: `bool bstContains(TreeNode* root, int target) {
    while (root) {
        // Step 1: Return true if root->val == target
        // Step 2: Step left if target < root->val, else right
        
    }
    return false;
}`,
        solutionCode: `bool bstContains(TreeNode* root, int target) {
    while (root) {
        if (root->val == target) return true;
        root = target < root->val ? root->left : root->right;
    }
    return false;
}`,
        hint1: "Iterative `while (root)` uses O(1) stack space and is just 4 lines.",
        hint2: "Compare `target == root->val`; otherwise step `root = target < root->val ? root->left : root->right;`.",
        harness: {
          mode: "function",
          fnName: "bstContains",
          structKind: "tree_node",
          params: [
            { name: "root", type: "tree_node" },
            { name: "target", type: "int" },
          ],
          returnType: "bool",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Found leaf", args: [[8, 3, 10, 1, 6], 6], expected: true, hidden: false },
          { id: "c2", label: "Missing", args: [[8, 3, 10, 1, 6], 5], expected: false, hidden: false },
          { id: "c3", label: "Empty", args: [[], 10], expected: false, hidden: true },
          { id: "c4", label: "Root match", args: [[8, 3, 10], 8], expected: true, hidden: true },
        ],
      },
    ],
  },

  "u6-boss": {
    id: "u6-boss",
    unitId: "u6",
    unitLabel: "06 · Array Patterns",
    title: "Coding Boss: Two Pointers, Window & Kadane",
    subtitle: "Write Two-Pointer scanning, fixed O(1) Sliding Window, and Kadane's reset in C++17",
    xp: 55,
    vizId: "twopointer",
    syntaxChecklist: [
      { sym: "while (l < r)", role: "Two converging pointers moving inward in one pass" },
      { sym: "win += nums[i] - nums[i - k];", role: "Add newcomer on right, subtract leaver on left" },
      { sym: "cur = max(x, cur + x);", role: "Drop negative prefix streak automatically" },
    ],
    tasks: [
      {
        taskId: "u6-t0",
        title: "Task 1: Two-Pointer Sorted Pair Match",
        difficulty: "Easy",
        prompt:
          "Given a sorted `vector<int>& nums` and `target`, use two pointers (`l = 0`, `r = n - 1`) walking inward to return `true` if any pair sums to `target`, else `false` in O(n) time and O(1) space.",
        examples: [
          { input: "nums = [2, 7, 11, 15], target = 9", output: "true" },
          { input: "nums = [1, 4, 6, 10], target = 9", output: "false" },
        ],
        constraints: ["Sorted ascending input", "O(1) extra space"],
        starterCode: `bool hasSortedPair(vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l < r) {
        // Step 1: Compute sum = nums[l] + nums[r]
        // Step 2: Return true if == target, advance l if < target, else shrink r
        
    }
    return false;
}`,
        solutionCode: `bool hasSortedPair(vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l < r) {
        int s = nums[l] + nums[r];
        if (s == target) return true;
        if (s < target) ++l;
        else --r;
    }
    return false;
}`,
        hint1: "When `nums[l] + nums[r]` is too big, only moving `r--` can shrink the sum because the array is sorted.",
        hint2: "Compare `s == target`, then `if (s < target) ++l; else --r;` inside `while (l < r)`.",
        harness: {
          mode: "function",
          fnName: "hasSortedPair",
          params: [
            { name: "nums", type: "vec_int" },
            { name: "target", type: "int" },
          ],
          returnType: "bool",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Match $2 + $7", args: [[2, 7, 11, 15], 9], expected: true, hidden: false },
          { id: "c2", label: "No match", args: [[1, 4, 6, 10], 9], expected: false, hidden: false },
          { id: "c3", label: "Single item", args: [[5], 10], expected: false, hidden: true },
          { id: "c4", label: "Negatives", args: [[-8, -3, 1, 5], -2], expected: true, hidden: true },
        ],
      },
      {
        taskId: "u6-t1",
        title: "Task 2: Kadane's Maximum Subarray",
        difficulty: "Medium",
        prompt:
          "Given `vector<int>& nums` (length >= 1, may be all negative), find the contiguous non-empty subarray with the largest sum and return its sum in O(n).",
        examples: [
          { input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", output: "6" },
          { input: "nums = [-5, -2, -9]", output: "-2" },
        ],
        constraints: ["1 <= nums.size() <= 10^5", "Handles all-negative arrays cleanly"],
        starterCode: `int maxSubArray(vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    // Step 1: Loop from i = 1 to nums.size() - 1
    // Step 2: Update cur = max(nums[i], cur + nums[i]) and best = max(best, cur)
    
    return best;
}`,
        solutionCode: `int maxSubArray(vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); ++i) {
        cur = max(nums[i], cur + nums[i]);
        best = max(best, cur);
    }
    return best;
}`,
        hint1: "Start the loop at `i = 1` with `cur = nums[0]` and `best = nums[0]`.",
        hint2: "At each step: `cur = max(nums[i], cur + nums[i]); best = max(best, cur);`.",
        harness: {
          mode: "function",
          fnName: "maxSubArray",
          params: [{ name: "nums", type: "vec_int" }],
          returnType: "int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Classic", args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, hidden: false },
          { id: "c2", label: "All negative", args: [[-5, -2, -9]], expected: -2, hidden: false },
          { id: "c3", label: "Single", args: [[7]], expected: 7, hidden: true },
          { id: "c4", label: "All positive", args: [[1, 2, 3, 4]], expected: 10, hidden: true },
        ],
      },
      {
        taskId: "u6-t2",
        title: "Task 3: Maximum Fixed Window Sum (Size k)",
        difficulty: "Easy",
        prompt:
          "Given `vector<int>& nums` and window size `k` (`1 <= k <= nums.size()`), return the maximum sum of any contiguous subarray of exact length `k` in O(n).",
        examples: [
          { input: "nums = [2, 1, 5, 1, 3, 2], k = 3", output: "9" },
          { input: "nums = [-4, -1, -7, -2], k = 2", output: "-5" },
        ],
        constraints: ["1 <= k <= nums.size() <= 10^5", "Use O(1) sliding arithmetic"],
        starterCode: `int maxWindowSum(vector<int>& nums, int k) {
    int win = 0;
    for (int i = 0; i < k; ++i) win += nums[i];
    int best = win;
    // Step 1: Loop from i = k to nums.size() - 1
    // Step 2: Slide win += nums[i] - nums[i - k] and update best
    
    return best;
}`,
        solutionCode: `int maxWindowSum(vector<int>& nums, int k) {
    int win = 0;
    for (int i = 0; i < k; ++i) win += nums[i];
    int best = win;
    for (int i = k; i < (int)nums.size(); ++i) {
        win += nums[i] - nums[i - k];
        best = max(best, win);
    }
    return best;
}`,
        hint1: "Never initialize `best = 0` — negative arrays would falsely return 0!",
        hint2: "Slide right with `win += nums[i] - nums[i - k]; best = max(best, win);`.",
        harness: {
          mode: "function",
          fnName: "maxWindowSum",
          params: [
            { name: "nums", type: "vec_int" },
            { name: "k", type: "int" },
          ],
          returnType: "int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Window 3", args: [[2, 1, 5, 1, 3, 2], 3], expected: 9, hidden: false },
          { id: "c2", label: "Negatives", args: [[-4, -1, -7, -2], 2], expected: -5, hidden: false },
          { id: "c3", label: "Full array", args: [[3, 5, 2], 3], expected: 10, hidden: true },
          { id: "c4", label: "k = 1", args: [[9, 2, 14, 1], 1], expected: 14, hidden: true },
        ],
      },
    ],
  },

  "u7-boss": {
    id: "u7-boss",
    unitId: "u7",
    unitLabel: "07 · Linked List Pointer Surgery",
    title: "Coding Boss: Pointer Surgery",
    subtitle: "Reverse a singly linked list using three pointers without losing the tail",
    xp: 55,
    vizId: "advll",
    syntaxChecklist: [
      { sym: "ListNode* nxt = curr->next;", role: "Save the rest of the chain BEFORE reversing curr->next" },
      { sym: "curr->next = prev;", role: "Flip the pointer backward" },
      { sym: "prev = curr; curr = nxt;", role: "Advance both pointers one step forward" },
    ],
    tasks: [
      {
        taskId: "u7-t1",
        title: "Reverse Linked List In-Place",
        difficulty: "Easy",
        prompt:
          "Given the `head` of a singly linked list (`ListNode*`), reverse all `next` links in-place in O(n) time and O(1) space, and return the new head.",
        examples: [
          { input: "head = [1, 2, 3, 4, 5]", output: "[5, 4, 3, 2, 1]" },
          { input: "head = []", output: "[]" },
        ],
        constraints: ["O(1) extra space", "Do not allocate new ListNode objects"],
        starterCode: `ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while (curr) {
        // Step 1: Save ListNode* nxt = curr->next
        // Step 2: Flip curr->next = prev
        // Step 3: Advance prev = curr and curr = nxt
        
    }
    return prev;
}`,
        solutionCode: `ListNode* reverseList(ListNode* head) {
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
        hint1: "Three assignments inside `while (curr)`: save `curr->next`, point `curr->next = prev`, step `prev = curr; curr = nxt;`.",
        hint2: "When `curr` becomes `nullptr`, `prev` points to the former tail — our new head!",
        harness: {
          mode: "function",
          fnName: "reverseList",
          structKind: "list_node",
          params: [{ name: "head", type: "list_node" }],
          returnType: "list_node",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Five nodes", args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1], hidden: false },
          { id: "c2", label: "Two nodes", args: [[10, 20]], expected: [20, 10], hidden: false },
          { id: "c3", label: "Empty", args: [[]], expected: [], hidden: true },
          { id: "c4", label: "Single", args: [[99]], expected: [99], hidden: true },
        ],
      },
    ],
  },

  "u8-boss": {
    id: "u8-boss",
    unitId: "u8",
    unitLabel: "08 · Balanced Trees & Heaps",
    title: "Coding Boss: Min-Heap Kth Largest",
    subtitle: "Keep a size-k STL min-heap to stream the Kth largest item in O(n log k)",
    xp: 55,
    vizId: "heap",
    syntaxChecklist: [
      { sym: "priority_queue<int, vector<int>, greater<int>> pq;", role: "Min-heap where pq.top() is the smallest element" },
      { sym: "pq.push(x);", role: "O(log k) heap sift-up insert" },
      { sym: "if ((int)pq.size() > k) pq.pop();", role: "Evict smallest so top-k largest stay inside" },
    ],
    tasks: [
      {
        taskId: "u8-t1",
        title: "Kth Largest Element via Min-Heap",
        difficulty: "Medium",
        prompt:
          "Given `vector<int>& nums` and `int k` (`1 <= k <= nums.size()`), return the `k`-th largest element in sorted order (e.g., `k=1` is max). Maintain a min-heap of size at most `k`.",
        examples: [
          { input: "nums = [3, 2, 1, 5, 6, 4], k = 2", output: "5" },
          { input: "nums = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4", output: "4" },
        ],
        constraints: ["1 <= k <= nums.size() <= 10^4", "Duplicates count distinctly"],
        starterCode: `int kthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minPQ;
    for (int x : nums) {
        // Step 1: Push x into minPQ
        // Step 2: If minPQ.size() > k, pop the smallest item
        
    }
    return minPQ.top();
}`,
        solutionCode: `int kthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minPQ;
    for (int x : nums) {
        minPQ.push(x);
        if ((int)minPQ.size() > k) minPQ.pop();
    }
    return minPQ.top();
}`,
        hint1: "Why a min-heap for Kth LARGEST? Because whenever size hits `k+1`, popping `minPQ.top()` throws out the weakest candidate, leaving the top `k` strongest.",
        hint2: "The smallest of the top `k` largest elements (`minPQ.top()`) IS the Kth largest!",
        harness: {
          mode: "function",
          fnName: "kthLargest",
          params: [
            { name: "nums", type: "vec_int" },
            { name: "k", type: "int" },
          ],
          returnType: "int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "k=2", args: [[3, 2, 1, 5, 6, 4], 2], expected: 5, hidden: false },
          { id: "c2", label: "Duplicates", args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4, hidden: false },
          { id: "c3", label: "k=1 max", args: [[-10, -3, -20], 1], expected: -3, hidden: true },
          { id: "c4", label: "k=n min", args: [[7, 2, 9], 3], expected: 2, hidden: true },
        ],
      },
    ],
  },

  "u9-boss": {
    id: "u9-boss",
    unitId: "u9",
    unitLabel: "09 · Hash Map, Hash Set & Graphs",
    title: "Coding Boss: Hash Map Two Sum",
    subtitle: "Pair unordered_map complement lookup with O(1) index tracking",
    xp: 55,
    vizId: "hashing",
    syntaxChecklist: [
      { sym: "unordered_map<int, int> seen;", role: "Maps value -> index in O(1) expected time" },
      { sym: "if (seen.count(need))", role: "Safe lookup before inserting duplicate keys" },
      { sym: "return {seen[need], i};", role: "Brace-construct vector<int> directly" },
    ],
    tasks: [
      {
        taskId: "u9-t1",
        title: "Two Sum (Return Exact Indices)",
        difficulty: "Easy",
        prompt:
          "Given `vector<int>& nums` and `target`, return indices `{i, j}` (`i < j`) such that `nums[i] + nums[j] == target` in O(n) time.",
        examples: [
          { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]" },
          { input: "nums = [3, 2, 4], target = 6", output: "[1, 2]" },
        ],
        constraints: ["Exactly one valid answer exists"],
        starterCode: `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); ++i) {
        // Step 1: Compute need = target - nums[i]
        // Step 2: If seen.count(need), return {seen[need], i}; else seen[nums[i]] = i
        
    }
    return {};
}`,
        solutionCode: `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); ++i) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}`,
        hint1: "Using `seen.count(need)` avoids accidentally inserting `need` with default value `0`!",
        hint2: "Return `{seen[need], i}` as soon as a complement hits.",
        harness: {
          mode: "function",
          fnName: "twoSum",
          params: [
            { name: "nums", type: "vec_int" },
            { name: "target", type: "int" },
          ],
          returnType: "vec_int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Front match", args: [[2, 7, 11, 15], 9], expected: [0, 1], hidden: false },
          { id: "c2", label: "Middle match", args: [[3, 2, 4], 6], expected: [1, 2], hidden: false },
          { id: "c3", label: "Same value", args: [[3, 3], 6], expected: [0, 1], hidden: true },
          { id: "c4", label: "Negative", args: [[-3, 4, 3, 90], 0], expected: [0, 2], hidden: true },
        ],
      },
    ],
  },

  "u10-boss": {
    id: "u10-boss",
    unitId: "u10",
    unitLabel: "10 · Graph Algorithms",
    title: "Coding Boss: BFS Shortest Path",
    subtitle: "Build an adjacency list from edges and compute minimum unweighted hops",
    xp: 75,
    vizId: "graphalgo",
    syntaxChecklist: [
      { sym: "vector<vector<int>> adj(n);", role: "Adjacency list for n nodes labeled 0..n-1" },
      { sym: "vector<int> dist(n, -1);", role: "-1 tracks unvisited nodes AND stores distance!" },
      { sym: "queue<int> q;", role: "FIFO frontier guaranteeing shortest unweighted distance" },
    ],
    tasks: [
      {
        taskId: "u10-t1",
        title: "Unweighted Shortest Path (BFS)",
        difficulty: "Medium",
        prompt:
          "Given `n` vertices (`0..n-1`), undirected `edges` (`[u, v]`), `src`, and `dst`, build an adjacency list and return the shortest number of edges from `src` to `dst` (or `-1` if unreachable).",
        examples: [
          { input: "n = 5, edges = [[0,1],[1,2],[0,3],[3,4],[2,4]], src = 0, dst = 4", output: "2" },
          { input: "n = 4, edges = [[0,1],[2,3]], src = 0, dst = 3", output: "-1" },
        ],
        constraints: ["1 <= n <= 10^4", "Return 0 if src == dst"],
        starterCode: `int shortestPath(int n, vector<vector<int>>& edges, int src, int dst) {
    if (src == dst) return 0;
    vector<vector<int>> adj(n);
    for (const auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }
    vector<int> dist(n, -1);
    queue<int> q;
    // Step 1: Set dist[src] = 0 and push src into queue q
    // Step 2: Pop front node u, explore neighbors v, update dist[v] = dist[u] + 1
    
    return -1;
}`,
        solutionCode: `int shortestPath(int n, vector<vector<int>>& edges, int src, int dst) {
    if (src == dst) return 0;
    vector<vector<int>> adj(n);
    for (const auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }
    vector<int> dist(n, -1);
    queue<int> q;
    dist[src] = 0;
    q.push(src);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                if (v == dst) return dist[v];
                q.push(v);
            }
        }
    }
    return -1;
}`,
        hint1: "Mark `dist[v] = dist[u] + 1` AT THE MOMENT you push `v` onto the queue (not when popping) so nodes never get queued twice.",
        hint2: "If `v == dst`, you can immediately `return dist[v];`.",
        harness: {
          mode: "function",
          fnName: "shortestPath",
          params: [
            { name: "n", type: "int" },
            { name: "edges", type: "vec_vec_int" },
            { name: "src", type: "int" },
            { name: "dst", type: "int" },
          ],
          returnType: "int",
          compare: "exact",
        },
        tests: [
          {
            id: "c1",
            label: "2 hops",
            args: [5, [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4]], 0, 4],
            expected: 2,
            hidden: false,
          },
          {
            id: "c2",
            label: "Disconnected",
            args: [4, [[0, 1], [2, 3]], 0, 3],
            expected: -1,
            hidden: false,
          },
          {
            id: "c3",
            label: "Same node",
            args: [3, [[0, 1]], 1, 1],
            expected: 0,
            hidden: true,
          },
          {
            id: "c4",
            label: "3 hops",
            args: [5, [[0, 1], [1, 2], [2, 3], [0, 4]], 4, 3],
            expected: 4,
            hidden: true,
          },
        ],
      },
    ],
  },

  "u11-boss": {
    id: "u11-boss",
    unitId: "u11",
    unitLabel: "11 · Systems Data Structures",
    title: "Coding Boss: Trie & LRU Cache",
    subtitle: "Build a lowercase Trie prefix tree and an O(1) LRU Cache from scratch",
    xp: 80,
    vizId: "trie",
    syntaxChecklist: [
      { sym: "TrieNode* ch[26] = {}; bool end = false;", role: "Fixed lowercase branching array + word end marker" },
      { sym: "list<pair<int, int>> order;", role: "Doubly linked list holding {key, value} from MRU front to LRU back" },
      { sym: "order.splice(order.begin(), order, it);", role: "Move existing node to front in strict O(1)" },
    ],
    tasks: [
      {
        taskId: "u11-t1",
        title: "Task 1: Implement Trie (Prefix Tree)",
        difficulty: "Medium",
        prompt:
          "Implement `class Trie` supporting `insert(string word)`, `search(string word)` (full inserted word only), and `startsWith(string prefix)` for lowercase `'a'..'z'` strings.",
        examples: [
          { input: 'insert("apple"), search("apple"), search("app"), startsWith("app")', output: "[null, true, false, true]" },
          { input: 'insert("app"), search("app")', output: "[null, true]" },
        ],
        constraints: ["1 <= word.length <= 2000", "Only lowercase English letters"],
        starterCode: `class Trie {
    struct Node {
        Node* ch[26] = {};
        bool isEnd = false;
    };
    Node* root = new Node();
public:
    void insert(string word) {
        // Step 1: Walk char by char from root, allocating Node when missing
        // Step 2: Mark cur->isEnd = true at the final character
        
    }
    bool search(string word) {
        // Walk characters and return true only if node exists AND isEnd is true
        return false;
    }
    bool startsWith(string prefix) {
        // Walk characters and return true if the full prefix path exists
        return false;
    }
};`,
        solutionCode: `class Trie {
    struct Node {
        Node* ch[26] = {};
        bool isEnd = false;
    };
    Node* root = new Node();
    Node* walk(const string& s) {
        Node* cur = root;
        for (char c : s) {
            int i = c - 'a';
            if (!cur->ch[i]) return nullptr;
            cur = cur->ch[i];
        }
        return cur;
    }
public:
    void insert(string word) {
        Node* cur = root;
        for (char c : word) {
            int i = c - 'a';
            if (!cur->ch[i]) cur->ch[i] = new Node();
            cur = cur->ch[i];
        }
        cur->isEnd = true;
    }
    bool search(string word) {
        Node* nd = walk(word);
        return nd && nd->isEnd;
    }
    bool startsWith(string prefix) {
        return walk(prefix) != nullptr;
    }
};`,
        hint1: "Share one helper `Node* walk(const string& s)` between `search` and `startsWith` so you don't duplicate the traversal loop.",
        hint2: "`search(word)` checks `nd && nd->isEnd`, while `startsWith(prefix)` just checks `nd != nullptr`.",
        harness: {
          mode: "class_ops",
          className: "Trie",
          methods: { insert: "void", search: "bool", startsWith: "bool" },
          compare: "exact",
        },
        tests: [
          {
            id: "c1",
            label: "Apple / App",
            ops: ["Trie", "insert", "search", "search", "startsWith", "insert", "search"],
            args: [[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]],
            expected: [null, null, true, false, true, null, true],
            hidden: false,
          },
          {
            id: "c2",
            label: "Missing prefix",
            ops: ["Trie", "insert", "startsWith", "search"],
            args: [[], ["cat"], ["do"], ["cat"]],
            expected: [null, null, false, true],
            hidden: true,
          },
        ],
      },
      {
        taskId: "u11-t2",
        title: "Task 2: Implement O(1) LRU Cache",
        difficulty: "Medium",
        prompt:
          "Design `class LRUCache(int capacity)` with O(1) `get(int key)` (returns `-1` if absent, otherwise promotes to most-recent) and O(1) `put(int key, int value)` (updates/inserts at front and evicts the least-recently-used key when capacity is exceeded).",
        examples: [
          { input: "LRUCache(2), put(1,1), put(2,2), get(1), put(3,3), get(2)", output: "[null, null, null, 1, null, -1]" },
        ],
        constraints: ["1 <= capacity <= 3000", "Strict O(1) average per get and put"],
        starterCode: `class LRUCache {
    int cap;
    list<pair<int, int>> order;
    unordered_map<int, list<pair<int, int>>::iterator> mp;
public:
    LRUCache(int capacity) : cap(capacity) {}
    int get(int key) {
        // Step 1: Look up key in mp; return -1 if missing
        // Step 2: Move item to front of order via splice, then return value
        return -1;
    }
    void put(int key, int value) {
        // Step 1: If key exists, update value and splice to front
        // Step 2: Else evict order.back() if at capacity, then emplace_front
        
    }
};`,
        solutionCode: `class LRUCache {
    int cap;
    list<pair<int, int>> order;
    unordered_map<int, list<pair<int, int>>::iterator> mp;
public:
    LRUCache(int capacity) : cap(capacity) {}
    int get(int key) {
        auto it = mp.find(key);
        if (it == mp.end()) return -1;
        order.splice(order.begin(), order, it->second);
        return it->second->second;
    }
    void put(int key, int value) {
        auto it = mp.find(key);
        if (it != mp.end()) {
            it->second->second = value;
            order.splice(order.begin(), order, it->second);
            return;
        }
        if ((int)order.size() == cap) {
            mp.erase(order.back().first);
            order.pop_back();
        }
        order.emplace_front(key, value);
        mp[key] = order.begin();
    }
};`,
        hint1: "Store `{key, value}` pairs in `order` so when evicting `order.back()`, you still know its `key` (`order.back().first`) to erase from `mp`!",
        hint2: "Use `order.splice(order.begin(), order, it->second);` so iterators stored in `mp` remain valid in O(1).",
        harness: {
          mode: "class_ops",
          className: "LRUCache",
          methods: { get: "int", put: "void" },
          compare: "exact",
        },
        tests: [
          {
            id: "c1",
            label: "Eviction trace",
            ops: ["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"],
            args: [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]],
            expected: [null, null, null, 1, null, -1, null, -1, 3, 4],
            hidden: false,
          },
          {
            id: "c2",
            label: "Overwrite refreshes",
            ops: ["LRUCache", "put", "put", "put", "put", "get", "get"],
            args: [[2], [1, 10], [2, 20], [1, 15], [3, 30], [2], [1]],
            expected: [null, null, null, null, null, -1, 15],
            hidden: true,
          },
        ],
      },
    ],
  },
};

/**
 * 2-Module Synthesis Checkpoint Coding Labs:
 * Appears on the DSA path after finishing pairs of modules so learners synthesize concepts in real C++.
 */
export const MULTI_MODULE_CAPSTONES = [
  {
    id: "cap-dsa1-12",
    afterUnitId: "u2",
    sectionId: "dsa1",
    requiresUnits: ["u1", "u2"],
    badge: "Units 1–2 Checkpoint",
    title: "Units 1–2 Synthesis: First & Last Target Index",
    subtitle: "Combine O(log n) analysis with dual boundary binary search",
    xp: 60,
    vizId: "search",
    codingLabId: "cap-dsa1-12",
    syntaxChecklist: [
      { sym: "int findBound(nums, target, bool first)", role: "Reuse one parameterized binary search helper instead of duplicating loops" },
      { sym: "if (nums[mid] == target) { ans = mid; ... }", role: "Keep shrinking left (hi = mid - 1) or right (lo = mid + 1) after hitting target!" },
    ],
    tasks: [
      {
        taskId: "cap12-t1",
        title: "First & Last Position in Sorted Array",
        difficulty: "Medium",
        prompt:
          "Given sorted `nums` and `target`, return `{firstIndex, lastIndex}` of `target` in `nums`, or `{-1, -1}` if absent. Must run in O(log n) worst-case time (scanning linearly after finding one match degrades to O(n)!).",
        examples: [
          { input: "nums = [5, 7, 7, 8, 8, 10], target = 8", output: "[3, 4]" },
          { input: "nums = [5, 7, 7, 8, 8, 10], target = 6", output: "[-1, -1]" },
        ],
        constraints: ["0 <= nums.size() <= 10^5", "Strict O(log n) binary search"],
        starterCode: `vector<int> searchRange(vector<int>& nums, int target) {
    auto bound = [&](bool findFirst) {
        int lo = 0, hi = (int)nums.size() - 1, ans = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            // Record match and continue searching left or right
            
        }
        return ans;
    };
    return {bound(true), bound(false)};
}`,
        solutionCode: `vector<int> searchRange(vector<int>& nums, int target) {
    auto bound = [&](bool findFirst) {
        int lo = 0, hi = (int)nums.size() - 1, ans = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) {
                ans = mid;
                if (findFirst) hi = mid - 1;
                else lo = mid + 1;
            } else if (nums[mid] < target) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return ans;
    };
    return {bound(true), bound(false)};
}`,
        hint1: "Do not break out when `nums[mid] == target`! Save `ans = mid;` and keep tightening `hi` (for first) or `lo` (for last).",
        hint2: "Use a lambda `auto bound = [&](bool findFirst)` so both searches share one clean loop.",
        harness: {
          mode: "function",
          fnName: "searchRange",
          params: [
            { name: "nums", type: "vec_int" },
            { name: "target", type: "int" },
          ],
          returnType: "vec_int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Range", args: [[5, 7, 7, 8, 8, 10], 8], expected: [3, 4], hidden: false },
          { id: "c2", label: "Missing", args: [[5, 7, 7, 8, 8, 10], 6], expected: [-1, -1], hidden: false },
          { id: "c3", label: "Empty", args: [[], 0], expected: [-1, -1], hidden: true },
          { id: "c4", label: "All same", args: [[4, 4, 4, 4], 4], expected: [0, 3], hidden: true },
        ],
      },
    ],
  },
  {
    id: "cap-dsa1-34",
    afterUnitId: "u4",
    sectionId: "dsa1",
    requiresUnits: ["u3", "u4"],
    badge: "Units 3–4 Checkpoint",
    title: "Units 3–4 Synthesis: Monotonic Stack Wait Days",
    subtitle: "Maintain descending temperatures via stack indices in O(n)",
    xp: 60,
    vizId: "stackqueue",
    codingLabId: "cap-dsa1-34",
    syntaxChecklist: [
      { sym: "stack<int> st;", role: "Store INDICES (not values!) so wait days = i - idx" },
      { sym: "while (!st.empty() && temps[i] > temps[st.top()])", role: "Resolve all cooler waiting days in amortized O(1) each" },
    ],
    tasks: [
      {
        taskId: "cap34-t1",
        title: "Daily Temperatures",
        difficulty: "Medium",
        prompt:
          "Given daily temperatures `temps`, return an array `ans` where `ans[i]` is how many days after day `i` a strictly warmer temperature occurs (or `0` if none).",
        examples: [
          { input: "temps = [73, 74, 75, 71, 69, 72, 76, 73]", output: "[1, 1, 4, 2, 1, 1, 0, 0]" },
          { input: "temps = [30, 40, 50, 60]", output: "[1, 1, 1, 0]" },
        ],
        constraints: ["1 <= temps.size() <= 10^4", "O(n) amortized stack sweep"],
        starterCode: `vector<int> dailyTemperatures(vector<int>& temps) {
    int n = (int)temps.size();
    vector<int> ans(n, 0);
    stack<int> st; // indices of unresolved cooler days
    for (int i = 0; i < n; ++i) {
        // Pop while temps[i] > temps[st.top()], set ans[idx] = i - idx
        
        st.push(i);
    }
    return ans;
}`,
        solutionCode: `vector<int> dailyTemperatures(vector<int>& temps) {
    int n = (int)temps.size();
    vector<int> ans(n, 0);
    stack<int> st;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && temps[i] > temps[st.top()]) {
            int idx = st.top();
            st.pop();
            ans[idx] = i - idx;
        }
        st.push(i);
    }
    return ans;
}`,
        hint1: "Store array indices `i` inside `st`, not raw temperature values, so you can compute `i - idx` directly.",
        hint2: "Every index is pushed once and popped at most once -> guaranteed O(n) total time.",
        harness: {
          mode: "function",
          fnName: "dailyTemperatures",
          params: [{ name: "temps", type: "vec_int" }],
          returnType: "vec_int",
          compare: "exact",
        },
        tests: [
          {
            id: "c1",
            label: "Standard",
            args: [[73, 74, 75, 71, 69, 72, 76, 73]],
            expected: [1, 1, 4, 2, 1, 1, 0, 0],
            hidden: false,
          },
          { id: "c2", label: "Rising", args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0], hidden: false },
          { id: "c3", label: "Falling", args: [[60, 50, 40]], expected: [0, 0, 0], hidden: true },
          { id: "c4", label: "Equal", args: [[50, 50, 51]], expected: [2, 1, 0], hidden: true },
        ],
      },
    ],
  },
  {
    id: "cap-dsa2-67",
    afterUnitId: "u7",
    sectionId: "dsa2",
    requiresUnits: ["u6", "u7"],
    badge: "Modules I–II Checkpoint",
    title: "Modules I–II Synthesis: Remove Nth Node From End",
    subtitle: "Fuse fixed-gap two pointers (Module I) with dummy node splicing (Module II)",
    xp: 65,
    vizId: "advll",
    codingLabId: "cap-dsa2-67",
    syntaxChecklist: [
      { sym: "ListNode dummy(0, head);", role: "Stack-allocated sentinel removes head-deletion edge cases" },
      { sym: "for (int i = 0; i <= n; ++i) fast = fast->next;", role: "n+1 gap stops slow right BEFORE the target node" },
      { sym: "slow->next = slow->next->next;", role: "Splice target node cleanly in one pass" },
    ],
    tasks: [
      {
        taskId: "cap67-t1",
        title: "Remove Nth Node From End (One Pass)",
        difficulty: "Medium",
        prompt:
          "Given the `head` of a linked list and integer `n` (`1 <= n <= length`), remove the `n`-th node from the END in ONE pass and return the updated list head.",
        examples: [
          { input: "head = [1, 2, 3, 4, 5], n = 2", output: "[1, 2, 3, 5]" },
          { input: "head = [1], n = 1", output: "[]" },
        ],
        constraints: ["1 <= n <= list length", "Single traversal using a dummy node"],
        starterCode: `ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0, head);
    ListNode *slow = &dummy, *fast = &dummy;
    // Advance fast by n + 1 steps, then move slow & fast together
    
    return dummy.next;
}`,
        solutionCode: `ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0, head);
    ListNode *slow = &dummy, *fast = &dummy;
    for (int i = 0; i <= n; ++i) fast = fast->next;
    while (fast) {
        slow = slow->next;
        fast = fast->next;
    }
    slow->next = slow->next->next;
    return dummy.next;
}`,
        hint1: "Attach `ListNode dummy(0, head)` so removing the head (`n == length`) needs zero `if` branches.",
        hint2: "Giving `fast` an `n + 1` step head start from `&dummy` parks `slow` right before the node to delete when `fast` reaches `nullptr`.",
        harness: {
          mode: "function",
          fnName: "removeNthFromEnd",
          structKind: "list_node",
          params: [
            { name: "head", type: "list_node" },
            { name: "n", type: "int" },
          ],
          returnType: "list_node",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Remove 2nd from end", args: [[1, 2, 3, 4, 5], 2], expected: [1, 2, 3, 5], hidden: false },
          { id: "c2", label: "Remove only node", args: [[1], 1], expected: [], hidden: false },
          { id: "c3", label: "Remove head", args: [[10, 20], 2], expected: [20], hidden: true },
          { id: "c4", label: "Remove tail", args: [[10, 20], 1], expected: [10], hidden: true },
        ],
      },
    ],
  },
  {
    id: "cap-dsa2-89",
    afterUnitId: "u9",
    sectionId: "dsa2",
    requiresUnits: ["u8", "u9"],
    badge: "Modules III–IV Checkpoint",
    title: "Modules III–IV Synthesis: Top K Frequent Elements",
    subtitle: "Fuse unordered_map frequency counting (Module IV) with a size-k min-heap (Module III)",
    xp: 65,
    vizId: "heap",
    codingLabId: "cap-dsa2-89",
    syntaxChecklist: [
      { sym: "unordered_map<int, int> freq;", role: "Count occurrences in O(n)" },
      { sym: "priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;", role: "Sort pairs by {count, value} to evict lowest frequency" },
      { sym: "for (auto& [val, cnt] : freq)", role: "C++17 structured bindings!" },
    ],
    tasks: [
      {
        taskId: "cap89-t1",
        title: "Top K Frequent Elements",
        difficulty: "Medium",
        prompt:
          "Given `vector<int>& nums` and `int k`, return the `k` most frequent elements (any order accepted). Combine an `unordered_map` and a `priority_queue` for O(n log k) speed.",
        examples: [
          { input: "nums = [1, 1, 1, 2, 2, 3], k = 2", output: "[1, 2]" },
          { input: "nums = [4, 4, 4, 6, 6, 7], k = 1", output: "[4]" },
        ],
        constraints: ["1 <= k <= distinct elements <= 10^4", "Unique answer guaranteed"],
        starterCode: `vector<int> topKFrequent(vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    for (int x : nums) freq[x]++;
    using P = pair<int, int>; // {count, val}
    priority_queue<P, vector<P>, greater<P>> pq;
    // Keep top k frequent pairs in min-heap, then extract values
    
    vector<int> res;
    return res;
}`,
        solutionCode: `vector<int> topKFrequent(vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    for (int x : nums) freq[x]++;
    using P = pair<int, int>;
    priority_queue<P, vector<P>, greater<P>> pq;
    for (const auto& [val, cnt] : freq) {
        pq.push({cnt, val});
        if ((int)pq.size() > k) pq.pop();
    }
    vector<int> res;
    while (!pq.empty()) {
        res.push_back(pq.top().second);
        pq.pop();
    }
    return res;
}`,
        hint1: "Store `{cnt, val}` (count FIRST!) in the min-heap so `greater<P>` compares frequencies, not values.",
        hint2: "Using C++17 `for (const auto& [val, cnt] : freq)` keeps your loop super readable.",
        harness: {
          mode: "function",
          fnName: "topKFrequent",
          params: [
            { name: "nums", type: "vec_int" },
            { name: "k", type: "int" },
          ],
          returnType: "vec_int",
          compare: "unordered",
        },
        tests: [
          { id: "c1", label: "Top 2", args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2], hidden: false },
          { id: "c2", label: "Top 1", args: [[4, 4, 4, 6, 6, 7], 1], expected: [4], hidden: false },
          { id: "c3", label: "Negatives", args: [[-1, -1, 5, 5, 5, 2], 2], expected: [-1, 5], hidden: true },
          { id: "c4", label: "Single", args: [[9], 1], expected: [9], hidden: true },
        ],
      },
    ],
  },
  {
    id: "cap-dsa2-1011",
    afterUnitId: "u11",
    sectionId: "dsa2",
    requiresUnits: ["u10", "u11"],
    badge: "Modules 10–11 Checkpoint",
    title: "Graphs & Systems Synthesis: Disjoint Set Components",
    subtitle: "Count connected components in O(E α(n)) using Union-Find with Path Compression",
    xp: 75,
    vizId: "unionfind",
    codingLabId: "cap-dsa2-1011",
    syntaxChecklist: [
      { sym: "iota(parent.begin(), parent.end(), 0);", role: "Initialize parent[i] = i cleanly in one STL call" },
      { sym: "return p[x] == x ? x : (p[x] = find(p[x]));", role: "Recursive Path Compression flattens trees during lookups" },
    ],
    tasks: [
      {
        taskId: "cap1011-t1",
        title: "Connected Components via Union-Find",
        difficulty: "Medium",
        prompt:
          "Given `n` vertices (`0..n-1`) and undirected `edges` (`[u, v]`), use Disjoint Set (Union-Find) to count how many separate connected components remain.",
        examples: [
          { input: "n = 5, edges = [[0, 1], [1, 2], [3, 4]]", output: "2" },
          { input: "n = 5, edges = [[0, 1], [1, 2], [2, 3], [3, 4]]", output: "1" },
        ],
        constraints: ["1 <= n <= 2000", "Use Union-Find (start with comps = n and decrement on each successful merge)"],
        starterCode: `int countComponents(int n, vector<vector<int>>& edges) {
    vector<int> p(n), r(n, 0);
    iota(p.begin(), p.end(), 0);
    // Write path-compressing find(x) and unite(a, b) decrementing comps
    int comps = n;
    
    return comps;
}`,
        solutionCode: `int countComponents(int n, vector<vector<int>>& edges) {
    vector<int> p(n), r(n, 0);
    iota(p.begin(), p.end(), 0);
    auto find = [&](auto& self, int x) -> int {
        return p[x] == x ? x : (p[x] = self(self, p[x]));
    };
    int comps = n;
    for (const auto& e : edges) {
        int a = find(find, e[0]), b = find(find, e[1]);
        if (a != b) {
            if (r[a] < r[b]) swap(a, b);
            p[b] = a;
            if (r[a] == r[b]) r[a]++;
            comps--;
        }
    }
    return comps;
}`,
        hint1: "Start with `int comps = n;`. Every time `find(u) != find(v)`, uniting them reduces `comps` by `1`.",
        hint2: "Use `auto find = [&](auto& self, int x) -> int` for clean recursive C++17 lambda Path Compression.",
        harness: {
          mode: "function",
          fnName: "countComponents",
          params: [
            { name: "n", type: "int" },
            { name: "edges", type: "vec_vec_int" },
          ],
          returnType: "int",
          compare: "exact",
        },
        tests: [
          { id: "c1", label: "Two components", args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2, hidden: false },
          { id: "c2", label: "Single tree", args: [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], expected: 1, hidden: false },
          { id: "c3", label: "All isolated", args: [4, []], expected: 4, hidden: true },
          { id: "c4", label: "Cycle edge", args: [4, [[0, 1], [1, 2], [0, 2]]], expected: 2, hidden: true },
        ],
      },
    ],
  },
];

export const ALL_CODING_BOSS_MAP = {
  ...MODULE_BOSS_LABS,
  ...Object.fromEntries(MULTI_MODULE_CAPSTONES.map((c) => [c.id, c])),
};

export const CPP_SIMULATION_PRESETS = [
  {
    id: "sim-two-pointers",
    title: "Two Pointers Target Sum",
    category: "Module I",
    summary: "Watch L and R converge across a sorted vector via SIM_PTRS.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> nums = {2, 4, 7, 11, 15};
    int target = 18;
    int l = 0, r = (int)nums.size() - 1;

    SIM_PTRS("nums", nums, {{"L", l}, {"R", r}}, {l, r}, "Start at both ends of sorted array");
    while (l < r) {
        int sum = nums[l] + nums[r];
        TRACE(l, r, sum, target);
        if (sum == target) {
            SIM_PTRS("nums", nums, {{"L", l}, {"R", r}}, {l, r}, "Exact target matched! Return {l, r}");
            cout << "Pair indices: [" << l << ", " << r << "]\\n";
            break;
        }
        if (sum < target) {
            l++;
            SIM_PTRS("nums", nums, {{"L", l}, {"R", r}}, {l, r}, "Sum too small -> advance L rightward");
        } else {
            r--;
            SIM_PTRS("nums", nums, {{"L", l}, {"R", r}}, {l, r}, "Sum too large -> step R leftward");
        }
    }
    return 0;
}`,
  },
  {
    id: "sim-binary-search",
    title: "Binary Search Halving",
    category: "Unit 2",
    summary: "Visualize lo, mid, and hi halving the search window on every check.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a = {3, 8, 12, 19, 25, 31, 44, 52};
    int target = 31;
    int lo = 0, hi = (int)a.size() - 1;

    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        SIM_PTRS("sorted", a, {{"lo", lo}, {"mid", mid}, {"hi", hi}}, {mid}, "Check middle locker");
        TRACE(lo, mid, hi);
        if (a[mid] == target) {
            cout << "Found " << target << " at index " << mid << "\\n";
            SIM_STEP("Target found at mid!");
            break;
        }
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return 0;
}`,
  },
  {
    id: "sim-insertion-sort",
    title: "Insertion Sort Shifts",
    category: "Unit 3",
    summary: "See each element shift right as the key slides into sorted order.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a = {9, 4, 7, 2, 5};
    SIM_ARRAY("arr", a, {}, "Unsorted input array");

    for (int i = 1; i < (int)a.size(); ++i) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            SIM_ARRAY("arr", a, {j, j + 1}, "Shift larger neighbor right");
            j--;
        }
        a[j + 1] = key;
        SIM_PTRS("arr", a, {{"placed", j + 1}}, {j + 1}, "Inserted key into sorted prefix");
    }

    for (int x : a) cout << x << " ";
    cout << "\\n";
    return 0;
}`,
  },
  {
    id: "sim-stack-queue",
    title: "Stack & Queue LIFO vs FIFO",
    category: "Unit 4",
    summary: "Compare std::stack LIFO pop order against std::queue FIFO service.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    stack<int> st;
    queue<int> q;
    for (int x : {10, 20, 30}) {
        st.push(x);
        q.push(x);
        SIM_STACK("stack", st, "Pushed onto stack top");
        SIM_QUEUE("queue", q, "Enqueued at back of line");
    }
    cout << "Stack top = " << st.top() << ", Queue front = " << q.front() << "\\n";
    st.pop();
    q.pop();
    SIM_STACK("stack", st, "After st.pop() -> top removed");
    SIM_QUEUE("queue", q, "After q.pop() -> oldest front removed");
    return 0;
}`,
  },
  {
    id: "sim-linked-list",
    title: "Linked List Reversal & Cycle Guard",
    category: "Module II",
    summary: "Trace pointer rewiring step-by-step with SIM_LIST.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v, ListNode* n = nullptr) : val(v), next(n) {}
};

int main() {
    auto* head = new ListNode(1, new ListNode(2, new ListNode(3, new ListNode(4))));
    SIM_LIST("original", head, 0, "Initial 4-node singly linked list");

    ListNode *prev = nullptr, *curr = head;
    while (curr) {
        auto* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
        SIM_LIST("reversed_prefix", prev, 0, "Flipped one link onto reversed prefix");
    }

    cout << "New head val: " << prev->val << "\\n";
    return 0;
}`,
  },
  {
    id: "sim-bst-insert",
    title: "BST Insertion & Inorder Walk",
    category: "Module III",
    summary: "Watch a Binary Search Tree grow node-by-node via SIM_TREE.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}
};

TreeNode* insertBST(TreeNode* root, int v) {
    if (!root) return new TreeNode(v);
    if (v < root->val) root->left = insertBST(root->left, v);
    else root->right = insertBST(root->right, v);
    return root;
}

int main() {
    TreeNode* root = nullptr;
    for (int v : {10, 5, 15, 3, 7, 12, 18}) {
        root = insertBST(root, v);
        SIM_TREE("bst", root, v, "Inserted node into BST");
    }
    cout << "BST built with root " << root->val << "\\n";
    return 0;
}`,
  },
  {
    id: "sim-hash-map",
    title: "Hash Map Complement Lookup",
    category: "Module IV",
    summary: "Inspect unordered_map buckets updating live on every element.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> nums = {4, 1, 7, 5, 2};
    int target = 9;
    unordered_map<int, int> seen;

    for (int i = 0; i < (int)nums.size(); ++i) {
        int need = target - nums[i];
        TRACE(i, need);
        if (seen.count(need)) {
            SIM_MAP("seen", seen, "Complement found in map!");
            cout << "Found pair: [" << seen[need] << ", " << i << "]\\n";
            break;
        }
        seen[nums[i]] = i;
        SIM_MAP("seen", seen, "Stored value -> index in unordered_map");
    }
    return 0;
}`,
  },
  {
    id: "sim-graph-bfs",
    title: "Graph BFS Layer Wave",
    category: "Module V",
    summary: "Follow queue ripples spreading across vertices via SIM_GRAPH.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<vector<int>> adj = {{1, 2}, {0, 3}, {0, 4}, {1, 4}, {2, 3}};
    vector<int> vis(5, 0);
    queue<int> q;
    vis[0] = 1;
    q.push(0);
    SIM_GRAPH("bfs", adj, vis, 0, "Seed BFS at start node 0");

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (!vis[v]) {
                vis[v] = 1;
                q.push(v);
                SIM_GRAPH("bfs", adj, vis, v, "Discovered neighbor from queue");
            }
        }
    }
    cout << "Visited all 5 nodes!\\n";
    return 0;
}`,
  },
  {
    id: "sim-deque",
    title: "Deque Sliding Window Max",
    category: "04 · Deque",
    summary: "Watch a monotonic std::deque push/pop from both ends in O(1).",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a = {1, 3, -1, -3, 5, 3, 6, 7};
    int k = 3;
    deque<int> dq; // stores indices in decreasing value order

    for (int i = 0; i < (int)a.size(); ++i) {
        while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        vector<int> vals;
        for (int idx : dq) vals.push_back(a[idx]);
        SIM_QUEUE("monotonic_dq", vals, "Front always holds window max");
        if (i >= k - 1) cout << a[dq.front()] << " ";
    }
    cout << "\\n";
    return 0;
}`,
  },
  {
    id: "sim-trie",
    title: "Trie Autocomplete Prefix Walk",
    category: "11 · Trie",
    summary: "Insert dictionary words and trace branch-by-branch prefix checks.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

struct TrieNode {
    TrieNode* ch[26] = {};
    bool isEnd = false;
};

int main() {
    TrieNode* root = new TrieNode();
    for (string w : {"cat", "car", "card"}) {
        TrieNode* cur = root;
        for (char c : w) {
            if (!cur->ch[c - 'a']) cur->ch[c - 'a'] = new TrieNode();
            cur = cur->ch[c - 'a'];
        }
        cur->isEnd = true;
        SIM_STEP("Inserted word '" + w + "' into shared Trie branches");
    }

    string q = "ca";
    TrieNode* cur = root;
    bool ok = true;
    for (int i = 0; i < (int)q.size(); ++i) {
        char c = q[i];
        TRACE(i, c);
        if (!cur->ch[c - 'a']) { ok = false; break; }
        cur = cur->ch[c - 'a'];
    }
    SIM_VAR("startsWith_ca", ok);
    cout << "startsWith('ca') = " << (ok ? "true" : "false") << "\\n";
    return 0;
}`,
  },
  {
    id: "sim-union-find",
    title: "Disjoint Set (Union-Find)",
    category: "11 · DSU",
    summary: "Watch parent[] merge components and flatten chains via Path Compression.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> parent(6);
    iota(parent.begin(), parent.end(), 0);
    SIM_ARRAY("parent", parent, {}, "Initially every node leads itself");

    auto find = [&](auto& self, int x) -> int {
        return parent[x] == x ? x : (parent[x] = self(self, parent[x]));
    };

    for (auto [u, v] : vector<pair<int,int>>{{0,1}, {2,3}, {1,2}, {4,5}, {3,5}}) {
        int a = find(find, u), b = find(find, v);
        if (a != b) parent[b] = a;
        SIM_ARRAY("parent", parent, {u, v}, "United nodes into shared group");
    }

    int root5 = find(find, 5);
    SIM_ARRAY("parent", parent, {5, root5}, "After Path Compression find(5)");
    cout << "Leader of 5 = " << root5 << "\\n";
    return 0;
}`,
  },
  {
    id: "sim-bloom-filter",
    title: "Bloom Filter Bit Probes",
    category: "11 · Bloom",
    summary: "Flip hashed bit positions in bitset<16> and test absent vs present keys.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> bits(16, 0);
    auto hashes = [&](const string& s) {
        int h1 = 0, h2 = 5, h3 = 11;
        for (char c : s) {
            h1 = (h1 * 31 + c) % 16;
            h2 = (h2 * 17 + c) % 16;
            h3 = (h3 * 23 + c) % 16;
        }
        return vector<int>{h1, h2, h3};
    };

    for (string w : {"apple", "berry"}) {
        auto pos = hashes(w);
        for (int p : pos) bits[p] = 1;
        SIM_ARRAY("bloom_bits", bits, pos, "Inserted '" + w + "' into 16-bit Bloom Filter");
    }

    auto qp = hashes("zebra");
    bool maybe = true;
    for (int p : qp) if (!bits[p]) maybe = false;
    SIM_ARRAY("bloom_bits", bits, qp, maybe ? "All 1s -> maybe present" : "Hit 0 bit -> 100% ABSENT");
    cout << "mightContain('zebra') = " << (maybe ? "true" : "false") << "\\n";
    return 0;
}`,
  },
  {
    id: "sim-lru-cache",
    title: "O(1) LRU Cache Eviction",
    category: "11 · LRU",
    summary: "Trace std::list + unordered_map promoting hits and evicting the stalest key.",
    stdin: "",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int cap = 2;
    list<int> order;
    unordered_map<int, list<int>::iterator> mp;
    auto snapshot = [&](const string& msg) {
        vector<int> v(order.begin(), order.end());
        SIM_ARRAY("mru_to_lru", v, {0}, msg);
    };

    auto put = [&](int k) {
        if (mp.count(k)) {
            order.splice(order.begin(), order, mp[k]);
            snapshot("Refreshed key " + to_string(k));
            return;
        }
        if ((int)order.size() == cap) {
            int victim = order.back();
            mp.erase(victim);
            order.pop_back();
            SIM_VAR("evicted", victim);
        }
        order.push_front(k);
        mp[k] = order.begin();
        snapshot("Inserted key " + to_string(k) + " at MRU front");
    };

    put(1);
    put(2);
    put(1); // refresh 1 -> 2 becomes LRU victim!
    put(3); // evicts 2
    cout << "MRU front = " << order.front() << ", LRU back = " << order.back() << "\\n";
    return 0;
}`,
  },
  {
    id: "sim-blank",
    title: "Blank C++17 Sandbox",
    category: "Free Play",
    summary: "Experiment freely with C++17 STL, stdin, cout, TRACE(), and SIM_* probes.",
    stdin: "5\n10 20 30 40 50\n",
    code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) n = 0;
    vector<int> arr(n);
    for (int i = 0; i < n; ++i) cin >> arr[i];

    SIM_ARRAY("input", arr, {}, "Loaded input array from stdin");
    long long total = accumulate(arr.begin(), arr.end(), 0LL);
    SIM_VAR("total", total);

    cout << "Sum = " << total << "\\n";
    return 0;
}`,
  },
];
