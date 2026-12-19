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


---

## v6.0.0 Addendum — C++17 Hands-On Coding Lab, Live Simulations & Rust Backend (Phases 26–30)

- **Milestone Target (`v6.0.0`)**: Transform AlgoLingo DSA from passive MCQ boss checks into an interactive **C++17 Hands-On Practice & Simulation Studio** powered by a Rust sandboxed compiler backend:
  - **Phase 26**: Rust (`axum` + `tokio`) C++17 compiler, sandboxed execution, nonce-framed `lab_trace.hpp` simulation macros, declarative typed test harness (`function`, `stdin_stdout`, `class_ops`), Docker packaging, and Cargo test suite.
  - **Phase 27**: CodeMirror 6 IDE setup, Vite `/api/cpp` proxy, Service Worker `/api/` bypass, and `cppLabApi.js` client + persistent per-problem C++ drafts.
  - **Phase 28**: Complete coding data layer — `11` Module Coding Boss Labs (`u0-boss`..`u10-boss`), `4` Two-Module Synthesis Capstones (`cap-dsa1-12`, `cap-dsa1-34`, `cap-dsa2-67`, `cap-dsa2-89`), `9` editable C++ Simulation Presets, and full test harnesses for all `100` Code 100 problems (`50 HR + 50 LC`).
  - **Phase 29**: `CppCodeEditor`, `CppSimulationPlayer`, `CppLabWorkbench`, `BossCodingLabRunner`, upgraded LeetCode-style `CodingPracticeArena`, and seamless integration in `LearningPath.jsx` & `App.jsx`.
  - **Phase 30**: 100% live Rust Judge verification across all boss labs, capstones, simulation presets, and all 100 Code 100 problems + `bun run build` + Playwright Desktop/Mobile E2E QA.


---

## v6.1.0 Addendum — Complete 15-Data-Structure Coverage & Module Naming Overhaul (Phases 31–33)

- **Milestone Target (`v6.1.0`)**: Ensure every major data structure is taught thoroughly with zero-jargon storytelling, dedicated visual labs, clean non-redundant module names, and compiled C++17 hands-on labs:
  - **Phase 31**: New & upgraded visualizers (`ArrayInternalsViz`, `Deque` mode, `Hash Set` mode, `TrieViz`, `UnionFindViz`, `BloomFilterViz` — `26` total Visual Labs).
  - **Phase 32**: Clean naming scheme across `dsaCurriculum.js` (`00`–`11`), new lessons (`u2-l0`, `u4-l3`, `u5-l2`, `u9-l1b`, and Unit 11 `u11-l1..l4` + `u11-boss`), `fromScratchLessons.js` stories, `u11-boss`, `cap-dsa2-1011`, and 5 new C++17 simulation presets (`sim-deque`..`sim-lru-cache`).
  - **Phase 33**: Schema + Rust Judge verification on new labs/presets, `bun run build`, and live dev-mode startup (`:8787` Rust judge + `:5173` Vite).


---

## v7.0.0 Addendum — Guided Mentorship, C++ Security Hardening & NVIDIA NIM AI + Admin (Phases 34–38)

- **Milestone Target (`v7.0.0`)**: Turn AlgoLingo into a guided, low-cognitive-load DSA & C++ mentorship platform leading smoothly into LeetCode problem-solving, backed by a hardened C++17 sandbox and email-gated NVIDIA NIM AI:
  - **Phase 34**: 5-Agent pedagogy, security, UI/UX, and architecture specifications (`docs/*.md` + checklist Phases 34–38).
  - **Phase 35**: Secret hygiene (`.gitignore`, untracked `.env`), hardened Rust C++17 sandbox (`sandbox.rs` + `harness.rs` + Seatbelt/Linux rlimits + `env_clear()` + strict STL allowlist + rate limits), and Rust NVIDIA NIM proxy + Admin auth & JSON allowlist (`ai_access.rs`, `main.rs`, Vite `/api` proxy).
  - **Phase 36**: Connected syllabus & LeetCode Pattern Compass (`mentorRoadmap.js`), frontend `aiMentorApi.js`, full `AdminDashboard.jsx` (Add/Pause/Remove users, plan tags, NIM health test, Firestore learner sync), Socratic AI Mentor migration (replacing legacy Groq browser calls), and simplified guided navigation across `LearningPath`, `LessonRunner`, `BossCodingLabRunner`, `CodingPracticeArena`, `CppLabWorkbench`, and `App.jsx`.
  - **Phase 37**: Visualizer contrast fixes (semantic CSS tokens replacing hardcoded light/dark colors), persistent 1-line real-life analogies + LeetCode triggers in `VisualizerRegistry.jsx`, `Show Code` / `Hide Code` toggle in `VizShell.jsx`, and plain-English step narration cleanup across all DSA visualizers.
  - **Phase 38**: Full verification suite (`cargo test`, live malicious C++ exploit checks, 21/21 Boss/Capstone + 14/14 Sim regressions, live NIM + Admin allowlist lifecycle test, `bun run build`, Playwright UI QA, dev servers running on `:8787` & `:5173`, and `[x]` checklist closure).


