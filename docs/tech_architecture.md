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


---

## v6.0.0 Addendum — Rust C++17 Judge, Declarative Harness & Simulation Protocol (`tech_lead_agent`)

- **Rust Backend (`server/cpp-lab-rs/`)**:
  - `axum 0.8` + `tokio` HTTP service exposing `GET /health`, `GET /api/cpp/health`, `POST /api/cpp/run`, and `POST /api/cpp/judge` with `DefaultBodyLimit` (`128 KB`), CORS allow-listing (`ALLOWED_ORIGINS`), and bounded compile/exec concurrency (`Semaphore`, default `4`).
  - **Portable `<bits/stdc++.h>` & `lab_trace.hpp`**: Generated per `TempDir` under `-I<tmp>/include` so `#include <bits/stdc++.h>` works identically on macOS Apple Clang and Linux GCC.
  - **Declarative Typed C++17 Harness (`src/harness.rs`)**: Supports `function`, `stdin_stdout`, and `class_ops` modes across `int`, `long`, `double`, `bool`, `char`, `string`, `vec_*`, `list_node` (including cycle positions), `singly_ll`, `tree_node`, and `hr_tree_node` (`Node*`), emitting `#line 1 "solution.cpp"` so diagnostics and `SIM_*` line numbers align 1:1 with the editor.
  - **Nonce-Framed Trace Protocol**: Per-run UUID nonce (`@@LAB_TRACE_<NONCE>@@` and `@@LAB_RES_<NONCE>@@` on `stderr`) prevents user `cout`/`cerr` spoofing of verdicts or simulation steps and strips internal trace lines from displayed `stderr`. C++ macros cap emitted trace events at `400` per run.
  - **Sandboxing (`src/sandbox.rs`)**: Static pattern scanner blocks filesystem/network/process headers & syscalls (`<fstream>`, `<filesystem>`, `system(`, `popen(`, `fork(`, `exec*`, inline `asm`), `pre_exec` configures `setpgid(0, 0)` + POSIX `RLIMIT_CPU`/`RLIMIT_FSIZE`/`RLIMIT_CORE` (plus Linux `RLIMIT_AS`/`RLIMIT_NPROC`/`RLIMIT_NOFILE`), and wall-clock timeouts (`8s` compile, `2s` exec) send `SIGKILL` to `-pid`.
- **Frontend Workbench & Data Architecture**:
  - `src/utils/cppLabApi.js` resolves backend URL from `localStorage("algolingo_cpp_lab_url")` -> `VITE_CPP_LAB_API_URL` -> `/api/cpp` (proxied in Vite dev to `127.0.0.1:8787`), and persists code drafts in `localStorage("algolingo_cpp_drafts_v1")`.
  - `src/data/cppBossLabs.js` defines `MODULE_BOSS_LABS` (`u0-boss`..`u10-boss`), `MULTI_MODULE_CAPSTONES` (`cap-dsa1-12`, `cap-dsa1-34`, `cap-dsa2-67`, `cap-dsa2-89`), and `CPP_SIMULATION_PRESETS`.
  - `src/data/code100Harnesses.js` (`harnessesLC.js` + `harnessesHR.js`) maps all `100` Code 100 problems to exact C++17 signatures, starter templates, and visible/hidden test cases.
  - Service Worker (`public/sw.js`) bypasses `/api/` routes so judge calls never hit cache.


---

## v6.1.0 Addendum — 26 Visual Labs, Unit 11 Systems DS & Expanded C++ Simulations (`tech_lead_agent`)

- **Visualizer Expansion (`22 -> 26` Labs)**:
  - `src/components/visualizers/Dsa1Visualizers.jsx`: Added `ArrayInternalsViz` (`memory` contiguous RAM + `vector` 2x growth) and added `deque` (`initialMode` prop) to `StackQueueViz`.
  - `src/components/visualizers/HashGraphVisualizers.jsx`: Added `hashset` (`unordered_set` uniqueness & `.count()` tab + `initialMode` prop) to `HashingViz`.
  - `src/components/visualizers/SystemsDsVisualizers.jsx`: New lazy-loaded module exporting `TrieViz`, `UnionFindViz` (with live Path Compression), and `BloomFilterViz` (3-hash `bitset<16>` false-positive lab).
  - `src/components/visualizers/VisualizerRegistry.jsx`: Dynamic section badge counts derived from `VISUALIZER_LIST` + `LAB_EXPLANATIONS` for all 26 visualizers.
- **Curriculum & Coding Boss Expansion**:
  - `src/data/dsaCurriculum.js`: Cleaned section/unit naming (`00`–`11`), added lessons `u2-l0` (Arrays/Vectors), `u4-l3` (Deque), `u5-l2` (BST), `u9-l1b` (Hash Set), and added **Unit 11** (`u11-l1` Trie, `u11-l2` Disjoint Set Union-Find, `u11-l3` Bloom Filter, `u11-l4` LRU Cache, `u11-boss`).
  - `src/data/cppBossLabs.js`: Added `u11-boss` (`class Trie` + `class LRUCache` `class_ops`), `cap-dsa2-1011` (`countComponents` DSU), and 5 new live simulation presets (`sim-deque`, `sim-trie`, `sim-union-find`, `sim-bloom-filter`, `sim-lru-cache`).
  - `src/App.jsx`: Updated `dsa2_explorer` achievement pattern to `/^u(6|7|8|9|10|11)-/`.


---

