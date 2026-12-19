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


---

## v6.0.0 Addendum — Hands-On Syntax Mastery, Boss Coding Labs & Live Simulations (`ux_agent`)

- **From Reading Code to Writing C++17**:
  - Every DSA module finishes with a **Hands-On Coding Boss** (`u0-boss`–`u10-boss`) instead of a static MCQ quiz, forcing learners to type real C++17 STL (`vector`, `unordered_map`, `stack`, `queue`, `priority_queue`, `ListNode*`, `TreeNode*`) and compile against hidden test suites.
  - **2-Module Synthesis Checkpoints** appear inline after Units 2, 4, 7, and 9 (`cap-dsa1-12`, `cap-dsa1-34`, `cap-dsa2-67`, `cap-dsa2-89`) combining concepts across consecutive modules into interview-caliber coding challenges while remaining open for flexible practice.
- **Beginner-Friendly Compiler & Simulation Coaching**:
  - Raw `g++`/`clang++` diagnostics map line-for-line back to `solution.cpp` and surface plain-English recovery tips (missing `;`, undeclared identifier, non-void return path, `&` reference mismatch).
  - Real execution traces (`SIM_*` / `TRACE`) animate arrays, pointers, linked lists (including cycle detection), binary trees, maps, stacks, queues, and BFS graphs inside `CppSimulationPlayer`, bridging static syntax to runtime memory state.
- **Graceful Disconnected / Hosted Server Flow**:
  - When the Rust Judge server is unreachable, the UI surfaces a clear offline notice, lets users still type, save drafts locally (`algolingo_cpp_drafts_v1`), inspect syntax checklists/hints, run client-side pre-checks, or paste a custom hosted server URL directly in the Lab settings popover.


---

## v6.1.0 Addendum — Complete 15-Data-Structure Journey & Systems DS Mastery (`ux_agent`)

- **All 15 Core & Systems Data Structures Taught End-to-End**:
  - Learners progress smoothly from concrete memory fundamentals (`Array` -> `Linked List` -> `Stack` -> `Queue` -> `Deque`) through trees and hashing (`Hash Map` -> `Hash Set` -> `Tree` -> `Binary Search Tree` -> `Heap` -> `Graph`) into production systems structures (`Trie` -> `Disjoint Set (Union-Find)` -> `Bloom Filter` -> `LRU Cache`).
- **Zero-Prior-Knowledge Scaffolding (`fromScratchLessons.js`)**:
  - Every newly added lesson (`u2-l0`, `u4-l3`, `u5-l2`, `u9-l1b`, `u11-l1`–`u11-l4`) opens with a concrete everyday metaphor (row of lockers, two-door bus, VIP guest list, autocomplete filing cabinet, friend-circle leader tags, stamped nightclub wristbands, and tiny desk + distant library) before stepping into its live interactive visualizer and active-recall checkpoints.


---

## v7.0.0 Addendum — Pedagogy, Cognitive Load Reduction & Guided AI Mentorship (`ux_agent`)

- **Research-Backed Pedagogy Synthesis (Cognitive Load Theory + Pattern Mastery)**:
  - **Reduced Extraneous Load**: Beginners never face unexplained symbols, dense multi-column walls, or naked blank C++ files. `VizShell` lets learners hide C++ code until the mental model clicks; `BossCodingLabRunner` offers **Guided Mode** (3-Step Game Plan + optional TODO scaffold); `CodingPracticeArena` includes a **Guided Starter Path** toggle ordered gently along the syllabus.
  - **Connected Concept Narrative (`mentorRoadmap.js`)**: Every unit (`u0`–`u11`) explicitly explains why the previous data structure hit a limit, why the new one was invented, and the exact problem clues that signal it on LeetCode.
  - **Worked-Example & Socratic Mentoring**: When a learner gets stuck in lessons, coding bosses, C++ Sandbox, or Code 100, **Ask AI Mentor** passes live context (prompt, current C++ code, compiler/judge output) to a Socratic NVIDIA NIM mentor that gives a targeted nudge rather than spoiling the full solution upfront.
