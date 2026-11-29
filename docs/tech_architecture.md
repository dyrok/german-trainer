# Technical Architecture & State Specification (`docs/tech_architecture.md`)

**Lead:** `tech_lead_agent`

---

## 1. Modular File Architecture (`src/`)

To replace the 4,801-line monolith cleanly without breaking Vite bundling or Firebase sync:

```
src/
├── main.jsx                                  # Mounts React 18, KaTeX CSS, styles.css, SW registration
├── styles.css                                # Duolingo theme tokens, 3D button physics, keyframes, dark slate overrides
├── firebase.js                               # Unchanged Firebase anonymous auth + Firestore players/{emailKey} sync
├── data.js                                   # Preserved German, React, DSA 1, Aptitude data + appended DSA2_QUIZ, DSA2_MODULE_CARDS, expanded GLOSSARY
├── data/
│   ├── dsaCurriculum.js                      # DSA_SECTIONS (dsa1 Units 1-5, dsa2 Units 6-10 matching Modules I-V) + SUBJECT_PATHS
│   ├── problemsHR1.js                        # HackerRank #1–#25 (full hints, animated traces, C++/Python)
│   ├── problemsHR2.js                        # HackerRank #26–#50
│   ├── problemsLC1.js                        # LeetCode #1–#25
│   ├── problemsLC2.js                        # LeetCode #26–#50
│   └── codingProblems.js                     # Unified export: CODING_PROBLEMS (100), PROBLEM_CATEGORIES, PROBLEM_STATS
├── components/
│   ├── visualizers/
│   │   ├── VizShell.jsx                      # useFramePlayer hook + shared VizShell frame/pseudocode/scrubber layout
│   │   ├── Dsa1Visualizers.jsx               # Sorting, Search (Linear vs Binary), StackQueue, LinkedList, Complexity
│   │   ├── ArrayOptVisualizers.jsx           # Module I: TwoPointer, SlidingWindow, PrefixSuffix/Diff, Kadane (+Circular)
│   │   ├── AdvLinkedListViz.jsx              # Module II: Reverse, K-Group, Merge Sorted, Floyd Cycle+Removal, Fast&Slow
│   │   ├── TreeHeapVisualizers.jsx           # Module III: TreeTraversals+CallStack/BST 3-case Delete, AVL+RedBlack, Min/Max Heap+Heapify+HeapSort
│   │   ├── HashGraphVisualizers.jsx          # Modules IV & V: Hashing (Linear/Quad/Chaining), Graph Matrix/List, BFS/DFS/CC + Dijkstra/Bellman-Ford + Kruskal/Prim
│   │   └── VisualizerRegistry.jsx            # Registry map + VisualLabsGallery (All 16 / DSA 1 / DSA 2)
│   ├── duolingo/
│   │   ├── Mascot.jsx                        # AlgoMascot SVG (5 moods), DuoBtn, DuoProgressBar, HUD pills
│   │   ├── UnitGuidebook.jsx                 # Guidebook modal (mental models, comparison matrix, lab problems, syllabus refs)
│   │   ├── LearningPath.jsx                  # DSA 1 / DSA 2 section switcher, colored unit banners, S-curve nodes, chests, popovers, subject paths
│   │   └── LessonRunner.jsx                  # 3-stage runner: Watch & Explore -> Interactive Checkpoints -> Celebration
│   └── practice/
│       ├── AnimatedPseudocode.jsx            # Interactive Hint 2 dry-run trace player (code lines + data strip + var watch)
│       └── CodingPracticeArena.jsx           # 100-problem filterable arena + progressive Hint 1/2/3 workspace
└── App.jsx                                   # Duolingo 3-col desktop / mobile shell, v3 state migration, SRS Review, Tutor, Profile, Manage
```

---

## 2. State Schema (`v3`) & Backward-Compatible Migration

Storage key remains **`srs_german_a1_v1`** in `localStorage` (and synced via `firebase.js` to `players/{emailKey}`):

