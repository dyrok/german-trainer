/**
 * LRU Cache Policy Evaluator — 60-minute mini-project subject
 * Based on the DSA II mini project by Swanandi, Akshay, Neel and Nimish (Jeff Bezos cohort,
 * ITM Skills University): code.zip (main.cpp, src/lru_cache.hpp, src/fifo_cache.hpp,
 * src/no_cache.hpp, src/workloads.hpp), the project report and the 4-member explanation.
 *
 * Every lesson opens with a plain-English real-life story and a looping story animation
 * (StoryAnimLRU.jsx) whose beats match the story text, then plain steps + one quick check,
 * then real lines from the project decoded, then the LRU lab (LRUCacheVisualizer.jsx).
 *
 * Numbers: "this Mac" = compiled with Apple clang on this machine (C=8, seed 42, 5 runs).
 * The report's numbers came from a different standard library (likely g++), so the random
 * workloads differ slightly; the conclusions are identical.
 */

const mkStory = (title, character, body, caption) => ({
  kind: "story",
  badge: "Step 1 · The real-life story",
  title,
  character,
  body,
  visual: { caption },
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
  badge: "Step 3 · Real project code decoded",
  title,
  character,
  lines,
});

export const LRU_RUN_COMMANDS = {
  build: "g++ -std=c++17 -O2 -Wall -Wextra main.cpp -o cache_eval",
  trace: "./cache_eval --trace",
  bench: "./cache_eval",
  custom: "./cache_eval --capacity 16 --seed 7 --runs 9",
  test: "g++ -std=c++17 -O2 -Wall -Wextra tests/test_caches.cpp -o run_tests && ./run_tests",
};

