/**
 * Zero-prior-knowledge, funny real-life storytelling walkthroughs for all 27 regular lessons.
 * Written for a non-technical reader first:
 * - Every topic opens with a relatable everyday story (lockers, weddings, coffee lines, coat checks)
 * - Short, scannable sentences with zero textbook walls
 * - Real C++17 code decoded line by line into plain English at the end
 */

export const FROM_SCRATCH_LESSONS = {
  // ────────────────────── UNIT 0: START FROM ZERO ──────────────────────
  "u0-l1": {
    conceptTitle: "Lockers, Jars, and Loops",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Gym lockers with a weird numbering habit",
        character: "byte",
        body: [
          "Think of a row of numbered lockers storing [4, 7, 2] side by side. In C++, that resizable row is called a vector.",
          "Next to them sits one counter jar (sum = 0) holding your running total as you walk past each locker.",
          "One quirk to learn on day one: computers always number the first locker #0, not #1, so [4, 7, 2] live at #0, #1, and #2.",
        ],
        visual: {
          type: "boxes",
          items: ["Locker 0: 4", "Locker 1: 7", "Locker 2: 2"],
          highlight: [0, 1],
          pointers: { 0: "starts at 0", 2: "last slot" },
          caption: "Three lockers in a row — yes, the first one is really Locker 0.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Count every locker without losing track",
        character: "byte",
        steps: [
          "Line your numbers up inside a row of lockers (vector<int>).",
          "Empty your sum jar to 0 before you start counting.",
          "Walk past each locker one by one using a for loop.",
          "Drop each locker's number straight into your jar.",
        ],
        quickCheck: {
          prompt: "Where does a computer start numbering its row of lockers?",
          options: ["At locker 0", "At locker 1"],
          answer: "At locker 0",
          explain: "Computers always treat the very first slot as index 0.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The exact same story in C++17",
        character: "byte",
        lines: [
          ["vector<int> nums = {4, 7, 2};", "Rent three numbered lockers and stash 4, 7, and 2 inside."],
          ["int sum = 0;", "Put an empty counter jar on the desk labeled sum."],
          ["for (int x : nums) {", "Walk down the hallway, calling whichever number you see x."],
          ["  sum += x;", "Drop x into the running total jar."],
          ["}", "Stop walking once you pass the last locker."],
          ["return sum;", "Hand back the finished total."],
        ],
      },
    ],
  },

  "u0-l2": {
    conceptTitle: "Google Doc Links (&) & Treasure Arrows (->)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Sharing a Google Doc vs photocopying 400 pages",
        character: "nova",
        body: [
          "Imagine fixing one typo in a 400-page novel. You would never photocopy the whole book, fix the typo on the copy, and throw the copy in the trash.",
          "Putting & next to a variable shares the live Google Doc link so edits land straight on the original.",
          "And that little arrow (->) is a scavenger-hunt sign: follow the address written on this card to peek inside the next box.",
        ],
        visual: {
          type: "compare",
          left: { label: "int& score", value: "Live Doc Link", sub: "Edits the real original directly" },
          right: { label: "cur->next", value: "Next Clue Sign", sub: "Follows the address to the next stop" },
          caption: "Use & to skip pointless photocopying, and -> to follow an address.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Read scary symbols like street signs",
        character: "nova",
        steps: [
          "Add & when you want a helper to change the real item, not a disposable photocopy.",
          "Bonus: skipping copies keeps huge lists fast and light on memory.",
          "Use -> whenever a box holds an address pointing to another box.",
          "Always peek for nullptr (dead end) before following -> so you do not walk into a wall.",
        ],
        quickCheck: {
          prompt: "You forget the & on addTen(int score) and add 10 inside. What happens to the caller's original score?",
          options: ["Nothing — it only edited a disposable copy", "It erases the whole list"],
          answer: "Nothing — it only edited a disposable copy",
          explain: "Without &, C++ hands the helper a photocopy and leaves the original untouched.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The exact same story in C++17",
        character: "nova",
        lines: [
          ["void addTen(int& score) {", "Hand over the live link (&) to the real score jar."],
          ["  score += 10;", "Add 10 straight into the original jar — no photocopy."],
          ["}", "Done, and the caller sees the updated score immediately."],
          ["if (cur != nullptr)", "Make sure this sign actually points somewhere real."],
          ["  cur = cur->next;", "Follow the arrow to step onto the next box."],
        ],
      },
    ],
  },

  "u0-l3": {
    conceptTitle: "Reading Code Like a Pizza Menu",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "You do not read every word on a menu to order pizza",
        character: "rex",
        body: [
          "When you are starving at a diner, you do not read the legal footnotes on page one. Your eyes jump straight to Pizza, Price, and Order.",
          "Experienced coders scan intimidating blocks of code the exact same way in three quick hops.",
          "Spot the storage container, count the loops, and peek at the return line — five seconds later, you know the whole plot.",
        ],
        visual: {
          type: "boxes",
          items: ["1. Storage", "2. Loops", "3. Answer"],
          highlight: [0, 1, 2],
          caption: "Three quick hops tell you what almost any function is doing.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "The 5-second X-ray scan",
        character: "rex",
        steps: [
          "Check what storage box it opens first — a row of lockers (vector) or a fast lookup book (unordered_map).",
          "Count how many loops sit inside each other.",
          "One loop means one calm walk; a loop inside a loop means checking every pair.",
          "Glance at the return line to learn what counts as victory.",
        ],
        quickCheck: {
          prompt: "You spot one single for loop and a fast lookup book (unordered_map). How fast is this code?",
          options: ["Fast — one clean walk through the list", "Slow — checking every pair twice"],
          answer: "Fast — one clean walk through the list",
          explain: "One loop visits each item once, and the lookup book answers in an instant.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Try the 3-hop scan on real code",
        character: "rex",
        lines: [
          ["unordered_map<int, int> seen;", "Hop 1: Open a magic notebook matching each number to its locker."],
          ["for (int i = 0; i < (int)nums.size(); ++i) {", "Hop 2: Walk through the hallway once — just one loop."],
          ["  int need = target - nums[i];", "Figure out which missing partner hits our goal."],
          ["  if (seen.count(need)) return {seen[need], i};", "Hop 3: Already met that partner earlier? Return both lockers now."],
          ["  seen[nums[i]] = i;", "Otherwise jot this number down in the notebook for later."],
          ["}", "Keep strolling until the pair turns up."],
        ],
      },
    ],
  },

  // ────────────────────── SECTION 1: PART 1 CORE IDEAS ──────────────────────
  "u1-l1": {
    conceptTitle: "Big-O Speed & Wedding Handshakes",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "One gym locker vs 500 wedding handshakes",
        character: "rex",
        body: [
          "Big-O answers one practical question: when the input grows 100x larger, how fast does the work explode?",
          "Opening Locker #5 takes 1 step whether there are 10 lockers or 10,000. That constant speed is O(1).",
          "Making every guest shake hands with every other guest at a 500-person wedding takes 124,750 handshakes (500 × 499 / 2). That quadratic explosion is O(n²).",
        ],
        visual: {
          type: "compare",
          left: { label: "O(1) or O(n)", value: "1,000 steps", sub: "Done before your coffee cools" },
          right: { label: "O(n²)", value: "1,000,000 steps", sub: "Everyone shaking hands all weekend" },
          caption: "Small lists hide slow habits. Big lists expose them brutally.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Judge speed at a glance",
        character: "rex",
        steps: [
          "Ignore tiny multipliers — walking a hallway twice (2n) still scales like O(n).",
          "Keep only the biggest bully in the room (n² dwarfs n when the crowd grows).",
          "Check how big the crowd can get before picking your plan.",
          "Count any extra lists you buy along the way to measure extra memory.",
        ],
        quickCheck: {
          prompt: "You need to process 100,000 guest tickets before dinner. Which approach finishes on time?",
          options: ["One loop O(n)", "Loop inside a loop O(n²)"],
          answer: "One loop O(n)",
          explain: "One loop takes 100,000 quick checks; nested loops take 10 billion.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Spot the speed class in four lines",
        character: "rex",
        lines: [
          ["int first = a[0];", "O(1): Open locker 0 directly — instant regardless of crowd size."],
          ["for (int x : a) sum += x;", "O(n): Greet every guest once in a single polite line."],
          ["std::sort(a.begin(), a.end());", "O(n log n): C++'s built-in fast organizer."],
          ["// avoid nested pair loops for large n", "O(n²): Wedding-handshake territory — skip for big lists."],
        ],
      },
    ],
  },

  "u1-l2": {
    conceptTitle: "Recursion & Sticky-Note Towers",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "A desk full of waiting sticky notes",
        character: "byte",
        body: [
          "Recursion happens when a task says 'let me ask a slightly smaller version of myself first' and slaps a sticky note on the desk to remember where it stopped.",
          "Each waiting task sits patiently on top of the last one until someone finally hits the simplest case and yells back an answer.",
          "Even if you never buy extra storage, a 10,000-note tower still eats real desk space — and too many notes topple the whole desk.",
        ],
        visual: {
          type: "stack",
          items: ["Task(3) waiting", "Task(2) waiting", "Task(1) waiting", "Task(0) stops and returns"],
          topLabel: "Desk Top",
          caption: "Every paused call sits on the Call Stack until the bottom finishes.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Write self-calling rules that actually stop",
        character: "byte",
        steps: [
          "Put the stopping rule (base case) on line one so the stack does not grow forever.",
          "Make sure every new note asks a strictly smaller question.",
          "Count the tallest tower of waiting notes to know your memory cost.",
          "Wait as answers bubble back up from the bottom note to the top.",
        ],
        quickCheck: {
          prompt: "A function calls itself 5 times deep without creating any arrays. Does it still use extra memory?",
          options: ["Yes — 5 paused sticky notes on the call stack", "No — zero bytes used"],
          answer: "Yes — 5 paused sticky notes on the call stack",
          explain: "The computer must remember where every paused call left off.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Watch the sticky notes stack and clear",
        character: "byte",
        lines: [
          ["int countDown(int n) {", "Start a task that counts down from n to 0."],
          ["  if (n <= 0) return 0;", "Emergency brake: stop right here at zero."],
          ["  return 1 + countDown(n - 1);", "Stick a note on the desk and ask a smaller copy to finish first."],
          ["}", "Peel sticky notes back off as answers return upward."],
        ],
      },
    ],
  },

  "u2-l1": {
    conceptTitle: "Binary Search & Phonebook Ripping",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Nobody hunts for Zebra starting on page 1",
        character: "nova",
        body: [
          "Opening a 1,000-page sorted dictionary and checking page 1, page 2, and page 3 for 'Zebra' wastes hundreds of flips.",
          "Instead, open straight to the middle (M). Since Zebra comes after M, discard pages A–M in one move.",
          "Cutting a sorted list in half each step finds one name out of 1,000,000 in at most 20 checks.",
        ],
        visual: {
          type: "boxes",
          items: ["2", "5", "8", "12 (middle)", "16", "23", "38"],
          highlight: [3, 4, 5, 6],
          pointers: { 0: "left", 3: "peek here", 6: "right" },
          caption: "Hunting for 23? Middle is 12 — toss everything left of 12 immediately.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Cut the haystack in half each peek",
        character: "nova",
        steps: [
          "Check the golden requirement: the list must already be in sorted order.",
          "Hold your thumbs on the first slot (lo) and the last slot (hi).",
          "Peek at the exact middle slot (mid).",
          "Too small? Dump the left half. Too big? Dump the right half.",
        ],
        quickCheck: {
          prompt: "Can you use the rip-in-half trick on a completely shuffled pile of receipts?",
          options: ["No — it only works if they are sorted first", "Yes — works on anything"],
          answer: "No — it only works if they are sorted first",
          explain: "If the pile is random, throwing away half might throw away your answer.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The phonebook trick in C++17",
        character: "nova",
        lines: [
          ["int lo = 0, hi = (int)a.size() - 1;", "Place left and right thumbs on the covers of the book."],
          ["while (lo <= hi) {", "Keep peeking as long as at least one page remains."],
          ["  int mid = lo + (hi - lo) / 2;", "Crack open the middle page safely."],
          ["  if (a[mid] == target) return mid;", "Bullseye — hand back the page number right away."],
          ["  if (a[mid] < target) lo = mid + 1;", "Too small — rip off and toss the left half."],
          ["  else hi = mid - 1;", "Too big — rip off and toss the right half."],
          ["}", "Thumbs crossed? That word is not in this book."],
        ],
      },
    ],
  },

  "u3-l1": {
    conceptTitle: "Awkward Swaps vs Zip-Up Sorting",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Two ways to tidy a messy deck of cards",
        character: "byte",
        body: [
          "Bubble Sort tidies cards by swapping neighbors one pair at a time — simple on 4 cards, painfully slow on 100,000.",
          "Merge Sort splits [7, 2, 9, 4] into halves ([2, 7] and [4, 9]) until every mini-pile is sorted.",
          "Then it zips those tidy halves back together by always pulling whichever front card is smaller ([2, 4, 7, 9]).",
        ],
        visual: {
          type: "compare",
          left: { label: "Bubble / Insertion", value: "O(n²)", sub: "Endless neighbor swaps" },
          right: { label: "Merge Sort", value: "O(n log n)", sub: "Split tiny, then zip cleanly" },
          caption: "Halving a deck creates only a handful of zipping rounds.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Split down, zip back up",
        character: "byte",
        steps: [
          "Slice the messy list down the middle into a left pile and a right pile.",
          "Keep slicing until each pile has just 1 card (a 1-card pile is already sorted).",
          "Zip two tidy piles by picking the smaller front card each turn.",
          "In real C++ code, std::sort gives you this zippy speed in one line.",
        ],
        quickCheck: {
          prompt: "Is a pile holding just one single card already sorted?",
          options: ["Yes — one card cannot argue with itself", "No — it still needs swapping"],
          answer: "Yes — one card cannot argue with itself",
          explain: "That single-card rule is the clever stopping point that makes Merge Sort work.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Split and zip in four lines",
        character: "byte",
        lines: [
          ["if (l >= r) return;", "Down to one card? Already sorted — stop splitting."],
          ["int mid = l + (r - l) / 2;", "Find the middle cut line."],
          ["mergeSort(a, l, mid); mergeSort(a, mid + 1, r);", "Hand the left pile and right pile off to get tidied."],
          ["mergeHalves(a, l, mid, r);", "Zip the two tidy piles back into one clean deck."],
        ],
      },
    ],
  },

  "u4-l1": {
    conceptTitle: "Plate Stacks vs Coffee Lines",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Do not confuse cafeteria trays with a coffee line",
        character: "rex",
        body: [
          "A Stack is a tall pile of cafeteria plates — the last clean plate stacked on top is always the first plate grabbed.",
          "A Queue is the line at a coffee shop — the person who got there first gets their latte first, or chaos breaks out.",
          "Same items, totally opposite order, and both let you add or remove in one instant move.",
        ],
        visual: {
          type: "compare",
          left: { label: "Stack (Last-In First-Out)", value: "10, 20, [30]", sub: "Grabs the TOP plate (30)" },
          right: { label: "Queue (First-In First-Out)", value: "[10], 20, 30", sub: "Serves the FRONT guest (10)" },
          caption: "Undo buttons use Stacks. Fair waiting lines use Queues.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Pick the right line for the job",
        character: "rex",
        steps: [
          "Reach for a Stack when the newest thing matters first (Undo, browser Back, matching brackets).",
          "In C++, peek with st.top() before removing with st.pop().",
          "Reach for a Queue when fairness matters (customer tickets, print jobs, ripple searches).",
          "In C++, peek with q.front() before removing with q.pop().",
        ],
        quickCheck: {
          prompt: "Alice joins a coffee line (Queue), then Bob joins behind her. Who gets served first?",
          options: ["Alice — first in, first out", "Bob — newest arrival first"],
          answer: "Alice — first in, first out",
          explain: "Queues keep things fair: earliest arrival leaves the front first.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Both containers side by side",
        character: "rex",
        lines: [
          ["stack<int> st;", "Set up a cafeteria plate stack."],
          ["st.push(10); st.push(20);", "Stack plate 10, then drop plate 20 on top."],
          ["int newest = st.top(); st.pop();", "Grab top plate 20, then take it off the pile."],
          ["queue<int> q;", "Rope off a fair coffee waiting line."],
          ["q.push(10); q.push(20);", "Seat guest 10 first, then guest 20 behind them."],
          ["int oldest = q.front(); q.pop();", "Hand guest 10 their latte, then let them leave."],
        ],
      },
    ],
  },

  "u4-l2": {
    conceptTitle: "Scavenger-Hunt Linked Lists",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "A birthday scavenger hunt around the house",
        character: "nova",
        body: [
          "Unlike a vector's bolted row of lockers, a Linked List places each node wherever free memory exists — like clues tucked under a Pillow, behind a Toaster, and under the Couch.",
          "Each node stores two fields: its value and a next arrow pointing to the next location.",
          "The final Prize node points to nullptr, signaling the chain has reached its end.",
        ],
        visual: {
          type: "arrows",
          nodes: ["Start: 10", "20", "30", "nullptr"],
          caption: "Adding a new first clue is instant — just point it at the old first clue.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Follow clues without getting lost",
        character: "nova",
        steps: [
          "To slip a new clue at the start, point it at the old head and move the Start sign.",
          "Zero boxes need to slide over — adding at the front takes O(1) time.",
          "To find clue #50, though, you must walk arrow by arrow from clue #1.",
          "Stop walking the instant your pointer hits nullptr.",
        ],
        quickCheck: {
          prompt: "Why does reaching the middle of a scavenger-hunt list take longer than opening locker #50?",
          options: ["You have to follow every clue from the start", "Clues refuse to open"],
          answer: "You have to follow every clue from the start",
          explain: "Without side-by-side numbering, you can only find clue #50 by reading clue #49.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Clues and arrows in C++17",
        character: "nova",
        lines: [
          ["struct ListNode { int val; ListNode* next; };", "Design one clue card: a prize (val) plus the next hiding spot (next)."],
          ["ListNode* n = new ListNode(x, head);", "Write a new front clue pointing to the old first clue."],
          ["head = n;", "Move the 'Start here' sign onto your brand-new clue."],
          ["while (cur != nullptr) cur = cur->next;", "Follow arrows room to room until you hit the finish sign."],
        ],
      },
    ],
  },

  "u5-l1": {
    conceptTitle: "Sorted Family Trees (BST)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "A family chart with one stubborn seating rule",
        character: "byte",
        body: [
          "Imagine a family reunion chart where every person can seat at most two kids underneath them.",
          "A Binary Search Tree adds one strict rule: smaller numbers always sit to the left, and bigger numbers always sit to the right.",
          "Thanks to that rule, hunting for any number feels like playing 20 Questions — every step eliminates an entire side of the room.",
        ],
        visual: {
          type: "compare",
          left: { label: "Left seat < Parent", value: "30 < 50", sub: "Everyone smaller sits left" },
          right: { label: "Right seat > Parent", value: "70 > 50", sub: "Everyone bigger sits right" },
          caption: "Reading Left, then Parent, then Right visits everyone in neat sorted order: 30, 50, 70.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Three simple ways to say hello",
        character: "byte",
        steps: [
          "Preorder: greet the parent first, then visit the left and right kids.",
          "Inorder: visit left kids, greet the parent, then visit right kids — prints a sorted list.",
          "Postorder: finish both kids first, then greet the parent last.",
          "To search, step left if your target is smaller, or right if it is bigger.",
        ],
        quickCheck: {
          prompt: "Which walking order lists every number in a Binary Search Tree from smallest to largest?",
          options: ["Inorder (Left, Parent, Right)", "Preorder (Parent first)"],
          answer: "Inorder (Left, Parent, Right)",
          explain: "Left is always smaller, Parent sits in the middle, and Right is always bigger.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The sorted walk in six lines",
        character: "byte",
        lines: [
          ["void inorder(TreeNode* root) {", "Walk the family chart from smallest to largest."],
          ["  if (!root) return;", "Empty chair? Turn right back around."],
          ["  inorder(root->left);", "Visit everyone smaller on the left side first."],
          ["  cout << root->val << ' ';", "Say hello to this person in the middle."],
          ["  inorder(root->right);", "Visit everyone bigger on the right side last."],
          ["}", "Head back up to the parent."],
        ],
      },
    ],
  },

  // ────────────────────── MODULE I: CLEVER ARRAY SHORTCUTS ──────────────────────
  "u6-l1": {
    conceptTitle: "Two Friends Closing In",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Thrift-store shopping with two friends",
        character: "nova",
        body: [
          "You have a $9 gift card and a thrift rack sorted from cheapest to priciest. You want two shirts that total exactly $9.",
          "Park your bargain-hunting friend at the cheap end and your luxury friend at the pricey end.",
          "Total too high? Luxury friend steps left. Total too low? Bargain friend steps right. Nobody checks the same pair twice.",
        ],
        visual: {
          type: "boxes",
          items: ["$2", "$7", "$11", "$15"],
          highlight: [0, 1],
          pointers: { 0: "L (bargain)", 2: "R (steps left)" },
          caption: "Goal $9: $2+$15=$17 (too pricey -> R left), $2+$11=$13 (R left), $2+$7=$9.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Beat slow nested loops in one calm stroll",
        character: "nova",
        steps: [
          "Confirm the shelf is sorted from smallest to biggest.",
          "Start friend L at the first slot and friend R at the last slot.",
          "Add their two values while L stands left of R.",
          "Step L right if the sum is too small, or R left if it is too big.",
        ],
        quickCheck: {
          prompt: "On a sorted rack, $2 + $5 = $7, which is too small for your $9 gift card. Who moves?",
          options: ["Move L right toward a bigger price", "Move R left toward a smaller price"],
          answer: "Move L right toward a bigger price",
          explain: "Stepping L right picks a pricier item and pushes the total upward.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Two friends in six lines of C++17",
        character: "nova",
        lines: [
          ["int l = 0, r = (int)a.size() - 1;", "Stand one friend at each end of the sorted rack."],
          ["while (l < r) {", "Keep walking until both friends meet in the middle."],
          ["  int s = a[l] + a[r];", "Check the combined price tag."],
          ["  if (s == target) return {l, r};", "Exact match — grab both items and head to checkout."],
          ["  if (s < target) ++l; else --r;", "Too cheap? L steps right. Too pricey? R steps left."],
          ["}", "Met without a match? No pair hits that price."],
        ],
      },
    ],
  },

  "u6-l2": {
    conceptTitle: "The Moving Picture Frame",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Stop recounting the same fence slats",
        character: "byte",
        body: [
          "Imagine holding a cardboard picture frame that shows 3 houses at a time while walking down a street.",
          "When you take one step right, do you re-count all 3 houses from scratch? Of course not — two of them did not move.",
          "Just add the 1 new house sliding in on the right and subtract the 1 old house sliding out on the left.",
        ],
        visual: {
          type: "boxes",
          items: ["-1 (leaves)", "5 (stays)", "2 (stays)", "8 (enters)", "1"],
          highlight: [1, 2, 3],
          pointers: { 0: "subtract", 3: "add" },
          caption: "New frame total = old total + newcomer (8) - leaver (-1).",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Slide smoothly instead of recounting",
        character: "byte",
        steps: [
          "Add up the first k items once to fill your starting frame.",
          "Shift the frame right: add the newcomer on the right, drop the leaver on the left.",
          "Need a stretchy frame? Expand right until a rule breaks, then tuck the left edge in.",
          "Remember your best score after every slide.",
        ],
        quickCheck: {
          prompt: "Your 2-slot frame [4, 6] totals 10. You slide right to [6, 9]. What is the shortcut math?",
          options: ["10 + 9 - 4 = 15", "Recount 6 + 9 + 4 = 19"],
          answer: "10 + 9 - 4 = 15",
          explain: "Keep the 6 already inside, add the entering 9, and drop the leaving 4.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The sliding frame in C++17",
        character: "byte",
        lines: [
          ["int win = accumulate(a.begin(), a.begin() + k, 0);", "Count the first k slots once to warm up the frame."],
          ["int best = win;", "Save that starting total as the record to beat."],
          ["for (int i = k; i < (int)a.size(); ++i) {", "Walk the frame right, one step at a time."],
          ["  win += a[i] - a[i - k];", "Add the newcomer on the right, drop the leaver on the left."],
          ["  best = max(best, win);", "Crown a new winner whenever the frame beats the record."],
          ["}", "Finished in one breezy pass."],
        ],
      },
    ],
  },

  "u6-l3": {
    conceptTitle: "Car Odometer Range Sums",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Your car dashboard already invented Prefix Sums",
        character: "rex",
        body: [
          "Imagine a road trip where a passenger keeps asking 'how many miles was it from the taco stand to the beach?' and 'what about from the bridge to the motel?'",
          "You do not get out with a tape measure. You glance at your odometer at both stops and subtract.",
          "Saving running totals once lets you answer a million range questions in one instant subtraction each.",
        ],
        visual: {
          type: "boxes",
          items: ["Start: 0", "Stop 1: 3", "Stop 2: 4", "Stop 3: 9", "Stop 4: 11"],
          highlight: [1, 4],
          pointers: { 1: "Stop 1 (3)", 4: "Stop 4 (11)" },
          caption: "Miles between Stop 1 and Stop 4 = 11 - 3 = 8 in one glance.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Record once, subtract forever",
        character: "rex",
        steps: [
          "Make an odometer list P one slot longer than your trip, starting with P[0] = 0.",
          "Fill each stop by adding the new leg to the previous total.",
          "Find any slice [l..r] in O(1) with P[r + 1] - P[l].",
          "Use 64-bit numbers (long long) so big totals never roll over.",
        ],
        quickCheck: {
          prompt: "Why do we stash an extra 0 at the front (P[0] = 0)?",
          options: ["So slices starting at stop 0 use the exact same subtraction formula", "To make the car drive faster"],
          answer: "So slices starting at stop 0 use the exact same subtraction formula",
          explain: "With P[0] = 0 sitting there, P[r + 1] - P[0] works cleanly with zero special cases.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The odometer trick in four lines",
        character: "rex",
        lines: [
          ["vector<long long> P(n + 1, 0);", "Create an odometer sheet with a clean 0 at the start."],
          ["for (int i = 0; i < n; ++i)", "Drive the full route once."],
          ["  P[i + 1] = P[i] + a[i];", "Jot down the running total at every stop."],
          ["long long ans = P[r + 1] - P[l];", "Answer any stretch later with one instant subtraction."],
        ],
      },
    ],
  },

  "u6-l4": {
    conceptTitle: "Ditching Negative Baggage (Kadane)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Know when to walk away from a losing streak",
        character: "byte",
        body: [
          "Walk past booths that pay cash or charge tolls: [-2, +1, -3, +4, -1, +2, +1].",
          "Those first three booths leave you at -$4 debt. When the next booth pays +$4, dragging -$4 along leaves $0 instead of +$4.",
          "Kadane's rule: the instant your running total drops below zero, drop the debt and start fresh — unlocking [+4, -1, +2, +1] = +$6.",
        ],
        visual: {
          type: "boxes",
          items: ["-2", "+1", "-3 (drop)", "+4 (fresh)", "-1", "+2", "+1"],
          highlight: [3, 4, 5, 6],
          pointers: { 2: "debt < 0", 3: "fresh start" },
          caption: "Dropping the early debt unlocks the winning streak [4, -1, 2, 1] = 6.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Two tiny numbers beat checking every slice",
        character: "byte",
        steps: [
          "Set both your current pocket (cur) and all-time high (best) to the first stop.",
          "At each next stop, compare keeping your streak (cur + x) vs starting fresh (x).",
          "Keep whichever choice puts more money in your pocket.",
          "Update your all-time record whenever cur pulls ahead.",
        ],
        quickCheck: {
          prompt: "Your current streak is -$4 and the next booth pays +$5. Keep the streak or start fresh?",
          options: ["Start fresh at $5 (beats -$4 + $5 = $1)", "Keep dragging -$4 to end up with $1"],
          answer: "Start fresh at $5 (beats -$4 + $5 = $1)",
          explain: "Carrying negative baggage only shrinks what comes next — drop it immediately.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Kadane's rule in five lines",
        character: "byte",
        lines: [
          ["int cur = a[0], best = a[0];", "Start both pocket and record at stop 0 (even if every stop is negative)."],
          ["for (int i = 1; i < (int)a.size(); ++i) {", "Walk past every remaining booth once."],
          ["  cur = max(a[i], cur + a[i]);", "Keep the streak only if it actually helps — else start fresh."],
          ["  best = max(best, cur);", "Remember the highest pocket total you ever hit."],
          ["}", "All done in one smooth O(n) stroll."],
        ],
      },
    ],
  },

  // ────────────────────── MODULE II: CLEVER LINKED LIST TRICKS ──────────────────────
  "u7-l1": {
    conceptTitle: "Zipping Two Tidy Lines",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Two school lines merging for a class photo",
        character: "nova",
        body: [
          "Two classrooms line up shortest to tallest and need to merge into one neat photo line.",
          "You never compare the whole hallway — just glance at the two kids standing right up front and wave the shorter kid through.",
          "And when one line empties out, you do not escort the remaining 50 kids one by one — just wave the entire rest of that line forward in one sweep.",
        ],
        visual: {
          type: "compare",
          left: { label: "Line 1 Front", value: "Height 1", sub: "Shorter — wave forward first" },
          right: { label: "Line 2 Front", value: "Height 2", sub: "Wait one turn" },
          caption: "A fake 'Starter Cone' (dummy node) avoids awkward first-kid special cases.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Merge without hiring extra chairs",
        character: "nova",
        steps: [
          "Drop a fake starter cone (dummy) so every kid simply lines up behind the tail.",
          "While both lines have someone waiting, compare only the two fronts.",
          "Point tail->next to the smaller front and step that line forward.",
          "When one line runs dry, hook the entire leftover line onto tail->next in one step.",
        ],
        quickCheck: {
          prompt: "Line 1 is empty while Line 2 still has 50 sorted kids holding hands. What is the fastest finish?",
          options: ["Attach the whole Line 2 chain in one move", "Copy all 50 kids one by one"],
          answer: "Attach the whole Line 2 chain in one move",
          explain: "They are already sorted and linked together — one arrow connects all 50 instantly.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The photo-line zipper in C++17",
        character: "nova",
        lines: [
          ["ListNode dummy(0), *tail = &dummy;", "Drop a starter cone so the first attachment needs zero if-checks."],
          ["while (l1 && l2) {", "Keep waving kids through while both lines have folks left."],
          ["  if (l1->val <= l2->val) { tail->next = l1; l1 = l1->next; }", "Line 1 is shorter — attach them and advance Line 1."],
          ["  else { tail->next = l2; l2 = l2->next; }", "Line 2 is shorter — attach them and advance Line 2."],
          ["  tail = tail->next;", "Step the line-builder cone to the newest tail."],
          ["}", "One line just ran empty."],
          ["tail->next = l1 ? l1 : l2; return dummy.next;", "Hook up whoever is left, then skip the fake cone."],
        ],
      },
    ],
  },

  "u7-l2": {
    conceptTitle: "Reversing a Conga Line",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Do not let go until you remember who is next",
        character: "nova",
        body: [
          "Picture a wedding conga line where everyone holds the shoulders of the person in front: Alice -> Bob -> Cara -> nobody.",
          "To reverse the whole dance without losing Cara in the dark, Bob must remember where Cara is BEFORE letting go to grab Alice.",
          "One saved bookmark (nxt) keeps the rest of the party safely connected while every arrow flips backward.",
        ],
        visual: {
          type: "arrows",
          nodes: ["prev (Alice)", "<- cur (Bob)", "saved nxt (Cara)", "Dan"],
          caption: "Three names do the whole trick: behind you (prev), you (cur), ahead (nxt).",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Flip the entire chain in four clean moves",
        character: "nova",
        steps: [
          "Stand prev behind the line (nullptr) and cur on the first dancer.",
          "Bookmark nxt = cur->next so the rest of the line cannot vanish.",
          "Turn around: point cur->next backward at prev.",
          "Slide prev and cur one dancer forward until cur steps off the end.",
        ],
        quickCheck: {
          prompt: "What breaks if Bob turns around to grab Alice BEFORE bookmarking where Cara stands?",
          options: ["You lose the only link to Cara and everyone behind her", "The dance moves twice as fast"],
          answer: "You lose the only link to Cara and everyone behind her",
          explain: "Overwriting cur->next erases the only clue leading to the rest of the chain.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The conga flip in C++17",
        character: "nova",
        lines: [
          ["ListNode *prev = nullptr, *cur = head;", "Nobody stands behind the first dancer yet."],
          ["while (cur) {", "Keep flipping until cur walks past the final dancer."],
          ["  ListNode* nxt = cur->next;", "Bookmark the person ahead before letting go."],
          ["  cur->next = prev;", "Turn around and grab the person behind you."],
          ["  prev = cur; cur = nxt;", "Both markers shuffle one step down the original line."],
          ["}", "prev is now standing on the brand-new front dancer."],
        ],
      },
    ],
  },

  "u7-l3": {
    conceptTitle: "Catching an Infinite Roundabout (Floyd)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "A Sunday jogger and an Olympic sprinter",
        character: "rex",
        body: [
          "How do you tell if a foggy trail ends cleanly or traps hikers in an endless roundabout without dropping breadcrumbs everywhere?",
          "Send a jogger walking 1 step at a time and a sprinter taking 2 steps at a time.",
          "On a straight trail, the sprinter reaches the exit. On a loop, the sprinter inevitably laps the jogger and taps them on the shoulder.",
        ],
        visual: {
          type: "arrows",
          nodes: ["Mile 1", "Mile 2", "Gate (loop)", "Mile 4", "Mile 5"],
          loopTo: 2,
          caption: "Inside a loop, the sprinter closes the gap by 1 step every turn — collision is guaranteed.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Spot the loop, then pinpoint the exact gate",
        character: "rex",
        steps: [
          "Start both slow and fast at the trailhead.",
          "Step slow +1 and fast +2 until they collide or fast hits the exit (null).",
          "Found a loop? Teleport slow back to the trailhead while fast waits at the meetup spot.",
          "Walk both +1 step at a time — they shake hands right on the loop's front gate.",
        ],
        quickCheck: {
          prompt: "After the sprinter laps the jogger inside the loop, how do you locate the loop's exact entrance?",
          options: ["Move slow back to start, walk both +1 until they meet", "Make fast run +3 steps"],
          answer: "Move slow back to start, walk both +1 until they meet",
          explain: "The math aligns their remaining distances so both step onto the entrance together.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The two-runner trap detector",
        character: "rex",
        lines: [
          ["ListNode *slow = head, *fast = head;", "Line up both runners at the start."],
          ["while (fast && fast->next) {", "Make sure the sprinter has room for two safe steps."],
          ["  slow = slow->next; fast = fast->next->next;", "Jogger takes 1 step, sprinter takes 2."],
          ["  if (slow == fast) break;", "Shoulder tap — there is definitely a roundabout."],
          ["}", "If fast reached the exit, the road is loop-free."],
          ["slow = head; while (slow != fast) { slow = slow->next; fast = fast->next; }", "Walk both +1 from start and meetup to pinpoint the gate."],
        ],
      },
    ],
  },

  "u7-l4": {
    conceptTitle: "The Measuring-Stick Head Start",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Finding the 2nd car from the back without counting",
        character: "nova",
        body: [
          "Suppose a train is hidden in fog and you need to unhook the 2nd car from the caboose in a single walk.",
          "Send a scout 3 cars ahead of you, then both of you walk forward together keeping that exact 3-car tape measure stretched tight.",
          "The moment your scout steps off the caboose into thin air, you are standing right in front of the car to unhook.",
        ],
        visual: {
          type: "arrows",
          nodes: ["Cone", "Car 1", "Car 2 (you)", "Car 3 (unhook)", "Car 4", "End (scout)"],
          caption: "An n + 1 head start parks you one step BEFORE the target so you can rewire it.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Unhook in a single pass",
        character: "nova",
        steps: [
          "Put a dummy cone before the engine so even unhooking car #1 works smoothly.",
          "Walk the front scout n + 1 cars ahead to stretch the tape measure.",
          "March both scout and follower +1 car until the scout hits nullptr.",
          "Link your car past the target: slow->next = slow->next->next.",
        ],
        quickCheck: {
          prompt: "Why does the scout take n + 1 steps ahead instead of just n?",
          options: ["So you stop right BEFORE the target car to rewire its link", "To skip every odd car"],
          answer: "So you stop right BEFORE the target car to rewire its link",
          explain: "To bypass a car, you must stand on the car directly in front of it.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The tape-measure trick in C++17",
        character: "nova",
        lines: [
          ["ListNode dummy(0, head), *slow = &dummy, *fast = &dummy;", "Stand both scouts on a starter cone before the engine."],
          ["for (int i = 0; i <= n; ++i) fast = fast->next;", "Give the front scout an n + 1 head start."],
          ["while (fast) { slow = slow->next; fast = fast->next; }", "Walk forward together until the scout hits the end."],
          ["slow->next = slow->next->next;", "Clip the link right over the target car."],
          ["return dummy.next;", "Hand back the updated train."],
        ],
      },
    ],
  },

  // ────────────────────── MODULE III: TREES & PRIORITY BOARDS ──────────────────────
  "u8-l1": {
    conceptTitle: "Walking a Tree Outline",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Three moments to check your clipboard",
        character: "byte",
        body: [
          "When you tour a treehouse village, you pass every platform three times: on arrival, between the two bridges, and right before leaving.",
          "Jot the name down on arrival (Preorder) to sketch a copy of the map.",
          "Wait until both sub-bridges finish (Postorder) when you need totals from the kids first — like counting total snacks or safely tearing platforms down.",
        ],
        visual: {
          type: "stack",
          items: ["Bridge 2 done -> pop", "Bridge 1 done -> pop", "Main hub waiting"],
          topLabel: "Clipboard Stack",
          caption: "Parents pause on the sticky-note stack until both child branches report back.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Match your job to the right moment",
        character: "byte",
        steps: [
          "Preorder (Self, Left, Right): ideal for saving or cloning a tree layout.",
          "Inorder (Left, Self, Right): reads a Binary Search Tree in sorted order.",
          "Postorder (Left, Right, Self): measures heights, sums, or deletes kids before parents.",
          "Always return immediately when a bridge leads to empty air (nullptr).",
        ],
        quickCheck: {
          prompt: "You want to delete every node in a tree safely without stranding children. Which order goes first?",
          options: ["Postorder — clear both children before their parent", "Preorder — delete the parent first"],
          answer: "Postorder — clear both children before their parent",
          explain: "If you erase the parent first, you lose the bridge addresses leading to the kids.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Measure tree height bottom-up",
        character: "byte",
        lines: [
          ["int height(TreeNode* root) {", "Ask a tree how tall it is using Postorder."],
          ["  if (!root) return 0;", "Empty air has height 0."],
          ["  int lh = height(root->left), rh = height(root->right);", "Let both child branches report their heights first."],
          ["  return 1 + max(lh, rh);", "Add 1 for yourself on top of the taller branch."],
          ["}", "Every node gets visited cleanly once."],
        ],
      },
    ],
  },

  "u8-l2": {
    conceptTitle: "Replacing a Departing Tree Manager",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Promoting someone without ruining the org chart",
        character: "byte",
        body: [
          "Suppose root node 50 is deleted from a Binary Search Tree with Left 30 and Right 70. If a node has 0 or 1 child, simply clear it or slide that single child up.",
          "With two children, you must fill chair 50 without breaking the rule that everything left is smaller and everything right is larger.",
          "Step once into the right branch (70), walk all the way left to find the smallest value (55), and promote 55 cleanly into the open chair.",
        ],
        visual: {
          type: "compare",
          left: { label: "0 or 1 report", value: "Simple slide", sub: "Clear desk or promote the one report" },
          right: { label: "2 teams below", value: "Next bigger person", sub: "Leftmost desk on the right side" },
          caption: "The smallest person on the right beats everyone left and sits below everyone right.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Handle all three departures cleanly",
        character: "byte",
        steps: [
          "Walk left or right down the chart to find the departing number.",
          "Missing a left branch? Hand the right branch straight up.",
          "Missing a right branch? Hand the left branch straight up.",
          "Two branches? Copy the smallest right-side value here, then remove that old duplicate desk.",
        ],
        quickCheck: {
          prompt: "Where sits the closest replacement (Inorder Successor) when a two-child manager leaves?",
          options: ["Leftmost node inside the right subtree", "Leftmost node inside the left subtree"],
          answer: "Leftmost node inside the right subtree",
          explain: "It is the very next number bigger than the departing manager, keeping sorted order intact.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "All three cases in six lines",
        character: "byte",
        lines: [
          ["if (!root->left) return root->right;", "No left team: promote the right side (or empty)."],
          ["if (!root->right) return root->left;", "No right team: promote the left side."],
          ["TreeNode* s = root->right;", "Two teams: step into the right side to scout a replacement."],
          ["while (s->left) s = s->left;", "Walk far left to grab the smallest person on that side."],
          ["root->val = s->val;", "Put their name on the manager's door."],
          ["root->right = del(root->right, s->val);", "Clear out their old desk downstairs."],
        ],
      },
    ],
  },

  "u8-l3": {
    conceptTitle: "Self-Leveling Hanging Mobiles (AVL)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Stopping a tree from leaning like the Tower of Pisa",
        character: "rex",
        body: [
          "If you drop 10, 20, 30, 40 into a regular search tree in order, every number goes right until your neat tree turns into one sad, slow stick.",
          "An AVL tree acts like a clever hanging mobile. The moment one side hangs 2 levels heavier than the other, it steps in.",
          "One gentle rotation pulls the middle piece up to the top so searching stays lightning fast.",
        ],
        visual: {
          type: "compare",
          left: { label: "Happy Balance", value: "-1, 0, +1", sub: "Tree stays short and snappy" },
          right: { label: "Bent Zigzag (LR / RL)", value: "2 swings", sub: "Straighten the bend, then lift center" },
          caption: "Straight leans take 1 swing; bent zigzags straighten first, then swing.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "One swing for straight leans, two for zigzags",
        character: "rex",
        steps: [
          "Measure balance = left side height minus right side height.",
          "Straight left lean (+2)? Swing right once.",
          "Straight right lean (-2)? Swing left once.",
          "Bent zigzag (left then right, or right then left)? Straighten the child first, then swing the parent.",
        ],
        quickCheck: {
          prompt: "A branch forms a bent Left-Right zigzag and leans by +2. How many swings level it?",
          options: ["Two — straighten Left first, then swing Right", "Zero — zigzags balance themselves"],
          answer: "Two — straighten Left first, then swing Right",
          explain: "Straightening the kink first lets the second swing lift the true middle node up.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Self-leveling logic in C++17",
        character: "rex",
        lines: [
          ["int bf = height(n->left) - height(n->right);", "Weigh the left branch against the right branch."],
          ["if (bf > 1 && key < n->left->val) return rotateRight(n);", "Straight left lean: one calm swing to the right."],
          ["if (bf > 1 && key > n->left->val) {", "Uh oh — spotted a bent left-right zigzag."],
          ["  n->left = rotateLeft(n->left); return rotateRight(n);", "Untangle the kink first, then lift the center."],
          ["}", "Fun shortcut: C++ std::map handles balancing automatically."],
        ],
      },
    ],
  },

  "u8-l4": {
    conceptTitle: "ER Triage Priority Board (Heaps)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Why an ER nurse never sorts the whole waiting room",
        character: "rex",
        body: [
          "An ER triage desk does not waste time sorting the whole waiting room alphabetically — it only guarantees the highest-priority patient (90) sits right on top.",
          "When an urgent 95 arrives at the bottom of the board, it compares against its parent (80), swaps upward, then beats 90 to claim #1 Top in O(log n) time.",
          "Best twist: a Max-Heap stores that whole hierarchy inside a flat array using 2*i + 1 and 2*i + 2 — zero pointer overhead.",
        ],
        visual: {
          type: "boxes",
          items: ["[0] 90 (Top)", "[1] 70", "[2] 80", "[3] 40", "[4] 60"],
          highlight: [0],
          pointers: { 0: "champion", 1: "helper 2*0+1", 2: "helper 2*0+2" },
          caption: "See the #1 priority in 1 glance; update the board in O(log n).",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Bubble up newcomers, sift down replacements",
        character: "rex",
        steps: [
          "Drop a new arrival at the back locker and let them trade upward if they outrank their boss.",
          "To take the top champion out, swap them with the last locker so no awkward gap opens.",
          "Let that temporary top locker sink down past whichever helper is bigger.",
          "In real C++, priority_queue does all this climbing and sinking for you.",
        ],
        quickCheck: {
          prompt: "In a 0-numbered row of lockers, where does boss #i find their left helper?",
          options: ["At locker 2*i + 1", "At locker i / 2"],
          answer: "At locker 2*i + 1",
          explain: "Simple locker math: left helper sits at 2*i + 1, right helper sits at 2*i + 2.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Built-in priority boards in C++17",
        character: "rex",
        lines: [
          ["priority_queue<int> maxPQ;", "Open a triage board keeping the biggest number on top."],
          ["priority_queue<int, vector<int>, greater<int>> minPQ;", "Flip the rule with greater<int> to keep the smallest on top."],
          ["maxPQ.push(42);", "Check in 42 and let it bubble up to its rightful rank."],
          ["int top = maxPQ.top(); maxPQ.pop();", "Peek at the #1 champion in O(1), then call them inside."],
        ],
      },
    ],
  },

  // ────────────────────── MODULE IV: COAT CHECKS & MAPS ──────────────────────
  "u9-l1": {
    conceptTitle: "Magic Coat-Check Math (Hashing)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "What happens when ticket 14 hits busy hook #2",
        character: "byte",
        body: [
          "A hash table skips scanning 1,000 hooks by computing the slot directly with remainder math: with 4 hooks (#0–#3), ticket 14 computes 14 % 4 = 2.",
          "When Hook #2 is already occupied, that overlap is called a Collision.",
          "Two standard fixes solve it: Linear Probing steps +1 to the next open hook (#3), while Chaining hangs a mini-list right on Hook #2.",
        ],
        visual: {
          type: "boxes",
          items: ["[0] open", "[1] open", "[2] taken", "[3] 14 (probed +1)"],
          highlight: [2, 3],
          pointers: { 2: "14 % 4 = 2", 3: "slid +1" },
          caption: "Linear probing steps +1 to the next open hook; chaining hangs a bucket on the same hook.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Keep coat lookups instant",
        character: "byte",
        steps: [
          "Turn any key into a hook slot with remainder math: key % M.",
          "Linear Probing tries the neighbor next door (+1) until a hook is free.",
          "Quadratic Probing hops farther (+1, +4, +9) to break up crowds.",
          "Chaining (or C++ unordered_map) hangs a mini-list on each hook for O(1) average speed.",
        ],
        quickCheck: {
          prompt: "Hook 2 is already taken under Linear Probing (+1). Which hook does the clerk check next?",
          options: ["Hook 3 (step +1)", "Hook 6 (jump +4)"],
          answer: "Hook 3 (step +1)",
          explain: "Linear Probing simply tries the very next door until an empty hook turns up.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Instant coat-check lookup in C++17",
        character: "byte",
        lines: [
          ["unordered_map<int, int> seen;", "Hire a built-in hash clerk for instant average lookups."],
          ["seen[key] = val;", "Hang val right on key's computed hook."],
          ["if (seen.count(x)) return seen[x];", "Ask if jacket x is checked in — instant answer."],
          ["int idx = ((key % M) + M) % M;", "Safe remainder math that stays positive even for negative keys."],
        ],
      },
    ],
  },

  "u9-l2": {
    conceptTitle: "Giant Wall Grid vs Pocket Address Book",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Two ways to remember which cities share a road",
        character: "nova",
        body: [
          "Suppose you run a tiny airline flying between 5,000 cities, and most cities only fly to 3 neighbors.",
          "An Adjacency Matrix draws a 5,000 by 5,000 wall chart — 25 million boxes, almost all screaming 'NO FLIGHT'.",
          "An Adjacency List hands each city a pocket index card listing only the 3 places it actually flies to. Same map, fraction of the paper.",
        ],
        visual: {
          type: "compare",
          left: { label: "Wall Grid g[u][v]", value: "O(V²) paper", sub: "Instant lookup, giant blank space" },
          right: { label: "Pocket List adj[u]", value: "O(V + E) paper", sub: "Lists only real roads" },
          caption: "For weighted roads, each pocket card stores {neighbor, driving time}.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Store a road map cleanly",
        character: "nova",
        steps: [
          "Give each of the V cities an empty pocket card: vector<vector<pair<int, int>>> adj(V).",
          "For every road from u to v costing w minutes, write {v, w} on city u's card.",
          "If traffic flows both ways, write {u, w} on city v's card too.",
          "Save the big wall grid only for tiny or super-crowded maps.",
        ],
        quickCheck: {
          prompt: "A two-way highway connects Austin and Dallas. Which pocket cards get updated?",
          options: ["Both Austin's card and Dallas's card", "Only Austin's card"],
          answer: "Both Austin's card and Dallas's card",
          explain: "Two-way roads let drivers travel in either direction, so both cities list each other.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Build a city map in four lines",
        character: "nova",
        lines: [
          ["vector<vector<pair<int, int>>> adj(V);", "Hand out V blank pocket cards for {neighbor, minutes}."],
          ["adj[u].push_back({v, w});", "Jot down the road from u to v taking w minutes."],
          ["if (!directed) adj[v].push_back({u, w});", "Two-way highway? Jot the return trip down too."],
          ["for (auto [nxt, w] : adj[u]) {", "Read every road leaving city u cleanly."],
        ],
      },
    ],
  },

  // ────────────────────── MODULE V: EXPLORERS & GPS SHORTCUTS ──────────────────────
  "u10-l1": {
    conceptTitle: "Spilled Coffee (BFS) vs Maze Runner (DFS)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Two wildly different personalities exploring a map",
        character: "nova",
        body: [
          "Breadth-First Search (BFS) spreads outward like spilled coffee — checking every 1-hop neighbor before touching any 2-hop spot, which guarantees the fewest hops.",
          "Depth-First Search (DFS) commits down one hallway all the way to a dead end before backtracking to try the next branch.",
          "Both depend on one rule: mark every visited node immediately so cycles never trap you in an infinite loop.",
        ],
        visual: {
          type: "compare",
          left: { label: "BFS (Coffee Ripple)", value: "Ring by ring", sub: "Guarantees fewest hops" },
          right: { label: "DFS (Maze Sprinter)", value: "Deep first", sub: "Great for counting separate islands" },
          caption: "To count disconnected islands, start a fresh walk from every unstamped town.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Explore without walking in endless circles",
        character: "nova",
        steps: [
          "Keep a checklist vis(V, false) so every town gets stamped once.",
          "For BFS, stamp the start town immediately and drop it into a fair Queue.",
          "Pop the front town, peek at its neighbors, and queue anyone unstamped.",
          "Repeat from any untouched town to count separate islands on the map.",
        ],
        quickCheck: {
          prompt: "Every subway stop takes 1 hop. Which explorer guarantees the fewest stops to your destination?",
          options: ["BFS — expanding ring by ring", "DFS — sprinting down one random tunnel"],
          answer: "BFS — expanding ring by ring",
          explain: "BFS checks all 1-stop stations, then all 2-stop stations, so the first hit is always shortest.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "The coffee-ripple search in C++17",
        character: "nova",
        lines: [
          ["queue<int> q; q.push(src); vis[src] = true;", "Stamp the start station and put it first in line."],
          ["while (!q.empty()) {", "Keep rippling while stations wait in the queue."],
          ["  int u = q.front(); q.pop();", "Step onto the closest waiting station u."],
          ["  for (int v : adj[u]) if (!vis[v]) {", "Peek at every neighbor you have not stamped yet."],
          ["    vis[v] = true; q.push(v);", "Stamp it right away so nobody queues it twice."],
          ["  }", "Stop once the ripple touches every reachable stop."],
        ],
      },
    ],
  },

  "u10-l2": {
    conceptTitle: "GPS Tolls & Shady Cashback Roads",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Why one bizarre road breaks a normal GPS",
        character: "nova",
        body: [
          "Real roads have different travel times: driving Home -> Midtown (3m) -> Beach (7m) takes 7 minutes, not 2 equal hops.",
          "Dijkstra's algorithm always pulls the closest unfinished node from a Min-Heap and locks in its shortest time permanently.",
          "That fails the moment a negative-weight edge (like a -$5 cashback toll) appears — because a locked node could later become cheaper. Bellman-Ford handles negative edges and catches negative cycles.",
        ],
        visual: {
          type: "compare",
          left: { label: "Dijkstra (normal roads >= 0)", value: "O(E log V)", sub: "Fast priority-board locking" },
          right: { label: "Bellman-Ford (any +/-)", value: "O(V * E)", sub: "Pass V catches infinite loops" },
          caption: "If Pass V still shrinks a bill, someone found a shady infinite cashback circle.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Update shortcuts patiently",
        character: "nova",
        steps: [
          "Mark your home town at 0 minutes and every other city at infinity (not reached yet).",
          "Whenever going through u reaches neighbor v faster (dist[u] + w < dist[v]), update v.",
          "Drop {newTime, v} onto the Min-Heap board so the closest city always surfaces next.",
          "Spot any negative road costs? Switch straight to Bellman-Ford.",
        ],
        quickCheck: {
          prompt: "Why can a negative-cost road fool Dijkstra's fast GPS?",
          options: ["A locked-in city could later get cheaper via a negative shortcut", "Dijkstra forgets the starting city"],
          answer: "A locked-in city could later get cheaper via a negative shortcut",
          explain: "Dijkstra assumes extra driving always adds time — negative roads break that promise.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Dijkstra's GPS core in five lines",
        character: "nova",
        lines: [
          ["priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;", "Set up a priority board sorting trips shortest-first."],
          ["pq.push({0, src}); dist[src] = 0;", "Start at home with 0 minutes driven."],
          ["auto [d, u] = pq.top(); pq.pop();", "Grab the closest town waiting on the board."],
          ["if (d > dist[u]) continue;", "Toss outdated, slower estimates left in the pile."],
          ["if (d + w < dist[v]) pq.push({dist[v] = d + w, v});", "Found a quicker detour to v? Record it and put v on the board."],
        ],
      },
    ],
  },

  "u10-l3": {
    conceptTitle: "Cheapest Neighborhood Wi-Fi (MST)",
    zeroPrereqTag: "Real-life story",
    cards: [
      {
        kind: "story",
        badge: "Step 1 · The real-life story",
        title: "Wiring five cabins without wasting a foot of cable",
        character: "rex",
        body: [
          "Five mountain cabins need fiber internet using the lowest total cable cost possible.",
          "Kruskal's algorithm sorts every candidate cable cheapest-first ($2, $2, $3, $4), connects disconnected cabins, and skips the $9 cable that would only close a redundant loop — connecting all 5 cabins for $11.",
          "Prim's algorithm reaches the same minimum cost by growing outward from one cabin, always adding the cheapest link to a new neighbor.",
        ],
        visual: {
          type: "compare",
          left: { label: "Kruskal + Group Checker", value: "Sort cables", sub: "Buy cheapest non-loop links" },
          right: { label: "Prim + Priority Board", value: "Grow one zone", sub: "Best when cables are everywhere" },
          caption: "Five cabins always need exactly 4 cables — one extra cable creates a pointless loop.",
        },
      },
      {
        kind: "steps",
        badge: "Step 2 · How it works",
        title: "Connect everyone on a strict budget",
        character: "rex",
        steps: [
          "Sort all candidate bridges from lowest cost to highest.",
          "Before buying a bridge between u and v, ask if they already belong to the same group.",
          "Still separate? Buy the bridge, merge their groups, and add the price to your bill.",
          "Stop the instant V - 1 bridges link all V towns together.",
        ],
        quickCheck: {
          prompt: "How many cables does a frugal Minimum Spanning Tree use to connect 10 cabins?",
          options: ["Exactly 9 cables (V - 1)", "Exactly 20 cables (2 * V)"],
          answer: "Exactly 9 cables (V - 1)",
          explain: "Connecting V spots with zero wasted loops always takes exactly V - 1 bridges.",
        },
      },
      {
        kind: "code",
        badge: "Step 3 · Code decoded",
        title: "Kruskal's budget builder in C++17",
        character: "rex",
        lines: [
          ["sort(edges.begin(), edges.end());", "Sort every possible cable from bargain to luxury."],
          ["for (auto [w, u, v] : edges) {", "Inspect cables starting with the cheapest deal."],
          ["  if (dsu.find(u) != dsu.find(v)) {", "Check whether cabin u and cabin v are still disconnected."],
          ["    dsu.unite(u, v); mstCost += w;", "Buy the cable, link their groups, and tally the bill."],
          ["  }", "Skip any cable that only makes a redundant loop."],
          ["}", "Every cabin now has fast internet for the lowest possible cost."],
        ],
      },
    ],
  },
};

export function getFromScratchLesson(lessonId) {
  return FROM_SCRATCH_LESSONS[lessonId] || null;
}
