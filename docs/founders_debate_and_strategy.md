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


---

## v6.0.0 Addendum — Rust C++17 Sandbox Backend vs. In-Browser WASM (`founders_agent`)

- **Systems Hacker ("Real Compiler + Real Sandboxing")**:
  - In-browser WASM C++ compilers weigh 40–100 MB, crawl on mobile Safari, and lack full C++17 STL/POSIX parity. A lightweight **Rust (`axum` + `tokio`) backend** driving native `g++`/`clang++` compiles user solutions in `< 250 ms`, enforces strict POSIX `rlimit` + process-group `SIGKILL` timeouts + static header/syscall sanitization, and feeds structured JSON simulation events back to the browser.
- **Consumer Growth Strategist ("Zero Friction Deployment")**:
  - Pairing a standalone `server/cpp-lab-rs/` binary + `Dockerfile` + `docker-compose.yml` with Vite proxy dev mode and a runtime-configurable custom backend URL (`VITE_CPP_LAB_API_URL` + UI URL override) lets the static frontend stay deployable anywhere while plugging straight into the user's custom domain and VPS/container host.
- **P0 Executive Mandate**:
  1. Replace all 11 DSA module boss quizzes (`u0-boss`–`u10-boss`) with authentic C++17 coding bosses + add 4 multi-module checkpoints (`cap-dsa1-12`, `cap-dsa1-34`, `cap-dsa2-67`, `cap-dsa2-89`).
  2. Upgrade all 100 problems in Code 100 (`50 HR + 50 LC`) to real compile-and-judge LeetCode-style execution with live sample/hidden test cases while preserving Hints 1–3.
  3. Ship editable live C++17 simulation programs (`C++ Lab`) compiled and traced end-to-end by Rust.


---

## v6.1.0 Addendum — Full 15-DS Curriculum Completeness & Naming Polish (`founders_agent`)

- **Systems Hacker**: "Students who only learn Arrays/Lists/Trees get blindsided in interviews and systems work by `Deque`, `Hash Set`, `Trie`, `Union-Find`, `Bloom Filter`, and `LRU Cache`. Closing all 15 data structures inside one unified C++17 curriculum + coding boss (`u11-boss`) + Union-Find capstone (`cap-dsa2-1011`) turns AlgoLingo into a complete DS workbench."
- **Consumer Growth Strategist**: "Cleaning up cluttered `Unit X · Module Y:` prefixes and organizing the track pills (`00 · Kickstart`, `Part 1 · Core DS`, `Part 2 · Advanced & Systems`) makes the curriculum immediately scannable."
- **P0 Mandate**: Deliver dedicated interactive labs, plain-English stories, C++17 STL blueprints, live simulation presets, and compiled Rust judge challenges across all 15 data structures with zero regressions.


---

## v7.0.0 Addendum — Email-Allowlisted NVIDIA NIM Proxy & Hardened Sandbox Moat (`founders_agent`)

- **Commercial Growth Strategist ("Pre-Billing Access Gate + Steepness Fix")**:
  - Beginners quit platforms that feel like dry reference manuals or throw them into LeetCode Medium cold. Making AlgoLingo feel like a patient human mentor—explaining *why* each data structure exists, *how* everything connects, and giving Socratic AI nudges—directly unlocks beginner completion and LeetCode readiness.
  - Keeping the NVIDIA NIM API key server-side and gating `/api/ai/chat` by an admin-managed **Email Allowlist** (`authorized_users.json`) protects API budget immediately while preparing user records (`plan`, `active`, `requests_count`) for future Stripe/Razorpay billing.
