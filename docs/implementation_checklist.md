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
