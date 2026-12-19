# AlgoLingo — UI Design System (`docs/design.md`)

**Lead:** `ui_agent`
**Product:** AlgoLingo (Unified Duolingo-style DSA 1 + DSA 2, German A1, React & Aptitude Visual Trainer)

---

## 1. Visual Philosophy & Register

AlgoLingo sits at the intersection of **tactile consumer learning craft** (Duolingo's physical 3D pressability, crisp path clarity, celebratory warmth) and **precision computer science tooling** (synchronized pseudocode, exact array/pointer diagrams, uncluttered mathematical typography).

- **Animation-First Clarity:** Visualizers and stepping-stone paths are primary teaching surfaces, never decorative sidebars. Every state change (pointer movement, swap, rotation, relaxation, queue push) carries distinct color + text/shape encoding.
- **No Generic Slop:** Zero blue-purple SaaS glassmorphism gradients, zero em-dashes in UI copy, zero hidden keyboard traps.

---

## 2. Color Palette & Tokens

### Brand & Semantic Accents (Light & Dark Shared)
| Token | Hex (Primary) | Hex (Bottom Bezel / Pressed) | Role |
|---|---|---|---|
| `--duo-green` | `#58CC02` | `#46A302` | Primary CTA, Completed Checkpoints, Correct Feedback |
| `--duo-blue` | `#1CB0F6` | `#1899D6` | Active Pointers (`L`/`mid`), Info, Secondary Action |
| `--duo-gold` | `#FFC800` | `#E5A400` | Mastery Crown, Gems, Unit Boss, Treasure Chests |
| `--duo-coral` | `#FF4B4B` | `#EA2B2B` | Hearts, Swap/Collision Alert, Wrong Feedback |
| `--duo-purple` | `#CE82FF` | `#A560E8` | Trees/Heaps Unit, Special Challenges |
| `--duo-teal` | `#00CD9C` | `#00A87E` | Graph/Linked-List Unit, Primary Focus Accent |
| `--duo-amber` | `#FF9600` | `#D97706` | Streak Flame, Compare Highlight, Sorting/Hashing Unit |

### Surfaces & Neutrals
| Surface | Light Mode | Dark Slate Mode (`.dark`) |
|---|---|---|
| Canvas Background (`--bg-canvas`) | `#F7F8FA` | `#131F24` |
| Card / Elevated Surface (`--bg-surface`) | `#FFFFFF` | `#1B2B33` |
| Subtle Container (`--bg-subtle`) | `#EEF2F6` | `#22343D` |
| Border / Divider (`--border-soft`) | `#E5E7EB` | `#2B3F4A` |
| Primary Ink (`--text-main`) | `#1F2937` | `#F1F5F9` |
| Muted Ink (`--text-muted`) | `#6B7280` | `#94A3B8` |

### Colorblind-Safe State Pairing Rule
Color NEVER carries state alone:
- **Compare:** Amber fill + `cmp` badge / bracket
- **Swap / Violation / Cycle:** Coral fill + dashed/bold ring + label (`BF=±2`, `collision`, `cycle`)
- **Sorted / Confirmed / MST Edge:** Green fill + check icon / solid thick stroke
- **Active Pointer:** Sky or Purple arrow + explicit letter (`L`, `R`, `slow`, `fast`, `prev`, `curr`)

---

## 3. Typography

- **Display & UI Body:** `Nunito` (weights 500, 600, 700, 800, 900) — friendly rounded geometry with authoritative 800/900 weights for Unit Headers, XP numbers, and Lesson titles.
- **Code, Indices, Arrays & Complexity:** `JetBrains Mono` (weights 400, 500, 600, 700) with tabular figures (`tabular-nums`) so array numbers and live variable tables never jitter during animations.
- **Scale & Rhythm:** Minimum 14px body (`0.875rem`), 16px+ form controls on mobile (preventing iOS Safari auto-zoom), crisp contrast >= 4.5:1 on text.

---

## 4. Tactile 3D Button & Path Node Physics

- **Chunky 3D Buttons (`.duo-btn`):**
  - Resting: `border-b-4` solid darker bezel color, `rounded-2xl`, uppercase or crisp sentence-case bold label.
  - Active Press: `active:translate-y-[3px] active:border-b-0 active:mb-[3px]` (physical depression without shifting layout below).
  - Focus: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2`.
- **Sinuous S-Curve Stepping-Stone Path:**
  - Alternating horizontal offsets per node index: `[0, -48, -68, -42, 0, 48, 68, 42]` (clamped gently on `<400px` screens so nodes never clip).
  - Connected by subtle curved dashed SVG guide tracks.
  - Active node features a pulsing ring (`@keyframes duo-pulse-ring`) + floating bouncing **`START`** callout tooltip (`@keyframes duo-bounce`).
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables infinite bounce/pulse keyframes while keeping functional UI state transitions instant and crisp.

---

## 5. Custom Mascot: "Algo" (`AlgoMascot`)

A clean, geometric SVG companion owl-bot with code-bracket wing motifs and 5 distinct emotional expressions:
1. `idle` — Attentive teal/green owl with bright eyes and subtle chest `{}` badge.
2. `happy` — Crescent smiling eyes, warm cheeks (celebration & login).
3. `cheer` — Raised wings + gold sparkle star (lesson complete / achievement).
4. `think` — Tilted brow + magnifying/thought cue (Hint 1 & onboarding).
5. `oops` — Sympathetic dizzy/wide eyes (wrong answer / 0 hearts recovery).

---

## 6. Spatial Layout Architecture

- **Desktop (`>=1024px`):** 3-column Duolingo shell:
  - Fixed Left Sidebar (`240px`): Brand mark + vertical navigation (`Learn`, `Code 100` / `Practice`, `Review`, `Tutor`, `Profile`, `Manage`).
  - Center Main Column (`max-w-[680px]`): Top Sticky HUD + Learning Path / Arena / Labs.
  - Right Rail (`xl:block 300px` sticky): Daily Quests, Course / Code 100 Progress Snapshot, Top Leaderboard preview.
- **Mobile (`<1024px`):** Single-column fluid view + Sticky Top HUD + Fixed 5-tab Bottom Navigation Bar with `env(safe-area-inset-bottom)` clearance.
- **Full-Focus Overlays (`LessonRunner`, `UnitGuidebook`, `VisualLabs`):** Hide navigation chrome to give 100% viewport focus to animations and problem solving, with consistent Escape / Back unwinding.


---

## v3.0 Expansion — C++17 Native, Duolingo UX & Installable PWA (`ui_agent`)

### 1. C++17 IDE & Syntax Visual Tokens
- **Dark Slate IDE Well**: `#0B1216` code surface with hairline border `#2B3F4A` and active traced-line glow `bg-[#58CC02]/25 border-l-4 border-[#58CC02]`.
- **C++17 Token Palette**:
  - Keywords (`int`, `long long`, `for`, `while`, `if`, `else`, `return`, `auto`, `nullptr`, `struct`, `void`): `#CE82FF` (Duo Purple Light)
  - STL Containers & Types (`vector`, `unordered_map`, `unordered_set`, `priority_queue`, `stack`, `queue`, `deque`, `pair`, `ListNode`, `TreeNode`, `std`, `sort`, `min`, `max`, `swap`): `#38BDF8` (Sky Cyan)
  - Numeric Literals & Constants (`0`, `INT_MAX`, `true`, `false`): `#FFC800` (Duo Gold)
  - String/Char Literals & Preprocessor (`#include`, `<bits/stdc++.h>`): `#89E219` / `#FB7185`
  - Comments (`// ...`): `#64748B`

### 2. True Duolingo Spatial & Micro-Interaction Upgrade
- **3D Cylindrical Stepping-Stone Pucks (`.duo-puck`)**: Elliptical 3D height feel (`rounded-[50%]` / `w-[78px] h-[70px]` with `0 8px 0` shaded bottom plinth, top inner specular crescent sheen, and crisp push-down press transform).
- **SVG Circular Ring Progress**: Animated `stroke-dashoffset` SVG halo hugging the active `START` node.
- **Owl Companions on the Path**: Contextual `AlgoMascot` illustrations perched beside unit curves with unit-specific C++ hints.
- **Unit-Colored Callout Popovers**: High-contrast unit-tinted popover card with top pointer triangle and white 3D CTA button (`START +25 XP` / `PRACTICE +10 XP`).

### 3. New C++ Owl Favicon & Installable App Identity
- **Bespoke Brand Mark (`public/favicon.svg`, `public/icon.svg`)**: Emerald glossy badge (`#67DB0B` -> `#58CC02`) with geometric Owl crown, expressive eyes, `#FFC800` beak, and dark slate `"C++"` pill in crisp `#89E219`.
- **Raster PWA Icon Matrix**: `favicon-32.png` (32x32), `apple-touch-icon.png` (180x180 opaque emerald), `icon-192.png` (192x192), `icon-512.png` (512x512), and `icon-maskable-512.png` (512x512 safe-zone padded).


---

## v4.0 Expansion — Living Cast, C++ Kickstart, Beginner Visual Guides & Reminders (`ui_agent`)

### 1. Living Character Motion Choreography
- Three custom animated vector characters (`byte` C++ Owl, `nova` Pointer Fox, `rex` Heap Bot) sharing unified mood states (`idle`, `happy`, `cheer`, `think`, `oops`).
- Organic SVG + CSS keyframes (`mascot-breathe`, `mascot-blink`, `mascot-wing-l/r`, `mascot-hop`, `mascot-wobble`, `mascot-twinkle`, `mascot-float-dot`), disabled smoothly under `prefers-reduced-motion`.

### 2. Gated Treasure Chests & Unit-Color Pucks
- Locked chests render in matte slate (`#CBD5E1` / `#22343D`) with a padlock icon and counter `(done/total)` until every regular unit lesson finishes, then unlock into bouncy golden `#FFC800`.

### 3. Digestible "Simple English Guide" Visual Lab Cards
- Soft sky/amber beginner explanation drawer inside every visualizer showing an everyday analogy, 3 bite-sized bullet steps (Miller's Law), `"What to watch for"`, and animated character coach.


## v4.1 Zero-Prior-Knowledge & ASD-STE100 Standard (`ui_agent`)
- Stage 1 **From-Scratch Concept Cards** (`src/data/fromScratchLessons.js` rendered inside `LessonRunner.jsx`) start with concrete everyday metaphors (`boxes`, `arrows`, `compare`, `stack` declarative visuals) before any C++ symbol appears.
- All step banners in `VizShell.jsx` and `AnimatedPseudocode.jsx` expose `Plain English (STE-100)` badges paired with crystal-clear typography and interactive zero-penalty `Quick Check` cards.


## v4.2 Duolingo Audio, Spring Transitions & `liquidGL` Liquid Glass Navbar (`ui_agent`)
- Floating top **Liquid Glass** HUD (`.liquid-glass-nav`) and curved mobile **Liquid Glass Dock** (`.liquid-glass-dock`) powered by **NaughtyDuk `liquidGL` v2.0.0** (`https://liquidgl.naughtyduk.com/`) with native CSS backdrop refraction fallback and `.liquid-glass-sidebar`.
- Upgraded animation polish in `src/styles.css`: `duo-view-enter` spring view transitions, `duo-drawer-up` feedback slide, `duo-shimmer` progress gloss, `duo-pulse-ring` active puck halo, `duo-confetti-burst` celebration confetti, and `prefers-reduced-motion: reduce` guards.


---

## v5.0.0 Addendum — Apple Design Language & GPU Liquid Glass UI
- **Typography**: System Apple font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif`) paired with `JetBrains Mono` for code tokens, `tabular-nums`, and `-webkit-font-smoothing: antialiased`.
- **Light & Obsidian Dark Tokens**:
  - Light canvas `#F5F5F7`, elevated surfaces `#FFFFFF`, subtle fill `#ECEEF2`, hairline border `rgba(15, 23, 42, 0.08)`, primary ink `#1D1D1F`.
  - Dark Obsidian canvas `#090A0E`, elevated `#14161C`, subtle `#1C1F28`, hairline border `rgba(255, 255, 255, 0.10)`, primary ink `#F5F5F7`.
- **GPU Multi-Layer Liquid Glass (Replacing Static `liquidGL`/`html2canvas` Frost)**:
  - Replaced noisy 16-sample random shader & static DOM snapshots with 120Hz GPU composited `.apple-glass` and `.apple-glass-dock` (`backdrop-filter: blur(28px–36px) saturate(200%–210%)`, `isolation: isolate`, hairline specular rim `inset 0 1px 0 rgba(...)`, and pointer-tracked `--gx`/`--gy` Fresnel sheen `.apple-glass-sheen`).
  - Eliminated double-vision sticky icon ghosting and mobile dock puck bleed-through.
- **Concentric Geometry & UI Consistency Fixes**:
  - Symmetrical `76×76` circular pucks with exact concentric `96×96` SVG progress halo (`cx=48, cy=48, r=43`).
  - Single-screen clean hierarchy on Learn tab (`AppleSegmentedControl` track switcher, zero redundant section pills, removed duplicate right-rail Install App card, fixed 375px mobile top bar spacing, Dynamic Island top toast replacing layout-shifting flash banner).


---

## v5.5.0 Addendum — Semester 3 Multi-Course Expansion (`ai`, `sepm`, `ml`)

- **Semantic Subject Accents** (calibrated on `#F5F5F7` Light & `#090A0E` Obsidian Dark):
  - **AI Tools & Prompt Engineering (`ai`)**: Electric Indigo (`#6366F1`) — symbolizes neural synthesis, structured prompt pipelines, and multi-agent chains.
  - **Software Engineering & Project Management (`sepm`)**: Sky Cobalt (`#0EA5E9`) — evokes architectural blueprints, UML diagrams, PERT/CPM critical paths, and Scrum velocity charts.
  - **Machine Learning Fundamentals (`ml`)**: Emerald Mint (`#10B981`) — represents gradient convergence, Scikit-Learn pipelines, clustering centroids, and validation metrics.
- **High-Contrast Dark Code Containers**:
  - Updated `CppCode.jsx` canvas to Apple Obsidian Deep (`#0B0D12`) with crisp `1px` `rgba(255,255,255,0.10)` hairline stroke and guaranteed `text-slate-300` fallback on all operators, brackets, delimiters, and semicolons so dark-on-dark invisibility never occurs.
  - Extended token palette to support both C++17 STL and Python / NumPy / Pandas / Scikit-Learn code snippets inside the same zero-dependency syntax highlighter.
- **Unified Visual Lab Architecture (`20` Total Labs)**:
  - Three new domain-native labs (`PromptWorkflowViz`, `SepmProjectViz`, `MlFundamentalsViz`) built inside `VizShell` with synchronized `useFramePlayer` play/pause/scrub controls, responsive SVG diagrams, and high-contrast data tables.


---

## v6.0.0 Addendum — C++17 Hands-On Coding Lab, Live Simulations & Module Bosses (`ui_agent`)

- **Tactile Drafting Studio C++17 Workbench**:
  - Pairs CodeMirror 6 in the shared graphite IDE surface (`#141415` editor well, `rgba(237, 237, 237, 0.10)` hairline border, Vermilion `#f06438` keywords, Sky `#60a5fa` STL/types, Emerald `#4cc38a` literals, Amber `#e5a93b` numbers) with Tactile Drafting light/dark outer cards (`.studio-card`, `.studio-keycap`).
  - **Split-Pane Responsive Shell**: Desktop renders problem/simulation spec beside the editor + live results (`lg:grid-cols-12`); viewports `< 1024px` stack cleanly with zero horizontal overflow at `375px`.
- **Live Simulation Canvas (`CppSimulationPlayer`)**:
  - Driven deterministically by compiled C++17 trace frames emitted from `lab_trace.hpp` (`SIM_ARRAY`, `SIM_PTRS`, `SIM_LIST`, `SIM_TREE`, `SIM_MAP`, `SIM_STACK`, `SIM_QUEUE`, `SIM_GRAPH`, `TRACE`).
  - Active executing source line highlights inside CodeMirror with `#f06438/18` Vermilion rail indicator in sync with `Play/Pause/Step/Scrubber` controls.
- **Verdict & Hands-On Boss Identity**:
  - Verdict pills strictly pair color + icon + text label (`Accepted` `--sem-positive`, `Wrong Answer` `--sem-negative`, `Compile Error` `--sem-warn`, `TLE` `--sem-warn`, `Runtime Error` `--sem-negative`).
  - DSA unit boss nodes and 2-module synthesis checkpoint cards use `Code2`/`Terminal` keycaps with `Coding Boss` and `2-Module Checkpoint` badges replacing quiz-only trophies.


---

## v6.1.0 Addendum — Complete 15-Data-Structure Visual Labs & Clean Module Naming (`ui_agent`)

- **Zero-Redundancy Module Naming**:
  - Because every module header renders its numbered keycap (`00`–`11`) on the left, unit titles drop redundant `"Unit X · Module Y:"` prefixes in favor of direct topic titles (`C++ Syntax, Vectors & Pointers`, `Big-O & Complexity Thinking`, `Arrays & Binary Search`, `Stack, Queue, Deque & Linked List`, `Trees & Binary Search Trees`, `Systems Data Structures: Trie, Union-Find, Bloom Filter & LRU Cache`).
- **Four New & Expanded Visualizers (`26` Total Visual Labs)**:
  - **Array & Dynamic Vector Internals (`ArrayInternalsViz`)**: Hex RAM offsets (`0x1000` + `i * 4`) paired with live `std::vector` capacity-doubling bars (`size` vs `capacity`).
  - **Deque (`StackQueueViz` 3rd tab)** & **Hash Set (`HashingViz` 4th tab)**: Colorblind-safe front/back badges and distinct/duplicate probe feedback.
  - **Systems Data Structures (`SystemsDsVisualizers.jsx`)**: Clean SVG prefix-tree highlights (`TrieViz`), animated path-compressing parent-pointer forests (`UnionFindViz`), and 16-bit hash probe bit-vectors flagging True Positives, Guaranteed Negatives, and False Positive collisions (`BloomFilterViz`).


---

## v7.0.0 Addendum — Guided Mentorship Studio, Plain-English Visuals & Admin Surface (`ui_agent`)

- **Calm Guided Navigation Hierarchy**:
  - Primary tabs use learner-friendly language (`Journey`, `Practice & Labs`, `Quick Review`, `AI Mentor`, `Progress`, `Settings`, plus `Admin` for `dyrokg@gmail.com`).
  - **Mentor Compass Strip (`LearningPath.jsx`)**: A gentle, dismissible 3-step guide (`1. Read the everyday story -> 2. Play with the visual lab -> 3. Practice the LeetCode pattern`) sits cleanly at the top of the Journey alongside an expandable **"See How Everything Connects"** roadmap.
  - **Connected Unit Cards**: Each expanded unit surfaces a warm **Why it exists -> When to use on LeetCode -> Linked LeetCode Problems** box so learners see the thread tying every module together.
- **Plain-English Visualizer Studio (`VizShell.jsx` & `VisualizerRegistry.jsx`)**:
  - Always displays the 1-line **Real-Life Analogy** and **"Use on LeetCode when..."** cue at the top of every Visual Lab.
  - Adds a **`Hide Code` / `Show Code`** toggle in `VizShell` so beginners can focus on the moving picture first without syntax overwhelm.
  - Eliminates legacy hardcoded light-only Tailwind classes (`bg-white`, `border-stone-200`, `dark:bg-[#1B2B33]`) across all DSA visualizers in favor of semantic Studio tokens (`--bg-surface`, `--text-main`, `--border-soft`, `--cta-bg`, `--cta-text`) for crisp dark & light legibility.
- **Dedicated Admin Dashboard (`AdminDashboard.jsx`)**:
  - Clean 3-panel Studio layout for email allowlisting (Add/Pause/Resume/Remove users with plan tags ready for future billing), live NVIDIA NIM connection diagnostics, and Firestore learner sync.


---

## v7.1.0 Addendum — Cryptographic Account Auth, Modal & Security Surface (`ui_agent`)

- **Auth Surface (`AuthModal.jsx` & `DuoOnboarding.jsx`)**:
  - Compact modal & Step-3 onboarding card with segmented **Sign in** / **Create account** tabs, Name (register), Email, Password (min 8 characters with Lucide `Eye`/`EyeOff` reveal toggle and subtle strength guidance), inline error banners, and a **Continue as guest (local only)** escape hatch.
- **Verified Identity Chip & Account Security (`App.jsx`)**:
  - Sidebar footer & Mobile top bar show a verified account chip (`name`, role pill `Admin` / `Student`) when signed in or a clear **Sign in** button when browsing as guest.
  - Replaced passwordless email-only `JoinLeaderboard` with a verified Sign-In callout; added an **Account & Security** card on `Progress` showing verified email, role, AI Mentor authorization state, inline **Change Password** form, and full **Sign out** control.
- **Unified Admin Console (`AdminDashboard.jsx`)**:
  - Auto-unlocks for verified `role === "admin"` sessions cleanly (retaining passcode fallback when accessed offline/unauthenticated) and adds a **Registered Accounts** section with AI grant/revoke, Enable/Disable toggle, and inline Admin password reset.


---

## v8.0.0 Addendum — Embodied Mentor Avatar & Stage-First Companion (`ui_agent`)

- **Embodied Keycap Desk-Buddy (`MentorAvatarFigure.jsx`)**:
  - Replaces static chat-header avatars with a custom hardware-studio SVG figure in the Braun / Teenage Engineering keycap family (`Byte` Signal Vermilion `C++` default, `Nova` Cobalt `&p`, `Rex` Emerald `O(1)`), sharing semantic Warm Chalk + Signal Vermilion light/dark CSS tokens.
  - **7 Expressive Behavioral Moods**: `idle` (calm listening LED), `listening` (focused iris & equalizer pulse), `thinking` (scanning eye shift & amber compute glow), `acting` (vermilion pointer wave & ring ripple when driving UI navigation), `explaining` (warm cadence & active voice-bar wave), `celebrating` (crescent smile + bracket tick), and `shielded` (translucent safety visor + amber/red shield emblem on prompt-injection defense).
  - Respects `prefers-reduced-motion` while preserving crisp static state cues.
- **Stage-First Cue Card Layout (`MentorCompanion.jsx` & `MentorStudio.jsx`)**:
  - **Not a Messaging App**: Rejects scrolling left/right SMS bubbles in favor of an **Avatar Stage Header + Active Guidance Cue Card + Interactive Reference Cards + Executed Website-Action Pills + Collapsible Session Notes**.
  - **Floating Companion Dock**: Compact studio avatar badge fixed bottom-right (`bottom-20 right-4 lg:bottom-6 lg:right-6`) clearing the mobile navigation dock safely on `375px` viewports and opening smoothly without hijacking underlying visualizers, lessons, or C++ sandboxes.


---

## v8.1.0 Addendum — Embodied Spotlight Pointer, Play/Pause Story Transport & Zero-Jargon Studio Chrome (`ui_agent`)

- **Gliding Spotlight Pointer (`MentorPointerOverlay.jsx`)**:
  - Instead of trapping help inside a corner popup, Byte steps onto the canvas itself: an animated Signal Vermilion spotlight border (`border-2 border-[var(--accent-primary)]`, soft warm halo `var(--accent-primary-soft)`, zero SaaS purple glow) locks onto any pointed `data-mentor-target` control or stage.
  - A crisp Chalk/Graphite floating callout card rides alongside the target (clamped inside viewport margins `12px` on `390px` mobile and desktop) featuring Byte's mini keycap avatar, directional pointer cue, one-sentence plain-English guidance, and a 1-tap `Got it` dismiss keycap.
  - Respects `prefers-reduced-motion` while preserving crisp immediate focus highlights.
- **Tactile Story Animation Transport (`storyAnimBase.jsx`)**:
  - Every story illustration footer now renders a compact Braun-inspired transport bar (`Play / Pause`, `Prev Step`, `Next Step`, and clickable beat dots) aligned with existing studio keycap spacing (`h-7`, `1px` border) so learners or Byte can freeze any metaphor mid-beat and inspect it.
- **Inline Studio Integration & Learner-Clean Copy**:
  - `VizShell.jsx` embeds a sleek **1-line Byte Mentor Bar** directly under the playback controls (`Ask Byte about Step X/Y`), eliminating generic developer jargon (`NVIDIA NIM`, `Prompt Injection Firewall · 16 safe website tools`, raw tool slugs) from learner-facing chrome.


---

## v8.2.0 Addendum — Admin Telemetry Console & Thermal Heatmap Language (`ui_agent`)

- **Wide-Canvas Studio Architecture (`App.jsx` & `AdminDashboard.jsx`)**:
  - When `tab === "admin"`, the learner right-hand XP/checklist rail hides cleanly so `<main>` expands from `820px` to **`max-w-[1200px]`**, giving multi-column analytics charts and heatmaps genuine room to breathe.
  - Refactored from a vertically overloaded 740-line stack into a focused **Instrument & Telemetry Console** with a **6-metric KPI strip** and 4 tabbed workspaces: **Overview & UX**, **Cursor Heatmaps**, **Users & AI Access**, and **System & Health**.
- **Signature Heatmap Instrument (`UxHeatmapCanvas.jsx`)**:
  - Set inside a recessed **Dark Graphite stage (`#111113`)** (`aspect-[16/10]` Desktop, `aspect-[9/16]` Mobile) with subtle hairlines (`rgba(255, 255, 255, 0.08)`) rendering a clean schematic wireframe of the selected AlgoLingo screen behind the data layer.
  - **Scientific 6-Stop Thermal LUT**: Transparent -> Indigo (`#1E3A8A`) -> Cyan (`#06B6D4`) -> Emerald (`#22C55E`) -> Amber (`#F59E0B`) -> Signal Vermilion (`#EF4444`) -> Hot Gold (`#FEF08A`).
  - Supports **Clicks**, **Cursor Attention**, **Combined**, and **Rage Clicks** (crisp coral halo beacons with callout indices), optional **Scroll Depth Fold Bands**, HiDPI scaling (`devicePixelRatio`), radius/intensity sliders, and live pointer coordinate hover probes.


---

## v8.3.0 Addendum — Animation Geometry, SVG Studio Tokens & Visual Integrity (`ui_agent`)

- **Container With Most Water SVG Engine (`ArrayOptVisualizers.jsx`)**:
  - Replaced legacy per-column flex fill divs (which spilled left/right past walls, left alpha seams, and vanished on completion) with an exact SVG coordinate canvas (`viewBox="0 0 420 196"`).
  - Draws one continuous animated water volume bounded strictly inside `[centerX(activeL), centerX(activeR)]` behind the wall bars, a dashed meniscus surface line, a high-contrast centered `width x minH = area` pill, height values above every wall, and emerald-locked winning endpoints on `done: true`.
- **Unified Semantic Studio Tokens Across All 26 Labs & 47 Story Scenes**:
  - Eliminated harsh legacy neon/light-only colors (`#58CC02`, `#1CB0F6`, `#CE82FF`, `#FF4B4B`, `#FFC800`, `#fff`, `#1B2B33`) in favor of `var(--bg-surface)`, `var(--bg-subtle)`, `var(--border-strong)`, `var(--accent-primary)`, and semantic tokens (`--sem-positive`, `--sem-info`, `--sem-warn`, `--sem-negative`).
  - Added `var(--bg-surface)` rounded pill backdrops to graph edge weights and AVL Balance Factor (`BF`) tags so text never collides with lines, and locked `AnimTerminalRun` to dark graphite (`#141415`) so dark mode stays crisp.


---

## v9.0.0 Addendum — Codédex Split-Pane Learning & Radical UI Calm (`ui_agent`)

- **Calm Workspace Chrome (`App.jsx` & `LearningPath.jsx`)**:
  - Removed the right-hand learner Studio Inspector rail (`Daily Goal`, `Daily checklist`, `C++ mastery`) from learner screens so the workspace gives central reading and coding genuine horizontal room without dashboard noise.
  - Replaced noisy top header gamification pills (`GemsPill`, `HeartsPill`), floating `Help` / `Install app` / `Reminder Bell` controls, and crowded path banners (`"How to Learn Without Feeling Overwhelmed"`, inline hero animations, `Unit Mentor Meta`, dashed milestone chests, and inline capstone boxes) with a clean single-focus course path where every lesson launches in **1 click**.
- **Codédex-Style 5/7 Split-Pane Studio (`CodedexLessonView.jsx`)**:
  - **Desktop (`lg+`)**: Locked side-by-side layout (`grid-cols-12` — **5 cols** scrollable Story + Concept + Micro-Snippet + `# Instructions` + Progressive Hints on the left; **7 cols** dark graphite `#141415` `main.cpp` editor + quiet `Run` & `Check Answer` actions + clean Terminal output on the right), plus a compact bottom action bar (`Reset` + `Next Exercise ->`).
  - **Mobile (`< 1024px`)**: Clean `Learn | Code` segmented switcher at the top so narrow screens never squeeze code and prose side by side.
- **Quiet Technical Scaffolding (`CppCodeEditor.jsx` & `JudgeServerBanner.jsx`)**:
  - Hid `JudgeServerBanner` completely when the C++ runner is healthy (showing only a quiet single-line `Reconnecting to C++ runner...` notice if offline) and hid advanced `+TRACE`/`+SIM_*` probe buttons in regular lessons (`showProbes = false`), keeping them exclusively inside the dedicated C++ Lab workbench.


---

## v10.0.0 Addendum — Four Dedicated Sem 3 Sprint 2 Learning Paths & DSA II C++ Story Visuals (`ui_agent`)

- **Course Switcher Subject Isolation (`App.jsx` & `SUBJECTS`)**:
  - Added four distinct Sprint 2 Case Study tracks (`S2 · SEPM (PetPal #64)`, `S2 · ML (Campaign #32)`, `S2 · AI (Refund #181)`, and `S2 · DSA II (String #148)`) directly inside the Course Switcher with compact responsive badges (`S2SE`, `S2ML`, `S2AI`, `S2DP`) so learners jump cleanly into the exact evaluation track they are revising.
- **Bespoke Sprint 2 Story Animations (`StoryIllustrations.jsx`)**:
  - Designed three semantic-token SVG animations matching the live C++17 Weighted Edit Distance exercises: `AnimWeightedFlip` (showing `(1,1,1)` vs `(1,1,5)` flipping `"cat" -> "cut"`), `AnimTwoRowSwap` (showing `prevRow`/`currRow` pointer O(1) swaps + asymmetric weight flip), and `AnimReplayCursor` (showing `working` string cursor staying put on `DELETE` vs stepping on `INSERT`).
- **Focused Chunk Splitting (`vite.config.js`)**:
  - Isolated all Sprint 2 curriculum modules inside a lazy-loaded `data-sprint2` Rollup chunk so initial DSA/Core bundles remain unaffected.

---

## Mentor chat upgrade — Mobile conversation and shared composer (`ui_agent`)

This addendum defines the chat layout for `MentorCompanion` and `MentorStudio`. Both surfaces show the same conversation for the active subject and share a composer and draft. Keep the existing Mentor personas, lesson context, reference cards, and learning actions within the conversation.

### Mobile layout and desktop continuity

- **While studying:** Use a 44–48px avatar launcher that snaps to either screen edge. Support dragging the launcher within safe viewport bounds and provide **Move to other side** and **Hide launcher** in an accessible menu. Treat the lesson header, quiz feedback (including **Got it**), dock, and spotlight callout as protected areas. Relocate the launcher when those areas change. If neither edge has room, use an in-flow **Mentor** action. Hiding the launcher preserves a compact, labeled **Mentor** restore action under the same placement rules. **Ask AI Mentor why** opens the conversation directly from feedback.
- **While chatting:** Below the existing `lg` breakpoint (1024px), open the companion as a full-width bottom sheet. Open at roughly 72% of the visible height with an expanded stop that fills the safe viewport. Drag by a dedicated grip and provide **Expand** / **Collapse** controls for the same stops. Keep **Back to lesson** in the header at both heights. Preserve lesson scroll and state under the sheet. If Mentor points at the lesson, collapse to the launcher so the highlighted control is usable.
- **While typing:** Use a header, one scrolling thread, and a pinned composer. Fit the sheet to the visible viewport as the keyboard and Safari chrome move. Use `--safe-top` at the expanded stop and respect the bottom and side safe areas without adding keyboard clearance twice. Enter a short-height layout with the sheet expanded and secondary header details hidden. Keep the textarea at 16px or larger and leave it unfocused on open so the keyboard appears only when requested.
- **Desktop:** Keep the existing 410px anchored, non-modal companion and the full Mentor Studio workspace. Give the Studio transcript and composer a centered reading column up to 680px wide. Reuse the same message order, draft, attachments, actions, and routing status when moving between surfaces. Keep persona, read-aloud, and reset controls in the header menu, with an explicit confirmation for clearing history.

### Conversation and visual system

- Use the live Warm Chalk / Quiet Graphite tokens in `src/styles.css`. Give the thread `--bg-canvas`, the opaque header and composer `--bg-surface`, and dividers `--border-soft`. Use `--bg-subtle` for learner prompts and `--text-main` for message text. Reserve `--cta-bg` / `--cta-text` for Send, `--focus-ring` for focus, and semantic tokens plus text/icons for warnings and errors. Use the existing 16px Studio card radius, 12px mobile gutters, an 8px control gap, and at least 44×44px touch targets. Use Bricolage Grotesque for copy and JetBrains Mono for code.
- Place learner turns on a compact, right-aligned surface up to 88% of the thread width. Let Mentor replies use the full reading lane with a small avatar and a role label. Wrap long prose and filenames. Keep wide code and tables scrollable inside their own blocks. Place references and navigation actions under the reply they belong to. Put up to three contextual suggestion chips in the empty state. Scroll to new content only when the learner is already at the end and show **Jump to latest** when they scroll back.

### Shared composer

Use a textarea that grows from one to four lines, a preview row above it when an image is attached, and a toolbar beneath it with **Add image** and **Dictate** on the left and **Send** on the right. Keep these controls visible at 320px. On touch keyboards, Return inserts a new line. On desktop, Enter sends and Shift+Enter inserts a new line, with composition input respected. Enable sending with text, an image, or both. Show **Thinking…** and **Stop response** during generation. Keep a failed turn visible with **Retry** and **Edit message**, including its attachment if it is still available.

| Input or state | Interaction and feedback |
| --- | --- |
| Voice input | Tap **Dictate** to start, show **Listening…** with **Stop dictation** and **Cancel**, then put the recognized text into the editable draft. Keep existing text and let the learner send explicitly. If voice is unavailable or permission is denied, explain it beside the mic and keep typing available. Label voice output **Read aloud** in settings. |
| Image input | Use the native photo/file picker, with paste or drop on desktop. Show each accepted image as a thumbnail with a filename and **Remove image**. Show file-specific reasons and **Choose another image** if a file fails validation or upload. Retain draft text during replacement. |
| Automatic model selection | Default each turn to **Auto** and keep model controls out of the learner toolbar. Route short text to a fast model, complex reasoning or debugging to a reasoning model, and image turns to a verified image-capable model based on the actual attachment. If image analysis is unavailable, explain it and offer **Retry** or **Remove image**. Send without the image only after the learner removes it. Keep the existing admin model override under advanced settings and surface the actual model in admin details. |

### Interaction checks

- Trap focus only in the mobile companion dialog. Set initial focus on its header, restore focus to the opener or restore action on close, and make Escape or Back dismiss the topmost Mentor surface first. Give icon buttons accessible names. Announce listening, upload, and generation states without reading each transcript update. Use short transitions with `--ease-studio` and immediate placement under reduced motion.
- Verify at 320px and 390px, at the 1024px transition, and in desktop Studio. On a physical iPhone in Safari and as an installed PWA, open the quiz feedback from the reported screen, drag and restore the launcher, then dictate, attach a screenshot, and type with the keyboard open. The feedback and primary lesson action must remain usable when chat is closed, and the composer must stay above the keyboard while chat is open. Check permission denial, failed image analysis, and draft continuity between the companion and Studio.

### Learner question notes for course audits

- **Mentor settings only.** Add an accessible **Share my questions for course improvement** switch, off by default. Helper text: “When on, course admins can review questions you send to Mentor and see which lesson you were on. This helps us improve lessons and explanations.” Apply the choice to future sends across both chat surfaces. Changing it leaves the chat and draft in place.
- **Admin → Overview & UX → Questions.** Add an admin-only view for reviewing saved learner questions. Filter by course, lesson, and date. Show newest first with the question, course and lesson, and date. On mobile, use stacked cards with wrapping text and an inline **Read full question** action for long entries. Include distinct empty and no-results states.
- **Audit scope.** Show the submitted question text with identifiers redacted, plus its course or lesson context and date. Keep account identifiers, attachments, recordings, Mentor replies, and conversation history out of question notes. Use the view to identify confusing explanations and gaps in course content.


## v10.5.0 Addendum — ML Fundamentals Journey Replacement (`ui_agent`)

- **Embedded ML Journey surface:** Render `MlPrep` natively inside AlgoLingo's centered studio canvas (`<div className="ml-prep ml-prep-embedded">`) whenever `subject === "ml"` and `tab === "learn"`, replacing the standalone top header and duplicate theme switch with AlgoLingo's shared shell.
- **Preserved editorial hierarchy & labs:** Keep every original visual artifact from `?study=ml` intact — the dotted residual regression `Plot` SVG, the two-day (`19 Dec` / `20 Dec`) `3 hr 15 min plan` with Roman numeral / completion badges, YouTube clip cards, monospace Python code blocks, the interactive `Matrix` spam-threshold Confusion Matrix lab (live slider + Precision/Recall/F1/Accuracy readout), and collapsible `<details>` active-recall checks.
- **Dark mode & narrow mobile ergonomics:** Ensure `.ml-prep-embedded` strips duplicate outer padding, gives `.ml-hero > div` `padding-right: 76px` at `<= 620px` so display titles never collide with the floating 65px `.ml-plot`, and styles `<dialog className="ml-sheet ml-confirm">` explicitly against `--bg-surface` / `--line` in both light and dark themes.


## v10.5.1 Addendum — Per-Module 4-Question Quizzes (`ui_agent`)

- **Inline `ModuleQuiz` card inside `Lesson`:** Render a self-contained `.ml-sheet.ml-modquiz` section directly beneath each module's study sheet and recall check (and above the bottom `Mark complete` / `Next module` controls), showing a compact 4-pill step bar (`1 2 3 4`), optional `Best X/4` badge, shuffled `A–D` option buttons, instant positive/negative semantic feedback (`.is-correct` / `.is-wrong`), an inline worked explanation callout, and a completion summary bar with `Retake quiz`.
- **Study Plan score indicator:** Surface `Quiz X/4` inside each module's row `<small>` line in `Hub` once attempted.
