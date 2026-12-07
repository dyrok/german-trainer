/**
 * Connected DSA & LeetCode Mentorship Roadmap.
 * Explains WHY every unit exists, how the whole syllabus connects,
 * and WHEN to reach for each pattern on real LeetCode problems.
 */

export const UNIT_MENTOR_META = {
  u0: {
    stage: "0 · First Steps",
    plainTitle: "C++ Tools You Need",
    whyItExists:
      "Before solving puzzles, learn the 4 building blocks every solution uses: variables, expandable arrays (vector), shared links (&), and arrows (->).",
    whenToUse: [
      "Whenever a function needs to return a list -> use vector<int>",
      "To edit a list in a helper without copying -> pass vector<int>&",
    ],
    bridgesTo: "Counting steps (Big-O)",
    estMins: 10,
    linkedProblemIds: ["hr-1", "hr-2", "lc-12"],
  },
  u1: {
    stage: "0 · First Steps",
    plainTitle: "How Fast Is Your Code",
    whyItExists:
      "A trick that works on 10 items can freeze on 100,000 items. Big-O gives you a quick meter to know if LeetCode will accept your speed before you even submit.",
    whenToUse: [
      "n <= 100,000 in LeetCode constraints -> avoid nested O(n^2) loops",
      "Recursive functions call themselves -> track call depth for Space O(depth)",
    ],
    bridgesTo: "Arrays & halving search",
    estMins: 10,
    linkedProblemIds: ["hr-7", "lc-15", "hr-49"],
  },
  u2: {
    stage: "1 · Core Data Structures",
    plainTitle: "Arrays & Binary Search",
    whyItExists:
      "Arrays pack items side-by-side so reading any index takes O(1). Once sorted, Binary Search cuts your work in half every guess instead of checking every slot.",
    whenToUse: [
      "Fast random index reads or fixed order -> Array / vector<int>",
      "Problem says 'sorted array' or 'find boundary in O(log n)' -> Binary Search",
    ],
    bridgesTo: "Organizing unsorted data",
    estMins: 14,
    linkedProblemIds: ["lc-48", "lc-10", "lc-49"],
  },
  u3: {
    stage: "1 · Core Data Structures",
    plainTitle: "Sorting Data Cleanly",
    whyItExists:
      "Binary search and two pointers fail on scrambled data. Sorting puts chaos into order in O(n log n) so neighbors become meaningful.",
    whenToUse: [
      "Need duplicates together or closest numbers adjacent -> sort first",
      "Tiny value range like 0..100 -> Counting bucket array beats comparison sort",
    ],
    bridgesTo: "Fast end-editing (Stack, Queue, Deque, Linked List)",
    estMins: 12,
    linkedProblemIds: ["hr-26", "hr-28", "lc-17"],
  },
  u4: {
    stage: "1 · Core Data Structures",
    plainTitle: "Stack, Queue, Deque & Linked List",
    whyItExists:
      "Arrays shift every neighbor when you insert or remove at the front. Stacks, queues, deques, and linked lists let you add or pop ends in instant O(1) time.",
    whenToUse: [
      "Matching brackets, undo history, or nearest taller bar -> Stack",
      "Turn-by-turn lines or level-order BFS -> Queue (or Deque for both ends)",
    ],
    bridgesTo: "Branching hierarchies (Trees)",
    estMins: 18,
    linkedProblemIds: ["lc-5", "lc-41", "hr-35"],
  },
  u5: {
    stage: "1 · Core Data Structures",
    plainTitle: "Trees & Binary Search Trees",
    whyItExists:
      "A linked list is a single-file hallway. Trees add left and right branches so decisions narrow by half at every step when kept sorted (left < root < right).",
    whenToUse: [
      "Folders, hierarchies, expressions, or sorted split queries -> Tree / BST",
      "Need sorted output from a BST -> In-order traversal (Left, Node, Right)",
    ],
    bridgesTo: "Interview Array & Window patterns",
    estMins: 16,
    linkedProblemIds: ["hr-44", "lc-21", "hr-48"],
  },
  u6: {
    stage: "2 · Core LeetCode Patterns",
    plainTitle: "Two Pointers, Sliding Window & Kadane",
    whyItExists:
      "You already know arrays; now stop writing slow nested loops! Walk two fingers from both ends, slide a fixed/growing window, or use prefix totals in a single pass.",
    whenToUse: [
      "Pair sum or in-place deduplication on sorted array -> Two Pointers",
      "Contiguous subarray/substring best sum or length -> Sliding Window / Kadane",
    ],
    bridgesTo: "Pointer tricks on Linked Lists",
    estMins: 18,
    linkedProblemIds: ["lc-7", "lc-33", "lc-27"],
  },
  u7: {
    stage: "2 · Core LeetCode Patterns",
    plainTitle: "Linked List Pointer Surgery",
    whyItExists:
      "Two-pointer thinking works on chains too: reverse links in-place without extra memory, detect loops with fast & slow walkers, and merge sorted lists cleanly.",
    whenToUse: [
      "Find middle node or cycle without a hash set -> Fast (2x) + Slow (1x)",
      "May change head node (remove/merge) -> start with ListNode dummy(0)",
    ],
    bridgesTo: "Always-balanced Trees & Priority Queues",
    estMins: 16,
    linkedProblemIds: ["lc-45", "lc-44", "lc-6"],
  },
  u8: {
    stage: "2 · Core LeetCode Patterns",
    plainTitle: "Balanced Trees & Heaps (Priority Queue)",
    whyItExists:
      "Unbalanced BSTs bend into slow chains; balancing keeps height O(log n). Heaps go one step further: always hand you the min or max element in O(1) peek.",
    whenToUse: [
      "'Top K largest/smallest', 'K closest', or live running median -> priority_queue",
      "Sorted range lookups with dynamic inserts -> balanced std::set / std::map",
    ],
    bridgesTo: "Instant O(1) Hash Lookup & Connected Networks",
    estMins: 16,
    linkedProblemIds: ["lc-23", "lc-22", "lc-43"],
  },
  u9: {
    stage: "3 · Hashing, Graphs & Systems",
    plainTitle: "Hash Map, Hash Set & Graph Maps",
    whyItExists:
      "Tired of scanning arrays to ask 'Have I seen this before?' Hash Map and Hash Set answer in O(1). Combine vectors and maps to model road networks (Graphs).",
    whenToUse: [
      "Frequencies, complement pairs (Two Sum), or seen-before -> unordered_map / unordered_set",
      "Cities, dependencies, grids, or social links -> Adjacency List vector<vector<int>>",
    ],
    bridgesTo: "Searching & routing on Graphs",
    estMins: 15,
    linkedProblemIds: ["lc-1", "lc-30", "lc-32"],
  },
  u10: {
    stage: "3 · Hashing, Graphs & Systems",
    plainTitle: "Graph Algorithms (BFS, DFS & Dijkstra)",
    whyItExists:
      "Once problems look like grids or networks, three trusty recipes solve almost everything: Queue ripples (BFS), Stack/Recursion exploring (DFS), and Min-Heap routing (Dijkstra).",
    whenToUse: [
      "Fewest steps / unweighted shortest path on grid -> BFS with queue",
      "Connected components / cycle or maze path -> DFS + visited, or Dijkstra with weights",
    ],
    bridgesTo: "Real-world Systems Data Structures",
    estMins: 18,
    linkedProblemIds: ["lc-50", "lc-19", "lc-25"],
  },
  u11: {
    stage: "3 · Hashing, Graphs & Systems",
    plainTitle: "Systems DS: Trie, Union-Find, Bloom & LRU",
    whyItExists:
      "This is how production engineering teams scale: Autocomplete prefix trees (Trie), instant group merging (Union-Find), compact spam filters (Bloom), and fast eviction caches (LRU).",
    whenToUse: [
      "Autocomplete or startsWith prefix matching -> Trie",
      "Merging cliques online -> Union-Find | Fixed-cap fast cache -> LRU Cache",
    ],
    bridgesTo: "Full LeetCode Mastery (100 Problems)",
    estMins: 22,
    linkedProblemIds: ["lc-4", "hr-25", "lc-39"],
  },
};

