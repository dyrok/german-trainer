# Implementation Checklist (`docs/implementation_checklist.md`)

**Release Gatekeeper:** `product_manager_agent`
**Rule:** Items are ticked `[x]` strictly **only after** code is implemented, verified, and passes build/validation checks.

---

## Phase 0 — Environment & 5-Agent Documentation (`v1.1.0`)
- [x] Run `bun install` and verify dependencies install cleanly
- [x] Write `docs/design.md` (UI Design Lead)
- [x] Write `docs/ux_and_personas.md` (UX Researcher & Copywriter)
- [x] Write `docs/founders_debate_and_strategy.md` (Co-Founders Strategy Duo)
- [x] Write `docs/tech_architecture.md` (Principal Systems Architect)
- [x] Write `docs/prd_and_roadmap.md` (Product Manager)
- [x] Write `docs/implementation_checklist.md` (Product Manager)

## Phase 1 — Visual Foundation, Typography, Theme & Duolingo Atoms (`v1.2.0`)
- [x] Update `index.html`: accessible viewport, `Nunito` & `JetBrains Mono` fonts, Tailwind `darkMode: 'class'` config, AlgoLingo title
- [x] Create `src/styles.css` with Duolingo CSS variables, 3D `.duo-btn` press physics, bounce/pulse/slide-up/confetti keyframes, reduced-motion support, and Duolingo dark slate overrides
- [x] Update `src/main.jsx` to import `./styles.css` and bump `public/sw.js` cache to `gt-cache-v2`
- [x] Create `src/components/duolingo/Mascot.jsx` (`AlgoMascot` 5 moods, `DuoBtn`, `DuoProgressBar`, `HeartsPill`, `StreakPill`, `GemsPill`)

## Phase 2 — Complete DSA 1 + DSA 2 Curriculum & Data Layer (`v1.4.0`)
- [x] Append `DSA2_QUIZ`, `DSA2_MODULE_CARDS`, and expanded `GLOSSARY` terms to `src/data.js` without altering legacy card IDs
- [x] Create `src/data/dsaCurriculum.js` with `DSA_SECTIONS` (`dsa1` Units 1–5 & `dsa2` Units 6–10 matching Modules I–V verbatim), full Guidebooks, Syllabus References, and mixed checkpoints (`mcq`, `predict`, `codeblocks`)
- [x] Define `SUBJECT_PATHS` for `german`, `react`, and `aptitude` inside `src/data/dsaCurriculum.js`