---

## v7.1.0 Addendum — Proper End-to-End Authentication (Phases 39–42)

- **Milestone Target (`v7.1.0`)**: Replace trust-the-client email identity with cryptographic Argon2id authentication, HttpOnly cookie sessions, server-enforced AI/Admin authorization, and full account security UX:
  - **Phase 39**: 5-Agent authentication architecture, UX, strategy, and checklist specifications (`docs/*.md`).
  - **Phase 40**: Rust backend `auth.rs` + `ai_access.rs` & `main.rs` hardening (Argon2id + SHA-256 session cookies, anti-spoofing on `/api/ai/*` & `/api/admin/*`, brute-force protection, account management, per-user progress snapshots, CORS credential mirroring, Rust auth test suite).
  - **Phase 41**: Frontend `src/utils/authApi.js`, credentialed `aiMentorApi.js`, `AuthModal.jsx`, `DuoOnboarding.jsx` password Sign Up / Sign In, `App.jsx` verified `authUser` state + Progress Account & Security card + Password Change + AI Mentor Sign-In CTA, and `AdminDashboard.jsx` auto-unlock + Registered Accounts panel.
  - **Phase 42**: `cargo test`, `cargo build --release`, live daemon restart on `:8787`, `bun run build`, live anti-spoofing/auth/NIM E2E checks, Chromium CDP UI QA (Desktop Light/Dark & Mobile `375px`), and `[x]` checklist closure.


---

## v8.0.0 Addendum — Embodied Mentor Avatar & Prompt Injection Firewall (Phases 43–47)

- **Milestone Target (`v8.0.0`)**: Transform AlgoLingo's text chatbot into an embodied, expressive Mentor Avatar with 16 website-control & reference tools and a full-stack prompt-injection defense pipeline:
  - **Phase 43**: 5-Agent v8.0.0 research, avatar design, UX flows, co-founder strategy, and firewall architecture (`docs/*.md`).
  - **Phase 44**: Rust backend `prompt_guard.rs` firewall & `ai_access.rs` enforcement (Unicode/Base64 normalization, 4-category injection blocking + educational exemption, server-owned system preamble & safe `appContext`, tool/output allowlists, unit & integration tests).
  - **Phase 45**: Client-side `mentorGuard.js`, 16-tool `mentorTools.js` website controller & reference engine, `aiMentorApi.js` `mode`/`appContext` support, and `CppLabWorkbench.jsx` deep-link preset selection.
  - **Phase 46**: Custom SVG `MentorAvatarFigure.jsx` (7 moods, 3 personas), persistent Stage-First `MentorCompanion.jsx` floating dock, full-page `MentorStudio.jsx`, shared `useMentorEngine.js`, and complete `App.jsx` wiring (preserving undo navigation history & clean removal of legacy `ChatPopup`).
  - **Phase 47**: `cargo test`, `bun run build`, live security/anti-injection audit + Playwright UI QA, git push to `main`, Coolify production deploy to `https://learn.neels.live`, and `[x]` checklist closure.


---

## v8.1.0 Addendum — Interactive Pointer, Story Animation Transport & Zero-Spillover Mentor (Phases 48–52)