- **Systems Hacker ("Zero-Trust C++ Sandbox & Secret Isolation")**:
  - A public C++ compiler backend running alongside an AI API key MUST assume untrusted input tries to exfiltrate `NVIDIA_NIM_API_KEY` or abuse processes/files/network. Moving to **multi-layer isolation** (`validate_source` comment-stripped static scanner + strict STL `<header>` allowlist, `cmd.env_clear()` on compiler & binary, per-job `run/` `cwd`, anti-template-bomb compiler flags, macOS Seatbelt `sandbox-exec` / Linux `PR_SET_NO_NEW_PRIVS` + `RLIMIT_AS/NPROC/FSIZE`, and per-IP rate limiting) guarantees arbitrary user C++ code cannot read `.env`, touch `/etc/passwd`, fork, or reach the network.
- **P0 Executive Mandate**:
  1. Harden `server/cpp-lab-rs` against source-level, filesystem, env-var, network, and fork/bomb exploits without breaking any of the `21` Boss/Capstone tasks or `14` Simulation presets.
  2. Proxy NVIDIA NIM exclusively through Rust `/api/ai/chat` gated by authorized emails managed via `/api/admin/*` and `AdminDashboard.jsx`.
  3. Overhaul onboarding, Journey, Lessons, Visualizers, Bosses, C++ Sandbox, and Code 100 into a single guided, plain-English mentored flow to LeetCode mastery.


---

## v7.1.0 Addendum — Closing Email Spoofing & Hardening Auth Moat (`founders_agent`)

- **Systems Security Mandate ("Identity Must Never Come from Client JSON")**:
  - Previously, checking `?email=` or trusting `req.email` meant anyone inspecting network calls could spoof an allowlisted email to invoke the paid NVIDIA NIM key or surface client-side admin UI (`localStorage` email edit).
  - Moving identity into Rust **Argon2id + SHA-256-hashed opaque session cookies (`HttpOnly; SameSite=Lax`)** ensures **zero trust in client claims**: `/api/ai/access`, `/api/ai/chat`, `/api/auth/progress`, and `/api/admin/*` derive `email` and `role` strictly from verified server sessions.
- **Commercial Growth Strategist ("Friction-Light Onboarding + Billing Readiness")**:
  - Keeping passwordless guest exploration intact avoids onboarding drop-off, while real accounts give learners cross-device progress snapshots (`/api/auth/progress` + Firestore) and establish the verified user identity needed before adding Stripe/Razorpay subscriptions.


---

## v8.0.0 Addendum — Embodied Agentic Mentor & Defense-in-Depth Moat (`founders_agent`)

- **Systems Hacker Position ("Capabilities Without Blast Radius")**:
  - Letting an LLM call arbitrary UI actions without a Rust-enforced security boundary invites prompt injection via user input or poisoned flashcards (`role: "tool"` data). Enforcing the exact 16-tool allowlist and prompt firewall in Rust (`prompt_guard.rs`) *plus* strict parameter/budget guards in React (`mentorGuard.js`) keeps `admin`, account security, destructive resets, and external redirects physically unreachable by the model.
- **Commercial Strategist Position ("Tangible Differentiation Over Wrapper Chatbots")**:
  - Generic "Ask AI" drawers feel like bolted-on ChatGPT clones. An embodied Mentor Avatar (`Byte`, `Nova`, `Rex`) that opens interactive Visual Labs, preloads C++ Sandbox traces, summons Unit Guidebooks, and quizzes weaknesses makes AlgoLingo feel like a living CS studio — and its transparent Safety Shield directly demonstrates the exact CO5 prompt-defense concepts taught in the AI Tools course.
- **Locked Priority Mandate**:
  - **P0**: 16 website-control & reference tools, embodied floating Avatar + Mentor Studio Stage-First UI, Rust `prompt_guard.rs` firewall + client `mentorGuard.js` validator, live E2E & UI QA.
  - **P1**: Optional browser speech readout (off by default) & persona switcher (`Byte`/`Nova`/`Rex`).
  - **P2**: Future server-side tool execution telemetry & adaptive weekly study plans.


---

## v8.1.0 Addendum — From "Sidecar Chatbot" to Native Interactive Co-Pilot (`founders_agent`)

