# UX Research, Personas, Flows & Microcopy (`docs/ux_and_personas.md`)

**Lead:** `ux_agent`
**Product:** AlgoLingo

---

## 1. User Personas

### Persona 1: Aarav — The 2nd-Year BTech CSE Habit Builder
- **Context:** Taking DSA 2 (Array Optimization, Advanced Linked Lists, AVL/Heaps, Hashing, Graphs) in semester 4 while practicing LeetCode Easy/Medium.
- **Pain Points:** Textbooks (CLRS/Karumanchi) feel static; jumps straight to coding without visualizing pointer invariants; loses motivation on plain flashcard lists.
- **Need:** 5-minute daily visual lessons showing *why* `L++` or Left Rotation works before testing intuition with quick checkpoints.

### Persona 2: Diya — The Exam-Night Crammer
- **Context:** Mid-sem/lab practical tomorrow morning covering AVL Rotations, Floyd's Loop Removal, Bellman-Ford negative cycles, and Kruskal vs Prim.
- **Pain Points:** Strict linear locking in learning apps blocks her from jumping straight to Unit 8 (AVL) or Unit 10 (MST). Running out of Hearts during cramming causes rage-quits.
- **Need:** **Free-Explore Path** (all units & labs clickable immediately), **Unit Guidebooks** with comparison matrices, and **Unlimited Hearts (Exam Mode)** toggle.

### Persona 3: Kabir — The Coding Sheet Grinder (100 HR + LC)
- **Context:** Working through the 50 HackerRank + 50 LeetCode sheet for placement/lab prep.
- **Pain Points:** Getting stuck and immediately reading full solutions kills retention; reading static code without seeing variable dry-runs leaves bugs misunderstood.
- **Need:** A progressive **3-Tier Hint Funnel**: subtle intuition nudge (Hint 1) -> strategy + **Animated Pseudocode dry-run** (Hint 2) -> full C++/Python code + complexity + edge cases (Hint 3).

---

## 2. Core User Flows

### Flow A: Learning Path -> Animation-First Lesson -> Mastery
1. User lands on **Learn** tab showing the active subject's Duolingo path.
2. In **DSA**, user sees crisp separation between **`Section 1: DSA 1 · Foundations`** (Units 1–5) and **`Section 2: DSA 2 · Advanced`** (Units 6–10).
3. User clicks **GUIDEBOOK** on Unit 6 (Module I: Array Optimization) -> reads mental models, Fixed vs Variable Window table, lab problems, and Karumanchi/CLRS/GFG links.
4. User taps Lesson Node `6.1 Two-Pointer Technique` -> clicks **`START (+25 XP)`**.
5. **Stage 1 (Watch & Explore):** Live `TwoPointerViz` opens immediately. User hits Play/Step, watches `L` and `R` converge with synced pseudocode lines, reads the 2-sentence Key Idea, then clicks **`Got it — test my intuition`**.
6. **Stage 2 (Checkpoints):** User completes 3–4 mixed challenges (`predict`, `mcq`, `codeblocks` word-bank). Missed checkpoints loop to the end of the queue. Instant Green/Coral slide-up drawer gives immediate reasoning.
7. **Stage 3 (Celebration):** Cheering Algo mascot + Confetti + XP/Accuracy/Combo summary -> updates Streak, Daily Quests, and marks node gold!

### Flow B: Code 100 Arena (3-Tier Hint Funnel)
1. User taps **`Code 100`** tab (or switches to HackerRank 50 / LeetCode 50 filter).
2. Filters by Platform, Category, Difficulty, or clicks **`Pick random unsolved`**.
3. Opens problem -> reads concise summary & pattern badge -> optionally opens external HR/LC link.
4. Clicks **Hint 1** for a nudge -> if still stuck, clicks **Hint 2** and watches the **Animated Pseudocode** dry-run step-by-step with live variable pills and array/list/tree highlight strip -> finally unlocks **Hint 3** for idiomatic C++17 & Python 3 code with copy button and AI Tutor follow-up.
5. Marks solved -> earns `+30 XP` & updates `X/100` dashboard meter.