- **Frictionless Practice & Visual Accessibility**:
  - Lesson challenges provide a non-punitive **Gentle Hint** button (no heart penalty) alongside **Ask AI Mentor**.
  - Visualizer narrations and controls use everyday language first (*"bucket = number % 7"*, *"how full the table is"*, *"active branches waiting"*) with technical terms in parentheses.
- **Gated AI & Admin UX (`duolingo` + `admin`)**:
  - Legacy browser Groq API key inputs are removed completely. Regular learners never paste API keys; authorized emails simply chat with **AI Mentor**, while unauthorized emails receive a clear **"AI Mentor Access Required"** card indicating which email is signed in.


---

## v7.1.0 Addendum — Frictionless Sign-In, Brute-Force UX & Account Lifecycle (`ux_agent`)

- **Guest vs. Verified Account Flows**:
  - Total beginners can still launch as guests locally on Step 3 of onboarding without hitting a login wall first.
  - Attempting to use **AI Mentor** or sync Leaderboard / cloud progress as a guest displays a clear, helpful prompt with an in-place **Sign in / Create account** button opening `AuthModal`.
- **Self-Service Security & Support Recovery**:
  - Learners can update their display name or rotate their password cleanly from **Progress -> Account & Security** (`POST /api/auth/change-password`), automatically invalidating older logged-in sessions on other devices without booting their active tab.
  - Too many failed logins return human-readable rate-limit feedback (`429 AUTH_RATE_LIMITED`) instead of ambiguous errors; admins can disable compromised accounts or trigger a temporary password reset from the Admin Dashboard.


---

## v8.0.0 Addendum — Mentor Navigation Handoff & Prompt Safety UX (`ux_agent`)

- **Website-Driving Mentor Personas ("Show Me, Don't Just Tell Me")**:
  - Beginners ask *"Show me Two Pointers visually"* or *"Give me an easy LeetCode problem for Hash Maps"* -> the Mentor Avatar invokes client-validated website tools to open the exact Visual Lab, C++ Sandbox preset, Unit Guidebook, Code 100 problem, or quick Reference Card directly while staying docked beside the page to explain it step by step.
  - **1-Tap Contextual Intents**: Dynamically adapt to the learner's active tab, course, and popup trigger (*"What should I do next?"*, *"Open a visual lab for this"*, *"Pull up a LeetCode warmup"*, *"Explain simply without spoilers"*).
  - **Zero-Disorientation Navigation**: Every tool-triggered screen transition shows an executed action pill (e.g. `Opened Visual Lab: Two Pointers`) with an inline **Undo / Back** button restoring the exact previous view (`tab`, `dsaPracticeTab`, `subview`, `subject`).
- **Calm Safety Shield UX (`PROMPT_INJECTION_BLOCKED`)**:
  - Direct prompt-injection attempts smoothly transition the avatar into `shielded` mood with a calm, non-preachy card explaining what happened (*"That looked like an instruction override — my safety shield kept your session locked on coaching"*) and offering normal study actions.
  - **Educational Immunity**: Questions *about* prompt injection inside the AI Tools & Prompting course are never false-positived.
- **Playwright QA Flows**: Desktop (1440px Light/Dark) & Mobile (390px) verification covering floating dock clearance, Stage-First Cue Card expansion, Reference Card rendering, and 0 console/5xx errors.


---

## v8.1.0 Addendum — Conversational Mentor Voice, Animation Control & On-Screen Pointing UX (`ux_agent`)

- **Zero Technical Spillover Rule (What the Learner Never Sees)**:
  - Learners are studying algorithms, not debugging an agentic backend. Byte never surfaces chain-of-thought tags (`<think>`, `<|channel>thought`), internal tool names (`open_visualizer`, `point_to_element`), JSON snippets, or provider labels (`NVIDIA NIM`, `firewall`) in replies, status indicators, or chrome.
  - Status indicators speak human coaching actions (*"Opening Two Pointers..."*, *"Pausing animation..."*, *"Pointing on screen..."*).