```js
{
  v: 3,
  subject: "dsa" | "german" | "react" | "aptitude", // preserves existing user's active subject
  dsaSection: "dsa1" | "dsa2",                       // remembers DSA 1 vs DSA 2 tab
  cards: [...],                                      // merges missing seedReactCards + seedDsaCards (incl. DSA2) without overwriting reps/ease/due
  settings: { newPerDay: 20, dark: false },
  daily: { day: "YYYY-MM-DD", newDone: 0 },
  streak: { count: 0, lastDay: null },
  session: null,
  game: { xp, coins, achievements, daily, history, longestStreak, stats, cosmetics, flags, sound },
  profile: { name, email },
  aptSolved: {},
  savedQuizzes: [],
  // ── New v3 fields ──
  completedLessons: {},      // lessonId -> { stars, bestAccuracy, completedAt }
  openedChests: {},          // chestId -> ISO date
  codingSolved: {},          // problemId ("hr-1".."lc-50") -> ISO date
  codingBookmarked: {},      // problemId -> true
  hearts: { count: 5, max: 5, unlimited: false, lastLostAt: null }
}
```

### Key Invariants
1. **No Existing Progress Lost:** `migrate(d)` checks `c.id` before appending `DSA2_QUIZ` (`d2q*`) and `DSA2_MODULE_CARDS` (`d2m*`), keeping every German/React/DSA 1 card's SM-2 schedule untouched.
2. **Hearts Auto-Regeneration:** On mount and periodic check, compute `Math.floor((Date.now() - lastLostAt) / (15 * 60000))` to restore up to `max` hearts seamlessly.
3. **Timer & Listener Hygiene:** `useFramePlayer` clears `setTimeout` on unmount/pause/step change. Lesson & Exam keyboard shortcuts explicitly check `!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)`.

---

## 3. Deterministic Frame Engine (`useFramePlayer`)

Rather than brittle imperative `setTimeout` cascades that cannot rewind, every visualizer pre-computes an immutable `frames[]` array via pure generators from its current input/mode/preset:
- Frame shape: `{ ...domainState, activeLine: number, narration: string, vars?: Record<string, string|number> }`.
- Controls: `stepIdx` (`0..frames.length - 1`), Play/Pause, Step Back, Step Forward, Reset, Speed (`0.5x = 1200ms`, `1x = 650ms`, `2x = 320ms`), Scrubber range slider.

---

## 4. Dark Mode Architecture
- `index.html` configures Tailwind CDN `tailwind.config = { darkMode: 'class', ... }` so `dark:*` classes work on all new components.
- `src/styles.css` maps `.dark .bg-stone-*`, `.dark .bg-white`, `.dark .border-stone-*`, `.dark .text-stone-*` to Duolingo dark slate (`#131F24`, `#1B2B33`, `#2B3F4A`, `#F1F5F9`), guaranteeing consistent visual polish across both legacy and new modules.
- All custom SVGs use semantic theme-aware classes or explicit dark contrast tokens (`currentColor`, high-contrast node fills).

---

## 5. Verification Gates
1. **Data Integrity Gate (Node):** Asserts `CODING_PROBLEMS.length === 100` (`50 HR + 50 LC`), zero missing fields, zero invalid `trace.steps[k].line` indices, and all `dsaCurriculum` `vizId` references exist in `VisualizerRegistry`.
2. **Build Gate:** `bun run build` succeeds with exit code `0`.
3. **Playwright E2E Visual Gate:** Live desktop (`1440x900`) & mobile (`375x812`) verification across Onboarding, DSA 1 & 2 Paths, Guidebooks, Animation-First Lesson Runner, Visual Labs, Code 100 (Hints 1/2/3), Dark Mode, German/React/Aptitude, and zero console errors.


---

## v3.0 Expansion — C++17 Native, Duolingo UX & Installable PWA (`tech_lead_agent`)

### 1. Client-Side C++17 Tokenizer (`CppCode.jsx`)
- Pure O(n) single-pass lexer (no runtime eval or heavy highlight.js bundle) classifying preprocessor directives, comments, string/char literals, numeric constants, C++17 keywords, STL containers/algorithms, and identifiers.
- Deterministic `detectCppStlTags(cppSource)` inspects `p.hint3.cpp` to tag Code 100 problems with accurate STL containers (`vector`, `unordered_map`, `priority_queue`, `stack`, `queue`, `deque`, `ListNode*`, `TreeNode*`, `std::sort`).

### 2. LessonRunner v3 State Machine (`fillblank`, `matchpairs`, `spotbug`)
- Extends the queue-based state machine (`_cid`, `_retryCount`, `_retried`) cleanly across 6 challenge schemas:
  - `fillblank`: `codeBefore`, `codeAfter`, `options`, `answer` — clicking option populates the inline blank slot before checking.
  - `matchpairs`: `pairs: [[left, right], ...]` — maintains independent shuffled left/right columns, `matchedLeft` set, `pickedLeft`/`pickedRight` selection, wrong-flash shake timer (`duo-shake`), and forgiveness threshold (deducts max 1 heart when pair mismatches occur, auto-completing into green drawer once all pairs lock).
  - `spotbug`: `lines: string[]`, `bugLine: number` (0-indexed), `explain` — clickable numbered lines compared strictly against `bugLine`.
