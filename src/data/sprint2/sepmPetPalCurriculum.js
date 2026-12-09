/**
 * Sem 3 Sprint 2 · SEPM and PetPal (Case Study #64)
 * Plain-English path: SDLC, requirements, design, budget, UML, PERT/CPM, testing and RMMM.
 * Source of truth: /Users/ns/code/final-sem3-sprint2/sepm-petpal/ (problem-statement.md,
 * project-deliverables/00 to 07, study-material/syllabus-notes.md). Every number was re-computed.
 * Story animations: src/components/duolingo/StoryAnimS2Sepm.jsx (one scene per story card).
 */

const mkStory = (title, character, body, visual) => ({
  kind: "story",
  badge: "Step 1 · The real-life story",
  title,
  character,
  body,
  visual,
});

const mkSteps = (title, character, steps, quickCheck) => ({
  kind: "steps",
  badge: "Step 2 · How it works",
  title,
  character,
  steps,
  quickCheck,
});

const mkCode = (title, character, lines) => ({
  kind: "code",
  badge: "Step 3 · From the real project",
  title,
  character,
  lines,
});

export const S2_SEPM_COURSE = {
  id: "s2_sepm",
  title: "S2 · SEPM (PetPal #64)",
  subtitle: "Plan, design, test and defend a booking app for 5 Bengaluru vet clinics",
  badge: "S2SE",
  credits: "Sprint 2 Case #64 · 20-mark viva",
  langTag: "SEPM · UML · Testing · Risk",
  units: [
    /* ───────────────── UNIT 1: SOFTWARE ENGINEERING BASICS ───────────────── */
    {
      id: "s2se_u1",
      unitNum: 1,
      co: "Unit 1 · The basics",
      title: "Unit 1 · Software engineering basics",
      subtitle: "Life cycles, requirements, and splitting code into clean parts",
      guidebook: {
        overview:
          "Software engineering means building software with a plan, so it arrives on time and within budget. First you agree on what the app must do and how well. Then you split the code into parts that each do one job and barely depend on each other.",
        keyPoints: [
          "Hardware wears out and follows a bathtub curve, but software fails when changes add new bugs.",
          "The SDLC (Software Development Life Cycle) runs from requirements to design, coding, testing, deployment and maintenance.",
          "Waterfall suits fixed rules, Incremental ships the core first, Prototype tests ideas early, Spiral checks risk each loop, and Agile works in short sprints.",
          "A functional requirement says what the app does, and a non-functional requirement says how well, with a number.",
          "MoSCoW sorts every feature into Must, Should, Could or Won't have for this release.",
          "Good design has high cohesion, one job per module, and loose coupling, little dependence between modules.",
        ],
        blueprintLabel: "Unit 1 in four lines",
        blueprintCode: `// Functional requirement: what the app does (01-srs-document.md)
FR-05: Lock a chosen 20-minute slot for 10 minutes during checkout.

// Non-functional requirement: how well, with a number you can test
NFR-07: Slot search responds in <= 1.5 s (95th percentile) with 150 users at once.

// Design rules
High cohesion:  VaccinationRecord owns computeNextDueDate() and nothing else.
Loose coupling: Appointment publishes events; ReminderJob and DashboardProjection listen on their own.`,
        comparisonTable: {
          headers: ["Term", "Everyday example", "What to say in the viva"],
          rows: [
            ["Waterfall vs Agile", "A printed wedding card vs weekly food tastings", "Waterfall for fixed rules, Agile when users keep changing their minds"],
            ["Functional vs non-functional", "The phone makes calls vs the battery lasts 18 hours", "A non-functional requirement always has a number to test"],
            ["High cohesion", "A drawer that holds only spoons", "Each class has one job, so it is easy to name and test"],
            ["Loose coupling", "A TV remote that works without wires", "You can swap the SMS company without touching the dashboard"],
          ],
        },
        labProblems: [
          "Why does changing a working app add new bugs, when software never wears out?",
          "Rewrite 'the dashboard should be fast and secure' as two testable requirements.",
          "Explain high cohesion and loose coupling using a restaurant, in 20 seconds.",
        ],
      },
      lessons: [
        {
          id: "s2se-u1-l1",
          title: "Why software needs a plan",
          subtitle: "The SDLC stages and five process models, starting from zero",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Plan first, then build",
            zeroPrereqTag: "Ground zero",
            cards: [
              mkStory(
                "A wedding caterer who skipped the questions",
                "byte",
                [
                  "Suresh runs a catering business in Lucknow. A family books him for a wedding with 400 guests at ₹350 a plate. That is a ₹1.4 lakh order.",
                  "Last year he started cooking before asking enough questions. On the day, 150 guests wanted Jain food with no onion or garlic. He cooked again and lost money.",
                  "Now he works in stages: ask, plan, cook, taste, serve, then collect feedback. Software teams call these stages the **SDLC** (Software Development Life Cycle). PetPal follows it too, agreeing on the 5 clinics' needs before spending its 87 person-days.",
                ],
                {
                  type: "arrows",
                  nodes: ["Requirements", "Design", "Coding", "Testing", "Deployment", "Maintenance"],
                  caption: "The six SDLC stages, in order. Suresh's version: ask, plan, cook, taste, serve, feedback.",
                }
              ),
              mkSteps(
                "Five ways to run the stages",
                "nova",
                [
                  "**Waterfall**: finish each stage fully before the next, like steps down a staircase. It suits rules that won't change, such as a tax calculator.",
                  "**Incremental**: ship a small working core first, then add features in later releases. PetPal's plan works this way, with the store left for Phase 2.",
                  "**Prototype**: build a quick rough version so users can try it and say what's missing. It suits users who aren't sure what they want.",
                  "**Spiral**: repeat loops of plan, check risks, build and review. It suits large, risky projects, but it is slow and costly for small ones.",
                  "**Agile**, for example Scrum: deliver working features every 1 to 4 weeks and change course from feedback. It suits needs that keep changing.",
                ],
                {
                  prompt: "A tax calculator's rules are fixed for the whole year. Which model fits best?",
                  options: ["Waterfall", "Prototype", "Spiral"],
                  answer: "Waterfall",
                  explain: "The rules won't change, so each stage can be finished once. That is Waterfall.",
                }
              ),
              mkCode("Where the plan shows up in PetPal", "rex", [
                ["Document Standard: IEEE Std 830-1998 (Tailored for Agile-Hybrid Delivery)", "The PetPal SRS follows the IEEE 830 format and is delivered in an Agile-hybrid way."],
                ["Baseline Effort: 87 Person-Days", "A person-day is one person working for one day. PetPal's core needs 87 of them."],
                ["Execution Duration: 34 Working Days (+ Week 1 Discovery/Charter)", "Requirements and the charter come first, in Week 1, just like Suresh's questions."],
                ["W-02: Online Pet-Food Store (+55 person-days) | W (Phase 2)", "Core first, extras later. That is the incremental idea."],
              ]),
            ],
          },
          keyIdea: {
            summary: "The SDLC is the set of stages from requirements to maintenance. Choose a process model by how settled the requirements are.",
            invariant: "Agree on scope, risks and releases before writing big code.",
            time: "5 min read",
            space: "SEPM Module I",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "A car's parts wear out with age. Why does software still fail more over time?",
              options: [
                "Each change can add new bugs to working code",
                "Code files slowly rust on the disk",
                "Computers forget old code after a year",
                "Tests delete themselves after launch",
              ],
              answer: "Each change can add new bugs to working code",
              explain: "Software has no parts that wear out. Its failures spike after changes, because each fix can break something else.",
            },
            {
              type: "matchpairs",
              prompt: "Match each model to when it fits best.",
              pairs: [
                ["Waterfall", "Rules are fixed, like a tax calculator"],
                ["Incremental", "Ship a working core now, extras later"],
                ["Prototype", "Users aren't sure what they want yet"],
                ["Spiral", "A large, risky project checked every loop"],
              ],
              explain: "Each model fits a different level of certainty and risk.",
            },
            {
              type: "truefalse",
              prompt: "In Scrum, the Sprint Backlog holds every idea for the whole product.",
              answer: false,
              explain: "That is the Product Backlog. The Sprint Backlog holds only the work picked for the current sprint.",
            },
            {
              type: "mcq",
              prompt: "Hardware failures form a curve: many early, few in the middle, many at wear-out. What is it called?",
              options: ["The bathtub curve", "The bell curve", "The learning curve", "The S-curve"],
              answer: "The bathtub curve",
              explain: "High at the start, low in the middle and high again at the end. Drawn out, it looks like a bathtub.",
            },
            {
              type: "predict",
              prompt: "Halfway through, the sponsor asks for an unplanned pet-food store. What should the team do first?",
              options: [
                "Log it as a change and work out its cost and delay",
                "Quietly say yes and hope testing goes faster",
                "Stop writing requirements for the rest of the project",
                "Throw away the plan and build a prototype",
              ],
              answer: "Log it as a change and work out its cost and delay",
              explain: "A formal change request shows the real cost before anyone agrees. PetPal did this with CR-01.",
            },
          ],
        },
        {
          id: "s2se-u1-l2",
          title: "Requirements: what the app does, how well",
          subtitle: "Functional and non-functional requirements, MoSCoW, and finding out what users need",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Turn vague wishes into testable promises",
            zeroPrereqTag: "Ground zero",
            cards: [
              mkStory(
                "The blouse that was quick and comfortable",
                "byte",
                [
                  "Kavita gives her tailor in Jaipur a blouse order. She asks for a back zip, a comfortable fit and quick delivery.",
                  "The zip is easy to check: it's there or it isn't. But to Kavita, quick meant 3 days, and the tailor took 9. Nobody wrote a number, so both feel they were right.",
                  "The zip is a **functional requirement**: something the product does. 'Ready in 3 days' is a non-functional requirement (NFR), because it says how well, with a number. PetPal's requirements document lists 12 functional and 8 non-functional requirements, and every NFR has a number.",
                ],
                {
                  type: "compare",
                  left: { label: "Testable", value: "Ready in 3 days", sub: "On time or not, no argument" },
                  right: { label: "Vague", value: "Quick", sub: "3 days to her, 9 days to him" },
                  caption: "If you can't test it with a number, rewrite it.",
                }
              ),
              mkSteps(
                "Five tools for writing requirements",
                "nova",
                [
                  "A **functional requirement** (FR) is something the app does. Example: FR-05 holds a chosen 20-minute slot for 10 minutes while the owner pays.",
                  "A **non-functional requirement** (NFR) is how well it works, with a number. Example: NFR-07 says slot search answers within 1.5 seconds for 95% of requests.",
                  "**MoSCoW** sorts features into Must, Should, Could and Won't have. PetPal's 12 FRs are 8 Must, 3 Should and 1 Could, plus 2 Won't items.",
                  "**Elicitation** means finding out what users need. PetPal read 3 months of paper registers, then held a 4-hour workshop with all 4 user groups.",
                  "A **traceability matrix** (RTM) links each requirement to the tests that check it. Example: FR-12 links to tests TC-17 and TC-18.",
                ],
                {
                  prompt: "Which one is a proper non-functional requirement?",
                  options: [
                    "At least 99% of reminders go out within 15 minutes of 09:00 IST",
                    "The reminder screen should feel nice to use",
                  ],
                  answer: "At least 99% of reminders go out within 15 minutes of 09:00 IST",
                  explain: "It has numbers a tester can check. This is PetPal's NFR-03.",
                }
              ),
              mkCode("Real lines from PetPal's SRS", "rex", [
                ["NFR-07: Slot search and booking respond in <= 1.5 s (95th percentile) under 150 concurrent users", "95th percentile means 95 out of 100 requests must be this fast. The load test measured 0.88 s."],
                ["NFR-03: >= 99.0% of reminders dispatched within ±15 min of 09:00 IST", "Reminders must go out on time, and 99% is a target you can measure."],
                ["MoSCoW: 8 Must, 3 Should, 1 Could, plus W-01 and W-02 (Won't)", "Writing down what you won't build stops people assuming it's free."],
                ["W-01: In-app clinical notes, lab PDFs and e-prescriptions | W (Never)", "This Won't item is the Chief Vet's rule, written into the SRS."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Functional requirements say what the app does. Non-functional requirements say how well, with numbers. MoSCoW sets priority, and the RTM links each one to a test.",
            invariant: "Every NFR needs a number and a way to test it.",
            time: "5 min read",
            space: "SEPM Module II",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Which line in this draft SRS can't be tested?",
              lines: [
                "FR-01: Owner registers with a verified mobile number and adds a pet.",
                "NFR-03: At least 99% of reminders go out within 15 min of 09:00 IST.",
                "Draft NFR: The clinic dashboard should load fast and look modern.",
                "W-01: Clinical notes stay in the clinic's own EHR software.",
              ],
              bugLine: 2,
              explain: "'Fast' and 'modern' have no numbers, so no test can pass or fail them. Write something like 'loads in 1.5 seconds or less'.",
            },
            {
              type: "matchpairs",
              prompt: "Match each MoSCoW tag to a PetPal example.",
              pairs: [
                ["Must have", "FR-05: book a slot with a 10-minute hold"],
                ["Should have", "FR-03: digital vaccine card with a QR code"],
                ["Could have", "FR-10: automatic refunds for early cancels"],
                ["Won't have", "W-02: the online pet-food store"],
              ],
              explain: "Must items block launch, Should items matter but can wait, Could items need spare time, and Won't items are out of this release.",
            },
            {
              type: "truefalse",
              prompt: "A traceability matrix (RTM) links each requirement to the tests that check it.",
              answer: true,
              explain: "That way nothing is built without a test, and no requirement is forgotten.",
            },
            {
              type: "mcq",
              prompt: "Why did PetPal read old paper registers before holding the workshop?",
              options: [
                "Old records show real cases that users forget to mention",
                "So the team never has to talk to users",
                "To make the final report longer",
                "Because UML needs paper records",
              ],
              answer: "Old records show real cases that users forget to mention",
              explain: "Records show what really happens. The workshop then settles priorities between the 4 user groups.",
            },
          ],
        },
        {
          id: "s2se-u1-l3",
          title: "Clean design: cohesion and coupling",
          subtitle: "Why each module should do one job and barely depend on others",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "modularity",
          fromScratch: {
            conceptTitle: "One job each, and a rail in between",
            zeroPrereqTag: "Ground zero",
            cards: [
              mkStory(
                "The cashier who kept running into the kitchen",
                "byte",
                [
                  "Anil runs an Udupi restaurant in Bengaluru. His cashier used to run into the kitchen to shout every order at the cook.",
                  "On a Sunday with 300 orders, the cashier got stuck on a long bill. The cook stood waiting with nothing to make, and the whole line froze.",
                  "Anil put up a ticket rail, so the cashier only bills and the cook only cooks. One job each is **high cohesion**, and talking only through the rail is loose coupling. PetPal works the same way, with modules posting events on a shared bus.",
                ],
                {
                  type: "compare",
                  left: { label: "Loose coupling", value: "Ticket rail", sub: "Modules share events, not code" },
                  right: { label: "Tight coupling", value: "Shouting", sub: "One slow part stops the rest" },
                  caption: "Aim for high cohesion inside each module and loose coupling between them.",
                }
              ),
              mkSteps(
                "Cohesion and coupling in PetPal",
                "nova",
                [
                  "**Cohesion** asks whether everything inside one module belongs together. High cohesion: VaccinationRecord only does vaccine date math.",
                  "**Low cohesion** is one big class doing unrelated jobs. Example: an AppHelper class that runs SQL, payments, SMS and CSV export, so one fix can break the rest.",
                  "**Coupling** asks how much one module depends on another's insides. Tight coupling means a change to the dashboard can break the reminders.",
                  "PetPal's fix: Appointment publishes events like AppointmentCompleted on the DomainEventBus. ReminderJob and DashboardProjection each listen, and neither calls the other.",
                ],
                {
                  prompt: "You swap the SMS company used inside ReminderJob. How much of DashboardProjection must change?",
                  options: ["None of it", "All of its queries"],
                  answer: "None of it",
                  explain: "The two modules only share events through the bus. Neither knows how the other works inside.",
                }
              ),
              mkCode("Real lines from PetPal's class diagram", "rex", [
                ["VaccinationRecord: + computeNextDueDate()", "All vaccine date math lives in this one method. That is high cohesion."],
                ["DomainEventBus: + publish(event), + subscribe(handler)", "The bus does two things: it takes events in and hands them to listeners."],
                ["ReminderJob: + evaluateRules(DecisionTable), + dispatchWithRetry()", "ReminderJob only decides who gets a reminder and sends it."],
                ["Loose Coupling: ReminderJob & DashboardProjection never call each other", "So a slow dashboard report can't delay the 09:00 IST reminders."],
              ]),
            ],
          },
          keyIdea: {
            summary: "High cohesion means each module does one job. Loose coupling means modules talk through events or simple interfaces, not each other's insides.",
            invariant: "High cohesion plus loose coupling makes changes safer.",
            time: "5 min read",
            space: "SEPM Module III",
          },
          challenges: [
            {
              type: "truefalse",
              prompt: "When Appointment publishes AppointmentCompleted on the DomainEventBus, ReminderJob and DashboardProjection don't need to know about each other.",
              answer: true,
              explain: "Each one just listens for the event. That is loose coupling.",
            },
            {
              type: "spotbug",
              prompt: "Which line ties checkout to slow reporting work?",
              lines: [
                "function completeAppointment(apptId) {",
                "  appt.status = 'Completed';",
                "  vaccinationLedger.updateBoosterDate(appt.petId);",
                "  dashboardSpreadsheetGenerator.rebuildAll5ClinicsSlowCsv();",
                "}",
              ],
              bugLine: 3,
              explain: "Rebuilding a 5-clinic CSV inside checkout makes the receptionist wait. Publish an event and let the dashboard update later.",
            },
            {
              type: "mcq",
              prompt: "One class called AppHelper runs SQL, payment secrets, SMS text and CSV export. What is this?",
              options: ["Low cohesion", "High cohesion", "Loose coupling", "Good modular design"],
              answer: "Low cohesion",
              explain: "Unrelated jobs are mixed in one class. It is hard to name, test and fix.",
            },
            {
              type: "codeblocks",
              prompt: "Put the event flow in order, from the vet's click to the background work.",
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
              explain: "The vet's click finishes fast. Reminders and the dashboard catch up on their own.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 2: THE PETPAL CASE AND BUDGET ───────────────── */
    {
      id: "s2se_u2",
      unitNum: 2,
      co: "Unit 2 · The PetPal case",
      title: "Unit 2 · PetPal's business case and budget",
      subtitle: "Why the clinics need it, the Chief Vet's rule, and the ₹8 lakh cap",
      guidebook: {
        overview:
          "Case Study #64 is PetPal, a booking and reminder app for 5 vet clinics in Bengaluru. Today only 46% of pets get their booster shots on time. The goal is 80% within 6 months, inside an ₹8 lakh budget. The Chief Vet adds one hard rule: PetPal must never store clinical notes.",
        keyPoints: [
          "The 5 clinics are in Indiranagar, Koramangala, Whitefield, Jayanagar and Hebbal.",
          "Raising boosters from 46% to 80% adds about 850 visits a year.",
          "Each person-day costs ₹3,000, so the core's 87 person-days cost ₹2.61 lakh in wages.",
          "The store adds 55 person-days, and its wages alone still look under the ₹8 lakh cap.",
          "With rollout costs added, the core costs ₹7.25 lakh and the store version ₹9.75 lakh.",
          "PetPal stores 0 clinical notes and links to the clinic's own records with a read-only ehrRefId.",
        ],
        blueprintLabel: "PetPal's money math",
        blueprintCode: `// Business case (00-brd-document.md)
2,500 pets x 46% = 1,150 visits      2,500 pets x 80% = 2,000 visits
Extra visits = 2,000 - 1,150 = 850 a year
850 x ₹1,200 = ₹10,20,000 a year
Payback = ₹7,25,000 / ₹10,20,000 x 12 = about 8.5 months

// Layer A: wages only, at ₹3,000 per person-day (04-estimation-and-budget.md)
Core:  87 x ₹3,000  = ₹2,61,000
Store: 142 x ₹3,000 = ₹4,26,000     // under ₹8,00,000, but wages only

// Layer A + Layer B (rollout costs for 5 live clinics)
Core:  ₹2,61,000 + ₹4,64,000 = ₹7,25,000   // ₹75,000 under the cap
Store: ₹4,26,000 + ₹5,49,000 = ₹9,75,000   // ₹1,75,000 over the cap (21.9%)`,
        comparisonTable: {
          headers: ["Item", "Core only (approved)", "Core + store (deferred)"],
          rows: [
            ["Work in the WBS", "87 person-days", "142 person-days, 63.2% more"],
            ["Layer A: wages at ₹3,000 a day", "₹2,61,000", "₹4,26,000"],
            ["Layer B: rollout costs", "₹4,64,000", "₹5,49,000"],
            ["Total against the ₹8,00,000 cap", "₹7,25,000, so ₹75,000 under", "₹9,75,000, so ₹1,75,000 over"],
            ["Time to launch", "34 working days", "About 58 working days"],
          ],
        },
        labProblems: [
          "₹4.26 lakh is less than ₹8 lakh. Why does the store still break the budget?",
          "Name the 6 change control steps PetPal used for the store request, CR-01.",
          "How does PetPal let a vet see medical history without storing any clinical notes?",
        ],
      },
      lessons: [
        {
          id: "s2se-u2-l1",
          title: "PetPal: the problem and the hard rule",
          subtitle: "The business case, 4 user groups, and the Chief Vet's no-notes rule",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Why the business case and the rules shape the app",
            zeroPrereqTag: "Case #64",
            cards: [
              mkStory(
                "Bruno's missed booster",
                "byte",
                [
                  "Lakshmi lives in Bengaluru with her dog, Bruno. His paper vaccine card got lost, and the clinic phone was busy from 08:30 to 11:30. She missed his rabies booster.",
                  "She is not alone: across the 5 clinics, only 46% of pets get boosters on time. The clinic chain wants an app, but the Chief Vet sets one rule. Medical notes stay in the clinic's own software and are never copied.",
                  "A **Business Requirements Document** (BRD) explains why a project is worth doing. PetPal's BRD aims to lift on-time boosters to 80%, about 850 more visits a year. The Chief Vet's rule becomes a hard limit: 0 clinical notes in PetPal.",
                ],
                {
                  type: "compare",
                  left: { label: "PetPal keeps", value: "Dates + ehrRefId", sub: "Pet details, vaccine dates, a read-only link" },
                  right: { label: "Clinic EHR keeps", value: "Clinical notes", sub: "Diagnoses, lab reports, prescriptions" },
                  caption: "The Chief Vet's rule: 0 clinical notes in PetPal, checked by test TC-18.",
                }
              ),
              mkSteps(
                "What the BRD and SRS say",
                "nova",
                [
                  "The **BRD** answers why. It estimates 2,500 eligible pets a year, and 46% of them is 1,150 visits.",
                  "At 80%, visits rise to 2,000. The 850 extra visits, at about ₹1,200 each, bring ₹10.20 lakh a year.",
                  "The **SRS** (Software Requirements Specification) answers what. It lists 12 functional and 8 non-functional requirements for developers and testers.",
                  "PetPal serves 4 user groups: pet owners, vets, receptionists and the managing partner. A receptionist sees only their own branch, 1 of 5.",
                  "An **EHR** (electronic health record) is the clinic's existing medical software. Vets click a read-only ehrRefId link in PetPal to open it.",
                ],
                {
                  prompt: "A vet in PetPal wants to read a dog's old surgery notes. What happens?",
                  options: [
                    "PetPal opens the clinic's EHR through the ehrRefId link",
                    "PetPal shows its own copy of the notes",
                  ],
                  answer: "PetPal opens the clinic's EHR through the ehrRefId link",
                  explain: "The notes stay in the EHR. Copying them would break NFR-01 and the Chief Vet's rule.",
                }
              ),
              mkCode("The numbers and the guard", "rex", [
                ["850 visits x ₹1,200 = ₹10,20,000 a year", "The extra booster revenue the BRD expects from going 46% to 80%."],
                ["Payback = ₹7,25,000 / ₹10,20,000 x 12 = about 8.5 months", "The extra revenue covers the whole Phase 1 cost in about 8.5 months."],
                ["12 FRs: 8 Must, 3 Should, 1 Could | 8 NFRs, each with a number", "Counted from the tables in 01-srs-document.md."],
                ["POST /appointments { \"clinicalNotes\": \"fever\" } returns 400/422 (TC-18)", "The test sends clinical notes on purpose, and the app must refuse them."],
              ]),
            ],
          },
          keyIdea: {
            summary: "The BRD explains why PetPal is worth building: 46% to 80% on-time boosters. The SRS lists 12 FRs and 8 NFRs. PetPal stores 0 clinical notes.",
            invariant: "0 clinical notes, and each receptionist sees only their branch.",
            time: "5 min read",
            space: "Case #64",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does PetPal keep the BRD and the SRS as two separate documents?",
              options: [
                "The BRD explains why and the value; the SRS lists what to build and test",
                "The BRD is written after launch; the SRS before it",
                "The BRD holds passwords; the SRS holds colours",
                "They are the same text in two fonts",
              ],
              answer: "The BRD explains why and the value; the SRS lists what to build and test",
              explain: "The sponsor signs the BRD for the business case. Developers and testers work from the SRS.",
            },
            {
              type: "spotbug",
              prompt: "Which schema line breaks the Chief Vet's rule, NFR-01?",
              lines: [
                "CREATE TABLE pet_profiles (",
                "  pet_id UUID PRIMARY KEY, owner_id UUID NOT NULL,",
                "  age_months INT CHECK (age_months BETWEEN 1 AND 360),",
                "  clinical_diagnosis_notes TEXT, -- doctor symptoms & Rx",
                "  ehr_ref_id VARCHAR(64) NOT NULL",
                ");",
              ],
              bugLine: 3,
              explain: "A clinical notes column copies medical data into PetPal. Keep only ehr_ref_id, which links to the clinic's EHR.",
            },
            {
              type: "truefalse",
              prompt: "A Whitefield receptionist should be able to edit Koramangala bookings, in case someone calls the wrong branch.",
              answer: false,
              explain: "NFR-01 limits each receptionist to 1 of the 5 branches. Only the managing partner sees all 5.",
            },
            {
              type: "predict",
              prompt: "Extra booster revenue is ₹10.20 lakh a year. Phase 1 costs ₹7.25 lakh. Roughly how soon does it pay back?",
              options: ["About 8.5 months", "About 14 years", "About 2 days", "It never pays back"],
              answer: "About 8.5 months",
              explain: "₹7.25 lakh ÷ ₹10.20 lakh × 12 ≈ 8.5 months. Like the BRD, this counts revenue, not profit.",
            },
          ],
        },
        {
          id: "s2se-u2-l2",
          title: "Scope creep and the two-layer budget",
          subtitle: "Why ₹4.26 lakh in wages still breaks an ₹8 lakh budget",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "change",
          fromScratch: {
            conceptTitle: "Show the full cost before saying yes",
            zeroPrereqTag: "Case #64 budget",
            cards: [
              mkStory(
                "Neha's kitchen and the balcony garden",
                "byte",
                [
                  "Neha has ₹2 lakh to redo her kitchen in Pune. The carpenter's wages are ₹50,000, and tiles and fittings cost ₹1.2 lakh. At ₹1.7 lakh, she is safely under budget.",
                  "Midway, she asks for a balcony garden too. The carpenter says it adds only ₹25,000 in wages. But pots, plants and waterproofing add ₹60,000, and the total hits ₹2.55 lakh.",
                  "Extra work that sneaks in after the plan is signed is **scope creep**. PetPal's pet-food store looks cheap on wages alone: ₹4.26 lakh, under the ₹8 lakh cap. With its other costs added, it really comes to ₹9.75 lakh.",
                ],
                {
                  type: "compare",
                  left: { label: "Core only, 87 person-days", value: "₹7.25 lakh", sub: "₹2.61L wages + ₹4.64L other costs" },
                  right: { label: "With store, 142 person-days", value: "₹9.75 lakh", sub: "₹4.26L wages + ₹5.49L other costs" },
                  caption: "Against the ₹8 lakh cap, the core fits with ₹75,000 spare. The store version is ₹1.75 lakh over.",
                }
              ),
              mkSteps(
                "Two cost layers and six change steps",
                "nova",
                [
                  "**Layer A** is wages only, at ₹3,000 per person-day. The core costs ₹2.61 lakh, and the store version ₹4.26 lakh.",
                  "**Layer B** is everything else 5 live clinics need, such as the EHR link, cloud, a privacy audit and SMS fees. It adds ₹4.64 lakh for the core.",
                  "The store adds ₹85,000 to Layer B. So the core totals ₹7.25 lakh, and the store version ₹9.75 lakh.",
                  "**Change control** handles new requests in 6 steps: capture, understand the reason, analyse impact, decide, update the plan, then implement and verify.",
                  "For the store request, CR-01, the Change Control Board chose to defer it to Phase 2. The SRS tags it W-02, Won't have in this release.",
                ],
                {
                  prompt: "An examiner says ₹4.26 lakh is under ₹8 lakh. What is your reply?",
                  options: [
                    "That's wages only; with other costs the store version is ₹9.75 lakh",
                    "Developers don't like building shops",
                  ],
                  answer: "That's wages only; with other costs the store version is ₹9.75 lakh",
                  explain: "₹4.26 lakh plus ₹5.49 lakh of other costs is ₹9.75 lakh. That is ₹1.75 lakh, or 21.9%, over the cap.",
                }
              ),
              mkCode("PetPal's budget sheet", "rex", [
                ["Layer A: 87 x ₹3,000 = ₹2,61,000 | 142 x ₹3,000 = ₹4,26,000", "Wages only. Both look under ₹8 lakh, and that is the trap."],
                ["Layer B: ₹1.20L + ₹1.10L + ₹0.95L + ₹0.65L + ₹0.74L = ₹4.64L", "EHR link, a year of cloud, PM and privacy audit, SMS and payment fees, and rollout."],
                ["Store adds to Layer B: +₹85,000, so Layer B = ₹5,49,000", "The store needs image hosting, a GST and returns review, extra fees and stock setup."],
                ["Core = ₹7,25,000 (₹75,000 spare) | Store = ₹9,75,000 (+₹1,75,000)", "₹1.75 lakh over an ₹8 lakh cap is 21.9% over."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Scope creep is unplanned work added after sign-off. Show both cost layers: the core costs ₹7.25 lakh and the store version ₹9.75 lakh, against an ₹8 lakh cap.",
            invariant: "No new feature goes in without all 6 change control steps.",
            time: "5 min read",
            space: "Budget and change control",
          },
          challenges: [
            {
              type: "fillblank",
              prompt: "Fill in the core's total cost: Layer A ₹2.61 lakh plus Layer B ₹4.64 lakh.",
              codeBefore: "const CORE_ALL_IN = ",
              codeAfter: "; // ₹75,000 under the ₹8,00,000 cap",
              options: ["725000", "261000", "426000", "975000"],
              answer: "725000",
              explain: "₹2,61,000 + ₹4,64,000 = ₹7,25,000. That leaves ₹75,000 spare under the cap.",
            },
            {
              type: "codeblocks",
              prompt: "Put PetPal's 6 change control steps for CR-01 in order.",
              tokens: [
                "3. Analyse impact: +55 person-days, ₹9.75 lakh, 5 weeks late",
                "1. Capture CR-01 in the change log",
                "5. Update the plan: tag W-02, lock the charter",
                "2. Understand why the partner wants a store",
                "6. Ship the core only, then verify",
                "4. Decide: the board defers the store to Phase 2",
              ],
              answerTokens: [
                "1. Capture CR-01 in the change log",
                "2. Understand why the partner wants a store",
                "3. Analyse impact: +55 person-days, ₹9.75 lakh, 5 weeks late",
                "4. Decide: the board defers the store to Phase 2",
                "5. Update the plan: tag W-02, lock the charter",
                "6. Ship the core only, then verify",
              ],
              explain: "Always analyse the impact before deciding, and update the plan after.",
            },
            {
              type: "mcq",
              prompt: "Which costs make up Layer B?",
              options: [
                "EHR link, cloud, privacy audit, SMS and payment fees, rollout",
                "500 keyboards for pet owners",
                "Rewriting the app in assembly",
                "New brand fonts",
              ],
              answer: "EHR link, cloud, privacy audit, SMS and payment fees, rollout",
              explain: "Going live in 5 clinics needs links, hosting, legal checks, gateway fees and staff training, not just coding.",
            },
            {
              type: "truefalse",
              prompt: "Delaying launch by 5 weeks to add the store would help PetPal reach 80% boosters within 6 months.",
              answer: false,
              explain: "A late launch leaves fewer months to raise boosters. It also breaks the ₹8 lakh budget.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 3: UML, SCHEDULING AND TESTING ───────────────── */
    {
      id: "s2se_u3",
      unitNum: 3,
      co: "Unit 3 · Design, schedule, tests",
      title: "Unit 3 · UML, scheduling and testing",
      subtitle: "Five matching diagrams, a 34-day critical path, and how PetPal was tested",
      guidebook: {
        overview:
          "This unit covers design, planning and testing. PetPal's 5 UML diagrams use the same names everywhere. Its schedule has a 34-day critical path. Its tests passed 18 out of 18, with a DRE of 92.86%.",
        keyPoints: [
          "All 5 UML diagrams share the same actors, classes and 6 appointment states.",
          "Check Slot Availability is an include link because it always runs, while Pay Booking Fee is an extend link because it is optional.",
          "PERT expected time is Te = (O + 4M + P) / 6.",
          "The critical path A, B, E, F, G takes 7 + 9 + 8 + 7 + 3 = 34 working days.",
          "Task C, reminders, and task D, payments, each have 3 days of float.",
          "PetPal caught 13 bugs before launch and 1 after, giving a DRE of 92.86%.",
        ],
        blueprintLabel: "The formulas in this unit",
        blueprintCode: `// PERT: the most likely guess counts 4 times
Te    = (O + 4*M + P) / 6
sigma = (P - O) / 6

// PetPal's network (03-project-plan-and-charter.md)
Critical path A(7) B(9) E(8) F(7) G(3) = 34 working days, float 0
C (reminders, 6 days): ES 7,  EF 13, LF 16  -> float 3   (runs alongside B)
D (payments, 5 days):  ES 16, EF 21, LF 24  -> float 3   (runs alongside E)

// Quality (05-test-plan-and-evidence.md)
DRE            = 13 / (13 + 1) * 100 = 92.86%
Defect density = 14 / 6.5 KLOC = 2.15 defects per KLOC`,
        comparisonTable: {
          headers: ["Technique", "PetPal example", "What it caught or prevents"],
          rows: [
            ["Use case: include vs extend", "Booking always checks slots; paying online is optional", "Pay-at-clinic owners aren't forced to pay online"],
            ["State diagram", "Requested holds a slot 10 minutes; NoShow after 20 minutes late", "Two owners can't hold the same slot"],
            ["BVA on pet age 1 to 360", "Tested -1, 0, 1, 2, 120, 359, 360 and 361", "DEF-01: age 0 was wrongly accepted"],
            ["Decision table R1 to R8", "Days to due date, booked, opted in, sent in last 24 hours", "DEF-08 double send and DEF-09 opt-out ignored"],
          ],
        },
        labProblems: [
          "Find Te for a task with O = 5, M = 8 and P = 17 days.",
          "Task C slips 2 days. Separately, task E slips 2 days. Which one moves the launch?",
        ],
      },
      lessons: [
        {
          id: "s2se-u3-l1",
          title: "UML: five views of one app",
          subtitle: "Use case, class, sequence, activity and state diagrams that never disagree",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "uml",
          fromScratch: {
            conceptTitle: "Five drawings, one set of names",
            zeroPrereqTag: "UML",
            cards: [
              mkStory(
                "Three house plans that disagreed",
                "byte",
                [
                  "Arjun is building a house in Indore. His architect draws 3 plans: a floor plan, a wiring plan and a plumbing plan.",
                  "The wiring plan puts the kitchen on the left, but the floor plan puts it on the right. The electrician cuts into the wrong wall, and the fix costs ₹15,000.",
                  "**UML** (Unified Modeling Language) is a set of standard diagrams that show software from different sides, like house plans. PetPal draws 5 of them. All 5 use the same 4 actors and the same 6 appointment states.",
                ],
                {
                  type: "arrows",
                  nodes: ["Requested", "Confirmed", "CheckedIn", "Completed"],
                  caption: "The normal path of an appointment. It can also end as Cancelled or NoShow.",
                }
              ),
              mkSteps(
                "The five diagrams in plain words",
                "nova",
                [
                  "**Use case diagram**: who can do what. Check Slot Availability is an include link because every booking runs it, while Pay Booking Fee is an extend link because it's optional.",
                  "**Class diagram**: the data boxes and how they link. For example, a pet's ageMonths must be between 1 and 360.",
                  "**Sequence diagram**: messages between parts in time order, read top to bottom. PetPal's shows a booking, then the 09:00 IST reminder.",
                  "**Activity diagram**: a flowchart split into lanes, one per role. Lane 4 shows the vet writing notes in the clinic's own EHR, not in PetPal.",
                  "**State diagram**: the stages one object goes through. An appointment goes Requested, Confirmed, CheckedIn and Completed, or ends as Cancelled or NoShow.",
                ],
                {
                  prompt: "Why is Check Slot Availability an include, but Pay Booking Fee an extend?",
                  options: [
                    "Every booking checks slots; paying online is optional",
                    "Paying costs more than checking slots",
                  ],
                  answer: "Every booking checks slots; paying online is optional",
                  explain: "Include means the step always runs. Extend means it runs only in some cases, here when the owner pays online.",
                }
              ),
              mkCode("PetPal's appointment state rules", "rex", [
                ["selectSlot: enter Requested (10-min checkout slot hold)", "Picking a slot holds it for 10 minutes, so nobody else can take it."],
                ["timeout(>10m) / abandon", "If payment isn't finished within 10 minutes, the hold ends and the slot is freed."],
                ["reschedule [>=4h before slot]", "A confirmed booking can move only if it's at least 4 hours away."],
                ["graceExpired(>20m): NoShow, slot freed", "If the pet is more than 20 minutes late, the slot is released."],
              ]),
            ],
          },
          keyIdea: {
            summary: "UML shows one app from 5 sides. PetPal keeps the same names in all 5 diagrams, and an appointment moves Requested, Confirmed, CheckedIn, Completed.",
            invariant: "An include step always runs; an extend step runs only sometimes.",
            time: "5 min read",
            space: "SEPM Module III",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does a Requested appointment hold its slot for 10 minutes?",
              options: [
                "It stops two owners booking the same 20-minute slot while one pays",
                "It makes owners read a privacy notice",
                "It pauses the database each morning",
                "It gives receptionists time to print",
              ],
              answer: "It stops two owners booking the same 20-minute slot while one pays",
              explain: "The hold keeps the slot safe during payment. If the owner gives up, it is released after 10 minutes.",
            },
            {
              type: "truefalse",
              prompt: "In a use case diagram, an include link marks an optional step that rarely runs.",
              answer: false,
              explain: "Include marks a step that always runs. Extend marks an optional one.",
            },
            {
              type: "spotbug",
              prompt: "Which line breaks the rule that all 5 diagrams tell the same story?",
              lines: [
                "The use case boundary leaves out clinical notes and the pet-food store.",
                "Class Pet holds non-clinical details plus ehrRefId.",
                "Activity lane 4 has PetPal save the vet's prescription text.",
                "Sequence phase B runs ReminderJob at 09:00 IST with retries.",
              ],
              bugLine: 2,
              explain: "Lane 4 shows the vet writing notes in the clinic's own EHR. PetPal never stores prescriptions.",
            },
            {
              type: "codeblocks",
              prompt: "Put the normal appointment states in order.",
              tokens: ["Completed", "Requested (10m hold)", "CheckedIn", "Confirmed"],
              answerTokens: ["Requested (10m hold)", "Confirmed", "CheckedIn", "Completed"],
              explain: "Hold the slot, confirm the booking, check in at the desk, then finish the visit.",
            },
          ],
        },
        {
          id: "s2se-u3-l2",
          title: "PERT and CPM: the 34-day critical path",
          subtitle: "Why a 2-day slip in reminders is safe, but not in the dashboard",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "cpm",
          fromScratch: {
            conceptTitle: "Which tasks can wait, and which can't",
            zeroPrereqTag: "PERT and CPM",
            cards: [
              mkStory(
                "Farah's biryani and the raita that could wait",
                "byte",
                [
                  "Farah is cooking dinner for guests in Hyderabad. The biryani takes 90 minutes from start to finish. The raita takes only 10 minutes and can be made any time in between.",
                  "If she starts the raita 20 minutes late, dinner is still ready at minute 90. If the biryani starts 20 minutes late, dinner slips to minute 110.",
                  "The longest chain of tasks is the **critical path**, and it has no spare time. Spare time on other tasks is called float. PetPal's critical path takes 34 working days, and the reminders task has 3 days of float.",
                ],
                {
                  type: "arrows",
                  nodes: ["A 7d", "B 9d", "E 8d", "F 7d", "G 3d"],
                  caption: "PetPal's critical path: 7 + 9 + 8 + 7 + 3 = 34 working days, with 0 float.",
                }
              ),
              mkSteps(
                "PERT and CPM step by step",
                "nova",
                [
                  "**PERT** uses three guesses per task: optimistic O, most likely M and pessimistic P. The expected time is Te = (O + 4M + P) / 6.",
                  "Example: task A has O = 5, M = 7 and P = 9. So Te = (5 + 28 + 9) / 6 = 7 days.",
                  "**CPM** finds the critical path. A forward pass finds each task's earliest finish, and a backward pass finds its latest finish.",
                  "Float is the latest finish minus the earliest finish. Task C can finish by day 13 but may finish as late as day 16, so its float is 3 days.",
                  "Each task's spread is σ = (P minus O) / 6. Along the critical path σ is about 1.374 days. So about 95% of the time, launch lands between day 31.25 and 36.75 (about 31 to 37).",
                ],
                {
                  prompt: "A new task has O = 2, M = 5 and P = 14. What is Te?",
                  options: ["6 days", "7 days"],
                  answer: "6 days",
                  explain: "(2 + 4 × 5 + 14) / 6 = 36 / 6 = 6. Dividing by 3 without the 4× weight gives the wrong answer, 7.",
                }
              ),
              mkCode("Real rows from PetPal's schedule", "rex", [
                ["A | O 5, M 7, P 9 | Te = (5 + 4x7 + 9) / 6 = 7.0", "The most likely guess counts four times, then divide by 6."],
                ["Critical path: A, B, E, F, G = 7 + 9 + 8 + 7 + 3 = 34 working days", "These five tasks have 0 float, so any delay moves the launch."],
                ["C | after A | ES 7, EF 13, LS 10, LF 16 | Total Float 3", "C runs alongside B and can slip up to 3 days safely."],
                ["D | after B | ES 16, EF 21, LS 19, LF 24 | Total Float 3", "D runs alongside E and also has 3 days to spare."],
              ]),
            ],
          },
          keyIdea: {
            summary: "PERT gives an expected time from three guesses. CPM finds the critical path, A, B, E, F, G, which takes 34 working days with 0 float.",
            invariant: "Critical path tasks have 0 float.",
            time: "5 min read",
            space: "SEPM Module V",
          },
          challenges: [
            {
              type: "predict",
              prompt: "Task C has 3 days of float. Task E is on the critical path. Which delay pushes launch past day 34?",
              options: [
                "E slips by 2 days",
                "C slips by 2 days",
                "D slips by 1 day",
                "C slips 1 day and D slips 2 days",
              ],
              answer: "E slips by 2 days",
              explain: "E has 0 float, so launch moves to day 36. C and D can each slip up to 3 days without moving launch.",
            },
            {
              type: "fillblank",
              prompt: "Complete the PERT formula. The most likely guess M counts four times.",
              codeBefore: "double Te = (O + ",
              codeAfter: " + P) / 6.0;",
              options: ["4 * M", "2 * M", "M", "6 * M"],
              answer: "4 * M",
              explain: "The weights are 1, 4 and 1, which add up to 6. That is why you divide by 6.",
            },
            {
              type: "truefalse",
              prompt: "PetPal's 87 person-days of work must equal its 34-day schedule.",
              answer: false,
              explain: "Person-days add up everyone's work. The 34 days is calendar time, because people work at the same time.",
            },
            {
              type: "mcq",
              prompt: "If the store's 55 extra person-days were forced in, what happens to the schedule?",
              options: [
                "Launch moves from day 34 to about day 58",
                "Task C gains 20 days of float",
                "The critical path shrinks to 20 days",
                "The cost drops by ₹1.75 lakh",
              ],
              answer: "Launch moves from day 34 to about day 58",
              explain: "The plan estimates about 5 more weeks, roughly 58 working days instead of 34.",
            },
          ],
        },
        {
          id: "s2se-u3-l3",
          title: "Testing: edges, rules and bug maths",
          subtitle: "Boundary values, decision tables, DRE and defect density in PetPal",
          xp: 25,
          vizId: "sepmlab",
          vizPreset: "testing",
          fromScratch: {
            conceptTitle: "Bugs hide at the edges",
            zeroPrereqTag: "Testing",
            cards: [
              mkStory(
                "The cinema app that let a 17-year-old in",
                "byte",
                [
                  "A cinema in Kochi is showing an A-rated film, so viewers must be 18 or older. Its new ticket app was tested with ages 25 and 40, and both worked.",
                  "On day one, a 17-year-old bought a ticket. The check said age >= 17 instead of age >= 18, and ages 25 and 40 never came near that edge.",
                  "Testing right at the limits is **boundary value analysis** (BVA). PetPal's pet age must be 1 to 360 months, so the tests tried values like 0, 1, 360 and 361. The test at 0 caught bug DEF-01.",
                ],
                {
                  type: "boxes",
                  items: ["0 (reject)", "1", "2", "120", "359", "360", "361 (reject)"],
                  highlight: [1, 5],
                  caption: "BVA on pet age, valid from 1 to 360 months. The real test also tried -1.",
                }
              ),
              mkSteps(
                "Testing words you need",
                "nova",
                [
                  "**Verification** asks: are we building the product right? It checks work against the spec, like reviewing the schema for 0 clinical columns.",
                  "**Validation** asks: did we build the right product? Real receptionists and owners try the app, which is called user acceptance testing.",
                  "**Equivalence partitioning** groups inputs that behave the same and tests one from each group. Pet ages 1 to 11 months are one group, so testing 4 covers it.",
                  "A **decision table** lists every mix of conditions and the action for each. PetPal's reminder table has 4 conditions and 8 rules, R1 to R8.",
                  "**DRE** (defect removal efficiency) is the share of bugs caught before release. PetPal caught 13 before launch and 1 after, so DRE = 13 ÷ 14 = 92.86%.",
                ],
                {
                  prompt: "Testers catch 12 bugs before release, and users find 3 more after. What is DRE?",
                  options: ["80%", "25%"],
                  answer: "80%",
                  explain: "DRE = 12 ÷ (12 + 3) = 80%. Always divide by all the bugs, before and after.",
                }
              ),
              mkCode("PetPal's test evidence", "rex", [
                ["TC-02: pet_age_months at -1, 0, 1, 2, 120, 359, 360, 361 (BVA, 8 points)", "Both edges and just past them, plus a middle value and a negative one."],
                ["TC-04: booster_interval_days at 20, 21, 22, 365, 1094, 1095, 1096", "The valid gap is 21 to 1,095 days, so 20 and 1,096 must be refused."],
                ["DRE = 13 / (13 + 1) x 100 = 92.86%", "Only DEF-14, a time zone slip in a CSV export, reached users."],
                ["Defect density = 14 / 6.5 KLOC = 2.15 per KLOC", "KLOC means 1,000 lines of code. Reminders had the most bugs, at 3.33 per KLOC."],
              ]),
            ],
          },
          keyIdea: {
            summary: "PetPal passed 18 of 18 test cases. BVA and a decision table found the edge bugs, giving a DRE of 92.86% and 2.15 defects per KLOC.",
            invariant: "DRE = bugs before ÷ (bugs before + bugs after).",
            time: "5 min read",
            space: "SEPM Module IV",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "This age check has the same kind of bug as DEF-01. Which line lets age 0 through?",
              lines: [
                "function isValidPetAge(ageMonths) {",
                "  if (ageMonths === null || ageMonths === undefined) return false;",
                "  return ageMonths >= 0 && ageMonths <= 360;",
                "}",
              ],
              bugLine: 2,
              explain: "The check ageMonths >= 0 accepts 0. Valid ages are 1 to 360, so it must say ageMonths >= 1.",
            },
            {
              type: "fillblank",
              prompt: "Fill in PetPal's DRE: 13 bugs caught before release and 1 after, DEF-14.",
              codeBefore: "double dre = (13.0 / (13 + 1)) * 100.0; // ",
              codeAfter: "%",
              options: ["92.86", "78.50", "85.00", "99.10"],
              answer: "92.86",
              explain: "13 ÷ 14 = 0.9286, which is 92.86%. That beats the usual 90% target.",
            },
            {
              type: "matchpairs",
              prompt: "Match each testing term to a PetPal check.",
              pairs: [
                ["Verification", "Review the schema for 0 clinical columns"],
                ["Validation", "Receptionists try the app in acceptance testing"],
                ["Boundary value analysis", "Test booster gaps of 20, 21, 1095 and 1096 days"],
                ["Decision table", "Check all 8 reminder rules, R1 to R8"],
              ],
              explain: "Verification checks against the spec, and validation checks the real need. BVA tests edges, and decision tables test mixes of rules.",
            },
            {
              type: "truefalse",
              prompt: "Reminders had a higher defect density, 3.33 per KLOC, than Booking at 2.22 per KLOC.",
              answer: true,
              explain: "Reminders mix many rules, so bugs gather there. That is why PetPal tested them with a decision table.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 4: RISK PLANNING AND THE VIVA ───────────────── */
    {
      id: "s2se_u4",
      unitNum: 4,
      co: "Unit 4 · Risk and viva",
      title: "Unit 4 · Risk planning and the viva",
      subtitle: "Score risks, plan for them, and pitch PetPal in 30 seconds",
      guidebook: {
        overview:
          "RMMM stands for risk mitigation, monitoring and management. It means planning for problems before they hit the clinics. Know PetPal's top 3 risk scores: 20, 15 and 12. Then practise the 30-second pitch and know which file proves each rubric part.",
        keyPoints: [
          "Risk exposure = probability × impact, each scored from 1 to 5, so the highest possible score is 25.",
          "R-01 scope creep scores 4 × 5 = 20, guarded by a signed charter and 6-step change control.",
          "R-02 clinical-notes leak scores 3 × 5 = 15, guarded by 0 clinical columns and test TC-18.",
          "R-03 reminder failure scores 3 × 4 = 12, guarded by approved templates, retries and an SMS backup.",
          "The 4 rubric parts are worth 5 marks each: documents, UML, planning, and the viva itself.",
        ],
        blueprintLabel: "Top 3 risks with RMMM",
        blueprintCode: `Exposure = Probability (1 to 5) * Impact (1 to 5)

R-01  4 * 5 = 20  Scope creep (the +55 person-day store)
      Mitigate: signed charter + change control
      Monitor:  weekly backlog check
      Manage:   freeze the sprint, price the change, defer it
R-02  3 * 5 = 15  Clinical notes leak
      Mitigate: 0 clinical columns + TC-18 on every release
      Monitor:  Chief Vet reviews screens on day 7 and day 24
      Manage:   drop the field at once
R-03  3 * 4 = 12  Reminder delivery drop
      Mitigate: DLT templates in Week 1, 3 retries, SMS within 30 min
      Monitor:  09:30 IST report alerts if success < 99%
      Manage:   switch to SMS, call T+7 overdue pets`,
        comparisonTable: {
          headers: ["Rubric part, 5 marks each", "Files to open", "Key proof"],
          rows: [
            ["1. Documents: BRD and SRS", "00-brd-document.md, 01-srs-document.md", "₹10.20 lakh a year, 12 FRs, 8 NFRs, the Chief Vet's rule"],
            ["2. UML and design", "02-uml-package.md and 5 diagrams", "Same names in all 5; loose coupling through DomainEventBus"],
            ["3. Planning, testing and risk", "Documents 03 to 06", "34-day path, ₹7.25L vs ₹9.75L, DRE 92.86%, risks 20, 15, 12"],
            ["4. Viva and understanding", "07-viva-prep.md, report.html, presentation.html", "The 30-second pitch and the wages-only trap"],
          ],
        },
        labProblems: [
          "For R-03, say the mitigation, monitoring and management steps in 15 seconds.",
          "Which files will you open, in order, during a 3-minute live demo?",
        ],
      },
      lessons: [
        {
          id: "s2se-u4-l1",
          title: "Risk planning with RMMM",
          subtitle: "Score risks by probability and impact, then prevent, watch and respond",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Before, during and after a problem",
            zeroPrereqTag: "Risk",
            cards: [
              mkStory(
                "The society secretary and the monsoon",
                "byte",
                [
                  "Mr. Desai is the secretary of a housing society in Mumbai. Before the monsoon, he gets the drains cleaned. During heavy rain, he checks the basement water every hour.",
                  "One July night, the water crosses 1 foot. He follows the plan he wrote in May: move the 40 cars out and call the pump truck.",
                  "Prevent, watch, respond: software teams call this **RMMM**, risk mitigation, monitoring and management. PetPal scores each risk as probability × impact. Scope creep tops the list at 4 × 5 = 20, then a clinical-notes leak at 15 and reminder failure at 12.",
                ],
                {
                  type: "compare",
                  left: { label: "Plan ahead", value: "20 · 15 · 12", sub: "Top 3 risks, each with a prevent, watch and respond plan" },
                  right: { label: "No plan", value: "Guess later", sub: "Problems found only when clinics complain" },
                  caption: "A good trigger is specific: alert the project manager if reminder success drops below 99%.",
                }
              ),
              mkSteps(
                "RMMM in PetPal",
                "nova",
                [
                  "**Risk exposure** = probability × impact, each scored 1 to 5. Sort risks by this score and plan for the highest first.",
                  "**Mitigation** is what you do before, to make a risk less likely. For R-03, PetPal registers its SMS and WhatsApp templates in Week 1.",
                  "**Monitoring** is watching for early warning signs. A 09:30 IST report alerts the project manager if reminder success drops below 99%.",
                  "**Management** is the backup plan if the risk happens. PetPal switches to SMS and puts overdue pets on the receptionist's call list.",
                  "PetPal's top risk is R-01, scope creep, at 4 × 5 = 20. Next come R-02, a clinical-notes leak, at 15 and R-03, reminder failure, at 12.",
                ],
                {
                  prompt: "During the pilot, WhatsApp reminders start failing. Which part of RMMM acts now?",
                  options: [
                    "Management: switch to SMS and call overdue pets",
                    "Mitigation: register templates for next year",
                  ],
                  answer: "Management: switch to SMS and call overdue pets",
                  explain: "Mitigation happens before launch. Management is the backup plan once the problem is real.",
                }
              ),
              mkCode("PetPal's risk register", "rex", [
                ["R-01 | P 4 | I 5 | Exposure 20 | Signed charter + 6-step change control", "The top risk. The pet-food store request was exactly this."],
                ["R-02 | P 3 | I 5 | Exposure 15 | 0 clinical columns + TC-18", "A leak would break the Chief Vet's rule, so impact gets the top score, 5."],
                ["R-03 | P 3 | I 4 | Exposure 12 | DLT templates, 3 retries, SMS within 30 min", "Failed reminders would hurt the 80% booster goal."],
                ["Closure: 18/18 test cases passed; DEF-14 patched in v1.0.1", "The project closed with every test passing and its one late bug fixed."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Score each risk as probability × impact. PetPal's top 3 are scope creep at 20, a clinical-notes leak at 15 and reminder failure at 12.",
            invariant: "Mitigate before, monitor during, manage if it happens.",
            time: "5 min read",
            space: "SEPM Module V",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each PetPal risk to its score and main defence.",
              pairs: [
                ["R-01 scope creep", "20: signed charter and change control"],
                ["R-02 clinical-notes leak", "15: 0 clinical columns and TC-18"],
                ["R-03 reminder failure", "12: retries and an SMS backup"],
              ],
              explain: "Remember 20, 15 and 12, and one defence for each.",
            },
            {
              type: "truefalse",
              prompt: "Registering SMS templates in Week 1, before launch, is risk mitigation.",
              answer: true,
              explain: "It lowers the chance of failure before the problem can happen. That is mitigation.",
            },
            {
              type: "mcq",
              prompt: "What was DEF-14, the only bug found after launch?",
              options: [
                "The CSV export showed UTC time instead of IST",
                "All 5 clinic databases were lost",
                "Clinical notes leaked online",
                "Every owner was charged 10 times",
              ],
              answer: "The CSV export showed UTC time instead of IST",
              explain: "It was a small time zone slip in the managing partner's CSV export, patched in v1.0.1. With 13 bugs caught before, DRE is 92.86%.",
            },
            {
              type: "predict",
              prompt: "An examiner asks for numbers that back your pitch. Which set matches PetPal's documents?",
              options: [
                "46% to 80%, 87 person-days, 34 days, ₹7.25 lakh, DRE 92.86%",
                "100% in 3 days, ₹1.2 lakh, no tests run",
              ],
              answer: "46% to 80%, 87 person-days, 34 days, ₹7.25 lakh, DRE 92.86%",
              explain: "These numbers appear the same way across the BRD, plan, budget, test plan and viva notes.",
            },
          ],
        },
        {
          id: "s2se-u4-boss",
          title: "Boss check: the full PetPal viva",
          subtitle: "Budget trap, critical path, DRE and the rubric in one round",
          kind: "boss",
          xp: 50,
          vizId: "sepmlab",
          fromScratch: null,
          keyIdea: {
            summary: "Know every PetPal number and the reason behind it before the viva.",
            invariant: "Explain the business value, the hard limits and the trade-offs together.",
            time: "6 min check",
            space: "20 marks",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why doesn't 142 × ₹3,000 = ₹4.26 lakh prove the store fits the ₹8 lakh budget?",
              options: [
                "It's wages only; with Layer B the store version costs ₹9.75 lakh",
                "₹3,000 a day is more than ₹8 lakh",
                "The Chief Vet wanted the store first",
                "PetPal needs no hosting or testing",
              ],
              answer: "It's wages only; with Layer B the store version costs ₹9.75 lakh",
              explain: "Adding ₹5.49 lakh of Layer B costs gives ₹9.75 lakh, ₹1.75 lakh over the cap. The plan estimates launch would also slip about 5 weeks.",
            },
            {
              type: "fillblank",
              prompt: "Add up PetPal's critical path: A = 7, B = 9, E = 8, F = 7 and G = 3.",
              codeBefore: "const CRITICAL_PATH_DAYS = ",
              codeAfter: "; // 95% range: 31.25 to 36.75 days",
              options: ["34", "27", "58", "87"],
              answer: "34",
              explain: "7 + 9 + 8 + 7 + 3 = 34 working days, about 7 weeks.",
            },
            {
              type: "truefalse",
              prompt: "If 12 bugs were caught before launch and 2 after, DRE would fall from 92.86% to 85.71%.",
              answer: true,
              explain: "12 ÷ 14 = 85.71%, which is below the 90% target.",
            },
            {
              type: "matchpairs",
              prompt: "Match each file to the rubric part it proves.",
              pairs: [
                ["00-brd and 01-srs", "Part 1: business case, 12 FRs, 8 NFRs"],
                ["Class and state diagrams", "Part 2: event bus and 10-minute hold"],
                ["Network, budget and test charts", "Part 3: 34 days, ₹7.25L vs ₹9.75L, 92.86%"],
                ["07-viva-prep and screenshots", "Part 4: 30-second pitch and live demo"],
              ],
              explain: "Each rubric part is worth 5 marks, 20 in total.",
            },
          ],
        },
      ],
    },
  ],
};

export const S2_SEPM_QUIZ = [
  { q: "What is PetPal's main business goal?", o: ["Sell 10,000 bags of dog food", "Raise on-time boosters from 46% to 80% in 6 months", "Replace each clinic's medical software", "Reach 1 lakh downloads"], c: "B" },
  { q: "Software doesn't wear out. Why does it still fail more over time?", o: ["Code rusts on the disk", "Memory shrinks with age", "Each change can add new bugs", "Compilers add random lines"], c: "C" },
  { q: "Which process model checks risks at the start of every loop?", o: ["Spiral", "Waterfall", "Big-bang coding", "Ad-hoc patching"], c: "A" },
  { q: "Why is 'the booking screen should be fast' a weak NFR?", o: ["It has no number, so it can't be tested", "Speed belongs in functional requirements", "NFRs can't use numbers", "Only colours belong in an SRS"], c: "A" },
  { q: "Why did PetPal list clinical notes and the store as Won't have?", o: ["MoSCoW needs two dropped features", "To record clearly what Phase 1 leaves out", "Developers couldn't build a cart", "So testers can skip tests"], c: "B" },
  { q: "How does test TC-18 check the Chief Vet's rule?", o: ["It hides notes in a secret column", "It lets admins type prescriptions", "It emails receptionists weekly", "It sends clinical notes and expects a 400 or 422 error"], c: "D" },
  { q: "What keeps ReminderJob and DashboardProjection loosely coupled?", o: ["They share one global database cursor", "Both listen to events on the DomainEventBus", "ReminderJob calls the dashboard first", "They run on separate laptops"], c: "B" },
  { q: "Which use case link fits Check Slot Availability inside Book Appointment?", o: ["Include, because every booking runs it", "Extend, because it rarely runs", "Inheritance", "Aggregation"], c: "A" },
  { q: "How long does a Requested appointment hold its slot?", o: ["7 days", "1 second", "10 minutes", "Until closing time"], c: "C" },
  { q: "Find the PERT time Te when O = 4, M = 7 and P = 16.", o: ["8 days", "7 days", "9 days", "13.5 days"], c: "A" },
  { q: "How long is PetPal's critical path, and how much float does task C have?", o: ["87 days, and C has 0 float", "15 days, and C has 20 days", "34 working days, and C has 3 days", "58 days, and C has 10 days"], c: "C" },
  { q: "Why was the store, CR-01, deferred when its wages are only ₹4.26 lakh?", o: ["It would double server lag", "Receptionists refused cash", "The bank blocked UPI", "With other costs it reaches ₹9.75 lakh, over the cap"], c: "D" },
  { q: "What is the core's full cost, and how much is left under ₹8 lakh?", o: ["₹2.61 lakh, with ₹5.39 lakh left", "₹4.64 lakh, with ₹3.36 lakh left", "₹9.75 lakh, with nothing left", "₹7.25 lakh, with ₹75,000 left"], c: "D" },
  { q: "Which bug did boundary testing of pet age, 1 to 360 months, catch?", o: ["DEF-14, the time zone slip", "DEF-01, where age 0 was accepted", "A wrong button colour", "SQL typed in capital letters"], c: "B" },
  { q: "Why does ReminderJob get an 8-rule decision table?", o: ["Its 4 conditions mix into tricky cases like double sends", "Decision tables draw banners", "Java has no if-else", "To shrink pet photos"], c: "A" },
  { q: "13 bugs were caught before launch and 1 after, in 6.5 KLOC. What are DRE and density?", o: ["99.9% and 0.1 per KLOC", "65% and 5 per KLOC", "92.86% and 2.15 per KLOC", "50% and 1 per KLOC"], c: "C" },
  { q: "What are the exposure scores of PetPal's top 3 risks?", o: ["R-01 is 5, R-02 is 4, R-03 is 3", "All three are 25", "R-01 is 20, R-02 is 15, R-03 is 12", "R-01 is 10, R-02 is 8, R-03 is 2"], c: "C" },
  { q: "For R-03, what is the difference between mitigation and management?", o: ["They mean the same thing", "Mitigation registers templates early; management switches to SMS on failure", "Monitoring cancels the SMS service", "Management happens before the charter"], c: "B" },
  { q: "What is the difference between verification and validation?", o: ["Verification checks it's built right; validation checks it's the right thing", "Verification runs after launch; validation writes code", "Validation only checks syntax", "Both mean unit testing"], c: "A" },
  { q: "Extra revenue is ₹10.20 lakh a year and the core costs ₹7.25 lakh. What is the payback time?", o: ["About 14 days", "About 5 years", "About 36 months", "About 8.5 months"], c: "D" },
];

export const S2_SEPM_MODULE_CARDS = [
  ["S2SE · Unit 1 Basics", "Software doesn't wear out. Why does it fail more over time?", "Each change or quick fix can add new bugs. Its failures spike after changes, unlike hardware's bathtub curve."],
  ["S2SE · Unit 1 Basics", "Name the five process models in one line each.", "Waterfall: one stage at a time. Incremental: core first. Prototype: a rough version to test ideas. Spiral: a risk check every loop. Agile: 1 to 4 week sprints."],
  ["S2SE · Unit 1 Basics", "Functional vs non-functional requirement?", "Functional: what the app does, like booking a slot. Non-functional: how well, with a number, like 1.5 seconds for 95% of searches."],
  ["S2SE · Unit 1 Basics", "High cohesion vs loose coupling?", "High cohesion: each module does one job. Loose coupling: modules talk through events or simple interfaces, not each other's insides."],
  ["S2SE · Unit 1 Basics", "What does a traceability matrix, or RTM, do?", "It links each requirement to its design and its test cases, so nothing is skipped or built without a reason."],
  ["S2SE · Unit 2 PetPal", "PetPal's 5 clinics and main goal?", "Indiranagar, Koramangala, Whitefield, Jayanagar and Hebbal. Raise on-time boosters from 46% to 80% in 6 months, about 850 more visits a year."],
  ["S2SE · Unit 2 PetPal", "What is the Chief Vet's rule, and how is it tested?", "PetPal stores 0 clinical notes, only pet details, vaccine dates and an ehrRefId link. TC-18 sends notes and expects a 400 or 422 error."],
  ["S2SE · Unit 2 PetPal", "What are Layer A and Layer B?", "Layer A is wages at ₹3,000 a day: ₹2.61 lakh for the core. Layer B is rollout costs: ₹4.64 lakh. Together they make ₹7.25 lakh."],
  ["S2SE · Unit 2 PetPal", "Why was the store, CR-01, deferred to Phase 2?", "With all costs it reaches ₹9.75 lakh, ₹1.75 lakh over the cap. It would also delay launch by about 5 weeks."],
  ["S2SE · Unit 2 PetPal", "Name the 6 change control steps.", "Capture, understand the reason, analyse impact, decide, update the plan, then implement and verify."],
  ["S2SE · Unit 3 UML & CPM", "Include vs extend in PetPal's use case diagram?", "Check Slot Availability is include: it always runs. Pay Booking Fee is extend: it runs only when the owner pays online."],
  ["S2SE · Unit 3 UML & CPM", "Name the 6 appointment states.", "Requested with a 10-minute hold, Confirmed, CheckedIn, Completed, Cancelled, and NoShow after 20 minutes late."],
  ["S2SE · Unit 3 UML & CPM", "PERT formula and PetPal's critical path?", "Te = (O + 4M + P) / 6. The critical path A, B, E, F, G takes 7 + 9 + 8 + 7 + 3 = 34 working days."],
  ["S2SE · Unit 3 UML & CPM", "Does a 2-day slip in task C delay launch?", "No. C has 3 days of float, so a 2-day slip is absorbed and launch stays on day 34."],
  ["S2SE · Unit 3 QA", "Verification vs validation?", "Verification: are we building it right, checked against the spec. Validation: did we build the right thing, checked with real users."],
  ["S2SE · Unit 3 QA", "BVA values for pet age, 1 to 360 months, and the bug found?", "-1, 0, 1, 2, 120, 359, 360 and 361. The test at 0 caught DEF-01, where age 0 was accepted."],
  ["S2SE · Unit 3 QA", "PetPal's test results?", "18 of 18 test cases passed. DRE = 13 ÷ 14 = 92.86%. Defect density = 14 ÷ 6.5 = 2.15 per KLOC."],
  ["S2SE · Unit 4 Risk", "Risk exposure, and PetPal's top 3 scores?", "Exposure = probability × impact. Scope creep 4 × 5 = 20, clinical-notes leak 3 × 5 = 15, reminder failure 3 × 4 = 12."],
  ["S2SE · Unit 4 Risk", "What was DEF-14?", "The only bug found after launch: the managing partner's CSV export used UTC instead of IST. It was patched in v1.0.1."],
  ["S2SE · Unit 4 Viva", "The 30-second pitch numbers?", "46% to 80% boosters, 87 person-days, a 34-day critical path, ₹7.25 lakh under the ₹8 lakh cap, no clinical notes, store deferred."],
];

export const S2_SEPM_MIXED_BLITZ = {
  id: "s2_sepm-blitz",
  title: "SEPM · PetPal viva blitz",
  subtitle: "A mixed round on requirements, budget, scheduling, testing and risk",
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