- **"Show Me, Pause It & Point Right There" Study Loops**:
  - Beginners reading a story card or watching a 26-lab visualizer can pause/resume/step animations directly OR tell Byte *"Pause this and point to where the two pointers meet"* -> Byte opens/pauses the exact animation frame, minimizes mobile drawer clutter on narrow screens, scrolls smoothly if needed, and glides an on-screen pointer + plain-English explanation right beside the canvas.
- **Non-Destructive UI Assistance Boundary**:
  - Byte can click study controls (`Play/Pause`, `Prev/Next`, `Toggle Code`, `Compile & Simulate`, `Continue with Mentor`, `How Everything Connects`), while Account/Admin/Reset-All actions remain strictly human-only.


---

## v8.2.0 Addendum — Zero-PII UX Telemetry, Friction Discovery & Admin Ergonomics (`ux_agent`)

- **Privacy-First Passive Collection Contract (`uxTracker.js`)**:
  - Assigns an anonymous random `sessionStorage` token per tab (`zero` emails, names, passwords, IP logs, or keystrokes stored).
  - Input/textarea/CodeMirror text is NEVER read (`label` normalized to `"input"` / `"editor"`).
  - Admin Console views (`screen === "admin"`) are excluded on both client tracker and Rust ingestion endpoint so admin workflows never skew learner metrics.
- **Actionable UX Friction Signals**:
  - **Rage Clicks** (`>= 3` rapid clicks within `750ms` & `36px` radius) and **Dead Clicks** (clicks landing outside interactive elements) surface immediately in **Overview -> UX Friction Radar** with a 1-tap **"Inspect on Heatmap"** jump directly to that screen's thermal view.
  - **Scroll Depth Funnels (`25% / 50% / 75% / 100%`)** + **Active Dwell Time** reveal whether learners drop off before reaching lesson cards or visualizer controls.
- **De-Cluttered Admin Workflows (`AdminDashboard.jsx`)**:
  - Sub-tabs separate **AI Allowlist**, **Registered Accounts**, and **Firestore Learners** inside **Users & AI Access**, eliminating redundant scrolling while keeping CSV export, grant/revoke, pause/resume, and password resets 1 click away.


---

## v8.3.0 Addendum — Pedagogical Visual Honesty & Zero-Spoiler Stepping (`ux_agent`)

- **Visual Truth in Every Animation Frame**:
  - **Container With Most Water**: Learners always see water flat against the inner walls at `min(h[L], h[R])`, and reaching the final summary step keeps the optimal `[1, 8]` (area `49`) container visibly filled instead of wiping the stage blank.
  - **Bloom Filter**: Fixed the inverted `"Absent"` vs `"False Alarm!"` presets and replaced the premature `Inserted words` caption on empty Frame 0 with `Inserted so far`.
  - **Union-Find, Trie & BST**: Aligned `find(5)` Path Compression copy with a curved bypass arc clear of Node 4, revealed Trie insertions node-by-node instead of pre-drawing finished words, and fixed BST deletion status banners so deleting leaves/roots reports the real action.
  - **SEPM & ML Visuals**: Forward Pass shows `ES..EF` without spoiling Backward Pass slacks, Equivalence Boundary testing highlights both `60` and `61`, 6-Part Prompts include `Examples`, and XOR MLP boundaries validly enclose diagonally opposing classes.
  - **Story Playback & 390px Mobile Clarity**: Separated `prefers-reduced-motion` initialization from manual stepping, tracked actual previous steps for non-linear dot/Prev jumps, and fixed narrow mobile grid wrapping across Pie/Ratio/PlacePredict/UnionFind/Hashing views.


---

## v9.0.0 Addendum — Story-to-Code Continuity & Beginner Flow (`ux_agent`)

- **Unified Story -> Concept -> Example -> `# Instructions` -> 2–6 Line Exercise Loop**:
  - Previously, learners saw playful metaphors (tapes, trains, lockers, stacks of plates) in `StoryIllustrations.jsx` followed by textbook slides or intimidating multi-screen boss algorithms that felt disconnected.
  - Every one of the **35 regular DSA lessons (`u0-l1`..`u11-l4`)** now speaks in one warm, conversational second-person voice directly tying the visual metaphor to a small, achievable **2–6 line C++ coding step** with pre-scaffolded starter code (`// Step 1:`, `// Step 2:`) and an `I/O` story that makes sense on frame 0.
