import React, { useState, lazy, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Binary, Target, Layers, Network, LineChart, ArrowLeftRight, SlidersHorizontal,
  Sigma, TrendingUp, Link2, GitBranch, Scale, Triangle, Hash, Share2, Route,
  Eye, Lightbulb, ChevronDown, Code2, Loader2, Database,
} from "lucide-react";
import { AppleSegmentedControl } from "../duolingo/ApplePrimitives.jsx";
import { APPLE_SPRING_SNAPPY } from "../../utils/appleMotion.js";

const CppGlanceViz = lazy(() => import("./CppGlanceVisualizer.jsx").then((m) => ({ default: m.CppGlanceViz })));
const ArrayInternalsViz = lazy(() => import("./Dsa1Visualizers.jsx").then((m) => ({ default: m.ArrayInternalsViz })));
const SortingViz = lazy(() => import("./Dsa1Visualizers.jsx").then((m) => ({ default: m.SortingViz })));
const SearchViz = lazy(() => import("./Dsa1Visualizers.jsx").then((m) => ({ default: m.SearchViz })));
const StackQueueViz = lazy(() => import("./Dsa1Visualizers.jsx").then((m) => ({ default: m.StackQueueViz })));
const LinkedListViz = lazy(() => import("./Dsa1Visualizers.jsx").then((m) => ({ default: m.LinkedListViz })));
const ComplexityViz = lazy(() => import("./Dsa1Visualizers.jsx").then((m) => ({ default: m.ComplexityViz })));
const TwoPointerViz = lazy(() => import("./ArrayOptVisualizers.jsx").then((m) => ({ default: m.TwoPointerViz })));
const SlidingWindowViz = lazy(() => import("./ArrayOptVisualizers.jsx").then((m) => ({ default: m.SlidingWindowViz })));
const PrefixSuffixViz = lazy(() => import("./ArrayOptVisualizers.jsx").then((m) => ({ default: m.PrefixSuffixViz })));
const KadaneViz = lazy(() => import("./ArrayOptVisualizers.jsx").then((m) => ({ default: m.KadaneViz })));
const AdvLinkedListViz = lazy(() => import("./AdvLinkedListViz.jsx").then((m) => ({ default: m.AdvLinkedListViz })));
const TreeTraversalBSTViz = lazy(() => import("./TreeHeapVisualizers.jsx").then((m) => ({ default: m.TreeTraversalBSTViz })));
const BalancedTreeViz = lazy(() => import("./TreeHeapVisualizers.jsx").then((m) => ({ default: m.BalancedTreeViz })));
const HeapViz = lazy(() => import("./TreeHeapVisualizers.jsx").then((m) => ({ default: m.HeapViz })));
const HashingViz = lazy(() => import("./HashGraphVisualizers.jsx").then((m) => ({ default: m.HashingViz })));
const GraphRepViz = lazy(() => import("./HashGraphVisualizers.jsx").then((m) => ({ default: m.GraphRepViz })));
const GraphAlgoViz = lazy(() => import("./HashGraphVisualizers.jsx").then((m) => ({ default: m.GraphAlgoViz })));
const TrieViz = lazy(() => import("./SystemsDsVisualizers.jsx").then((m) => ({ default: m.TrieViz })));
const UnionFindViz = lazy(() => import("./SystemsDsVisualizers.jsx").then((m) => ({ default: m.UnionFindViz })));
const BloomFilterViz = lazy(() => import("./SystemsDsVisualizers.jsx").then((m) => ({ default: m.BloomFilterViz })));
const PromptWorkflowViz = lazy(() => import("./Sem3Visualizers.jsx").then((m) => ({ default: m.PromptWorkflowViz })));
const SepmProjectViz = lazy(() => import("./Sem3Visualizers.jsx").then((m) => ({ default: m.SepmProjectViz })));
const MlFundamentalsViz = lazy(() => import("./Sem3Visualizers.jsx").then((m) => ({ default: m.MlFundamentalsViz })));
const PlacePredictViz = lazy(() => import("./PlacePredictVisualizer.jsx").then((m) => ({ default: m.PlacePredictViz })));
const LRUCacheViz = lazy(() => import("./LRUCacheVisualizer.jsx").then((m) => ({ default: m.LRUCacheViz })));