- **Milestone Target (`v8.1.0`)**: Eliminate all technical/reasoning/infrastructure leakage from Mentor replies and UI chrome, add tactile Play/Pause + Step transport to Story Animations, and let the Mentor Avatar point on screen, control animations, and safely trigger study UI controls natively:
  - **Phase 48**: 5-Agent v8.1.0 specifications (`docs/*.md` + checklist Phases 48–52).
  - **Phase 49**: Rust `prompt_guard.rs` 19-tool allowlist (`point_to_element`, `control_animation`, `click_ui_control`), natural mentor voice rules, live `visibleTargets`/`activeAnimation` safe context forwarding, stronger output scrubber (`strip_reasoning_tokens`), and updated unit tests.
  - **Phase 50**: `src/utils/animationBus.js` registry, Story Animation Play/Pause + Prev/Next controls in `storyAnimBase.jsx` & `StoryIllustrations.jsx`, `VizShell.jsx` transport wiring + inline Byte Mentor Bar, `CppSimulationPlayer.jsx` / `CppLabWorkbench.jsx` / `LearningPath.jsx` / `App.jsx` safe `data-mentor-target` anchors.
  - **Phase 51**: Client `mentorGuard.js` (`ALLOWED_UI_TARGETS`, `ALLOWED_CLICK_TARGETS`), 19 tools in `mentorTools.js`, gliding `MentorPointerOverlay.jsx`, post-navigation action execution + friendly status copy in `useMentorEngine.js`, and learner-clean copy across `MentorCompanion.jsx`, `MentorStudio.jsx`, and `App.jsx`.
  - **Phase 52**: `cargo test`, `bun run build`, GitHub auto-deploy to `https://learn.neels.live`, live security + zero-spillover + tool verification + Playwright Desktop/Mobile UI QA, and `[x]` checklist closure.


---

## v8.2.0 Addendum — Privacy-Safe UX Analytics, Cursor Heatmaps & Admin Console Refactor (Phases 53–57)

- **Milestone Target (`v8.2.0`)**: Capture actionable UX analytics (cursor attention, clicks, rage clicks, dead clicks, scroll depth, dwell time, device viewports) and refactor the Admin Dashboard into a modern wide-canvas Instrument & Telemetry Console:
  - **Phase 53**: 5-Agent `v8.2.0` design, UX, co-founder, and technical specs (`docs/*.md` + checklist Phases 53–57).
  - **Phase 54**: Rust `analytics.rs` quantized telemetry store + `/api/analytics/ingest` (`64 KB`, `120/min`) + admin-only `/api/admin/analytics` (`GET`/`DELETE`) + Rust tests.
  - **Phase 55**: Passive zero-PII client `uxTracker.js`, `analyticsApi.js`, `App.jsx` active-screen tracking hook, and wide `1200px` Admin Studio layout (hiding learner right rail).
  - **Phase 56**: Refactored `AdminDashboard.jsx` (6-KPI strip, 4-tab studio) + `UxHeatmapCanvas.jsx` (Gaussian KDE `<canvas>`, Click/Cursor/Combined/Rage layers, Scroll-Fold overlay, hover probe) + `AdminUxOverview.jsx` + `AdminUsersPanel.jsx` + `AdminSystemPanel.jsx`.
  - **Phase 57**: `cargo test`, `bun run build`, GitHub push -> Coolify auto-deploy, live `https://learn.neels.live` ingestion/security API checks + Playwright E2E visual inspection of Admin Telemetry & Heatmaps, and `[x]` checklist closure.


---

## v8.3.0 Addendum — Complete Animation & Visualizer Audit Overhaul (Phases 58–62)

- **Milestone Target (`v8.3.0`)**: Audit and repair every visual, geometric, algorithmic, theme-contrast, playback, and SVG-attribute error across all **26 Interactive Visual Labs**, **3 Math Visualizers**, and **47 Story Animations**:
  - **Phase 58**: 5-Agent `v8.3.0` visual integrity specifications (`docs/*.md` + checklist Phases 58–62).
  - **Phase 59**: Rewrite Container With Most Water (`TwoPointerViz`) as an exact animated SVG + polish Circular Kadane, ArrayOpt studio tokens, `Dsa1Visualizers` list keys, and `AdvLinkedListViz` reversal/arrowheads/mobile fit.
  - **Phase 60**: Fix `TreeHeapVisualizers` (synchronous BST delete, AVL `BF` pill placement, pure tree layout, Heap `locked` highlights), `HashGraphVisualizers` (negative key modulo, GraphRep/GraphAlgo arrowheads & weight backdrops, Bellman-Ford Pass 4 & `cycleEdges`), and `SystemsDsVisualizers` (progressive Trie insert, Union-Find `find(5)` curved arc, Bloom Filter verified Absent vs False Alarm words).
  - **Phase 61**: Fix `VisualizerRegistry` preset key reset, `CppGlanceVisualizer`, `Sem3Visualizers` (6-part prompt + `Examples`, CPM ES/EF, Scrum slice bounds, SDLC height, UML `Delivered`, ML KMeans/Perceptron XOR), `PlacePredictVisualizer`, `LRUCacheVisualizer`, Math visualizers in `App.jsx`, and ALL 47 Story Animations (`storyAnimBase.jsx`, `StoryIllustrations.jsx`, `StoryAnimPlacePredict.jsx`, `StoryAnimLRU.jsx`).
  - **Phase 62**: `bun run build`, GitHub webhook deploy to `https://learn.neels.live`, multi-viewport Playwright live verification + `read_file` visual inspection of every key fix, and `[x]` checklist closure.


