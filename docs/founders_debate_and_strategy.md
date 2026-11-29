# Co-Founders Strategy Debate & Mandate (`docs/founders_debate_and_strategy.md`)

**Lead:** `founders_agent`

---

## 1. The Debate

### Systems & Pedagogy Hacker ("Depth First") vs. Consumer Growth Strategist ("Duolingo Retention")

1. **Topic: Should DSA 2 Lessons lock behind DSA 1 completion?**
   - *Growth Strategist:* Strict locking mimics Duolingo's original path and builds linear dopamine.
   - *Systems Hacker:* College students have mid-terms on AVL Trees and Dijkstra *tomorrow*. Locking Unit 8 behind Unit 1 kills utility for 80% of CS undergrads.
   - *Resolution:* **Guided Path with Free-Explore Jump.** Highlight the next uncompleted node with the bouncing `START` bubble so beginners get clear sequence, while allowing any Unit or Lesson node to be opened on demand.

2. **Topic: Hearts Penalty — Authentic Friction or Unnecessary Blocker?**
   - *Growth Strategist:* 5 Hearts raise stakes on checkpoints so users think before tapping random answers.
   - *Systems Hacker:* Blocking an exam-night student behind a 15-minute paywall/timer is hostile.
   - *Resolution:* Keep 5 Hearts with auto-regen (1 every 15 min) + instant 50-Gem refill + Free Quick Refill, AND expose a prominent **"Unlimited Hearts (Exam Mode)"** toggle right inside the Hearts HUD popover.

3. **Topic: Visualizers vs. Flashcards as Primary Mode**
   - *Systems Hacker:* A student cannot memorize Floyd's loop-start proof or AVL LR double rotation from text flashcards alone. Every lesson MUST open with a live interactive simulation first.
   - *Growth Strategist:* Interactive "Predict Next Step" + "Tap-the-Code-Blocks" checkpoints immediately after the animation lock the visual into active recall while keeping sessions snappy (under 4 minutes).
   - *Resolution:* **Animation-First Lesson Architecture.** Watch & Explore (Interactive Viz + Key Idea) -> Active Recall Checkpoints -> Celebration, while keeping SM-2 SRS flashcards in the dedicated `Review` tab for long-term spaced retention.

4. **Topic: Coding 100 Arena — Single Language or Dual C++ / Python?**
   - *Systems Hacker:* Karumanchi/Weiss college labs require C++ (`vector`, pointers, STL `priority_queue`), while LeetCode/interviews often use Python.
   - *Growth Strategist:* A clean C++ / Python switch inside Hint 3 satisfies both university practicals and placement prep without cluttering Hint 1 or Hint 2.
   - *Resolution:* **Language-agnostic Animated Pseudocode in Hint 2 + Dual C++17 (default) & Python 3 in Hint 3.**

---

## 2. Executive Priority Mandate

- **P0 (Must-Ship Core):**
  - Unified DSA course separating **DSA 1 (Foundations, Units 1–5)** and **DSA 2 (Advanced Syllabus Modules I–V, Units 6–10)**.
  - All **16 deterministic visualizers** with step-back/step-forward/play/speed/scrubber & synced pseudocode.
  - Duolingo shell (3-column desktop, mobile bottom nav, Top HUD, S-curve path, Guidebooks, LessonRunner with feedback drawers).
  - **100 HackerRank + LeetCode problems** with 3-tier progressive hints including live `<AnimatedPseudocode />` dry-runs in Hint 2 and C++/Python solutions in Hint 3.
  - Zero data loss migration (`v2` -> `v3`) preserving German A1, React, Aptitude, SRS cards, Streak, XP, and Firebase sync.
- **P1 (Craft & Polish):**
  - Custom 5-mood `AlgoMascot` SVG, Duolingo dark slate theme across legacy + new components, Unit Treasure Chests, Unit Boss Challenges, and Bookmarks/Random Unsolved picker in Code 100.
- **P2 (Future Roadmap):**
  - In-browser WebAssembly/Pyodide live code execution sandbox & social friend-duels.


---

## v3.0 Expansion — C++17 Native, Duolingo UX & Installable PWA (`founders_agent`)