export const LEETCODE_PATTERN_COMPASS = [
  {
    clue: "\"Two numbers add up to target\" / frequencies",
    structure: "Hash Map (unordered_map)",
    why: "Store seen values so checking if target - x exists takes O(1) instead of O(n).",
    problemId: "lc-1",
    problemTitle: "Two Sum",
  },
  {
    clue: "\"Have I seen this duplicate before?\"",
    structure: "Hash Set (unordered_set)",
    why: "Rejects repeats immediately without tracking extra values.",
    problemId: "lc-30",
    problemTitle: "Contains Duplicate",
  },
  {
    clue: "\"Sorted array\" + find index / threshold in O(log n)",
    structure: "Binary Search",
    why: "Throw away half the remaining sorted items on every comparison.",
    problemId: "lc-48",
    problemTitle: "Binary Search",
  },
  {
    clue: "\"Sorted array\" + remove duplicates / pair from ends",
    structure: "Two Pointers",
    why: "Slow/fast pointers overwrite in-place, or L/R pointers meet in O(n) with O(1) space.",
    problemId: "lc-7",
    problemTitle: "Remove Duplicates",
  },
  {
    clue: "\"Contiguous subarray\" / best profit / fixed window",
    structure: "Sliding Window / Kadane",
    why: "Add entering right element, drop leaving left element, or reset when running streak < 0.",
    problemId: "lc-27",
    problemTitle: "Best Time to Buy & Sell Stock",
  },
  {
    clue: "\"Valid parentheses\" / nested tags / monotonic stack",
    structure: "Stack",
    why: "Most recent opening bracket must close first (Last-In, First-Out).",
    problemId: "lc-5",
    problemTitle: "Valid Parentheses",
  },
  {
    clue: "\"Linked list reverse\" / \"has a cycle?\" / \"middle node\"",
    structure: "Dummy Node + Fast/Slow",
    why: "2x fast and 1x slow walkers meet on cycles and hit the midpoint simultaneously.",
    problemId: "lc-44",
    problemTitle: "Linked List Cycle",
  },
  {
    clue: "\"Tree height / mirror / path sum\"",
    structure: "Tree DFS Recursion",
    why: "Solve Left child, solve Right child, combine results at root.",
    problemId: "lc-21",
    problemTitle: "Maximum Depth of Binary Tree",
  },
  {
    clue: "\"Grid islands / flood fill / shortest maze steps\"",
    structure: "Graph BFS / DFS",
    why: "Explore 4 directions while marking visited cells so you never revisit loops.",
    problemId: "lc-50",
    problemTitle: "Flood Fill",
  },
  {
    clue: "\"Autocomplete prefixes\" or \"word prefix search\"",
    structure: "Trie (Prefix Tree)",
    why: "Walk one character per level in O(word length) sharing prefixes.",
    problemId: "lc-4",
    problemTitle: "Longest Common Prefix",
  },
];

