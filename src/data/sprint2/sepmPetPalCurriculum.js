/**
 * Sem 3 Sprint 2 — SEPM & PetPal (Case Study #64)
 * Ground-Zero Subject Foundations -> Requirements, UML, PERT/CPM, QA, RMMM & 20-Mark Viva Defense.
 * Source: /Users/ns/code/final-sem3-sprint2/sepm-petpal/
 */

const mkStory = (title, character, body, visual) => ({
  kind: "story",
  badge: "Step 1 · Plain-English Intuition",
  title,
  character,
  body,
  visual,
});

const mkSteps = (title, character, steps, quickCheck) => ({
  kind: "steps",
  badge: "Step 2 · Terms & Rules Decoded",
  title,
  character,
  steps,
  quickCheck,
});

const mkCode = (title, character, lines) => ({
  kind: "code",
  badge: "Step 3 · Spec & Formulas Line-by-Line",
  title,
  character,
  lines,
});

export const S2_SEPM_COURSE = {
  id: "s2_sepm",
  title: "S2 · SEPM (PetPal #64)",
  subtitle: "From zero-jargon SDLC, SRS, UML, PERT/CPM & Testing to defending PetPal (5 clinics, ₹8L cap) in viva",
  badge: "S2SE",
  credits: "Sprint 2 Case #64 · 20-Mark Viva Ready",
  langTag: "SEPM · UML · QA · Risk",
  units: [
    /* ───────────────── UNIT 1: SEPM FROM GROUND ZERO ───────────────── */
    {
      id: "s2se_u1",
      unitNum: 1,
      co: "Unit 1 · Ground Zero",
      title: "Unit 1 · SEPM From Ground Zero",
      subtitle: "What Software Engineering actually means, SDLC models, FR vs NFR, MoSCoW & Cohesion/Coupling",
      guidebook: {
        overview:
          "Software Engineering isn't typing random code—it is the disciplined craft of turning messy real-world wishes into reliable software on time and inside budget. Before touching code, you lock WHAT the app does (Functional Requirements), HOW WELL it must behave (measurable NFRs), and clean module boundaries (High Cohesion + Loose Coupling).",
        keyPoints: [
          "Software vs Cars: Cars wear out mechanically (bathtub curve); software never rusts physically, yet fixing one bug often breaks another feature (regression / deterioration curve).",
          "5 SDLC Models: Waterfall (fixed rules), Incremental (ship core first, add rooms later), Prototype (cheap cardboard mockup), Spiral (add explicit risk checks every loop), Agile/Scrum (1–4 week sprint feedback).",
          "FR vs NFR + MoSCoW: FR = feature ('Book 20-min slot'); NFR = measurable quality rule ('<= 1.5s p95 at 150 users', NEVER vague 'fast'). MoSCoW ranks Must / Should / Could / Won't.",
          "High Cohesion (one focused job per module, like a fork drawer) + Loose Coupling (modules talk over clean interfaces/events so changing A doesn't break B).",
        ],
        blueprintLabel: "Ground-Zero SEPM Cheat Formulas",
        blueprintCode: `// 1. Functional (WHAT) vs Non-Functional (Measurable HOW WELL)
FR-02: "Customer books a 20-minute vaccine slot with atomic slot lock."
NFR-07: "Slot search responds in <= 1.5s (p95) under 150 concurrent users." // testable!

// 2. Design Quality Mantra
HighCohesion("VaccinationRecord owns nextDueDate() only")
LooseCoupling("Appointment emits events -> ReminderJob & Dashboard listen independently")`,
        comparisonTable: {
          headers: ["Term", "Everyday Analogy", "Why Examiners Ask It"],
          rows: [
            ["Waterfall vs Agile", "Printed wedding card vs weekly dinner tasting", "Pick Waterfall when rules never change; Agile when users clarify needs weekly"],
            ["Functional vs NFR", "Phone calls someone vs battery lasts >= 18 hours", "Proves you write testable metrics instead of vague adjectives like 'fast'"],
            ["High Cohesion", "Kitchen knife drawer holds knives only", "Makes classes easy to name, read, and unit-test"],
            ["Loose Coupling", "TV remote talks over infrared, not soldered wires", "Lets you swap WhatsApp providers without rewriting clinic dashboards"],
          ],
        },
        labProblems: [
          "Explain why changing a working app introduces new bugs (software deterioration vs hardware wear).",
          "Rewrite 'The dashboard should be super secure and fast' into two real IEEE 830 NFRs.",
          "Explain High Cohesion and Loose Coupling in 20 seconds using a restaurant analogy.",
        ],
      },
      lessons: [
        {
          id: "s2se-u1-l1",
          title: "What Is SEPM & Why Pick the Right SDLC Model?",
          subtitle: "Zero prerequisites: why software rots differently, plus Waterfall, Incremental, Prototype, Spiral & Agile",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Building Software Like a Real Clinic, Not a Lego Dump",
            zeroPrereqTag: "Ground Zero",
            cards: [
              mkStory(
                "Why jumping straight into code usually fails",
                "byte",
                [
                  "Imagine renovating five pet clinics with zero floor plan. Halfway through wiring lights, someone asks for an online store and a second floor. Money runs out and nothing opens on time!",
                  "Unlike physical bricks, software doesn't rust on a shelf—instead, rushed updates introduce side-effect bugs (called the software deterioration / regression curve).",
                  "Software Engineering & Project Management (SEPM) gives you a calm roadmap called the SDLC (Software Development Life Cycle): understand the problem -> sign specs -> design blueprints -> build -> test -> maintain.",
                ],
                {
                  type: "compare",
                  left: { label: "Cowboy Coding", value: "Rework Chaos", sub: "Hidden wishes trigger late rewrites & overruns" },
                  right: { label: "SEPM Discipline", value: "Signed Plan", sub: "Requirements, blueprints & risk checks first" },
                  caption: "Fixing a misunderstanding on paper costs ~100x less than rewriting database code after launch.",
                }
              ),
              mkSteps(
                "Every SDLC model decoded in plain English",
                "nova",
                [
                  "Waterfall (Relay Race): Finish all requirements, then design, then code, then test. Great ONLY when requirements never change (e.g. tax law).",
                  "Incremental (Build House Core First): Ship essentials (booking + booster tracker) in Release 1, then add Phase 2 extras later once core is proven.",
                  "Prototype (Cardboard Mockup): Build a quick clickable screen first so unsure users point out missing buttons before real database work begins.",
                  "Spiral (Risk-First Loops): Before every expansion loop, ask: 'What could go wrong with cost, privacy, or deadlines?' PetPal uses Spiral/Iterative thinking around risk.",
                  "Agile / Scrum (Weekly Tasting): Work in 1–4 week sprints, demo real software every sprint, and adapt early using Product Backlog + Sprint Backlog + Burndown Chart.",
                ],
                {
                  prompt: "A bank's regulatory calculation rules are 100% locked from Day 1, while a clinic needs users reacting to early screens quickly. Which pairing fits best?",
                  options: [
                    "Waterfall for locked rules; Incremental/Agile for evolving user workflows",
                    "Agile with zero docs for banking law; Waterfall with no demos for startups",
                  ],
                  answer: "Waterfall for locked rules; Incremental/Agile for evolving user workflows",
                  explain: "SEPM never picks a model because it sounds trendy—match certainty level to SDLC flexibility!",
                }
              ),
              mkCode("SDLC terms & viva triggers decoded", "rex", [
                ["SDLC Phases", "1. Communication/Requirements -> 2. Planning -> 3. Modeling (UML) -> 4. Construction (Code + Test) -> 5. Deployment."],
                ["Software Deterioration Curve", "Actual curve spikes upward whenever hasty patches break unrelated code—unlike ideal bathtub curves."],
                ["PetPal Process Fit (Phase 1)", "Incremental Delivery + Risk-Gated Checkpoints: launch Core bookings first inside ₹8L cap; defer Store to Phase 2."],
                ["Scrum Artifacts (Exam Favorite)", "Product Backlog (master wishlist) -> Sprint Backlog (this 2-wk goal) -> Sprint Burndown Chart (hours left)."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Pick an SDLC model based on how clear and stable requirements are: Waterfall for frozen specs, Iterative/Incremental/Agile when users learn by seeing real builds.",
            invariant: "Never code big systems before agreeing on scope, risks, and release slices.",
            time: "5 min read",
            space: "SEPM Mod I",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does adding hasty features mid-project cause the software deterioration curve to spike instead of stay flat?",
              options: [
                "Each unplanned patch risks side-effect regression bugs in other modules",
                "CPUs slow down after 100 compiles",
                "Git deletes old unit tests automatically",
                "HTML tags lose color after 6 months",
              ],
              answer: "Each unplanned patch risks side-effect regression bugs in other modules",
              explain: "Software doesn't physically decay—complex, un-tested changes introduce new side-effect defects.",
            },
            {
              type: "matchpairs",
              prompt: "Match each SDLC model to its real-world analogy:",
              pairs: [
                ["Waterfall", "Printed manual once rules are frozen"],
                ["Incremental", "Move into kitchen & bedroom first, build patio next"],
                ["Prototype", "Cardboard mockup to test button layout early"],
                ["Spiral", "Iterative cycles anchored by formal risk checks"],
              ],
              explain: "Knowing when NOT to use Waterfall is one of the top SEPM exam checks.",
            },
            {
              type: "truefalse",
              prompt: "In Agile Scrum, a Sprint Backlog is the entire 2-year wishlist of every stakeholder idea across the company.",
              answer: false,
              explain: "The Product Backlog holds all prioritized items; the Sprint Backlog holds only the subset committed for the current 1–4 week Sprint.",
            },
            {
              type: "predict",
              prompt: "A client asks for an unapproved e-commerce store halfway through building a clinic booster app under a tight budget cap. Which SEPM mindset protects launch?",
              options: [
                "Incremental + formal Change Control: evaluate cost/schedule impact first and defer Store to Phase 2",
                "Say yes quietly and hope testing finishes faster",
                "Switch to Prototype mode and erase database schemas",
                "Skip requirements documentation entirely",
              ],
              answer: "Incremental + formal Change Control: evaluate cost/schedule impact first and defer Store to Phase 2",
              explain: "Saying 'yes' without budget/timeline adjustment guarantees Scope Creep and budget breach.",
            },
          ],
        },
        {
          id: "s2se-u1-l2",
          title: "Requirements 101: FR vs NFR, MoSCoW & Elicitation",
          subtitle: "Write IEEE 830 specs that developers and testers actually agree on (never write 'system shall be fast'!)",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Turning Vague Wishes into Testable Contracts",
            zeroPrereqTag: "Ground Zero",
            cards: [
              mkStory(
                "Why 'make the app fast and user-friendly' fails every audit",
                "byte",
                [
                  "Suppose you tell a baker: 'Make a fast, impressive cake.' You meant chocolate in 2 hours; they thought fruitcake in 4 days. Who is right? Both—because nobody wrote numbers!",
                  "In SEPM (IEEE 830 SRS), we split requirements cleanly into Functional Requirements (WHAT buttons/actions exist) and Non-Functional Requirements (measurable HOW WELL: speed, uptime, security, privacy).",
                  "Then we tag everything with MoSCoW so when time runs tight, nobody argues over what gets shipped first vs deferred.",
                ],
                {
                  type: "compare",
                  left: { label: "Bad Vague Spec", value: "'App stays fast'", sub: "Untestable—dev calls 8 seconds 'fast'!" },
                  right: { label: "Measurable NFR", value: "p95 <= 1.5s @ 150u", sub: "Load test PASSES or FAILS objectively" },
                  caption: "Rule of thumb: if QA cannot write a Pass/Fail test number against an NFR, rewrite it!",
                }
              ),
              mkSteps(
                "FR, NFR, MoSCoW & Elicitation Toolkit",
                "nova",
                [
                  "Functional Requirement (FR): Describes a system action or workflow (e.g. 'FR-02: Reserve a 20-minute appointment slot without double-booking').",
                  "Non-Functional Requirement (NFR): Constrains performance, availability, auditability, or privacy WITH UNITS (ms, %, concurrency count, bytes).",
                  "MoSCoW Prioritization: Must-have (non-negotiable for Day 1), Should-have (important workaround exists), Could-have (nice polish), Won't-have (explicitly out for v1.0).",
                  "Elicitation Techniques: Document Analysis (inspect real paper logs/spreadsheets first) + Facilitated Stakeholder Workshop (get opposing groups aligned in one room).",
                  "Requirements Traceability Matrix (RTM): Spreadsheet linking Business Goal -> FR/NFR ID -> Design Component -> Test Case ID so zero requirements get forgotten.",
                ],
                {
                  prompt: "Which requirement is a valid Non-Functional Requirement (NFR) under IEEE 830?",
                  options: [
                    "Reminder cron dispatches >= 99.0% of eligible messages within +-15 min of 09:00 IST (NFR-03)",
                    "The receptionist should really enjoy clicking the notification screen",
                  ],
                  answer: "Reminder cron dispatches >= 99.0% of eligible messages within +-15 min of 09:00 IST (NFR-03)",
                  explain: "NFR-03 gives exact verifiable numbers (>= 99.0%, +-15 min of 09:00 IST).",
                }
              ),
              mkCode("Spot bad requirements like a senior PM", "rex", [
                ["BUGGY SRS: 'System shall have high security & zero bugs.'", "Too vague! Cannot test or sign off objectively."],
                ["CLEAN NFR-01: 'Store 0 clinical notes; isolate clinic view by clinic_branch_id.'", "Exact schema/privacy rule verified by negative API test TC-18."],
                ["CLEAN NFR-07: 'Slot lookup <= 1.5s p95 for 150 concurrent users.'", "Exact latency percentile and user load."],
                ["MoSCoW W-01 / W-02 (Won't in v1.0)", "Explicitly listing Won't items (clinical EHR notes & Pet-Food Store) kills scope creep early."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Requirements Engineering splits WHAT (FRs) from measurable HOW WELL (NFRs), prioritizes via MoSCoW, and traces every ID to tests in an RTM.",
            invariant: "Every NFR must include a measurable threshold + test condition.",
            time: "5 min read",
            space: "SEPM Mod II",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the line in this draft SRS snippet that violates IEEE 830 NFR testability rules:",
              lines: [
                "FR-01: Pet owner logs in with OTP verified on mobile.",
                "NFR-02: System sends T-14/T-3/T-0 reminders at 09:00 IST (+-15 min).",
                "NFR-04: clinic dashboard should load super fast and look modern.",
                "W-01 (Won't): Clinical diagnosis notes remain inside legacy EHR.",
              ],
              bugLine: 2,
              explain: "'Super fast and look modern' has no measurable latency or browser criteria—use a concrete p95 threshold like <= 1.5s!",
            },
            {
              type: "matchpairs",
              prompt: "Match each letter of MoSCoW to its real project meaning:",
              pairs: [
                ["M — Must Have", "Launch blocks if missing (core MVP contract)"],
                ["S — Should Have", "High value, short manual workaround exists"],
                ["C — Could Have", "Included only if schedule buffer remains"],
                ["W — Won't Have (v1)", "Explicitly excluded to guard budget & scope"],
              ],
              explain: "Explicit 'W' tags protect teams when stakeholders assume extra features are free.",
            },
            {
              type: "truefalse",
              prompt: "A Requirements Traceability Matrix (RTM) connects each business objective -> SRS requirement -> test case so nothing is built or skipped silently.",
              answer: true,
              explain: "An RTM proves 100% coverage during SRS audits and viva defense.",
            },
            {
              type: "mcq",
              prompt: "Why do senior engineers combine Document Analysis (paper forms/CSVs) with a Stakeholder Workshop during elicitation?",
              options: [
                "Paper logs reveal hidden real-world edge cases, while the workshop resolves priority conflicts across teams",
                "So developers never have to talk to end users at all",
                "To inflate page count for the final report",
                "Because UML diagrams cannot be drawn after interviews",
              ],
              answer: "Paper logs reveal hidden real-world edge cases, while the workshop resolves priority conflicts across teams",
              explain: "Users forget rare exceptions in interviews; inspecting paper cards + logs surfaces truth, then workshops lock agreements.",
            },
          ],
        },
        {
          id: "s2se-u1-l3",
          title: "Good Design Architecture: High Cohesion & Loose Coupling",
          subtitle: "Why messy spaghetti code breaks everything at 9 AM—and how Event Buses keep modules independent",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "modularity",
          fromScratch: {
            conceptTitle: "Keep Every Drawer Organized and Wires Un-Tangled",
            zeroPrereqTag: "Ground Zero",
            cards: [
              mkStory(
                "The Restaurant Ticket Rail Analogy",
                "byte",
                [
                  "In a chaotic kitchen, every time a cashier rings up a customer, they run behind the stove to yell at the chef. If the cashier sneezes, cooking stops!",
                  "Good architecture gives each station ONE clear job (High Cohesion: Chef cooks, Cashier bills) and lets them communicate via a shared ticket rail (Loose Coupling).",
                  "If you swap the paper ticket printer or change dashboard charts later, the reminder service keeps humming untouched!",
                ],
                {
                  type: "compare",
                  left: { label: "Tightly Coupled", value: "Spaghetti Calls", sub: "CSV export bug crashes 09:00 reminder SMS!" },
                  right: { label: "DomainEventBus", value: "Loose Coupling", sub: "Services subscribe to clean domain events" },
                  caption: "Goal of modular design: Maximize Cohesion inside each class, Minimize Coupling between modules.",
                }
              ),
              mkSteps(
                "How High Cohesion & Loose Coupling look in real code",
                "nova",
                [
                  "Cohesion asks: 'Do everything inside this one class belong together?' High Cohesion = VaccinationRecord computes nextDueDate(), PaymentTransaction handles UPI receipts only.",
                  "Bad Low Cohesion example: A 'God class' BookingAndSmsAndExportManager that calculates booster dates, formats CSVs, AND retries WhatsApp APIs in one 900-line file.",
                  "Coupling asks: 'How heavily does Module A depend on Module B's internal code?' Tight Coupling means changing Dashboard breaks ReminderJob.",
                  "PetPal's Solution: Appointment emits Domain Events (`AppointmentConfirmed`, `AppointmentCompleted`) onto `DomainEventBus`. ReminderJob & DashboardProjection listen independently with 0 shared imports.",
                ],
                {
                  prompt: "If you replace your SMS vendor SDK in `ReminderJob`, how many lines of code inside `DashboardProjection` should need editing?",
                  options: [
                    "0 lines — they are loosely coupled through DomainEventBus",
                    "Every SQL query in the clinic KPI report must be rewritten",
                  ],
                  answer: "0 lines — they are loosely coupled through DomainEventBus",
                  explain: "Loose coupling isolates vendor APIs behind clean boundaries so swapping one provider never breaks sibling features.",
                }
              ),
              mkCode("Cohesion vs Coupling code contrast", "rex", [
                ["// BAD: Tight Coupling inside Appointment.complete()", "whatsappApi.send(pet); dashboardCsv.recomputeTotals(); // fragile!"],
                ["// GOOD: Loose Coupling via DomainEventBus", "eventBus.publish(new AppointmentCompleted(appointmentId, petId));"],
                ["VaccinationRecord.computeNextDueDate()", "High Cohesion: vaccine logic lives in ONE single authoritative method."],
                ["DashboardProjection.on(AppointmentCompleted)", "Slow CSV KPI export never delays 09:00 IST WhatsApp/SMS reminders."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Software design aims for High Cohesion (one job per class) and Loose Coupling (independent event/interface communication).",
            invariant: "High Cohesion + Loose Coupling = safer changes & parallel testing.",
            time: "5 min read",
            space: "SEPM Mod III",
          },
          challenges: [
            {
              type: "truefalse",
              prompt: "Publishing `AppointmentCompleted` onto a `DomainEventBus` lets `ReminderJob` and `DashboardProjection` run without importing each other's internals.",
              answer: true,
              explain: "Neither consumer needs to know the other exists—classic event-driven loose coupling.",
            },
            {
              type: "spotbug",
              prompt: "Click the line in `completeAppointment()` that creates dangerous Tight Coupling (slowing booking checkouts whenever reporting or WhatsApp lags):",
              lines: [
                "function completeAppointment(apptId) {",
                "  appt.status = 'Completed';",
                "  vaccinationLedger.updateBoosterDate(appt.petId);",
                "  dashboardSpreadsheetGenerator.rebuildAll5ClinicsSlowCsv();",
                "}",
              ],
              bugLine: 3,
              explain: "Calling slow 5-clinic CSV generation synchronously inside checkout blocks receptionists; emit an async DomainEvent instead!",
            },
            {
              type: "mcq",
              prompt: "Putting SQL queries, UPI webhook secrets, SMS formatting, and CSV export inside one class called `AppHelper` is a classic example of:",
              options: [
                "Low Cohesion (coincidental/god class)",
                "High Cohesion",
                "Loose Coupling",
                "Atomic State Guard",
              ],
              answer: "Low Cohesion (coincidental/god class)",
              explain: "Mixing unrelated responsibilities destroys cohesion and guarantees merge conflicts and fragile fixes.",
            },
            {
              type: "codeblocks",
              prompt: "Order the event-driven decoupled flow from clinic checkout to independent background work:",
              tokens: [
                "2. Appointment emits AppointmentCompleted event",
                "1. Vet marks visit Completed in PetPal",
                "4. Reminder & Dashboard handle event independently",
                "3. DomainEventBus receives the event",
              ],
              answerTokens: [
                "1. Vet marks visit Completed in PetPal",
                "2. Appointment emits AppointmentCompleted event",
                "3. DomainEventBus receives the event",
                "4. Reminder & Dashboard handle event independently",
              ],
              explain: "Event publication decouples checkout speed from downstream notifications and analytics.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 2: PETPAL BRD, SRS & BUDGET DEFENSE ───────────────── */
    {
      id: "s2se_u2",
      unitNum: 2,
      co: "Unit 2 · BRD, SRS & Scope",
      title: "Unit 2 · PetPal (#64): BRD, SRS & Budget Math",
      subtitle: "5 Bengaluru clinics, ₹10.20L/yr ROI, Chief Vet EHR rule (TC-18), Two-Layer ₹7.25L vs ₹9.75L & CR-01",
      guidebook: {
        overview:
          "Case Study #64 builds PetPal across 5 Bengaluru clinics (Indiranagar, Koramangala, Whitefield, Jayanagar, Hebbal). Core goal: lift on-time vaccine boosters from 46% to >= 80% within 6 months inside an ₹8,00,000 budget while honoring the Chief Vet's strict no-clinical-notes boundary.",
        keyPoints: [
          "BRD ROI (`00-brd-document.md`): `46% -> 80%` boosters adds `+850` annual clinic visits (`+₹10.20L/yr` recurring revenue), paying back the ₹7.25L Phase 1 build in ~8.5 months.",
          "Two-Layer Budget (`04-estimation-and-budget.md`): Pure coder days (Layer A @ `₹3,000/pd`) look like `₹2.61L` (87 pd Core) vs `₹4.26L` (142 pd Store)—a classic trap! Layer B adds 5-clinic EHR integration, 12-mo cloud/backups, DPDP audit, DLT/UPI, and QR rollout (`₹4.64L` Core / `₹5.49L` Store).",
          "Final Verdict vs `₹8,00,000` Cap: Core all-in = `₹7,25,000` (`₹75k` buffer); adding `+55 pd` Pet-Food Store hits `₹9,75,000` (`+₹1,75,000` / `+21.9%` OVERRUN + `~5 weeks` slip).",
          "Chief Vet Boundary (`FR-12`, `NFR-01`, `TC-18`): PetPal stores 0 clinical notes, diagnoses, or prescriptions—only demographics, vaccine dates, and a read-only `ehrRefId`. Clinical JSON payloads return HTTP `400/422`.",
        ],
        blueprintLabel: "PetPal Two-Layer Budget & ROI Math",
        blueprintCode: `// Pure Coder Days ONLY (Layer A — TRAP IF STOPPED HERE!)
Core_Labor  = 87 pd  * ₹3,000 = ₹2,61,000
Store_Labor = 142 pd * ₹3,000 = ₹4,26,000  // Looks < ₹8L — WRONG!

// Honest 5-Clinic All-In (Layer A Labor + Layer B Infrastructure & Rollout)
Core_AllIn  = ₹2,61,000 + ₹4,64,000 = ₹7,25,000  // PASS (₹75k safety buffer)
Store_AllIn = ₹4,26,000 + ₹5,49,000 = ₹9,75,000  // BREACH (+₹1.75L over ₹8L cap)

// Business ROI (BO-01..05)
46% -> 80% boosters = +850 visits/yr = ₹10.20L/yr -> ~8.5-month payback`,
        comparisonTable: {
          headers: ["Metric", "Phase 1 Core (Approved)", "With Pet-Food Store (CR-01 Deferred)"],
          rows: [
            ["Effort (WBS)", "87 person-days", "142 person-days (+63.2%)"],
            ["Layer A (Labor @ ₹3k/pd)", "₹2,61,000", "₹4,26,000"],
            ["Layer B (EHR/Cloud/DPDP/Rollout)", "₹4,64,000", "₹5,49,000 (+₹85k Store GST/CDN)"],
            ["Total All-In vs ₹8.00L Cap", "₹7,25,000 (₹75k buffer)", "₹9,75,000 (+₹1.75L OVERRUN)"],
            ["Critical Path Launch", "34 working days (~7 wks)", "~58 working days (~5 wks slip)"],
          ],
        },
        labProblems: [
          "Defend why deferring the Pet-Food Store saves PetPal even though `142 * ₹3,000 = ₹4.26L` is below `₹8L`.",
          "Walk through all 6 steps of `CR-01` change control from logging the request to shipping v1.0 cleanly.",
        ],
      },
      lessons: [
        {
          id: "s2se-u2-l1",
          title: "PetPal Case #64: BRD, 4 Stakeholders & Chief Vet EHR Rule",
          subtitle: "Indiranagar to Hebbal: 46% -> 80% ROI math, 12 FRs, 8 NFRs, and enforcing zero clinical-note storage",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Why Business ROI & Legal Boundaries Drive Architecture",
            zeroPrereqTag: "Case #64 Core",
            cards: [
              mkStory(
                "Morning phone rushes and the 46% booster drop",
                "byte",
                [
                  "Five Bengaluru veterinary clinics (`Indiranagar`, `Koramangala`, `Whitefield`, `Jayanagar`, `Hebbal`) lose bookings to phone hold queues, leaving only 46% of pets getting booster shots on time.",
                  "Lifting boosters from 46% to >= 80% within 6 months recovers ~850 annual visits (`₹10.20L/yr` recurring revenue), paying back the ₹7.25L app in ~8.5 months!",
                  "But the Chief Veterinarian draws a steel wall: 'We already own a certified clinical EHR. Never copy diagnoses, lab reports, or prescriptions into PetPal!'",
                ],
                {
                  type: "compare",
                  left: { label: "Legacy Clinic EHR", value: "Clinical Notes", sub: "Diagnoses, prescriptions, labs stay here ONLY" },
                  right: { label: "PetPal (Non-Clinical)", value: "Slots + ehrRefId", sub: "Demographics, booster dates & read-only link" },
                  caption: "Chief Vet Boundary: Store 0 clinical columns in PetPal—verify automatically via TC-18.",
                }
              ),
              mkSteps(
                "Exact BRD + SRS artifacts behind Pillar 1 (5 Marks)",
                "nova",
                [
                  "4 Stakeholder Groups (Workshop + Paper Analysis): Pet Owners (simple OTP booking), Receptionists (1/5 clinic branch queue), Veterinarians (non-clinical booster completion), Managing Partner (cross-branch KPIs).",
                  "12 Functional Requirements (`FR-01`..`FR-12`, MoSCoW: `8 Must, 3 Should, 1 Could, 2 Won't`): OTP login, atomic 20-min booking, `DomainEventBus` reminders, branch console, `ehrRefId` link.",
                  "8 Measurable NFRs: `NFR-01` (`0` clinical columns + branch isolation), `NFR-03` (`>= 99.0%` reminders +-15m of 09:00 IST), `NFR-07` (`<= 1.5s` p95 at 150 users).",
                  "API Proof (`TC-18`): Sending `{\"clinicalNotes\": \"fever\"}` to `POST /appointments` is rejected at schema validation (`400/422`) and blocked by CI DB schema linting.",
                ],
                {
                  prompt: "If a vet needs to review a dog's past surgery notes while confirming today's rabies booster in PetPal, how does PetPal handle it?",
                  options: [
                    "Displays a read-only `ehrRefId` link opening the clinic's existing EHR — storing 0 clinical notes in PetPal",
                    "Copies the full medical history text into PetPal's SQL table for convenience",
                  ],
                  answer: "Displays a read-only `ehrRefId` link opening the clinic's existing EHR — storing 0 clinical notes in PetPal",
                  explain: "Copying medical history breaks NFR-01, creates DPDP privacy liability, and creates stale duplicate clinical truth.",
                }
              ),
              mkCode("Chief Vet Schema Guard & BRD Numbers", "rex", [
                ["POST /appointments { slotId, petId, clinicalNotes }", "// Guard rejects -> HTTP 400 Bad Request (TC-18 PASS)"],
                ["PetSchema = { petId, name, species, ageMonths [1..360], ehrRefId }", "// Zero diagnosis/prescription/lab fields permitted"],
                ["5 Branches Scoped", "Indiranagar, Koramangala, Whitefield, Jayanagar, Hebbal — receptionist sees ONLY their 1/5 branch"],
                ["Payback = ₹7,25,000 / ₹10,20,000/yr ≈ 8.5 months", "Strong Phase 1 ROI when scope stays locked at 87 person-days"],
              ]),
            ],
          },
          keyIdea: {
            summary: "PetPal combines `00-brd-document.md` (₹10.20L/yr ROI) with IEEE 830 `01-srs-document.md` (12 FRs, 8 numeric NFRs) and enforces zero clinical notes via `ehrRefId` + `TC-18`.",
            invariant: "0 clinical notes stored; branch isolation; every NFR testable.",
            time: "5 min read",
            space: "SEPM Case #64",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why do PetPal's BRD (`00-brd-document.md`) and SRS (`01-srs-document.md`) stay as two separate documents?",
              options: [
                "BRD proves WHY and ROI (46%->80% = ₹10.20L/yr), while SRS specifies WHAT engineers build and QA tests (12 FRs, 8 NFRs, RTM)",
                "BRD is written after deployment while SRS is written during college exams",
                "BRD stores database passwords while SRS stores CSS colors",
                "They contain identical text with different fonts",
              ],
              answer: "BRD proves WHY and ROI (46%->80% = ₹10.20L/yr), while SRS specifies WHAT engineers build and QA tests (12 FRs, 8 NFRs, RTM)",
              explain: "Sponsors sign BRD for business ROI and cap; engineers & QA build against measurable SRS specs.",
            },
            {
              type: "spotbug",
              prompt: "Click the schema line that VIOLATES Chief Veterinarian rule `NFR-01` (verified by negative test `TC-18`):",
              lines: [
                "CREATE TABLE pet_profiles (",
                "  pet_id UUID PRIMARY KEY, owner_id UUID NOT NULL,",
                "  age_months INT CHECK (age_months BETWEEN 1 AND 360),",
                "  clinical_diagnosis_notes TEXT, -- doctor symptoms & Rx",
                "  ehr_ref_id VARCHAR(64) NOT NULL",
                ");",
              ],
              bugLine: 3,
              explain: "`clinical_diagnosis_notes` violates `NFR-01`! Keep ONLY `ehr_ref_id` linking back to the clinic's certified EHR.",
            },
            {
              type: "truefalse",
              prompt: "A Whitefield receptionist logging into PetPal should be able to edit Koramangala clinic appointments in case someone calls the wrong branch.",
              answer: false,
              explain: "Multi-clinic role isolation restricts receptionists to 1/5 branch (`NFR-01`); only the Managing Partner views aggregated cross-branch KPIs.",
            },
            {
              type: "predict",
              prompt: "PetPal recovers `~850` missed annual booster visits worth `₹1,200` each (`₹10.20L/yr`) against a `₹7.25L` Phase 1 build cost. Approximately how fast does Core pay for itself?",
              options: ["~8.5 months", "14 years", "2 days", "Never breaks even"],
              answer: "~8.5 months",
              explain: "7.25 / 10.20 * 12 ≈ 8.53 months—paying back Phase 1 well inside Year 1.",
            },
          ],
        },
        {
          id: "s2se-u2-l2",
          title: "Scope Creep Defense: The ₹7.25L vs ₹9.75L Two-Layer Trap",
          subtitle: "Why 142 pd * ₹3,000 = ₹4.26L fools beginners—and the 6 steps of CR-01",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "change",
          fromScratch: {
            conceptTitle: "Defeating Scope Creep with Transparent Math, Not 'No'",
            zeroPrereqTag: "Case #64 Finance",
            cards: [
              mkStory(
                "The ₹4.26L Coder-Day Trap",
                "byte",
                [
                  "Mid-project, a sponsor asks: 'Let's add a 5-branch Online Pet-Food Store (+55 person-days)! Even at ₹3,000/day, 142 days is only ₹4.26L — way under our ₹8,00,000 cap!'",
                  "Hold on! Coder salary (Layer A) doesn't magically plug into 5 clinics' legacy EHRs, pay 12 months of cloud servers/DPDP audits/WhatsApp DLT/UPI gateways, or train branch receptionists (Layer B = ₹4.64L Core / ₹5.49L Store)!",
                  "Once you add Layer A + Layer B honestly, Core = ₹7,25,000 (₹75k safety buffer), while forcing the Store hits ₹9,75,000 — breaking the ₹8L cap by ₹1,75,000 (+21.9%) and delaying launch by ~5 weeks!",
                ],
                {
                  type: "compare",
                  left: { label: "Core Only (87 pd)", value: "₹7.25L All-In", sub: "₹2.61L labor + ₹4.64L infra = ₹75k under ₹8L cap" },
                  right: { label: "Core + Store (142 pd)", value: "₹9.75L OVERRUN", sub: "₹4.26L labor + ₹5.49L infra = +₹1.75L over cap!" },
                  caption: "Two-Layer Budget Transparency exposes hidden integration, compliance & ops costs immediately.",
                }
              ),
              mkSteps(
                "The 6 Formal Steps of Change Control (CR-01: Pet-Food Store)",
                "nova",
                [
                  "1. Capture: Log `CR-01` formally (+55 pd retail catalog, 5-branch stock sync, GST checkout & courier tracking).",
                  "2. Understand Reason: Partner wants retail upsells during vet visits—valid commercial goal, yet zero help for the 46% -> 80% booster KPI.",
                  "3. Analyse Impact: +63.2% effort (87 -> 142 pd), ₹9.75L all-in (+₹1.75L breach), and +5 weeks schedule delay (34d -> ~58d).",
                  "4. Decide (CCB Vote): Change Control Board (Managing Partner + Chief Vet + PM) formally defers `CR-01` to Phase 2.",
                  "5. Update Plan: Tag `W-02` in SRS (`Won't` for v1.0), lock Charter v1.0, log `R-01` risk, issue standalone Phase 2 Store SOW (`₹2.50L`).",
                  "6. Implement & Verify: Ship 0 store tables/code in v1.0; unlock Phase 2 only after booster compliance reaches >= 70%.",
                ],
                {
                  prompt: "During viva, an examiner says '₹4.26L is less than ₹8.00L, so why reject the Pet-Food Store?' What is the sharp 1-sentence answer?",
                  options: [
                    "₹4.26L counts coder labor (Layer A) only; adding ₹5.49L all-in 5-clinic EHR, cloud, DPDP, UPI & inventory rollout brings total cost to ₹9.75L (+₹1.75L over cap)",
                    "Because developers hate writing e-commerce HTML templates",
                  ],
                  answer: "₹4.26L counts coder labor (Layer A) only; adding ₹5.49L all-in 5-clinic EHR, cloud, DPDP, UPI & inventory rollout brings total cost to ₹9.75L (+₹1.75L over cap)",
                  explain: "Saying '₹4.26L labor + ₹5.49L Layer B rollout = ₹9.75L all-in (+21.9% over ₹8L cap)' nails Pillar 3 instantly.",
                }
              ),
              mkCode("6-Step CCB & Two-Layer Budget Breakdown", "rex", [
                ["Layer A (Build Labor Only @ ₹3,000/pd)", "Core 87 pd = ₹2,61,000  |  With Store 142 pd = ₹4,26,000"],
                ["Layer B (5-Clinic Launch & Compliance Overheads)", "EHR bridge ₹1.20L + Cloud/DB ₹1.10L + PM/DPDP ₹0.95L + DLT/UPI ₹0.65L + Rollout ₹0.74L = ₹4.64L"],
                ["Store Extra Layer B (+₹85,000)", "SKU CDN/image host + GST invoicing + inventory sync raises Layer B to ₹5.49L"],
                ["Final Approved Decision (CCB)", "Core = ₹7.25L (75k buffer inside ₹8.00L). CR-01 deferred cleanly as W-02."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Defeating Scope Creep requires Two-Layer Cost Honesty (`₹7.25L` Core vs `₹9.75L` Store against `₹8.00L`) and all 6 Change Control Board (CCB) steps.",
            invariant: "Never absorb +55 person-days inside a fixed cap without CCB sign-off.",
            time: "5 min read",
            space: "SEPM Budget & CCB",
          },
          challenges: [
            {
              type: "fillblank",
              prompt: "Fill the exact Core All-In Cost (Layer A ₹2.61L + Layer B ₹4.64L) showing PetPal finishes with a ₹75,000 contingency under the ₹8,00,000 cap:",
              codeBefore: "const CORE_ALL_IN = ",
              codeAfter: "; // Store hits ₹9,75,000 (+₹1,75,000 OVERRUN)",
              options: ["725000", "261000", "426000", "975000"],
              answer: "725000",
              explain: "₹2,61,000 + ₹4,64,000 = ₹7,25,000, preserving a healthy ₹75,000 safety margin under ₹8L.",
            },
            {
              type: "codeblocks",
              prompt: "Put all 6 Change Control (`CR-01`) steps into exact SEPM execution order:",
              tokens: [
                "3. Analyse Effort (+55 pd), Cost (₹9.75L) & Slip (~5w)",
                "1. Capture CR-01 formally in Change Log",
                "5. Update SRS (W-02), Lock Charter & Queue Phase 2 SOW",
                "2. Understand Business Reason vs 46%->80% Goal",
                "6. Implement Core Only & Verify v1.0",
                "4. Decide via CCB (Defer Store to Phase 2)",
              ],
              answerTokens: [
                "1. Capture CR-01 formally in Change Log",
                "2. Understand Business Reason vs 46%->80% Goal",
                "3. Analyse Effort (+55 pd), Cost (₹9.75L) & Slip (~5w)",
                "4. Decide via CCB (Defer Store to Phase 2)",
                "5. Update SRS (W-02), Lock Charter & Queue Phase 2 SOW",
                "6. Implement Core Only & Verify v1.0",
              ],
              explain: "Never skip Impact Analysis before voting, and always update SRS baselines after deferring.",
            },
            {
              type: "mcq",
              prompt: "Which hidden item in Layer B makes launching across 5 clinics dramatically costlier than just raw coder salary?",
              options: [
                "Legacy EHR API bridge, 12-month cloud/AES-256 backups, DPDP privacy audit, DLT/UPI gateways & 5-branch hypercare",
                "Buying 500 mechanical keyboards for pet owners",
                "Rewriting JavaScript into assembly",
                "Changing brand font sizes",
              ],
              answer: "Legacy EHR API bridge, 12-month cloud/AES-256 backups, DPDP privacy audit, DLT/UPI gateways & 5-branch hypercare",
              explain: "Real-world multi-branch rollouts always include integration, legal privacy compliance, gateway KYC, and training.",
            },
            {
              type: "truefalse",
              prompt: "If PetPal only hits `60%` booster compliance by Month 6, delaying core launch by 5 weeks to build an unbudgeted Pet-Food Store would still have helped hit the clinic KPI.",
              answer: false,
              explain: "Stealing 5 weeks from a 6-month rollout shrinks live clinic time and blows the ₹8L budget—hurting the core KPI directly.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 3: UML, PERT/CPM & BLACK-BOX QA ───────────────── */
    {
      id: "s2se_u3",
      unitNum: 3,
      co: "Unit 3 · UML, PERT & QA",
      title: "Unit 3 · UML Diagrams, PERT/CPM & Testing Math",
      subtitle: "5 consistent UML diagrams, 34-day Critical Path, BVA/Decision Tables & DRE 92.86%",
      guidebook: {
        overview:
          "Design and QA proof earn Pillars 2 and 3 (10 of 20 SEPM marks). Your 5 UML diagrams obey one shared dictionary, your PERT/CPM graph proves why a 2-day slip on Reminders stays harmless, and BVA + Decision Tables drive DRE to 92.86%.",
        keyPoints: [
          "Cross-Diagram Consistency (`02-uml-package.md`): Identical actors, entities, and 6 `Appointment` states (`Requested -> Confirmed -> CheckedIn -> Completed / Cancelled / NoShow`) across Use Case, Class, Sequence, Activity & State diagrams.",
          "`<<include>>` vs `<<extend>>`: `Check Slot Availability` is `<<include>>` (mandatory on every booking); `Pay Booking Fee` is `<<extend>>` (optional if paying at clinic).",
          "PERT & CPM (`03-project-plan`): `Te = (O + 4M + P) / 6`. Critical Path `A(7)+B(9)+E(8)+F(7)+G(3) = 34 working days` (`σ = 1.37d`, 95% CI `31.3–36.7d`). Parallel `C` (`6d`) & `D` (`5d`) each hold `3d` Total Float.",
          "QA Metrics (`05-test-plan`): `18/18` PASS via BVA (`pet_age 1..360 mo`, `booster 21..1095 d`) + 8-rule Decision Table (`R1–R8`). `13` pre-release + `1` post-release (`DEF-14`) across `6.5 KLOC` -> `DRE = 92.86%`, `Defect Density = 2.15/KLOC`.",
        ],
        blueprintLabel: "PERT Expected Time & DRE QA Formulas",
        blueprintCode: `// PERT Weighted Average (4x weight on Most Likely M)
Te = (O + 4*M + P) / 6;

// PetPal Network Graph (87 pd -> 34 Working Days)
// A(7d SRS) -> B(9d Booking/Slots) -> E(8d Dashboard) -> F(7d E2E QA) -> G(3d 5-Clinic Go-Live)
CriticalPath = 7 + 9 + 8 + 7 + 3 = 34 days (Total Float = 0)
ParallelC (Reminders, 6d) & ParallelD (Payments, 5d) -> 3 days float each!

// Quality Metrics
DRE = 13 / (13 + 1) * 100 = 92.86%   // DEF-14 was minor IST CSV offset in Wk 1
DefectDensity = 14 / 6.5_KLOC = 2.15 defects/KLOC`,
        comparisonTable: {
          headers: ["Technique / View", "PetPal Concrete Example", "Bug / Risk Caught"],
          rows: [
            ["Use Case (<<include>> vs <<extend>>)", "Booking MUST Check Slot; UPI Pay is optional", "Prevents mandatory UPI blocking cash-at-clinic flows"],
            ["Appointment State Machine", "Requested (10m lock) -> Confirmed -> CheckedIn -> Completed / NoShow (20m)", "Stops double-booking race conditions"],
            ["BVA (age 1..360 mo)", "Tested {0, 1, 2, 180, 359, 360, 361}", "Caught DEF-01 where age = 0 was wrongly accepted"],
            ["Decision Table (R1–R8)", "due_window x booked x opt_in x sent_24h", "Caught DEF-08 double-send & DEF-09 opt-out bypass"],
          ],
        },
        labProblems: [
          "Calculate Te for an activity with O=5, M=8, P=17 days (`(5 + 32 + 17)/6 = 9` days).",
          "Trace what happens if Activity C (`Reminders`) slips 2 days vs Activity E (`Dashboard`) slipping 2 days.",
        ],
      },
      lessons: [
        {
          id: "s2se-u3-l1",
          title: "UML Blueprints Decoded: 5 Views, One Exact Contract",
          subtitle: "Use Case (<<include>> vs <<extend>>), Class, Sequence, 4-Lane Activity & 10-Min State Lock",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "uml",
          fromScratch: {
            conceptTitle: "Five Camera Angles of the Exact Same Clinic",
            zeroPrereqTag: "Pillar 2 · UML",
            cards: [
              mkStory(
                "Why diagrams from 5 teammates often contradict each other—and how PetPal fixes it",
                "byte",
                [
                  "In messy student reports, the Use Case calls a user 'Client', the Class Diagram calls them 'CustomerAccount', and the State Diagram invents random states never seen in code!",
                  "PetPal follows one strict Cross-Diagram Consistency Contract: identical actors, identical 9 entities, and identical 6 Appointment states (`Requested -> Confirmed -> CheckedIn -> Completed / Cancelled / NoShow`) in ALL 5 diagrams.",
                  "Think of them as 5 camera angles filming the exact same movie!",
                ],
                {
                  type: "arrows",
                  nodes: ["Requested (10m hold)", "Confirmed", "CheckedIn", "Completed"],
                  caption: "PetPal Appointment lifecycle: 10-min checkout lock prevents race conditions; 20-min grace flags NoShow.",
                }
              ),
              mkSteps(
                "What each UML view shows + key viva traps",
                "nova",
                [
                  "1. Use Case Diagram (`<<include>>` vs `<<extend>>`): Shows actors + boundary (Clinical Notes & Pet Store sit OUTSIDE). `Check Slot Availability` is `<<include>>` (always required); `Pay Booking Fee` is `<<extend>>` (optional if Pay-at-Clinic).",
                  "2. Class Diagram: Shows data + rules (`ageMonths [1..360]`, `boosterIntervalDays [21..1095]`) plus `DomainEventBus` bridging `Appointment` -> `ReminderJob` & `DashboardProjection`.",
                  "3. Sequence Diagram: Top-to-bottom timeline showing Phase A (< 1.5s live booking + payment) & Phase B (09:00 IST cron dispatch with +15m/+1h/+4h retry + 30m SMS fallback).",
                  "4. Activity Diagram (4 Swimlanes): `Pet Owner | PetPal | Receptionist | Vet + Legacy EHR` — visibly proves Lane 4 Vet types diagnosis in their OWN EHR software, logging only completion back to PetPal.",
                  "5. State Diagram: Enforces guards like `reschedule >= 4h prior` and automatic slot release on cancel or `NoShow`.",
                ],
                {
                  prompt: "Why is `Check Slot Availability` tagged `<<include>>` while `Pay Booking Fee (UPI)` is tagged `<<extend>>`?",
                  options: [
                    "Every booking MUST verify open slots (`<<include>>`), whereas online UPI only runs when the owner chooses digital pay (`<<extend>>`)",
                    "Because UPI costs more money than checking slots",
                  ],
                  answer: "Every booking MUST verify open slots (`<<include>>`), whereas online UPI only runs when the owner chooses digital pay (`<<extend>>`)",
                  explain: "`<<include>>` = mandatory sub-step; `<<extend>>` = conditional add-on.",
                }
              ),
              mkCode("PetPal UML State Guard Rules", "rex", [
                ["Requested -> Confirmed", "Allowed only when slot lock <= 10 min AND (online pay ok OR payAtClinic == true)."],
                ["Confirmed -> Rescheduled", "Guard: hoursBeforeSlot >= 4; frees old slot atomically."],
                ["CheckedIn -> Completed", "Triggers VaccinationRecord.computeNextDueDate() + AppointmentCompleted event."],
                ["Confirmed -> NoShow", "Timer fires 20 minutes past slot start if CheckedIn never occurred."],
              ]),
            ],
          },
          keyIdea: {
            summary: "PetPal's 5 UML diagrams share one consistent vocabulary (`Requested->Confirmed->CheckedIn->Completed/NoShow`), isolating Clinical EHR actions in Activity Lane 4.",
            invariant: "`<<include>>` = mandatory; `<<extend>>` = optional.",
            time: "5 min read",
            space: "UML Mod III",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "In PetPal's Appointment State Diagram, why does `Requested` hold an atomic slot lock for `10 minutes` before entering `Confirmed`?",
              options: [
                "Prevents two pet owners from booking the exact same 20-minute slot while completing UPI payment",
                "Forces owners to read a 10-minute privacy PDF",
                "Pauses the PostgreSQL database every morning",
                "Gives receptionists time to print paper calendars",
              ],
              answer: "Prevents two pet owners from booking the exact same 20-minute slot while completing UPI payment",
              explain: "Holding a short TTL slot lock avoids double-booking race conditions (`NFR-07`) while releasing abandoned carts after 10 minutes.",
            },
            {
              type: "truefalse",
              prompt: "In UML Use Case diagrams, an `<<include>>` arrow points to an optional feature that rarely executes.",
              answer: false,
              explain: "`<<include>>` marks a mandatory sub-workflow executed every time; `<<extend>>` marks conditional/optional behavior.",
            },
            {
              type: "spotbug",
              prompt: "Click the statement below that breaks PetPal's Cross-Diagram Consistency Contract across Sequence & Activity diagrams:",
              lines: [
                "Use Case boundary excludes Clinical Diagnosis Notes & Pet-Food Store.",
                "Class `Pet` holds non-clinical metadata plus `ehrRefId`.",
                "Activity Lane 4 lets PetPal write doctor prescription text directly into PetPal SQL.",
                "Sequence Phase B wakes ReminderJob at 09:00 IST with 3x retry + SMS fallback.",
              ],
              bugLine: 2,
              explain: "Lane 4 explicitly shows the Vet typing diagnosis/Rx inside their EXISTING Clinic EHR—never writing clinical notes into PetPal!",
            },
            {
              type: "codeblocks",
              prompt: "Order the normal happy-path `Appointment` state lifecycle in PetPal:",
              tokens: ["Completed", "Requested (10m hold)", "CheckedIn", "Confirmed"],
              answerTokens: ["Requested (10m hold)", "Confirmed", "CheckedIn", "Completed"],
              explain: "Hold slot -> confirm booking -> owner arrives -> visit completes and updates next booster date.",
            },
          ],
        },
        {
          id: "s2se-u3-l2",
          title: "PERT & CPM Scheduling: Critical Path 34d & Float Buffer",
          subtitle: "Why slipping Reminders (C) by 2 days causes 0 delay, while Dashboard (E) slips launch day-for-day",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "cpm",
          fromScratch: {
            conceptTitle: "Finding Which Tasks Can Afford to Wait vs Zero-Margin Chains",
            zeroPrereqTag: "PERT & CPM",
            cards: [
              mkStory(
                "Preparing dinner when the roast takes 60 minutes",
                "byte",
                [
                  "Suppose the roast takes 60 minutes in the oven (`ES=0..60`). Chopping salad takes only 10 minutes while the roast bakes! If you start chopping salad 20 minutes late, dinner STILL hits the table at minute 60—that extra breathing room is called **Float (Slack)**.",
                  "In PetPal's network (`87 pd` total work across team members), path `A -> B -> E -> F -> G` has **0 float** (`7 + 9 + 8 + 7 + 3 = 34 working days`). That is the **Critical Path**.",
                  "Meanwhile, Reminders (`C`, `6d`) and Payments (`D`, `5d`) run in parallel with Backend Booking (`B`, `9d`), giving `C` and `D` **3 days of Total Float** each!",
                ],
                {
                  type: "arrows",
                  nodes: ["A:7d", "B:9d", "E:8d", "F:7d", "G:3d (Total 34d)"],
                  caption: "Critical Path A->B->E->F->G = 34 working days (Float = 0). Parallel C(6d) & D(5d) carry 3d float.",
                }
              ),
              mkSteps(
                "Exact PERT & CPM Math You Must Know for Exam/Viva",
                "nova",
                [
                  "PERT Formula: `Te = (O + 4*M + P) / 6`, where `O` = Optimistic, `M` = Most Likely (weighted 4x), `P` = Pessimistic.",
                  "Standard Deviation & 95% Range: Edge variance adds up along the Critical Path -> PetPal `σ = 1.37 days`, giving 95% confidence window `31.3 to 36.7 working days`.",
                  "Forward Pass (`ES, EF`): Finds earliest completion (`34d`). Backward Pass (`LS, LF`): Computes latest safe finish; `Total Float = LF - EF`.",
                  "Critical Path Rule: Delaying any Zero-Float task (`A, B, E, F, G`) pushes Launch (`G`) back day-for-day. Delaying `C` by 2 days (`<= 3d` float) leaves launch Day 34 untouched!",
                ],
                {
                  prompt: "If Activity `B` (`9 days`) finishes in `9` days as planned, what is the PERT expected duration `Te` for a new task with `O = 2, M = 5, P = 14`?",
                  options: [
                    "Te = (2 + 4*5 + 14) / 6 = 36 / 6 = 6 days",
                    "Te = (2 + 5 + 14) / 3 = 7 days",
                  ],
                  answer: "Te = (2 + 4*5 + 14) / 6 = 36 / 6 = 6 days",
                  explain: "PERT ALWAYS weights the Most Likely estimate `M` by `4` and divides by `6`!",
                }
              ),
              mkCode("CPM Float & Critical Path Verification", "rex", [
                ["Te = (O + 4 * M + P) / 6;", "// Always divide by 6 (1 + 4 + 1 weights)"],
                ["Critical Path: A(7) -> B(9) -> E(8) -> F(7) -> G(3)", "// Sum = 34 days; Total Float = LF - EF = 0 on every node"],
                ["Activity C (Reminders): Te = 6d, ES = 7, EF = 13, LF = 16", "// Total Float = 16 - 13 = 3 days -> 2-day slip absorbs safely!"],
                ["Activity D (Payments): Te = 5d -> Float = 3 days", "// Runs in parallel with B while E waits for max(EF_B, EF_C, EF_D)"],
              ]),
            ],
          },
          keyIdea: {
            summary: "PERT weights realistic estimates 4x (`(O+4M+P)/6`), and PetPal's CPM chain `A->B->E->F->G` locks a 34-day launch while `C` and `D` carry 3 days float.",
            invariant: "Critical Path tasks have Total Float = 0.",
            time: "5 min read",
            space: "SEPM Mod IV",
          },
          challenges: [
            {
              type: "predict",
              prompt: "Activity `C` (Reminders) has `Total Float = 3 days`. Activity `E` (Dashboard) is on the Critical Path (`Float = 0`). Which delay pushes PetPal launch past Day 34?",
              options: [
                "Activity E slipping by 2 days (delays launch to Day 36)",
                "Activity C slipping by 2 days",
                "Activity D slipping by 1 day",
                "Both C slipping 1d and D slipping 2d",
              ],
              answer: "Activity E slipping by 2 days (delays launch to Day 36)",
              explain: "Any slip > 0 on a zero-float Critical Path task shifts launch immediately; C and D absorb slips <= 3 days.",
            },
            {
              type: "fillblank",
              prompt: "Complete the PERT Expected Duration formula weighting Most Likely (`M`) four times:",
              codeBefore: "double Te = (O + ",
              codeAfter: " + P) / 6.0;",
              options: ["4 * M", "2 * M", "M", "6 * M"],
              answer: "4 * M",
              explain: "`(O + 4M + P) / 6` smooths optimism and pessimism around the realistic estimate.",
            },
            {
              type: "truefalse",
              prompt: "Total project effort (`87 person-days`) must equal the Critical Path calendar duration (`34 working days`).",
              answer: false,
              explain: "Person-days sum ALL parallel engineers' work (`87 pd`), whereas Critical Path measures wall-clock duration of the longest dependent chain (`34 days`).",
            },
            {
              type: "mcq",
              prompt: "What happens if an untested `CR-01` Store (`+55 person-days`) gets forced onto PetPal's schedule?",
              options: [
                "Critical path extends from 34 days to ~58 working days (~5 weeks slip)",
                "Float on Activity C increases to 20 days",
                "Critical path shrinks to 20 days",
                "Cost decreases by ₹1.75L",
              ],
              answer: "Critical path extends from 34 days to ~58 working days (~5 weeks slip)",
              explain: "Additional catalog, payment, GST, and end-to-end test dependencies lengthen the critical chain by ~5 weeks.",
            },
          ],
        },
        {
          id: "s2se-u3-l3",
          title: "Black-Box QA: BVA, Decision Tables, DRE 92.86% & 2.15/KLOC",
          subtitle: "Why testing age=0 and 361 catches DEF-01, and proving QA efficiency mathematically",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "testing",
          fromScratch: {
            conceptTitle: "Hunting Bugs Where Programmers Actually Slip (< vs <=)",
            zeroPrereqTag: "QA & Metrics",
            cards: [
              mkStory(
                "Why 99% of off-by-one bugs hide right on the fence line",
                "byte",
                [
                  "Suppose an elevator sign reads 'Max Weight 800 kg'. Nobody breaks it at 400 kg—developers write `<` instead of `<=`, so bugs erupt right at 799, 800, and 801!",
                  "**Boundary Value Analysis (BVA)** tests exact edges (`Min-1, Min, Min+1, Nom, Max-1, Max, Max+1`). In PetPal (`pet_age_months [1..360]`), BVA caught `DEF-01` where age `0` slipped past validation!",
                  "When rules depend on multiple true/false toggles at once (`due_window`, `already_booked`, `opt_in`, `sent_24h`), a **Decision Table** checks every combination—catching `DEF-08` (double-send) and `DEF-09` (`T+7` bypassing opt-out).",
                ],
                {
                  type: "boxes",
                  items: ["0 (Fail)", "1 (Min PASS)", "2", "180 (Nom)", "359", "360 (Max PASS)", "361 (Fail)"],
                  highlight: [1, 5],
                  caption: "7-point BVA on pet_age_months [1..360]: proves exact < vs <= boundary gates work cleanly.",
                }
              ),
              mkSteps(
                "Verification vs Validation & Quality Metrics Formulas",
                "nova",
                [
                  "Verification vs Validation: Verification = 'Are we building the product RIGHT?' (SRS review, unit/API tests against spec). Validation = 'Did we build the RIGHT product?' (5-clinic UAT + booster workflow).",
                  "Black-Box Triad: Equivalence Partitioning (pick 1 representative per valid/invalid group) -> BVA (hammer exact endpoints) -> Decision Table (R1–R8 combinations).",
                  "PetPal Evidence (`05-test-plan-and-evidence.md`): `18/18` test cases PASS (`TC-01`..`TC-18`), including `TC-18` rejecting `clinicalNotes` payloads with `400/422`.",
                  "DRE (Defect Removal Efficiency): Caught `13` bugs in QA before launch, and `1` minor bug (`DEF-14`: UTC-vs-IST CSV timestamp offset) slipped to Pilot Week 1 -> `DRE = 13 / (13 + 1) = 92.86%` (>= 90% industry target!).",
                  "Defect Density: `14` total defects / `6.5 KLOC` = **`2.15 defects/KLOC`**. Reminders had the highest density (`3.33/KLOC`), proving why the 8-rule Decision Table belonged there!",
                ],
                {
                  prompt: "If QA caught 12 bugs before release and 3 bugs leaked to users in Week 1, what is the Defect Removal Efficiency (DRE)?",
                  options: ["12 / (12 + 3) = 80.0%", "3 / 12 = 25.0%"],
                  answer: "12 / (12 + 3) = 80.0%",
                  explain: "DRE always divides Pre-Release caught bugs by ALL bugs found (Pre + Post).",
                }
              ),
              mkCode("QA Formulas & Boundary Checks Decoded", "rex", [
                ["bool validAge(int m) { return m >= 1 && m <= 360; }", "// BVA tests 0, 1, 2, 180, 359, 360, 361 (caught DEF-01 on m==0)"],
                ["Booster Interval BVA [21..1095 days]", "// Tests {20, 21, 22, 365, 1094, 1095, 1096}"],
                ["DRE = (PreRelease / (PreRelease + PostRelease)) * 100", "// PetPal: 13 / (13 + 1) * 100 = 92.86% (DEF-14 = minor IST export)"],
                ["DefectDensity = TotalDefects / KLOC", "// PetPal: 14 / 6.5 = 2.15/KLOC (1.17 defects/FR)"],
              ]),
            ],
          },
          keyIdea: {
            summary: "PetPal proves quality with 18/18 PASS across BVA (`1..360` mo, `21..1095` d), an 8-rule Decision Table, **92.86% DRE**, and **2.15 defects/KLOC**.",
            invariant: "DRE = Pre / (Pre + Post); test Min-1, Min, Max, Max+1 edges.",
            time: "5 min read",
            space: "SEPM Mod V QA",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the line in PetPal's BVA validation helper that caused `DEF-01` (letting `pet_age_months = 0` slip through):",
              lines: [
                "function isValidPetAge(ageMonths) {",
                "  if (ageMonths === null || ageMonths === undefined) return false;",
                "  return ageMonths >= 0 && ageMonths <= 360;",
                "}",
              ],
              bugLine: 2,
              explain: "`ageMonths >= 0` wrongly allows `0`! Valid BVA bounds are `1..360`, so `>= 1` rejects `0` immediately.",
            },
            {
              type: "fillblank",
              prompt: "Fill PetPal's verified `Defect Removal Efficiency` (`13` pre-release caught, `1` post-release `DEF-14`):",
              codeBefore: "double dre = (13.0 / (13 + 1)) * 100.0; // ",
              codeAfter: "%",
              options: ["92.86", "78.50", "85.00", "99.10"],
              answer: "92.86",
              explain: "`13 / 14 = 0.92857 -> 92.86%`, clearing the 90% QA excellence benchmark.",
            },
            {
              type: "matchpairs",
              prompt: "Match each QA term to its real PetPal check:",
              pairs: [
                ["Verification", "Check SRS & API code against `<= 1.5s p95` and `TC-18` schema guard"],
                ["Validation", "Clinic staff test live booster workflow during Pilot Week 1"],
                ["Boundary Value Analysis", "Test `{20, 21, 22, 365, 1094, 1095, 1096}` on booster interval"],
                ["Decision Table", "Test 4 reminder rules (`R1–R8`) to prevent duplicate/opt-out SMS"],
              ],
              explain: "Verification checks spec conformance; Validation proves real clinic fit; BVA & Decision Tables cover edges & logic combinations.",
            },
            {
              type: "truefalse",
              prompt: "Reminder engine (`ReminderJob`) had a higher defect density (`3.33/KLOC`) than Booking (`2.15/KLOC` average), proving that investing an 8-rule Decision Table there was justified.",
              answer: true,
              explain: "Multi-condition scheduling rules (`T-14, T-3, T-0, T+7` + retry + opt-out) naturally concentrate bugs unless structured with Decision Tables.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 4: RMMM RISK & 20-MARK VIVA DEFENSE ───────────────── */
    {
      id: "s2se_u4",
      unitNum: 4,
      co: "Unit 4 · Risk & Viva",
      title: "Unit 4 · RMMM Risk Control & 20-Mark Viva Defense",
      subtitle: "Exposure P x I, Top-3 Risks (R-01=20, R-02=15, R-03=12), 30-second pitch & full rubric check",
      guidebook: {
        overview:
          "Risk Mitigation, Monitoring & Management (RMMM) converts 'hope nothing breaks' into proactive defense BEFORE problems hit clinics. Know your Top-3 Risk Exposure scores cold (`20, 15, 12`), your 30-second elevator pitch, and how each folder (`00`–`07`) maps cleanly to the 4 x 5-mark SEPM rubric.",
        keyPoints: [
          "Risk Exposure Formula: `Exposure = Probability (1..5) x Impact (1..5)`. Sort highest first!",
          "Top-3 PetPal RMMM (`06-risk-change-and-closure.md`): `R-01` Scope Creep (`4x5 = 20`: Signed Charter + 6-step CCB); `R-02` Clinical EHR Privacy Leak (`3x5 = 15`: Zero clinical DB columns + CI test `TC-18`); `R-03` DLT SMS/WhatsApp Delivery Drop (`3x4 = 12`: Pre-registered templates, 3x retry, 30m SMS fallback, T+7 desk list).",
          "30-Second Pitch: 'Five Bengaluru clinics sit at 46% on-time boosters. We scoped PetPal at 87 pd across a 34-day Critical Path (₹7.25L all-in under ₹8L cap) to lift boosters to >= 80% (₹10.20L/yr ROI) while blocking EHR clinical notes and deferring the +55 pd Store via 6-step CR-01.'",
          "Live 3-Min Demo Order (`07-viva-prep.md`): `report.html` Hero (`booking UI + EHR badge`) -> `5-clinic console` -> `presentation.html` (`uml-class.svg`, `pert-cpm-network.svg`, `budget-comparison.svg`, `risk-matrix.svg`).",
        ],
        blueprintLabel: "RMMM Top-3 Defense Matrix",
        blueprintCode: `Exposure = Probability (1..5) * Impact (1..5)

R-01 (20 = 4*5): Scope Creep (+55 pd Store)
  -> Mitigate: Signed Charter + CCB | Monitor: Weekly scope log | Manage: Defer W-02
R-02 (15 = 3*5): Clinical EHR Breach
  -> Mitigate: Zero clinical DB columns | Monitor: CI lint | Manage: TC-18 blocks deploy
R-03 (12 = 3*4): Reminder DLT Delivery Drop
  -> Mitigate: Approved templates | Monitor: Webhook ack | Manage: 3x retry + SMS <= 30m`,
        comparisonTable: {
          headers: ["Rubric Pillar (5 Marks Each)", "Files to Open Immediately", "Killer Proof Point"],
          rows: [
            ["1. Documentation (BRD + SRS)", "00-brd-document.md, 01-srs-document.md", "₹10.20L/yr ROI, 12 FRs (MoSCoW), 8 numeric NFRs, Chief Vet rule, RTM"],
            ["2. UML & System Design", "02-uml-package.md + 5 SVGs", "Cross-Diagram Contract + DomainEventBus loose coupling"],
            ["3. Planning, QA & Risk", "03–06 docs", "34d CPM, ₹7.25L vs ₹9.75L all-in, 92.86% DRE (2.15/KLOC), RMMM 20/15/12"],
            ["4. Viva & Conceptual Understanding", "07-viva-prep.md, report.html, presentation.html", "30s pitch + pure labor trap defense + live 5-clinic mockups"],
          ],
        },
        labProblems: [
          "Explain Mitigation vs Monitoring vs Management for R-03 (DLT Reminder Drop) in 15 seconds.",
          "Walk through the exact 3-minute live demo sequence you will show the examiner.",
        ],
      },
      lessons: [
        {
          id: "s2se-u4-l1",
          title: "RMMM Risk Management: Mitigate, Monitor & Manage",
          subtitle: "Exposure = P x I, R-01 (20), R-02 (15), R-03 (12) — never confuse prevention with backup plans!",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Airbags, Warning Lights, and Emergency Crews",
            zeroPrereqTag: "RMMM & Closure",
            cards: [
              mkStory(
                "Three different moments around every disaster",
                "byte",
                [
                  "Driving safely uses three layers: **Mitigation** is wearing a seatbelt *before* driving (reduce chance it happens). **Monitoring** is watching the dashboard fuel/warning light *while* driving (spot trouble early). **Management** is calling the tow truck *if* a tire blows (exact fallback plan).",
                  "PetPal ranks risks objectively using **`Exposure = Probability (1..5) x Impact (1..5)`** so engineers guard the deadliest threats first.",
                  "Notice our Top-3 Exposures: `R-01 Scope Creep = 20`, `R-02 Clinical EHR Leak = 15`, `R-03 DLT Reminder Drop = 12`.",
                ],
                {
                  type: "compare",
                  left: { label: "Reactive Panic", value: "Guess Later", sub: "Discover DLT failure & privacy leaks only after clinics complain" },
                  right: { label: "Proactive RMMM", value: "20 · 15 · 12", sub: "Pre-vetted triggers, retries, SMS fallback & CI schema gates" },
                  caption: "Examiners love hearing explicit triggers: 'If webhook failures exceed 3%, switch to SMS inside 30 min.'",
                }
              ),
              mkSteps(
                "PetPal's Top-3 RMMM Plans Decoded",
                "nova",
                [
                  "R-01 Scope Creep (P=4, I=5 -> Exposure 20): Mitigate with signed Charter v1.0; Monitor weekly story-point delta; Manage via 6-step CCB rejecting unbudgeted features like CR-01 Store.",
                  "R-02 Clinical EHR Breach (P=3, I=5 -> Exposure 15): Mitigate by omitting diagnosis/Rx DB columns altogether; Monitor CI schema lint + API fuzzing; Manage via `TC-18` auto-blocking deploys & legal DPDP containment.",
                  "R-03 Reminder Delivery Drop (P=3, I=4 -> Exposure 12): Mitigate by pre-registering DLT templates 2 weeks early; Monitor 09:00 IST webhook acks (`NFR-03`); Manage via `+15m/+1h/+4h` retries + SMS fallback <= 30 min + `T+7` manual desk list.",
                ],
                {
                  prompt: "During Pilot Week 1, a clinic reports `R-03` (WhatsApp BSP timeout > 10%). Which part of PetPal's RMMM immediately protects today's booster reminders?",
                  options: [
                    "Management contingency: 3x automated retries + SMS fallback within 30 minutes + T+7 desk callback list",
                    "Ask developers to erase the database schema",
                  ],
                  answer: "Management contingency: 3x automated retries + SMS fallback within 30 minutes + T+7 desk callback list",
                  explain: "Mitigation happens BEFORE launch; Management is the live fallback playbook when the trigger fires!",
                }
              ),
              mkCode("RMMM Top-3 Numbers & Trigger Rules", "rex", [
                ["R-01 (Exposure 20 = 4 * 5): Scope Creep", "Triggered by +55 pd CR-01 -> CCB defers Store (W-02), keeping ₹7.25L < ₹8L."],
                ["R-02 (Exposure 15 = 3 * 5): EHR Privacy Leak", "Zero clinical DB columns + CI schema guard (TC-18 400/422)."],
                ["R-03 (Exposure 12 = 3 * 4): Reminder Delivery Drop", "Pre-registered DLT + 3x retry + SMS fallback <= 30m + T+7 receptionist list."],
                ["Defect Closure Note", "18/18 TCs PASS; DEF-14 IST CSV format fixed before Pilot Week 2 -> v1.0 closed."],
              ]),
            ],
          },
          keyIdea: {
            summary: "PetPal ranks risks numerically (`P x I`) and defends Scope Creep (`20`), EHR Privacy (`15`), and Reminder Delivery (`12`) across Mitigate, Monitor, and Manage stages.",
            invariant: "Mitigate = prevent before; Monitor = watch trigger; Manage = fallback plan.",
            time: "5 min read",
            space: "SEPM Mod V Risk",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each PetPal risk (`R-01..R-03`) to its Exposure score and primary defense:",
              pairs: [
                ["R-01 · Scope Creep", "Exposure 20 (4x5) -> Charter + 6-step CCB"],
                ["R-02 · Clinical EHR Breach", "Exposure 15 (3x5) -> Zero clinical cols + TC-18"],
                ["R-03 · Reminder DLT Drop", "Exposure 12 (3x4) -> 3x retry + <=30m SMS fallback"],
              ],
              explain: "Memorize 20, 15, 12 and each risk's exact operational control.",
            },
            {
              type: "truefalse",
              prompt: "'Pre-registering Indian DLT SMS/WhatsApp templates 2 weeks before clinic rollout' is an example of Risk Mitigation.",
              answer: true,
              explain: "Taking proactive action BEFORE go-live to lower failure probability is classic Mitigation.",
            },
            {
              type: "mcq",
              prompt: "What was the ONLY post-release defect (`DEF-14`) observed during PetPal's Pilot Week 1, and what happened to DRE?",
              options: [
                "Minor UTC-vs-IST timestamp format on CSV export — giving 13 pre + 1 post -> 92.86% DRE",
                "Total loss of all 5 clinic databases — dropping DRE to 10%",
                "Clinical diagnoses leaked onto public search engines",
                "Double-charging every pet owner 10 times",
              ],
              answer: "Minor UTC-vs-IST timestamp format on CSV export — giving 13 pre + 1 post -> 92.86% DRE",
              explain: "Zero security, booking, or reminder logic bugs escaped QA—only a minor IST formatting issue in CSV export.",
            },
            {
              type: "predict",
              prompt: "An examiner asks for one concrete metric proving your 30-second pitch isn't hype. Which bundle of numbers is 100% consistent across all PetPal docs?",
              options: [
                "46% -> >=80% boosters (+850 visits = ₹10.20L/yr), 87 pd Core, 34d Critical Path, ₹7.25L all-in (under ₹8L), 92.86% DRE",
                "100% boosters in 3 days, ₹1.20L total budget, infinite float, zero tests run",
              ],
              answer: "46% -> >=80% boosters (+850 visits = ₹10.20L/yr), 87 pd Core, 34d Critical Path, ₹7.25L all-in (under ₹8L), 92.86% DRE",
              explain: "Every number across 00-brd through 07-viva-prep matches this exact consistent baseline.",
            },
          ],
        },
        {
          id: "s2se-u4-boss",
          title: "SEPM Boss Check: Full 20-Mark Case #64 Viva Defense",
          subtitle: "Final readiness check across BRD ROI, Two-Layer Budget, UML Coupling, 34d CPM & DRE math",
          kind: "boss",
          xp: 50,
          vizId: "sepmlab",
          fromScratch: null,
          keyIdea: {
            summary: "Lock every single figure and defense line from PetPal (#64) before stepping into the evaluation room.",
            invariant: "Speak business ROI + engineering boundaries + honest tradeoffs together.",
            time: "6 min check",
            space: "20 Marks Ready",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does `142 pd * ₹3,000 = ₹4.26L` fail to prove the Pet-Food Store fits inside PetPal's `₹8,00,000` budget?",
              options: [
                "Because ₹4.26L only counts Layer A coder salary; adding Layer B 5-clinic EHR/cloud/DPDP/UPI/store overheads hits ₹9.75L (+₹1.75L over cap) and delays launch ~5 weeks",
                "Because ₹3,000 per day is higher than ₹8,00,000",
                "Because the Chief Vet wanted to build the Store first",
                "Because PetPal doesn't need cloud hosting or testing",
              ],
              answer: "Because ₹4.26L only counts Layer A coder salary; adding Layer B 5-clinic EHR/cloud/DPDP/UPI/store overheads hits ₹9.75L (+₹1.75L over cap) and delays launch ~5 weeks",
              explain: "Layer A + Layer B budget honesty is the signature financial insight of PetPal's plan.",
            },
            {
              type: "fillblank",
              prompt: "Complete PetPal's Critical Path sum (`A=7, B=9, E=8, F=7, G=3`) in working days:",
              codeBefore: "const CRITICAL_PATH_DAYS = ",
              codeAfter: "; // 95% PERT confidence: 31.3 to 36.7 days",
              options: ["34", "27", "58", "87"],
              answer: "34",
              explain: "7 + 9 + 8 + 7 + 3 = 34 working days (~7 weeks calendar).",
            },
            {
              type: "truefalse",
              prompt: "If QA had missed 2 bugs instead of 1 before launch (`12` caught pre-release + `2` post-release = `14` total), DRE would drop from `92.86%` to `85.71%`.",
              answer: true,
              explain: "12 / 14 = 85.71%—falling below the >= 90% quality target.",
            },
            {
              type: "matchpairs",
              prompt: "Match each live demo deliverable (`07-viva-prep.md`) to the rubric pillar it proves:",
              pairs: [
                ["00-brd + 01-srs", "Pillar 1 (5m): ROI, 4 stakeholders, 12 FRs, 8 NFRs, RTM"],
                ["uml-class.svg & State diagram", "Pillar 2 (5m): DomainEventBus decoupling & 10-min slot lock"],
                ["pert-cpm + budget + testing SVGs", "Pillar 3 (5m): 34d CPM, ₹7.25L vs ₹9.75L, 92.86% DRE, RMMM"],
                ["07-viva-prep.md + UI screenshots", "Pillar 4 (5m): 30s pitch & crisp live walkthrough"],
              ],
              explain: "You now have every number, file, diagram, and defense ready for all 20 SEPM marks.",
            },
          ],
        },
      ],
    },
  ],
};

export const S2_SEPM_QUIZ = [
  { q: "What is PetPal's #1 primary business KPI across the 5 Bengaluru vet clinics?", o: ["Raise on-time vaccine booster compliance from 46% to >= 80% in 6 months (+850 visits/yr)", "Sell 10,000 bags of dog food in Month 1", "Replace every clinic's certified clinical EHR", "Achieve 100,000 downloads outside Bengaluru"], c: "A" },
  { q: "Why does software deterioration behave differently from mechanical wear-and-tear?", o: ["Improperly tested changes & patches introduce regression defects causing actual defect spikes", "Code files rust slowly on SSDs", "Compilers add random lines every year", "RAM capacity shrinks with uptime"], c: "A" },
  { q: "Which SDLC model explicitly evaluates cost, privacy, and technical risks BEFORE every iteration loop?", o: ["Spiral Model", "Big-Bang Coding", "Frozen Waterfall", "Ad-hoc Patching"], c: "A" },
  { q: "Why is 'The booking screen should load super fast' rejected as an IEEE 830 NFR?", o: ["It is vague and untestable; valid NFRs state metrics like '<= 1.5s p95 at 150 concurrent users'", "Speed belongs inside Functional Requirements", "NFRs cannot use numbers", "Only UI colors belong in an SRS"], c: "A" },
  { q: "In MoSCoW prioritization, why did PetPal explicitly tag Clinical EHR notes (`W-01`) and Pet-Food Store (`W-02`) as Won't?", o: ["Prevents silent scope creep by clearly recording what is excluded from Phase 1 v1.0", "Developers forgot how to implement retail carts", "MoSCoW requires every project to delete 2 random features", "So testers skip negative tests"], c: "A" },
  { q: "How does `TC-18` enforce the Chief Veterinarian's non-clinical data boundary?", o: ["Sends clinicalNotes in a POST booking payload and verifies API schema validation rejects it (400/422)", "Encrypts clinical diagnosis paragraphs in a secret column", "Allows admins to type prescriptions on the dashboard", "Emails the clinic receptionists weekly"], c: "A" },
  { q: "What makes `ReminderJob` and `DashboardProjection` Loosely Coupled in PetPal?", o: ["Appointment emits events onto `DomainEventBus`; neither module calls or depends on the other directly", "Both share one giant global SQL cursor inside the login controller", "ReminderJob calls Dashboard CSV export before sending each SMS", "They run on separate laptops"], c: "A" },
  { q: "Which UML relationship fits `Check Slot Availability` during `Book Appointment`?", o: ["`<<include>>` (mandatory step on every booking)", "`<<extend>>` (rarely runs)", "Generalization inheritance", "Aggregation loop"], c: "A" },
  { q: "In PetPal's Appointment State Diagram, how long does `Requested` lock a slot to prevent UPI race conditions?", o: ["10 minutes", "7 days", "1 millisecond", "Until clinic closes at night"], c: "A" },
  { q: "What is the PERT expected duration `Te` when Optimistic O=4, Most Likely M=7, Pessimistic P=16?", o: ["8 days -> (4 + 28 + 16)/6", "9 days", "7 days", "13.5 days"], c: "A" },
  { q: "How long is PetPal's Critical Path (`A=7, B=9, E=8, F=7, G=3`) and how much float does Activity C (`Reminders`) have?", o: ["34 working days Critical Path; Activity C has 3 days Total Float", "87 working days; C has 0 float", "15 working days; C has 20 days float", "58 working days; E has 10 days float"], c: "A" },
  { q: "Why did CCB defer `CR-01` (Online Pet-Food Store, +55 pd) despite `142 * ₹3,000 = ₹4.26L` appearing below `₹8L`?", o: ["Pure labor (`₹4.26L`) omits Layer B 5-clinic overheads; all-in total reaches ₹9.75L (+₹1.75L over ₹8L cap) and delays launch ~5 wks", "The pet store would double server latency", "Receptionists refused to handle cash", "The bank rejected UPI payments"], c: "A" },
  { q: "What is Core Phase 1's honest All-In Cost (`Layer A ₹2.61L + Layer B ₹4.64L`) and remaining buffer under ₹8,00,000?", o: ["₹7,25,000 all-in (₹75,000 contingency buffer)", "₹2,61,000 all-in (₹5.39L buffer)", "₹9,75,000 all-in", "₹4,64,000 all-in"], c: "A" },
  { q: "In Boundary Value Analysis for `pet_age_months [1..360]`, which defect was caught?", o: ["DEF-01 where age = 0 was mistakenly accepted due to `>= 0` instead of `>= 1`", "DEF-14 timezone offset", "Missing WhatsApp button color", "SQL query capitalization"], c: "A" },
  { q: "Why did PetPal pair an 8-rule Decision Table (`R1–R8`) specifically with the `ReminderJob` scheduler?", o: ["4 interacting boolean/window flags (due day, booked, opt-in, sent_24h) create edge combos like double-sending", "Decision tables generate HTML hero banners", "Because Java cannot write if/else loops", "To compress pet profile photos"], c: "A" },
  { q: "With `13` pre-release bugs caught and `1` minor bug (`DEF-14` IST offset) escaping to Pilot Week 1 across `6.5 KLOC`, what are PetPal's DRE and Defect Density?", o: ["DRE = 92.86% (13/14) and Defect Density = 2.15 defects/KLOC (14/6.5)", "DRE = 99.9% and 0.1/KLOC", "DRE = 65.0% and 5.0/KLOC", "DRE = 50.0% and 1.0/KLOC"], c: "A" },
  { q: "What is the exact Risk Exposure score (`P x I`) of PetPal's Top-3 RMMM items (`R-01` Scope Creep, `R-02` EHR Breach, `R-03` DLT Drop)?", o: ["R-01 = 20 (4x5), R-02 = 15 (3x5), R-03 = 12 (3x4)", "R-01 = 5, R-02 = 4, R-03 = 3", "All equal to 25", "R-01 = 10, R-02 = 8, R-03 = 2"], c: "A" },
  { q: "What is the difference between Risk Mitigation and Risk Management for `R-03` (DLT Delivery Drop)?", o: ["Mitigation pre-registers DLT templates 2 wks early; Management triggers 3x retries + SMS fallback <= 30m if drops occur", "They mean the exact same action", "Monitoring means cancelling the SMS API", "Management happens 6 months before project charter"], c: "A" },
  { q: "What is the difference between Verification and Validation in SEPM?", o: ["Verification checks 'Are we building the product RIGHT against SRS?'; Validation checks 'Did we build the RIGHT product for real users?'", "Verification runs after launch; Validation writes code", "Validation only tests syntax errors", "They are synonyms for Unit Testing"], c: "A" },
  { q: "If Activity B adds `₹10.20L/yr` recurring revenue on a `₹7.25L` Core build, what is the approximate payback period?", o: ["~8.5 months", "~5 years", "~14 days", "~36 months"], c: "A" },
];

export const S2_SEPM_MODULE_CARDS = [
  ["S2SE · Unit 1 Basics", "Why does the software deterioration curve spike instead of wearing smoothly?", "Fixing bugs or rushing unplanned changes causes regression defects across coupled modules."],
  ["S2SE · Unit 1 Basics", "Contrast Waterfall vs Incremental vs Spiral vs Agile in 1 line each.", "Waterfall = frozen rules; Incremental = ship core first; Spiral = explicit risk-first loops; Agile = 1–4 wk sprint demos."],
  ["S2SE · Unit 1 Basics", "FR vs NFR (IEEE 830) — golden rule?", "FR = WHAT feature does; NFR = measurable HOW WELL (e.g. <= 1.5s p95 @ 150 users, never vague 'fast')."],
  ["S2SE · Unit 1 Basics", "Define High Cohesion vs Loose Coupling (Ticket Rail analogy).", "High Cohesion = one job per module; Loose Coupling = modules interact via `DomainEventBus` without direct dependencies."],
  ["S2SE · Unit 1 Basics", "What does an RTM (Requirements Traceability Matrix) guarantee?", "Links Business Objective -> FR/NFR ID -> Design -> Test Case so nothing is skipped or built out-of-scope."],
  ["S2SE · Unit 2 PetPal", "PetPal 5 Bengaluru branches & headline ROI (`00-brd-document.md`)?", "Indiranagar, Koramangala, Whitefield, Jayanagar, Hebbal. Lift boosters 46% -> >=80% = +850 visits/yr (₹10.20L/yr; ~8.5-mo payback)."],
  ["S2SE · Unit 2 PetPal", "Explain the Chief Vet hard architectural boundary (`NFR-01` / `TC-18`).", "PetPal stores 0 clinical notes/diagnoses/Rx—only demographics, vaccine dates & `ehrRefId`. `TC-18` asserts `clinicalNotes` payload gets 400/422."],
  ["S2SE · Unit 2 PetPal", "Explain Two-Layer Budget Honesty (`₹2.61L/₹4.26L` vs `₹7.25L/₹9.75L`).", "Layer A (₹3,000/pd labor) hides ₹4.64L/₹5.49L Layer B overheads (EHR bridge, cloud, DPDP, DLT/UPI, 5-clinic rollout). All-in: Core ₹7.25L vs Store ₹9.75L."],
  ["S2SE · Unit 2 PetPal", "Why was `CR-01` (Pet-Food Store, +55 pd) deferred to Phase 2?", "Pushes all-in cost to ₹9.75L (+₹1.75L over ₹8L cap) and delays launch ~5 weeks, hurting the 6-month 80% booster KPI."],
  ["S2SE · Unit 2 PetPal", "Name all 6 steps of SEPM Change Control (`CR-01`).", "1. Capture -> 2. Understand Reason -> 3. Analyse Impact -> 4. Decide (CCB Defer) -> 5. Update Plan (W-02, Charter) -> 6. Implement & Verify v1.0."],
  ["S2SE · Unit 3 UML & CPM", "Difference between UML `<<include>>` and `<<extend>>` in PetPal Use Case?", "`Check Slot Availability` is `<<include>>` (mandatory); `Pay Booking Fee (UPI)` is `<<extend>>` (optional if Pay-at-Clinic)."],
  ["S2SE · Unit 3 UML & CPM", "Name the 6 `Appointment` states & checkout lock in PetPal.", "Requested (10m atomic hold) -> Confirmed -> CheckedIn -> Completed / Cancelled / NoShow (20m grace)."],
  ["S2SE · Unit 3 UML & CPM", "PERT Expected Duration formula & PetPal Critical Path?", "`Te = (O + 4M + P) / 6`. Critical Path `A(7)+B(9)+E(8)+F(7)+G(3) = 34 working days` (`σ = 1.37d`; C & D have 3d float)."],
  ["S2SE · Unit 3 UML & CPM", "Does a 2-day delay on Activity C (`Reminders`) delay launch?", "No — C has 3 days of Total Float, so a 2-day slip stays safely inside its buffer without touching Day 34."],
  ["S2SE · Unit 3 QA", "Verification vs Validation in one crisp contrast?", "Verification = 'Building the product RIGHT (specs/tests)'; Validation = 'Building the RIGHT product (clinic UAT & 80% booster outcome)'."],
  ["S2SE · Unit 3 QA", "7-point BVA values for `pet_age_months [1..360]` & bug caught?", "{0, 1, 2, 180, 359, 360, 361} — caught DEF-01 where age 0 wrongly passed `>= 0` validation."],
  ["S2SE · Unit 3 QA", "PetPal QA metrics (`13` pre + `1` post across `6.5 KLOC`)?", "18/18 TCs PASS; DRE = 13/14 = 92.86% (>=90% benchmark); Defect Density = 14/6.5 = 2.15 defects/KLOC."],
  ["S2SE · Unit 4 Risk", "Define Risk Exposure (`P x I`) and PetPal's Top-3 RMMM scores.", "R-01 Scope Creep (4x5=20); R-02 EHR Privacy Breach (3x5=15); R-03 Reminder DLT Drop (3x4=12)."],
  ["S2SE · Unit 4 Risk", "What was `DEF-14`, the single post-release Pilot Week 1 issue?", "Minor UTC-vs-IST timestamp format on receptionist CSV export—fixed immediately with zero booking/privacy impact."],
  ["S2SE · Unit 4 Viva", "Recite the 30-second PetPal elevator pitch numbers.", "46% -> >=80% boosters (+850 visits, ₹10.20L/yr); 87 pd Core; 34d Critical Path; ₹7.25L all-in < ₹8L cap; EHR excluded; Store CR-01 deferred."],
];

export const S2_SEPM_MIXED_BLITZ = {
  id: "s2_sepm-blitz",
  title: "SEPM · PetPal (#64) Viva Blitz",
  subtitle: "Mixed active check across SDLC, BRD/SRS, UML, PERT/CPM, BVA, DRE & RMMM",
  xp: 40,
  kind: "blitz",
  challenges: [
    S2_SEPM_COURSE.units[0].lessons[1].challenges[0],
    S2_SEPM_COURSE.units[1].lessons[0].challenges[1],
    S2_SEPM_COURSE.units[1].lessons[1].challenges[0],
    S2_SEPM_COURSE.units[1].lessons[1].challenges[1],
    S2_SEPM_COURSE.units[2].lessons[1].challenges[0],
    S2_SEPM_COURSE.units[2].lessons[2].challenges[1],
    S2_SEPM_COURSE.units[3].lessons[0].challenges[0],
    S2_SEPM_COURSE.units[3].lessons[1].challenges[0],
  ],
};