export const LRU_COURSE = {
  id: "lru",
  title: "LRU Cache Policy Evaluator",
  subtitle: "60-minute walkthrough · LRU vs FIFO vs No Cache, four workloads, benchmarks, and how to run and test it",
  badge: "LRU",
  credits: "60-Min Module · DSA II Mini Project",
  langTag: "C++17 · unordered_map · Linked list",
  units: [
    /* ───────────────── UNIT 1: WHY CACHES EXIST (0:00–0:10) ───────────────── */
    {
      id: "lru_u1",
      unitNum: 1,
      co: "0:00–0:10",
      title: "Unit 1 · Why caches exist",
      subtitle: "The tiny desk, the faraway library, and three rules for what to throw out",
      guidebook: {
        overview:
          "A cache is a small, fast store kept close by so you don't keep fetching the same thing from a slow source. Because it's small, it fills up, and then a replacement policy decides what gets thrown out. This project compares three: LRU (Least Recently Used), FIFO (First In First Out) and No Cache (a baseline with no storage at all).",
        keyPoints: [
          "Hit = the item is already in the cache (cheap). Miss = it isn't, so you fetch it from the slow source (expensive).",
          "Capacity = how many items fit. The benchmark uses capacity 8 by default (--capacity changes it).",
          "Eviction = throwing an item out to make room when the cache is full.",
          "The project scores runs with a made-up cost: every hit costs 1, every miss costs 50 (weighted total cost).",
        ],
        labProblems: [
          "Capacity 2: insert A, insert B, use A, insert C. Which item does LRU throw out? Which does FIFO throw out?",
          "Why does No Cache always have 0 hits, whatever the workload?",
        ],
        cppSnippets: [
          {
            title: "The project's cost formula (main.cpp, measure_policy)",
            code: "double hr = trace.empty() ? 0.0 : (double)h / (double)trace.size();\n// weighted total cost: hit = 1, miss = 50\nlong long total_cost = h * 1 + m * 50;",
          },
        ],
        vizId: "lrulab",
      },
      lessons: [
        {
          id: "lru-u1-l1",
          title: "The Tiny Desk Problem (5 min)",
          subtitle: "What a cache is: hits, misses, capacity and eviction",
          xp: 20,
          vizId: "lrulab",
          vizPreset: "race",
          fromScratch: {
            conceptTitle: "A small fast desk vs a big slow library",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Cramming at a tiny desk next to a faraway library",
                "byte",
                [
                  "You're cramming for exams. The library has every book you need, but it's a 50-second walk away. Your desk only fits 8 books, but grabbing one from the desk takes 1 second.",
                  "Ask for Book 3: it's already on the desk. That's a HIT, 1 second. Ask for Book 9: not on the desk. That's a MISS, a 50-second walk to the library and back.",
                  "But the desk is full (8 out of 8), so one book has to go back before Book 9 fits. That's an EVICTION. Your desk is a cache, the library is the slow source, and the project's score copies this exactly: a hit costs 1, a miss costs 50. So far that's 1 + 50 = 51.",
                ],
                "Desk = cache (small, fast). Library = slow source. Full desk = something must go back."
              ),
              mkSteps(
                "The four words you need for this whole project",
                "byte",
                [
                  "Request: someone asks for an item by its key (a number like 3 or 9).",
                  "Hit: the key is already in the cache, so the answer is quick (cost 1).",
                  "Miss: the key isn't there, so it's fetched from the slow source and put in the cache (cost 50).",
                  "Eviction: the cache is full, so one item is thrown out first. Which one? That's the policy, and it's what this project compares.",
                ],
                {
                  prompt: "The desk holds 8 books and all 8 slots are taken. You ask for a book that isn't there. What happens?",
                  options: ["A hit, because the desk is full", "Nothing, the request is ignored", "A miss, then one book is evicted to make room"],
                  answer: "A miss, then one book is evicted to make room",
                  explain: "It isn't on the desk, so it's a miss (fetch it, cost 50). The desk is full, so one book must go back first: an eviction.",
                }
              ),
              mkCode("How main.cpp asks for every key", "byte", [
                ["for (int k : trace) {", "Go through the list of requests one key at a time."],
                ["    if (!c.get(k, val)) c.put(k, k);", "Try the cache first. If GET misses, PUT the key in (that's the trip to the library)."],
                ["}", "Every policy gets exactly the same list of requests."],
                ["h * 1 + m * 50", "The score: hits cost 1 each, misses cost 50 each. Lower is better."],
              ]),
            ],
          },
          keyIdea: {
            summary: "A cache is a small, fast store. Hits are cheap, misses are expensive, and when it's full one item must be evicted.",
            invariant: "Hit = 1, miss = 50. A full cache evicts before it inserts.",
            time: "5 min",
            space: "Capacity 8 by default",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "In the project's cost model, what does one cache miss cost?",
              options: ["1", "8", "50", "100"],
              answer: "50",
              explain: "Weighted total cost = hits × 1 + misses × 50. It's a made-up cost to show that misses hurt far more than hits.",
            },
            {
              type: "truefalse",
              prompt: "An eviction happens on every request, even when the cache still has empty space.",
              answer: false,
              explain: "Evictions only happen when the cache is full and a new key needs a slot.",
            },
            {
              type: "predict",
              prompt: "A run has 1,657 hits and 343 misses. What is its weighted total cost?",
              stateBox: "cost = hits × 1 + misses × 50",
              options: ["2,000", "18,807", "17,150", "100,000"],
              answer: "18,807",
              explain: "1,657 × 1 + 343 × 50 = 1,657 + 17,150 = 18,807. That's LRU on Locality 80/20 on this Mac.",
            },
          ],
        },
        {
          id: "lru-u1-l2",
          title: "Three Roommates, One Tiny Fridge (5 min)",
          subtitle: "LRU vs FIFO vs No Cache on the same four requests",
          xp: 20,
          vizId: "lrulab",
          vizPreset: "trace",
          fromScratch: {
            conceptTitle: "Same requests, three different throw-out rules",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Who gets thrown out of a fridge that fits only 2 boxes?",
                "rex",
                [
                  "Three roommates each have a fridge that fits only 2 boxes. Pizza (A) goes in, then Biryani (B). Now the fridge is full.",
                  "Someone eats Pizza again, so A is now the most recently used. Then Cake (C) arrives. The LRU roommate throws out Biryani, because nobody has touched it for the longest time.",
                  "The FIFO roommate throws out Pizza, because it arrived first, even though someone ate from it ten seconds ago. The No Cache roommate has no fridge at all and walks to the shop for every single bite.",
                ],
                "LRU throws out the least recently used. FIFO throws out the oldest arrival. No Cache keeps nothing."
              ),
              mkSteps(
                "The three policies in one line each",
                "rex",
                [
                  "LRU (Least Recently Used): when full, evict the item that hasn't been used for the longest time. Using an item makes it 'fresh' again.",
                  "FIFO (First In First Out): when full, evict the item that came in first. Using an item changes nothing.",
                  "No Cache: stores nothing, so every request is a miss. It's the baseline that shows what caching saves.",
                  "The project runs all three on exactly the same requests, then compares hits, misses, evictions, time and cost.",
                ],
                {
                  prompt: "Capacity 2: insert A, insert B, use A, insert C. What does FIFO evict?",
                  options: ["B, because it was used least recently", "A, because it arrived first", "Nothing, FIFO grows bigger"],
                  answer: "A, because it arrived first",
                  explain: "FIFO only looks at arrival order. A arrived first, so A goes, even though it was just used. LRU would evict B instead.",
                }
              ),
              mkCode("The two lines that make LRU and FIFO different", "rex", [
                ["// LRU get() on a hit:", "In lru_cache.hpp, a hit moves the item to the front (most recent)."],
                ["unlink(it->second); add_front(it->second);", "Take the node out of its spot and put it at the front. Recency matters."],
                ["// FIFO get() on a hit:", "In fifo_cache.hpp, a hit only counts the hit."],
                ["hits++; out_val = it->second; return true;", "No reordering at all. The queue keeps arrival order, so 'recent use' is ignored."],
              ]),
            ],
          },
          keyIdea: {
            summary: "LRU evicts whatever was used longest ago, FIFO evicts whatever arrived first, and No Cache stores nothing.",
            invariant: "A hit refreshes an item in LRU but changes nothing in FIFO.",
            time: "5 min",
            space: "Capacity 2 example",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each policy to what it throws out when the cache is full:",
              pairs: [
                ["LRU", "The item unused for the longest time"],
                ["FIFO", "The item that arrived first"],
                ["No Cache", "Nothing, it never stores anything"],
              ],
              explain: "Same requests, three rules. That difference is the whole experiment.",
            },
            {
              type: "mcq",
              prompt: "Capacity 2: insert A, insert B, use A, insert C. What does LRU evict?",
              options: ["A", "C", "Nothing", "B"],
              answer: "B",
              explain: "Using A made it the most recent, so B is the least recently used and gets evicted. The cache becomes C, A.",
            },
            {
              type: "truefalse",
              prompt: "In FIFO, using an item that's already in the cache moves it to the back of the line.",
              answer: false,
              explain: "FIFO ignores use completely. Only arrival order counts, which is why it can throw out something you just used.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 2: BUILDING THE LRU CACHE (0:10–0:24) ───────────────── */
    {
      id: "lru_u2",
      unitNum: 2,
      co: "0:10–0:24",
      title: "Unit 2 · Building the LRU cache",
      subtitle: "Nimish's part: unordered_map + doubly linked list, GET, PUT and the trace mode",
      guidebook: {
        overview:
          "LRU needs two things at once: find any key instantly, and know which key is the oldest instantly. lru_cache.hpp combines an unordered_map<int, Node*> (key → node address) with a doubly linked list (usage order, most recent at the front). Dummy head and tail nodes remove every special case. Presenter: Nimish.",
        keyPoints: [
          "Node = { key, value, prev, next }. The key is stored in the node so eviction can erase it from the map in O(1).",
          "Most recently used sits right after head; least recently used sits right before tail.",
          "GET hit: unlink the node (2 pointer writes) and add it to the front (4 pointer writes). GET miss: count it and return false.",
          "PUT: existing key → update value and move to front. New key on a full cache → evict tail->prev, erase it from the map, delete it, then insert the new node at the front.",
          "GET and PUT are O(1) on average: the map finds the node, and the list moves it by address without searching.",
        ],
        labProblems: [
          "Write down the cache order (MRU → LRU) after each of the 9 trace operations, then check with ./cache_eval --trace.",
          "Why would a singly linked list make eviction slow?",
        ],
        cppSnippets: [
          {
            title: "Evicting the least recently used node (lru_cache.hpp)",
            code: "if ((int)map.size() >= capacity) {\n    Node* victim = tail->prev;   // LRU node sits just before dummy tail\n    unlink(victim);\n    map.erase(victim->key);      // that's why Node stores its key\n    delete victim;\n    evictions++;\n}\nNode* fresh = new Node(key, value);\nmap[key] = fresh;\nadd_front(fresh);",
          },
          {
            title: "The two helpers (6 pointer writes per move)",
            code: "void unlink(Node* n) {        // 2 writes\n    n->prev->next = n->next;\n    n->next->prev = n->prev;\n}\nvoid add_front(Node* n) {     // 4 writes\n    n->prev = head;\n    n->next = head->next;\n    head->next->prev = n;\n    head->next = n;\n}",
          },
        ],
        vizId: "lrulab",
      },
      lessons: [
        {
          id: "lru-u2-l1",
          title: "The Clipboard and the Conga Line (7 min)",
          subtitle: "Why LRU needs a hash map AND a doubly linked list",
          xp: 25,
          vizId: "lrulab",
          vizPreset: "trace",
          fromScratch: {
            conceptTitle: "Find anyone instantly + know who's oldest instantly",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "A bouncer's clipboard and a party conga line",
                "nova",
                [
                  "At a party, everyone forms a conga line, each person holding the shoulders of the person in front and behind. The front is whoever danced most recently. The back, near the exit, is whoever has been ignored the longest.",
                  "The bouncer has a clipboard: next to each name, exactly where that person is standing. In the code, the clipboard is the unordered_map and the conga line is the doubly linked list.",
                  "Two mannequins stand at the ends of the line, so nobody ever has an empty hand. Those are the dummy head and tail. When key 3 is used, it steps out, its neighbours join hands, and it moves to the front.",
                ],
                "Clipboard = unordered_map (find a key fast). Conga line = doubly linked list (know the order fast)."
              ),
              mkSteps(
                "Why one structure isn't enough",
                "nova",
                [
                  "Map alone: finds a key instantly, but has no idea which key is the oldest.",
                  "List alone: knows the order, but finding key 3 means walking the whole line (slow, O(n)).",
                  "Together: the map gives you key 3's node address directly, and the list lets you move or remove that node by its address in a few pointer changes.",
                  "Dummy head and tail mean the front and back always have a neighbour, so there are no special cases for an empty or one-item list.",
                ],
                {
                  prompt: "What does the unordered_map store for each key in this project?",
                  options: ["A pointer to that key's node in the linked list", "The key's position number in a vector", "Only true or false"],
                  answer: "A pointer to that key's node in the linked list",
                  explain: "unordered_map<int, Node*> maps key → Node*, so you can jump straight to the node and move it without searching.",
                }
              ),
              mkCode("lru_cache.hpp: the building blocks", "nova", [
                ["struct Node { int key, value; Node* prev; Node* next; };", "One person in the line: their key, their value, and a hand on each neighbour."],
                ["std::unordered_map<int, Node*> map;", "The clipboard: key → exactly where that node is."],
                ["head = new Node(); tail = new Node();", "The two mannequins (dummy nodes) at the ends."],
                ["head->next = tail; tail->prev = head;", "An empty line is just the two mannequins holding hands."],
                ["if (cap < 1) throw std::invalid_argument(...);", "A cache with 0 seats makes no sense, so it refuses to be built."],
              ]),
            ],
          },
          keyIdea: {
            summary: "unordered_map finds a key's node in O(1) on average; the doubly linked list keeps usage order so the oldest is always at tail->prev.",
            invariant: "MRU right after head, LRU right before tail.",
            time: "7 min",
            space: "One node per cached key + 2 dummies",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does each Node store its key, not just its value?",
              options: [
                "So eviction can erase the victim from the map in O(1)",
                "Because C++ requires it",
                "To make the list sorted",
                "So FIFO can use it",
              ],
              answer: "So eviction can erase the victim from the map in O(1)",
              explain: "When tail->prev is evicted, the code needs map.erase(victim->key). Without the key in the node, you'd have to search the map.",
            },
            {
              type: "truefalse",
              prompt: "The dummy head and tail nodes hold real cached data.",
              answer: false,
              explain: "They're placeholders at the ends so every real node always has a prev and a next. order_keys() walks from head->next to tail and skips them.",
            },
            {
              type: "matchpairs",
              prompt: "Match each part to its job:",
              pairs: [
                ["unordered_map<int, Node*>", "Find a key's node instantly"],
                ["Doubly linked list", "Keep the order of use"],
                ["Dummy head & tail", "Remove empty-list special cases"],
                ["tail->prev", "The least recently used node"],
              ],
              explain: "These four facts answer most LRU viva questions.",
            },
          ],
        },
        {
          id: "lru-u2-l2",
          title: "GET, PUT & the 9-Move Trace (7 min)",
          subtitle: "Walk through ./cache_eval --trace on a 2-seat sofa",
          xp: 30,
          vizId: "lrulab",
          vizPreset: "trace",
          fromScratch: {
            conceptTitle: "The exact trace the program prints",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "A 2-seat sofa where the left seat is the most recent",
                "byte",
                [
                  "The cache is a sofa with 2 seats. The left seat is MRU (most recent), the right seat is LRU (oldest). PUT(1) sits down. PUT(2) takes the left seat, so the sofa reads 2, 1. GET(1) is a HIT, and 1 slides back to the left: 1, 2.",
                  "PUT(3): the sofa is full, so whoever is on the LRU seat (2) gets kicked off. Now it's 3, 1. GET(2) is a MISS, because 2 isn't here any more. PUT(4) kicks off 1 (now on the LRU seat): 4, 3.",
                  "GET(1) is a MISS. GET(3) is a HIT, so 3 slides left: 3, 4. GET(4) is a HIT, so 4 slides left. Final sofa: 4, 3. That's exactly what ./cache_eval --trace prints, line by line.",
                ],
                "Every HIT moves to the left seat. A full sofa kicks off whoever is on the right seat."
              ),
              mkSteps(
                "What GET and PUT do in the code",
                "byte",
                [
                  "GET(key): look it up in the map. Not found → misses++ and return false. Found → hits++, unlink the node, add it to the front, return its value.",
                  "PUT(key, value) on an existing key: update the value and move the node to the front. No hit or miss is counted here.",
                  "PUT on a new key with a full cache: take tail->prev (the LRU node), unlink it, erase it from the map, delete it, evictions++.",
                  "Then create the new node, put it in the map, and add it to the front. All of this is O(1) on average.",
                ],
                {
                  prompt: "After PUT(1), PUT(2), GET(1) with capacity 2, what is the order from MRU to LRU?",
                  options: ["1 → 2", "2 → 1", "Only 1 is left"],
                  answer: "1 → 2",
                  explain: "GET(1) is a hit, so 1 moves to the front. The trace prints [MRU] 1 -> 2 [LRU].",
                }
              ),
              mkCode("main.cpp: run_trace_demo()", "byte", [
                ["LRUCache c(2);", "A cache with 2 seats."],
                ['c.put(1, 10); print_trace_step(1, "PUT(1,10)", "SET (1/2)", c);', "Each operation is followed by a printout of the current order."],
                ['c.get(1, v);  print_trace_step(3, "GET(1)", "HIT (val=10)", c);', "A hit returns the value 10 and moves key 1 to the front."],
                ['c.put(3, 30); print_trace_step(4, "PUT(3,30)", "EVICT 2", c);', "The sofa is full, so key 2 (on the LRU seat) is evicted."],
                ["for (Node* cur = head->next; cur != tail; cur = cur->next)", "order_keys() walks the line from MRU to LRU to print it."],
              ]),
            ],
          },
          keyIdea: {
            summary: "GET moves a hit to the front; PUT updates or inserts at the front, evicting tail->prev when full. Both are O(1) on average.",
            invariant: "Final trace order: [MRU] 4 -> 3 [LRU].",
            time: "7 min",
            space: "Capacity 2 trace",
          },
          challenges: [
            {
              type: "predict",
              prompt: "Capacity 2, cache order is 3 → 1 (MRU → LRU). PUT(4,40) runs. What is evicted, and what is the new order?",
              stateBox: "[MRU] 3 -> 1 [LRU]   then   PUT(4,40)",
              options: ["Evict 3 · order 4 → 1", "Evict 1 · order 4 → 3", "Nothing evicted · order 4 → 3 → 1", "Evict 4 · order 3 → 1"],
              answer: "Evict 1 · order 4 → 3",
              explain: "1 is on the LRU end (just before tail), so it goes. 4 is inserted at the front: [MRU] 4 -> 3 [LRU]. That's Op #06 in the trace.",
            },
            {
              type: "codeblocks",
              prompt: "Put the steps of PUT on a new key with a full cache in order:",
              tokens: [
                "1. victim = tail->prev",
                "2. unlink(victim)",
                "3. map.erase(victim->key); delete victim",
                "4. fresh = new Node(key, value); map[key] = fresh",
                "5. add_front(fresh)",
              ],
              answerTokens: [
                "1. victim = tail->prev",
                "2. unlink(victim)",
                "3. map.erase(victim->key); delete victim",
                "4. fresh = new Node(key, value); map[key] = fresh",
                "5. add_front(fresh)",
              ],
              explain: "Find the LRU node, detach it, forget it in the map and free it, then insert the new node at the front.",
            },
            {
              type: "fillblank",
              prompt: "Complete the line that picks the eviction victim:",
              codeBefore: "Node* victim = ",
              codeAfter: ";\nunlink(victim);\nmap.erase(victim->key);",
              options: ["tail->prev", "head->next", "map.begin()", "tail"],
              answer: "tail->prev",
              explain: "The least recently used node always sits just before the dummy tail.",
            },
            {
              type: "mcq",
              prompt: "What is the average time complexity of GET and PUT in this LRU cache?",
              options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
              answer: "O(1)",
              explain: "unordered_map lookup is O(1) on average, and unlinking/inserting a node by its address is a fixed number of pointer writes.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 3: FIFO, NO CACHE & WORKLOADS (0:24–0:36) ───────────────── */
    {
      id: "lru_u3",
      unitNum: 3,
      co: "0:24–0:36",
      title: "Unit 3 · FIFO, No Cache & the four workloads",
      subtitle: "Akshay's comparison policies and Swanandi's request generator",
      guidebook: {
        overview:
          "FIFO (fifo_cache.hpp) keeps an unordered_map<int, int> for lookup and a std::queue<int> for arrival order; hits never reorder anything. No Cache (no_cache.hpp) stores nothing, so every GET is a miss. workloads.hpp builds four repeatable request lists that stress the policies in different ways. Presenters: Akshay (FIFO + No Cache) and Swanandi (workloads).",
        keyPoints: [
          "FIFO hit: count it, return the value, change nothing. pointer_ops stays 0.",
          "FIFO PUT on an existing key updates the value but keeps its old place in the queue.",
          "No Cache: get() always misses (misses++), put() does nothing, aux memory is 0.",
          "Locality 80/20: 80% of requests from 2 hot keys, 20% from 30 cold keys. Uniform random: 32 keys, equal chance.",
          "Cyclic C+1: keys 0..C looping (one more than fits) → 0% hits for LRU and FIFO. Sequential scan: 16 keys in order.",
          "A fixed seed (default 42) with std::mt19937 makes the random workloads repeatable.",
        ],
        labProblems: [
          "Explain in one sentence why Cyclic C+1 gives 0 hits even though every key repeats.",
          "Predict Sequential scan's hit rate with --capacity 16, then run it.",
        ],
        cppSnippets: [
          {
            title: "FIFO eviction (fifo_cache.hpp)",
            code: "if ((int)map.size() >= capacity) {\n    int victim = order.front();   // oldest arrival\n    order.pop();\n    map.erase(victim);\n    evictions++;\n}\norder.push(key);\nmap[key] = value;",
          },
          {
            title: "Two of the four workloads (workloads.hpp)",
            code: "// 80% from hot keys 0..1, 20% from cold keys 2..31\ntrace.push_back(coin(rng) < 0.80 ? hot(rng) : cold(rng));\n\n// C+1 keys looping: always one more than fits\nfor (int i = 0; i < n; i++) trace[i] = i % (capacity + 1);",
          },
        ],
        vizId: "lrulab",
      },
      lessons: [
        {
          id: "lru-u3-l1",
          title: "FIFO Tray Rack & the Forgetful Waiter (6 min)",
          subtitle: "How the two comparison policies work",
          xp: 25,
          vizId: "lrulab",
          vizPreset: "trace",
          fromScratch: {
            conceptTitle: "Arrival order only, and a baseline that remembers nothing",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "A canteen tray rack and a waiter who never writes anything down",
                "rex",
                [
                  "The canteen's tray rack is FIFO. Tray 1 goes in, then tray 2. The front is always the oldest tray. Using tray 1 counts as a HIT, but nothing moves, because FIFO ignores how recently something was used.",
                  "Tray 3 arrives and the rack is full, so tray 1 at the front leaves first, even though it was just used. Even refilling a tray (a PUT on a key that's already there) keeps its old place in line.",
                  "No Cache is the forgetful waiter: he remembers nothing, so every single order is a trip to the kitchen. Every request is a MISS. He's the 'what if we had no cache?' baseline.",
                ],
                "FIFO = leave in arrival order. No Cache = every request is a kitchen trip."
              ),
              mkSteps(
                "fifo_cache.hpp and no_cache.hpp step by step",
                "rex",
                [
                  "FIFO GET: look the key up in the map. Found → hits++ and return the value (no reordering). Not found → misses++.",
                  "FIFO PUT on a new key with a full cache: pop the oldest key from the queue's front, erase it from the map, evictions++, then push the new key at the back.",
                  "FIFO PUT on an existing key: just update the value. Its place in the queue doesn't change.",
                  "No Cache GET: misses++ and return false, every time. PUT does nothing. That gives a fair 'zero caching' comparison.",
                ],
                {
                  prompt: "Capacity 2 FIFO: put 1, put 2, put 1 again (new value), put 3. Which key is evicted?",
                  options: ["Key 1, it's still the oldest arrival", "Key 2, because 1 was just updated", "No key, the update made space"],
                  answer: "Key 1, it's still the oldest arrival",
                  explain: "Updating key 1 doesn't move it in the queue. This is the put_update_no_growth test: FIFO evicts 1, while LRU evicts 2.",
                }
              ),
              mkCode("The comparison policies in the project", "rex", [
                ["std::unordered_map<int, int> map; std::queue<int> order;", "FIFO: the map answers 'is it here?', the queue remembers arrival order."],
                ["// fifo hit never moves keys so pointer_ops stays 0", "Comment from fifo_cache.hpp: hits are just counted."],
                ["int victim = order.front(); order.pop(); map.erase(victim);", "Full cache: the oldest arrival leaves first."],
                ["bool get(int key, int& out_val) { misses++; out_val = key; return false; }", "No Cache: always a miss."],
                ["void put(int, int) { }", "No Cache: nothing to store."],
              ]),
            ],
          },
          keyIdea: {
            summary: "FIFO evicts by arrival order and never reorders on a hit; No Cache misses every request and is the baseline.",
            invariant: "FIFO hit = no change. No Cache hit ratio = 0.",
            time: "6 min",
            space: "map + queue · nothing",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Which data structure does fifo_cache.hpp use to remember arrival order?",
              options: ["A doubly linked list", "A std::queue<int>", "A sorted vector", "A stack"],
              answer: "A std::queue<int>",
              explain: "Keys are pushed at the back and evicted from the front, which is exactly first in, first out.",
            },
            {
              type: "truefalse",
              prompt: "No Cache always has a hit ratio of 0, no matter which workload is used.",
              answer: true,
              explain: "Its get() increments misses and returns false every time. That's why it's a baseline.",
            },
            {
              type: "spotbug",
              prompt: "Tap the line that would wrongly make this FIFO cache behave like LRU:",
              lines: [
                "auto it = map.find(key);",
                "if (it == map.end()) { misses++; return false; }",
                "hits++; order.push(key);",
                "out_val = it->second; return true;",
              ],
              bugLine: 2,
              explain: "Pushing the key again on a hit treats 'recent use' as important (and duplicates it in the queue). Real FIFO only counts the hit.",
            },
          ],
        },
        {
          id: "lru-u3-l2",
          title: "Four Kinds of Customers (6 min)",
          subtitle: "The workload generator: locality, random, cyclic and scan",
          xp: 25,
          vizId: "lrulab",
          vizPreset: "race",
          fromScratch: {
            conceptTitle: "Different request patterns break caches differently",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Four kinds of customers at a chai stall that remembers 8 orders",
                "nova",
                [
                  "Locality 80/20 is the regulars: 80% of orders are the same two drinks (keys 0 and 1), so the counter gets lots of HITs. Uniform random is tourists picking any of 32 items with equal chance: only about 8 out of 32, roughly 25%, can be remembered.",
                  "Cyclic C+1 is 9 friends taking turns when the counter remembers only 8. It always forgets exactly the friend who's next, so it gets 0% hits. That's called thrashing.",
                  "Sequential scan is someone reading all 16 menu items top to bottom, over and over. Each item is gone before it comes back, so that's 0% too. Seed 42 means the 'random' customers are the same every run, so the experiment can be repeated.",
                ],
                "Regulars = easy to cache. Tourists = luck. Looping groups bigger than the cache = 0%."
              ),
              mkSteps(
                "What each generator in workloads.hpp produces",
                "nova",
                [
                  "locality_80_20(n, 2, 30, seed): a coin flip below 0.80 picks a hot key (0..1), otherwise a cold key (2..31).",
                  "uniform_random(n, 32, seed): every key 0..31 is equally likely.",
                  "cyclic_c_plus_1(n, capacity): keys 0, 1, …, C, then repeat. With C = 8 that's 9 keys looping through 8 slots.",
                  "sequential_scan(n, 16): keys 0..15 in order, repeated. The random ones use std::mt19937 with the seed, so they're reproducible.",
                ],
                {
                  prompt: "Capacity 8, Cyclic C+1. Why do LRU and FIFO both get 0 hits?",
                  options: [
                    "The 9 keys never repeat",
                    "The seed is wrong",
                    "Each new key evicts exactly the key that's needed next",
                  ],
                  answer: "Each new key evicts exactly the key that's needed next",
                  explain: "The working set (9) is one bigger than the cache (8). The oldest key is always the next one requested, so it's always just been thrown out.",
                }
              ),
              mkCode("workloads.hpp decoded", "nova", [
                ["std::mt19937 rng(seed);", "A random number generator that gives the same sequence for the same seed (42)."],
                ["trace.push_back(coin(rng) < 0.80 ? hot(rng) : cold(rng));", "Locality: 80% hot keys, 20% cold keys."],
                ["for (int i = 0; i < n; i++) trace[i] = i % (capacity + 1);", "Cyclic: 0, 1, …, C, 0, 1, … always one more key than fits."],
                ["for (int i = 0; i < n; i++) trace[i] = i % key_space;", "Scan: 0..15 in order, again and again."],
                ['{"locality_80_20", locality_80_20(2000, 2, 30, seed)},', "main.cpp builds each workload with 2,000 requests."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Locality rewards LRU, uniform random is roughly capacity ÷ key space, and cyclic/scan patterns bigger than the cache get 0 hits.",
            invariant: "Working set > capacity with a loop = thrashing.",
            time: "6 min",
            space: "4 workloads × 2,000 requests",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each workload to the customers it imitates:",
              pairs: [
                ["Locality 80/20", "Regulars ordering the same 2 drinks"],
                ["Uniform random", "Tourists picking any of 32 items"],
                ["Cyclic C+1", "9 friends taking turns, 8 slots"],
                ["Sequential scan", "Reading all 16 items in order"],
              ],
              explain: "Each one stresses the policies differently, which is why the project uses all four.",
            },
            {
              type: "mcq",
              prompt: "Why does the project use a fixed seed (42) for the random workloads?",
              options: [
                "So every run produces the same requests and results can be repeated",
                "To make LRU faster",
                "Because 42 gives the most hits",
                "So FIFO and LRU get different requests",
              ],
              answer: "So every run produces the same requests and results can be repeated",
              explain: "Same seed → same 'random' sequence → hit and miss counts are exactly repeatable.",
            },
            {
              type: "predict",
              prompt: "Uniform random over 32 keys with capacity 8. Roughly what hit rate should any policy get?",
              stateBox: "32 equally likely keys · 8 slots",
              options: ["About 80%", "About 50%", "About 25%", "0%"],
              answer: "About 25%",
              explain: "With no pattern, about 8 of the 32 keys are in the cache at any time: 8 ÷ 32 = 25%. This Mac gave LRU 26.0% and FIFO 26.4%.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 4: BENCHMARKING & RESULTS (0:36–0:48) ───────────────── */
    {
      id: "lru_u4",
      unitNum: 4,
      co: "0:36–0:48",
      title: "Unit 4 · Benchmarking & the results",
      subtitle: "Neel's part: measure_policy, median & IQR, the CSV, and what the numbers mean",
      guidebook: {
        overview:
          "main.cpp is the referee. measure_policy runs one warm-up pass and then 5 timed passes of the same trace through a fresh cache, records hits, misses, evictions, pointer writes and estimated memory, and reports the median time, IQR, hit ratio and weighted cost. run_benchmarks prints a 12-row comparison and writes 24 rows to results/summary.csv. Presenter: Neel.",
        keyPoints: [
          "Same trace for every policy; each request is GET, and on a miss, PUT.",
          "1 warm-up run (discarded) + 5 measured runs by default (--runs changes it).",
          "Times are sorted: median = times[runs/2]; IQR = times[3·runs/4] − times[runs/4] (only when runs ≥ 4).",
          "Hit ratio = hits ÷ requests. Weighted cost = hits × 1 + misses × 50 (made-up, not real money or hardware cost).",
          "CSV: 12 rows (4 workloads × 3 policies) + 12 rows of Locality 80/20 scaling at 1k, 10k, 100k and 1M requests = 24 rows.",
          "Times change every run and every machine; hit counts are exactly repeatable on the same machine.",
        ],
        labProblems: [
          "With 5 runs, which sorted positions give the median and the IQR?",
          "Explain why No Cache has the smallest time but the worst cost.",
        ],
        cppSnippets: [
          {
            title: "Median and IQR (main.cpp, measure_policy)",
            code: "run_once(h, m, ev, ptrs, aux);            // warm-up, discarded\nstd::vector<double> times(runs);\nfor (int r = 0; r < runs; r++) times[r] = run_once(h, m, ev, ptrs, aux);\nstd::sort(times.begin(), times.end());\ndouble med = times[runs / 2];\ndouble iqr = runs >= 4 ? times[(3 * runs) / 4] - times[runs / 4] : 0.0;",
          },
        ],
        vizId: "lrulab",
      },
      lessons: [
        {
          id: "lru-u4-l1",
          title: "A Fair Race with a Stopwatch (6 min)",
          subtitle: "How measure_policy times and scores each policy",
          xp: 25,
          vizId: "lrulab",
          vizPreset: "results",
          fromScratch: {
            conceptTitle: "Same track, warm-up lap, middle lap wins",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Three runners, one track, and a referee with a stopwatch",
                "byte",
                [
                  "Neel's main.cpp is the race referee. LRU, FIFO and No Cache all run exactly the same track: the same list of 2,000 requests.",
                  "The first warm-up lap is thrown away, because the computer is still 'waking up'. Then come 5 timed laps. The referee sorts the lap times and keeps the middle one, the median, so one random hiccup can't ruin the result.",
                  "The score: every HIT costs 1 coin, every MISS costs 50 coins, and the lowest total wins. Everything goes into results/summary.csv.",
                ],
                "Same requests for everyone. Ignore the warm-up. Take the middle of 5 laps."
              ),
              mkSteps(
                "What measure_policy does for each policy and workload",
                "byte",
                [
                  "Build a fresh cache, then for every key: if GET misses, PUT it. A volatile 'sink' makes sure the compiler can't skip the loop.",
                  "Time each pass with std::chrono::steady_clock. Do 1 warm-up pass and throw its time away.",
                  "Do 5 measured passes, sort the times, median = times[2], IQR = times[3] − times[1].",
                  "Record hits, misses, evictions, pointer writes and estimated memory, then compute hit ratio and cost = hits + 50 × misses.",
                ],
                {
                  prompt: "Five sorted lap times: 0.022, 0.023, 0.024, 0.026, 0.031 ms. What's the median?",
                  options: ["0.022 ms", "0.024 ms", "0.0252 ms (the average)"],
                  answer: "0.024 ms",
                  explain: "With 5 runs the median is times[5/2] = times[2], the middle value. The slow 0.031 lap doesn't drag it up, unlike an average.",
                }
              ),
              mkCode("main.cpp: measure_policy and the CSV", "byte", [
                ["auto t0 = std::chrono::steady_clock::now();", "Start the stopwatch (steady_clock never jumps backwards)."],
                ["volatile long long sink = 0; ... sink += val;", "Stops the optimiser from deleting a loop whose result looks unused."],
                ["double med = times[runs / 2];", "Median of the sorted times."],
                ["h * 1 + m * 50", "Weighted total cost for this policy on this workload."],
                ['std::ofstream csv("results/summary.csv");', "Every row (24 of them) is written to a CSV you can open in Excel or Google Sheets."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Every policy gets the same trace, one discarded warm-up and 5 timed runs; the median and IQR summarise the times, and cost = hits + 50 × misses.",
            invariant: "Same input, fresh cache, middle of the sorted runs.",
            time: "6 min",
            space: "24 CSV rows",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why is the first (warm-up) run discarded?",
              options: [
                "Its results are wrong",
                "To save memory",
                "The CPU's caches and branch predictor haven't settled yet, so its time isn't representative",
                "Because No Cache needs it",
              ],
              answer: "The CPU's caches and branch predictor haven't settled yet, so its time isn't representative",
              explain: "The comment in main.cpp says exactly this. Hit and miss counts are the same on every run; only the time is affected.",
            },
            {
              type: "truefalse",
              prompt: "The median is used instead of the average so one unusually slow run can't distort the result.",
              answer: true,
              explain: "The middle value ignores a single outlier. The IQR (times[3] − times[1] for 5 runs) shows how spread out the runs were.",
            },
            {
              type: "predict",
              prompt: "How many rows does the default run write to results/summary.csv?",
              stateBox: "4 workloads × 3 policies  +  4 scaling sizes × 3 policies",
              options: ["12", "16", "24", "48"],
              answer: "24",
              explain: "12 rows for the four 2,000-request workloads, plus 12 rows of Locality 80/20 at 1,000, 10,000, 100,000 and 1,000,000 requests.",
            },
          ],
        },
        {
          id: "lru-u4-l2",
          title: "Reading the Scoreboard (6 min)",
          subtitle: "What the results show, and the traps in reading them",
          xp: 30,
          vizId: "lrulab",
          vizPreset: "results",
          fromScratch: {
            conceptTitle: "No policy wins everything",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "The scoreboard after the race (capacity 8, seed 42, run on this Mac)",
                "rex",
                [
                  "Locality 80/20: LRU hits 82.8% and beats FIFO's 78.5%. LRU keeps the regulars because every visit moves them to the front, while FIFO kicks them out on schedule.",
                  "Uniform random: LRU 26.0% vs FIFO 26.4%, basically a tie at about 8 ÷ 32. With no pattern, knowing what was 'recent' tells you nothing. Cyclic C+1 and Sequential scan: 0% for everyone.",
                  "No Cache has the fastest stopwatch (about 0.002 ms) but the worst cost (100,000 coins). It's 'fast' only because it never checks anything, and the program doesn't simulate the slow kitchen.",
                ],
                "LRU wins when there's locality. It ties on random. Nobody wins a loop bigger than the cache."
              ),
              mkSteps(
                "How to read the numbers without getting caught out",
                "rex",
                [
                  "Hit % is the main comparison. Cost follows directly from it: 2,000 requests with 0 hits = 2,000 × 50 = 100,000.",
                  "Evictions = misses − capacity once the cache is full (LRU locality: 343 misses − 8 = 335 evictions).",
                  "LRU's pointer_ops is 11,984 in every workload: a hit costs 6 pointer writes and so does a miss that evicts. FIFO and No Cache don't count any, so this isn't a like-for-like comparison.",
                  "Your report shows 84.2% vs 80.1% (a different compiler's random numbers). Times differ on every machine; the pattern of who wins is what matters.",
                ],
                {
                  prompt: "Why does No Cache show the smallest time in the table?",
                  options: [
                    "It does no lookups and no storage, and no slow backend is simulated",
                    "It's the best policy",
                    "It uses a faster hash map",
                  ],
                  answer: "It does no lookups and no storage, and no slow backend is simulated",
                  explain: "In real life every miss would be a slow trip to the database. The project models that with the 50-coin cost, not with time.",
                }
              ),
              mkCode("Reading results/summary.csv", "rex", [
                ["workload,policy,capacity,n_ops,runs,median_ms,iqr_ms,hits,misses,...", "The CSV header: one row per workload and policy."],
                ["locality_80_20,LRU,8,2000,5,...,1657,343,335,0.828500,18807,...", "LRU on locality: 1,657 hits, 343 misses, 335 evictions, cost 18,807."],
                ["locality_80_20,FIFO,8,2000,5,...,1569,431,423,0.784500,23119,...", "FIFO on the same requests: 88 fewer hits, cost 23,119."],
                ["cyclic_c_plus_1,LRU,8,2000,5,...,0,2000,1992,0.000000,100000,...", "Thrashing: 0 hits, and every miss after the first 8 evicts."],
              ]),
            ],
          },
          keyIdea: {
            summary: "LRU beats FIFO on Locality 80/20, they tie on uniform random (≈ 25%), and all policies get 0% on Cyclic C+1 and Sequential scan at capacity 8.",
            invariant: "The best policy depends on the access pattern.",
            time: "6 min",
            space: "12 standard rows",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "On Locality 80/20 (this Mac), what were LRU's and FIFO's hit rates?",
              options: ["LRU 26.0%, FIFO 26.4%", "LRU 82.8%, FIFO 78.5%", "Both 0%", "LRU 78.5%, FIFO 82.8%"],
              answer: "LRU 82.8%, FIFO 78.5%",
              explain: "LRU keeps the 2 hot keys near the front; FIFO evicts them every time they become the oldest arrival.",
            },
            {
              type: "truefalse",
              prompt: "No Cache's tiny execution time proves that not caching is the fastest approach in real systems.",
              answer: false,
              explain: "The program doesn't simulate a slow backend, so No Cache's time only measures doing nothing. Its cost (100,000) shows the real penalty.",
            },
            {
              type: "predict",
              prompt: "LRU, capacity 8, 2,000 requests, 343 misses. How many evictions?",
              stateBox: "First 8 misses fill empty slots · every later miss evicts",
              options: ["343", "8", "335", "1,657"],
              answer: "335",
              explain: "The first 8 misses fill the empty cache. Each of the remaining 335 misses has to evict something first.",
            },
            {
              type: "mcq",
              prompt: "Why are the report's numbers (84.2% vs 80.1%) slightly different from this Mac's (82.8% vs 78.5%)?",
              options: [
                "The code has a bug",
                "The report used a different seed",
                "The random distributions are implemented differently by each compiler's standard library",
                "The Mac has more memory",
              ],
              answer: "The random distributions are implemented differently by each compiler's standard library",
              explain: "std::mt19937 is identical everywhere, but uniform_int_distribution and uniform_real_distribution differ between libc++ (Mac) and libstdc++ (g++). The conclusions don't change.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 5: RUN, TEST, DEFEND (0:48–1:00) ───────────────── */
    {
      id: "lru_u5",
      unitNum: 5,
      co: "0:48–1:00",
      title: "Unit 5 · Run it, test it, defend it",
      subtitle: "Compile and run the project, run the 7 tests, and answer viva questions",
      guidebook: {
        overview:
          "Only a C++17 compiler is needed. Unzip code.zip, compile main.cpp, then run the trace (--trace) and the benchmark (default). The full project folder also has tests/test_caches.cpp (7 checks) and a Makefile; code.zip doesn't include them, so the lab's Run & test tab has the test file to copy.",
        keyPoints: [
          "Build: g++ -std=c++17 -O2 -Wall -Wextra main.cpp -o cache_eval",
          "Trace: ./cache_eval --trace → 9 steps ending [MRU] 4 -> 3 [LRU]",
          "Benchmark: ./cache_eval → 12-row table + results/summary.csv (24 rows). Options: --capacity N, --seed N, --runs N.",
          "Tests: g++ -std=c++17 -O2 -Wall -Wextra tests/test_caches.cpp -o run_tests && ./run_tests → 7 [PASS] lines (or make test).",
          "Windows: run .\\cache_eval.exe in PowerShell (MinGW-w64 or WSL). Mac: xcode-select --install gives you g++.",
          "Bad input is refused: --capacity 0 or an unknown option prints [ERR] and exits with code 1.",
        ],
        labProblems: [
          "Run ./cache_eval --capacity 16 and explain why Sequential scan jumps from 0% to about 99%.",
          "Each member: explain your file in 60 seconds without notes.",
        ],
        cppSnippets: [
          {
            title: "Commands (run in the folder that contains main.cpp)",
            code: "g++ -std=c++17 -O2 -Wall -Wextra main.cpp -o cache_eval\n./cache_eval --trace\n./cache_eval\n./cache_eval --capacity 16 --seed 7 --runs 9\n\n# tests (full project folder, or after copying tests/test_caches.cpp)\ng++ -std=c++17 -O2 -Wall -Wextra tests/test_caches.cpp -o run_tests && ./run_tests",
          },
          {
            title: "The invariant checker used after every test step (tests/test_caches.cpp)",
            code: "Node* cur = lru.head->next;\nwhile (cur != lru.tail) {\n    assert(cur->prev->next == cur && cur->next->prev == cur);\n    assert(lru.map.at(cur->key) == cur);\n    cur = cur->next;\n}\nassert((int)lru.map.size() <= lru.capacity);",
          },
        ],
        vizId: "lrulab",
      },
      lessons: [
        {
          id: "lru-u5-l1",
          title: "Run It in 3 Commands (6 min)",
          subtitle: "Compile, run the trace, run the benchmark, try your own settings",
          xp: 25,
          vizId: "lrulab",
          vizPreset: "run",
          fromScratch: {
            conceptTitle: "Recipe in, program out",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Turning a recipe into a dish",
                "nova",
                [
                  "C++ code is a recipe. A computer can't run a recipe, so the compiler (g++) cooks it into a program first. Unzip code.zip, open a terminal in that folder, and type: g++ -std=c++17 -O2 main.cpp -o cache_eval. That builds the program.",
                  "Next: ./cache_eval --trace. You'll see the 9-step sofa story from Unit 2, ending with [MRU] 4 -> 3 [LRU].",
                  "Then plain ./cache_eval runs the full race and prints a comparison table for 4 workloads × 3 policies. The last line says [OK] saved results/summary.csv (24 rows).",
                ],
                "Compile once, then run the trace and the benchmark."
              ),
              mkSteps(
                "Running it on your laptop",
                "nova",
                [
                  "Check you have a compiler: g++ --version. Mac: xcode-select --install. Windows: MinGW-w64 (MSYS2) or WSL. Linux: sudo apt install g++.",
                  "Compile in the folder with main.cpp: g++ -std=c++17 -O2 -Wall -Wextra main.cpp -o cache_eval (C++17 is needed for std::filesystem).",
                  "Run ./cache_eval --trace, then ./cache_eval. On Windows PowerShell, use .\\cache_eval.exe.",
                  "Experiment: --capacity 16 (bigger cache), --seed 7 (different random customers), --runs 9 (more timed laps). The CSV appears in a results folder next to where you ran it.",
                ],
                {
                  prompt: "You run ./cache_eval --capacity 0. What happens?",
                  options: [
                    "It runs with no cache",
                    "It prints [ERR] capacity and runs must be >= 1 and exits",
                    "It crashes with a segmentation fault",
                  ],
                  answer: "It prints [ERR] capacity and runs must be >= 1 and exits",
                  explain: "main() checks the options before running anything and returns exit code 1 for bad input.",
                }
              ),
              mkCode("main.cpp: reading the command line", "nova", [
                ['std::string mode = "--bench"; int cap = 8, seed = 42, runs = 5;', "The defaults: benchmark mode, capacity 8, seed 42, 5 runs."],
                ['else if (arg == "--capacity" && i + 1 < argc) cap = std::stoi(argv[++i]);', "Reads the number after --capacity."],
                ['else { std::cerr << "[ERR] unknown option: " << arg ...; return 1; }', "Any other word is refused."],
                ["if (cap < 1 || runs < 1) { ... return 1; }", "Capacity and runs must be at least 1."],
                ["if (mode == \"--trace\") run_trace_demo(); else run_benchmarks(cap, seed, runs);", "Pick the mode."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Compile main.cpp with C++17, run --trace for the 9-step demo and the default mode for the benchmark and CSV.",
            invariant: "g++ -std=c++17 -O2 main.cpp -o cache_eval",
            time: "6 min",
            space: "results/summary.csv",
          },
          challenges: [
            {
              type: "codeblocks",
              prompt: "Put the steps to run the project from code.zip in order:",
              tokens: [
                "1. Unzip code.zip and open a terminal in that folder",
                "2. g++ -std=c++17 -O2 main.cpp -o cache_eval",
                "3. ./cache_eval --trace",
                "4. ./cache_eval",
                "5. Open results/summary.csv",
              ],
              answerTokens: [
                "1. Unzip code.zip and open a terminal in that folder",
                "2. g++ -std=c++17 -O2 main.cpp -o cache_eval",
                "3. ./cache_eval --trace",
                "4. ./cache_eval",
                "5. Open results/summary.csv",
              ],
              explain: "Compile first, then the two run modes. The benchmark is the one that writes the CSV.",
            },
            {
              type: "fillblank",
              prompt: "Complete the command that runs the step-by-step demo:",
              codeBefore: "./cache_eval ",
              codeAfter: "",
              options: ["--trace", "--bench", "--capacity", "--demo"],
              answer: "--trace",
              explain: "--trace runs run_trace_demo() (capacity 2, 9 operations). No option, or --bench, runs the benchmark.",
            },
            {
              type: "mcq",
              prompt: "Why is -std=c++17 needed when compiling?",
              options: [
                "It makes the program faster",
                "main.cpp uses std::filesystem to create the results folder, which needs C++17",
                "Without it, LRU becomes FIFO",
                "It turns on the tests",
              ],
              answer: "main.cpp uses std::filesystem to create the results folder, which needs C++17",
              explain: "std::filesystem::create_directories(\"results\") is a C++17 feature (structured bindings in run_benchmarks are too).",
            },
          ],
        },
        {
          id: "lru-u5-l2",
          title: "Crash-Test It & Survive the Viva (6 min)",
          subtitle: "The 7 tests, what each proves, and the questions you'll get",
          xp: 30,
          vizId: "lrulab",
          vizPreset: "run",
          fromScratch: {
            conceptTitle: "Prove it works before you demo it",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Crash-testing a car before anyone drives it",
                "rex",
                [
                  "Car companies crash-test cars with dummies before anyone drives them. tests/test_caches.cpp crash-tests the cache. First, compile and run it.",
                  "The edge cases come first: an empty cache, capacity 1, the same key 10 times (1 miss + 9 hits), updating a key, and the 9-step capacity 2 trace.",
                  "Then capacity 0 must be refused, and 400 random operations are checked after every single one. The checker walks the whole conga line and confirms every hand-hold matches both ways and the clipboard agrees. 7 out of 7 PASS means it's safe to demo.",
                ],
                "7 [PASS] lines = the cache keeps its promises, even in weird cases."
              ),
              mkSteps(
                "Running the tests and what each one proves",
                "rex",
                [
                  "Run: g++ -std=c++17 -O2 -Wall -Wextra tests/test_caches.cpp -o run_tests && ./run_tests (or make test in the full folder). code.zip has no tests folder, so copy it from the lab's Run & test tab.",
                  "empty_trace, capacity_1, repeated_single_key, put_update_no_growth, c2_hand_worked_trace: normal and edge behaviour.",
                  "invalid_capacity: LRUCache(0) must throw. random_400_step_fuzz_and_cyclic: 400 random GET/PUTs with check_dll() after each, plus Cyclic C+1 giving 0 hits for LRU, FIFO and No Cache.",
                  "If any assert fails, the program stops right there and you don't see the remaining [PASS] lines.",
                ],
                {
                  prompt: "What does check_dll() verify after each step?",
                  options: [
                    "That the cache is sorted by key",
                    "That the program ran fast enough",
                    "Every prev/next link matches both ways, the map points at each node, and size ≤ capacity",
                  ],
                  answer: "Every prev/next link matches both ways, the map points at each node, and size ≤ capacity",
                  explain: "It walks from head->next to tail, checking cur->prev->next == cur, cur->next->prev == cur, and map.at(cur->key) == cur.",
                }
              ),
              mkCode("tests/test_caches.cpp highlights", "rex", [
                ["assert(rep.misses == 1 && rep.hits == 9 && rep.evictions == 0);", "Same key 10 times: only the first is a miss."],
                ["assert(upd.get(1, val) && val == 99 && !upd.get(2, val));", "LRU after put 1, put 2, put 1 (new value), put 3: updating key 1 refreshed it, so key 2 was evicted."],
                ["assert(!f_upd.get(1, val) && f_upd.get(2, val) && val == 20);", "FIFO on the same steps: the update didn't refresh key 1, so key 1 was evicted."],
                ["try { LRUCache bad(0); } catch (const std::invalid_argument&) { threw = true; }", "Capacity 0 must be refused."],
                ["assert(cyc_l.hits == 0 && cyc_f.hits == 0 && nc.hits == 0);", "Cyclic C+1 really does give 0 hits."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Seven tests cover edge cases, the hand-worked trace, invalid capacity and a 400-step random check of every linked-list link.",
            invariant: "7 / 7 PASS before you demo.",
            time: "6 min",
            space: "7 tests",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each test to what it proves:",
              pairs: [
                ["repeated_single_key", "1 miss, then 9 hits"],
                ["put_update_no_growth", "Updating a key doesn't add a slot"],
                ["invalid_capacity", "Capacity 0 is refused"],
                ["random_400_step_fuzz", "Links stay correct after random operations"],
              ],
              explain: "Being able to say what each test proves is an easy viva win.",
            },
            {
              type: "mcq",
              prompt: "An examiner asks: 'Why not just use a vector for LRU order?' Best answer?",
              options: [
                "Vectors can't store integers",
                "Vectors are not part of C++",
                "Vectors are always slower than maps",
                "Moving or removing an item from the middle of a vector shifts everything after it (O(n)); a linked list does it in O(1) by address",
              ],
              answer: "Moving or removing an item from the middle of a vector shifts everything after it (O(n)); a linked list does it in O(1) by address",
              explain: "That's the core reason for the doubly linked list: every hit moves a node, so moves must be cheap.",
            },
            {
              type: "truefalse",
              prompt: "The project's results show LRU is the best policy for every workload.",
              answer: false,
              explain: "LRU wins on Locality 80/20, roughly ties FIFO on uniform random, and gets 0% like everyone else on Cyclic C+1 and Sequential scan.",
            },
          ],
        },
      ],
    },
  ],
};

export const LRU_QUIZ = [
  { q: "What does LRU stand for, and what does it evict?", o: ["Least Recently Used — the item unused for the longest time", "Last Requested Unit — the newest item", "Least Random Update — a random item", "Linear Replacement Unit — the smallest key"], c: "A" },
  { q: "Which two data structures does the project's LRU cache combine?", o: ["unordered_map<int, Node*> and a doubly linked list", "A stack and a queue", "A vector and a set", "Two arrays"], c: "A" },
  { q: "Where is the least recently used node in the linked list?", o: ["Just before the dummy tail (tail->prev)", "Just after the dummy head", "In the middle", "In the hash map"], c: "A" },
  { q: "Why do the dummy head and tail nodes exist?", o: ["So every real node always has neighbours, removing empty-list special cases", "To store the hit counter", "To make the list sorted", "They hold the most popular keys"], c: "A" },
  { q: "How many pointer writes do unlink() and add_front() make together on an LRU hit?", o: ["6 (2 + 4)", "1", "3", "12"], c: "A" },
  { q: "What does LRU's PUT do when the key already exists?", o: ["Updates the value and moves the node to the front", "Inserts a duplicate node", "Evicts the key", "Counts a miss"], c: "A" },
  { q: "What does FIFO do on a cache hit?", o: ["Counts the hit and changes nothing", "Moves the key to the back of the queue", "Evicts the key", "Doubles the capacity"], c: "A" },
  { q: "Capacity 2: insert A, insert B, use A, insert C. Which are evicted by LRU and FIFO?", o: ["LRU evicts B, FIFO evicts A", "LRU evicts A, FIFO evicts B", "Both evict A", "Both evict B"], c: "A" },
  { q: "What is No Cache's hit ratio on any workload?", o: ["0%", "25%", "50%", "100%"], c: "A" },
  { q: "In Locality 80/20, how are keys chosen?", o: ["80% from 2 hot keys, 20% from 30 cold keys", "80% random, 20% sequential", "Keys 0 to 80 then 0 to 20", "Only 2 keys in total"], c: "A" },
  { q: "Why does Cyclic C+1 give 0% hits for LRU and FIFO?", o: ["C+1 keys loop through C slots, so the next key needed was always just evicted", "The keys are random", "The seed is 0", "FIFO crashes"], c: "A" },
  { q: "Why does the project use a fixed seed (42) with std::mt19937?", o: ["So random workloads are identical on every run and results can be repeated", "To make LRU win", "To use less memory", "Because the compiler needs it"], c: "A" },
  { q: "How many requests does each standard workload use in the default benchmark?", o: ["2,000", "100", "1,000,000", "32"], c: "A" },
  { q: "With 5 measured runs, which sorted positions give the median and IQR?", o: ["Median times[2]; IQR times[3] − times[1]", "Median times[0]; IQR times[4] − times[0]", "Median is the average of all 5", "There is no IQR"], c: "A" },
  { q: "What is the project's weighted total cost formula?", o: ["hits × 1 + misses × 50", "hits × 50 + misses × 1", "misses ÷ hits", "time × capacity"], c: "A" },
  { q: "How many rows does the default run write to results/summary.csv?", o: ["24 (12 standard + 12 scaling)", "12", "4", "48"], c: "A" },
  { q: "On this Mac, Locality 80/20 with capacity 8 gave which hit rates?", o: ["LRU 82.8%, FIFO 78.5%", "LRU 26.0%, FIFO 26.4%", "LRU 0%, FIFO 0%", "LRU 50%, FIFO 50%"], c: "A" },
  { q: "Why is No Cache's very small execution time misleading?", o: ["It does no work and the program doesn't simulate a slow backend", "It uses a faster CPU core", "Its timer is broken", "It skips the warm-up"], c: "A" },
  { q: "Why is LRU's pointer_ops 11,984 in every workload?", o: ["A hit and an evicting miss both cost 6 pointer writes: 8 × 4 + 1,992 × 6", "It's a hard-coded constant", "Because hits are always 1,984", "It counts FIFO's operations too"], c: "A" },
  { q: "Which command compiles the project?", o: ["g++ -std=c++17 -O2 main.cpp -o cache_eval", "python main.cpp", "javac main.cpp", "make clean"], c: "A" },
  { q: "What does ./cache_eval --trace print last?", o: ["Op #09 GET(4) -> HIT (val=40) | [MRU] 4 -> 3 [LRU]", "[OK] saved results/summary.csv", "[PASS] empty_trace", "Nothing"], c: "A" },
  { q: "What happens with ./cache_eval --capacity 0?", o: ["[ERR] capacity and runs must be >= 1, exit code 1", "It runs with no cache", "It crashes", "It uses capacity 8"], c: "A" },
  { q: "What does check_dll() in tests/test_caches.cpp verify?", o: ["Every prev/next link matches both ways, the map points to each node, and size ≤ capacity", "That keys are sorted", "That runs are fast", "That FIFO has 0 pointer operations"], c: "A" },
  { q: "Why might your hit rates differ slightly from the report's?", o: ["uniform_int/real_distribution are implemented differently by libc++ and libstdc++", "The code is random every run", "The report is wrong", "Capacity changes by itself"], c: "A" },
];

export const LRU_MODULE_CARDS = [
  ["LRU · Unit 1 Basics", "What are a hit, a miss and an eviction?", "Hit: the key is already in the cache (cost 1). Miss: it isn't, so fetch it and insert it (cost 50). Eviction: the cache is full, so one item is thrown out first."],
  ["LRU · Unit 1 Basics", "LRU vs FIFO vs No Cache in one line each?", "LRU evicts the item unused for the longest. FIFO evicts the oldest arrival (hits don't matter). No Cache stores nothing, so every request misses."],
  ["LRU · Unit 1 Basics", "Capacity 2: A, B, use A, C. What do LRU and FIFO evict?", "LRU evicts B (least recently used). FIFO evicts A (arrived first), even though A was just used."],
  ["LRU · Unit 2 LRU build", "Which two structures make LRU O(1)?", "unordered_map<int, Node*> finds a key's node instantly; a doubly linked list keeps usage order (MRU after head, LRU before tail)."],
  ["LRU · Unit 2 LRU build", "Why does each Node store its key?", "So eviction can call map.erase(victim->key) in O(1) after taking tail->prev."],
  ["LRU · Unit 2 LRU build", "What do unlink() and add_front() do?", "unlink: neighbours point past the node (2 pointer writes). add_front: insert right after the dummy head (4 pointer writes)."],
  ["LRU · Unit 2 LRU build", "What does PUT do on a full cache with a new key?", "victim = tail->prev; unlink; map.erase(victim->key); delete; evictions++; then new node, map[key] = node, add_front."],
  ["LRU · Unit 2 LRU build", "What is the final order in ./cache_eval --trace?", "[MRU] 4 -> 3 [LRU] after 9 operations on a capacity 2 cache (2 evictions, 3 hits, 2 misses)."],
  ["LRU · Unit 3 FIFO & workloads", "How does FIFO work in this project?", "unordered_map<int, int> for lookup + std::queue<int> for arrival order. Hit = no change. Full = pop the queue's front."],
  ["LRU · Unit 3 FIFO & workloads", "What does No Cache do?", "get() always misses (misses++), put() does nothing, aux memory 0. It's the baseline."],
  ["LRU · Unit 3 FIFO & workloads", "Describe the four workloads.", "Locality 80/20 (2 hot keys, 30 cold), Uniform random (32 keys), Cyclic C+1 (C+1 keys looping), Sequential scan (16 keys in order)."],
  ["LRU · Unit 3 FIFO & workloads", "Why is Cyclic C+1 always 0% for LRU and FIFO?", "The working set is one bigger than the cache, so the key needed next is always the one just evicted (thrashing)."],
  ["LRU · Unit 4 Benchmark", "How does measure_policy time a policy?", "Fresh cache per pass, get-then-put loop, steady_clock. 1 warm-up (discarded) + 5 runs, sorted: median times[2], IQR times[3] − times[1]."],
  ["LRU · Unit 4 Benchmark", "What metrics are reported?", "Hits, misses, evictions, hit ratio, median and IQR time, weighted cost (hits + 50 × misses), LRU pointer writes and estimated memory."],
  ["LRU · Unit 4 Benchmark", "What are the key results (this Mac, C=8, seed 42)?", "Locality: LRU 82.8% vs FIFO 78.5%. Uniform: 26.0% vs 26.4%. Cyclic & scan: 0% for all. No Cache: 0%, cost 100,000."],
  ["LRU · Unit 4 Benchmark", "What does results/summary.csv contain?", "24 rows: 4 workloads × 3 policies (2,000 requests) + Locality 80/20 at 1k, 10k, 100k and 1M requests × 3 policies."],
  ["LRU · Unit 4 Benchmark", "Why do your numbers differ from the report?", "mt19937 is the same everywhere, but libc++ (Mac) and libstdc++ (g++) implement the distributions differently. The conclusions don't change."],
  ["LRU · Unit 5 Run & test", "How do you compile and run it?", "g++ -std=c++17 -O2 -Wall -Wextra main.cpp -o cache_eval, then ./cache_eval --trace and ./cache_eval (Windows: .\\cache_eval.exe)."],
  ["LRU · Unit 5 Run & test", "How do you run the tests?", "g++ -std=c++17 -O2 -Wall -Wextra tests/test_caches.cpp -o run_tests && ./run_tests (or make test) → 7 [PASS] lines."],
  ["LRU · Unit 5 Run & test", "What are the project's honest limitations?", "Generated integer traces, not real traffic; no simulated backend delay; memory is estimated; pointer_ops only counts LRU's writes."],
];

export const LRU_MIXED_BLITZ = {
  id: "lru-mixed-blitz",
  title: "LRU Project Rapid Viva Blitz",
  subtitle: "Policies, the O(1) design, workloads, benchmark numbers and how to run it",
  vizId: "lrulab",
  keyIdea: {
    summary: "Rapid 5-check rehearsal across LRU's map + linked list design, FIFO vs LRU eviction, workloads, results and the run commands.",
    invariant: "Map finds it, list orders it, tail->prev gets evicted.",
    time: "3 min blitz",
    space: "All 5 units",
  },
  challenges: [
    {
      type: "mcq",
      prompt: "Capacity 2: insert A, insert B, use A, insert C. What does LRU evict?",
      options: ["A", "B", "C", "Nothing"],
      answer: "B",
      explain: "Using A made it the most recent, so B is the least recently used.",
    },
    {
      type: "matchpairs",
      prompt: "Match each piece to its role:",
      pairs: [
        ["unordered_map<int, Node*>", "Find a key's node in O(1)"],
        ["Doubly linked list", "Keep usage order"],
        ["std::queue<int>", "FIFO arrival order"],
        ["Seed 42", "Repeatable random workloads"],
      ],
      explain: "Four anchors that cover most of the viva.",
    },
    {
      type: "predict",
      prompt: "Cyclic C+1 with capacity 8 and 2,000 requests. What is LRU's weighted cost?",
      stateBox: "0 hits · 2,000 misses · cost = hits + 50 × misses",
      options: ["2,000", "18,807", "100,000", "16,000"],
      answer: "100,000",
      explain: "Thrashing gives 0 hits, so 2,000 × 50 = 100,000, the same as No Cache.",
    },
    {
      type: "fillblank",
      prompt: "Complete the compile command:",
      codeBefore: "g++ -std=",
      codeAfter: " -O2 main.cpp -o cache_eval",
      options: ["c++17", "c++98", "python3", "java17"],
      answer: "c++17",
      explain: "C++17 is required for std::filesystem, which creates the results folder.",
    },
    {
      type: "truefalse",
      prompt: "On Locality 80/20, LRU gets a higher hit rate than FIFO.",
      answer: true,
      explain: "82.8% vs 78.5% on this Mac (84.2% vs 80.1% in the report): LRU keeps the hot keys at the front.",
    },
  ],
};