- **Zero-Spoiler Progressive Help & Frictionless Transitions**:
  - Hints in `CodedexLessonView.jsx`, `BossCodingLabRunner.jsx`, and `CodingPracticeArena.jsx` stay collapsed behind an explicit `Need a hint?` / `Reveal Hint 1` accordion, never spoiling the full code before a learner tries.
  - Removed the `CodingPracticeArena` missing-harness solution spoiler fallback and `Hint 1` code spoiler, added crisp sample test cases (`Example 1`, `Example 2`) visible before submitting, and wired direct **`Next Exercise ->`** progression between lessons so finishing a lesson drops learners right into the next step of the story.


---

## v10.0.0 Addendum — Ground-Zero-to-Viva Pedagogy Across All 4 Sprint 2 Subjects (`ux_agent`)

- **From Zero Prior Knowledge -> Terminology Mastery -> Code Debugging -> Viva Confidence**:
  - Every subject path begins in **Unit 1** with zero prerequisites, translating formal syllabus concepts into everyday intuition (restaurant ticket rails for `DomainEventBus`, accuracy traps on skewed mailing lists, kitchen prep-cook vs manager vs server for AI prompt chaining, weighted catalog repair costs for DP).
  - **Unit 2 & Unit 3** decode real project deliverables line-by-line (SEPM BRD/SRS/UML/PERT/BVA, ML `train_model.py` leakage guard & `Pipeline`, AI `triage_engine.py` deterministic rules & prompt-injection immunity, DSA II `edit_distance.cpp` `weightedEditDP`, `spaceOptimizedDP`, and `replayAndCheck`), embedding active **bug-spotting**, **predict**, **fill-blank**, **codeblocks**, and **3 live compiled C++17 exercises** for DSA II (`weightedEditCost`, `spaceOptimizedCost`, and debugging `replayCheckCost`).
  - **Unit 4** pairs exact viva metrics (`DRE 92.86%`, `+₹17,400` ROI, `100% V1->V2`, `64.44 MB -> 32.01 KB`), 20-mark (4x5) rubric checklists, and boss reviews so students can present, trace, and debug every answer cold.


---

## Mentor Chat Upgrade — Mobile UX and Copy (`ux_agent`)

Scope covers the floating Mentor and its expanded chat view. Both surfaces share the conversation, draft, and attachments. These personas are design hypotheses for verification.

### Personas and success criteria

| Learner | When they reach for Mentor | What success looks like |
| --- | --- | --- |
| Aarav, practicing on an iPhone | Gets a quiz answer wrong and wants a hint before tapping **Got it**. | Reads the full explanation, opens **Ask AI Mentor why**, and returns to the same checkpoint without losing the chat. |
| Diya, cramming on the move | Speaks a question about an AVL rotation, then needs to correct a misheard variable name. | Stops dictation, edits it in the draft, and sends once when ready. Typing remains available if the mic is blocked. |
| Kabir, debugging a trace | Has a screenshot of a diagram or terminal output and wants help with one line. | Sees the image before sending, can remove or replace it, and gets an answer grounded in the image. |

### Mobile chat and recovery

- Keep quiz feedback and its primary action visible and tappable. When a lesson presents feedback, tuck the floating launcher into its compact state. Use **Ask AI Mentor why** inside the feedback or a slim **Mentor** tab in an available edge area. Opening chat is explicit and preserves the lesson, scroll position, and answer.
- Give the mobile chat a visible drag handle, a scrollable transcript, and a composer that stays reachable above the keyboard. Constrain the panel to the visible viewport and safe areas. Refit it after rotation and keyboard changes. Dragging the handle moves the panel. Dragging the transcript scrolls it. Offer **Hide chat** as the button equivalent to dismissing by gesture.
- **Hide chat** keeps the draft, selected images, and conversation in the same session. The edge tab restores the open chat in one tap. A contextual Mentor action also restores it and makes the current lesson context visible. Recovery never submits or overwrites a draft.
- Keep the composer in view as it grows. Group **Add image**, **Dictate**, and **Send** beside the editable **Message Mentor** field. Use visible focus, accessible control names, and comfortable touch targets. Keep the latest reply within reach with **Jump to latest** if the learner is reading earlier messages.