- **Commercial Product Strategist ("Stop Looking Like a Widget, Act Like a Tutor Next to You")**:
  - Even with custom navigation tools, surfacing tool names (`Running open_visualizer...`), model jargon (`NVIDIA NIM`), or internal reasoning traces immediately breaks immersion and makes the product feel like an unfinished developer demo.
  - Letting the user—and the mentor—pause/step *every* story animation and literally point at buttons/diagrams transforms AlgoLingo into a co-piloted visual classroom that no static chatbot wrapper can match.
- **Systems & Security Hacker ("Allowlist Data Targets, Never Arbitrary DOM Selectors")**:
  - Giving an AI model `clickSelector("#foo")` or raw CSS querying would invite UI tampering and brittle breakage. Locking `point_to_element` and `click_ui_control` to **explicit Rust + JS enums (`ALLOWED_UI_TARGETS` / `ALLOWED_CLICK_TARGETS`)** anchored via safe `data-mentor-target="..."` attributes gives pixel-accurate guidance with zero clickjacking or privilege blast radius.
- **Locked P0 Mandate (`v8.1.0`)**:
  - Eliminate reasoning/tool/infra jargon leakage across Rust sanitizer + React UI; ship Play/Pause/Step transport on all Story Animations + unified `animationBus.js`; ship `point_to_element`, `control_animation`, `click_ui_control` + `MentorPointerOverlay.jsx` + inline `VizShell` mentor controls.


---

## v8.2.0 Addendum — First-Party Bounded Telemetry vs. Bloated Trackers (`founders_agent`)

- **Product & Growth Strategist ("See Where Learners Hesitate Without Spyware Scripts")**:
  - Installing Hotjar/FullStory adds heavy 3rd-party JS, cookie-banner friction, and external data sharing over students' code editors. Shipping **first-party UX heatmaps** built directly into our Rust backend shows exact cursor dwell zones, dead clicks on misleading cards, rage clicks, scroll depth drop-offs, and device splits right inside AlgoLingo's Admin Studio.
- **Systems Hacker ("Quantize at Ingestion So Storage Stays Bounded Forever")**:
  - Logging raw `pointermove` JSON forever would fill disk inside `/app/data`. Quantizing normalized `(0..1000, 0..1000)` coordinates into **`48 x 32` spatial weight buckets** per `(screen, device)` on ingest caps memory and `DATA_DIR/ux_analytics.json` at `< 500 KB` with O(1) aggregation and zero container bloat (`read_only: true` friendly).
- **Locked P0 Mandate (`v8.2.0`)**:
  - Rust `analytics.rs` + `/api/analytics/ingest` + admin-only `/api/admin/analytics` (`GET`/`DELETE`), passive throttled `uxTracker.js`, refactored 4-tab wide Admin Studio, and Canvas Gaussian KDE Cursor & Click Heatmaps.


---

## v8.3.0 Addendum — Visual Credibility Gate Across Every Animator (`founders_agent`)

- **Commercial Product Strategist ("Visuals Are Our Trust Anchor")**:
  - Beginners pick AlgoLingo because animations make hard invariants obvious in five seconds. When Container With Most Water spills past its walls, Bloom Filter's "Absent" test triggers a False Positive, or story SVGs spit console errors, learners immediately doubt the curriculum itself. Fixing every single visualizer and story beat protects our core product moat.
- **Systems Hacker ("Eliminate State Mutation & Uninitialized SVG Motion")**:
  - Enforce architectural hygiene across all 26 Visual Labs + 47 Story Scenes: zero Framer Motion SVG `Expected length, "undefined"` attribute writes, zero in-place render mutations on tree objects, zero React `key={idx}` list shifting bugs, and automated multi-viewport Playwright screenshot inspection before sign-off.
- **Locked P0 Mandate (`v8.3.0`)**:
  - Container With Most Water SVG rewrite + Circular Kadane + Stack/Queue/Deque keys + AdvLinkedList + BST/AVL/Heap + Hashing/Graph/Bellman-Ford + Trie/UnionFind/Bloom + CppGlance/Sem3/PlacePredict/LRU/Math + all 47 Story Animations, verified live on `https://learn.neels.live`.