- Tracks `inReviewPass` trigger once all `totalNeeded` fresh items have been attempted at least once while `queue.length > 0`.

### 3. PWA Installability & Service Worker Contract (`public/sw.js`, `manifest.webmanifest`)
- **Offline Shell Precache (`algolingo-v3`)**: Precaches `/`, `/index.html`, `/manifest.webmanifest`, `/favicon.svg`, `/icon-192.png`, `/icon-512.png`; prunes older cache versions on `activate`.
- **Network Boundary**: Skips non-GET requests and cross-origin endpoints (`firestore.googleapis.com`, `firebase`, `api.groq.com`); serves network-first with navigation fallback to `/index.html`.
- **Standalone Detection & Shortcuts**: Reads `?tab=learn|practice|labs` URL params on mount; hides install callouts automatically when `display-mode: standalone` or `navigator.standalone === true`.


---

## v4.0 Expansion — Gated Rewards, 8 Mechanics, Unit 0 & Notifications (`tech_lead_agent`)

### 1. Strict Chest Gating
- Both UI (`LearningPath.jsx`) and state commit handler (`App.jsx` `onClaimChest`) enforce `regularLessons.every(l => completedLessons[l.id])`.

### 2. Synchronous `MatchPairs` & 8 Lesson Mechanics
- Compute shuffled `pairCols` synchronously via `useMemo` keyed on `${cur?._cid}-${cur?._retryCount || 0}` to eliminate any frame-0 blank render.
- Extended schema adds `truefalse` (`answer: true | false`) and `glance` (`lines`, `options`, `answer`) alongside `predict`, `mcq`, `fillblank`, `matchpairs`, `spotbug`, `codeblocks`.

### 3. Notification Scheduler (`ReminderSystem.jsx`)
- Persists `{ enabled, time, lastNotifiedDay, dismissedNudgeDay }` in `localStorage`.
- Uses Service Worker `registration.showNotification` or `Notification` when granted, falling back gracefully to animated in-app Streak Nudge Banner + instant test preview toast.


## v4.1 Zero-Prior-Knowledge & ASD-STE100 Standard (`tech_lead_agent`)
- Added `src/data/fromScratchLessons.js` (`FROM_SCRATCH_LESSONS`, `getFromScratchLesson(lessonId)`) covering all 27 regular lessons with structured declarative diagrams (`boxes`, `arrows`, `compare`, `stack`), `steps`, zero-penalty `quickCheck`, and line-by-line `[cppLine, steExplain]` pairs.
- Upgraded `LessonRunner.jsx` to a 3-stage state machine (`teach` -> `watch` -> `quiz` -> `done`) with unified progress bar accounting across all three stages and zero-loss jump-back between Concept, Visual Lab, and Quiz.
- Updated `dsaCurriculum.js` to export `CPP_BASICS_SECTION` (`u0`), updated `getAllDsaUnits()` / `findDsaLesson()`, and `buildMixedCppBlitzLesson()`. Bumped Service Worker cache to `algolingo-v4`.


## v4.2 Duolingo Audio, Spring Transitions & `liquidGL` Liquid Glass Navbar (`tech_lead_agent`)
- Created `src/utils/duoAudio.js` (`playDuoSfx`, `setSoundEnabled`, `isSoundEnabled`) synthesizing layered marimba/bell Duolingo sounds (`tap`, `step`, `whoosh`, `correct` B5->E6, `wrong` empathetic marimba drop, `combo` pentatonic ramp, `match`, `hint`, `locked`, `heartLost`, `chest`, `lessonComplete` C5-E5-G5-C6 fanfare).
- Vendored `html2canvas.min.js` (1.4.1) and `liquidGL.js` (v2.0.0) into `public/vendor/` (precached by `sw.js` `algolingo-v5`), and built React SPA lifecycle bridge `src/components/duolingo/LiquidGlassNav.jsx` (`useLiquidGlassNav`) with detached-lens pruning, `data-liquid-ignore` on dropdowns/modals, and reduced-motion degradation.


---