### Dictation, images, and automatic model selection

1. **Dictate into the draft.** Request microphone access after the learner taps **Dictate**. Show **Listening…**, **Stop dictation**, and **Cancel dictation**. Finalized words join the draft at the insertion point and remain editable. Stopping keeps finalized words. Canceling discards that recording's words and keeps the preexisting draft. Hiding chat, leaving the view, or backgrounding the app ends capture and keeps finalized text. Dictation never sends a message. Keep any existing spoken reply control separate and label it **Read replies aloud**.
2. **Review an image before sharing.** **Add image** opens the device picker. Show each selected image as a preview with a filename or numbered label and a **Remove image** action. Let the learner open a larger preview and replace an image. Accept a question with images or an image on its own. Show the supported formats and size or count limits near the picker when needed. Ask for permission only through an explicit capture action if the platform requires it. Canceling the picker keeps the draft and existing images. Send only previews present when the learner taps **Send**.
3. **Route per message in the background.** Use the submitted prompt and relevant conversation context to choose a model. Use an image-capable model for a new image or a follow-up that depends on one. A straightforward text question and a multi-step code trace can use different models. Give learners plain progress copy such as **Thinking…** or **Reading your image…**. If image processing is unavailable, retain the image and offer **Try again** or let the learner remove it and send the text explicitly.

### Recovery copy

| State | Copy | Action and draft behavior |
| --- | --- | --- |
| Microphone permission denied | “Microphone access is off. You can keep typing or allow it in your browser settings.” | Keep typing available. Offer a new permission attempt only after an explicit tap. |
| Dictation unavailable or speech unclear | “Dictation is unavailable here. You can still type your message.” / “I couldn’t catch that. Try again or type your message.” | Preserve typed text and any finalized words. |
| Image rejected | “This image format isn’t supported.” / “This image is too large. Choose one under {limit}.” | Identify the affected image and keep the rest of the draft. |
| Camera permission denied | “Camera access is off. You can choose a photo from your library.” | Keep the library picker available. |
| Image could not be read | “Mentor couldn’t read this image. Try a clearer one or type the part you want help with.” | Offer **Replace image**. Keep the question editable. |
| Offline or request failed | “You’re offline. Your message is here when you reconnect.” / “Mentor couldn’t reply. Try again.” | Keep the exact attempted text and images available. Retry once per tap without creating a duplicate message or sending automatically on reconnect. |
| Session expired or account lacks access | “Sign in to send your message.” / “Mentor access is unavailable for this account.” | Keep the draft through reauthentication for the same learner. Keep it out of other accounts. |
| Reply copied or clipboard blocked | “Copied.” / “Couldn’t copy. Select the reply to copy it.” | Offer **Copy reply** on completed replies and keep reply text selectable. Confirm success only after the clipboard write succeeds. |

Announce permission errors, recording start and stop, and reply completion to screen readers. Keep focus on the active control or field during status changes. Return focus to the recovery control after hiding chat. Keep draft text, transcripts, and images out of interaction analytics.

### Verification flows for implementation

