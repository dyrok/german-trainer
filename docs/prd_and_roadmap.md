# Master Product Requirements Document & Roadmap (`docs/prd_and_roadmap.md`)

**Lead:** `product_manager_agent`
**Target Version:** `2.0.0`

---

## 1. Product Vision
Evolve the multi-subject spaced-repetition app into **AlgoLingo** — an animation-first, Duolingo-styled interactive learning platform uniting **DSA 1 + DSA 2 (full 5-module university syllabus)**, **100 solved HackerRank & LeetCode problems with 3-tier progressive animated hints**, and seamless **German A1, React, and Aptitude** learning paths.

---

## 2. Core Functional Requirements

### R1 — Unified DSA 1 + DSA 2 Curriculum with Clear Separation
- Single `DSA` subject containing two distinct, switchable sections:
  - **Section 1: DSA 1 — Core Foundations** (Units 1–5: Complexity & Pseudocode, Arrays/Strings/Search, Sorting, Stacks/Queues/Basic Linked Lists, Binary Trees & BST Basics).
  - **Section 2: DSA 2 — Advanced Algorithms & Structures** (Units 6–10 matching Modules I–V):
    - Unit 6 / Module I: Array Optimization Techniques (Two-Pointer, Sliding Window Fixed/Variable, Prefix/Suffix/Difference Arrays, Kadane's + Circular).
    - Unit 7 / Module II: Advanced Linked Lists (Singly Review & Merge Sorted, Reverse & Reverse in K-Groups, Floyd's Cycle Detection & Loop Removal, Fast/Slow Middle & Delete Nth from End & Rotate/Deduplicate).
    - Unit 8 / Module III: Advanced Trees & Heaps (Inorder/Preorder/Postorder + Call Stack, BST Insert/Search/Delete, AVL Rotations & Red-Black Intro, Min/Max Heap, Heapify, Heap Sort, Priority Queue).
    - Unit 9 / Module IV: Hashing & Graph Representation (Hash Functions, Linear/Quadratic Probing, Chaining, Adjacency Matrix/List, Weighted/Directed, Edge-list File Input).
    - Unit 10 / Module V: Graph Algorithms (BFS, DFS, Connected Components, Dijkstra, Bellman-Ford + Negative Cycle Detection, Kruskal's & Prim's MST).
- Unit Guidebooks with mental models, comparison tables, lab exercises, textbooks (Karumanchi, CLRS 4th Ed, Weiss), and external links (GFG, LeetCode, VisuAlgo).

### R2 — Animation-First Explanations & 16 Interactive Visualizers
- Every DSA lesson starts with **Watch & Explore**: deterministic animation player (`Play/Pause`, `Step Back`, `Step Forward`, `Speed 0.5x/1x/2x`, `Scrubber`), live frame narration, synced pseudocode highlight, and complexity pills.
- Followed by Duolingo-style active-recall checkpoints (`predict`, `mcq`, `codeblocks` word-bank).

### R3 — Duolingo Userflows & Gamification
- 3-column desktop / mobile bottom-nav shell, Course Switcher HUD, Streak, Gems, 5 Hearts (auto-regen, Gem/Practice refill, Unlimited Exam Mode toggle).
- Sinuous S-curve stepping-stone path, colored Unit Banners, floating `START` bubble, Treasure Chests, Unit Boss Challenges, slide-up Green/Coral feedback drawers, and celebration screens.
- Duolingo paths provided for German A1, React, and Aptitude so switching subjects retains full feature parity.

### R4 — Code 100 Practice Arena (50 HackerRank + 50 LeetCode)
- Complete database of all 100 specified problems with exact titles, topics, difficulties, and platform URLs.
- Search, Platform filter (`All 100`, `HackerRank 50`, `LeetCode 50`), Topic Category filter, Difficulty filter, Solved/Bookmarked filters, and Random Unsolved button.
- Progressive 3-Tier Hint Funnel:
  - **Hint 1:** Intuition nudge.
  - **Hint 2:** Algorithmic strategy + interactive `<AnimatedPseudocode />` dry-run visualizer with live variable watch and highlighted data strip.
  - **Hint 3:** Complete C++17 & Python 3 code with copy button, line-by-line explanation, Time/Space complexity, edge cases, and AI Tutor chat launch.

### R5 — Legacy Feature & Data Preservation
- Zero-loss `v2 -> v3` state migration preserving SRS decks/scheduling, German drills/mock tests, React modules/quizzes, Aptitude Solve Set & KaTeX Formula Sheet, Groq AI Tutor, Cloud Sync, Leaderboard, Shop, Achievements, and Admin Panel.

---

## 3. Phase-Wise Delivery Roadmap

| Phase | Milestone | Target Version |
|---|---|---|
| Phase 0 | Environment `bun install` + 5-Agent Documentation (`docs/`) | `1.1.0` |
| Phase 1 | Tailwind Dark Class, `Nunito` + `JetBrains Mono`, `styles.css`, `Mascot.jsx` & Duolingo Atoms | `1.2.0` |
| Phase 2 | DSA 2 Quiz/Cards/Glossary in `data.js` + Complete `dsaCurriculum.js` (DSA 1 + DSA 2 + Subject Paths) | `1.4.0` |
| Phase 3 | 16 Animation-First Visualizers (`VizShell` + DSA 1 + DSA 2 Modules I–V + `VisualizerRegistry`) | `1.6.0` |
| Phase 4 | `UnitGuidebook`, `LearningPath`, `LessonRunner` (Checkpoints + Feedback Drawer + Celebration) | `1.7.5` |
| Phase 5 | 100 HackerRank + LeetCode Problems + `<AnimatedPseudocode />` + `<CodingPracticeArena />` | `1.9.0` |
| Phase 6 | Duolingo 3-Col App Shell Refactor, Hearts/Exam Mode, Migration `v3`, Full Integration | `1.9.5` |
| Phase 7 | Production Build, Node Integrity Verification, Playwright Desktop/Mobile QA & Polish | `2.0.0` |


---

## v3.0 Expansion — C++17 Native, Duolingo UX & Installable PWA (`product_manager_agent`)

### Release Targets
- **Phase 8 (`v2.2.0`) — Favicon, Raster Icons & Full Installable PWA**: New Owl+C++ SVG icon, Chromium-generated PNG icon pack (`32`, `180`, `192`, `512`, `maskable-512`), `manifest.webmanifest` shortcuts & display overrides, `algolingo-v3` SW, `InstallAppModal`.
- **Phase 9 (`v2.4.0`) — C++17 First Everywhere**: `CppCode.jsx` syntax highlighter, C++17 traces across all 16 visualizers (`VizShell` + 5 visualizer modules), **"C++17 STL Blueprint"** templates inside `UnitGuidebook`, C++17-primary `CodingPracticeArena` + STL badges + `AnimatedPseudocode`.
- **Phase 10 (`v2.6.0`) — True Duolingo Curriculum & Lesson Engine**: `fillblank`, `matchpairs`, and `spotbug` C++17 challenges woven across DSA 1 & DSA 2; `LessonRunner` multi-mechanic UI, Owl speech bubbles, combo banners, mistake-review bridge, exit sheet, and Daily XP celebration roll-up.
- **Phase 11 (`v2.8.0`) — Duolingo Onboarding, 3D Puck Path & Web Audio**: 4-step `DuoOnboarding`, compact sticky section bar, 3D cylindrical pucks with SVG progress ring, Owl companions on path, unit-colored popovers, rich Web Audio chimes + Daily XP Goal persistence in `App.jsx`.
- **Phase 12 (`v3.0.0`) — Final Build, PWA & Multi-Mechanic Playwright QA**: Zero-error `vite build`, full data/schema/PWA validation, and comprehensive Desktop + Mobile Playwright visual & functional QA.


---

## v4.0 Expansion — Phases 13–16 Roadmap (`product_manager_agent`)
- **Phase 13**: Animated character cast (`Byte`, `Nova`, `Rex`) & organic SVG keyframes.
- **Phase 14**: `CppGlanceViz` + Unit 0 `C++ Basics & Code Glancing` + plain-English beginner guides across all 17 Visual Labs.
- **Phase 15**: Strict Treasure Chest gating + `truefalse`/`glance`/`Tiny Hint`/sync `MatchPairs` + Mixed C++ Blitz quiz.
- **Phase 16**: Web Notification + Streak Nudge Reminder System + full v4 Playwright QA.


## v4.1 Zero-Prior-Knowledge & ASD-STE100 Standard (`product_manager_agent`)
- Completed full v4.0 + v4.1 roadmap integration: Unit 0 C++ Kickstart, 8 Duolingo quiz mechanics, strict Treasure Chest unit gating, living mascot trio animations, Daily Study Reminders, all 27 Zero-Prior-Knowledge From-Scratch Concept Walkthroughs, and ASD-STE100 Simplified Technical English across all 17 Visual Labs and C++17 step traces.


---

## v5.0.0 Roadmap Addendum — Apple Liquid Glass & Universal Drag Physics
- Ship `v5.0.0` Apple UI Overhaul:
  - GPU multi-layer Liquid Glass navbar, floating frosted dock (`isolation: isolate`), and Obsidian dark theme.
  - Shared-element `layoutId` interruptible transitions (`framer-motion`) across desktop sidebar, mobile dock scrubbing, segmented controls, and stage views.
  - Universal draggability: reorderable right-rail cards, corner-snapping floating companion widget, swipeable flashcards/nudge banners/concept cards, swipe-to-dismiss modal sheets, rubber-band pucks & mascots, reorderable C++ `codeblocks`, and drag-to-match `matchpairs`.
  - UI consistency audit & fixes (375px mobile top bar spacing, symmetrical concentric puck ring, Dynamic Island flash toast, single non-duplicated Install App placement).


---

## v5.5.0 Addendum — Product Roadmap Extension (Phases 23–25)

- **Milestone Target (`v5.5.0`)**: Ship full Semester 3 multi-subject mastery alongside `C++ DSA`, `German A1`, `React`, and `Aptitude`:
  - **AI Tools & Prompt Engineering (`ai`)**: CO1–CO5 across 5 units, 20 lessons, Prompt & Automation Workflow Lab (`promptlab`), 20 syllabus MCQs, 30 SM-2 flashcards, and 16 curated free AI certifications.
  - **Software Engineering & Project Management (`sepm`)**: CO1–CO5 across Modules I–V as 5 units, 20 lessons, SDLC / CPM / Scrum Burndown Lab (`sepmlab`), 20 syllabus MCQs, 30 SM-2 flashcards, practical app case studies, and 2 core certifications + PMP path.
  - **Machine Learning Fundamentals (`ml`)**: CO1–CO5 across Modules I–IX structured into 5 cohesive units, 20 lessons, Regression / Metrics / K-Means / Perceptron Sklearn Lab (`mllab`), 25 syllabus MCQs, 36 SM-2 flashcards, and Kaggle Intro & Intermediate ML certifications.
- **Quality Gates**:
  - `CppCode.jsx` dark-mode contrast fix verified live on `C++` and `Python/Sklearn` code blocks.
  - Automated structural audit confirming `20` Visual Labs, `60` Sem 3 lessons, `45` STE-100 from-scratch decks, zero broken visualizer/lesson IDs, `bun run build` green, and Playwright QA across desktop light, obsidian dark, all 3 Sem 3 subjects, and 375px mobile navigation.