## v7.0.0 Addendum — Hardened C++17 Sandbox, NVIDIA NIM Proxy & Admin Auth Architecture (`tech_lead_agent`)

- **Hardened C++17 Execution Sandbox (`server/cpp-lab-rs/src/sandbox.rs`)**:
  - **Normalization & Comment Stripping (`validate_source`)**: Strips `//` and `/* ... */` comments and joins backslash continuations before scanning; caps user source at `32 KB` and stdin at `32 KB` (`harness.rs` caps test suites at `25` cases).
  - **Strict Preprocessor & STL Header Allowlist**: Rejects all quoted `#include "..."`, `#include_next`, `#embed`, `__has_include`, `#import`, `#line`, and non-`once` `#pragma`; permits only an explicit allowlist of standard C++17 `<stl>` headers. Note: `validate_source` scans user code strictly *before* the trusted `#include "lab_trace.hpp"` driver wrapper is prepended.
  - **Blocked Escapes**: Blocks process/exec/socket/file/env/inline-asm/macro-paste tokens (`system`, `popen`, `fork`, `exec*`, `socket`, `open`, `fopen`, `getenv`, `environ`, `ofstream`, `ifstream`, `asm`, `__attribute__`, etc.).
  - **Process & Kernel Isolation**:
    - Both `g++`/`clang++` compilation and compiled binaries run with **`cmd.env_clear()`** so server secrets (`NVIDIA_NIM_API_KEY`, `ADMIN_PASSCODE`) never exist in child memory or `/proc/self/environ`.
    - Compiler enforces `-ftemplate-depth=64` and constexpr step limits plus `RLIMIT_CPU=10s`/`RLIMIT_FSIZE=16MB`/`RLIMIT_CORE=0`.
    - Compiled binaries execute in an empty per-job `run/` working directory with `RLIMIT_CPU=2s`, `RLIMIT_FSIZE=0`, `RLIMIT_CORE=0`, `RLIMIT_NOFILE=32` (macOS Seatbelt `/usr/bin/sandbox-exec` denying `network*`, `file-write*`, `process-fork`, `process-exec` outside the binary, and blocking read access to repo/`.env`; Linux `PR_SET_NO_NEW_PRIVS`, `RLIMIT_AS=256MB`, `RLIMIT_NPROC=1`).
- **NVIDIA NIM Proxy & Admin Email Allowlist (`server/cpp-lab-rs/src/ai_access.rs` & `main.rs`)**:
  - `dotenvy` loads `server/cpp-lab-rs/.env` (untracked in `.gitignore`); secrets never enter `.env.example`, frontend bundles, or `git`.
  - **Atomic JSON Store**: `data/authorized_users.json` (auto-seeding `ADMIN_EMAILS`) persists email allowlist, plan tags, active status, request counters, and timestamps via write-temp + rename.
  - **Endpoints & Auth**: `POST /api/admin/login` issues UUID bearer sessions (`24h` TTL) after constant-time passcode verification; `GET/POST/PATCH/DELETE /api/admin/users` + `POST /api/admin/nim-test` require bearer auth; `GET /api/ai/access` checks eligibility; `POST /api/ai/chat` enforces active email authorization (`403 EMAIL_NOT_AUTHORIZED`), enforces model allowlist (default `nvidia/nemotron-3.5-bolt-e4b`, reasoning models floored at `max_tokens >= 1536`), and proxies to `https://integrate.api.nvidia.com/v1/chat/completions`.
  - **Rate Limiting & CORS**: In-memory sliding-window per-IP rate limiter (`25/min` C++, `30/min` AI, `60/min` Admin); CORS allows `GET`, `POST`, `PATCH`, `DELETE`, `OPTIONS`; `vite.config.js` proxies `/api` -> `http://127.0.0.1:8787`.
- **Guided Frontend Modules**:
  - `src/data/mentorRoadmap.js` (`UNIT_MENTOR_META`, `LEETCODE_PATTERN_COMPASS`), `src/utils/aiMentorApi.js`, `src/components/admin/AdminDashboard.jsx`, plus guided mentor enhancements across `LearningPath.jsx`, `LessonRunner.jsx`, `BossCodingLabRunner.jsx`, `CodingPracticeArena.jsx`, `CppLabWorkbench.jsx`, `VizShell.jsx`, `VisualizerRegistry.jsx`, and `App.jsx`.


---

## v7.1.0 Addendum — Argon2id Password Hashing, HttpOnly Sessions & CORS Hardening (`tech_architecture`)

