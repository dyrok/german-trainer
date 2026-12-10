/**
 * Sem 3 Sprint 2 · SEPM and PetPal (Case Study #64)
 * Plain-English path: SDLC, requirements, design, budget, UML, PERT/CPM, testing and RMMM.
 * Source of truth: /Users/ns/code/final-sem3-sprint2/sepm-petpal/report.docx (and problem-statement.md).
 * There is no PetPal code. The project is a plan-and-design report: no app was built or tested, the
 * 18 test cases are plans, and the defect log is an invented sample. Every number was re-checked
 * against the report.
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
        blueprintCode: `// Functional requirement: what the app does (report.docx, section 2.4)
FR-05: Hold a slot for 10 minutes at checkout, then confirm.

// Non-functional requirement: how well, with a number you can test (section 2.5)
NFR-07: 95% of search and booking calls within 1.5 s with 150 users.

// Design rules (section 3.7)
High cohesion:  VaccinationRecord holds shot data and works out the next due date, nothing else.
Loose coupling: BookingService publishes an event; ReminderJob and DashboardProjection listen on their own.`,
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
                ["I have followed the layout of IEEE Std 830-1998, cut down to fit a project of this size.", "The PetPal SRS (section 2 of report.docx) follows the IEEE 830 layout, trimmed for a small project."],
                ["87 person-days. One week of discovery, 34 working days to go-live, one week of close support, then 6 months of light support", "From the scope charter. A person-day is one person working for one day. Requirements and the charter come first, just like Suresh's questions."],
                ["I plan to build in increments: records, then booking and reminders, then payments and the dashboard.", "Incremental: a working core first, with a booking demo at milestone M2 for early feedback."],
                ["The online pet-food store. It is change request CR-01, left for Phase 2.", "Core first, extras later. That is the incremental idea."],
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
                  "The zip is a **functional requirement**: something the product does. 'Ready in 3 days' is a non-functional requirement (NFR), because it says how well, with a number. PetPal's SRS (section 2 of the report) lists 12 functional and 8 non-functional requirements, and every NFR has a number.",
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
                  "A **functional requirement** (FR) is something the app does. Example: FR-05 holds a slot for 10 minutes at checkout, then confirms it.",
                  "A **non-functional requirement** (NFR) is how well it works, with a number. Example: NFR-07 says 95% of search and booking calls finish within 1.5 seconds with 150 users.",
                  "**MoSCoW** sorts features into Must, Should, Could and Won't have. PetPal's 12 FRs are 8 Must, 3 Should and 1 Could, plus 2 Won't items.",
                  "**Elicitation** means finding out what users need. PetPal is a case study, so no clinic was visited. The report plans document analysis (registers, vaccine cards, call logs) and a half-day workshop covering all 4 user groups.",
                  "A **traceability matrix** (RTM) links each requirement to the tests that check it. Example: FR-12 links to tests TC-17 and TC-18.",
                ],
                {
                  prompt: "Which one is a proper non-functional requirement?",
                  options: [
                    "99.0% or more of the day's reminder batch is sent within 15 minutes of 09:00",
                    "The reminder screen should feel nice to use",
                  ],
                  answer: "99.0% or more of the day's reminder batch is sent within 15 minutes of 09:00",
                  explain: "It has numbers a tester can check. This is PetPal's NFR-03.",
                }
              ),
              mkCode("Real lines from PetPal's SRS", "rex", [
                ["95% of search and booking calls within 1.5 s with 150 users. Payment status updated within 5 s. 0 double bookings.", "NFR-07. 95% means 95 out of 100 calls must be this fast. It is a planned target: no app was built, so nothing was measured."],
                ["99.0% or more of the day's batch sent to the gateway within 15 minutes of 09:00. 3 retries (+15 min, +1 h, +4 h).", "NFR-03. Reminders must go out on time, and 99.0% is a target you can measure."],
                ["Table 8. The 12 functional requirements: 8 Must, 3 Should, 1 Could.", "Writing down what you won't build (W-01 and W-02) stops people assuming it's free."],
                ["Clinical notes, lab files, e-prescriptions in the app (never)", "W-01 is the Chief Vet's rule, written into the SRS as a Won't have."],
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
                "FR-01: Register owner and pet. Save the owner's name and verified mobile.",
                "NFR-03: 99.0% or more of the day's batch is sent within 15 minutes of 09:00.",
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
                ["Must have", "FR-05: hold a slot for 10 minutes at checkout"],
                ["Should have", "FR-03: PDF or QR digital vaccine card"],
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
              prompt: "The report plans document analysis and a stakeholder workshop. Why use both?",
              options: [
                "The documents show today's workflow; the workshop agrees priorities and limits",
                "So the team never has to talk to users",
                "To make the final report longer",
                "Because UML needs paper records",
              ],
              answer: "The documents show today's workflow; the workshop agrees priorities and limits",
              explain: "Registers, vaccine cards, bills and call logs show what really happens and where PetPal must stop. The half-day workshop then settles priorities between the 4 user groups.",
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
                  "**Cohesion** asks whether everything inside one module belongs together. High cohesion: VaccinationRecord only holds shot data and works out the next due date.",
                  "**Low cohesion** is one big class doing unrelated jobs. Example: an AppHelper class that runs SQL, payments, SMS and CSV export, so one fix can break the rest.",
                  "**Coupling** asks how much one module depends on another's insides. Tight coupling means a change to the dashboard can break the reminders.",
                  "PetPal's fix: BookingService publishes an event, such as AppointmentConfirmed, to the DomainEventBus. ReminderJob and DashboardProjection each subscribe, and neither calls the other. The limit: both still depend on the fields inside an event.",
                ],
                {
                  prompt: "You swap the SMS company used inside ReminderJob. How much of DashboardProjection must change?",
                  options: ["None of it", "All of its queries"],
                  answer: "None of it",
                  explain: "The two modules only share events through the bus. Neither knows how the other works inside.",
                }
              ),
              mkCode("Real lines from PetPal's class diagram and section 3.7", "rex", [
                ["VaccinationRecord: + computeNextDueDate()", "All the next-due-date maths lives in this one method. That is high cohesion."],
                ["DomainEventBus: + publish(event), + subscribe(handler)", "The bus does two things: it takes events in and hands them to listeners."],
                ["ReminderJob: + evaluateRules(), + sendWithRetry()", "ReminderJob only decides who gets a reminder and sends it, with retries."],
                ["Reminders and dashboard stay loosely coupled. They never call each other.", "So a slow dashboard report does not hold up the 09:00 job, if the bus delivers events asynchronously."],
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
              prompt: "When BookingService publishes AppointmentConfirmed to the DomainEventBus, ReminderJob and DashboardProjection don't need to know about each other.",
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
              prompt: "Put the event flow in order, from the booking to the background work.",
              tokens: [
                "2. BookingService publishes AppointmentConfirmed",
                "1. The appointment's status becomes Confirmed",
                "4. ReminderJob & DashboardProjection each handle it alone",
                "3. DomainEventBus receives the event",
              ],
              answerTokens: [
                "1. The appointment's status becomes Confirmed",
                "2. BookingService publishes AppointmentConfirmed",
                "3. DomainEventBus receives the event",
                "4. ReminderJob & DashboardProjection each handle it alone",
              ],
              explain: "The booking finishes fast. Reminders and the dashboard catch up on their own.",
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
          "The 5 clinics are in Bengaluru. The branch names on the mock-ups (Indiranagar, Koramangala, Whitefield, Jayanagar, Hebbal) are only examples.",
          "At the report's assumed 2,500 pets, raising boosters from 46% to 80% adds 850 visits a year.",
          "Each person-day costs ₹3,000, so the core's 87 person-days cost ₹2.61 lakh of labour.",
          "The store adds 55 person-days, and its labour alone still looks under the ₹8 lakh cap.",
          "With other costs added (my assumptions, not quotes), the core costs ₹7.25 lakh and the store version ₹9.75 lakh.",
          "PetPal stores 0 clinical notes and links to the clinic's own records with a read-only ehrRefId.",
        ],
        blueprintLabel: "PetPal's money math",
        blueprintCode: `// Business case (report.docx, section 1.3). The 2,500 pets and ₹1,200 a visit are my assumptions.
2,500 pets x 46% = 1,150 visits      2,500 pets x 80% = 2,000 visits
Extra visits = 2,000 - 1,150 = 850 a year
850 x ₹1,200 = ₹10,20,000 a year
Payback = ₹7,25,000 / ₹10,20,000 x 12 = 8.53 months   // revenue, not profit

// Labour only, at ₹3,000 per person-day (section 5.1)
Core:  87 x ₹3,000  = ₹2,61,000
Store: 142 x ₹3,000 = ₹4,26,000     // under ₹8,00,000, but labour only

// Labour + other costs for 5 live clinics (sections 5.2 and 5.3, my assumptions)
Core:  ₹2,61,000 + ₹4,64,000 = ₹7,25,000   // ₹75,000 under the cap
Store: ₹4,26,000 + ₹5,49,000 = ₹9,75,000   // ₹1,75,000 over the cap (21.9%)`,
        comparisonTable: {
          headers: ["Item", "Core only (approved)", "Core + store (deferred)"],
          rows: [
            ["Work in the WBS", "87 person-days", "142 person-days, 63.2% more"],
            ["Labour at ₹3,000 a day", "₹2,61,000", "₹4,26,000"],
            ["Other costs (my assumptions)", "₹4,64,000", "₹5,49,000"],
            ["Total against the ₹8,00,000 cap", "₹7,25,000, so ₹75,000 under", "₹9,75,000, so ₹1,75,000 over"],
            ["Time to launch", "34 working days", "About 55.5 working days, roughly 4 weeks late"],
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
                  "A **Business Requirements Document** (BRD) explains why a project is worth doing. PetPal's BRD (section 1 of the report) aims to lift on-time boosters to 80%, about 850 more visits a year at its assumed volumes. The Chief Vet's rule becomes a hard limit: 0 clinical notes in PetPal.",
                ],
                {
                  type: "compare",
                  left: { label: "PetPal keeps", value: "Dates + ehrRefId", sub: "Pet details, vaccine dates, a read-only link" },
                  right: { label: "Clinic EHR keeps", value: "Clinical notes", sub: "Diagnoses, lab reports, prescriptions" },
                  caption: "The Chief Vet's rule: 0 clinical notes in PetPal, to be checked by the planned test TC-18.",
                }
              ),
              mkSteps(
                "What the BRD and SRS say",
                "nova",
                [
                  "The **BRD** answers why. It assumes about 2,500 pets need a booster each year (the case gives no figure), and 46% of them is 1,150 visits.",
                  "At 80%, visits rise to 2,000. The 850 extra visits, at an assumed ₹1,200 each, bring ₹10.20 lakh a year.",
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
                ["Gain | 850 | ₹10,20,000", "Table 4: extra booster visits and revenue a year if the rate goes from 46% to 80%. It uses my assumed 2,500 pets and ₹1,200 a visit."],
                ["Revenue-based payback = ₹7,25,000 ÷ ₹10,20,000 × 12 = 8.53 months.", "This counts revenue, not profit, and assumes 80% from month one. If the rate climbs over six months, payback is nearer 11.5 months."],
                ["Table 8. The 12 functional requirements: 8 Must, 3 Should, 1 Could.", "Table 10 adds the 8 non-functional requirements, each with a number."],
                ["TC-18 | Send an appointment with a clinicalNotes field to the API | Error 400 or 422; nothing saved", "A planned test, not yet run: it sends clinical notes on purpose, and the app must refuse them."],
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
              prompt: "Why does the report keep the BRD (section 1) and the SRS (section 2) apart?",
              options: [
                "The BRD explains why and the value; the SRS lists what to build and test",
                "The BRD is written after launch; the SRS before it",
                "The BRD holds passwords; the SRS holds colours",
                "They are the same text in two fonts",
              ],
              answer: "The BRD explains why and the value; the SRS lists what to build and test",
              explain: "The BRD makes the business case for the sponsor. Developers and testers work from the SRS.",
            },
            {
              type: "spotbug",
              prompt: "Which line of this sketch schema breaks the Chief Vet's rule, NFR-01?",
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
              prompt: "A receptionist at branch 1 should be able to edit branch 2's bookings, in case someone calls the wrong clinic.",
              answer: false,
              explain: "NFR-01 limits each receptionist to 1 of the 5 clinics, and test TC-16 plans to check it. Only the managing partner sees all 5.",
            },
            {
              type: "predict",
              prompt: "On the report's assumed volumes, extra booster revenue is ₹10.20 lakh a year. Phase 1 costs ₹7.25 lakh. Roughly how soon does it pay back?",
              options: ["About 8.5 months", "About 14 years", "About 2 days", "It never pays back"],
              answer: "About 8.5 months",
              explain: "₹7.25 lakh ÷ ₹10.20 lakh × 12 ≈ 8.5 months. Like the BRD, this counts revenue, not profit, and assumes 80% from month one.",
            },
          ],
        },
        {
          id: "s2se-u2-l2",
          title: "Scope creep and the two-part budget",
          subtitle: "Why ₹4.26 lakh of labour still breaks an ₹8 lakh budget",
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
                  "Extra work that sneaks in after the plan is signed is **scope creep**. PetPal's pet-food store looks cheap on labour alone: ₹4.26 lakh, under the ₹8 lakh cap. With its other costs added, it really comes to ₹9.75 lakh.",
                ],
                {
                  type: "compare",
                  left: { label: "Core only, 87 person-days", value: "₹7.25 lakh", sub: "₹2.61L labour + ₹4.64L other costs" },
                  right: { label: "With store, 142 person-days", value: "₹9.75 lakh", sub: "₹4.26L labour + ₹5.49L other costs" },
                  caption: "Against the ₹8 lakh cap, the core fits with ₹75,000 spare. The store version is ₹1.75 lakh over.",
                }
              ),
              mkSteps(
                "Labour, other costs and six change steps",
                "nova",
                [
                  "**Labour** is wages only, at ₹3,000 per person-day. The core costs ₹2.61 lakh, and the store version ₹4.26 lakh.",
                  "**Other costs** are everything else 5 live clinics need: the EHR link, cloud, a privacy review and messaging fees. The case prices only labour, so the ₹4.64 lakh for the core is my own assumption, not a quote.",
                  "The store adds ₹85,000 to the other costs. So the core totals ₹7.25 lakh, and the store version ₹9.75 lakh.",
                  "**Change control** handles new requests in 6 steps: capture, understand the reason, analyse impact, decide, update the plan, then implement and verify.",
                  "For the store request, CR-01, the report recommends deferring it to Phase 2 (the partner still has to sign). The SRS tags it W-02, Won't have in this release.",
                ],
                {
                  prompt: "An examiner says ₹4.26 lakh is under ₹8 lakh. What is your reply?",
                  options: [
                    "That's labour only; with other costs the store version is ₹9.75 lakh",
                    "Developers don't like building shops",
                  ],
                  answer: "That's labour only; with other costs the store version is ₹9.75 lakh",
                  explain: "₹4.26 lakh plus ₹5.49 lakh of other costs is ₹9.75 lakh. That is ₹1.75 lakh, or 21.9%, over the cap.",
                }
              ),
              mkCode("PetPal's budget sheet", "rex", [
                ["Check: 87 × ₹3,000 = ₹2,61,000. 142 × ₹3,000 = ₹4,26,000.", "Labour only. Both look under ₹8 lakh, and that is the trap. The store adds 63.2% more effort."],
                ["Total | ₹4,64,000 | ₹85,000", "Table 21: other costs for the core, and the extra for the store. ₹1.20L + ₹1.10L + ₹0.95L + ₹0.65L + ₹0.74L = ₹4.64L. All are my assumptions, not quotes."],
                ["All costs | ₹7,25,000 | ₹9,75,000", "Table 22: core plan and store plan, labour plus other costs."],
                ["All costs, against the cap | ₹75,000 under (9.4% of the cap) | ₹1,75,000 over (21.9%)", "₹1.75 lakh over an ₹8 lakh cap is 21.9% over."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Scope creep is unplanned work added after sign-off. Show labour and other costs: the core costs ₹7.25 lakh and the store version ₹9.75 lakh, against an ₹8 lakh cap.",
            invariant: "No new feature goes in without all 6 change control steps.",
            time: "5 min read",
            space: "Budget and change control",
          },
          challenges: [
            {
              type: "fillblank",
              prompt: "Fill in the core's total cost: labour ₹2.61 lakh plus other costs ₹4.64 lakh.",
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
                "3. Analyse impact: +55 person-days, ₹9.75 lakh, 4 weeks late",
                "1. Capture CR-01 in the change log",
                "5. Update the plan: mark W-02, exclude it in the charter",
                "2. Understand why the partner wants a store",
                "6. Build no store screens in Phase 1, check at M3",
                "4. Decide: recommend deferring the store to Phase 2",
              ],
              answerTokens: [
                "1. Capture CR-01 in the change log",
                "2. Understand why the partner wants a store",
                "3. Analyse impact: +55 person-days, ₹9.75 lakh, 4 weeks late",
                "4. Decide: recommend deferring the store to Phase 2",
                "5. Update the plan: mark W-02, exclude it in the charter",
                "6. Build no store screens in Phase 1, check at M3",
              ],
              explain: "Always analyse the impact before deciding, and update the plan after.",
            },
            {
              type: "mcq",
              prompt: "Which costs make up the 'other costs' in PetPal's budget?",
              options: [
                "EHR link, cloud, privacy review, messaging and payment fees, roll-out and support",
                "500 keyboards for pet owners",
                "Rewriting the app in assembly",
                "New brand fonts",
              ],
              answer: "EHR link, cloud, privacy review, messaging and payment fees, roll-out and support",
              explain: "Going live in 5 clinics needs links, hosting, legal checks, gateway fees and staff roll-out, not just coding. The amounts are my assumptions.",
            },
            {
              type: "truefalse",
              prompt: "Delaying launch by about 4 weeks to add the store would help PetPal reach 80% boosters within 6 months.",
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
      subtitle: "Five matching diagrams, a 34-day critical path, and how PetPal's testing is planned",
      guidebook: {
        overview:
          "This unit covers design, planning and testing. PetPal's 5 UML diagrams use the same names everywhere. Its schedule has a 34-day critical path. No app was built, so its 18 test cases are plans, and its defect log is an invented sample used to practise DRE (92.86%) and defect density.",
        keyPoints: [
          "All 5 UML diagrams share the same actors, classes and 6 appointment states.",
          "Check free slots is an include link because it always runs, while Pay booking fee is an extend link because it is optional.",
          "PERT expected time is Te = (O + 4M + P) / 6.",
          "The critical path A, B, E, F, G takes 7 + 9 + 8 + 7 + 3 = 34 working days.",
          "Task C, reminders, and task D, payments, each have 3 days of float.",
          "In the report's invented sample log, 13 defects are found before release and 1 after, giving a DRE of 92.86%.",
        ],
        blueprintLabel: "The formulas in this unit",
        blueprintCode: `// PERT: the most likely guess counts 4 times
Te    = (O + 4*M + P) / 6
sigma = (P - O) / 6

// PetPal's network (report.docx, sections 4.3 and 4.4)
Critical path A(7) B(9) E(8) F(7) G(3) = 34 working days, float 0
C (reminders, 6 days): ES 7,  EF 13, LF 16  -> float 3   (runs alongside B)
D (payments, 5 days):  ES 16, EF 21, LF 24  -> float 3   (runs alongside E)

// Quality maths on the invented sample defect log (section 6.8)
DRE            = 13 / (13 + 1) * 100 = 92.86%
Defect density = 14 / 6.5 KLOC = 2.15 defects per KLOC   // 6.5 KLOC is assumed`,
        comparisonTable: {
          headers: ["Technique", "PetPal example", "What it catches or prevents"],
          rows: [
            ["Use case: include vs extend", "Booking always checks free slots; paying online is optional", "Pay-at-clinic owners aren't forced to pay online"],
            ["State diagram", "Requested holds a slot 10 minutes; NoShow after 20 minutes late", "Two owners can't hold the same slot"],
            ["BVA on pet age 1 to 360", "Planned test points -1, 0, 1, 2, 120, 359, 360 and 361", "Sample log DEF-01: a blank age was read as 0 and accepted"],
            ["Decision table R1 to R8", "Days to due date, booked, opted in, sent in last 24 hours", "Sample log DEF-08 double send and DEF-09 opt-out ignored"],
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
                  "**UML** (Unified Modeling Language) is a set of standard diagrams that show software from different sides, like house plans. PetPal draws 5 of them. All 5 use the same 5 actors (pet owner, receptionist, vet, managing partner and the 09:00 timer) and the same 6 appointment states.",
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
                  "**Use case diagram**: who can do what. Check free slots is an include link because every booking runs it, while Pay booking fee is an extend link because it's optional.",
                  "**Class diagram**: the data boxes and how they link. For example, a pet's ageMonths must be between 1 and 360.",
                  "**Sequence diagram**: messages between parts in time order, read top to bottom. PetPal's shows a booking, then the 09:00 IST reminder.",
                  "**Activity diagram**: a flowchart split into lanes, one per role. Lane 4 shows the vet writing notes in the clinic's own EHR, not in PetPal.",
                  "**State diagram**: the stages one object goes through. An appointment goes Requested, Confirmed, CheckedIn and Completed, or ends as Cancelled or NoShow.",
                ],
                {
                  prompt: "Why is Check free slots an include, but Pay booking fee an extend?",
                  options: [
                    "Every booking checks slots; paying online is optional",
                    "Paying costs more than checking slots",
                  ],
                  answer: "Every booking checks slots; paying online is optional",
                  explain: "Include means the step always runs. Extend means it runs only in some cases, here when the owner pays online.",
                }
              ),
              mkCode("PetPal's appointment state rules (Figure 7)", "rex", [
                ["Requested: slot held 10 minutes", "Picking a slot holds it for 10 minutes, so nobody else can take it."],
                ["10 min over or owner quits", "If payment isn't finished within 10 minutes, the hold ends and the slot is freed (Cancelled)."],
                ["reschedule() [4 h or more before]", "A confirmed booking can move only if it's at least 4 hours away."],
                ["20 min after slot start, owner not arrived", "If the owner is more than 20 minutes late, the appointment becomes NoShow."],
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
                  "Each task's spread is σ = (P − O) / 6. Adding the variances along the critical path gives 1.889, so σ is about 1.374 days. Taking the path total as roughly normal, about 95% of the time launch lands between day 31.25 and 36.75.",
                ],
                {
                  prompt: "A new task has O = 2, M = 5 and P = 14. What is Te?",
                  options: ["6 days", "7 days"],
                  answer: "6 days",
                  explain: "(2 + 4 × 5 + 14) / 6 = 36 / 6 = 6. Dividing by 3 without the 4× weight gives the wrong answer, 7.",
                }
              ),
              mkCode("Real rows from PetPal's schedule", "rex", [
                ["A | Pet profile and records | O 5, M 7, P 9 | Te = (5 + 4x7 + 9) / 6 = 7", "The most likely guess counts four times, then divide by 6 (Table 16)."],
                ["Critical path: A → B → E → F → G = 7 + 9 + 8 + 7 + 3 = 34 working days, about 7 weeks.", "These five tasks have 0 float, so any delay moves the launch. The other two paths take 31 days."],
                ["C | after A | ES 7, EF 13, LS 10, LF 16 | Float 3", "C runs alongside B and can slip up to 3 days safely (Table 17)."],
                ["D | after B | ES 16, EF 21, LS 19, LF 24 | Float 3", "D runs alongside E and also has 3 days to spare."],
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
              explain: "Person-days add up everyone's work. The 34 days is working-day time: 4 people × 34 days = 136 person-days of capacity, so the 87 planned is a 64% load.",
            },
            {
              type: "mcq",
              prompt: "If the store's 55 extra person-days were forced in, what happens to the schedule?",
              options: [
                "Launch moves from day 34 to about day 55.5, roughly 4 weeks late",
                "Task C gains 20 days of float",
                "The critical path shrinks to 20 days",
                "The cost drops by ₹1.75 lakh",
              ],
              answer: "Launch moves from day 34 to about day 55.5, roughly 4 weeks late",
              explain: "At the planned pace (87 person-days in 34 days), 142 takes about 55.5 days. It is a pro-rata estimate, not a new PERT network.",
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
                  "Testing right at the limits is **boundary value analysis** (BVA). PetPal's pet age must be 1 to 360 months, so the planned tests try values like 0, 1, 360 and 361. In the report's invented sample defect log, DEF-01 is a blank age box that was read as 0 and accepted.",
                ],
                {
                  type: "boxes",
                  items: ["0 (reject)", "1", "2", "120", "359", "360", "361 (reject)"],
                  highlight: [1, 5],
                  caption: "BVA on pet age, valid from 1 to 360 months. Planned test TC-02 also tries -1.",
                }
              ),
              mkSteps(
                "Testing words you need",
                "nova",
                [
                  "**Verification** asks: are we building the product right? It checks work against the spec, like reviewing the schema for 0 clinical columns.",
                  "**Validation** asks: did we build the right product? The plan has black-box tests and trials with owners and receptionists (user acceptance testing).",
                  "**Equivalence partitioning** groups inputs that behave the same and tests one from each group. Pet ages 1 to 11 months are one group, so testing 4 covers it.",
                  "A **decision table** lists every mix of conditions and the action for each. PetPal's reminder table has 4 conditions and 8 rules, R1 to R8.",
                  "**DRE** (defect removal efficiency) is the share of bugs caught before release. In the report's invented sample log, 13 defects are found before release and 1 after, so DRE = 13 ÷ 14 = 92.86%.",
                ],
                {
                  prompt: "Testers catch 12 bugs before release, and users find 3 more after. What is DRE?",
                  options: ["80%", "25%"],
                  answer: "80%",
                  explain: "DRE = 12 ÷ (12 + 3) = 80%. Always divide by all the bugs, before and after.",
                }
              ),
              mkCode("PetPal's test plan and sample log", "rex", [
                ["TC-02 | Pet age -1, 0, 1, 2, 120, 359, 360, 361 | As in the BVA table in 6.2", "A planned test, not run. Both edges and just past them, plus a middle value and a negative one (8 points)."],
                ["TC-04 | Intervals 20, 21, 22, 365, 1094, 1095, 1096 | As in the BVA table in 6.3", "The valid gap is 21 to 1,095 days, so 20 and 1096 must be refused."],
                ["DRE = 13 / (13 + 1) × 100 = 92.86%", "From the invented sample log. Only DEF-14 (export used UTC, not IST, around midnight) was found after release."],
                ["Whole system | 12 | 6.5 | 14 | 2.15 | 1.17", "Table 29: FRs, assumed KLOC, defects, per KLOC, per FR. KLOC means 1,000 lines of code. Reminders had the highest density, 3.33 per KLOC."],
              ]),
            ],
          },
          keyIdea: {
            summary: "PetPal plans 18 test cases and has run none, because no app was built. On the report's invented sample log, DRE is 92.86% and defect density is 2.15 defects per KLOC.",
            invariant: "DRE = bugs before ÷ (bugs before + bugs after).",
            time: "5 min read",
            space: "SEPM Module IV",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "This age check has the same kind of bug as the sample defect DEF-01. Which line lets age 0 through?",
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
              prompt: "Fill in the DRE from the sample log: 13 defects caught before release and 1 after, DEF-14.",
              codeBefore: "double dre = (13.0 / (13 + 1)) * 100.0; // ",
              codeAfter: "%",
              options: ["92.86", "78.50", "85.00", "99.10"],
              answer: "92.86",
              explain: "13 ÷ 14 = 0.9286, which is 92.86%. That meets the 90% target, but it comes from an invented sample. A real DRE needs real defects found after release.",
            },
            {
              type: "matchpairs",
              prompt: "Match each testing term to a PetPal check.",
              pairs: [
                ["Verification", "Review the schema for 0 clinical columns"],
                ["Validation", "Planned trials with owners and receptionists"],
                ["Boundary value analysis", "Test booster gaps of 20, 21, 1095 and 1096 days"],
                ["Decision table", "Check all 8 reminder rules, R1 to R8"],
              ],
              explain: "Verification checks against the spec, and validation checks the real need. BVA tests edges, and decision tables test mixes of rules.",
            },
            {
              type: "truefalse",
              prompt: "In the sample log, Reminders had a higher defect density, 3.33 per KLOC, than Booking at 2.22 per KLOC.",
              answer: true,
              explain: "Reminders mix many rules, so the sample bugs gather there. The report would add more tests there first, and the decision table already covers their rules.",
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
          "RMMM stands for risk mitigation, monitoring and management. It means planning for problems before they hit the clinics. Know PetPal's top 3 risk scores: 20, 15 and 12. Then practise the 30-second pitch and know which section of report.docx proves each rubric part.",
        keyPoints: [
          "Risk exposure = probability × impact, each scored from 1 to 5, so the highest possible score is 25.",
          "R-01 scope creep scores 4 × 5 = 20, guarded by a signed charter and 6-step change control.",
          "R-02 clinical-notes leak scores 3 × 5 = 15, guarded by no clinical columns and the planned test TC-18.",
          "R-03 reminder failure scores 3 × 4 = 12, guarded by approved templates, retries and an SMS backup.",
          "The 4 rubric parts are worth 5 marks each: documents, UML, planning, and the viva itself.",
        ],
        blueprintLabel: "Top 3 risks with RMMM",
        blueprintCode: `Exposure = Probability (1 to 5) * Impact (1 to 5)   // report.docx, sections 7.1 to 7.3

R-01  4 * 5 = 20  Scope creep: pet-food store and other new asks
      Mitigate: partner and Chief Vet sign the charter; new ideas go through the change log
      Monitor:  weekly backlog check; flag any new ask above 2 person-days
      Manage:   stop and price the ask; defer to Phase 2 or get written extra budget
R-02  3 * 5 = 15  Clinical notes get copied into PetPal
      Mitigate: no clinical columns; the API rejects such fields (TC-18)
      Monitor:  Chief Vet reviews the screens at M1 and M3; TC-18 on every release
      Manage:   remove the field or screen before go-live; keep only the ehrRefId link
R-03  3 * 4 = 12  WhatsApp or SMS reminders fail
      Mitigate: DLT headers and WhatsApp templates in week 1; retries; SMS fallback
      Monitor:  daily 09:30 delivery check, alert below 99.0%; monthly booster-rate check
      Manage:   send by DLT SMS on failing routes; receptionists phone the overdue list`,
        comparisonTable: {
          headers: ["Rubric part, 5 marks each", "Where to look in report.docx", "Key proof"],
          rows: [
            ["1. Documents: BRD and SRS", "Section 1 (BRD) and section 2 (SRS)", "₹10.20 lakh a year at assumed volumes, 12 FRs, 8 NFRs, the Chief Vet's rule"],
            ["2. UML and design", "Section 3, Figures 3 to 7", "Same names in all 5; loose coupling through DomainEventBus"],
            ["3. Planning, testing and risk", "Sections 4 to 7", "34-day path, ₹7.25L vs ₹9.75L, sample DRE 92.86%, risks 20, 15, 12"],
            ["4. Viva and understanding", "The whole report, plus the mock-ups in Figures 1 and 2", "The 30-second pitch and the labour-only trap"],
          ],
        },
        labProblems: [
          "For R-03, say the mitigation, monitoring and management steps in 15 seconds.",
          "Which sections of report.docx will you open, in order, for a 3-minute walk-through? (There is no app to demo.)",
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
                  caption: "A good trigger is specific: raise an alert if daily reminder delivery drops below 99.0%.",
                }
              ),
              mkSteps(
                "RMMM in PetPal",
                "nova",
                [
                  "**Risk exposure** = probability × impact, each scored 1 to 5. Sort risks by this score and plan for the highest first.",
                  "**Mitigation** is what you do before, to make a risk less likely. For R-03, PetPal registers its SMS and WhatsApp templates in Week 1.",
                  "**Monitoring** is watching for early warning signs. PetPal checks delivery at 09:30 each day and raises an alert below 99.0%.",
                  "**Management** is the backup plan if the risk happens. PetPal switches to SMS and puts overdue pets on the receptionist's call list.",
                  "PetPal's top risk is R-01, scope creep, at 4 × 5 = 20. Next come R-02, a clinical-notes leak, at 15 and R-03, reminder failure, at 12. R-04 (two owners book one slot) also scores 12, but R-03 ranks third because it hits the booster goal directly.",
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
                ["R-01 | P 4 | I 5 | P×I 20 | Signed charter and 6-step change log", "The top risk. The pet-food store request was exactly this."],
                ["R-02 | P 3 | I 5 | P×I 15 | No clinical columns; API rejects such fields (TC-18)", "A leak would break the Chief Vet's rule, so impact gets the top score, 5."],
                ["R-03 | P 3 | I 4 | P×I 12 | Approved templates, retries, SMS fallback", "Failed reminders would hurt the 80% booster goal."],
                ["The project has not been run, so nothing is closed yet. This is the note I would complete after go-live.", "Closure (Table 33) is a checklist to fill in at go-live. It is not a result: no app was built."],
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
              prompt: "In the report's invented sample defect log, what was DEF-14, the one defect found after release?",
              options: [
                "The export used UTC, not IST, around midnight",
                "All 5 clinic databases were lost",
                "Clinical notes leaked online",
                "Every owner was charged 10 times",
              ],
              answer: "The export used UTC, not IST, around midnight",
              explain: "It is a small time zone slip in an invented sample log, fixed in a patch. With 13 defects caught before release, DRE is 92.86%.",
            },
            {
              type: "predict",
              prompt: "An examiner asks for numbers that back your pitch. Which set matches PetPal's report?",
              options: [
                "46% to 80%, 87 person-days, 34 days, ₹7.25 lakh, sample DRE 92.86%",
                "100% in 3 days, ₹1.2 lakh, all five clinics closed",
              ],
              answer: "46% to 80%, 87 person-days, 34 days, ₹7.25 lakh, sample DRE 92.86%",
              explain: "These numbers match the report's key-figures table and sections 5 and 6.8. The DRE comes from an invented sample log.",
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
                "It's labour only; with the other costs the store version costs ₹9.75 lakh",
                "₹3,000 a day is more than ₹8 lakh",
                "The Chief Vet wanted the store first",
                "PetPal needs no hosting or testing",
              ],
              answer: "It's labour only; with the other costs the store version costs ₹9.75 lakh",
              explain: "Adding ₹5.49 lakh of other costs (my assumptions) gives ₹9.75 lakh, ₹1.75 lakh over the cap. A pro-rata estimate puts launch about 4 weeks late.",
            },
            {
              type: "fillblank",
              prompt: "Add up PetPal's critical path: A = 7, B = 9, E = 8, F = 7 and G = 3.",
              codeBefore: "const CRITICAL_PATH_DAYS = ",
              codeAfter: "; // 95% range: 31.25 to 36.75 days",
              options: ["34", "27", "55", "87"],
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
              prompt: "Match each part of report.docx to the rubric part it proves.",
              pairs: [
                ["Sections 1 and 2: BRD and SRS", "Part 1: business case, 12 FRs, 8 NFRs"],
                ["Section 3: class and state diagrams", "Part 2: event bus and 10-minute hold"],
                ["Sections 4 to 7: plan, budget, tests, risks", "Part 3: 34 days, ₹7.25L vs ₹9.75L, sample DRE 92.86%"],
                ["Key figures and mock-ups", "Part 4: 30-second pitch and viva answers"],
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
  { q: "How does the planned test TC-18 check the Chief Vet's rule?", o: ["It hides notes in a secret column", "It lets admins type prescriptions", "It emails receptionists weekly", "It sends clinical notes and expects a 400 or 422 error"], c: "D" },
  { q: "What keeps ReminderJob and DashboardProjection loosely coupled?", o: ["They share one global database cursor", "Both listen to events on the DomainEventBus", "ReminderJob calls the dashboard first", "They run on separate laptops"], c: "B" },
  { q: "Which use case link fits Check free slots inside the booking use case?", o: ["Include, because every booking runs it", "Extend, because it rarely runs", "Inheritance", "Aggregation"], c: "A" },
  { q: "How long does a Requested appointment hold its slot?", o: ["7 days", "1 second", "10 minutes", "Until closing time"], c: "C" },
  { q: "Find the PERT time Te when O = 4, M = 7 and P = 16.", o: ["8 days", "7 days", "9 days", "13.5 days"], c: "A" },
  { q: "How long is PetPal's critical path, and how much float does task C have?", o: ["87 days, and C has 0 float", "15 days, and C has 20 days", "34 working days, and C has 3 days", "55 days, and C has 10 days"], c: "C" },
  { q: "Why was the store, CR-01, deferred when its labour is only ₹4.26 lakh?", o: ["It would double server lag", "Receptionists refused cash", "The bank blocked UPI", "With other costs it reaches ₹9.75 lakh, over the cap"], c: "D" },
  { q: "What is the core's full cost, and how much is left under ₹8 lakh?", o: ["₹2.61 lakh, with ₹5.39 lakh left", "₹4.64 lakh, with ₹3.36 lakh left", "₹9.75 lakh, with nothing left", "₹7.25 lakh, with ₹75,000 left"], c: "D" },
  { q: "In the report's sample defect log, which defect is about pet age, valid from 1 to 360 months?", o: ["DEF-14, the time zone slip", "DEF-01, where a blank age was read as 0 and accepted", "A wrong button colour", "SQL typed in capital letters"], c: "B" },
  { q: "Why does ReminderJob get an 8-rule decision table?", o: ["Its 4 conditions mix into tricky cases like double sends", "Decision tables draw banners", "Java has no if-else", "To shrink pet photos"], c: "A" },
  { q: "In the report's sample log, 13 defects are found before release and 1 after, over an assumed 6.5 KLOC. What are DRE and density?", o: ["99.9% and 0.1 per KLOC", "65% and 5 per KLOC", "92.86% and 2.15 per KLOC", "50% and 1 per KLOC"], c: "C" },
  { q: "What are the exposure scores of PetPal's top 3 risks?", o: ["R-01 is 5, R-02 is 4, R-03 is 3", "All three are 25", "R-01 is 20, R-02 is 15, R-03 is 12", "R-01 is 10, R-02 is 8, R-03 is 2"], c: "C" },
  { q: "For R-03, what is the difference between mitigation and management?", o: ["They mean the same thing", "Mitigation registers templates early; management switches to SMS on failure", "Monitoring cancels the SMS service", "Management happens before the charter"], c: "B" },
  { q: "What is the difference between verification and validation?", o: ["Verification checks it's built right; validation checks it's the right thing", "Verification runs after launch; validation writes code", "Validation only checks syntax", "Both mean unit testing"], c: "A" },
  { q: "Extra revenue is ₹10.20 lakh a year and the core costs ₹7.25 lakh. What is the revenue-based payback time?", o: ["About 14 days", "About 5 years", "About 36 months", "About 8.5 months"], c: "D" },
];

export const S2_SEPM_MODULE_CARDS = [
  ["S2SE · Unit 1 Basics", "Software doesn't wear out. Why does it fail more over time?", "Each change or quick fix can add new bugs. Its failures spike after changes, unlike hardware's bathtub curve."],
  ["S2SE · Unit 1 Basics", "Name the five process models in one line each.", "Waterfall: one stage at a time. Incremental: core first. Prototype: a rough version to test ideas. Spiral: a risk check every loop. Agile: 1 to 4 week sprints."],
  ["S2SE · Unit 1 Basics", "Functional vs non-functional requirement?", "Functional: what the app does, like booking a slot. Non-functional: how well, with a number, like 1.5 seconds for 95% of searches."],
  ["S2SE · Unit 1 Basics", "High cohesion vs loose coupling?", "High cohesion: each module does one job. Loose coupling: modules talk through events or simple interfaces, not each other's insides."],
  ["S2SE · Unit 1 Basics", "What does a traceability matrix, or RTM, do?", "It links each requirement to its design and its test cases, so nothing is skipped or built without a reason."],
  ["S2SE · Unit 2 PetPal", "PetPal's 5 clinics and main goal?", "Five vet clinics in Bengaluru (the branch names on the mock-ups are only examples). Raise on-time boosters from 46% to 80% in 6 months, about 850 more visits a year at the report's assumed volumes."],
  ["S2SE · Unit 2 PetPal", "What is the Chief Vet's rule, and how is it tested?", "PetPal stores 0 clinical notes, only pet details, vaccine dates and an ehrRefId link. The planned test TC-18 sends notes and expects a 400 or 422 error."],
  ["S2SE · Unit 2 PetPal", "What are labour and other costs in PetPal's budget?", "Labour is wages at ₹3,000 a day: ₹2.61 lakh for the core. Other costs are my assumed roll-out costs (EHR link, cloud, privacy review, messaging, support): ₹4.64 lakh. Together they make ₹7.25 lakh."],
  ["S2SE · Unit 2 PetPal", "Why does the report defer the store, CR-01, to Phase 2?", "With all costs it reaches ₹9.75 lakh, ₹1.75 lakh over the cap. It would also delay launch by about 4 weeks (55.5 days instead of 34). This is a recommendation, and the partner still has to sign."],
  ["S2SE · Unit 2 PetPal", "Name the 6 change control steps.", "Capture, understand the reason, analyse impact, decide, update the plan, then implement and verify."],
  ["S2SE · Unit 3 UML & CPM", "Include vs extend in PetPal's use case diagram?", "Check free slots is include: it always runs. Pay booking fee is extend: it runs only when the owner pays online."],
  ["S2SE · Unit 3 UML & CPM", "Name the 6 appointment states.", "Requested with a 10-minute hold, Confirmed, CheckedIn, Completed, Cancelled, and NoShow after 20 minutes late."],
  ["S2SE · Unit 3 UML & CPM", "PERT formula and PetPal's critical path?", "Te = (O + 4M + P) / 6. The critical path A, B, E, F, G takes 7 + 9 + 8 + 7 + 3 = 34 working days."],
  ["S2SE · Unit 3 UML & CPM", "Does a 2-day slip in task C delay launch?", "No. C has 3 days of float, so a 2-day slip is absorbed and launch stays on day 34."],
  ["S2SE · Unit 3 QA", "Verification vs validation?", "Verification: are we building it right, checked against the spec. Validation: did we build the right thing, checked with real users."],
  ["S2SE · Unit 3 QA", "BVA values for pet age, 1 to 360 months, and the sample defect it relates to?", "-1, 0, 1, 2, 120, 359, 360 and 361 (planned test TC-02). In the sample defect log, DEF-01 is a blank age read as 0 and accepted."],
  ["S2SE · Unit 3 QA", "PetPal's test plan and quality maths?", "18 test cases are planned and none has been run, because no app was built. On the invented sample log, DRE = 13 ÷ 14 = 92.86% and defect density = 14 ÷ 6.5 KLOC = 2.15 per KLOC (6.5 KLOC is assumed)."],
  ["S2SE · Unit 4 Risk", "Risk exposure, and PetPal's top 3 scores?", "Exposure = probability × impact. Scope creep 4 × 5 = 20, clinical-notes leak 3 × 5 = 15, reminder failure 3 × 4 = 12."],
  ["S2SE · Unit 4 Risk", "What is DEF-14 in the sample defect log?", "The one defect found after release in the invented log: the export used UTC, not IST, around midnight. It was fixed in a patch."],
  ["S2SE · Unit 4 Viva", "The 30-second pitch numbers?", "46% to 80% boosters, 87 person-days, a 34-day critical path, ₹7.25 lakh under the ₹8 lakh cap, no clinical notes, store deferred. It is a plan and design report: no app was built."],
  ["S2SE · Unit 4 Viva", "Did you build the PetPal app?", "No. The case asks for requirements, design, planning, testing and risk work. The screens are mock-ups, the 18 test cases are plans, and the defect log is an invented sample."],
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