export const VISUALIZERS = {
  cppglance: {
    id: "cppglance",
    section: "basics",
    module: "Start here · Unit 00",
    label: "Coding symbols decoded",
    sub: "Gym lockers, Google Doc links, and reading code in five seconds",
    icon: Eye,
    component: CppGlanceViz,
  },
  complexity: { id: "complexity", section: "dsa1", module: "Core DS · 01", label: "How fast does work grow", sub: "One locker check vs 500 wedding handshakes", icon: LineChart, component: ComplexityViz },
  arrayinternals: { id: "arrayinternals", section: "dsa1", module: "Core DS · 02", label: "Arrays & dynamic vector memory", sub: "O(1) address math, middle shifts & 2x capacity doubling", icon: Layers, component: ArrayInternalsViz },
  search: { id: "search", section: "dsa1", module: "Core DS · 02", label: "Phonebook halving vs page-by-page", sub: "Why cutting a sorted list in half wins every time", icon: Target, component: SearchViz },
  sorting: { id: "sorting", section: "dsa1", module: "Core DS · 03", label: "Tidying messy cards", sub: "Awkward neighbor swaps vs split-and-zip sorting", icon: Binary, component: SortingViz },
  stackqueue: { id: "stackqueue", section: "dsa1", module: "Core DS · 04", label: "Stacks, queues & two-ended deques", sub: "LIFO plate stacks, FIFO lines & O(1) double-ended deques", icon: Layers, component: StackQueueViz },
  linkedlist: { id: "linkedlist", section: "dsa1", module: "Core DS · 04", label: "Scavenger-hunt chains", sub: "Clues scattered around the house linked by arrows", icon: Network, component: LinkedListViz },
  twopointer: { id: "twopointer", section: "dsa2", module: "Advanced · 06", label: "Two friends closing in", sub: "Walk inward from both ends of a sorted shelf", icon: ArrowLeftRight, component: TwoPointerViz },
  slidingwindow: { id: "slidingwindow", section: "dsa2", module: "Advanced · 06", label: "The moving picture frame", sub: "Add the new right item, drop the old left one", icon: SlidersHorizontal, component: SlidingWindowViz },
  prefixsuffix: { id: "prefixsuffix", section: "dsa2", module: "Advanced · 06", label: "Car odometer shortcuts", sub: "Find any slice total with one quick subtraction", icon: Sigma, component: PrefixSuffixViz },
  kadane: { id: "kadane", section: "dsa2", module: "Advanced · 06", label: "Ditching a bad streak", sub: "Know when to drop debt and start fresh", icon: TrendingUp, component: KadaneViz },
  advll: { id: "advll", section: "dsa2", module: "Advanced · 07", label: "Conga lines and roundabouts", sub: "Reversing chains and catching infinite loops", icon: Link2, component: AdvLinkedListViz },
  treebst: { id: "treebst", section: "dsa1", module: "Core DS · 05", label: "Sorted family trees", sub: "Tree anatomy, traversals, and BST left < root < right", icon: GitBranch, component: TreeTraversalBSTViz },
  balanced: { id: "balanced", section: "dsa2", module: "Advanced · 08", label: "Self-leveling trees", sub: "A hanging mobile that refuses to tip over", icon: Scale, component: BalancedTreeViz },
  heap: { id: "heap", section: "dsa2", module: "Advanced · 08", label: "ER triage priority board", sub: "Keep the biggest priority on top in instant time", icon: Triangle, component: HeapViz },
  hashing: { id: "hashing", section: "dsa2", module: "Advanced · 09", label: "Hash maps, sets & collisions", sub: "Coat-check hooks, probing, chaining & unique Hash Sets", icon: Hash, component: HashingViz },
  graphrep: { id: "graphrep", section: "dsa2", module: "Advanced · 09", label: "Giant map grid vs address book", sub: "Two ways computers remember which cities connect", icon: Share2, component: GraphRepViz },
  graphalgo: { id: "graphalgo", section: "dsa2", module: "Advanced · 10", label: "Coffee ripples and GPS routes", sub: "Exploring mazes, toll roads, and cheapest cables", icon: Route, component: GraphAlgoViz },
  trie: { id: "trie", section: "dsa2", module: "Systems DS · 11", label: "Trie prefix tree", sub: "Shared letter paths for O(L) autocomplete and word search", icon: GitBranch, component: TrieViz },
  unionfind: { id: "unionfind", section: "dsa2", module: "Systems DS · 11", label: "Disjoint set (Union-Find)", sub: "Merge friend circles & flatten paths via Path Compression", icon: Network, component: UnionFindViz },
  bloomfilter: { id: "bloomfilter", section: "dsa2", module: "Systems DS · 11", label: "Bloom filter bit-array", sub: "Zero-false-negative membership checks in tiny RAM", icon: Binary, component: BloomFilterViz },
  promptlab: { id: "promptlab", section: "sem3", module: "AI · Hands-on lab", label: "Clear AI recipes & safety gates", sub: "Stop AI from improvising with a 4-stage safety check", icon: Lightbulb, component: PromptWorkflowViz },
  sepmlab: { id: "sepmlab", section: "sem3", module: "Project Mgmt · Lab", label: "Dinner-party bottlenecks", sub: "Spot which delayed task actually pushes launch day", icon: Layers, component: SepmProjectViz },
  mllab: { id: "mllab", section: "sem3", module: "Machine Learning · Lab", label: "Pattern learning vs cramming", sub: "See why memorizing sample answers fails the real test", icon: LineChart, component: MlFundamentalsViz },
  placepredictlab: { id: "placepredictlab", section: "sem3", module: "Mini-Project · 90 min", label: "PlacePredict live ML studio", sub: "Student simulator, salary leak demo, 5-fold CV & gender audit", icon: Target, component: PlacePredictViz },
  lrulab: { id: "lrulab", section: "sem3", module: "Mini-Project · 60 min", label: "LRU cache lab", sub: "Step-through trace, policy race, real results, run & test commands", icon: Database, component: LRUCacheViz },
};