## v5.0.0 Architecture Addendum — `framer-motion` Spring Physics & GPU Liquid Glass
- **Removed Heavy Vendor Runtime**: Removed `/vendor/liquidGL.js` and `/vendor/html2canvas.min.js` script tags from `index.html` and precache list from `public/sw.js` (bumped to `algolingo-v6`).
- **Motion Kernel (`src/utils/appleMotion.js`)**: Standardized spring presets (`APPLE_SPRING`, `APPLE_SPRING_SNAPPY`, `APPLE_SPRING_GENTLE`, `APPLE_SPRING_BOUNCY`, `APPLE_DRAG_SPRING`, `VIEW_VARIANTS`) wrapped globally in `<MotionConfig reducedMotion="user">`.
- **Optical Specular Bridge (`src/components/duolingo/LiquidGlassNav.jsx`)**: Replaced DOM snapshot engine with `useGlassSpecular(ref)` (`--gx`/`--gy` pointer tracking with reduced-motion guard) + `<AmbientAppleBackdrop />` soft top atmospheric wash.
- **Universal Drag & Sheet Primitives (`src/components/duolingo/ApplePrimitives.jsx`)**:
  - `AppleDraggableCard` with `dragSnapToOrigin` and `draggedRef` click-vs-drag discrimination so taps never fire accidentally after drags and buttons inside draggable containers remain clickable.
  - `AppleSheetModal` using `useDragControls()` bound to the sheet top grab handle/header so scrollable modal content (`UnitGuidebook`, `ReminderModal`) never fights vertical swipe-to-dismiss.
  - `AppleSegmentedControl` (`layoutId`), `AppleToast` (fixed Dynamic Island swipe-up pill), and `AppleFloatingCompanion` (corner-snapping velocity-projected PiP widget).


---

## v5.5.0 Addendum — Sem 3 Curriculum Schema, Multi-Language Highlighter & State Migration

- **Data Architecture (`src/data/sem3Curriculum.js`)**:
  - Exports `SEM3_CURRICULUM` keyed by `'ai'`, `'sepm'`, and `'ml'`, strictly conforming to the `LearningPath` / `LessonRunner` / `UnitGuidebook` contract (`id`, `title`, `subtitle`, `accent`, `langTag`, `units[0..4]`, where each unit holds `guidebook`, `practicals`, `lessons[0..3]` — 3 regular lessons with `fromScratch`, `vizId`, `vizPreset`, and 3–4 multi-mechanic challenges + 1 gated boss lesson).
  - Exports course-scoped flashcard decks (`AI_MODULE_CARDS`, `SEPM_MODULE_CARDS`, `ML_MODULE_CARDS`), syllabus quizzes (`AI_QUIZ`, `SEPM_QUIZ`, `ML_QUIZ`), and `buildSem3MixedBlitz(subjectId)`.
- **SM-2 Flashcard Migration Safety (`v4 -> v5` in `src/App.jsx`)**:
  - `migrate()` preserves all existing DSA/German/React/Aptitude SRS cards and merges missing Sem 3 card IDs idempotently via `seedSem3Cards()`, ensuring existing `localStorage` users receive all `~96` new AI/SEPM/ML cards on first load without resetting streaks, XP, gems, or review history.
- **Tokenizer Contrast & Polyglot Support (`src/components/duolingo/CppCode.jsx`)**:
  - Fixes missing ink inheritance on uncolored token spans by forcing `text-slate-300` on gaps and `text-slate-200` on container shells. Adds Python (`def`, `import`, `from`, `as`, `None`, `True`, `False`, `lambda`, `with`, `yield`) and ML/data libraries (`numpy`, `np`, `pandas`, `pd`, `sklearn`, `LinearRegression`, `LogisticRegression`, `KMeans`, `PCA`, `RandomForestClassifier`, `MLPClassifier`, `StandardScaler`, `SimpleImputer`, `OneHotEncoder`, `train_test_split`, `cross_val_score`, `joblib`, `pickle`) to tokenizer sets.
- **UI Registry & Navigation Integration**:
  - `LessonRunner.jsx` resolves `lesson.fromScratch || getFromScratchLesson(lesson.id)` so Sem 3 lessons carry embedded STE-100 walkthroughs without mutating DSA's lookup table.
  - `UnitGuidebook.jsx` adds optional `blueprintCode`, `blueprintLabel`, and `certificates[]` rendering while preserving `UNIT_CPP_IDIOMS` for DSA.
  - `LearningPath.jsx` renders interactive circular-puck Duolingo paths for any subject registered in `SEM3_CURRICULUM`.