---

## v9.0.0 Addendum — Subtractive Product Clarity vs. EdTech Clutter (`founders_agent`)

- **Commercial Product Strategist ("Codédex Wins Because Learners Finish Their First Run in 30 Seconds")**:
  - Every extra rail widget, milestone chest, study banner, and multi-tab probe button steals attention from the only habit that creates retention: reading a clear story, editing a few lines of real C++, clicking **Run / Check Answer**, and smiling when it turns green.
  - Aligning all **35 core lessons** with Codédex's gentle side-by-side pedagogy makes AlgoLingo effortless for complete beginners while reserving deep Boss Challenges and HR/LC interview drills for learners who want more.
- **Systems & Quality Hacker ("Zero Backend Changes — Full Rust Judge Reuse Across All 35 Lessons")**:
  - Reusing the existing sandboxed `POST /api/cpp/judge` engine (`function` + `stdin_stdout` + `class_ops` harnesses with strict CPU/memory/process limits) gives every beginner lesson real compiled g++ C++17 execution and exact test feedback with zero new runtime surface area.
- **Locked P0 Mandate (`v9.0.0`)**:
  - Declutter `App.jsx` / `LearningPath.jsx` / `JudgeServerBanner.jsx` / `CppCodeEditor.jsx`; ship all **35 unified exercises** (`src/data/codedexExercises.js`); smooth `cppBossLabs.js` + `StoryIllustrations.jsx`; ship `CodedexLessonView.jsx` + cleaner `LessonRunner`, `BossCodingLabRunner`, and `CodingPracticeArena`; pass **35/35 live judge checks** + multi-viewport Playwright UI QA.


---

## v10.0.0 Addendum — Four Dedicated Subject Tracks vs. One Monolithic Crash Course (`founders_agent`)

- **Commercial Product Strategist ("Teach Each Subject Deeply from Page 0, Not One Rushed Summary")**:
  - Merging 4 separate exams (`SEPM`, `ML`, `AI Prompting`, `DSA II`) into 1 generic track blurs spaced-repetition flashcard queues, mixes unrelated MCQs during timed drills, and skips foundational ground-zero concepts needed to reason under viva pressure.
  - Giving each Sprint 2 case study its own full 4-unit course mirrors `PlacePredict` and `LRU Cache`, giving each subject its own 20-card SM-2 deck, 20-question viva bank, 8-item mixed blitz, unit guidebooks, and (for DSA II) live compiled C++17 Codédex coding & debugging lessons.
- **Systems Hacker ("Strict Read-Only Boundary & Shared Infrastructure Reuse")**:
  - Author clean ES modules inside `src/data/sprint2/*.js` strictly sourced from `/Users/ns/code/final-sem3-sprint2/` without modifying a single byte in the external deliverables folder or touching `src/data/lruCurriculum.js`.
- **Locked P0 Mandate (`v10.0.0`)**:
  - Ship `sepmPetPalCurriculum.js`, `mlCampaignCurriculum.js`, `aiRefundCurriculum.js`, `dsa2StringTransformCurriculum.js`, 3 live C++17 exercises (`s2-dsa2-u2-code`, `s2-dsa2-u3-code`, `s2-dsa2-u3-debug`), 3 bespoke SVG animations, full `sem3Loader`/`App`/`LearningPath`/`mentorGuard` wiring, verified via `3/3` `/api/cpp/judge`, `bun run build`, and Playwright screenshots.

---

## Mentor Chat Upgrade — Mobile UX, Voice, Images, and Model Routing (`founders_agent`)

- **Systems Co-Founder:** Keep routing inside the existing authenticated Mentor gateway. Images and advanced reasoning can raise cost, latency, and exposure of student data. Limit routing to approved models and enforce the existing Mentor tool permissions on every route.
- **Product Co-Founder:** A learner should be able to ask about a quiz or screenshot without losing their place or choosing a model. Keep the launcher movable, hideable, and easy to restore. Give chat a readable thread, a composer that stays visible above the keyboard, and clear send and retry states.
- **Decision:** Ship text, voice dictation, and image input together. Use the lowest-cost approved model that fits the turn, and disclose where voice or images are processed before sharing them.