export const LAB_EXPLANATIONS = {
  cppglance: {
    character: "byte",
    analogy: "A vector is a row of numbered gym lockers, & is a shared Google Doc link, and -> is a treasure-map arrow pointing to the next room.",
    steps: [
      "Think of vector<int> as lockers numbered 0, 1, 2 — computers refuse to start at 1.",
      "Adding & lets a helper edit your actual document instead of photocopying all 400 pages.",
      "Read unfamiliar code like a pizza menu: skip the fluff and spot the container, the loop, and the answer.",
    ],
    watchFor: "Watch the running total update locker by locker, then try the quick-scan tabs",
    cppCue: "3-second scan: container -> loop -> return",
  },
  complexity: {
    character: "rex",
    analogy: "Grabbing your own gym locker takes one second whether the gym has 10 members or 10,000. Shaking hands with everyone at a 500-person wedding ruins your weekend.",
    steps: [
      "O(1) means instant effort no matter how big the crowd gets.",
      "O(log n) cuts the crowd in half every turn — 1,000 people vanish in just 10 steps.",
      "O(n²) pairs everyone with everyone, which turns a quick errand into a marathon.",
    ],
    watchFor: "Drag the crowd size slider up to 32 and watch O(n²) skyrocket past O(log n)",
    cppCue: "For 100,000 items, stick to O(n) or O(n log n)",
  },
  arrayinternals: {
    character: "byte",
    analogy: "Think of post-office lockers bolted in one solid row: knowing locker #3's address is instant math, but squeezing a new box into slot #1 forces everyone behind it to slide down.",
    steps: [
      "Static arrays multiply index * elementBytes from the base RAM address to read any item in O(1).",
      "Inserting or deleting in the middle must shift trailing items one slot over in O(n).",
      "Dynamic vector<int> doubles capacity (1 -> 2 -> 4 -> 8) when full so push_back averages O(1).",
    ],
    watchFor: "Switch to Dynamic Vector and spot the rare resize jump before easy O(1) appends resume",
    cppCue: "vector<int> v; v.reserve(n); v.push_back(x);",
  },
  search: {
    character: "nova",
    analogy: "Nobody looks up 'Zebra' in a paper dictionary by reading page 1, page 2, and page 3. You crack open the middle and throw away the useless half.",
    steps: [
      "Linear search checks every single door in the hallway until someone answers.",
      "Binary search only works when items are already in order from smallest to biggest.",
      "Each check compares the middle item and eliminates half of the remaining list immediately.",
    ],
    watchFor: "Count how quickly Binary Search finishes while Linear Search is still trudging along",
    cppCue: "int mid = lo + (hi - lo) / 2;",
  },
  sorting: {
    character: "byte",
    analogy: "Bubble Sort tidies playing cards by awkwardly swapping next-door neighbors all evening. Merge Sort splits the deck down to single cards and zips tidy pairs back together.",
    steps: [
      "Slow neighbor-swapping methods work fine for 8 cards, not 80,000.",
      "Merge Sort splits the messy pile in half until each mini-pile holds just one card.",
      "Zipping two already-sorted piles together only looks at the two top cards each step.",
    ],
    watchFor: "Compare how many swaps Bubble Sort makes against how calmly Merge Sort zips",
    cppCue: "std::sort(a.begin(), a.end());",
  },
  stackqueue: {
    character: "rex",
    analogy: "A Stack is a tall pile of cafeteria trays — you always grab the top one. A Queue is a morning coffee line — if the newest arrival jumped to the front, a riot would start.",
    steps: [
      "Stacks follow Last-In, First-Out: great for Undo buttons and peeling back layers.",
      "Queues follow First-In, First-Out: great for fair waiting lines and print jobs.",
      "Both let you add or remove from their active end in one instant move.",
    ],
    watchFor: "Add three numbers in both tabs, then pop one to see which number walks out",
    cppCue: "std::stack<int> st;   std::queue<int> q;",
  },
  linkedlist: {
    character: "nova",
    analogy: "Forget neat side-by-side lockers. A Linked List is a birthday scavenger hunt where the note under your pillow tells you to check behind the toaster next.",
    steps: [
      "Cutting to the very front of the hunt takes one quick note rewrite.",
      "Finding clue #5 means following every single arrow from clue #1 — no skipping ahead.",
      "The final clue says nullptr, which is computer-speak for 'congrats, the hunt is over'.",
    ],
    watchFor: "Watch the front 'head' sign jump instantly when you add or remove at the start",
    cppCue: "ListNode* node = new ListNode(val, head);",
  },
  twopointer: {
    character: "nova",
    analogy: "Two friends stand at opposite ends of a sorted thrift-store rack looking for two shirts that add up to $20. Too pricey? The expensive friend steps down. Too cheap? The bargain friend steps up.",
    steps: [
      "Park friend L on the smallest number and friend R on the largest.",
      "If their sum is too small, only stepping L right can raise it.",
      "If their sum is too big, only stepping R left can lower it.",
    ],
    watchFor: "Notice neither friend ever walks backward — they meet cleanly in one pass",
    cppCue: "int l = 0, r = (int)a.size() - 1; while (l < r) ...",
  },
  slidingwindow: {
    character: "byte",
    analogy: "Instead of recounting every picket on a fence through a 3-slat picture frame, just add the new slat entering on the right and subtract the one leaving on the left.",
    steps: [
      "Count the first k slots once to warm up your frame.",
      "Slide one slot right in instant time: plus the newcomer, minus the leaver.",
      "When a rule breaks (like a duplicate guest), slide the left edge inward until it clears.",
    ],
    watchFor: "Watch the middle numbers stay untouched while only the two edges change",
    cppCue: "win += a[i] - a[i - k];",
  },
  prefixsuffix: {
    character: "rex",
    analogy: "Your car odometer already keeps a running total since mile zero. To see how far you drove between the diner and the beach, just subtract the two dashboard readings.",
    steps: [
      "Walk through the list once to record running totals at every stop.",
      "Answer any range sum [l..r] in one subtraction instead of recounting the stretch.",
      "For bulk updates, drop a +bonus note at the start and a -bonus note right after the end.",
    ],
    watchFor: "Click different ranges and notice how one subtraction replaces an entire loop",
    cppCue: "long long rangeSum = P[r + 1] - P[l];",
  },
  kadane: {
    character: "byte",
    analogy: "Imagine collecting spare change down a sidewalk where some cracks charge a toll. The second your pocket goes into debt, leave the debt behind and start fresh at the next coin.",
    steps: [
      "Start both your current streak and all-time best at the very first stop.",
      "If carrying your old streak makes the next number worse, drop it and restart fresh.",
      "For circular tracks, subtract the worst middle pothole from the full lap total.",
    ],
    watchFor: "Spot the exact moment the streak resets right before the winning run starts",
    cppCue: "cur = max(a[i], cur + a[i]); best = max(best, cur);",
  },
  advll: {
    character: "nova",
    analogy: "Put a Sunday jogger and an Olympic sprinter on a running track. On a straight road, the sprinter vanishes; on a roundabout, the sprinter eventually laps the jogger from behind.",
    steps: [
      "Before reversing a conga-line handhold, grab the next person first so half the party does not drift away.",
      "After the sprinter laps the jogger, walk one back to the start and step both +1 to find the loop gate.",
      "To spot the nth person from the back without counting, give one friend an n + 1 head start.",
    ],
    watchFor: "Watch each link flip carefully without dropping the rest of the chain",
    cppCue: "ListNode* nxt = cur->next; cur->next = prev;",
  },
  treebst: {
    character: "byte",
    analogy: "A Binary Search Tree is a family chart with one stubborn seating rule: smaller relatives always sit to the left, bigger ones always sit to the right.",
    steps: [
      "Preorder says hello before checking the kids; Inorder prints everyone in sorted order; Postorder checks kids first.",
      "To find any number, just ask 'smaller or bigger?' at each branch like 20 Questions.",
      "When a two-kid manager leaves, promote the smallest person from their right-hand team so order stays intact.",
    ],
    watchFor: "Watch the sticky-note Call Stack pile up and shrink beside the tree",
    cppCue: "if (!node) return; dfs(node->left); visit(node); dfs(node->right);",
  },
  balanced: {
    character: "rex",
    analogy: "An AVL tree is a hanging baby mobile that refuses to sag. The second one branch drops two levels heavier than the other, it gently swings the middle piece upward.",
    steps: [
      "Check balance by subtracting right height from left height — keep it at -1, 0, or +1.",
      "A straight lean (left-left or right-right) takes one smooth swing to fix.",
      "A bent zigzag (left-right or right-left) straightens the kink first, then swings up.",
    ],
    watchFor: "Watch zigzag shapes untangle on step 1 before lifting into place on step 2",
    cppCue: "std::map keeps trees balanced automatically",
  },
  heap: {
    character: "rex",
    analogy: "Think of an ER triage board: the most urgent patient must sit at the very top, even if the rest of the waiting room is not lined up by height.",
    steps: [
      "Every boss sits above two helpers — all stored inside one flat row of lockers with zero arrows.",
      "For locker i, its two helpers live at 2i + 1 and 2i + 2.",
      "Grabbing the top priority takes one glance; replacing it sifts the newcomer gently down.",
    ],
    watchFor: "Match each circle in the pyramid with its locker number in the flat row below",
    cppCue: "priority_queue<int, vector<int>, greater<int>> minPQ;",
  },
  hashing: {
    character: "byte",
    analogy: "A hash table is a coat-check clerk who turns your name into a hook number with quick math. If someone else's jacket already took hook #4, they check hook #5 or hang a second hanger.",
    steps: [
      "Turn any key into a hook number using remainder math (key mod slots).",
      "Linear probing checks the very next door (+1); quadratic probing hops farther (+1, +4, +9) to dodge traffic jams.",
      "Chaining simply hangs a neat little basket of colliding items on the same hook.",
    ],
    watchFor: "Watch busy hooks flash red before the clerk finds the next open spot",
    cppCue: "unordered_map<int, int> mp;",
  },
  graphrep: {
    character: "nova",
    analogy: "An Adjacency Matrix is a giant wall chart listing every pair of cities on Earth (mostly empty 'no road' squares). An Adjacency List is a pocket address book that only writes down actual neighbors.",
    steps: [
      "The full grid answers 'is there a flight from A to B?' in one instant glance, but eats huge wall space.",
      "The pocket neighbor list only stores real roads, keeping memory lean on big maps.",
      "Flip the one-way and distance toggles to see both tables update side by side.",
    ],
    watchFor: "Hover over any town circle to highlight its row in both views at once",
    cppCue: "vector<vector<pair<int,int>>> adj(V);",
  },
  graphalgo: {
    character: "nova",
    analogy: "Spilled coffee spreads outward in neat rings (BFS). A curious kid in a corn maze sprints down one hallway until hitting a wall (DFS). A smart GPS checks the shortest highway toll next (Dijkstra).",
    steps: [
      "BFS uses a waiting line to find the fewest hops when every step costs the same.",
      "Dijkstra uses a priority board to lock in the quickest route when roads have real driving times.",
      "Bellman-Ford double-checks every road when shady negative tolls might create an infinite cashback loop.",
    ],
    watchFor: "Try Bellman-Ford (-Cycle) and watch Pass 4 expose the infinite discount loop",
    cppCue: "priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;",
  },
  trie: {
    character: "nova",
    analogy: "Instead of writing 'car', 'card', and 'cart' on three separate dictionary cards, hang letter signposts off shared hallways: c -> a -> r -> d/t.",
    steps: [
      "Each arrow stands for one letter so words that start the same share the first rooms.",
      "Checking a prefix ('ca') succeeds as soon as you walk those 2 letters.",
      "Checking an exact word also looks for the 'word ends here' flag so 'ca' does not count as 'car'.",
    ],
    watchFor: "Trace 'ca' in Exact Word vs Starts With (Prefix) to see why the end marker matters",
    cppCue: "if (!cur->ch[c - 'a']) cur->ch[c - 'a'] = new TrieNode();",
  },
  unionfind: {
    character: "rex",
    analogy: "At a party, every stranger starts wearing their own nametag. When two groups shake hands to merge, everyone updates their captain — and shortcuts wire everyone straight to the boss.",
    steps: [
      "parent[x] points up to a friend circle's captain (a group captain points to themselves).",
      "Attaching the smaller circle under the bigger circle keeps chains short.",
      "Path Compression remembers the final boss along the walk so repeat checks become instant.",
    ],
    watchFor: "Watch members 4 and 5 point straight to boss 0 on the final shortcut step",
    cppCue: "return parent[x] == x ? x : (parent[x] = find(parent[x]));",
  },
  bloomfilter: {
    character: "byte",
    analogy: "A club bouncer checks 3 UV stamps on your wrist without writing down names. Missing even 1 stamp means 100% NOT on the list; all 3 glowing means probably inside.",
    steps: [
      "Turn each word into 3 checklist boxes and mark those 3 boxes ON.",
      "If any box for a new query is still OFF, the word was definitely NEVER added (zero mistakes).",
      "Sometimes 3 boxes were turned ON by other words earlier — that rare overlap is a false alarm.",
    ],
    watchFor: "Click 'Test False Alarm' to see a new word land on 3 boxes lit by earlier words",
    cppCue: "bitset<M> bits; // fast tiny checklist",
  },
  promptlab: {
    character: "nova",
    analogy: "Asking an AI 'write an email' is like telling a caterer 'bring food' and acting shocked when 400 cold hot dogs arrive. Give a clear role, strict format, and a bouncer at the door.",
    steps: [
      "Compare a vague prompt against a clear 6-part recipe with an exact output shape.",
      "Press Play to watch a customer message get sorted and checked before anything sends.",
      "Toggle Invalid AI Output to watch the safety gate catch nonsense and pass it to a human.",
    ],
    watchFor: "Notice Stage 3 blocking bad output before a single Slack or email alert goes out",
    cppCue: 'if category not in ALLOWED: route("#human-review")',
  },
  sepmlab: {
    character: "rex",
    analogy: "Chopping onions twice as fast will not put dinner on the table earlier if the roast still needs an hour in the oven. The oven is your Critical Path.",
    steps: [
      "Switch between the Bottleneck Map, Sprint Progress, Cost Curve, and Edge-Case Tester.",
      "Press Play to spot which tasks have zero wiggle room (Slack = 0).",
      "Watch Day 6 on the burndown chart to see how mid-week surprise requests bend the schedule.",
    ],
    watchFor: "Highlighted bottleneck steps have zero spare days — any slip pushes launch day",
    cppCue: "Slack = Latest Start - Earliest Start",
  },
  mllab: {
    character: "byte",
    analogy: "A balanced curve learns the real weather pattern. An overfit squiggle is a student who memorized last year's exact answer key and panics the moment question #1 changes.",
    steps: [
      "Play Curve Fit to compare Too Simple (underfit), Just Right, and Memorized Noise (overfit).",
      "Switch to the Mistake Matrix and move the strictness dial between 0.25, 0.5, and 0.75.",
      "Step through grouping dots (K-Means) and squashing extra columns (PCA).",
    ],
    watchFor: "Watch practice errors drop to zero while real-world test errors spike at Degree 6",
    cppCue: "Pipeline([('sc', StandardScaler()), ('clf', model)]).fit(X_tr, y_tr)",
  },
  placepredictlab: {
    character: "byte",
    analogy: "PlacePredict turns 215 historical student folders into a 100-tree voting committee — dropping salary so nobody cheats from the future.",
    steps: [
      "Try the Strong (80/80/75/Yes/85) vs Weak (45/45/50/No/50) presets in the Simulator tab.",
      "Flip the Salary Trap switch to see why blank salaries cause fake 100% leakage.",
      "Tap cells in the Confusion Matrix [[10, 3], [2, 28]] and inspect the 5-Fold CV & Gender Audit tabs.",
    ],
    watchFor: "Notice 10th, Degree, and 12th marks drive 59.3% of all splits while Recall stays 93.3% even without gender",
    cppCue: "joblib.dump(best_model, 'models/placepredict_model.pkl')",
  },
  lrulab: {
    character: "byte",
    analogy: "An LRU cache is a tiny desk next to a faraway library: keep the books you touched most recently, and when the desk is full, send back the one you haven't opened for the longest.",
    steps: [
      "Step through the exact 9-move ./cache_eval --trace, then try your own GET and PUT on LRU and FIFO side by side.",
      "Race LRU, FIFO and No Cache on each workload and drag the capacity slider (try 16 on Sequential scan).",
      "Check the real C++ results, then copy the run and test commands.",
    ],
    watchFor: "Watch a hit jump to the front in LRU but stay put in FIFO, and Cyclic C+1 stay at 0% at any capacity",
    cppCue: "g++ -std=c++17 -O2 main.cpp -o cache_eval && ./cache_eval --trace",
  },
};