## Phase 3 — Animation-First Interactive Visualizers Suite (`v1.6.0`)
- [x] Create `src/components/visualizers/VizShell.jsx` (`useFramePlayer` with step-back/forward/play/speed/scrubber + synced pseudocode panel)
- [x] Create `src/components/visualizers/Dsa1Visualizers.jsx` (Sorting, Search Linear vs Binary, StackQueue, LinkedList, Complexity)
- [x] Create `src/components/visualizers/ArrayOptVisualizers.jsx` (Module I: TwoPointer 3 modes, SlidingWindow Fixed/Variable, PrefixSuffix/Difference Array, Kadane + Circular)
- [x] Create `src/components/visualizers/AdvLinkedListViz.jsx` (Module II: Reverse, K-Group, Merge Sorted, Floyd's Cycle & Loop Removal, Fast/Slow Middle & Nth from End)
- [x] Create `src/components/visualizers/TreeHeapVisualizers.jsx` (Module III: Traversals + Call Stack, BST Insert/Search/3-Case Delete, AVL Rotations + Red-Black Inspector, Min/Max Heap + Heapify + Heap Sort)
- [x] Create `src/components/visualizers/HashGraphVisualizers.jsx` (Modules IV & V: Hashing Linear/Quad/Chaining, Graph Matrix/List + Edge Input, BFS/DFS/CC, Dijkstra/Bellman-Ford + Negative Cycle, Kruskal/Prim MST)
- [x] Create `src/components/visualizers/VisualizerRegistry.jsx` mapping all 16 visualizers + `VisualLabsGallery`

## Phase 4 — Duolingo Path, Guidebooks & Lesson Runner (`v1.7.5`)
- [x] Create `src/components/duolingo/UnitGuidebook.jsx`
- [x] Create `src/components/duolingo/LearningPath.jsx` (DSA 1 / DSA 2 section switcher, colored Unit banners, S-curve nodes, bouncing START badge, Treasure Chests, Node popovers, German/React/Aptitude paths)
- [x] Create `src/components/duolingo/LessonRunner.jsx` (Watch & Explore animation stage -> Interactive checkpoints + slide-up feedback drawers -> Out-of-hearts recovery -> Celebration screen)

## Phase 5 — Code 100 Arena: 50 HackerRank + 50 LeetCode (`v1.9.0`)
- [x] Create `src/data/problemsHR1.js` (HackerRank #1–#25)
- [x] Create `src/data/problemsHR2.js` (HackerRank #26–#50)
- [x] Create `src/data/problemsLC1.js` (LeetCode #1–#25)
- [x] Create `src/data/problemsLC2.js` (LeetCode #26–#50)
- [x] Create `src/data/codingProblems.js` unifying all 100 problems + categories
- [x] Run automated Node integrity verification confirming 100 problems (50 HR + 50 LC), 0 missing fields, and 0 out-of-bounds pseudocode trace lines
- [x] Create `src/components/practice/AnimatedPseudocode.jsx` (interactive Hint 2 dry-run trace player)
- [x] Create `src/components/practice/CodingPracticeArena.jsx` (filterable 100-problem list + progressive Hint 1 / Hint 2 / Hint 3 C++ & Python workspace)

## Phase 6 — Duolingo App Shell Refactor & Full Integration (`v1.9.5`)
- [x] Update `src/App.jsx` with `seedDsaCards` merging DSA 2 cards, `v3` `migrate()`, Hearts auto-regen & Unlimited Exam Mode, and new achievements
- [x] Implement 3-column Desktop / Mobile Bottom-Nav Duolingo shell (`Learn`, `Code 100 / Practice`, `Review`, `Tutor`, `Profile`, `Manage`) + Top HUD + Right Rail
- [x] Integrate `LearningPath`, `LessonRunner`, `UnitGuidebook`, `VisualLabsGallery`, `CodingPracticeArena`, and global search across cards/glossary/100 problems
- [x] Preserve 100% of German A1, React, Aptitude, SRS Review, AI Tutor, Firebase Cloud Sync, Leaderboard, Shop, and Admin features

## Phase 7 — Production Build, Automated Checks & Playwright Browser QA (`v2.0.0`)
- [x] Run `bun run build` and verify clean zero-error production bundle in `dist/`
- [x] Run full Node integrity script across `CODING_PROBLEMS` and `DSA_SECTIONS` + `VisualizerRegistry`
- [x] Execute Playwright Desktop (`1440x900`) & Mobile (`375x812`) visual + functional QA across Onboarding, DSA 1/DSA 2 Path, Guidebooks, LessonRunner, Visual Labs, Code 100 Hints 1/2/3, Dark Mode, German/React/Aptitude, and assert 0 console errors
- [x] Fix any QA defects, re-run `bun run build`, and verify final `git status`


---

## Phase 8 — Bespoke C++ Owl Favicon, Raster App Icons & Full PWA (`v2.2.0`)
- [x] Create new C++17 Owl SVG mark (`public/favicon.svg` and `public/icon.svg`)
- [x] Generate verified raster PNG icons (`public/favicon-32.png`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png`) and inspect visually
- [x] Upgrade `public/manifest.webmanifest` with PNG + maskable icons, shortcuts, and standalone display config
- [x] Update `index.html` links/meta tags for multi-platform installability & C++17 title
- [x] Upgrade `public/sw.js` to `algolingo-v3` with static precaching, cache pruning, and offline fallback
- [x] Create `src/components/duolingo/InstallAppModal.jsx` with `beforeinstallprompt` + Safari iOS/macOS guides

## Phase 9 — C++17 Native Visualizers, Guidebooks & Code 100 (`v2.4.0`)
- [x] Create `src/components/duolingo/CppCode.jsx` (`CppLine`, `CppBlock`, `detectCppStlTags`)
- [x] Upgrade `VizShell.jsx` header & code panel to `Live C++17 Trace` with C++17 syntax highlighting
- [x] Convert all `*_PSEUDO` trace panels in the 5 visualizer modules to idiomatic C++17 (preserving line bounds)
- [x] Add `UNIT_CPP_IDIOMS` (`C++17 STL Blueprint` + Copy) in `src/components/duolingo/UnitGuidebook.jsx`
- [x] Upgrade `AnimatedPseudocode.jsx` & `CodingPracticeArena.jsx` to C++17-primary highlighting + STL badges

## Phase 10 — Multi-Mechanic Duolingo Lesson Engine (`v2.6.0`)
- [x] Enrich `src/data/dsaCurriculum.js` with C++17 syntax and new `fillblank`, `matchpairs`, and `spotbug` challenges across DSA 1 & DSA 2
- [x] Upgrade `LessonRunner.jsx` with `fillblank`, `matchpairs`, `spotbug`, Owl reactions, `"X IN A ROW!"` combo banners, mistake-review transition screen, exit confirmation modal, and animated XP Daily Goal Celebration screen

## Phase 11 — Duolingo Onboarding, 3D Puck Path, Audio & Daily Goal (`v2.8.0`)
- [x] Upgrade `src/styles.css` with `duo-puck`, `duo-shake`, `duo-flame`, and PWA safe-area helpers
- [x] Create 4-step `src/components/duolingo/DuoOnboarding.jsx` replacing old Onboarding + LoginGate
- [x] Upgrade `LearningPath.jsx` with sticky section bar, 3D cylindrical pucks, SVG progress halo, perched Owl companions, and unit-colored popovers
- [x] Upgrade `src/App.jsx` with `C++ DSA (1 & 2)`, rich `playSfx`, `dailyGoalXp`/`dailyXp`, URL shortcut handling, Install App triggers, and Right Rail widgets

## Phase 12 — v3.0 Build, Schema Check & Playwright PWA + UX QA (`v3.0.0`)
- [x] Run `bun run build` and verify zero-error bundle
- [x] Verify all 100 Code 100 problems, all DSA challenges (`mcq`/`predict`/`codeblocks`/`fillblank`/`matchpairs`/`spotbug`), all visualizers, and all PWA icons/manifest/SW files
- [x] Run end-to-end Playwright QA verifying PWA manifest + PNG icons + SW activation, 4-step Onboarding, C++ Path + Owl + Guidebook STL Blueprint, 6-mechanic LessonRunner + retry bridge, Code 100 C++17, Install Modal, Dark Mode, Aptitude KaTeX, and Mobile 375px zero overflow
- [x] Visually inspect all captured screenshots and verify clean `git status`


---

## Phase 13 — Living Animated Character Cast (`v3.2.0`)
- [x] Add `mascot-breathe`, `mascot-blink`, `mascot-wing-l/r`, `mascot-hop`, `mascot-wobble`, `mascot-twinkle`, `mascot-float-dot` keyframes in `src/styles.css`
- [x] Upgrade `AlgoMascot` in `src/components/duolingo/Mascot.jsx` with animated `byte` (Owl), `nova` (Fox), and `rex` (Heap Bot) + `CHARACTERS` export

## Phase 14 — Optional C++ Basics & Code Glancing + 17 Beginner Visual Guides (`v3.5.0`)
- [x] Create `src/components/visualizers/CppGlanceVisualizer.jsx` (C++ in 60s, `&` vs `->`, 5-Sec Code Glancing X-Ray)
- [x] Add `LAB_EXPLANATIONS` (analogy, 3 steps, watchFor, cppCue) across all 17 Visual Labs + Simple English Guide drawer inside `VisualizerRegistry.jsx`
- [x] Add optional `CPP_BASICS_SECTION` (`u0`, 4 lessons) + `truefalse`/`glance`/`hint` enrichments in `src/data/dsaCurriculum.js` & `u0` idiom in `UnitGuidebook.jsx`

## Phase 15 — Gated Chests, 8 Quiz Types & Psychology Micro-UX (`v3.8.0`)
- [x] Enforce strict Treasure Chest locking in `LearningPath.jsx` and `App.jsx` until unit lessons complete
- [x] Upgrade `LessonRunner.jsx` with `truefalse`, `glance`, `Tiny Hint`, warm copy, synchronous `matchpairs` `useMemo`, and rotating characters

## Phase 16 — Notification Reminders, Mixed C++ Blitz & v4 QA (`v4.0.0`)
- [x] Create `src/components/duolingo/ReminderSystem.jsx` (`ReminderModal`, `StreakNudgeBanner`, scheduler, Web Notifications + fallback)
- [x] Update `DuoOnboarding.jsx` (optional C++ Basics track + 7 PM reminder opt-in) and `src/App.jsx` (Bell triggers, Streak Nudge Banner, Mixed C++ Duolingo Blitz quiz)
- [x] Pass `bun run build`, schema/17-lab/PWA check, and full Playwright `qa_v4.mjs` Desktop + Mobile verification with 0 console errors


## Phase 17 — Zero-Prior-Knowledge "From Scratch" Walkthroughs & ASD-STE100 English (`v4.1.0`)
- [x] Create `src/data/fromScratchLessons.js` (`FROM_SCRATCH_LESSONS`, `getFromScratchLesson`) covering all 27 regular lessons with physical analogies, STE-100 procedural steps + zero-penalty Quick Checks, and line-by-line C++17 translations
- [x] Upgrade `src/components/duolingo/LessonRunner.jsx` to 3-stage flow (`teach` -> `watch` -> `quiz` -> `done`) with `ScratchVisual` diagram renderer (`boxes`, `arrows`, `compare`, `stack`), unified header progress bar, and bidirectional Concept/Lab navigation
- [x] Rewrite all 17 `LAB_EXPLANATIONS`, `VizShell.jsx`, `AnimatedPseudocode.jsx`, and step narrations/notes across all 6 visualizer modules (`CppGlanceVisualizer`, `Dsa1Visualizers`, `ArrayOptVisualizers`, `AdvLinkedListViz`, `TreeHeapVisualizers`, `HashGraphVisualizers`) in strict ASD-STE100 Simplified Technical English
- [x] Pass `bun run build`, STE-100 word-count audit, schema check, and end-to-end Playwright `qa_v4.mjs` Desktop + Mobile verification with 0 console errors


## Phase 18 — Duolingo Sound Synthesizer, Transitions & `liquidGL` Liquid Glass Navbar (`v4.2.0`)
- [x] Vendor `liquidGL.js` (v2.0.0) & `html2canvas.min.js` into `public/vendor/`, defer-load in `index.html`, and precache in `public/sw.js` (`algolingo-v5`)
- [x] Create `src/utils/duoAudio.js` with full layered Duolingo Web Audio sound palette and wire across `App.jsx`, `LessonRunner.jsx`, `LearningPath.jsx`, `DuoOnboarding.jsx`, `VizShell.jsx`, and `ReminderSystem.jsx`
- [x] Create `src/components/duolingo/LiquidGlassNav.jsx` SPA bridge and style `.liquid-glass-nav`, `.liquid-glass-dock`, `.liquid-glass-sidebar`, and spring/confetti/shimmer animations in `src/styles.css`
- [x] Pass `bun run build` and complete `qa_v4.mjs` verification (`liquidGL` + `html2canvas` loaded, navbar dropdowns/toggles interactive, confetti celebration, dark mode, desktop & mobile 375px zero overflow, 0 console/page errors)


---

## Phase 19 — Dependency & 5-Agent Documentation (`v5.0.0`)
- [x] Install `framer-motion` (`^11.15.0` / `11.18.2`) in `package.json`
- [x] Update `docs/` (`design.md`, `ux_and_personas.md`, `founders_debate_and_strategy.md`, `tech_architecture.md`, `prd_and_roadmap.md`, `implementation_checklist.md`) for v5.0.0 Apple Liquid Glass & Direct Manipulation

## Phase 20 — Apple Design System, GPU Liquid Glass & Spring Motion Core
- [x] Update `index.html` (Apple SF/Inter font stack, Obsidian/Light `theme-color`, remove `liquidGL` & `html2canvas` vendor tags) and bump `public/sw.js` to `algolingo-v6`
- [x] Create `src/utils/appleMotion.js` with canonical Apple spring curves and interruptible view variants
- [x] Replace `src/components/duolingo/LiquidGlassNav.jsx` with `useGlassSpecular` Fresnel sheen hook & `AmbientAppleBackdrop`
- [x] Create `src/components/duolingo/ApplePrimitives.jsx` (`AppleDraggableCard`, `AppleSheetModal`, `AppleSegmentedControl`, `AppleToast`, `AppleFloatingCompanion`)
- [x] Overhaul `src/styles.css` with Light `#F5F5F7` / Dark Obsidian `#090A0E` tokens, GPU `.apple-glass` / `.apple-glass-dock` / `.apple-glass-sidebar` / `.apple-card` surfaces, and legacy `.dark` compatibility mapping

## Phase 21 — Apple-Grade Components, Interruptible Springs & Universal Draggability
- [x] Upgrade `src/components/duolingo/Mascot.jsx` (`DuoBtn` springs + crisp disabled contrast, spring `DuoProgressBar`, compact HUD pills)
- [x] Upgrade `src/components/duolingo/LearningPath.jsx` (`AppleSegmentedControl` track bar, concentric `76×76` circular pucks + `96×96` progress halo, rubber-band draggable pucks/chests/mascots, frosted popovers, strict chest lock)
- [x] Upgrade `src/components/duolingo/LessonRunner.jsx` (`.apple-glass` header, `AnimatePresence` stage/question springs, horizontal swipe on concept cards, draggable `ScratchVisual` items, `Reorder.Group` + drag-into-tray `codeblocks`, drag-to-match `matchpairs`, `AppleSheetModal` exit confirm)
- [x] Upgrade `UnitGuidebook.jsx`, `ReminderSystem.jsx` (swipeable nudge banner + `AppleSheetModal`), `InstallAppModal.jsx`, `DuoOnboarding.jsx`, `VizShell.jsx`, `VisualizerRegistry.jsx`, and `CodingPracticeArena.jsx`
- [x] Upgrade `src/App.jsx` (`MotionConfig`, shared `layoutId` sidebar & mobile scrubbed dock, GPU frosted header fixing 375px collisions, `Reorder.Group` persisted Right Rail, Dynamic Island `AppleToast`, swipe-to-rate `SRSSession` / `FlipDrill`, draggable cards & `AppleFloatingCompanion`)

## Phase 22 — Build, Live Playwright QA & Visual Inspection
- [x] Run `bun run build` and verify zero-error bundle
- [x] Run comprehensive Playwright `qa_v5.mjs` across Desktop Light, Desktop Scrolled Frost, Desktop Dark, Lesson + Modal Sheet, and 375px Mobile Dock Frost with zero console/page/request errors and programmatic collision checks
- [x] Visually inspect all 5 captured screenshots and verify clean `git status`

## Phase 23 — Docs Addendum & CppCode Contrast + Python Highlighting Fix (`v5.5.0`)
- [x] Append `v5.5.0` Sem 3 Expansion addenda across `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`
- [x] Fix punctuation contrast bug in `src/components/duolingo/CppCode.jsx` (`text-slate-300` fallback on punctuation/operators, `bg-[#0B0D12]` Obsidian shell) and add Python/Scikit-Learn keyword & library highlighting

## Phase 24 — Sem 3 Curriculum, Interactive Visual Labs & App Integration
- [x] Create `src/data/sem3Curriculum.js` with verbatim Sem 3 courses (`ai`, `sepm`, `ml`: 5 units each, 60 lessons, 45 STE-100 from-scratch lessons + 15 bosses, unit guidebooks, practicals, certificates, MCQs, flashcard decks, Mixed Blitz builder)
- [x] Create `src/components/visualizers/Sem3Visualizers.jsx` (`PromptWorkflowViz`, `SepmProjectViz`, `MlFundamentalsViz`) and register in `VisualizerRegistry.jsx` (total 20 labs)
- [x] Update `UnitGuidebook.jsx`, `LessonRunner.jsx`, and `LearningPath.jsx` to support multi-subject Sem 3 paths, blueprints, certificates, and interactive labs
- [x] Integrate `ai`, `sepm`, and `ml` into `src/App.jsx` (`SUBJECTS`, SM-2 flashcard seeding/migration, Practice subviews, Right Rail Mastery progress, StreakNudge & Tutor prompts)

## Phase 25 — Final Build, Audit, Playwright QA & Visual Sign-off
- [x] Run automated Node audit on `SEM3_CURRICULUM` + `VISUALIZER_LIST` (20 labs, 60 lessons, 45 from-scratch decks, non-empty quizzes & flashcards)
- [x] Run `bun run build` with 0 errors and verify live Playwright QA (`qa_sem3.mjs`) across Desktop Light, Obsidian Dark, `ai`/`sepm`/`ml` paths + labs + quizzes, fixed `CppCode` contrast, and 375px mobile layout
- [x] Visually inspect all captured screenshots, stop background preview daemon, verify clean workspace, and mark checklist complete


---

## Phase 26 — Rust C++17 Judge & Simulation Backend (`v6.0.0`)
- [x] Scaffold `server/cpp-lab-rs/` (`Cargo.toml`, `.env.example`, `Dockerfile`, `docker-compose.yml`) and ignore `server/cpp-lab-rs/target` in `.gitignore`
- [x] Create `src/cpp_headers.rs` with portable `<bits/stdc++.h>` shim and `lab_trace.hpp` (`SIM_STEP`, `SIM_VAR`, `TRACE`, `SIM_ARRAY`, `SIM_PTRS`, `SIM_MAP`, `SIM_STACK`, `SIM_QUEUE`, `SIM_LIST`, `SIM_TREE`, `SIM_GRAPH`)
- [x] Create `src/harness.rs` supporting `function`, `stdin_stdout`, and `class_ops` typed drivers with `#line 1 "solution.cpp"` and nonce-framed outputs
- [x] Create `src/sandbox.rs` and `src/main.rs` (`GET /health`, `GET /api/cpp/health`, `POST /api/cpp/run`, `POST /api/cpp/judge`) with static safety guard, POSIX `rlimit`, process-group timeout `SIGKILL`, diagnostic parsing, and CORS
- [x] Pass `cargo test` covering run, traces (including cyclic list safety), Accepted/WA/CE/TLE/RE verdicts, and sandbox blocks

## Phase 27 — Frontend Editor Dependencies, Proxy & API Client
- [x] Install CodeMirror 6 C++ packages (`@codemirror/view`, `@codemirror/state`, `@codemirror/lang-cpp`, `@codemirror/commands`, `@codemirror/language`, `@lezer/highlight`)
- [x] Configure `vite.config.js` `/api/cpp` proxy + chunk splitting and update `public/sw.js` to bypass `/api/`
- [x] Create `src/utils/cppLabApi.js` for health check, `/run`, `/judge`, configurable hosted server URL, draft persistence, and offline fallback

## Phase 28 — Coding Bosses, 2-Module Capstones, Simulations & Code 100 Harnesses
- [x] Create `src/data/cppBossLabs.js` with `11` `MODULE_BOSS_LABS` (`u0-boss`..`u10-boss`), `4` `MULTI_MODULE_CAPSTONES`, and `9` `CPP_SIMULATION_PRESETS`
- [x] Create `src/data/harnessesLC.js`, `src/data/harnessesHR.js`, and `src/data/code100Harnesses.js` covering all `100` Code 100 problems matching exact signatures
- [x] Update `src/data/dsaCurriculum.js` boss lessons (`u0-boss`..`u10-boss`) with `codingLabId`

## Phase 29 — C++ IDE, Simulation Player, Boss Runner, Code 100 Upgrade & App Wiring
- [x] Create `src/components/practice/CppCodeEditor.jsx` and `src/components/practice/CppSimulationPlayer.jsx`
- [x] Create `src/components/practice/CppLabWorkbench.jsx` and `src/components/practice/BossCodingLabRunner.jsx`
- [x] Upgrade `src/components/practice/CodingPracticeArena.jsx` into a full LeetCode-style type-run-submit workspace preserving Hints 1–3
- [x] Update `src/components/duolingo/LearningPath.jsx` and `src/App.jsx` (`cpplab` tab, Coding Boss launch, 2-module capstone cards, CodeMirror typing guard)

## Phase 30 — Full Judge Verification, Build & Playwright QA
- [x] Verify 100% pass rate against live Rust Judge for all 11 Boss Labs, 4 Capstones, 8 Simulation Presets, and all 100 Code 100 problems
- [x] Pass `bun run build` with 0 errors
- [x] Complete Playwright E2E QA across Desktop Light/Dark & Mobile 375px with 0 console/page errors and verify clean `git status`

---

## Phase 31 — Complete 15-Data-Structure Visualizers (`v6.1.0`)
- [x] Add `ArrayInternalsViz` (`memory` + `vector` growth) and `deque` mode (`initialMode`) to `src/components/visualizers/Dsa1Visualizers.jsx`
- [x] Add `hashset` mode (`initialMode`) to `HashingViz` in `src/components/visualizers/HashGraphVisualizers.jsx`
- [x] Create `src/components/visualizers/SystemsDsVisualizers.jsx` (`TrieViz`, `UnionFindViz`, `BloomFilterViz`)
- [x] Register all 26 Visual Labs in `visualizerMeta.js` and `VisualizerRegistry.jsx` with dynamic counts & `LAB_EXPLANATIONS`

## Phase 32 — Clean Naming Scheme, New Lessons, Unit 11 & Coding Bosses
- [x] Apply clean non-redundant unit/section naming and add `u2-l0`, `u4-l3`, `u5-l2`, `u9-l1b`, and `u11` (`Trie`, `Union-Find`, `Bloom Filter`, `LRU Cache`, `u11-boss`) in `src/data/dsaCurriculum.js`
- [x] Add zero-jargon From-Scratch stories (`fromScratchLessons.js`) for all 8 new lessons
- [x] Clean boss labels and add `u11-boss` (`Trie` + `LRUCache`), `cap-dsa2-1011` (`countComponents` DSU), and 5 new simulation presets (`sim-deque`, `sim-trie`, `sim-union-find`, `sim-bloom-filter`, `sim-lru-cache`) in `src/data/cppBossLabs.js`
- [x] Update `UnitGuidebook.jsx`, `LearningPath.jsx`, and `App.jsx` (`u11` STL blueprint, hooks, track labels, `dsa2_explorer` regex)

## Phase 33 — Verification, Production Build & Dev Mode Startup
- [x] Verify schema integrity across all 12 units, 26 visual labs, and from-scratch lessons
- [x] Verify 100% `Accepted` / live traces against the Rust C++17 judge for `u11-boss`, `cap-dsa2-1011`, and all 5 new simulation presets
- [x] Pass `bun run build` with 0 errors and launch Rust judge (`:8787`) + Vite dev server (`:5173`) cleanly in dev mode


---

## Phase 34 — v7.0.0 5-Agent Research & Architecture Documentation
- [x] Research Cognitive Load Theory, pattern-based LeetCode pedagogy, and NVIDIA NIM models
- [x] Append v7.0.0 addenda to `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`

## Phase 35 — Hardened C++17 Sandbox, NVIDIA NIM Proxy & Admin Allowlist Backend
- [x] Update `.gitignore` and configure untracked `server/cpp-lab-rs/.env` + clean `.env.example` (no committed secrets)
- [x] Harden `server/cpp-lab-rs/src/sandbox.rs` & `harness.rs` (comment-stripped static scan, strict STL `<header>` allowlist, `env_clear()`, anti-bomb flags, macOS Seatbelt / Linux `PR_SET_NO_NEW_PRIVS` + rlimits, input/test caps)
- [x] Create `server/cpp-lab-rs/src/ai_access.rs` and wire `/api/ai/*`, `/api/admin/*`, per-IP rate limiting, CORS methods, and `vite.config.js` `/api` proxy
- [x] Pass `cargo test` (including sandbox exploit blocks and allowlist lifecycle) and rebuild `cpp-lab-rs` release binary

## Phase 36 — Guided Mentorship UX, LeetCode Pattern Compass, NVIDIA NIM UI & Admin Dashboard
- [x] Create `src/data/mentorRoadmap.js` (`UNIT_MENTOR_META` & `LEETCODE_PATTERN_COMPASS`) with verified `CODING_PROBLEMS` IDs
- [x] Create `src/utils/aiMentorApi.js` and `src/components/admin/AdminDashboard.jsx` (user CRUD, pause/resume, plan tags, NIM test, Firestore sync)
- [x] Replace legacy Groq client/key prompts in `src/App.jsx` with email-gated NVIDIA NIM AI Mentor + clean guided sidebar labels & Admin tab
- [x] Upgrade `LearningPath.jsx`, `LessonRunner.jsx`, `BossCodingLabRunner.jsx`, `CodingPracticeArena.jsx`, and `CppLabWorkbench.jsx` with guided Mentor Strips, LeetCode triggers, Guided Scaffold mode, and contextual AI Mentor help

## Phase 37 — Visualizer Fixes & Plain-English Overhaul
- [x] Add `Show Code` / `Hide Code` toggle, clear current-step box, and `whenToUse` LeetCode cue in `src/components/visualizers/VizShell.jsx`
- [x] Show persistent plain-English analogy & LeetCode trigger in `src/components/visualizers/VisualizerRegistry.jsx` and simplify jargon in visualizer copy
- [x] Replace legacy hardcoded light/dark colors across `Dsa1Visualizers.jsx`, `HashGraphVisualizers.jsx`, `TreeHeapVisualizers.jsx`, `ArrayOptVisualizers.jsx`, `AdvLinkedListViz.jsx`, and `SystemsDsVisualizers.jsx` and simplify narration copy

## Phase 38 — Security Audit, Live NIM & Regression Verification, QA & Dev Mode
- [x] Run automated live security checks against `:8787` (malicious `#include "/etc/passwd"`, `.env`, `system`, `fork`, `environ` blocked) + `21/21` Boss/Capstone + `14/14` Sim regressions
- [x] Verify Admin login, add/pause/remove email allowlist, unauthorized `403`, and live NVIDIA NIM completion end-to-end
- [x] Pass `bun run build` cleanly, verify via Playwright UI QA (Desktop Light/Dark & Mobile 375px), confirm `src/data/lruCurriculum.js` untouched, and keep `:8787` + `:5173` running in dev mode


---

## Phase 39 — v7.1.0 5-Agent Authentication Design & Architecture Documentation
- [x] Append `v7.1.0` authentication specifications to `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`

## Phase 40 — Rust Argon2id Auth, HttpOnly Cookie Sessions & Zero-Trust Enforcement
- [x] Add `argon2`, `rand`, `sha2`, `hex` to `server/cpp-lab-rs/Cargo.toml` and document `ADMIN_PASSWORD`/`COOKIE_SECURE` in `.env.example`
- [x] Create `server/cpp-lab-rs/src/auth.rs` (Argon2id hashing, SHA-256 opaque session cookies, atomic `auth_accounts.json` / `auth_sessions.json` / `progress/`, brute-force throttling, admin seed, auth/progress/admin-account handlers)
- [x] Harden `server/cpp-lab-rs/src/ai_access.rs` & `src/main.rs` so `/api/ai/access` & `/api/ai/chat` require verified sessions (no client email spoofing), admin routes share `require_admin`, CORS uses credential mirroring, and `/api/auth/progress` has 512 KB limit
- [x] Add Rust tests covering register, duplicate `409`, wrong password `401`, cookie session `/api/auth/me`, logout, change-password session rotation, brute-force `429`, spoofed email `401` on `/api/ai/chat`, allowlist `403`, admin account disable/reset, and pass `cargo test`

## Phase 41 — Frontend Auth UI, Modal, Onboarding, Profile Security & Unified Admin Console
- [x] Create `src/utils/authApi.js` and update `src/utils/aiMentorApi.js` with `credentials: "include"` and session-backed AI checks
- [x] Create `src/components/auth/AuthModal.jsx` (`AuthForm` + `AuthModal` with Sign In / Create Account tabs, password reveal toggle, server validation feedback) and wire Step 3 + `"Sign in"` jump in `DuoOnboarding.jsx`
- [x] Upgrade `src/App.jsx` to hydrate verified `authUser` via `authMe()`, derive `isAdminUser` strictly from `authUser.role === "admin"`, sync per-user progress (`authSaveProgress`/`authLoadProgress`), replace passwordless `JoinLeaderboard`, add sidebar/mobile Sign In & verified chip, add `Progress -> Account & Security` (change password & real sign out), and wire Sign-In prompt in `AgentChat`
- [x] Upgrade `src/components/admin/AdminDashboard.jsx` to auto-unlock for verified `authUser.role === "admin"` sessions and add **Registered Accounts** management (1-click Grant/Revoke AI, Enable/Disable account, Reset Password)

## Phase 42 — Verification, Daemon Restart, Security Audit, CDP UI QA & Checklist Closure
- [x] Rebuild `cpp-lab-rs --release`, restart `:8787` daemon, and pass `bun run build` cleanly
- [x] Run automated live auth + anti-spoofing + sandbox + NIM E2E verification script (`401` spoofed email check, `403` unallowlisted student, `200` allowlisted student NIM reply, progress round-trip, disable/reset/logout revocation, `9/9` C++ exploit blocks)
- [x] Verify Desktop (Light/Dark) and Mobile (`375px`) flows via headless Chromium CDP UI QA (admin sign-in -> auto-unlocked AdminDashboard, sign out -> register student -> Account & Security & AI gate, zero console/5xx/overflow errors), verify `src/data/lruCurriculum.js` untouched & no leaked secrets, and keep `:8787` + `:5173` live


---

## Phase 43 — v8.0.0 5-Agent Research & Architecture Documentation
- [x] Append v8.0.0 Embodied Mentor Avatar & Stage-First specs to `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`
- [x] Add granular Phase 43–47 items in `docs/implementation_checklist.md`

## Phase 44 — Rust Backend Prompt Injection Firewall & Tool Allowlist
- [x] Create `server/cpp-lab-rs/src/prompt_guard.rs` (Unicode/BiDi normalization, embedded Base64 inspection, 4-category injection detection + educational exemption, server preamble & `appContext` sanitizer, `<tool_data untrusted="true">` isolation, `ALLOWED_MENTOR_TOOLS` 16-tool allowlist, secret & tool-call output sanitization)
- [x] Wire `prompt_guard` into `server/cpp-lab-rs/src/main.rs` and `server/cpp-lab-rs/src/ai_access.rs` returning `400 PROMPT_INJECTION_BLOCKED` on attacks
- [x] Add unit & HTTP router tests covering direct overrides, exfiltration, Base64, delimiters, forged system turns, fake admin tools, indirect tool injections, output secret scrubbing, and educational exemptions, and pass `cargo test`

## Phase 45 — 16-Tool Website-Control Engine & Client Guard
- [x] Update `src/utils/aiMentorApi.js` (`mode`, `appContext`, guarded error metadata)
- [x] Create `src/utils/mentorGuard.js` (strict enums, per-turn action/navigation budgets, flashcard/tool-output indirect injection sanitizer)
- [x] Create `src/utils/mentorTools.js` (16 website-navigation, reference lookup, recommendation, and study tools + fuzzy catalog resolvers)
- [x] Update `src/components/practice/CppLabWorkbench.jsx` with `initialPresetId` / `onClearInitialPreset` deep-linking

## Phase 46 — Embodied Mentor Avatar UI & App Integration
- [x] Create `src/components/mentor/MentorAvatarFigure.jsx` (7 animated studio moods + Byte/Nova/Rex personas)
- [x] Create `src/utils/useMentorEngine.js` (shared embodied mentor controller, voice readout, undo navigation, tool execution & Shield state)
- [x] Create `src/components/mentor/MentorCompanion.jsx` & `src/components/mentor/MentorStudio.jsx` (Stage-First floating companion dock + Mentor Workbench tab)
- [x] Wire 16 `mentorActions`, navigation history undo, and `MentorCompanion`/`MentorStudio` in `src/App.jsx` (replacing legacy chat UI)

## Phase 47 — Verification, Security Audit, UI QA & Live Coolify Deploy
- [x] Pass `cargo test` in `server/cpp-lab-rs` and `bun run build` in `/Users/ns/code/german-trainer`
- [x] Commit & push `dyrok/german-trainer` `main` (leaving `src/data/lruCurriculum.js` untouched) and deploy via Coolify (`algolingo`)
- [x] Run live `https://learn.neels.live` security tests (blocking direct/Base64/delimiter injections & fake tools while answering legitimate prompt-injection questions cleanly) + tool-call smoke test
- [x] Run Playwright UI QA on Desktop (Light/Dark) and Mobile (`390px`) inspecting rendered Mentor Avatar & Cue Card screenshots and close all Phase 43–47 checklist items


---

## Phase 48 — v8.1.0 5-Agent Design, UX, Strategy & Architecture Documentation
- [x] Append `v8.1.0` specifications to `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`
- [x] Add granular Phase 48–52 items in `docs/implementation_checklist.md`

## Phase 49 — Rust Firewall Upgrade: 19-Tool Allowlist & Zero Technical Spillover
- [x] Add `point_to_element`, `control_animation`, and `click_ui_control` to `ALLOWED_MENTOR_TOOLS` (`19` total) and set `MAX_TOOL_CALLS_PER_TURN = 4` in `server/cpp-lab-rs/src/prompt_guard.rs`
- [x] Strengthen `MENTOR_SECURITY_PREAMBLE` (forbid raw reasoning, tool names, JSON schemas, and internal model/firewall jargon) and safely forward sanitized `visibleTargets` + `activeAnimation` in `build_safe_context_block`
- [x] Strengthen `strip_reasoning_tokens` in `prompt_guard.rs` to scrub `<think>`, `<|channel>thought`, `<tool_call>`, `<|call>`, and control tokens cleanly
- [x] Add Rust unit tests for new tools, safe UI context forwarding, and expanded reasoning/tool-tag stripping, and pass `cargo test`

## Phase 50 — Unified Animation Bus, Story Play/Pause Controls & Safe UI Targets
- [x] Create `src/utils/animationBus.js` priority controller registry (`controlAnimation`, `getActiveAnimationState`, `getVisibleMentorTargets`)
- [x] Upgrade `src/components/duolingo/storyAnimBase.jsx` & `StoryIllustrations.jsx` with `StoryPlaybackProvider` and compact Play/Pause + Prev/Next + clickable step dots in `AnimStage` (backward-compatible with all `useStoryPhase` scenes)
- [x] Upgrade `src/components/visualizers/VizShell.jsx` with `play()`/`pause()`, `animationBus` registration, safe `data-mentor-target` hooks, and an inline Byte Mentor coaching bar
- [x] Wire `CppSimulationPlayer.jsx`, `CppLabWorkbench.jsx`, `LearningPath.jsx`, and `App.jsx` with `animationBus` + allowlisted `data-mentor-target` attributes (ensuring `DuoBtn` forwards `data-*` attrs)

## Phase 51 — Live Gliding Pointer Overlay, 19 Tools & Deep Clean UI Integration
- [x] Update `src/utils/mentorGuard.js` (`ALLOWED_UI_TARGETS`, `ALLOWED_CLICK_TARGETS`, `19` tools, `maxToolCalls: 4`) and implement `point_to_element`, `control_animation`, `click_ui_control` in `src/utils/mentorTools.js`
- [x] Create `src/components/mentor/MentorPointerOverlay.jsx` (viewport-clamped spotlight ring + Byte callout card with smooth scroll & `ResizeObserver` tracking)
- [x] Upgrade `src/utils/useMentorEngine.js` with `spotlight` state, deferred `postNavActions`, natural coaching status text, live screen context injection, and `cleanDisplayText` scrubbing
- [x] Integrate `MentorPointerOverlay` + `algolingo:ask-mentor` in `src/App.jsx` and remove technical jargon (`NVIDIA NIM`, `Firewall · 16 safe website tools`, raw tool names) across `App.jsx`, `MentorCompanion.jsx`, and `MentorStudio.jsx`

## Phase 52 — Build Verification, GitHub Auto-Deploy & Live Production QA
- [x] Pass `cargo test` in `server/cpp-lab-rs` and `bun run build` in `/Users/ns/code/german-trainer`
- [x] Stage only v8.1.0 files (leaving `src/data/lruCurriculum.js` untouched), commit, push `main`, and verify Coolify GitHub webhook auto-deploy finishes healthy
- [x] Verify live `https://learn.neels.live` API: zero `<|channel>thought` / tool-name leakage, `400 PROMPT_INJECTION_BLOCKED` on attacks, `200` on educational AI safety questions, and `point_to_element`/`control_animation`/`click_ui_control` allowlist + live tool calls
- [x] Run Playwright UI QA (Desktop 1440px Light/Dark + Mobile 390px): verify Story Play/Pause, VizShell Play/Pause & inline Mentor strip, `MentorPointerOverlay` spotlight alignment, zero technical jargon strings, inspect screenshots via `read_file`, and close Phase 48–52 checklist items


---

## Phase 53 — v8.2.0 5-Agent UX Analytics & Admin Console Refactor Documentation
- [x] Append `v8.2.0` specifications to `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`
- [x] Add granular Phase 53–57 items in `docs/implementation_checklist.md`

## Phase 54 — Rust UX Analytics & Quantized Heatmap Backend
- [x] Create `server/cpp-lab-rs/src/analytics.rs` (`48x32` quantized desktop/mobile click & cursor grids, scroll funnel counters, rage/dead clicks, dwell, hourly trend buckets, bounded session map, atomic `DATA_DIR/ux_analytics.json`)
- [x] Expose `POST /api/analytics/ingest` (`64 KB` body cap, `120/min` rate bucket, ignores `"admin"` screen) and admin-only `GET`/`DELETE /api/admin/analytics` in `server/cpp-lab-rs/src/main.rs`
- [x] Add Rust tests covering ingestion, `"admin"` exclusion, admin-only RBAC guard, grid query filtering by screen/device, and reset, and pass `cargo test`

## Phase 55 — Zero-PII Client UX Tracker & Wide Admin Studio Shell
- [x] Export `apiUrl`/`adminHeaders` cleanly in `src/utils/aiMentorApi.js` and create `src/utils/analyticsApi.js` (`adminFetchAnalytics`, `adminClearAnalytics`)
- [x] Create `src/utils/uxTracker.js` (anonymous `sessionStorage` ID, throttled `pointermove`, safe click target labels redacting inputs, rage-click & dead-click detection, scroll milestones, dwell tracking, batched fetch + `sendBeacon`, auto-paused on `"admin"`)
- [x] Wire `initUxTracker` + `setUxScreen` in `src/App.jsx`, hide the learner XP right rail on `tab === "admin"`, and widen Admin `<main>` to `max-w-[1200px]`

## Phase 56 — Refactored Admin Studio Dashboard & Gaussian KDE Thermal Heatmaps
- [x] Create `src/components/admin/UxHeatmapCanvas.jsx` (HiDPI Gaussian KDE thermal `<canvas>` with 256-color LUT, schematic view wireframes, Click/Cursor/Combined/Rage layers, Scroll-Fold overlay, Device/Screen/Radius/Intensity filters, hover probe, JSON export & purge)
- [x] Create `src/components/admin/AdminUxOverview.jsx` (hourly trend SVG chart, screen engagement table with dwell & scroll reach, device/viewport breakdown, UX Friction Radar with 1-click Heatmap jump)
- [x] Create `src/components/admin/AdminUsersPanel.jsx` (sub-tabbed AI Allowlist, Registered Accounts, and Firestore Learners + CSV export) and `src/components/admin/AdminSystemPanel.jsx` (NVIDIA NIM diagnostics & telemetry/security posture)
- [x] Refactor `src/components/admin/AdminDashboard.jsx` into the 6-KPI + 4-tab Instrument & Telemetry Console

## Phase 57 — Build Verification, GitHub Auto-Deploy & Live Production QA
- [x] Pass `cargo test` in `server/cpp-lab-rs` and `bun run build` in `/Users/ns/code/german-trainer`
- [x] Stage only v8.2.0 files (leaving `src/data/lruCurriculum.js` untouched), commit, push `main`, and verify Coolify webhook auto-deploy completes cleanly
- [x] Verify live `https://learn.neels.live`: unauthenticated `GET /api/admin/analytics` returns `401`, `POST /api/analytics/ingest` returns `202` and excludes `"admin"`, admin `GET /api/admin/analytics` returns live aggregated heatmaps & funnels
- [x] Run Playwright E2E + visual QA on Desktop (`1440px` Light/Dark) & Mobile (`390px`): generate real cursor/click/scroll/rage events, inspect refactored Admin Overview, Cursor Heatmaps canvas, Users & System tabs via screenshots (`read_file`), and close Phase 53–57 checklist items


---

## Phase 58 — v8.3.0 5-Agent Animation & Visualizer Integrity Documentation
- [x] Append `v8.3.0` specifications to `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`
- [x] Add granular Phase 58–62 items in `docs/implementation_checklist.md`

## Phase 59 — Array Optimization, Core DSA & Linked List Visualizers
- [x] Rewrite `TwoPointerViz` (`Container Water`) in `src/components/visualizers/ArrayOptVisualizers.jsx` as an exact animated SVG bounded strictly by walls `L`/`R` with winning `[bestPair[0], bestPair[1]]` water fill locked on `done: true`, fix Circular Kadane highlight + 1-row wrapping, and migrate legacy hex colors
- [x] Upgrade `StackQueueViz` & `LinkedListViz` item keys (`{ id, val }`) + studio button styling in `src/components/visualizers/Dsa1Visualizers.jsx`
- [x] Fix `AdvLinkedListViz.jsx` (`reverse` off-by-one links + leading `null`, `floyd` arrowheads + `410` viewBox + `S/F` color, `fastslow` wrapping + trailing `null`, mode validation & theme tokens)

## Phase 60 — Trees, Heaps, Hashing, Graphs & Systems DS Visualizers
- [x] Fix `TreeHeapVisualizers.jsx` (pure `Map`-based `layoutBinaryTree`, synchronous BST `deleteKey` + duplicate check, non-overlapping AVL `BF` outer pills + tab pause, Heap `locked` highlights + dark edge contrast)
- [x] Fix `HashGraphVisualizers.jsx` (negative key modulo & quadratic cycle frame in `HashingViz`, crisp `userSpaceOnUse` shortened arrowheads + pill-backed weights + integer vertex filter in `GraphRepViz`, `viewBox 370x174` + Bellman-Ford Pass 4 + `cycleEdges` + `dfs` empty completion + BFS/DFS frontier bar in `GraphAlgoViz`)
- [x] Fix `SystemsDsVisualizers.jsx` (progressive `TrieViz` node insertion + query sync, `UnionFindViz` `find(5)` arc bypass over Node 4 + `3 sm:6` mobile grid, `BloomFilterViz` verified Absent vs False Alarm words + `insertedSoFar` + status styling)

## Phase 61 — Remaining Visualizers, Math Visuals & All 47 Story Animations
- [x] Add `key={`${vizId}:${preset || ""}`}` in `VisualizerRegistry.jsx` and fix `CppGlanceVisualizer.jsx` (`refs` self-loop, 3-frame `glance` X-Ray playback, tokens)
- [x] Fix `Sem3Visualizers.jsx` (`PromptWorkflowViz` 6th `Examples` part + prompt sync, `SepmProjectViz` CPM ES/EF/arrowheads, Scrum polyline bounds, SDLC container height, Testing boundary pair, UML 4th state, Reqs sync, `MlFundamentalsViz` 3-frame metrics + FN contrast, stationary Assignment centroids in KMeans, parallel XOR MLP decision lines)
- [x] Fix `PlacePredictVisualizer.jsx` (mobile wrapping/grid), `LRUCacheVisualizer.jsx` (symmetric empty `Chain` + ref-cleared Copy timer), and `src/App.jsx` math visuals (`PercentBar` stable keys, `RatioBars` `min-w-0` + input ergonomics, `PieViz` `grid-cols-1 sm:grid-cols-2`)
- [x] Fix `src/components/duolingo/storyAnimBase.jsx` (`reducedStep = 0` parsing + non-clobbering reduced-motion init) and all SVG `undefined`/geometry/beat/dark-mode bugs across `StoryIllustrations.jsx`, `StoryAnimPlacePredict.jsx`, and `StoryAnimLRU.jsx`

## Phase 62 — Build Verification, GitHub Webhook Deploy & Live Playwright Visual Audit
- [x] Pass `bun run build` in `/Users/ns/code/german-trainer` with `0` errors
- [x] Stage only v8.3.0 files (leaving `src/data/lruCurriculum.js` untouched), commit, push `main`, and verify Coolify GitHub webhook auto-deploy reaches `finished`
- [x] Run comprehensive Playwright verification on `https://learn.neels.live` (Desktop Light/Dark & Mobile `390px`) checking Container Water (`start`/`mid`/`end`), Circular Kadane, AdvLL, TreeBST delete, BalancedTree `BF`, GraphAlgo Bellman-Ford, Union-Find, Bloom Filter, Sem3 XOR/CPM, LRU Terminal Dark, and all Story Animations (`0` SVG console errors, `0` overflow), visually inspect key screenshots via `read_file`, and close Phase 58–62 checklist items


---

## Phase 63 — v9.0.0 5-Agent Codédex Pedagogy & UI Declutter Documentation
- [x] Append `v9.0.0` specifications to `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`
- [x] Add granular Phase 63–68 items in `docs/implementation_checklist.md`

## Phase 64 — Ruthless UI Declutter Across Workspace & Learning Path
- [x] Simplify `src/App.jsx`: hide right Studio Inspector rail on learner views, hide `GemsPill`/`HeartsPill`, tuck `Settings` into compact sidebar footer, remove `Install app`/`Help`/`Reminder Bell`, simplify Practice tab header & wire `onNextLesson` into `LessonRunner`
- [x] Simplify `src/components/duolingo/LearningPath.jsx`: remove `"How to Learn Without Feeling Overwhelmed"` banner, extra header buttons, inline hero `StoryIllustration` & `Why now:` noise, `Unit Mentor Meta`, milestone chests, and inline Synthesis Capstones; make lesson rows 1-click launch
- [x] Silence `JudgeServerBanner.jsx` when connected and default `showProbes = false` in `CppCodeEditor.jsx` (keeping `showProbes={true}` only inside `CppLabWorkbench.jsx`)

## Phase 65 — All 35 Unified Story-to-Code Exercises & Boss/Animation Fixes
- [x] Create `src/data/codedexExercises.js` covering all **35 regular DSA lessons (`u0-l1`..`u11-l4`)** aligning Story Animation <-> Concept <-> Micro Snippet <-> `# Instructions` <-> 2–6 line starter <-> Progressive Hints <-> C++17 `harness` & `tests`
- [x] Smooth `src/data/cppBossLabs.js` (`u1-boss` `maxSpread`, `u6-boss` Two-Pointer task, `u7-boss` clean instructions, inline `// Step 1:`/`// Step 2:` starter guidance)
- [x] Fix `src/components/duolingo/StoryIllustrations.jsx` (`AnimHouseFrame` positive array `[3, 5, 2, 8, 1]` + distinct `u5-l1` vs `u5-l2` scenes)

## Phase 66 — Codédex Split-Pane Exercise Workspace & Runner Upgrades
- [x] Create `src/components/duolingo/CodedexLessonView.jsx` (Desktop 5/7 split-pane, Mobile `Learn | Code` toggle, progressive Hint accordion, clean `main.cpp` editor, `Run` + `Check Answer`, Terminal/Test output, `Reset` & `Next Exercise ->`)
- [x] Upgrade `src/components/duolingo/LessonRunner.jsx` (render `CodedexLessonView` for `CODEDEX_EXERCISES`, remove duplicate `visual.caption` on `StoryIllustration`, simplify header)
- [x] Upgrade `src/components/practice/BossCodingLabRunner.jsx` (`showSyntax = false` default, progressive gated hints) and `src/components/practice/CodingPracticeArena.jsx` (fix Hint 1 spoiler, upgrade Solver to 5/7 split-screen, visible sample examples, remove missing-harness solution bug, simplify list header)

## Phase 67 — Build, GitHub Auto-Deploy & 35/35 Live C++ Judge Verification
- [x] Pass `bun run build` in `/Users/ns/code/german-trainer` with `0` errors
- [x] Stage only v9.0.0 files (leaving `src/data/lruCurriculum.js` untouched), commit, push `main`, and verify Coolify GitHub webhook auto-deploy reaches `finished`
- [x] Execute automated live `/api/cpp/judge` verification script against `https://learn.neels.live` proving **35/35** `CODEDEX_EXERCISES` solutions + updated `MODULE_BOSS_LABS` return `Accepted` (`passedCount === totalCount`)

## Phase 68 — Live Playwright UI Verification & Final Sign-off
- [x] Run Playwright E2E visual check on `https://learn.neels.live` (Desktop Light/Dark `1440px` + Mobile `390px`) verifying decluttered Journey, 1-click launch into `u0-l1`, live `Check Answer` -> `Accepted` -> `Next Exercise ->` into `u0-l2`, Boss Coding Lab, and clean Coding Practice Arena (`0` console errors, `0` overflow)
- [x] Visually inspect Playwright screenshots via `read_file`, close Phases 63–68 `[x]` in `docs/implementation_checklist.md`, and push final docs commit


---

## Phase 69 — v10.0.0 5-Agent Sprint 2 Curriculum & Architecture Documentation
- [x] Append `v10.0.0` specifications to `docs/design.md`, `docs/ux_and_personas.md`, `docs/founders_debate_and_strategy.md`, `docs/tech_architecture.md`, and `docs/prd_and_roadmap.md`
- [x] Add granular Phase 69–73 items in `docs/implementation_checklist.md`

## Phase 70 — Four Ground-Zero-to-Viva Subject Curricula & Live C++17 Labs
- [x] Create `src/data/sprint2/sepmPetPalCurriculum.js` (`S2_SEPM_COURSE`, `S2_SEPM_QUIZ` [20 MCQs], `S2_SEPM_MODULE_CARDS` [20 cards], `S2_SEPM_MIXED_BLITZ`) covering SDLC, FR/NFR, Cohesion/Coupling, PetPal BRD/SRS/Chief Vet boundary, 5 UML views, PERT/CPM `34d`, Two-Layer Budget `₹7.25L` vs `₹9.75L` (`CR-01`), BVA/Decision Table (`92.86% DRE`), Top-3 RMMM & 20-mark viva
- [x] Create `src/data/sprint2/mlCampaignCurriculum.js` (`S2_ML_COURSE`, `S2_ML_QUIZ` [20 MCQs], `S2_ML_MODULE_CARDS` [20 cards], `S2_ML_MIXED_BLITZ`) covering ML basics, UCI `bank.csv` (`4,521` rows) & `train_model.py` leakage guard, LogReg vs KNN/DT (`0.7367` AUC, odds ratios `4.06×`/`0.73×`/`0.46×`), `88.51%` Accuracy Trap, `10.0%` break-even & Top-30% `+₹17,400` ROI, Streamlit `app.py` debugging, guardrails & 20-mark viva
- [x] Create `src/data/sprint2/aiRefundCurriculum.js` (`S2_AI_COURSE`, `S2_AI_QUIZ` [20 MCQs], `S2_AI_MODULE_CARDS` [20 cards], `S2_AI_MIXED_BLITZ`) covering Units 1–5 AI & prompting basics, 6-Part Prompt Chain, `triage_engine.py` line-by-line & `RULE-01..06` debugging, prompt-injection & banned-word safety, `TC-01..TC-06` (`demo-app.html`), `V1->V2` (`100%`) & 20-mark viva
- [x] Create `src/data/sprint2/dsa2StringTransformCurriculum.js` (`S2_DSA2_COURSE`, `S2_DSA2_QUIZ` [20 MCQs], `S2_DSA2_MODULE_CARDS` [20 cards], `S2_DSA2_MIXED_BLITZ`) covering Weighted Edit DP (`"cat"->"cut"`, asymmetry), `edit_distance.cpp` (`validateCosts`, `naiveEditDistance`, `weightedEditDP`, `spaceOptimizedDP`, `replayAndCheck`), Apple M4 benchmarks (`64.44 MB -> 32.01 KB`, `n=4` crossover, `512×512` `794×` shortcut), Hirschberg follow-up & 20-mark viva
- [x] Append 3 live C++17 Codédex exercises (`s2-dsa2-u2-code`, `s2-dsa2-u3-code`, `s2-dsa2-u3-debug`) to `src/data/codedexExercises.js` and add `AnimWeightedFlip`, `AnimTwoRowSwap`, `AnimReplayCursor` to `src/components/duolingo/StoryIllustrations.jsx`

## Phase 71 — App-Wide Wiring for All 4 Sprint 2 Paths
- [x] Wire `s2_sepm`, `s2_ml`, `s2_ai`, `s2_dsa2` in `src/data/sem3Loader.js` and add `data-sprint2` chunking in `vite.config.js`
- [x] Wire `SUBJECTS`, `seedSem3CardsFrom`, `makeS2*Quiz`, `buildCourseNotes`, `TimedQuiz`, `subview` MCQ handlers, null-safe `sem3LabId`, Practice tab deck/quiz wiring, and responsive switcher labels in `src/App.jsx`
- [x] Update `sem3LabId` + `LESSON_STORY_HOOKS` in `src/components/duolingo/LearningPath.jsx` and add all 4 subject IDs to `ALLOWED_SUBJECTS` in `src/utils/mentorGuard.js`
- [x] Add `RichText` (`src/components/duolingo/CppCode.jsx`) so Sprint 2 `code` / **bold** markup renders as chips and bold in `LessonRunner.jsx` (story, steps, quick checks, prompts, options, feedback, match tiles) and `UnitGuidebook.jsx`; strip markup from titles, quiz banks and flashcards in `sem3Loader.js`

## Phase 72 — Verification, Build & Auto-Deploy
- [x] Pass `3/3` live `/api/cpp/judge` tests on `s2-dsa2-u2-code`, `s2-dsa2-u3-code`, and `s2-dsa2-u3-debug`, plus Node integrity checks across all 4 Sprint 2 modules
- [x] Pass `bun run build` (`0` errors, confirming `data-sprint2` bundle emitted)
- [x] Confirm `/Users/ns/code/final-sem3-sprint2/` and `src/data/lruCurriculum.js` are untouched; commit, push `main`, and verify Coolify webhook deploy reaches `finished`

## Phase 73 — Live Playwright Audit & Checklist Sign-off
- [x] Run Playwright E2E check on `https://learn.neels.live` (Desktop Light/Dark `1440px` + Mobile `390px`) switching across all 4 Sprint 2 courses, inspecting lessons, guidebooks, MCQ quizzes, and submitting `s2-dsa2-u3-code` live for `Accepted` (`0` console errors, `0` overflow)
- [x] Visually inspect Playwright screenshots via `read_file`, tick `[x]` on Phases 69–73 in `docs/implementation_checklist.md`, and push final docs commit
- [x] Follow-up: render single-asterisk *italic* in `RichText` (and strip it in `sem3Loader.js`), fix the 'Why Pick the Right SDLC Model?' title spacing

## Phase 74 — Sprint 2 Fact-Check, Plain-English Rewrite & Story Animations
- [x] Fact-check all 4 Sprint 2 curricula against `/Users/ns/code/final-sem3-sprint2/` (re-ran `train_model.py`, `triage_engine.py --test` and the C++ test suite from scratch copies) and fix every wrong number, ID and definition
- [x] Rewrite every lesson, guidebook, quiz, flashcard and blitz in plain English: one real-life story per lesson, short sentences, each term defined on first use (style lint: 0 issues)
- [x] Add 34 looping story animations, one per teaching lesson: `StoryAnimS2Sepm.jsx`, `StoryAnimS2Ml.jsx`, `StoryAnimS2Ai.jsx`, `StoryAnimS2Dsa2.jsx`, lazy-loaded per subject through `S2_SCENE_GROUPS` in `StoryIllustrations.jsx`
- [x] Simplify the text of the 3 DSA II code labs (code, harness and tests unchanged; judge still Accepted)

## Phase 75 — Make the Sprint 2 Project Folder Agree With Its Code
- [x] Fix the contradictions inside `/Users/ns/code/final-sem3-sprint2/` (docs now follow the code): AI approval matrix, redaction, 11 forbidden words, RULE-02/RULE-06 wording, TC-04 output and 13-field audit rows; ML brief note, call-length medians, odds wording, `app.py` text; DSA 262,144 cells, 4,096-step walk back, O(3^(m+n)); SEPM R-03/R-04 tie-break, 16 + 6 pd labels, PERT 31.25–36.75, revenue-based payback
- [x] Re-run checks on scratch copies: `triage_engine.py --test` 6/6, Streamlit `AppTest` passed, C++ `test_suite` 26/26, SEPM PERT/budget recompute
- [x] Align the course: SEPM PERT range (31.25–36.75), AI approval tiers apply within 30 days, phone redaction listed as a next step
- [x] Replace the stale `german-trainer-handoff/sprint2CasesCurriculum.js` with copies of the 4 live course files and rewrite `handoff.md` §2 as the real integration status

---

## Phase 76 — v10.2.0 Floating Companion, Studio, and Lesson Integration

**Owner** `Floating companion, Studio, and lesson UI engineer`

- [x] Mount the shared transcript and composer in the floating companion and Studio. Wire **Ask AI Mentor why** to open the same thread with the quiz context and keep the current draft, answer, and lesson scroll position.
- [x] Keep the mobile launcher and labeled restore action clear of quiz feedback, **Got it**, the lesson header, navigation, and spotlight callouts. Reposition as protected areas change and provide an in-flow entry where neither edge has room.
- [ ] Support safe-area bounded drag, edge snapping, a button to move sides, hide, and one-tap reopen. Fit the draggable sheet to the visible viewport through keyboard, browser chrome, and rotation changes. Provide expand, collapse, and return controls. Retain the anchored desktop companion and full Studio.
- [x] Verify mobile dialog focus and restoration, Escape/Back dismissal, accessible names and touch targets, and reduced motion. Keep the transcript scrollable and the composer reachable at narrow widths.

## Phase 77 — Shared Browser Composer and Rust Gateway

**Owner** `Shared browser composer and engine engineer`

- [x] Keep one subject-scoped transcript, draft, and pending turn per learner. Preserve text and the active attachment across surface changes and eligible recovery. Isolate account state and keep raw media out of persistent history, logs, and analytics.
- [x] Provide explicit browser dictation with editable insertion, stop, cancel, and lifecycle cleanup. Keep typing available on unsupported browsers or microphone failure, and keep read-aloud separate. Verify zero sends before explicit submission.
- [x] Accept one image by picker, with desktop paste/drop, preview, replacement, and removal. Re-encode to JPEG or PNG without source metadata at or below 600 KiB decoded. Preserve the draft on cancel or failure. Support image-only and combined turns and serialize media only with the current turn.
- [x] Wire Auto and gateway capability discovery. Send contextual quick asks independently of the draft and attachment. Preserve the exact failed turn for retry or edit, prevent duplicate submits and stale replies, and require the learner to tap **Send** after removing an unavailable image. Support **Stop response** and prevent retries from replaying completed actions.

**Owner** `Rust gateway engineer`

- [x] Normalize legacy string content and canonical ordered text and image parts through the existing authenticated chat endpoint. Guard all learner text. Enforce the chat-specific 1 MiB body cap, existing 128 KiB text-only budget, and 600 KiB decoded cap for one validated JPEG or PNG on the final learner turn. Reject malformed, unsupported, historical, or mixed image/tool payloads before any provider call.
- [x] Advertise chat capabilities and route representative simple text, complex text, and attached-image turns to approved fast, reasoning, and vision models. Return the actual responding model, keep any fallback compatible with the turn, and surface a recoverable image failure when vision is unavailable. Preserve legacy text and JSON callers, enforce capabilities on authorized overrides, and keep media out of logs.
- [x] Preserve allowlisted app commands and validated tool continuations on compatible routes. Verify ordinary tutoring can still reach reasoning, tool calls stay paired with valid results, and images or image-derived text cannot grant app actions. Keep guarded input and provider output handling active on every route.

## Phase 78 — Integrated Verification and Local Sign-off

**Owners** `QA` and `product_manager_agent`

- [x] Pass `bun run build`, applicable Rust build and targeted gateway tests, and any configured typecheck for touched code. Record routing and validation evidence with a mocked provider, and record separate capability evidence for the configured vision model.
- [x] Run desktop and mobile browser checks for quiz overlap and **Got it**, drag/hide/reopen, focus return, cross-surface draft continuity, dictation grant/denial, image-only and combined sends, explicit retry, and app command continuation. Cover 320px and 390px mobile layouts and the desktop breakpoint.
- [x] Reproduce **Ask AI Mentor why** with a mocked reply beginning with the reported malformed `[tooldata untrusted="true"> … [/tooldata]` wrapper and internal lesson context. Verify the response scrubber removes the wrapper and its payload, and that the floating companion and Studio show the intact answer from its first word, preserving Markdown and references. Cover the corresponding well-formed wrapper and confirm valid app tool continuations and normal replies still work.
- [ ] Verify on a physical iPhone in Safari and the installed PWA. Cover feedback visibility, keyboard and rotation, launcher/restore controls, microphone and photo picker, and returning to the same lesson state. Record device and browser evidence separately from WebKit emulation.
- [x] Review implementation diffs and evidence against Phases 76–78, close only verified items, and record remaining blockers for the v10.2.0 chat scope. Production release requires separate authorization.

## Phase 79 — Learner Consent and Explicit Question Submission

**Owner** `Shared composer and settings engineer`

- [x] Add the sharing switch to Mentor settings, off by default for each learner on each device and shared by the companion and Studio. Explain that course admins can review excerpts and lesson context for course improvement. Apply changes to future sends without resetting chat or backfilling older questions.
- [x] When sharing is enabled, offer a per-message skip before **Send**. Preserve that decision on retries of the same turn. Keep Mentor usable with sharing off or skipped.
- [x] Send explicit submission and consent fields and an opaque turn ID for the learner's final typed text or edited dictation. Reuse the turn ID on retries. Keep contextual quick asks, automatic actions, and tool continuations outside the audit path.

## Phase 80 — Sanitized SQLite Notes and Admin Questions View

**Owners** `Rust gateway engineer` and `Admin UI engineer`

- [x] After authentication, AI access, and prompt validation, capture one note per eligible accepted turn independently of inference. Deduplicate by opaque turn ID. Skip drafts, rejected prompts, unshared turns, requests without explicit fields, quick asks, tool continuations, and media-only sends. Leave chat usable if writing the note fails.
- [x] Redact personal information and secrets before truncating the final text to 500 characters. Drop empty or unsafe excerpts. Store only the sanitized excerpt, server timestamp, opaque deduplication key, and trusted catalog references for course and lesson or quiz when available. Exclude identity, raw prompts, media and derived media text, replies, and conversation history from stored notes and audit logs. Keep general telemetry free of question content.
- [x] Use a separate SQLite store. Prune expired notes on startup, periodically, and during writes. Expire notes after 90 days and keep at most the newest 5,000 rows with transactional insertion and pruning.
- [x] Expose paginated, newest-first results to authenticated admins with `Cache-Control: no-store`. Support course, lesson, and date filters. Verify the server rejects signed-out and non-admin access.
- [x] Add **Overview & UX → Questions** with plain-text excerpts, dates, lesson links where available, and mobile cards. Provide loading, error, empty, and no-results states. Keep notes within the internal UX and course improvement workflow.

## Phase 81 — Audit Verification and v10.2.0 Sign-off

**Owners** `QA` and `product_manager_agent`

- [x] Verify default-off behavior, learner isolation on a shared device, per-message skip, opt-out, typed and edited dictation sends, and zero capture for ineligible turns. Retry an accepted turn after a provider failure and confirm one stored excerpt.
- [x] Inspect stored rows and logs using fixtures with personal information, secrets, attachments, replies, and untrusted metadata. Confirm redaction and omissions, oldest-first eviction at 5,000 rows, and expiry at 90 days even without new writes.
- [x] Verify admin-only access, paging, course, lesson, and date filters, mobile readability, and navigation to the matching lesson. Demonstrate that a reviewer can use recurring excerpts to propose a specific course content improvement.
- [x] Pass the frontend build and targeted gateway checks for the audit. Review evidence for Phases 76–81 together, including the reply wrapper regression gate, and close only verified items for v10.2.0. Record any outstanding release blockers.

**Verification 2026-12-10 (Claude Code + Sonnet QA):** `bun run build`; `cargo test --release` 30/30; Playwright WebKit 390×844, 320×640, 844×390 and Chromium 1024–1920 against a mock provider: launcher clear of feedback and **Got it**, drag/hide/restore tab, shared thread and draft, mocked dictation (0 sends), image pick/paste/drop/remove with downscale, routing fast→Bolt, reasoning→Ultra, action→Bolt, image→Nano Omni, `[tooldata …]` and Markdown-mangled wrappers stripped on server and client, opt-in question notes with redaction, single row after retry, admin Questions view. Still open: physical iPhone (Safari + PWA, keyboard, rotation, real microphone) and a live check of the vision model.

## Phase 82 — v10.2.0 Case #148 Project Workspace (whole-codebase simulation)

**Owner** `Orchestrator (gateway + workspace UI)` and `Content agent (missions)`

- [x] Add `POST /api/cpp/project`: builds 1–6 `.cpp` files as separate translation units (like `g++ edit_distance.cpp test_suite.cpp`), with flat file names, 12 files / 160 KB caps, per-file `validate_source`, quoted includes allowed only for headers in the same project, up to 8 program arguments, and `file:line` diagnostics. Unit tests cover unsafe names, include-masking tricks, argument limits and diagnostics parsing (`cargo test --release` 30/30).
- [x] Add `ProjectWorkspace.jsx`: missions panel, file tree, CodeMirror editor per file with "Real code" compare, terminal with build/run targets (`test_suite`, `cli_demo` with editable args), `[PASS]/[FAIL]` colouring, clickable compile errors, per-mission saved edits, and a 4-pane mobile layout.
- [x] Add `src/data/projects/dsa2StringTransformProject.js` (2026-12-10 snapshot of the case-study code) with 7 missions, and `scripts/check-project-missions.mjs`, which proves every starter fails its goal and the real code passes it (89 checks).
- [x] Wire the workspace as lesson `s2-dsa2-project` in S2 DSA II Unit 4 and as a **Project workspace** tile on the S2 DSA II practice hub; verified in Chromium at 1440×900 and 390×844 (tour cleared at 26/26; mission 3 starter reports 12 passed / 14 failed).
- [x] Re-sync the snapshot and missions after the case-study folder's beginner-style rewrite (done in Phase 84).

## Phase 83 — v10.2.1 Sprint 2 final submission prep notes

**Owner** `Orchestrator` (notes written by the case-study folder agent from the final beginner-style code)

- [x] Add `src/data/sprint2/prep/{s2_sepm,s2_ml,s2_ai,s2_dsa2}.json` (run steps, code tour, numbers with their source file, viva Q&A, traps), copied from the final project folder with local paths shortened to `~/`.
- [x] Add `S2PrepNotes.jsx` and a **Final submission prep** tile on each S2 practice hub; verified in Chromium at 1440×900 and 390×844 for all four subjects (no horizontal overflow).
- [x] Re-sync the S2 lessons, quizzes and the Case #148 workspace with the rewritten code and numbers (done in Phase 84).

## Phase 84 — v10.3.0 Sprint 2 courses and workspace re-synced to the final projects

**Owner** `Orchestrator (workspace, missions, validator, lab animations)` and `4 Sonnet content agents (one per subject)`

- [x] Re-sync `sepmPetPalCurriculum.js`, `mlCampaignCurriculum.js`, `aiRefundCurriculum.js` and `dsa2StringTransformCurriculum.js`, plus their `StoryAnimS2*.jsx` scenes, against the final `report.docx` and `src/` of each project. Every quoted code line is a verbatim substring of the final source; numbers were re-run from scratch copies (ML odds ratios 10.58 / 0.80 / 0.37, A/B 50/50 at 174 per group; AI 30/30 tests with stand-in model functions; DSA 30/30 tests, 87/87 benchmark rows; SEPM: no app built, 18 planned tests).
- [x] Keep every unit, lesson and challenge id; verified mechanically against the previous commit, and every quiz answer points at a real option.
- [x] Rewrite the three DSA II C++ labs in `codedexExercises.js` for the new functions; through the real `/api/cpp/judge`, solutions are Accepted (9/9, 9/9, 10/10) and starters fail as the lab text says.
- [x] Update the lab animations in `StoryIllustrations.jsx`: two-row swap uses `prev`/`cur`/`twoRowDP`, replay uses the new `pos` + `result` model.
- [x] Rebuild the Case #148 workspace on the 7 final files (header line with the student's roll number removed), 8 missions (`storageVersion: 2` so old edits never load), and update `scripts/check-project-missions.mjs` (100 checks pass; the sandbox runs the suite 30/30 in 39 ms).
- [x] Keep the faculty's 20-mark rubric framing (4 parts × 5 marks) from the original evaluation rubric.

## Phase 85 — v10.4.0 DSA II in Python, Python workspace, Mentor media/voice/skills

**Owner** `Orchestrator` and `3 Sonnet agents (course, workspace, Mentor)`

- [x] The student rewrote Case #148 in Python (`main.py`: `naive`, `full_dp`, `two_row`, `replay`, `test`, `benchmark`). Rebuild the S2 DSA II course from their viva roadmap: 11 units / 28 lessons (new `s2-dsa2py-` ids), 22-question quiz, 23 cards, 10 blitz challenges, 23 new story scenes (`StoryAnimS2Dsa2*.jsx`). Stories are sourced (Damerau 1964, Levenshtein 1965, Needleman–Wunsch 1970, Bellman 1984, Norvig 2007, Wagner–Fischer 1974, Hirschberg 1975); every code line is verbatim from `main.py` and every number from a scratch run or `results.csv`. The three C++ labs and C++ lab animations are removed. Prep notes rewritten for Python.
- [x] Workspace runs Python in the browser: Pyodide 314.0.8 in a module Web Worker (`pyodideRunner.js`, `pyodideWorker.js`), loaded on first run only, Stop terminates the worker, timeouts per target, tracebacks link to the line, benchmark draws `runtime.png` with matplotlib. 8 Python missions; `scripts/check-project-missions.mjs` rewritten for Python (113 checks pass).
- [x] Mentor: up to 4 images + 4 text/PDF files per message (client resize, `pdfjs-dist` lazy), camera/paste/drag-drop, `/api/ai/chat` body cap 4 MiB and nginx `location /api/ai/` 8m; Web Speech dictation with interim text, pause restart, language choice and auto-send; 5 new tools (`mock_viva`, `trace_edit_distance`, `make_study_plan`, `open_prep_notes`, `open_project_workspace`) with chat cards and a `/` quick menu; scroll, retry, copy, stop and draft-restore fixes. `cargo test --release` 44/44.


## Phase 86 — v10.5.0 ML Fundamentals Journey Replacement

**Owner:** `product_manager_agent` & `software_developer_agent`

- [x] Build `src/data/mlFundamentalsAdapter.js` exporting `ML_COURSE` (9 modules & guidebooks from `mlReview.js`), `ML_QUIZ` (60 explained MCQs from `mlPapers.js`), `ML_MODULE_CARDS` (27 cards across 3 decks), and `ML_MIXED_BLITZ`.
- [x] Wire `src/data/sem3Loader.js` to serve `mlFundamentalsAdapter.js` for `ml` and remove obsolete `ml` data from `src/data/sem3Curriculum.js`.
- [x] Upgrade `src/components/practice/MlPrep.jsx` and `src/components/practice/mlPrep.css` to support `embedded` mode, `initialView`/`viewRequest`, `onSyncComplete`/`onModuleToggle`/`onQuizComplete`, input-safe keyboard shortcuts, and mobile/dark-mode polish.
- [x] Remove standalone `?study=ml` fork from `src/main.jsx`; wire `?study=ml` initialization, embedded `MlPrep` Journey for `subject === "ml"`, `mlf*` flashcard migration (`sml*` prune), `explain` forwarding in `makeBankQuiz`, and in-app Mock Tests navigation in `src/App.jsx`.
- [x] Verify clean `bun run build` and verify live deployment on `https://learn.neels.live` via Coolify.
- [x] Run Playwright visual and interactive verification on live `https://learn.neels.live` across `/?study=ml`, Desktop Light/Dark (`1440×900`), and Mobile (`390×844`) covering Study plan, Module VI Confusion Matrix slider, Mock test submit/score/revise, and Practice tab tiles; visually inspect all screenshots.


## Phase 87 — v10.5.1 Per-Module 4-Question ML Quizzes

**Owner:** `product_manager_agent` & `software_developer_agent`

- [x] Create `src/data/mlModuleQuizzes.js` with 9 × 4 = 36 original, non-duplicate MCQs strictly aligned to each module in `mlReview.js`, and update `src/data/mlFundamentalsAdapter.js` to use them for `ML_COURSE` unit lessons.
- [x] Add `ModuleQuiz` inside `Lesson`, `moduleQuizBest` persistence in `algolingo.ml.prep.v1`, Study Plan `Quiz X/4` badges, and `mlPrep.css` semantic styles in Light & Dark modes.
- [x] Validate question counts/uniqueness (`36` questions, `0` overlap with `mlPapers.js`) and pass `bun run build` (`0` errors) + Coolify deployment on `https://learn.neels.live`.
- [x] Verify live site in Playwright (`1440×900` Light/Dark and `390×844` Mobile) completing Module I quiz end-to-end, confirming `Quiz X/4` on Study Plan, inspecting Module VI + Matrix + Quiz, and checking all screenshots via `read_file`.