### Flow C: Safety & Graceful Degradation
- **0 Hearts Recovery:** Never locks the user out permanently. Offers (a) instant Free Refill via quick practice, (b) Refill for 50 Gems, or (c) one-tap **Unlimited Hearts (Exam Mode)**.
- **Offline / Missing Groq Key:** All 16 Visualizers, all 10 DSA Units, all 100 Coding Problems + 3-tier hints, SM-2 SRS, and German/React/Aptitude drills work 100% offline with zero API key.

---

## 3. Human-Centered Microcopy Rules
- Sentence case everywhere, plain active verbs (`Start lesson`, `Reveal Hint 1`, `Check answer`, `Mark solved`).
- Warm, concise feedback (`Spot on!`, `Almost. Check why:`, `You're out of hearts, take a breather or turn on Exam Mode`).
- No corporate filler, no em-dashes, no exclamation spam.

---

## 4. End-to-End Automated Browser QA Checklist (Playwright)
1. Complete Onboarding & Sign-In gate (`1440x900` & `375x812`).
2. Switch to DSA -> toggle Section 1 (DSA 1) & Section 2 (DSA 2) -> open Unit Guidebook -> collect Treasure Chest.
3. Run an animation-first lesson from Watch & Explore through Checkpoints (test right + wrong drawer) to Celebration screen.
4. Visit Visual Labs (16) -> test step/play/mode switches on DSA 2 visualizers (Sliding Window, Floyd's, AVL Rotations, Heap, Hashing, Dijkstra/Kruskal).
5. Open Code 100 -> filter HackerRank & LeetCode -> open problem -> reveal Hint 1 -> reveal & play Hint 2 Animated Pseudocode -> reveal Hint 3 (C++/Python toggle) -> mark solved.
6. Toggle Dark Mode -> verify contrast across all screens -> check German, React, Aptitude (KaTeX), and Review (SRS) -> assert 0 console errors.


---

## v3.0 Expansion — C++17 Native, Duolingo UX & Installable PWA (`ux_agent`)

### 1. Eliminating Onboarding Friction (4-Step `DuoOnboarding`)
- Replaces the old static Welcome + separate LoginGate double wall with one fluid 4-step Duolingo flow:
  1. **Welcome**: Owl greeting + C++17 animation value props (`GET STARTED` / `I ALREADY HAVE AN ACCOUNT`).
  2. **Pick Track**: `C++ DSA 1 · Core Foundations` or `C++ DSA 2 · Advanced (Modules I–V)`.
  3. **Pick Daily Goal**: `Casual (20 XP)` / `Regular (50 XP · Recommended)` / `Serious (100 XP)` / `Intense (150 XP)`.
  4. **Save Streak**: Instant Name + Email OR zero-friction `"Continue as Guest"`.

### 2. Multi-Mechanic Lesson Variety & Emotional Pacing
- Every lesson blends visual exploration (`watch`) with 5 tactile C++ challenge patterns (`predict`, `mcq`, `fillblank`, `matchpairs`, `spotbug`, `codeblocks`).
- **Tactile Combo Feedback**: `"2 IN A ROW!"`, `"3 IN A ROW!"` streak banners, mascot mood transitions (`think` -> `happy` -> `cheer` / `oops`), warm synthesized Web Audio chimes (`tap`, `match`, `correct`, `combo`, `wrong`, `chest`, `levelup`), `"Let's fix the ones you missed!"` retry bridge screen, exit confirmation sheet, and multi-beat Celebration screen rolling up XP into the user's Daily XP Goal ring.

### 3. Native Installability Copy
- Replaces developer jargon with clean human guidance (`InstallAppModal`) detecting iOS Safari, macOS Safari (`Add to Dock`), and Chromium `beforeinstallprompt`.


---

## v4.0 Expansion — Beginner Psychology & Zero-Jargon UX (`ux_agent`)

### 1. Psychological Design for Zero Intimidation
- **Tiny Chunks**: Optional `Unit 0 · C++ Basics & Code Glancing` introduces C++ as labeled locker boxes (`vector`), nicknames (`&`), and pointer sticky notes (`->`), plus **5-Second Code Glancing** so beginners scan structure without reading every semicolon.
- **Zero-Penalty Tiny Hint**: `"💡 Tiny Hint"` toggles a plain-English nudge without deducting a heart.
- **Growth-Mindset Feedback**: Warm retry encouragement (`"Totally fine — here's the trick!"`) + celebratory combo micro-rewards + Streak Nudge Banner + Opt-in Web Notification Reminders.


## v4.1 Zero-Prior-Knowledge & ASD-STE100 Standard (`ux_agent`)
- Every regular lesson (all 27 across Unit 0 Kickstart, DSA 1, and DSA 2) begins from zero prior knowledge (`story` -> procedural `steps` + zero-penalty `quickCheck` -> `code` line-by-line English translation) before entering the Visual Lab and active quiz checkpoint.
- Sentences strictly follow ASD-STE100 Simplified Technical English (`skillsdirectory.com/skills/twitech-lab-asd-ste100-skill`): active voice, one idea per sentence, imperative procedural steps <= 20 words, descriptive sentences <= 25 words.


---

## v5.0.0 Addendum — Direct-Manipulation Gesture Vocabulary & Apple Motion Ergonomics
- **Every Surface Responds to Touch & Drag**:
  - **Reorderable Right Rail (`Reorder.Group`)**: Drag Daily XP Goal, C++ Mastery, and Daily Quests vertically with instant spring reflow and persisted order (`algolingo_rail_order_v1`).
  - **Magnetic Corner-Snapping PiP Buddy (`AppleFloatingCompanion`)**: Grab Byte anywhere on desktop and fling toward any viewport corner with velocity-projected spring physics (`APPLE_SPRING`).
  - **Swipe-to-Dismiss Sheets, Notifications & Toasts**: Drag handle on `AppleSheetModal` (`UnitGuidebook`, `ReminderModal`, `InstallAppModal`, `CelebrationModal`), horizontal swipe-to-dismiss on `StreakNudgeBanner`, and swipe-up dismissal on floating `AppleToast`.
  - **Direct Manipulation Inside Learning**: Rubber-band draggable path pucks/chests/mascots, horizontal swipe navigation on From-Scratch Concept cards, draggable `ScratchVisual` elements, in-place `Reorder.Group` + drag-into-tray `codeblocks`, drag-and-drop left→right `matchpairs`, horizontal swipe-to-rate SM-2 flashcards (`Again` ← / → `Good`), and horizontal drag scrubbing across the Mobile Liquid Glass Dock.
- **Interruptible Physics**: Every tab indicator (`layoutId`), button tap, card swipe, modal sheet, and progress bar runs on velocity-preserving springs (`framer-motion`) so rapid consecutive interactions reverse smoothly mid-flight without snapping or restarting.


---

## v5.5.0 Addendum — Semester 3 Personas, STE-100 Onboarding & Multi-Subject Flows

- **New Student Personas**:
  - **First-Time AI Tinkerer (`ai`)**: Knows chat interfaces casually but has never engineered deterministic `Role + Context + Constraints + JSON Output` prompts or no-code Zapier/Make validation loops. Needs concrete before/after prompt repairs and ASD-STE100 step explanations (`<= 20` words imperative, `<= 25` words descriptive).
  - **Team Project Rookie (`sepm`)**: Struggles to translate vague app ideas ("build a Swiggy clone") into IEEE 830 SRS requirements, UML sequence/use-case diagrams, Critical Path Method (`ES/EF/LS/LF/Slack`) schedules, and Scrum sprints.
  - **First-Model ML Builder (`ml`)**: Finds matrix notation intimidating; learns by watching train/test splits, MSE cost minimization, confusion matrices, K-Means centroids, PCA variance retention, and Perceptron weights animate step by step alongside real `sklearn` one-liners.
- **Zero-Friction Practice & Certification Loops**:
  - Each Sem 3 course includes a Mixed Blitz workout, dedicated Interactive Visual Lab, syllabus-aligned MCQ Quiz, SM-2 Flashcard deck seeded automatically on upgrade, Practical Case Study Prompts (Swiggy/Amazon/WhatsApp/Banking/Kaggle), and curated free Certificate roadmaps from Google Cloud Skills Boost, DeepLearning.AI, Microsoft Learn, Great Learning, IBM SkillsBuild, and Kaggle.