export const LINKED_PROBLEM_LABELS = {
  "hr-1": "Solve Me First (Easy)",
  "hr-2": "Simple Array Sum (Easy)",
  "hr-7": "Mini-Max Sum (Easy)",
  "hr-25": "Ransom Note (Easy)",
  "hr-26": "Insertion Sort Pt 1 (Easy)",
  "hr-28": "Counting Sort 1 (Easy)",
  "hr-35": "Insert Node at Head (Easy)",
  "hr-44": "Tree Preorder (Easy)",
  "hr-48": "BST Insertion (Easy)",
  "hr-49": "Recursive Digit Sum (Med)",
  "lc-1": "Two Sum (Easy)",
  "lc-4": "Longest Common Prefix (Easy)",
  "lc-5": "Valid Parentheses (Easy)",
  "lc-6": "Merge Sorted Lists (Easy)",
  "lc-7": "Remove Duplicates (Easy)",
  "lc-10": "Search Insert Pos (Easy)",
  "lc-12": "Plus One (Easy)",
  "lc-15": "Climbing Stairs (Easy)",
  "lc-17": "Merge Sorted Array (Easy)",
  "lc-19": "Same Tree (Easy)",
  "lc-21": "Max Tree Depth (Easy)",
  "lc-22": "Sorted Array to BST (Easy)",
  "lc-23": "Balanced Binary Tree (Easy)",
  "lc-25": "Path Sum (Easy)",
  "lc-27": "Buy & Sell Stock (Easy)",
  "lc-30": "Contains Duplicate (Easy)",
  "lc-32": "Intersection of Arrays (Easy)",
  "lc-33": "Move Zeroes (Easy)",
  "lc-39": "Isomorphic Strings (Easy)",
  "lc-41": "Queue via Stacks (Easy)",
  "lc-43": "Min Stack (Med)",
  "lc-44": "Linked List Cycle (Easy)",
  "lc-45": "Reverse Linked List (Easy)",
  "lc-48": "Binary Search (Easy)",
  "lc-49": "First Bad Version (Easy)",
  "lc-50": "Flood Fill (Easy)",
};