---

## v9.0.0 Addendum — Codédex-Style Split-Pane Learning, Unified 35 Exercises & UI Declutter (Phases 63–68)

- **Milestone Target (`v9.0.0`)**: Unify every story animation, prose explanation, and hands-on coding exercise across all 35 regular DSA lessons in a calm Codédex-style split-pane workspace while ruthlessly decluttering the UI:
  - **Phase 63**: 5-Agent `v9.0.0` specifications across all `docs/*.md` + checklist Phases 63–68.
  - **Phase 64**: UI Declutter — hide learner Studio Inspector right rail, `Gems`/`Hearts` header pills, footer chrome clutter (`App.jsx`), hide noisy `LearningPath.jsx` banners/chests/capstones with 1-click lesson launch, silence online `JudgeServerBanner.jsx`, and default `showProbes = false` on `CppCodeEditor.jsx`.
  - **Phase 65**: Author `src/data/codedexExercises.js` (**35/35** unified regular lessons `u0-l1`..`u11-l4`), smooth `src/data/cppBossLabs.js` (`u1-boss` `maxSpread`, `u6-boss` Two-Pointer, `u7-boss` clean instructions, inline `// Step 1:` comments), and fix `StoryIllustrations.jsx` (`AnimHouseFrame` positive values + `u5-l1` vs `u5-l2` scene distinction).
  - **Phase 66**: Build `src/components/duolingo/CodedexLessonView.jsx`, wire `CODEDEX_EXERCISES` + direct `onNextLesson` into `LessonRunner.jsx`, gate progressive hints (`showSyntax = false`) in `BossCodingLabRunner.jsx`, and upgrade `CodingPracticeArena.jsx` to 5/7 split-pane with spoiler-free hints, visible examples, and clean list header.
  - **Phase 67**: `bun run build`, commit & push `main` (preserving `src/data/lruCurriculum.js`), verify Coolify deploy on `https://learn.neels.live`, and pass **35/35** live `/api/cpp/judge` tests on all `CODEDEX_EXERCISES` + updated `MODULE_BOSS_LABS`.
  - **Phase 68**: Live Playwright visual QA on Desktop Light/Dark (`1440px`) + Mobile (`390px`), inspect screenshots via `read_file`, and close Phases 63–68 `[x]`.


---

## v10.0.0 Addendum — Sem 3 Sprint 2: Four Ground-Zero-to-Viva Subject Paths (Phases 69–73)

- **Milestone Target (`v10.0.0`)**: Integrate all four Sprint 2 courses (`SEPM · PetPal #64`, `ML · Campaign #32`, `AI · Refund Triage #181`, `DSA II · String Transform #148`) from `/Users/ns/code/final-sem3-sprint2/` into `/Users/ns/code/german-trainer` with ground-zero explanations, technical term mastery, code debugging, 20-mark viva prep, and live C++17 Weighted DP coding labs:
  - **Phase 69**: 5-Agent `v10.0.0` specs across all `docs/*.md` + checklist Phases 69–73.
  - **Phase 70**: Author `src/data/sprint2/{sepmPetPalCurriculum,mlCampaignCurriculum,aiRefundCurriculum,dsa2StringTransformCurriculum}.js` + 3 live C++17 exercises (`s2-dsa2-u2-code`, `s2-dsa2-u3-code`, `s2-dsa2-u3-debug`) in `codedexExercises.js` + 3 bespoke SVG animations (`AnimWeightedFlip`, `AnimTwoRowSwap`, `AnimReplayCursor`) in `StoryIllustrations.jsx`.
  - **Phase 71**: Wire all 4 paths into `sem3Loader.js`, `vite.config.js`, `App.jsx`, `LearningPath.jsx`, and `mentorGuard.js` (strictly leaving `final-sem3-sprint2/` and `src/data/lruCurriculum.js` untouched).
  - **Phase 72**: Verify `3/3` live `/api/cpp/judge` acceptance for new DSA II exercises, run module integrity script, pass `bun run build`, commit/push `main`, and confirm Coolify deploy finishes.
  - **Phase 73**: Run Playwright E2E + visual verification across all 4 courses + live C++17 exercise submission on Desktop Light/Dark (`1440px`) and Mobile (`390px`), inspect screenshots via `read_file`, and close Phases 69–73 `[x]`.