### Release priorities

- **P0 — Core experience and guardrails.** Keep the launcher clear of lesson actions. Let learners start and stop dictation, edit the transcript, and send it explicitly. Preview and remove an image before sending, strip metadata, and enforce file type and size limits. Keep raw audio and images out of persistent chat history, logs, and analytics. Route routine text to a fast model, complex debugging or proofs to a reasoning model within budget, and attached images to a verified vision model. Cap context, output, and per-user spend. If the microphone is denied or unsupported, keep typing available. If vision is unavailable, offer to continue with pasted text or a description. On timeouts or rate limits, preserve the draft and offer retry without silently resending or switching providers. Check the flow on a physical iPhone in Safari and the installed app before release.
- **P1 — Tune quality and cost.** Review routing against representative tutoring prompts. Track aggregate latency, failures, and cost per successful answer by route without collecting chat content. Use the results to tune escalation and budgets.
- **P2 — Expand when demand and cost justify it.** Evaluate hands-free conversation and multiple images per turn after the core flows meet reliability, privacy, and cost goals.

---

## Learner Question Notes for Course Audits (`founders_agent`)

- **Product Co-Founder** proposes collecting questions learners choose to share, grouped by lesson, so reviewers can spot confusing explanations and missing examples.
- **Systems Co-Founder** points out that even one question can contain personal details. Let learners review and edit a short note before each share, and collect only the note and the course or lesson reference.
- **Decision** — Use shared notes solely for internal UX audits and course improvement. Exclude them from learner profiling and model training.

### Release priorities

- **P0 — Voluntary sharing.** Keep sharing off by default. After a question is sent, offer a separate **Share for course improvement** action that explains who can read the note, why, and for how long. Save only the approved text, course or lesson ID, and expiry in a small first-party database. Exclude transcripts, uploads, audio, AI replies, and learner identifiers. Restrict review to authorized auditors, give the learner a private deletion link, and expire notes after 90 days.
- **P1 — Review recurring gaps.** Group notes by lesson and theme, then turn repeated questions into concrete edits to explanations, examples, or quiz feedback. Keep learner wording out of shared audit reports.
- **P2 — Check whether revisions help.** Compare recurring themes after a course update using aggregate counts, recognizing that voluntary submissions reflect only the learners who chose to share.


## v10.5.0 Addendum — ML Fundamentals Journey Replacement (`founders_agent`)

- **Product Co-Founder:** The standalone `?study=ml` page proved a much sharper exam-prep loop (time-boxed 2-day plan, 13 vetted short clips, concise notes, interactive confusion-matrix lab, and 3 tiered 20-question mocks with answer keys and targeted missed-question retry) than the previous verbose 5-unit generic `ml` tree. Replacing the old `ml` journey outright removes redundant maintenance and gives learners one coherent path.
- **Systems Co-Founder:** Keep `mlReview.js` and `mlPapers.js` as the single source of truth via a thin adapter (`mlFundamentalsAdapter.js`), so AlgoLingo's Syllabus Quiz (`60` questions), SM-2 flashcards (`27` cards across 3 decks), 9 Unit Guidebooks, and Mixed Drill stay 100% derived from `?study=ml` with zero duplicated content arrays.
- **Mandate:** Replace `ml` completely while keeping `s2_ml` (Sprint 2 Campaign Predictor #32 case study) intact as its own separate project course.


## v10.5.1 Addendum — Per-Module 4-Question Quizzes (`founders_agent`)

- **Closing the recall gap:** A single `<details>` check per module was easy to skim past. Putting 4 low-friction, immediately explained questions inside each module turns reading into verified comprehension without pulling questions from the 3 × 20 mock bank.