export const VISUALIZER_LIST = Object.values(VISUALIZERS);

export function RenderVisualizer({ vizId, preset }) {
  const meta = VISUALIZERS[vizId];
  const guide = LAB_EXPLANATIONS[vizId];
  const [openGuide, setOpenGuide] = useState(false);

  if (!meta) return <div className="text-sm text-[var(--text-muted)]">Visualizer not found: {vizId}</div>;
  const Comp = meta.component;

  return (
    <div className="space-y-4">
      {guide && (
        <div className="rounded-xl border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)]/35 overflow-hidden">
          <div className="px-4 py-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary-ink)]">
                <Lightbulb size={15} strokeWidth={1.6} aria-hidden="true" /> Real-life picture (read this first)
              </div>
              <button
                type="button"
                onClick={() => setOpenGuide((o) => !o)}
                aria-expanded={openGuide}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] transition-colors"
              >
                {openGuide ? "Hide steps" : "3-step guide"}
                <ChevronDown
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className={`transition-transform ${openGuide ? "rotate-180" : ""}`}
                />
              </button>
            </div>
            <p className="text-sm font-medium text-[var(--text-main)] leading-relaxed max-w-[68ch]">
              {guide.analogy}
            </p>
            {guide.watchFor && (
              <div className="text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-main)]">Try this:</strong> {guide.watchFor}
              </div>
            )}
          </div>

          <AnimatePresence>
            {openGuide && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
                exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                className="px-4 pb-4 pt-3 space-y-3 border-t border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs"
              >
                <div className="space-y-2">
                  {guide.steps.map((s, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-[var(--text-secondary)]">
                      <span className="studio-keycap w-6 h-6 text-[11px] font-medium shrink-0">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="leading-snug pt-0.5">{s}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="inline-flex items-center gap-2 rounded-lg bg-[#141415] border border-white/[0.1] px-3 py-1.5 font-mono text-xs text-[#ededed]">
                    <Code2 size={14} strokeWidth={1.5} aria-hidden="true" className="text-[#f06438]" /> {guide.cppCue}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <Suspense
        fallback={
          <div className="studio-card p-8 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
            <Loader2 size={16} strokeWidth={1.5} className="animate-spin text-[var(--accent-primary)]" />
            <span>Loading interactive lab…</span>
          </div>
        }
      >
        <Comp key={`${vizId}:${preset || ""}`} initialMode={preset} />
      </Suspense>
    </div>
  );
}

export function VisualLabsGallery({ onOpenViz }) {
  const [filter, setFilter] = useState("all");
  const items = VISUALIZER_LIST.filter((v) => filter === "all" || v.section === filter);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="text-xs font-mono text-[var(--text-muted)]">
          Poke the moving pictures
        </div>
        <h2 className="font-studio text-2xl font-medium text-[var(--text-main)]">
          {VISUALIZER_LIST.length} interactive visual labs
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Play with every idea at your own speed — zero setup, plain-English guides tucked neatly on top
        </p>
      </div>

      <AppleSegmentedControl
        layoutId="labs-filter-seg"
        value={filter}
        onChange={setFilter}
        items={[
          { id: "all", label: "All", badge: VISUALIZER_LIST.length },
          { id: "basics", label: "Kickstart", badge: VISUALIZER_LIST.filter((v) => v.section === "basics").length },
          { id: "dsa1", label: "Core DS", badge: VISUALIZER_LIST.filter((v) => v.section === "dsa1").length },
          { id: "dsa2", label: "Advanced & Systems", badge: VISUALIZER_LIST.filter((v) => v.section === "dsa2").length },
          { id: "sem3", label: "Sem 3 & Projects", badge: VISUALIZER_LIST.filter((v) => v.section === "sem3").length },
        ]}
      />

      <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">
        {items.map((v, idx) => {
          const Icon = v.icon;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onOpenViz(v.id)}
              className="w-full text-left px-4 py-3 hover:bg-[var(--bg-subtle)] transition-colors flex items-center gap-3 group"
            >
              <span className="studio-keycap w-8 h-8 shrink-0">
                <Icon size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--text-muted)] group-hover:text-[var(--accent-primary-ink)] transition-colors" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-[var(--text-main)] group-hover:text-[var(--accent-primary-ink)] transition-colors">
                  {v.label}
                </div>
                <div className="text-xs text-[var(--text-muted)] truncate">{v.sub}</div>
              </div>
              <span className="hidden sm:inline text-xs font-mono text-[var(--text-muted)] tabular-nums shrink-0">
                {v.module}
              </span>
              <span className="studio-keycap h-6 px-2 text-[11px] font-medium shrink-0">
                {String(idx + 1).padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