### Strategic Debate: Visual Style vs. True Habit Engine + C++ Focus
- **Systems Hacker Critique**: "Putting green rounded buttons on top of generic MCQ quizzes and Python-ish pseudocode feels like a theme skin, not Duolingo — and competitive programmers + CS students live in C++17 STL (`vector`, `unordered_map`, `priority_queue`, `ListNode*`)."
- **Growth Strategist Response**: "True Duolingo magic comes from **onboarding momentum**, **clean vertical scrolling with minimal chrome above the path**, **micro-variety across challenges** (fill-in-the-blank, tap-to-match pairs, spot-the-bug, code assembly), **mistake recovery beats**, and **desktop/mobile standalone app presence** via a crisp C++ Owl dock icon."

### Executive Mandate (v3.0 P0)
1. Standardize every visualizer, guidebook, checkpoint, and Code 100 default view on **C++17 + STL** while keeping Python 3 as an optional side tab and preserving German A1, React, and Aptitude tracks.
2. Replace the heavy top path banner and login double-gate with `DuoOnboarding`, compact sticky Section Switcher, 3D puck nodes + owl companions, and multi-mechanic `LessonRunner`.
3. Ship verified raster PNG icons + Web App Manifest + `algolingo-v3` Service Worker + `InstallAppModal`.


---

## v4.0 Expansion — Retention & Fairness Mandate (`founders_agent`)

### Key Policy Updates (v4.0)
1. **Fair Gem Economy**: Lock Treasure Chests behind unit lesson completion so Gems represent genuine mastery.
2. **Beginner On-Ramp**: Optional Unit 0 C++ Kickstart & plain-English Visual Lab explanations widen accessibility from day-1 C++ beginners to competitive DSA 2 learners.
3. **Retention Loop**: Alive animated characters + Daily Notification Reminders + Mixed C++ Duolingo Blitz quiz mode.


## v4.1 Zero-Prior-Knowledge & ASD-STE100 Standard (`founders_agent`)
- **Zero-Prerequisite Moat**: True Duolingo pedagogy assumes zero prior coding or algorithm familiarity — every topic introduces concrete objects first, walks step by step in unambiguous ASD-STE100 English, and pairs every line of C++17 directly with its plain English meaning.


---

## v5.0.0 Executive Decision — Native GPU Frost & Interruptible Direct Manipulation
- **Hackers / Performance View**: `liquidGL` + `html2canvas` forced CPU DOM cloning on navigation and produced random scatter grain + sticky-element ghost halos inside the frost layer. Switching to native GPU `backdrop-filter` + CSS Fresnel pointer sheen drops idle overhead to zero and guarantees crisp 120Hz scrolling.
- **Product / Apple Craft View**: Pairing native Apple SF/Inter typography, Obsidian dark mode, Dynamic Island toast feedback, shared-element segmented controls, and universal drag physics (`framer-motion`) makes AlgoLingo C++ feel unmistakably crafted like an iOS/macOS flagship app.
- **P0 Mandate**: Eliminate broken/grainy frost and mobile top-bar collisions, make major UI elements draggable and interruptibly animated, and verify zero bleed-through or overflow across desktop & 375px mobile.


---

## v5.5.0 Addendum — Co-Founders Strategy: Full Semester 3 Academic OS

- **Hacker Co-Founder**: "Why stop at C++ DSA when CS Sophomores take *AI Tools & Prompt Engineering*, *SEPM*, and *ML Fundamentals* in the exact same semester? By reusing `LessonRunner`, `VizShell`, `UnitGuidebook`, SM-2 flashcards, and `CppCode`, one unified app covers their entire Sem 3 degree without bloat."
- **Growth Co-Founder**: "Every unit now links directly to industry micro-credentials students already chase (Kaggle Intro/Intermediate ML, DeepLearning.AI Prompt Engineering, Google Cloud Vertex AI, IBM Project Manager) plus practical assignments (Swiggy SDLC, E-Commerce UML, Titanic/House-Price Sklearn pipelines). Retention jumps from one exam week to all 16 weeks of Semester 3."
- **P0 Mandate**:
  1. Fidelity first: derive every Unit, Lesson, Practical, Reference, and Certificate directly from the official Sem 3 `.xlsx` syllabi.
  2. Strict ASD-STE100 clarity across all 45 new from-scratch lesson walkthroughs and 3 new visual lab narrations.
  3. Zero regression on C++ DSA (`38` lessons + `100` practice problems), German A1, React, Aptitude, Firebase sync, and Apple Liquid Glass UI.