- **Lesson overlap and recovery.** At 375px and 390px, answer a quiz incorrectly. Assert that the explanation and **Got it** remain readable and tappable. Open chat from feedback, type a draft, drag the chat, hide it, and restore with one tap. Assert that the draft, transcript, attachment previews, and checkpoint survive. Repeat with the keyboard open and after rotation.
- **Dictation and permissions.** Stub permission grant, denial, unsupported dictation, no speech, and interruption. Verify that stopping yields editable text, canceling preserves the earlier draft, and backgrounding ends capture. Assert zero chat submissions before **Send** and one after a tap. Confirm the transmitted text includes the learner’s corrections.
- **Attachments and routing.** Exercise picker cancel, valid and invalid images, removal, replacement, image-only send, and a follow-up about the image. Verify only remaining images are sent. Stub the model router for a short text prompt, a multi-step code prompt, and image-dependent prompts. Verify routing and make sure image failure retains the payload for retry.
- **Failure and accessibility.** Simulate offline, failed response, retry, session expiry, and clipboard failure. Check retained drafts and single message creation. Navigate with keyboard and screen reader, verify focus return and status announcements, and copy a reply with a code block to confirm formatting.
- **Device pass.** Run automated checks in Chromium and mobile WebKit. Confirm the permission prompts, photo picker, keyboard, drag bounds, and recovery controls on a physical iPhone in Safari and the installed web app.

### Learner question notes for content audits (`ux_agent`)

- **Learner opt-in.** Show **Share Mentor questions to improve lessons** in Mentor settings, off by default for each learner on each device. Copy: “Optional. If you turn this on, course admins can read the text of future questions you send to Mentor, along with the lesson or quiz they came from, to find gaps and improve course content. Images and audio aren’t shared. You can turn this off anytime on this device to stop sharing new questions. Mentor works either way.” Let learners skip sharing an individual question before sending it. Never backfill earlier chats.
- **Audit notes.** Keep a small, admin-only record of the submitted question text, course and lesson or quiz reference when available, and date. Include edited dictation only as the final text the learner sends. Exclude drafts, raw audio, images, replies, account identifiers, and questions that appear to contain personal or sensitive information. Use these notes only for content audits and course improvement.
- **Admin journey.** Open **Content Audit → Learner questions**, filter by course, lesson, or date, and read the shared questions next to their lesson links. Use recurring doubts to identify a missing explanation or example. During a later audit, revisit the same lesson to see whether the question still comes up.
- **Example.** Several learners ask “Why does converting ABCD to AB cost more than going the other way?” on the weighted edit-distance quiz. The admin opens that quiz and adds a side-by-side example showing two inserts at cost 1 each and two deletes at cost 4 each.


## v10.5.0 Addendum — ML Fundamentals Journey Replacement (`ux_agent`)

- **Single unified ML destination:** Learners arriving via **Course Switcher -> Machine Learning** or opening `/?study=ml` directly land in the exact same **ML Fundamentals** Journey (`9 modules · 13 videos · 60 practice questions`) inside AlgoLingo, keeping their Streak, XP, Mentor Companion, theme, and Practice tools unified.
- **Zero-friction deep links:** Opening `/?study=ml` marks onboarding complete automatically and activates `subject = "ml"` on the `learn` tab (`?view=tests` opens the Mock Tests tab directly; `?theme=dark|light` respects the requested palette).
- **Practice-to-Journey handoff:** In the Practice tab for `ml`, replace the external full-page reload with an in-app **Mock tests · Easy, Medium & Hard** tile that jumps straight to `learn` -> Mock tests, while linking `s2_ml` cleanly across without leaving AlgoLingo.
- **Input-safe keyboard shortcuts:** Guard `Quiz` keyboard listeners (`1–4`, `←`, `→`) against `<input>`, `<textarea>`, `<select>`, and `contentEditable` targets so chatting with Mentor Companion never accidentally marks or skips mock exam answers.


## v10.5.1 Addendum — Per-Module 4-Question Quizzes (`ux_agent`)

- **Immediate comprehension check:** Right after reading a module's notes and active-recall prompt, learners answer 4 targeted multiple-choice questions on that exact module with immediate feedback and worked explanations before moving to the next module.
- **Unspoiled mock tests:** Every per-module quiz uses original questions distinct from `mlPapers.js` so the 3 × 20 Easy/Medium/Hard mock papers stay fresh as blind assessment.
- **Retake shuffle & safety:** Each retake re-shuffles option positions while persisting only the best score per module; global mock-quiz keyboard listeners remain isolated from `ModuleQuiz`.