---

## v10.2.0 — Mentor Chat and Learner Question Audit (Phases 76–81)

Give learners one readable conversation wherever they open Mentor. They can ask about quiz feedback without losing their place, dictate and correct a question before sending, or attach a screenshot. Mentor picks an approved model for each turn automatically.

Give course admins a way to find recurring doubts and improve explanations, examples, and quiz feedback. Learners can choose to share excerpts of future questions for this purpose in Mentor settings.

### P0 requirements

| Area | Acceptance criteria |
| --- | --- |
| Shared conversation | The floating companion and Mentor Studio use the same transcript and composer for the active learner and subject. Switching surfaces or hiding chat preserves the draft, attachment preview, and pending state. Contextual entry such as **Ask AI Mentor why** opens the same conversation with the lesson context intact and preserves any existing draft. Contextual asks send only their own prompt. References and lesson actions remain with their replies. |
| Mobile placement | The launcher moves when lesson feedback, primary actions such as **Got it**, navigation, or a Mentor spotlight would be covered. Learners can drag it to either safe edge, move it with an accessible control, hide it, and reopen chat from a labeled **Mentor** action. Use an in-flow action if neither edge has room. The chat opens as a draggable bottom sheet with explicit expand, collapse, and return controls, one scrolling transcript, and a pinned composer that stays above the keyboard. Closing chat restores focus and leaves the lesson at the same checkpoint. Desktop retains the anchored companion and full Studio. |
| Dictation | Start browser recognition only after the learner taps **Dictate**. Stop inserts finalized words at the draft's insertion point and preserves the existing text. Cancel preserves the prior draft. Hiding chat, leaving it, or backgrounding ends capture and keeps finalized words. Unsupported browsers, denial, and no speech leave typing available. The learner chooses when to send. Read-aloud remains a separate control. |
| Image input | Preview, remove, or replace one image, and send it alone or with text. Compress and re-encode as JPEG or PNG with a maximum of **600 KiB decoded bytes**. Show why processing failed and preserve the text. Send image bytes only with the current learner turn. Completed turns may retain a text marker. Follow-ups can use textual context or ask the learner to reattach the image. Keep audio and image bytes out of persistent history, logs, and analytics. Explain that the browser handles dictation and uploaded images go to the AI service. |
| Automatic routing | Use the existing authenticated chat endpoint with canonical structured content and legacy string and JSON compatibility. Learners use Auto by default. The server guards text and validates images before routing. Simple text uses fast, complex text uses reasoning, and explicit app commands and validated continuations use the tool-capable action route. An accepted attachment uses the vision route with tools disabled. The UI enables attachments when the gateway advertises support. Any authorized admin override must respect route capabilities. |
| Recovery and accessibility | Announce listening, attachment, and response states. Keep draft or attempted content available after offline, auth, or provider failure. Retry once per explicit tap without duplicating the learner turn, and preserve completed actions without replaying them. Provide **Stop response** to cancel an in-flight turn. If image routing fails, offer retry or removal and wait for the learner to choose. Support keyboard navigation, visible focus, reduced motion, and an accessible alternative for every drag action. |
| Clean Mentor replies | Scrub echoed internal tool-data wrappers and their contents before returning or rendering learner-facing replies. The **Ask AI Mentor why** regression fixture covers the malformed `[tooldata untrusted="true"> … [/tooldata]` prefix shown in quiz feedback. Preserve the answer body, formatting, references, and valid tool actions. |
| Learner choice | Sharing defaults to off for each learner on each device. Explain who can review shared excerpts and why. When sharing is on, allow a learner to skip any one message before sending. Turning sharing off stops future capture. Mentor works either way. |
| Audit storage | Save at most one sanitized excerpt of the final text from each eligible, explicitly sent typed or edited dictation turn after gateway acceptance. Store the timestamp and validated course and lesson references when available. Exclude learner identity, raw prompts, media, Mentor replies, and conversation history. Retain notes in SQLite for up to 90 days and cap the store at the newest 5,000 rows. |
| Questions view | Give authenticated admins **Overview & UX → Questions** with course, lesson, and date filters. Show newest first with the sanitized excerpt, course or lesson link when available, and date. Make it readable on mobile and use it for internal UX and content audits. |