- **Authentication Subsystem (`server/cpp-lab-rs/src/auth.rs`)**:
  - **Password Cryptography**: `argon2` (`Argon2id`, per-user CSPRNG `SaltString` via `OsRng`) hashes all credentials into PHC strings stored atomically in `data/auth_accounts.json` (`0600` perms on Unix). Unknown-email logins execute a dummy Argon2 verify against a precomputed constant hash to mitigate email-enumeration timing side channels.
  - **Session Storage & Cookies**: CSPRNG 256-bit tokens (two UUID v4s -> 64 hex chars) are hashed with **SHA-256** (`sha2` + `hex`) before persistence in `data/auth_sessions.json` (`30d` TTL). Returned via `Set-Cookie: algolingo_session=<token>; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000` (with optional `; Secure` via `COOKIE_SECURE=true`) plus Bearer fallback.
  - **Admin Seeding & Brute-Force Protection**: Each email in `ADMIN_EMAILS` auto-seeds with `role: "admin"` using `ADMIN_PASSWORD` (falling back to `ADMIN_PASSCODE`) on boot if missing. Failed logins are throttled at `10` attempts per `15 min` per `ip:email` (`429 AUTH_RATE_LIMITED`).
  - **Endpoints**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/profile`, `POST /api/auth/change-password` (rotates sessions cleanly), `GET/PUT /api/auth/progress` (per-`user_id` atomic snapshots under `512 KB` body limit), plus admin account routes `GET /api/admin/accounts`, `PATCH /api/admin/accounts/{id}`, and `POST /api/admin/accounts/{id}/reset-password`.
- **Zero-Trust Enforcement Across AI & Admin (`ai_access.rs` & `main.rs`)**:
  - `GET /api/ai/access` & `POST /api/ai/chat` ignore client `email` parameters completely and derive verified email from `resolve_session()` (`401 AUTH_REQUIRED` if unauthenticated, `403 EMAIL_NOT_AUTHORIZED` if not allowlisted).
  - `require_admin()` validates verified `role == "admin"` sessions (or legacy admin passcode sessions) cleanly; disabling a user immediately purges their active sessions.
  - **CORS & Body Limits (`main.rs`)**: Uses `AllowOrigin::mirror_request()` when `ALLOWED_ORIGINS=*` (never panicking `allow_credentials(true)` + `Any`), explicit headers (`Content-Type`, `Authorization`, `Accept`, `X-Admin-Token`), `/api/auth` `30/min` rate-limit bucket, and `.merge()` split body limits (`512 KB` on `/api/auth/progress`, `128 KB` elsewhere).


---

## v8.0.0 Addendum — 16-Tool Schema Catalog & Defense-in-Depth Firewall (`tech_lead_agent`)

- **16-Tool Mentor Engine (`src/utils/mentorTools.js` & `mentorGuard.js`)**:
  - *Website Navigation (8)*: `navigate_tab` (`learn|practice|review|tutor|profile|manage` — `admin` forbidden), `switch_subject` (all 9 subjects), `open_visualizer` (26 labs, fuzzy ID/label resolution), `open_lesson` (curriculum unit/lesson lookup), `open_unit_guidebook` (`u0`–`u11`), `open_code100_problem` (by ID/title/pattern), `open_cpp_sandbox` (by `CPP_SIMULATION_PRESETS` ID/title), `set_ui_preferences` (dark/light, sound, unlimited hearts).
  - *References & Study Control (8)*: `lookup_reference` (`glossary`, `mentor_meta`, `pattern_compass`, `aptitude_formulas`), `recommend_next_step` (computes personalized next step + actions from progress/streak/due cards), `list_catalog` (discovers labs, presets, units, courses, formulas, patterns), `get_stats`, `list_cards`, `add_flashcards` (capped `<= 10`), `start_study` (`due|cram`), `create_quiz` (capped `<= 12`).
- **Rust Prompt Injection Firewall (`server/cpp-lab-rs/src/prompt_guard.rs` -> `ai_access.rs`)**:
  - **Unicode & Base64 Normalization**: Strips zero-width/BiDi characters, inspects embedded Base64 segments (`>= 24` chars), scans normalized lowercased text across 4 categories (`SYSTEM_OVERRIDE`, `PROMPT_EXFILTRATION`, `DELIMITER_SMUGGLING`, `PRIVILEGE_ESCALATION`) with explicit educational-question exemption for legitimate AI-safety study queries.
  - **Authoritative Server Preamble & Context Isolation**: Drops any client-forged `role: "system"` turns, builds `MENTOR_SECURITY_PREAMBLE` + sanitized whitelisted `appContext`, wraps `role: "user"` / `role: "tool"` payloads in XML isolation tags (`<student_message>`, `<tool_data untrusted="true">`) with nested breakout tags neutralized, and enforces caps (`<= 40` msgs, `<= 8000` chars/msg, `<= 32000` chars total).
  - **Strict Tool & Output Guard**: `filter_allowed_tools` intersects submitted `tools` against `ALLOWED_MENTOR_TOOLS`; `sanitize_assistant_message` redacts secret patterns (`NVIDIA_NIM_API_KEY`, `ADMIN_PASSCODE`, `nvapi-*`, server paths), caps `tool_calls <= 3` per turn, and validates JSON object arguments.
- **Client Validator (`mentorGuard.js`)**: Enforces strict enum/length bounds, per-turn budgets (`maxToolCalls: 3`, `maxNavigations: 1`), and sanitizes card/tool strings returned to the model against indirect injection.


---

## v8.1.0 Addendum — 19-Tool Interactive UI Control, Animation Bus & Zero-Leak Output Pipeline (`tech_lead_agent`)

- **Rust Output & Context Hardening (`server/cpp-lab-rs/src/prompt_guard.rs`)**:
  - Expands `ALLOWED_MENTOR_TOOLS` from `16 -> 19` with `point_to_element`, `control_animation`, and `click_ui_control` (`MAX_TOOL_CALLS_PER_TURN = 4`).
  - Strengthens `MENTOR_SECURITY_PREAMBLE` with **Natural Mentor Voice** invariants forbidding raw reasoning tags, internal tool/parameter names, JSON fragments, and backend/firewall terminology.
  - Extends `build_safe_context_block` to whitelist sanitized `visibleTargets` (max 20 target IDs currently visible in viewport) and `activeAnimation` (`kind`, `playing`, `step`, `total`) so the mentor acts accurately on what is rendered right now.
  - Extends `strip_reasoning_tokens` to strip `<think>...</think>`, `<|channel>thought...`, `<tool_call>...</tool_call>`, `<|call>...<|end|>`, and stray control tags (`<|message>`, `<|end|>`, `<|start|>`, `<|channel>`).
- **Unified Animation Registry (`src/utils/animationBus.js`)**:
  - Priority-based controller registry (`viz: 30 > cpp: 25 > story: 10`) that resolves visible active animations across `VizShell` (`useFramePlayer`), `CppSimulationPlayer`, and `StoryPlaybackProvider` (`storyAnimBase.jsx`) cleanly without prop-drilling 26 visualizers.
  - Provides `controlAnimation({ action, step, speed, kind })`, `getActiveAnimationState()`, and `getVisibleMentorTargets()`.
- **Story Animation Play/Pause Context (`storyAnimBase.jsx` + `StoryIllustrations.jsx`)**:
  - Adds backward-compatible `StoryPlaybackProvider` around `StoryIllustration` so all `47+` `useStoryPhase(...)` animations gain Play/Pause + Prev/Next + clickable dot scrubbing and respond to `animationBus` while automatically pausing off-screen via `IntersectionObserver`.
- **Safe `data-mentor-target` Anchors & Deferred Post-Nav Execution**:
  - `mentorGuard.js` defines `ALLOWED_UI_TARGETS` (`19` safe DOM targets) and `ALLOWED_CLICK_TARGETS` (`11` strictly non-destructive study buttons).
  - `useMentorEngine.js` defers `postNavActions` (spotlight/animation/click) by `300ms` when a view navigation occurs in the same turn so newly mounted panels register in `animationBus` and appear in the DOM before `MentorPointerOverlay.jsx` locks coordinates via `ResizeObserver` + viewport clamping.


---

## v8.2.0 Addendum — Rust UX Analytics Engine & Gaussian KDE Heatmap Pipeline (`tech_lead_agent`)

- **Rust Telemetry Subsystem (`server/cpp-lab-rs/src/analytics.rs`)**:
  - **Persistence**: Atomic temp-file + rename persistence at `DATA_DIR/ux_analytics.json` (`<= 2000` rolling session summaries, `<= 64` screen aggregates, `<= 168` hourly buckets, `<= 160` rage points/screen, `<= 80` recent friction alerts).
  - **48 x 32 Quantized Heat Grids**: Incoming coordinates `(x, y)` in `0..=1000` (tenths of a percent) map cleanly onto `(desktopClickGrid, mobileClickGrid, desktopMoveGrid, mobileMoveGrid)` (`"col,row" -> count`), preventing unbounded raw coordinate growth.
  - **Endpoints (`main.rs`)**:
    - `POST /api/analytics/ingest`: Public unauthenticated endpoint (`64 KB` body limit, `120 req/min` IP rate bucket `"analytics"`), accepts `<= 120` events per batch, ignores `screen == "admin"`, returns `202 Accepted`.
    - `GET /api/admin/analytics` & `DELETE /api/admin/analytics`: Strictly gated by `require_admin()`. Supports `?screen=<id|all>&device=<all|desktop|mobile>`, returning `summary`, `screens`, `heatmap`, `topTargets`, `devices`, `hourly`, `recentFriction`, and `availableScreens`.
- **Passive Client Collector (`src/utils/uxTracker.js`)**:
  - Passive `pointermove` (`140ms` throttle + `14px` deadband), `click` (resolving semantic label while redacting input/textarea contents), client-side **Rage Click** (`>= 3` clicks within `750ms` & `36px` radius) and **Dead Click** detection, `scroll` (`25/50/75/100%` milestones), active `dwell` timing, `5s` batched fetch with `keepalive`, and `navigator.sendBeacon` on `pagehide`.
- **Admin UI Architecture (`src/components/admin/*`)**:
  - Modularized across `AdminDashboard.jsx`, `UxHeatmapCanvas.jsx` (offscreen alpha accumulation + 256-entry thermal pixel LUT + HiDPI DPR scaling + schematic view wireframes), `AdminUxOverview.jsx`, `AdminUsersPanel.jsx`, and `AdminSystemPanel.jsx`, lazy-loaded exclusively on admin visits.


---

## v8.3.0 Addendum — SVG Motion Invariants, Pure Layouts & Visualizer Contracts (`tech_lead_agent`)

- **Framer Motion SVG Initialization Invariant (`StoryIllustrations.jsx`, `StoryAnimPlacePredict.jsx`, `StoryAnimLRU.jsx`)**:
  - Every `<motion.circle>`, `<motion.rect>`, `<motion.line>`, and `<motion.path>` animating SVG geometry attributes (`cx`, `cy`, `r`, `width`, `height`, `x1`, `y1`, `x2`, `y2`, `pathLength`, `d`) MUST provide both static numeric fallback props (`x={0} y={0}` for transform-based `<motion.rect>`) AND explicit `initial` (or `initial={false}`), guaranteeing zero `"undefined"` / `"nullpx"` DOM writes on frame 0.
- **Pure Coordinates & Deterministic State (`TreeHeapVisualizers.jsx`, `storyAnimBase.jsx`, `VisualizerRegistry.jsx`)**:
  - `layoutBinaryTree` returns an immutable `Map` of `{ x, y }` positions rather than mutating `_x`/`_y` onto React state or module constants.
  - `TreeTraversalBSTViz.deleteKey` computes the next BST root & deletion banner synchronously prior to `setRoot`, preserving Case-3 two-child narration across recursion.
  - `storyAnimBase.jsx` parses `reducedStep = 0` cleanly without `0 || fallback` coercion and initializes reduced-motion snapshots only on mount/metadata change; LRU multi-slot scenes (`AnimFridgeRoommates`, `AnimSofaTrace`, `AnimTrayRackWaiter`) diff against `prevStepRef` instead of `(step - 1 + N) % N`.
  - `VisualizerRegistry.jsx` keys `<Comp key={`${vizId}:${preset || ""}`} />` so preset jumps reset `initialMode` reliably.


---

## v9.0.0 Addendum — Unified Exercise Schema, Harness Execution & Split-Pane Architecture (`tech_lead_agent`)

- **Single Exercise Registry (`src/data/codedexExercises.js`)**:
  - Keyed directly by regular curriculum `lessonId` (`u0-l1` through `u11-l4`, **35 entries total**).
  - Schema per exercise: `{ lessonId, title, badge, animKey, concept, exampleCode, exampleNote, instructions: string[], starterCode, solutionCode, hint1, hint2, filename, harness: { mode: "function" | "stdin_stdout", fnName?, params?, returnType?, compare? }, tests: [{ id, label, inputJson?, stdin?, expectedJson?, expectedStdout? }] }`.
- **Rust C++ Judge Reuse & Rate-Limit Budget (`server/cpp-lab-rs/src/harness.rs`)**:
  - Reuses `POST /api/cpp/judge` (`judgeCppProblem`) unchanged; every `CODEDEX_EXERCISES[id].solutionCode` is verified end-to-end against its `harness` + `tests` over HTTPS (`15` requests/minute rate-limit spacing or valid pacing during bulk automated QA).
- **Split-Pane Workspace & Progression Wiring (`CodedexLessonView.jsx` -> `LessonRunner.jsx` -> `App.jsx`)**:
  - `LessonRunner` inspects `CODEDEX_EXERCISES[lesson.id]` first: when present, renders `CodedexLessonView` (preserving existing `lesson-complete` progress, streak/XP accounting, and `onNextLesson` linear progression to the next unlocked unit/lesson).
  - Non-DSA units without interactive code specs keep the clean card/quiz runner with mismatched `visual.caption` text hidden whenever a `StoryIllustration` is active.
  - `CodingPracticeArena.jsx` strictly uses `judgeCppProblem(problem, code)` whenever `problem.harness` exists (removing silent solution fallbacks) and moves problem solving into the same 5/7 Codédex split pane.


---

## v10.0.0 Addendum — Sprint 2 Lazy Module Graph & C++17 Weighted DP Judge Integration (`tech_lead_agent`)

- **Lazy Course Registry (`src/data/sprint2/*.js` -> `src/data/sem3Loader.js`)**:
  - `SEM3_SUBJECT_IDS` expands to include `"s2_sepm"`, `"s2_ml"`, `"s2_ai"`, `"s2_dsa2"`.
  - `loadSem3Data()` imports `sepmPetPalCurriculum.js`, `mlCampaignCurriculum.js`, `aiRefundCurriculum.js`, and `dsa2StringTransformCurriculum.js` in parallel, hydrating `SEM3_CURRICULUM`, per-subject `*_QUIZ` (`20` MCQs each), `*_MODULE_CARDS` (`20` SM-2 cards each with `S2SE ·`, `S2ML ·`, `S2AI ·`, `S2DP ·` prefixes), and `buildSem3MixedBlitz` (`8` challenges each).
  - `vite.config.js` groups `/src/data/sprint2/` into a separate `data-sprint2` async chunk.
- **Live C++17 Codédex Exercises for DSA II Case Study #148 (`src/data/codedexExercises.js`)**:
  - `s2-dsa2-u2-code` (`weightedEditCost`): compiles & tests 2D weighted edit DP with `(1,1,1)` vs `(1,1,5)` `"cat"->"cut"` flip and asymmetric `"AB"<->"ABCD"`.
  - `s2-dsa2-u3-code` (`spaceOptimizedCost`): tests two-row O(min(m,n)) DP including the `m < n` `(insCost, delCost)` swap invariant.
  - `s2-dsa2-u3-debug` (`replayCheckCost`): presents a buggy edit-script replay validator (missing negative cost check + cursor erroneously advancing on `"DELETE"`) that learners must debug so valid scripts return total cost and tampered/negative-cost inputs return `-1`.
- **Safe Null-Lab Routing (`App.jsx`, `LearningPath.jsx`, `mentorGuard.js`)**:
  - `s2_sepm -> "sepmlab"`, `s2_ml -> "mllab"`, `s2_ai -> "promptlab"`, `s2_dsa2 -> null` (Visual lab buttons fall back safely to `"alllabs"` when `sem3LabId === null`). `ALLOWED_SUBJECTS` updated in `mentorGuard.js`.

- **Sprint 2 markup rendering**: Sprint 2 modules write inline `code` and **bold** in lesson text. `RichText` in `CppCode.jsx` renders both inside `LessonRunner.jsx` and `UnitGuidebook.jsx`; `sem3Loader.js` strips the markup from course/unit/lesson titles, `S2_*_QUIZ` and `S2_*_MODULE_CARDS` because those are shown by generic plain-text components (path rows, `Exam`, flashcards).

---

## Mentor Chat Upgrade — Voice, Images, and Automatic Routing (`tech_lead_agent`)

### Existing chat flow

1. `src/App.jsx` mounts one `useMentorEngine` for `MentorCompanion` (floating dock), `MentorStudio` (Tutor tab), and lesson/quiz wake and ask events. The two surfaces have separate text drafts, render guidance and collapsible session notes, and share persona, history, and status through the engine. Studio shows admins a manual model picker. The existing voice toggle plays replies with `speechSynthesis`.
2. `src/utils/useMentorEngine.js` stores up to 24 visible entries per subject in browser storage, sends the latest 10, and calls `aiMentorChat` with `mode: "mentor"`, app context, and the tool catalog. It makes up to four gateway requests per turn, validates and runs returned tool calls in the browser, and feeds their results back. The same client also serves text and JSON helpers in `App.jsx` for features such as flashcards and quizzes.
3. `src/utils/aiMentorApi.js` uses the Rust API base URL and sends session credentials to `/api/ai/access` and `/api/ai/chat`. In `server/cpp-lab-rs`, chat requires a verified session and active AI allowlist entry. `prompt_guard.rs` inserts the system preamble, sanitizes context and text, and filters tools and replies. The current guard reads `content` as a string, so an image content array would lose its contents. The chat route shares a 128 KiB body limit and `/api/ai` shares a 35 requests/minute/IP bucket. The gateway sends nonstreaming requests to NVIDIA NIM `/v1/chat/completions`, redirects reasoning models to Bolt when tools or JSON are requested, and returns `provider`, `model`, `content`, and `message`. The current JSON retry can use Bolt while still reporting the earlier model.

### Client and server contract (proposed)

- Use one conversation view and composer across Dock and Studio. Keep the draft and in-flight turn in the engine so switching surfaces preserves both. On phones, open chat on demand in a sheet with a scrollable transcript and a composer that stays above the keyboard and bottom safe area. Closing or minimizing returns to the draggable launcher or its restore tab. Restore focus to the opening control, keep new messages from pulling a reader away from older messages, and announce send, listening, and error status. Quick actions and existing `ask(string)` entry points keep working and never send a staged attachment implicitly.
- Keep `POST /api/ai/chat` and the existing response shape. Add `routing: "auto"` for the new Mentor client, with `messages`, `mode: "mentor"`, and the existing `appContext`. A quick action may send `intent: "action"` as a routing hint subject to the same tool policy as typed requests. Continue accepting string `content` and the legacy explicit `model` field for existing callers. The optional new admin override uses a server-verified admin session and an allowlisted, compatible model. Reject an incompatible override explicitly. Keep `model` in the success response as the model that actually supplied the sanitized result. Add `route` (`fast`, `reasoning`, `action`, or `vision`) and an optional `fallbackUsed` flag for the new client.
- Text turns use string `content`. Image turns carry one image only, and the last message in the request must be the user turn that carries it. Its canonical content array has exactly two parts in this order: `[{"type":"text","text":"Explain this screenshot"},{"type":"image_url","image_url":{"url":"data:image/jpeg;base64,…"}}]`. A user may send an image without a caption. In that case, the server supplies a neutral request to describe and explain it. Other messages use the existing text format. Image requests carry no tools or tool history, use `json: false`, and end after a single sanitized assistant reply. The gateway rejects mixed image and tool requests and discards any unsolicited tool calls in the provider response. An empty reply after sanitization is a failure.
- Extend `GET /api/ai/access` with `capabilities.autoRouting`, `capabilities.imageInput`, and `capabilities.maxImageBytes`. The client offers image input only when the authorized gateway advertises it. Keep text available against older servers and leave the existing helper request and JSON response behavior intact. Deploy the gateway before enabling the attachment control.

### Browser dictation and image processing

- Start dictation from a microphone button via `window.SpeechRecognition ?? window.webkitSpeechRecognition` where available. Use the user's configured locale, falling back to the app locale. Show interim text separately and insert final segments once at the caret using the recognition session and result index. Keep the transcript editable and require an explicit Send. Stop speech playback before listening. Stop commits available final text, while Cancel discards pending recognition and preserves the typed draft. Abort the recognizer when the composer closes, the page goes into the background, the subject or account changes, or the hook unmounts. Ignore events from retired recognizers. Handle unsupported browsers, permission denial, missing microphones, no speech, and recognition network failures with a short message and an editable text composer. The app sends only the reviewed transcript to Mentor. The browser may use its own remote recognition service, so disclose that before first use. [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- Provide a native photo/file picker and a removable preview. Accept a decodable still image, orient it correctly, and resize to at most 1,600 pixels on the longest edge. Re-encode to RGB JPEG or PNG without metadata and cap the resulting image at **600 KiB decoded**. Try JPEG compression or resizing when PNG exceeds the cap. Offer a screenshot or JPEG/PNG when a device supplies a format the browser cannot decode, such as some HEIC files. Bound source size and dimensions before allocating a full raster where supported. Keep the preview and original out of browser storage, cancel stale preparation jobs when a file is replaced, and revoke preview URLs when no surface needs them.
- Move only `/api/ai/chat` to a dedicated Axum body limit of **1 MiB**. A 600 KiB image expands to 800 KiB in base64, leaving room for the existing 128 KiB non-image JSON budget and framing. Keep the existing 128 KiB effective limit for string-only requests and check the real production ingress limit. Keep rate limiting and verify session and allowlist before collecting the larger body where possible, and always before image decode or inference. Bound count and encoded length before base64 decoding. Require the exact JPEG/PNG data URL form, validate strict base64, detected format, dimensions, and single-frame decode under allocation limits, then re-encode validated pixels and enforce the decoded cap again. Reject arbitrary URLs, extra parts, unknown fields inside parts, MIME mismatches, corrupt images, and animated or active formats. Use a bounded decode worker so a burst of image uploads cannot consume the API runtime.
- Parse user content by type before calling the prompt guard. Run caption and dictated text through the existing text length limits, normalization, scan, and delimiter isolation. Append the validated image part to the hardened caption server-side. Treat visible text and OCR inside images as untrusted study material in the system preamble. Keep the image path free of tool execution in both the gateway and engine. Render the sanitized answer through the existing safe text renderer. Keep image bytes, data URLs, microphone audio, and prompt bodies out of telemetry, logs, and service worker caches. Persist only the text transcript and an attachment marker. A later turn cannot reread the image unless the user attaches it again.

### Automatic model routing

The Rust gateway owns the allowlisted model registry and capability checks for vision, reasoning, JSON, and tools. Classify using the latest validated user prompt, the known request shape, and the optional action hint. A continuation must match tool results to the preceding allowlisted assistant calls. Use a small deterministic policy before considering a classifier call. The prompt may influence the task category, but cannot supply provider options, select an arbitrary model, or widen tool access.

| Priority | Signal | Route and model policy |
| --- | --- | --- |
| 1 | Valid current-turn image | `vision`: NVIDIA Nemotron 3 Nano Omni 30B A3B Reasoning as primary, MiniMax M3.1 Flash as the optional vision fallback. Forward the same validated image to either. Disable tools and JSON mode. |
| 2 | Tool continuation, explicit navigation/practice command, or quick action | `action`: use Nemotron 3.5 Bolt or another verified tool-capable model with the existing server and client tool budgets. Keep the selected route through tool continuation. |
| 3 | Proof, comparison, complex debugging, or multi-step analysis | `reasoning`: use a verified reasoning model such as Nemotron 3 Ultra. Omit the tool catalog so passive reasoning does not get forced onto Bolt. |
| 4 | Definition, hint, follow-up, or uncertain text intent | `fast`: use Nemotron 3.5 Bolt. |

- NVIDIA's catalog documents image input for both vision candidates. Pin the exact hosted model IDs against the deployed account and use a small image smoke request to verify inline image support, latency, and final-content sanitation for each before enabling it. Treat the catalog slug and hosted request ID as separate until confirmed. Disable visible reasoning on vision calls where the model supports it and keep server output sanitization active. Exclude the deprecated free hosted Llama 3.2 option. [NVIDIA Nano Omni catalog](https://build.nvidia.com/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning) · [Nano Omni API reference](https://docs.api.nvidia.com/nim/reference/nvidia-nemotron-3-nano-omni-30b-a3b-reasoning) · [MiniMax M3.1 Flash model card](https://build.nvidia.com/minimaxai/minimax-m3.1-flash/modelcard)
- Allow at most one capability-matched fallback within a shared per-request deadline for provider timeout, capacity, or unusable output. A vision turn with no healthy vision model returns a retryable error and keeps the attachment. A text fallback must preserve any required tools or output mode. Count each provider attempt toward server limits and record route, selected model, status, and latency without message content. Keep provider failures and raw reasoning out of the UI.

### Turn state and failure paths

| State or failure | Expected transition |
| --- | --- |
| Draft, dictation, or image preparation | Enable Send once there is text or a validated image and input preparation has finished. Use a distinct Stop Dictation action while listening. Invalid files leave the text draft intact and give a replace/remove action. |
| Send or double tap | Allocate one client turn ID, synchronously lock that turn, and snapshot its draft and scope. Append one pending user entry, then show sending, acting, or replying. Clear the submitted snapshot on success and preserve any subsequent draft edits. |
| Close, Stop, reset, account change, or course change | Minimize/close the surface without discarding a submitted turn. Explicit Stop, reset, account/course changes, and unmount abort the fetch and retire its turn ID. Key updates by verified account, subject, and turn generation so late responses, speech, and deferred navigation cannot update the wrong conversation. Check that key before each tool, response update, or deferred callback. Already completed actions remain applied. |
| Offline, timeout, `429`, or `5xx` | Keep the failed turn and its in-memory attachment for a deliberate Retry or Edit, honoring `Retry-After` when present. Retry reuses the visible entry. If the tool loop already ran an action, do not replay the turn automatically. Show the applied action and let the learner send a new prompt. |
| `401` / `403` | Show Sign in or Access required while preserving the pending draft for the same account. Require explicit resend after access is restored. Clear account-scoped in-memory media when identity changes. |
| `413`, `415`, invalid typed parts, or a guarded caption | Give the specific recovery action, such as resize, replace, remove, or edit. Keep the existing guarded safe reply and skip provider fallback. Normalize body extraction errors into the existing `{ok:false,code,error}` shape where the gateway controls the response. |
| Empty final answer or exhausted tool loop | Resolve the pending state as a recoverable failure. Retain applied action receipts and never treat an empty answer as a successful turn. |

Use focused acceptance checks for old string/JSON callers, the image and request byte boundaries, rejected tool payloads on vision, capability-preserving fallback and model reporting, cancellation and deferred tool races, and draft transfer between surfaces. Check dictation, Photos upload, the on-screen keyboard, safe areas, and hide/restore on a physical iPhone in Safari and the installed PWA. Browser emulation can cover layout and mocked events.

### Learner question notes for UX and course review

- **Separate collection.** Keep existing UX and model routing telemetry free of message content. Learner question notes are redacted excerpts kept in a separate store, with a clear, default-off opt-in that explains admin review for UX audits and course improvement. Opting out stops future capture. Mentor works either way.
- **Capture at the gateway.** After `/api/ai/chat` verifies the learner session and AI access and accepts the validated prompt, record only the final user message from an explicitly sent typed or edited dictation turn with opt-in. Use the same opaque turn ID on retries and enforce uniqueness in SQLite. Skip tool continuations, generated quick actions, legacy requests without the explicit send and consent fields, drafts, and rejected prompts. Save after validation independently of inference so a failed reply or provider retry does not change what gets recorded.
- **Minimize before writing.** Redact obvious personal information and secrets (for example, email addresses, phone numbers, labeled credentials, and common token patterns) on the full validated text before truncating to a 500-character excerpt. Skip empty excerpts and drop text when the redactor cannot safely process it. Store only the excerpt, server timestamp, opaque turn key, and optional course, unit, or lesson slugs resolved against the server's trusted catalog. Omit unknown metadata. Typed captions follow the same text rules. Keep learner identity, image data and OCR, audio, assistant replies, prior messages, and raw prompts out of the store and operational logs.
- **Bound storage and access.** Use `DATA_DIR/learner_question_notes.sqlite3` with transactional insert and pruning. Expire rows after 90 days and retain at most the newest 5,000. Purge on startup and periodically so expiration also runs during quiet periods. Expose paginated, newest-first reads through `GET /api/admin/learner-question-notes`, protected by `require_admin()` and `Cache-Control: no-store`. In Admin UX, show the date, trusted course location, and excerpt as plain text for review of recurring doubts and curriculum gaps. Keep read telemetry content-free. Treat write failures as best effort and leave chat usable.


## v10.5.0 Addendum — ML Fundamentals Journey Replacement (`tech_lead_agent`)

- **Single-source curriculum adapter (`src/data/mlFundamentalsAdapter.js`):**
  - Transforms `review` (`src/data/mlReview.js`, 9 modules) and `papers` (`src/data/mlPapers.js`, 3 × 20 papers) into `ML_COURSE` (9 units `ml_mod_1`..`ml_mod_9`, 9 lessons `ml-mod-1`..`ml-mod-9`, rich guidebooks with Python code snippets & YouTube references), `ML_QUIZ` (60 items preserving `why` as `explain`), `ML_MODULE_CARDS` (27 cards across 3 decks: `ML · Mod I–III Foundations & Scaling`, `ML · Mod IV–VI Models & Metrics`, `ML · Mod VII–IX Unsupervised & Neural Nets`), and `ML_MIXED_BLITZ`.
  - `src/data/sem3Loader.js` loads `mlFundamentalsAdapter.js` and overrides `SEM3_CURRICULUM.ml`, `ML_QUIZ`, `ML_MODULE_CARDS`, and `buildSem3MixedBlitz("ml")`. Obsolete `ml` blocks in `src/data/sem3Curriculum.js` are removed.
- **Embedded `MlPrep` & progress sync (`src/components/practice/MlPrep.jsx` + `src/App.jsx`):**
  - `MlPrep` accepts `{ embedded, initialView, viewRequest, onSyncComplete, onModuleToggle, onQuizComplete }`. In `embedded` mode it omits `<header>`, dark-class side effects, and `document.title` overrides, and renders `<div className="ml-prep ml-prep-embedded">`.
  - Persistent quiz/progress storage remains in `algolingo.ml.prep.v1` while `onSyncComplete` mirrors `ml-mod-1`..`ml-mod-9` completion flags into `data.completedLessons` only on diffs, and `onModuleToggle` / `onQuizComplete` credit XP, coins, and streak cleanly.
- **Flashcard migration:** `seedSem3CardsFrom` uses prefix `mlf` (`"mlf0"`..`"mlf26"`); startup sync prunes legacy `"sml*"` cards on upgrade so learners see the updated 27 cards cleanly without stale cards.
- **Unified routing (`src/main.jsx` & `src/App.jsx`):** Remove the `?study=ml` root fork in `main.jsx`; handle `?study=ml` (with optional `view=tests` and `theme=dark|light`) inside `App.jsx`.


## v10.5.1 Addendum — Per-Module 4-Question Quizzes (`tech_lead_agent`)

- **Dedicated module question bank (`src/data/mlModuleQuizzes.js`):** Exports `moduleQuizzes` (`9 × 4 = 36` original MCQs `{ question, options, why }` where `options[0]` is canonical truth), cross-checked for zero overlap with `mlPapers.js`.
- **Inline runner & persistence (`src/components/practice/MlPrep.jsx`):** `getState()` adds `moduleQuizBest: {}` in `algolingo.ml.prep.v1`; `ModuleQuiz` manages shuffled option indices, per-question lock/explanation, score calculation, one-shot `onFinish` callback per attempt, and best-score persistence + XP sync via `onQuizComplete`.
- **Adapter alignment (`src/data/mlFundamentalsAdapter.js`):** `ML_COURSE.units[i].lessons[0].challenges` consumes `moduleQuizzes[i]` cleanly with deterministic option rotation.