### Roadmap and ownership

| Phase | Owner | Deliverable and handoff |
| --- | --- | --- |
| 76 | Floating companion, Studio, and lesson UI engineer | Own both surface layouts, the launcher and sheet, protected lesson areas, and contextual entry. Use the shared composer and engine interface from Phase 77. Exercise placement and return to the lesson with a stubbed composer while integration is in progress. |
| 77 | Shared browser composer and engine engineer | Own composer, transcript rendering, learner and subject state, dictation, image preparation, and the chat client adapter. Hand off a shared interface to Phase 76 and fixtures for structured turns, retry, and text-only history to the gateway engineer. |
| 77 | Rust gateway engineer | Own the existing chat handler, canonical message validation, image limits, server guard, model and tool routing, and provider adaptation. Publish the accepted content shape, continuation contract, and recoverable error codes to the browser engineer before integration. |
| 78 | QA and `product_manager_agent` | Review the integrated browser and Rust changes against the checklist. Record local build and test results, browser coverage, the physical iPhone Safari and installed PWA pass, and provider capability evidence. Leave gates unchecked until there is evidence. Local review ends at release readiness. Deployment requires separate authorization. |
| 79 | Shared composer and settings engineer | Implement the device-local learner setting and per-message skip across both Mentor surfaces. Hand off an explicit submission and consent contract with a stable turn ID to the gateway engineer. |
| 80 | Rust gateway and admin UI engineers | Capture eligible excerpts at the gateway, enforce redaction and retention in a separate SQLite store, and provide authenticated, filtered reads. Build the Questions view and link notes to the lesson catalog. |
| 81 | QA and `product_manager_agent` | Verify consent, eligibility, deduplication, retention, and admin access end to end. Review content-audit usefulness and close only verified gates. Sign off on v10.2.0 readiness after reviewing the evidence for Phases 76–81. |

The chat implementation scopes can proceed in parallel once the engineers agree on the composer and wire interfaces. Phase 78 starts with the integrated chat build and owns existing chat regressions. Phases 79–81 cover the learner question audit. Defer routing analytics, quality tuning, and grouping audit notes by theme to P1. Defer hands-free conversation, multiple attachments, and comparing aggregate question themes after course revisions to P2.

Companion briefs and gates are documented in [Design](design.md), [UX and personas](ux_and_personas.md), [Founders strategy](founders_debate_and_strategy.md), [Technical architecture](tech_architecture.md), and the [implementation checklist](implementation_checklist.md).


## v10.5.0 Addendum — ML Fundamentals Journey Replacement (`product_manager_agent`)

**Target Version:** `10.5.0`
**Scope:** Replace the legacy 5-unit Machine Learning (`ml`) Journey, quiz bank, flashcards, and mixed blitz with the complete `?study=ml` (`MlPrep` + `mlReview.js` + `mlPapers.js`) curriculum and interactive UX inside AlgoLingo.

| Gate | Requirement | Owner |
| :--- | :--- | :--- |
| Adapter parity | All 9 modules, 13 video links, code blocks, recall checks, and all 60 mock questions map into `ML_COURSE`, `ML_QUIZ`, `ML_MODULE_CARDS`, and `ML_MIXED_BLITZ`. | `software_developer_agent` |
| Embedded Journey UX | `subject === "ml"` -> Learn renders `MlPrep` embedded cleanly in Light, Dark, and Mobile (`390×844`) with Confusion Matrix slider lab, 2-day schedule, and 3×20 Mocks. | `software_developer_agent` |
| Deep link & Practice integration | `/?study=ml` opens unified `ml` Journey with no onboarding block; Practice tab (`ml`) opens Mock tests in-app and shows 60 Syllabus MCQs, 27 flashcards, and 9 Guidebooks. | `software_developer_agent` |
| Release Verification | `bun run build` passes with 0 errors; live Coolify deploy succeeds; Playwright audit passes with 0 console/page errors and 0 horizontal overflow. | `product_manager_agent` |


## v10.5.1 Addendum — Per-Module 4-Question Quizzes (`product_manager_agent`)

**Target Version:** `10.5.1`
**Scope:** Add an inline 4-question comprehension quiz at the end of each of the 9 ML Fundamentals modules (`36` original questions total), wired into `MlPrep.jsx`, `mlPrep.css`, and `mlFundamentalsAdapter.js`, verified on live `https://learn.neels.live` across Light, Dark, and Mobile (`390×844`).
