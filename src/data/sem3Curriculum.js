/**
 * Complete Semester 3 Curriculum:
 *  1) ai   — AI Tools & Prompt Engineering (2 Cr, 15 Hrs, CO1–CO5)
 *  2) sepm — Software Engineering & Project Management (2 Cr, Modules I–V, CO1–CO5)
 *  3) ml   — Machine Learning Fundamentals (3 Cr, 30 Hrs, Modules I–IX across CO1–CO5)
 *
 * All "fromScratch" concept cards follow ASD-STE100 Simplified Technical English:
 *  - Descriptive sentences <= 25 words
 *  - Procedural instructions <= 20 words (active imperative voice)
 *  - Simple, concrete beginner explanations paired with code/blueprint line checks.
 */

import {
  PLACEPREDICT_COURSE,
  PLACEPREDICT_MIXED_BLITZ,
} from "./placePredictCurriculum.js";

const mkStory = (badge, heading, plain, visual, takeaway) => ({
  kind: "story",
  badge,
  heading,
  plain,
  visual,
  takeaway,
});

const mkSteps = (heading, steps, quickCheck) => ({
  kind: "steps",
  badge: "Step 2 · How it works",
  heading,
  steps,
  quickCheck,
});

const mkCode = (heading, plain, lines) => ({
  kind: "code",
  badge: "Step 3 · Code decoded",
  heading,
  plain,
  lines,
});

export const SEM3_CURRICULUM = {
  /* ═══════════════════════════════════════════════════════════════════════
     1. AI TOOLS & PROMPT ENGINEERING (Sem 3 · 2.0 Cr · 15 Hrs)
     ═══════════════════════════════════════════════════════════════════════ */
  ai: {
    id: "ai",
    title: "AI Tools & Prompt Engineering",
    subtitle: "Sem 3 · CO1–CO5 · Prompting, Research, Python & Automation",
    badge: "AI",
    credits: "2.0 Credits · 15 Hrs",
    color: "purple",
    langTag: "Prompt + Python",
    units: [
      {
        id: "ai_u1",
        unitNum: 1,
        co: "CO1",
        color: "emerald",
        title: "Unit 1 · AI Productivity Foundations",
        subtitle: "Generative AI, Multimodal LLMs & Tool Selection",
        quip: "Think co-pilot, not autopilot!",
        guidebook: {
          overview:
            "Generative AI predicts useful patterns across text, code, images, and audio. You learn where LLMs help productivity, where they fail, and how to match the right tool to each academic or work task.",
          keyPoints: [
            "Human-in-the-Loop (Co-Intelligence): Treat AI as a fast research intern — keep human judgment, verification, and final ownership.",
            "Next-Token Prediction: LLMs generate plausible continuations, not verified truth from a live database unless retrieval is enabled.",
            "Multimodal AI: Combines text, PDFs, diagrams, screenshots, and voice in one shared context window.",
            "Tool Selection Rubric: Weigh accuracy/citations, privacy sensitivity, context limit, and cost before pasting data.",
          ],
          blueprintLabel: "AI Collaboration Checklist",
          blueprintCode: `// Human-AI Co-Intelligence Loop
Task Input  -> Select Safe AI Tool (no PII / secret keys)
Draft Stage -> Ask AI for 3 options, outlines, or unit tests
Verify Gate -> Check sources, run code, fix hallucinations
Final Ship  -> Human edits tone & takes accountability`,
          comparisonTable: {
            headers: ["Task Need", "Best AI Category", "Watch Out For"],
            rows: [
              ["Cited academic lookup", "Perplexity / NotebookLM", "Broken or misread citations"],
              ["Writing & structured synthesis", "ChatGPT / Claude / Gemini", "Generic filler tone without context"],
              ["Slide decks & visual drafts", "Gamma / Canva Magic", "Too much text per slide"],
              ["Inline code & unit tests", "GitHub Copilot / Cursor / Claude", "Subtle edge-case bugs or stale APIs"],
            ],
          },
          labProblems: [
            "Audit 5 daily tasks (notes, mail, code, reading, quiz prep) and score which AI tool fits each on accuracy vs privacy.",
            "Spot 3 hallucinated facts in an ungrounded LLM paragraph using NotebookLM or Perplexity source links.",
          ],
          certificates: [
            { title: "Introduction to Generative AI", provider: "Google Cloud Skills Boost", hours: "1h", note: "CO1 GenAI Core" },
            { title: "Introduction to Large Language Models", provider: "Google Cloud Skills Boost", hours: "1h", note: "CO1 LLM Basics" },
            { title: "Google AI Essentials", provider: "Coursera", hours: "9h", note: "Productivity Track" },
          ],
          references: [
            { label: "Co-Intelligence — Ethan Mollick", url: "https://www.oneusefulthing.org/" },
            { label: "Prompt Engineering Guide (DAIR.AI)", url: "https://www.promptingguide.ai/" },
          ],
        },
        lessons: [
          {
            id: "ai_u1_l1",
            title: "GenAI & Human-AI Co-Intelligence",
            subtitle: "Traditional automation vs Generative AI assistants",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "anatomy",
            keyIdea: {
              summary: "Generative AI creates new text, code, and diagrams from learned patterns, while human co-intelligence supplies goals, domain context, and verification.",
              invariant: "Never outsource accountability: AI proposes drafts; you verify facts and own outcomes.",
              time: "10x draft speed",
              space: "Context window",
            },
            fromScratch: {
              title: "How Generative AI Works With You",
              badge: "CO1 · Zero Prior Jargon",
              cards: [
                mkStory(
                  "Real-World Mental Model",
                  "Rule Software vs Generative Co-Pilot",
                  "Old software obeys fixed rules. Generative AI predicts new sentences, code, or summaries from patterns it studied.",
                  {
                    type: "compare",
                    left: { label: "Rule Software", value: "if (x > 10) ...", sub: "Same exact rule -> same fixed output" },
                    right: { label: "Generative AI", value: "Prompt + Context", sub: "Flexible drafts, outlines & code help" },
                    caption: "Drag both cards! You steer the goal; AI accelerates the first draft.",
                  },
                  "Use rule code for exact math. Use Generative AI for brainstorming, summarizing, and drafting."
                ),
                mkSteps(
                  "Follow the Co-Intelligence Loop",
                  [
                    "Define the goal clearly before opening any AI chat tool.",
                    "Supply safe background facts and the target audience.",
                    "Inspect the draft for errors and edit the final message yourself.",
                  ],
                  {
                    prompt: "In Ethan Mollick's co-intelligence habit, who verifies the AI draft before sending?",
                    options: [
                      "The human keeps final review and verification",
                      "The AI verifies itself automatically with 100% truth",
                      "Verification is unnecessary for academic reports",
                    ],
                    answer: "The human keeps final review and verification",
                  }
                ),
                mkCode(
                  "Co-Intelligence Checklist in Plain Text",
                  "Read each line of a clean Human-AI collaboration workflow:",
                  [
                    ["Goal: Summarize lecture notes into 5 revision flashcards", "Start with a clear deliverable"],
                    ["Input: My clean class notes (zero private student data)", "Protect personal privacy"],
                    ["AI Draft: 5 concise Q&A cards with examples", "Let AI produce the rough draft fast"],
                    ["Human Gate: Check formulas and fix unclear wording", "Verify every fact before studying"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What makes Generative AI different from traditional rule-based software?",
                options: [
                  "It generates new text, code, or media from learned probability patterns",
                  "It can never produce wrong statements under any input",
                  "It only runs fixed arithmetic formulas without training",
                  "It stores every webpage live inside RAM",
                ],
                answer: "It generates new text, code, or media from learned probability patterns",
                explain: "Traditional code runs explicit rules; GenAI samples plausible new content guided by your prompt.",
              },
              {
                type: "truefalse",
                prompt: "Because an LLM writes confident grammar, you do not need to verify statistics or dates it invents.",
                answer: false,
                explain: "Confidence in tone does not mean factual truth; LLMs predict likely tokens and can hallucinate facts.",
              },
              {
                type: "matchpairs",
                prompt: "Match each AI task role to the right partner (Human vs AI):",
                pairs: [
                  ["Set ethical limits & final grade risk", "Human Lead"],
                  ["Draft 5 email tone variations in 5 sec", "AI Assistant"],
                  ["Check whether citations actually exist", "Human Verifier"],
                  ["Generate unit test boilerplate cases", "AI Code Copilot"],
                ],
                explain: "Best co-intelligence splits speed (AI drafting) from judgment and truth checks (Human).",
              },
            ],
          },
          {
            id: "ai_u1_l2",
            title: "LLMs, Tokens & Multimodal AI Limits",
            subtitle: "Context windows, hallucinations & cutoff boundaries",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "anatomy",
            keyIdea: {
              summary: "Large Language Models read text as sub-word tokens inside a finite Context Window. Multimodal models also process images, charts, audio, and screenshots.",
              invariant: "When context overflows or training data lacks a fact, hallucinations spike.",
              time: "O(tokens) generation",
              space: "Fixed context limit",
            },
            fromScratch: {
              title: "Tokens, Context Windows & Why AI Guesses",
              badge: "CO1 · Under the Hood",
              cards: [
                mkStory(
                  "Visual Memory Table",
                  "AI Does Not Read Full Pages Like Humans",
                  "An AI slices every message into small word pieces called tokens. Its desk holds only one fixed Context Window at a time.",
                  {
                    type: "boxes",
                    items: ["Prompt", "+ File", "+ Chat History", "= Context Limit"],
                    highlight: [3],
                    pointers: { 0: "Tokens", 3: "Max desk size" },
                    caption: "When your chat grows past the Context Window, older instructions get pushed off the desk.",
                  },
                  "Keep chats focused. Start a fresh chat when switching topics."
                ),
                mkSteps(
                  "Spot Model Limits Early",
                  [
                    "Split huge PDFs into smaller focused sections before prompting.",
                    "Upload screenshots or charts to Multimodal models for visual checks.",
                    "Distrust invented URLs, legal cases, or recent post-cutoff numbers.",
                  ],
                  {
                    prompt: "What happens when a conversation exceeds the model's context window?",
                    options: [
                      "Earlier instructions drop out and accuracy degrades",
                      "The model upgrades its CPU automatically",
                      "All older messages double in factual precision",
                    ],
                    answer: "Earlier instructions drop out and accuracy degrades",
                  }
                ),
                mkCode(
                  "Inspect Multimodal Prompt Anatomy",
                  "A multimodal request sends text instructions together with visual or file input:",
                  [
                    ["Mode: Multimodal (Text + Circuit Diagram PNG)", "Send both image and text together"],
                    ["Task: List each component and trace current flow", "Ask for a concrete visual trace"],
                    ["Guardrail: State 'Unclear label' instead of guessing", "Stop invented labels on blurry text"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What is a 'Token' inside a Large Language Model?",
                options: [
                  "A common word or sub-word chunk used as the model's input/output unit",
                  "A physical USB dongle needed to run prompts",
                  "An encrypted password stored inside JSON",
                  "A guaranteed citation link from Wikipedia",
                ],
                answer: "A common word or sub-word chunk used as the model's input/output unit",
                explain: "Models split text into sub-word tokens (roughly 3/4 of a word in English) before predicting the next token.",
              },
              {
                type: "predict",
                prompt: "You ask a plain chatbot without web search: 'Summarize yesterday's breaking campus notice.' What is the main risk?",
                stateBox: "Model Cutoff: Past training snapshot · Live Web Search: OFF",
                options: [
                  "Training cutoff gap -> AI may fabricate plausible-sounding details",
                  "Guaranteed exact quote of yesterday's notice",
                  "Instant PDF download from campus intranet",
                  "Zero latency database lock",
                ],
                answer: "Training cutoff gap -> AI may fabricate plausible-sounding details",
                explain: "Without web search or pasted source text, the model cannot know post-cutoff or private events.",
              },
              {
                type: "fillblank",
                prompt: "Complete the guardrail instruction that curbs fabricated facts:",
                codeBefore: 'If the source PDF omits a metric, reply "',
                codeAfter: '" rather than inventing a figure.',
                options: ["Not found in source", "Guess average", "Always 95%", "Skip check"],
                answer: "Not found in source",
                explain: "Giving the AI an explicit escape hatch prevents confident guessing when evidence is missing.",
              },
            ],
          },
          {
            id: "ai_u1_l3",
            title: "Selecting the Right AI Tool Safely",
            subtitle: "Scoring Accuracy, Context, Privacy & Cost",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "compare",
            keyIdea: {
              summary: "No single AI app wins every task. Pick tools using a 4-point matrix: Verification need, Privacy sensitivity, Multimodal/Context size, and Workflow speed.",
              invariant: "Never paste passwords, API keys, medical IDs, or unreleased company data into public chatbots.",
              time: "20 sec tool choice",
              space: "Zero PII leak",
            },
            fromScratch: {
              title: "How to Choose the Best AI Tool Every Time",
              badge: "CO1 · Tool Matrix",
              cards: [
                mkStory(
                  "Tool Toolbox",
                  "Right Tool = Half the Work Done",
                  "A hammer cannot cut paper cleanly. Pick grounded search tools for facts, notebook tools for your own PDFs, and coding copilots for repositories.",
                  {
                    type: "boxes",
                    items: ["Facts -> Perplexity", "My PDFs -> NotebookLM", "Logic -> Claude/GPT", "Slides -> Gamma"],
                    highlight: [1, 2],
                    caption: "Match your goal to the tool built for that exact input and risk level.",
                  },
                  "Choosing a cited tool saves 20 minutes of manual fact-checking later."
                ),
                mkSteps(
                  "Run the 3-Question Tool Check",
                  [
                    "Remove names, phone numbers, and API secrets before uploading.",
                    "Use cited research engines when you need verifiable references.",
                    "Compare two tools on the same prompt when accuracy matters.",
                  ],
                  {
                    prompt: "You must summarize 4 class lecture PDFs with exact page quotes and zero outside internet noise. Best fit?",
                    options: [
                      "Source-grounded notebook tool (NotebookLM)",
                      "Image generator tool",
                      "Random meme generator",
                    ],
                    answer: "Source-grounded notebook tool (NotebookLM)",
                  }
                ),
                mkCode(
                  "Redacting Sensitive Data Before Prompting",
                  "Sanitize logs or spreadsheets before using cloud AI:",
                  [
                    ["// BAD:  Customer Rahul (98111-XXXX, rahul@acme.in) failed checkout", "Contains private PII"],
                    ["// GOOD: User_042 (<PHONE_REDACTED>, <EMAIL_REDACTED>) saw HTTP 502", "Keep error signal, strip identity"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which item must ALWAYS be stripped before pasting debug logs into a public AI tool?",
                options: [
                  "Passwords, .env API secrets, and personal phone/email details",
                  "Generic HTTP 500 error status codes",
                  "Standard Python SyntaxError messages",
                  "Variable names like total_count",
                ],
                answer: "Passwords, .env API secrets, and personal phone/email details",
                explain: "Privacy hygiene protects credentials and user PII from leaking into external logs or training.",
              },
              {
                type: "matchpairs",
                prompt: "Match each Sem 3 student task to the best-suited AI workflow tool:",
                pairs: [
                  ["Summarize 5 course PDFs with quotes", "NotebookLM"],
                  ["Research paper with live web citations", "Perplexity"],
                  ["Fast 8-slide project presentation draft", "Gamma / Canva"],
                  ["Explain bug inside Python function", "Copilot / Chat LLM"],
                ],
                explain: "Source-grounded notebooks, live search, slide makers, and chat/code LLMs each solve different needs.",
              },
              {
                type: "truefalse",
                prompt: "Using one generic chatbot for every task without checking privacy or citations is best practice.",
                answer: false,
                explain: "Different tasks demand different guarantees — privacy redaction, live citations, or local execution.",
              },
            ],
          },
          {
            id: "ai_u1_boss",
            title: "CO1 Boss · AI Foundations",
            subtitle: "Master GenAI limits, tokens, privacy & tool selection",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO1 Mastery proves you can work safely and critically with Generative and Multimodal AI tools.",
              invariant: "Co-Intelligence = AI draft speed + Human verification.",
              time: "CO1 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Why do LLMs sometimes invent fake research paper DOIs?",
                options: [
                  "They predict probable word sequences rather than querying a verified citation index",
                  "Their clock battery is low",
                  "PDF files always scramble author names",
                  "Python blocks HTTPS requests inside chats",
                ],
                answer: "They predict probable word sequences rather than querying a verified citation index",
                explain: "Statistical token prediction creates fluent fake citations unless a search/retrieval step grounds it.",
              },
              {
                type: "truefalse",
                prompt: "Multimodal AI accepts images or diagrams alongside text prompts in one conversation.",
                answer: true,
                explain: "Multimodal models process vision, text, and often audio together.",
              },
              {
                type: "fillblank",
                prompt: "Complete the safe engineering practice before pasting logs:",
                codeBefore: "Before uploading customer CSVs to a public LLM, strip ",
                codeAfter: " and API secrets.",
                options: ["personal PII", "column averages", "UTF-8 encoding", "line breaks"],
                answer: "personal PII",
                explain: "Personal Identifiable Information (names, phones, IDs, keys) should never leave safe boundaries.",
              },
              {
                type: "codeblocks",
                prompt: "Order the 4 stages of the Human-AI Co-Intelligence workflow:",
                tokens: ["1. Define Task & Privacy Check", "2. Prompt Safe Context", "3. Inspect AI Draft", "4. Verify & Ship"],
                answerTokens: ["1. Define Task & Privacy Check", "2. Prompt Safe Context", "3. Inspect AI Draft", "4. Verify & Ship"],
                explain: "Safety check first, clear prompt second, critical verification third, human ownership last.",
              },
            ],
          },
        ],
      },
      {
        id: "ai_u2",
        unitNum: 2,
        co: "CO2",
        color: "sky",
        title: "Unit 2 · Advanced Prompt Engineering",
        subtitle: "6-Part Prompt Anatomy, Few-Shot, Chaining & Debugging",
        quip: "Role + Context + Task + Rules + JSON!",
        guidebook: {
          overview:
            "Vague one-line prompts produce vague answers. Prompt engineering structures instructions using Role, Context, Task, Constraints, Examples (Few-Shot), and Output Format, then tests and refines edge cases.",
          keyPoints: [
            "6-Part Anatomy: Role (who), Context (facts), Task (verb), Constraints (word limit/tone/rules), Examples (1-3 patterns), Format (table/JSON/checklist).",
            "Zero-Shot vs Few-Shot: Zero-shot relies on generic defaults; Few-shot shows 2–3 exact input->output pairs to lock style and schema.",
            "Task Decomposition & Chaining: Break hard problems into Step 1 -> Validate -> Step 2 -> Final Polish instead of one overloaded mega-prompt.",
            "Prompt Debugging: Ask why an output failed — missing constraint, ambiguous scope, or missing negative example.",
          ],
          blueprintLabel: "6-Part Structured Prompt Blueprint",
          blueprintCode: `Role: Senior Python TA explaining to 2nd-year CS students.
Context: Student wrote an O(n^2) loop causing timeouts on n=10^5.
Task: Suggest one O(n) hash-map fix and explain the speedup.
Constraints: Max 90 words. Simple English (STE-100). No external libs.
Examples: Input [2,7,11], target 9 -> Output indices [0, 1].
Format: Return JSON {"pattern": "...", "complexity": "...", "fix": "..."}.`,
          comparisonTable: {
            headers: ["Technique", "When to Use", "Accuracy Boost"],
            rows: [
              ["Zero-Shot", "Fast simple tasks (define, brainstorm)", "Baseline"],
              ["Few-Shot (2–3 examples)", "Strict formatting, tagging, classification", "+High schema consistency"],
              ["Prompt Chaining", "Multi-step analysis, coding, grading", "+Reduces skipped steps"],
              ["Constraint + Output Schema", "Automated pipelines, JSON, tables", "+Eliminates fluff text"],
            ],
          },
          labProblems: [
            "Transform a 6-word vague prompt ('Help me with ML exam') into a 6-part structured prompt outputting a Markdown study table.",
            "Debug a weak few-shot classifier prompt by adding 2 boundary examples and a JSON format schema.",
          ],
          certificates: [
            { title: "ChatGPT Prompt Engineering for Developers", provider: "DeepLearning.AI", hours: "1.5h", note: "CO2 Core" },
            { title: "Prompt Design in Vertex AI", provider: "Google Cloud Skills Boost", hours: "3.75h", note: "Skill Badge" },
          ],
          references: [
            { label: "Prompt Engineering for GenAI — Phoenix & Taylor", url: "https://www.oreilly.com/" },
            { label: "OpenAI Prompt Engineering Guide", url: "https://platform.openai.com/docs/guides/prompt-engineering" },
          ],
        },
        lessons: [
          {
            id: "ai_u2_l1",
            title: "6-Part Prompt Anatomy",
            subtitle: "Role, Context, Task, Constraints, Examples & Format",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "anatomy",
            keyIdea: {
              summary: "Strong prompts act like clear API specs: specify Role, Context, Task, Constraints, Examples, and Format so the model never guesses what you want.",
              invariant: "Every vague slot you omit forces the model to guess an average internet answer.",
              time: "1st-try accuracy",
              space: "6 building blocks",
            },
            fromScratch: {
              title: "Why Vague Prompts Fail & How 6 Parts Fix Them",
              badge: "CO2 · Prompt Blueprint",
              cards: [
                mkStory(
                  "Before vs After",
                  "Vague Prompts Produce Generic Noise",
                  "Saying 'Explain DBMS' makes the AI guess your level, length, and format. Six building blocks remove all guesswork.",
                  {
                    type: "boxes",
                    items: ["1. Role", "2. Context", "3. Task", "4. Rules", "5. Examples", "6. Format"],
                    highlight: [2, 5],
                    pointers: { 0: "Expert voice", 3: "Limits", 5: "Table / JSON" },
                    caption: "Even using 4 of these 6 slots turns average answers into exam-ready clarity.",
                  },
                  "You do not write longer prompts just for length — you fill missing decisions."
                ),
                mkSteps(
                  "Upgrade Any Weak Prompt in 3 Steps",
                  [
                    "Assign a clear Role and audience level in line one.",
                    "Add hard Constraints such as word count or forbidden jargon.",
                    "Lock the exact Format like Markdown table, bullet checklist, or JSON.",
                  ],
                  {
                    prompt: "Which prompt slot prevents a 500-word essay when you wanted a 3-column comparison?",
                    options: [
                      "Constraints + Output Format",
                      "Changing the chatbot dark theme",
                      "Adding extra exclamation marks",
                    ],
                    answer: "Constraints + Output Format",
                  }
                ),
                mkCode(
                  "Side-by-Side Prompt Upgrade",
                  "Compare every block of a production-grade prompt:",
                  [
                    ["Role: Career coach for CS sophomores", "Sets tone and realistic depth"],
                    ["Context: Applying for 2-month web internship", "Gives relevant domain stakes"],
                    ["Task: Rewrite 2 resume project bullets with metrics", "Action verb tells AI what to output"],
                    ["Constraints: Start each bullet with an action verb, max 18 words", "Prevents fluffy filler"],
                    ["Format: Clean Markdown bullet list only", "Zero intro or outro chatter"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "In 6-part prompt engineering, what does the 'Constraints' block specify?",
                options: [
                  "Limits and rules such as max length, tone, audience level, or what to exclude",
                  "Your laptop screen brightness",
                  "Only the greeting phrase 'Hello AI'",
                  "Your GitHub password",
                ],
                answer: "Limits and rules such as max length, tone, audience level, or what to exclude",
                explain: "Constraints shrink ambiguity by setting explicit bounds on style, scope, and behavior.",
              },
              {
                type: "fillblank",
                prompt: "Pick the exact missing prompt slot that forces a 3-column table instead of prose:",
                codeBefore: "Role: SEPM Tutor\nTask: Compare Waterfall vs Agile\n",
                codeAfter: ": Return a 3-column Markdown table only.",
                options: ["Format", "FontSize", "LoopCount", "Password"],
                answer: "Format",
                explain: "The Output Format block defines exact presentation structure (table, JSON, checklist).",
              },
              {
                type: "matchpairs",
                prompt: "Match each of the 6 prompt elements to its example line:",
                pairs: [
                  ["Role", "Act as an experienced SQL interviewer"],
                  ["Context", "Table has 10M rows and slow SELECT queries"],
                  ["Task", "Suggest 2 composite indexes and explain order"],
                  ["Format", "JSON with keys index_sql and speedup_reason"],
                ],
                explain: "Separating Who, Why, What, and Shape makes prompts reusable and testable.",
              },
            ],
          },
          {
            id: "ai_u2_l2",
            title: "Zero-Shot, Few-Shot & Structured JSON",
            subtitle: "Teaching patterns by example and locking machine output",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "fewshot",
            keyIdea: {
              summary: "Zero-shot asks directly with 0 examples. One-shot or Few-shot gives 1–3 curated input->output demos so the model mirrors your exact reasoning and schema.",
              invariant: "Show don't just tell: two crisp examples beat five sentences of vague style advice.",
              time: "Consistent schema",
              space: "2–3 examples",
            },
            fromScratch: {
              title: "Teaching AI by Example (Zero vs Few-Shot)",
              badge: "CO2 · Few-Shot Mastery",
              cards: [
                mkStory(
                  "Pattern Mirror",
                  "Examples Teach Exact Style & Labels Fast",
                  "Suppose you classify support tickets as BUG, BILLING, or FEATURE. Showing two labeled samples teaches edge cases instantly.",
                  {
                    type: "compare",
                    left: { label: "Zero-Shot", value: "0 examples", sub: "AI guesses tag format ('bug' vs 'Technical Bug')" },
                    right: { label: "Few-Shot (2-3 demos)", value: "3 labeled pairs", sub: "AI outputs exact 'BUG | HIGH' schema" },
                    caption: "Models are pattern completion engines — examples lock the pattern better than adjectives.",
                  },
                  "Use Zero-Shot for common tasks; switch to Few-Shot whenever formatting or tone must match yours."
                ),
                mkSteps(
                  "Design Reliable Few-Shot Prompts",
                  [
                    "Pick 2 to 3 diverse examples covering tricky edge cases.",
                    "Keep every example input and output in the exact same separator pattern.",
                    "End with the target input and an empty output prefix.",
                  ],
                  {
                    prompt: "Why do inconsistent output keys occur less often in Few-Shot JSON prompting?",
                    options: [
                      "The model continues the exact JSON keys demonstrated in the examples",
                      "Examples disable all tokenization",
                      "Few-shot compiles prompts into C++ binaries",
                    ],
                    answer: "The model continues the exact JSON keys demonstrated in the examples",
                  }
                ),
                mkCode(
                  "Few-Shot Bug Triage Prompt",
                  "Notice how consistent separators guide the final response:",
                  [
                    ['Input: "Checkout button freezes on Safari" -> {"tag":"BUG","prio":"P1"}', "Example 1 shows strict JSON"],
                    ['Input: "Add CSV export to invoices"    -> {"tag":"FEATURE","prio":"P2"}', "Example 2 shows contrast label"],
                    ['Input: "Receipt shows double tax"      ->', "Model completes exact JSON object next"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "When is Few-Shot prompting clearly better than Zero-Shot prompting?",
                options: [
                  "When you need custom labels, specific tone, or strict JSON structure",
                  "When you do not care what format the answer arrives in",
                  "Only when typing simple arithmetic like 2+2",
                  "Whenever you want longer rambling essays",
                ],
                answer: "When you need custom labels, specific tone, or strict JSON structure",
                explain: "Demonstrating exact input-output pairs guides pattern completion far more reliably than prose rules alone.",
              },
              {
                type: "truefalse",
                prompt: "Providing contradictory formats across your Few-Shot examples improves output reliability.",
                answer: false,
                explain: "Inconsistent examples confuse the model; all examples must share identical keys and formatting.",
              },
              {
                type: "predict",
                prompt: "Both Few-Shot examples return `{\"status\": \"PASS\" | \"FAIL\", \"reason\": \"...\"}`. What does the 3rd output return?",
                stateBox: "Shot 1 -> JSON key status/reason · Shot 2 -> JSON key status/reason",
                options: [
                  'Valid JSON matching {"status": ..., "reason": ...}',
                  "A 4-paragraph poem with no JSON",
                  "A raw SQL DROP TABLE script",
                  "Empty blank line",
                ],
                answer: 'Valid JSON matching {"status": ..., "reason": ...}',
                explain: "LLMs strongly continue the structural schema demonstrated right before the target query.",
              },
            ],
          },
          {
            id: "ai_u2_l3",
            title: "Prompt Chaining, Decomposition & Debugging",
            subtitle: "Breaking big tasks into verifiable linked steps",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "chain",
            keyIdea: {
              summary: "Giant one-shot prompts cause skipped rules and muddled reasoning. Decompose big jobs into chained steps (Extract -> Analyze -> Verify -> Format) and debug failures systematically.",
              invariant: "One clean step per link keeps context sharp and lets you inspect intermediate output.",
              time: "Higher accuracy",
              space: "Modular steps",
            },
            fromScratch: {
              title: "Why Chaining Beats Mega-Prompts",
              badge: "CO2 · Debug & Chain",
              cards: [
                mkStory(
                  "Assembly Line",
                  "One Prompt, One Clear Job",
                  "Asking an AI to read a 20-page PDF, extract tables, check math, AND write an email in one breath invites mistakes. Chain smaller steps instead.",
                  {
                    type: "arrows",
                    nodes: ["1. Extract Facts", "2. Check Logic", "3. Draft Summary", "4. Format JSON"],
                    caption: "Chaining lets you inspect and fix Step 2 before formatting Step 4.",
                  },
                  "If an answer looks messy, split the task into two sequential prompts."
                ),
                mkSteps(
                  "Debug a Failing Prompt",
                  [
                    "Identify the exact sentence or rule the model broke.",
                    "Test whether the instruction had ambiguous words or hidden assumptions.",
                    "Tighten constraints, add one counter-example, and re-test.",
                  ],
                  {
                    prompt: "A 12-requirement prompt keeps forgetting requirement #9. Best fix?",
                    options: [
                      "Split into a 2-step prompt chain so each prompt holds fewer rules",
                      "Repeat requirement #9 ten times in ALL CAPS",
                      "Delete all formatting rules",
                    ],
                    answer: "Split into a 2-step prompt chain so each prompt holds fewer rules",
                  }
                ),
                mkCode(
                  "2-Step Prompt Chain Example",
                  "Notice how Step 1 feeds clean verified structure into Step 2:",
                  [
                    ["// Step 1: Extract -> list all dates, metrics, and risks from transcript", "Focus attention solely on extraction"],
                    ["// Human Check: Confirm numbers match source notes", "Catch extraction error early"],
                    ["// Step 2: Format verified list into 5 executive slide bullets", "Formatting cannot invent missing facts"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What is Prompt Chaining?",
                options: [
                  "Breaking a complex workflow into sequential smaller prompts where each output feeds the next step",
                  "Sending the exact same 4-word prompt 50 times simultaneously",
                  "Connecting Ethernet cables between laptops",
                  "Removing all punctuation from prompts",
                ],
                answer: "Breaking a complex workflow into sequential smaller prompts where each output feeds the next step",
                explain: "Chaining boosts focus, reduces skipped constraints, and lets humans or validation gates verify intermediate outputs.",
              },
              {
                type: "codeblocks",
                prompt: "Arrange this Prompt Chaining pipeline in optimal execution order:",
                tokens: ["Extract raw claims from paper", "Verify claims against source data", "Draft plain-English bullets", "Export final 8-slide outline"],
                answerTokens: ["Extract raw claims from paper", "Verify claims against source data", "Draft plain-English bullets", "Export final 8-slide outline"],
                explain: "Extract first, verify truth second, polish language third, format output last.",
              },
              {
                type: "truefalse",
                prompt: "When debugging a prompt, testing one edge-case variation at a time tells you which constraint fixed the failure.",
                answer: true,
                explain: "Controlled iterative prompt refinement isolates which wording or example solved the flaw.",
              },
            ],
          },
          {
            id: "ai_u2_boss",
            title: "CO2 Boss · Prompt Engineer",
            subtitle: "Prove mastery of 6-part prompts, few-shot JSON & chaining",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO2 Mastery proves you can engineer deterministic, reusable prompts instead of guessing by trial and error.",
              invariant: "Structure + Examples + Chaining = Reliable Outputs.",
              time: "CO2 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "matchpairs",
                prompt: "Match each prompting technique to its core benefit:",
                pairs: [
                  ["Role + Context", "Aligns depth & domain voice"],
                  ["Few-Shot Demos", "Locks custom style & JSON schema"],
                  ["Prompt Chaining", "Stops rule overload on hard tasks"],
                  ["Negative Constraint", "Blocks unwanted buzzwords or prose"],
                ],
                explain: "Each tool targets a distinct failure mode in raw LLM completions.",
              },
              {
                type: "fillblank",
                prompt: "Complete this JSON-enforcing prompt instruction:",
                codeBefore: "Return ONLY valid ",
                codeAfter: " with keys score (int 1-10) and feedback (string). No markdown fences.",
                options: ["JSON", "MP4", "JPEG", "CSS"],
                answer: "JSON",
                explain: "Asking for strict JSON with named keys and value types helps downstream tools parse responses safely.",
              },
              {
                type: "truefalse",
                prompt: "One-shot prompting supplies 1 worked example before asking the new question.",
                answer: true,
                explain: "Zero-shot = 0 demos, One-shot = 1 demo, Few-shot = multiple demos.",
              },
              {
                type: "mcq",
                prompt: "Your summarization prompt keeps omitting risk items in long meeting notes. Best first fix?",
                options: [
                  "Extract risks alone in Step 1, then synthesize final notes in Step 2",
                  "Make the input transcript even longer",
                  "Ask for creative poetry instead",
                  "Remove constraints",
                ],
                answer: "Extract risks alone in Step 1, then synthesize final notes in Step 2",
                explain: "Isolating extraction from formatting prevents important middle details from getting lost.",
              },
            ],
          },
        ],
      },
      {
        id: "ai_u3",
        unitNum: 3,
        co: "CO3",
        color: "purple",
        title: "Unit 3 · Applied AI Research, Docs & Code",
        subtitle: "Literature Verification, 8-Slide Decks, ATS Resumes & Python",
        quip: "Draft fast, cite real sources, run tests!",
        guidebook: {
          overview:
            "Unit 3 applies AI across daily academic and engineering deliverables: grounded literature synthesis (Perplexity / NotebookLM), clear emails, structured 8-slide presentations (Gamma/Canva), ATS-ready resumes, and Python code generation with test/doc refinement.",
          keyPoints: [
            "Research Verification: Never cite an LLM from memory — retrieve clickable primary papers/docs first, then cross-read.",
            "Executive Docs & 8-Slide Decks: Map 1 takeaway per slide (Problem -> Data -> Architecture -> Demo -> Impact) before styling in Gamma/Canva.",
            "ATS Resume Tailoring: Quantify measurable outcomes + exact technical skills from the job description without fabricating projects.",
            "AI Python Workflow: Ask for clean type-hinted functions + edge-case pytest tests, then execute locally to verify.",
          ],
          blueprintLabel: "AI-Assisted Python + Pytest Pattern",
          blueprintCode: `def safe_mean(nums: list[float]) -> float:
    """Return arithmetic mean, or 0.0 for empty input."""
    if not nums:
        return 0.0
    return sum(nums) / len(nums)

# Prompt follow-up: Write pytest edge cases (empty, negatives, floats)
assert safe_mean([]) == 0.0
assert safe_mean([2.0, 4.0]) == 3.0`,
          comparisonTable: {
            headers: ["Deliverable", "AI Role", "Human Verification Gate"],
            rows: [
              ["Literature review", "Cluster themes & extract quotes", "Open original DOI/PDF to confirm claim"],
              ["8-slide project deck", "Outline crisp headlines in Gamma", "Verify charts, remove walls of text"],
              ["ATS Resume bullets", "Match job keywords & tighten verbs", "Ensure 100% truthful owned skills/metrics"],
              ["Python script", "Draft function, docstring & pytest suite", "Run pytest locally and trace edge cases"],
            ],
          },
          labProblems: [
            "Generate an 8-slide structured presentation outline in Gamma/Canva for your Sem 3 mini-project and trim every slide to <= 25 words.",
            "Prompt an AI assistant to write a Python CSV cleaner + 4 pytest unit tests, run it, and debug any edge failure.",
          ],
          certificates: [
            { title: "Using GitHub Copilot with Python", provider: "Microsoft Learn", hours: "1h", note: "Coding Copilot" },
            { title: "Generative AI for Software Developers", provider: "Coursera / DeepLearning.AI", hours: "4h", note: "Dev Workflow" },
          ],
          references: [
            { label: "Google Workspace Gemini Guide", url: "https://support.google.com/" },
            { label: "GitHub Copilot Documentation", url: "https://docs.github.com/en/copilot" },
          ],
        },
        lessons: [
          {
            id: "ai_u3_l1",
            title: "Grounded Literature Research & Synthesis",
            subtitle: "Perplexity, NotebookLM & Concept Mapping without fake cites",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "chain",
            keyIdea: {
              summary: "Source-grounded research restricts answers to verified papers or cited web search, letting you build literature tables and concept maps safely.",
              invariant: "Unverified citation links must never enter reports or slides.",
              time: "3x faster lit review",
              space: "Source-locked",
            },
            fromScratch: {
              title: "How to Research Fast Without Invented Citations",
              badge: "CO3 · Research Flow",
              cards: [
                mkStory(
                  "Evidence First",
                  "Grounding Locks the AI to Real Papers",
                  "Ordinary chat predicts memory. Grounded notebooks read ONLY your uploaded papers and click straight back to exact paragraphs.",
                  {
                    type: "arrows",
                    nodes: ["Find Papers", "Upload to NotebookLM", "Build Matrix", "Click Cite Check"],
                    caption: "Every claim maps back to a page number inside your uploaded PDF.",
                  },
                  "Never cite a reference you did not open and inspect with your own eyes."
                ),
                mkSteps(
                  "Build a Literature Matrix in 3 Steps",
                  [
                    "Gather 3 to 5 real PDFs via Perplexity or Google Scholar.",
                    "Prompt your notebook tool to extract Method, Dataset, and Limits.",
                    "Open each quoted section in the PDF to verify accuracy.",
                  ],
                  {
                    prompt: "What does NotebookLM citation-grounding primarily protect you from?",
                    options: [
                      "Hallucinated sources that do not exist in your uploaded PDFs",
                      "Power outages during Wi-Fi setup",
                      "Forgetting how to format bold fonts",
                    ],
                    answer: "Hallucinated sources that do not exist in your uploaded PDFs",
                  }
                ),
                mkCode(
                  "Literature Matrix Extraction Prompt",
                  "Turn 4 papers into one crisp study table:",
                  [
                    ["Source Scope: ONLY use uploaded papers P1..P4.", "Lock context to verified PDFs"],
                    ["Extract columns: Paper | Problem | Dataset | Key Result | Limitation.", "Force fair apples-to-apples compare"],
                    ['Rule: Quote page number or state "Not reported".', "Allow easy human spot-check"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "When using Perplexity or NotebookLM for academic research, what is the critical final verification step?",
                options: [
                  "Click and read the cited source link/page to confirm the AI summarized it accurately",
                  "Assume every clickable link automatically matches your hypothesis",
                  "Delete all bibliography citations before submitting",
                  "Ask a second chatbot to guess if the first link works",
                ],
                answer: "Click and read the cited source link/page to confirm the AI summarized it accurately",
                explain: "Even citation-enabled tools can misinterpret subtle numbers or caveats in source papers.",
              },
              {
                type: "truefalse",
                prompt: "Uploading 4 real course PDFs into a source-grounded notebook reduces out-of-scope hallucinations.",
                answer: true,
                explain: "Retrieval over verified user-uploaded documents constrains generation to real source passages.",
              },
              {
                type: "fillblank",
                prompt: "Complete this literature-table prompt constraint:",
                codeBefore: "Use ONLY the attached PDFs. Cite exact page numbers or output ",
                codeAfter: ".",
                options: ["Not stated", "Invented estimate", "100% True", "Skip citation"],
                answer: "Not stated",
                explain: "Explicit refusal tokens stop the model from filling gaps using memory.",
              },
            ],
          },
          {
            id: "ai_u3_l2",
            title: "Reports, Emails, 8-Slide Decks & ATS Resumes",
            subtitle: "Crisp workplace writing, Gamma/Canva decks & truthful ATS match",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "compare",
            keyIdea: {
              summary: "Good AI workplace writing drafts structure fast while trimming robotic buzzwords. ATS resume tailoring aligns truthful project impact with role keywords.",
              invariant: "One crisp idea per slide; truthful quantified outcomes on every resume bullet.",
              time: "2x clearer comms",
              space: "8-slide blueprint",
            },
            fromScratch: {
              title: "Turn Messy Notes Into Crisp Slides & ATS Bullets",
              badge: "CO3 · Workplace Polish",
              cards: [
                mkStory(
                  "De-Jargonize",
                  "Kill AI Buzzwords Like 'Delve' & 'Tapestry'",
                  "Readers spot unedited AI mail immediately. Asking for plain verbs, concise bullets, and an 8-slide narrative fixes robotic output.",
                  {
                    type: "compare",
                    left: { label: "Raw AI Essay", value: "300 fluffy words", sub: "'In today's fast-evolving landscape, AI delves...' " },
                    right: { label: "Edited Co-Pilot Draft", value: "3 sharp bullets", sub: "'Cut API wait time 42% using Redis cache.'" },
                    caption: "Action verb + real work done + measured result beats vague adjectives.",
                  },
                  "Use AI to organize slides and tighten verbs; remove corporate buzzwords before sending."
                ),
                mkSteps(
                  "Draft an 8-Slide Gamma / Canva Deck",
                  [
                    "Prompt an 8-slide story arc: Problem, Solution, Architecture, Demo, Results.",
                    "Limit each slide to 1 headline and 3 short bullets.",
                    "Replace placeholder stock numbers with your real project metrics.",
                  ],
                  {
                    prompt: "When tailoring a student resume for ATS with AI, what is strictly unethical and risky?",
                    options: [
                      "Inventing fake work experience or skills you never built",
                      "Reordering real project bullets to highlight Python skills requested",
                      "Trimming passive phrasing into clear action verbs",
                    ],
                    answer: "Inventing fake work experience or skills you never built",
                  }
                ),
                mkCode(
                  "8-Slide Outline + ATS Bullet Prompt",
                  "Inspect how clear slide/bullet rules eliminate clutter:",
                  [
                    ["Slide Structure: 1 Title + 3 bullets <= 8 words each + 1 chart idea", "Stops dense unreadable walls of text"],
                    ["ATS Rule: Rewrite ONLY my provided GitHub project facts", "Bans fabricated metrics or fake tools"],
                    ["Verb Filter: Avoid 'delve, tapestry, leverage, testament'", "Produces authentic human voice"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What makes a Gamma or Canva AI presentation effective during a technical demo?",
                options: [
                  "One clear claim per slide, short scannable bullets, and real verified screenshots/charts",
                  "500 words of small text pasted onto Slide 2",
                  "Five fonts and zero structure",
                  "Fake revenue benchmarks generated by AI",
                ],
                answer: "One clear claim per slide, short scannable bullets, and real verified screenshots/charts",
                explain: "Slides support spoken demos visually; concise structure keeps audience focus high.",
              },
              {
                type: "matchpairs",
                prompt: "Match each workplace artifact to its AI quality rule:",
                pairs: [
                  ["Client/Faculty Email", "State request + deadline in 1st sentence"],
                  ["8-Slide Project Deck", "1 clear takeaway + <= 25 words per slide"],
                  ["ATS Resume", "Match JD keywords from REAL projects only"],
                  ["Executive Report", "Executive summary first + verified tables"],
                ],
                explain: "Every document format has one primary clarity bottleneck that prompting directly controls.",
              },
              {
                type: "truefalse",
                prompt: "Using AI to fabricate internship companies or fake metrics improves long-term career outcomes.",
                answer: false,
                explain: "Fabricated resume claims fail technical interviews and violate academic/hiring integrity.",
              },
            ],
          },
          {
            id: "ai_u3_l3",
            title: "AI-Assisted Python Coding, Tests & Refactoring",
            subtitle: "Generating clean Python functions, pytest suites & docs safely",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "anatomy",
            keyIdea: {
              summary: "AI shines as a pair programmer when you ask for modular Python functions, type hints, docstrings, and unit tests — then run pytest yourself to verify every branch.",
              invariant: "Never merge AI-written code you cannot read, trace, and run tests against.",
              time: "Fast test coverage",
              space: "Clean Python modules",
            },
            fromScratch: {
              title: "Code With AI Like a Senior Python Engineer",
              badge: "CO3 · AI + Python",
              cards: [
                mkStory(
                  "Test Before Trust",
                  "Code + Unit Tests Go Together",
                  "Asking AI for a solution WITHOUT tests hides sneaky bugs on empty lists or None values. Generate both function and tests in one loop.",
                  {
                    type: "arrows",
                    nodes: ["Specify Signature", "AI Writes Python", "AI Writes Pytest", "You Run & Debug"],
                    caption: "Running tests exposes subtle edge bugs in 1 second.",
                  },
                  "You stay the architect; AI handles boilerplate syntax and repetitive edge tests."
                ),
                mkSteps(
                  "Run the AI Python Refactor Loop",
                  [
                    "Share inputs, expected outputs, and error handling rules clearly.",
                    "Ask AI to include Python type hints and docstrings.",
                    "Run local tests and paste real stack traces back when debugging.",
                  ],
                  {
                    prompt: "You hit a Python KeyError bug in AI-generated code. What gives AI the fastest context to fix it?",
                    options: [
                      "Paste the function, minimal sample input, and full traceback line",
                      "Say only 'It is broken, fix now'",
                      "Delete the whole file and switch languages",
                    ],
                    answer: "Paste the function, minimal sample input, and full traceback line",
                  }
                ),
                mkCode(
                  "Reading AI-Generated Python + Guard Check",
                  "Read each line of a clean Python helper generated from prompt specs:",
                  [
                    ["def parse_scores(rows: list[str]) -> list[int]:", "Typed signature prevents silent type mismatch"],
                    ['    """Parse numeric scores, skipping blank rows."""', "Short docstring clarifies behavior"],
                    ["    return [int(r.strip()) for r in rows if r.strip().isdigit()]", "Guards against blank or non-digit lines"],
                    ["assert parse_scores([' 90 ', '', 'abc', '75']) == [90, 75]", "Edge-case assertion verifies skip logic"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What happens when `.strip().isdigit()` runs on `'  abc '` inside the Python helper above?",
                options: [
                  "It returns False and safely skips `'abc'` instead of crashing with ValueError",
                  "It converts `'abc'` into integer 123",
                  "It crashes Python immediately",
                  "It deletes the list",
                ],
                answer: "It returns False and safely skips `'abc'` instead of crashing with ValueError",
                explain: "Input validation guards against malformed lines cleanly before casting `int(...)`.",
              },
              {
                type: "fillblank",
                prompt: "Complete the Python pytest assertion checking the empty-list edge case:",
                codeBefore: "assert safe_mean([]) ",
                codeAfter: " 0.0",
                options: ["==", "!=", "->", "::"],
                answer: "==",
                explain: "Pytest unit assertions use Python's `assert expr == expected` syntax.",
              },
              {
                type: "codeblocks",
                prompt: "Order the 4 steps of safe AI-assisted Python development:",
                tokens: ["Define types & edge cases", "Generate clean Python + docstring", "Generate pytest edge tests", "Run tests locally & inspect diff"],
                answerTokens: ["Define types & edge cases", "Generate clean Python + docstring", "Generate pytest edge tests", "Run tests locally & inspect diff"],
                explain: "Spec -> Code -> Tests -> Local Execution forms a tight verification loop.",
              },
            ],
          },
          {
            id: "ai_u3_boss",
            title: "CO3 Boss · Applied Productivity & Code",
            subtitle: "Verify grounded research, slides, resumes & Python test discipline",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO3 proves you apply AI across research papers, workplace communication, presentations, and executable Python code responsibly.",
              invariant: "Ground sources, trim clutter, run tests.",
              time: "CO3 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which workflow guarantees every claim in a Sem 3 literature survey comes from real uploaded papers?",
                options: [
                  "Grounded notebook lookup (NotebookLM) + clicking original PDF citations",
                  "Pure creative brainstorming with web search off",
                  "Asking for 10 random citations from memory",
                  "Using an image generator",
                ],
                answer: "Grounded notebook lookup (NotebookLM) + clicking original PDF citations",
                explain: "Grounded retrieval + human click-verification closes the citation-hallucination gap.",
              },
              {
                type: "truefalse",
                prompt: "Pasting an unverified AI Python function into production without running unit tests is safe if syntax colors look clean.",
                answer: false,
                explain: "Syntax validity never proves logic correctness on edge inputs or security cases.",
              },
              {
                type: "predict",
                prompt: "Slide 4 currently has 115 words of prose. After applying CO3 8-slide Gamma prompt rules, what changes?",
                stateBox: "Constraint: 1 sharp takeaway + <= 3 short bullets (max 8 words each)",
                options: [
                  "Clutter collapses into 1 crisp headline and 3 scannable key metrics",
                  "Font shrinks to 6pt and word count hits 400",
                  "Slides merge into one giant spreadsheet",
                  "All bullets turn into JSON syntax",
                ],
                answer: "Clutter collapses into 1 crisp headline and 3 scannable key metrics",
                explain: "Strict per-slide word budgets turn dense notes into visual presentation slides.",
              },
              {
                type: "matchpairs",
                prompt: "Match each CO3 deliverable check to its fail-safe:",
                pairs: [
                  ["Research report", "Open DOI/PDF before quoting stats"],
                  ["Python helper", "Write & run pytest for empty/bad input"],
                  ["ATS resume", "Use real owned project numbers only"],
                  ["Executive email", "Put main request + date up front"],
                ],
                explain: "Each workflow pairs AI drafting speed with one crisp verification habit.",
              },
            ],
          },
        ],
      },
      {
        id: "ai_u4",
        unitNum: 4,
        co: "CO4",
        color: "amber",
        title: "Unit 4 · AI Workflows & Automation",
        subtitle: "Input -> AI Processing -> Validation -> Output (Zapier / Make)",
        quip: "Never wire AI without a Validation Gate!",
        guidebook: {
          overview:
            "Prompting helps one human at a time; AI workflows automate recurring tasks reliably. Learn the 4-stage automation architecture (Input -> AI Process -> Validation Gate -> Output), problem-to-workflow mapping, and no-code Trigger -> Action pipelines in Zapier, Make, or Power Automate.",
          keyPoints: [
            "4-Stage Pipeline: Trigger/Input -> Structured AI Prompt -> Deterministic Validation Check -> Final Output + Fallback.",
            "Validation Gate: Verify schema, length, allowed labels, or human approval BEFORE sending external emails or DB writes.",
            "Problem-to-Workflow Mapping: Automate high-frequency, low-risk, repetitive text/triage work first.",
            "Human Escalation Path: Low-confidence or malformed outputs route to a review queue, never silently break downstream apps.",
          ],
          blueprintLabel: "No-Code AI Automation Blueprint",
          blueprintCode: `1. TRIGGER   : New Google Form / Support Ticket arrives (JSON payload)
2. AI STEP   : Prompt extracts {"category","urgency","draft_reply"}
3. VALIDATE  : Check category in ["Bug","Billing","General"] & urgency in 1..5
4. ROUTE     : If valid -> Create Jira ticket + Slack summary
               If fail  -> Flag Human Review Queue (safe fallback)`,
          comparisonTable: {
            headers: ["Stage", "Example Node (Zapier/Make)", "Failure Guard"],
            rows: [
              ["Input / Trigger", "Gmail label / Webhook / Form row", "Sanitize PII, bound input size"],
              ["AI Processing", "OpenAI / Gemini JSON Prompt step", "Strict schema + low temperature"],
              ["Validation Gate", "Filter / Schema parser / Regex check", "Route malformed items to Review Queue"],
              ["Output Action", "Notion row / Slack post / Draft mail", "Human approval on customer emails"],
            ],
          },
          labProblems: [
            "Design a 4-stage Zapier/Make workflow sorting student club registrations into categories with an invalid-JSON fallback branch.",
            "Map a messy manual process (weekly feedback digest) into Trigger, AI Prompt, Validation rule, and Output table.",
          ],
          certificates: [
            { title: "Building Systems with the ChatGPT API", provider: "DeepLearning.AI", hours: "1.5h", note: "Chained Systems" },
            { title: "Build AI Agents & Automations", provider: "Make / Microsoft Learn", hours: "2h", note: "No-Code Flows" },
          ],
          references: [
            { label: "Zapier AI Workflow Patterns", url: "https://zapier.com/blog/ai-automation/" },
            { label: "Anthropic Building Effective Agents", url: "https://www.anthropic.com/research/building-effective-agents" },
          ],
        },
        lessons: [
          {
            id: "ai_u4_l1",
            title: "4-Stage AI Automation Architecture",
            subtitle: "Input -> AI Processing -> Validation Gate -> Safe Output",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "workflow",
            keyIdea: {
              summary: "Safe AI workflows never connect raw LLM output straight to customers. Every pipeline follows 4 stages: Input -> AI Processing -> Validation Gate -> Output.",
              invariant: "No Validation Gate = fragile automation waiting to send broken text.",
              time: "24/7 automation",
              space: "4 pipeline stages",
            },
            fromScratch: {
              title: "Why Every AI Workflow Needs a Gatekeeper",
              badge: "CO4 · Pipeline Design",
              cards: [
                mkStory(
                  "Water Filter Model",
                  "Never Pump Unfiltered Output Straight Out",
                  "Even a 98% accurate prompt fails 2 times out of 100. Stage 3 Validation checks schema and rules before any message goes live.",
                  {
                    type: "arrows",
                    nodes: ["1. Input", "2. AI Step", "3. Validation Gate", "4. Output Action"],
                    caption: "Stage 3 catches invalid categories, empty fields, or risky language early.",
                  },
                  "Automation is only trustworthy when failures fall safely into human review."
                ),
                mkSteps(
                  "Wire the 4 Pipeline Stages",
                  [
                    "Clean and normalize incoming form or webhook text first.",
                    "Run a strict JSON-format AI classification or extraction step.",
                    "Validate allowed keys before posting to Slack, Sheets, or email.",
                  ],
                  {
                    prompt: "In an automated email-triage pipeline, which stage sits between AI Processing and sending actions?",
                    options: [
                      "Validation Gate (checks schema, allowed labels, or human draft review)",
                      "Deleting the trigger database",
                      "Turning off error logs",
                    ],
                    answer: "Validation Gate (checks schema, allowed labels, or human draft review)",
                  }
                ),
                mkCode(
                  "Inspect a 4-Stage Support Router",
                  "Read each step of a real automated ticket triage pipeline:",
                  [
                    ["Stage 1 Input   : Form payload {user_email, issue_text}", "Structured arrival from webhook"],
                    ["Stage 2 AI Step : Output JSON {category, priority, summary}", "Structured prompt output"],
                    ["Stage 3 Validate: priority in ['P1','P2','P3'] and len(summary) > 10", "Deterministic rule check"],
                    ["Stage 4 Output  : Valid -> Slack #triage | Invalid -> #manual-check", "Zero silent crashes"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Why does Stage 3 (Validation) use deterministic checks like JSON parsing or label allowlists after an AI step?",
                options: [
                  "To guarantee only well-formed, safe data triggers downstream writes or customer messages",
                  "To slow down computers intentionally",
                  "To remove the Input stage",
                  "To bypass Trigger events",
                ],
                answer: "To guarantee only well-formed, safe data triggers downstream writes or customer messages",
                explain: "Pairing probabilistic AI with deterministic validation yields reliable production pipelines.",
              },
              {
                type: "codeblocks",
                prompt: "Assemble the 4 canonical stages of an AI automation workflow in order:",
                tokens: ["1. Trigger & Input Clean", "2. AI Structured Processing", "3. Schema Validation Gate", "4. Output Write or Fallback"],
                answerTokens: ["1. Trigger & Input Clean", "2. AI Structured Processing", "3. Schema Validation Gate", "4. Output Write or Fallback"],
                explain: "Input -> AI -> Validate -> Output keeps automations predictable and debuggable.",
              },
              {
                type: "truefalse",
                prompt: "Every AI workflow should auto-send external refund emails without any validation or human draft approval.",
                answer: false,
                explain: "High-stakes actions (money, legal, customer replies) require strict guardrails or human-in-the-loop approval.",
              },
            ],
          },
          {
            id: "ai_u4_l2",
            title: "Problem-to-Workflow Mapping & ROI",
            subtitle: "Choosing repetitive tasks worth automating first",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "compare",
            keyIdea: {
              summary: "Automate tasks that happen often, follow clear text-transformation rules, and tolerate minor draft checks — skip rare one-off decisions or pure math.",
              invariant: "Frequency × Clarity - Risk = Automation Priority.",
              time: "Hours saved weekly",
              space: "Decision rubric",
            },
            fromScratch: {
              title: "Which Processes Should You Automate First?",
              badge: "CO4 · Mapping",
              cards: [
                mkStory(
                  "Effort vs Payoff",
                  "Not Every Task Wants an AI Workflow",
                  "Automating a task you run once a year wastes setup time. Automating weekly ticket tagging or feedback clustering pays back every Friday.",
                  {
                    type: "compare",
                    left: { label: "Great Automation Fit", value: "High frequency + Clear input", sub: "Tag 200 form responses/wk + Slack digest" },
                    right: { label: "Poor AI Workflow Fit", value: "Rare + Exact arithmetic/legal", sub: "1x/year tax ledger -> use normal code" },
                    caption: "Always check if plain Python or spreadsheet rules already solve the problem simpler.",
                  },
                  "Pick simple, frequent workflows with measurable time savings and easy spot-checks."
                ),
                mkSteps(
                  "Map a Manual Problem to Workflow",
                  [
                    "Record the exact manual steps you repeat every week.",
                    "Mark which steps are exact rules vs text reasoning.",
                    "Insert an AI node only for the unstructured text step.",
                  ],
                  {
                    prompt: "You want to sum column B of 500 invoice rows accurately. Best approach?",
                    options: [
                      "Deterministic formula / Python sum() instead of guessing via LLM",
                      "Ask an LLM to guess total visually",
                      "Send 500 prompts one row at a time",
                    ],
                    answer: "Deterministic formula / Python sum() instead of guessing via LLM",
                  }
                ),
                mkCode(
                  "Problem Mapping Card: Student Feedback",
                  "Notice where deterministic rules and AI each work best:",
                  [
                    ["Goal     : Weekly 200 course survey responses -> 1 dean digest", "Repetitive high-frequency job"],
                    ["Rule Code: Count ratings 1..5 averages in Sheets/Python", "Exact math uses deterministic code"],
                    ["AI Step  : Cluster open-text comments into 4 actionable themes", "Language grouping suits LLM"],
                    ["Check    : Verify 5 random quotes match each assigned theme", "Human 2-min audit ensures truth"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which scenario is the BEST candidate for a no-code AI workflow?",
                options: [
                  "Daily categorizing of 80 incoming club inquiry forms and routing drafts to Slack",
                  "Calculating exact bank interest down to the paisa",
                  "Designing your apartment keys once every 5 years",
                  "Writing a completely unique farewell speech for one friend",
                ],
                answer: "Daily categorizing of 80 incoming club inquiry forms and routing drafts to Slack",
                explain: "High repetition + unstructured text triage + human-checkable draft output = highest automation ROI.",
              },
              {
                type: "matchpairs",
                prompt: "Match each subtask inside a feedback pipeline to Code/Rules vs AI LLM:",
                pairs: [
                  ["Calculate exact average rating", "Deterministic Math / Code"],
                  ["Group messy text comments by topic", "AI LLM Processing"],
                  ["Check email contains '@' symbol", "Regex Validation"],
                  ["Verify summary tone before sending", "Human Review Gate"],
                ],
                explain: "Hybrid pipelines let deterministic code handle math/regex while AI handles unstructured text.",
              },
              {
                type: "truefalse",
                prompt: "You should always use an LLM even when a 1-line spreadsheet SUM formula works faster and 100% accurately.",
                answer: false,
                explain: "Deterministic formulas beat LLMs on pure arithmetic in cost, speed, and 100% accuracy.",
              },
            ],
          },
          {
            id: "ai_u4_l3",
            title: "No-Code Triggers, Actions & Error Paths",
            subtitle: "Zapier, Make & Power Automate webhooks + rate/fail handling",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "workflow",
            keyIdea: {
              summary: "No-code platforms connect apps via Triggers (new form row, Slack message) -> Formatter/AI Action -> Router/Filter branch -> Target App update.",
              invariant: "Always build an Else/Fallback branch when API quotas hit or AI returns invalid fields.",
              time: "No boilerplate servers",
              space: "Trigger -> Router -> Action",
            },
            fromScratch: {
              title: "Triggers, Routers & Error Paths Explained",
              badge: "CO4 · Zapier / Make",
              cards: [
                mkStory(
                  "Domino Train",
                  "Trigger -> AI Node -> Router -> App Action",
                  "Think of Zapier or Make like smart dominoes. When an event occurs (Trigger), a Router checks rules before dropping the next domino.",
                  {
                    type: "boxes",
                    items: ["New Form Row", "LLM JSON Step", "Router Filter", "Notion / Review Queue"],
                    highlight: [2],
                    pointers: { 0: "Trigger", 2: "Pass vs Fail branch" },
                    caption: "A Router splits clean JSON into Notion and bad JSON into Alerts.",
                  },
                  "Good builders plan the error path first, not just the happy path."
                ),
                mkSteps(
                  "Configure Safe No-Code Automations",
                  [
                    "Use a small test payload first instead of running on 1,000 live rows.",
                    "Set max token limits and retries in the AI module settings.",
                    "Route failed parses to Slack or an error sheet automatically.",
                  ],
                  {
                    prompt: "Why do builders test Zapier/Make workflows on 2 sample rows before enabling live runs?",
                    options: [
                      "To catch field-mapping bugs before burning quota or spamming users",
                      "To permanently lock Google Sheets",
                      "Because Triggers only work on Tuesdays",
                    ],
                    answer: "To catch field-mapping bugs before burning quota or spamming users",
                  }
                ),
                mkCode(
                  "Router Rule Inside Make / Zapier",
                  "Check how a Filter / Router guards downstream apps:",
                  [
                    ["Trigger: Typeform submitted -> payload.answer", "Fires automatically on submit"],
                    ["Action1: Gemini/OpenAI Prompt -> output parsed_json", "Extracts intent + draft"],
                    ["BranchA (parsed_json.ok == true): Append Google Sheet row", "Happy path executes cleanly"],
                    ["BranchB (Fallback): Post error alert to #ops-alerts", "Zero silent lost submissions"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "In Zapier or Make, what starts a workflow run automatically when new data arrives?",
                options: ["Trigger", "JPEG", "CSS Box", "Footer"],
                answer: "Trigger",
                explain: "A Trigger listens for an event (new email, webhook, sheet row) and fires Actions downstream.",
              },
              {
                type: "fillblank",
                prompt: "Complete the safe fallback rule when AI output fails JSON parsing:",
                codeBefore: "IF parsed_json.valid == false THEN route item to ",
                codeAfter: " instead of emailing the customer.",
                options: ["Human Review Queue", "Auto-Send Blast", "Production Drop", "Skip Logs"],
                answer: "Human Review Queue",
                explain: "Graceful fallback queues prevent corrupt drafts from reaching external recipients.",
              },
              {
                type: "predict",
                prompt: "You wire a workflow without checking rate limits and import 5,000 historical rows at once. What risk occurs?",
                stateBox: "Batch: 5,000 rows triggered in 1 second · API Quota: 60 req/min",
                options: [
                  "HTTP 429 rate-limit failures or unexpected API billing spike",
                  "Free double speed forever",
                  "Zero network traffic used",
                  "Automatic C++ compilation",
                ],
                answer: "HTTP 429 rate-limit failures or unexpected API billing spike",
                explain: "Bulk triggers hit API rate limits quickly; always throttle batches and test small first.",
              },
            ],
          },
          {
            id: "ai_u4_boss",
            title: "CO4 Boss · Workflow Architect",
            subtitle: "Master 4-stage AI automation, ROI mapping & fallbacks",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO4 Mastery proves you design resilient AI workflows combining deterministic rules, validation gates, and safe fallback paths.",
              invariant: "Trigger -> AI -> Validate -> Output/Fallback.",
              time: "CO4 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which architectural flaw makes a no-code AI customer workflow unsafe?",
                options: [
                  "Skipping validation and auto-emailing unreviewed AI answers directly to customers",
                  "Checking allowed enum tags before creating tickets",
                  "Testing with 3 sample payloads first",
                  "Routing failed parses to a human alert channel",
                ],
                answer: "Skipping validation and auto-emailing unreviewed AI answers directly to customers",
                explain: "Direct unvalidated LLM-to-customer messaging risks hallucinations, wrong promises, and leaks.",
              },
              {
                type: "truefalse",
                prompt: "Combining deterministic Python/regex validation with an AI text classifier makes automation workflows much safer.",
                answer: true,
                explain: "Hybrid design restricts AI to ambiguity while deterministic code enforces invariants.",
              },
              {
                type: "matchpairs",
                prompt: "Match each no-code pipeline component to its job:",
                pairs: [
                  ["Trigger", "Detects new form/webhook arrival"],
                  ["AI Node", "Summarizes or tags messy text"],
                  ["Filter / Router", "Checks valid schema & branches errors"],
                  ["Fallback Queue", "Holds flagged items for human review"],
                ],
                explain: "All 4 nodes collaborate for resilient day-to-day automation.",
              },
              {
                type: "fillblank",
                prompt: "Complete the golden rule for repetitive math vs text in workflows:",
                codeBefore: "Use deterministic formulas for numbers, and use ",
                codeAfter: " for unstructured text synthesis.",
                options: ["AI prompts", "Random coins", "Blurred fonts", "Infinite loops"],
                answer: "AI prompts",
                explain: "Match tools to strengths: code/math for precision, LLMs for unstructured text.",
              },
            ],
          },
        ],
      },
      {
        id: "ai_u5",
        unitNum: 5,
        co: "CO5",
        color: "teal",
        title: "Unit 5 · Evaluation, Ethics & Responsible AI",
        subtitle: "Hallucinations, Bias, Privacy, Copyright & Human Oversight",
        quip: "Fast AI means nothing without Trust!",
        guidebook: {
          overview:
            "Unit 5 prepares you to ship trustworthy AI solutions. Evaluate model accuracy systematically, spot hallucinations, reduce demographic or selection bias, protect privacy and copyright boundaries, and keep clear human oversight.",
          keyPoints: [
            "Fact Checking & Calibration: Evaluate AI across edge inputs, golden test sets, and real source links before trusting a workflow.",
            "Bias & Fairness: Models inherit historical skew in training data; audit hiring, grading, or loan outputs across groups.",
            "Privacy, IP & Copyright: Respect copyrighted training/asset boundaries, enterprise NDAs, and user consent.",
            "Human Oversight & Accountability: AI tools cannot sign off on medical, legal, or grading decisions — humans remain accountable.",
          ],
          blueprintLabel: "Responsible AI Launch Gate",
          blueprintCode: `// Evaluate Before Solution Demo
[x] Fact-Check : All claims verified against primary docs
[x] Bias Audit : Outputs tested across varied names/groups
[x] Privacy    : Zero PII, student IDs, or API keys in prompts
[x] IP Ethics  : Disclosures added & licensed assets honored
[x] Oversight  : Clear human Escalation / Override button live`,
          comparisonTable: {
            headers: ["Risk Area", "How It Shows Up", "Mitigation Control"],
            rows: [
              ["Hallucination", "Confident fake API method / wrong stat", "Grounding (RAG/docs) + human spot check"],
              ["Algorithmic Bias", "Unfair tone/score shift by gender or region", "Balanced test prompts + blind human review"],
              ["Data Leakage", "Pasting confidential NDA code into public web chat", "Enterprise zero-retention tier or redaction"],
              ["Copyright / Academic", "Submitting unedited AI text as original work", "Transparent disclosure + genuine authorship"],
            ],
          },
          labProblems: [
            "Run a 5-case adversarial hallucination & bias audit on your Unit 4 workflow before presenting the final solution demo.",
            "Write a 1-page Responsible AI Risk Card covering Accuracy, Privacy, Bias, Copyright, and Human Override.",
          ],
          certificates: [
            { title: "Responsible AI: Principles from Google", provider: "Google Cloud Skills Boost", hours: "0.75h", note: "CO5 Ethics Core" },
            { title: "AI for Everyone", provider: "DeepLearning.AI", hours: "6h", note: "Strategy & Ethics" },
          ],
          references: [
            { label: "Google Responsible AI Practices", url: "https://ai.google/responsibility/responsible-ai-practices/" },
            { label: "Human Compatible — Stuart Russell", url: "https://people.eecs.berkeley.edu/~russell/" },
          ],
        },
        lessons: [
          {
            id: "ai_u5_l1",
            title: "Evaluating Accuracy & Catching Hallucinations",
            subtitle: "Test rubrics, adversarial checks & confident errors",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "workflow",
            keyIdea: {
              summary: "Evaluating AI requires repeatable test cases — not one lucky demo prompt. Measure accuracy against a golden answer set and specifically probe edge cases where models hallucinate.",
              invariant: "Never declare a prompt accurate after testing only one easy happy example.",
              time: "5–10 test inputs",
              space: "Golden eval set",
            },
            fromScratch: {
              title: "How to Audit AI Outputs Before Trusting Them",
              badge: "CO5 · Eval Rubric",
              cards: [
                mkStory(
                  "Exam Grading",
                  "One Lucky Prompt Is Not an Evaluation",
                  "Testing a chatbot on one clean input hides edge failures. Build a mini 5-to-10 case checklist with easy, tricky, and missing-data inputs.",
                  {
                    type: "boxes",
                    items: ["Easy Input", "Blank Input", "Conflicting Data", "Out-of-Scope Ask"],
                    highlight: [2, 3],
                    pointers: { 2: "Spot guesses", 3: "Should refuse safely" },
                    caption: "Real evaluation tests how AI behaves when facts are missing or contradictory.",
                  },
                  "A prompt that knows when to say 'Insufficient evidence' is safer than one that always guesses."
                ),
                mkSteps(
                  "Run a 3-Step Hallucination Check",
                  [
                    "Highlight every specific date, number, API flag, and URL.",
                    "Test the prompt with a nonsensical or missing-field input.",
                    "Score outputs strictly for Correctness, Grounding, and Format compliance.",
                  ],
                  {
                    prompt: "When evaluating a Q&A bot, which test input best catches hallucination risk?",
                    options: [
                      "Asking about a detail deliberately absent from the context document",
                      "Asking what color the UI theme is",
                      "Repeating an easy 2+2 input five times",
                    ],
                    answer: "Asking about a detail deliberately absent from the context document",
                  }
                ),
                mkCode(
                  "Golden Evaluation Case Table",
                  "Track systematic scores across multiple cases before shipping:",
                  [
                    ['Case 1 (Present fact) : Source says "50ms" -> Expect "50ms"        [PASS]', "Verify literal extraction"],
                    ['Case 2 (Missing fact) : Source omits cost  -> Expect "Not stated"   [PASS]', "Verify safe refusal"],
                    ['Case 3 (Bad JSON rule): Invalid label     -> Caught by validator   [PASS]', "Verify downstream safety"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Why do teams test AI prompts against a 10-case Evaluation Set instead of one ad-hoc sample?",
                options: [
                  "One lucky answer hides regressions and edge-case hallucinations on missing or noisy inputs",
                  "Ten prompts lower laptop Wi-Fi usage",
                  "Evaluation sets make outputs bypass syntax rules",
                  "AI tools require 10 prompts before opening",
                ],
                answer: "One lucky answer hides regressions and edge-case hallucinations on missing or noisy inputs",
                explain: "Systematic test sets measure true reliability across normal and adversarial cases.",
              },
              {
                type: "truefalse",
                prompt: "A high-quality grounded prompt should say 'Not found in provided data' when an answer is missing from context.",
                answer: true,
                explain: "Admitting gaps cleanly builds far higher real-world reliability than confident invention.",
              },
              {
                type: "fillblank",
                prompt: "Complete the evaluation rule for claims inside AI-drafted reports:",
                codeBefore: "Verify every number, statute, and URL against ",
                codeAfter: " before final publication.",
                options: ["primary sources", "creative guesses", "random tweets", "slide color"],
                answer: "primary sources",
                explain: "Numbers, legal quotes, and URLs are the most common targets for hallucination.",
              },
            ],
          },
          {
            id: "ai_u5_l2",
            title: "Bias, Fairness, Privacy & Copyright",
            subtitle: "Recognizing dataset skew, PII leaks & IP boundaries",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "compare",
            keyIdea: {
              summary: "Responsible AI proactively audits demographic bias, prevents PII/NDA leaks in cloud prompts, and respects copyright, licensing, and honest academic/work disclosure.",
              invariant: "Technical power without ethical guardrails multiplies harm at machine scale.",
              time: "Proactive risk check",
              space: "4 ethical pillars",
            },
            fromScratch: {
              title: "4 Ethical Red Flags Every Engineer Must Spot",
              badge: "CO5 · Responsible AI",
              cards: [
                mkStory(
                  "Mirror Effect",
                  "Bias Comes From Skewed Data, Not Magic",
                  "If historical training data contains biased stereotypes or gaps, an unmonitored model reproduces and scales those biases automatically.",
                  {
                    type: "compare",
                    left: { label: "Unchecked Screening AI", value: "Hidden Skew", sub: "Penalizes varied dialects, names, or non-traditional gaps" },
                    right: { label: "Audited Fair Process", value: "Rubric + Human Check", sub: "Anonymized review + group fairness audit" },
                    caption: "Always swap names/demographics in tests to check if AI scores shift unfairly.",
                  },
                  "Fairness requires testing — good intentions alone do not prevent skewed outputs."
                ),
                mkSteps(
                  "Apply the Privacy & Copyright Filter",
                  [
                    "Check licensing terms before using AI code or assets commercially.",
                    "Disable public model-training opt-in for sensitive company workflows.",
                    "Disclose AI assistance clearly when academic or client rules ask.",
                  ],
                  {
                    prompt: "You run two identical resumes with only the candidate's name changed, and the AI rates one lower. This exposes:",
                    options: [
                      "Demographic / stereotype bias requiring prompt/process intervention",
                      "Faster CPU clock boost",
                      "Valid software unit testing",
                    ],
                    answer: "Demographic / stereotype bias requiring prompt/process intervention",
                  }
                ),
                mkCode(
                  "Responsible AI Audit Checklist",
                  "Inspect these 4 checks before finalizing any Sem 3 project:",
                  [
                    ["1. Fairness : Counterfactual test across gender/region shows equal scores", "Detects hidden demographic bias"],
                    ["2. Privacy  : All customer IDs & secrets redacted prior to API call", "Zero regulatory/NDA leak"],
                    ["3. Copyright: Cite sources; do not clone proprietary logos/trademarks", "Respects creator IP rights"],
                    ["4. Honesty  : Note where AI assisted analysis vs human authorship", "Transparent academic/work trust"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What is counterfactual testing for AI fairness?",
                options: [
                  "Swapping sensitive attributes (e.g. names/pronouns) on identical inputs to verify scores stay fair",
                  "Deleting half the test set randomly",
                  "Increasing temperature to 2.0",
                  "Turning off HTTPS encryption",
                ],
                answer: "Swapping sensitive attributes (e.g. names/pronouns) on identical inputs to verify scores stay fair",
                explain: "If identical qualifications receive different scores solely due to demographic cues, bias is present.",
              },
              {
                type: "matchpairs",
                prompt: "Match each ethical risk to its concrete fix:",
                pairs: [
                  ["Privacy leak in chat", "Redact PII & disable public training history"],
                  ["Demographic bias", "Anonymize inputs & run counterfactual audits"],
                  ["Academic plagiarism", "Verify sources & write in authentic human voice"],
                  ["Commercial IP risk", "Avoid cloning copyrighted styles/logos"],
                ],
                explain: "Specific engineering habits neutralize each category of AI risk.",
              },
              {
                type: "truefalse",
                prompt: "Because an AI tool lives in the cloud, anything you paste into a free public chat window is automatically protected under strict medical NDA secrecy.",
                answer: false,
                explain: "Public consumer tiers may log/review prompts unless enterprise zero-data-retention agreements apply.",
              },
            ],
          },
          {
            id: "ai_u5_l3",
            title: "Human Oversight & Solution Demo Reflection",
            subtitle: "Shipping defensible AI solutions with override controls",
            kind: "lesson",
            xp: 25,
            vizId: "promptlab",
            vizPreset: "workflow",
            keyIdea: {
              summary: "Human-in-the-loop controls (confidence thresholds, manual overrides, audit logs) let teams capture AI speed while keeping humans firmly in charge of high-impact calls.",
              invariant: "Every trustworthy AI system shows what it relied on and how a human can override it.",
              time: "Safe solution demo",
              space: "Override + Audit Log",
            },
            fromScratch: {
              title: "How to Demo an AI Project With Credibility",
              badge: "CO5 · Capstone Demo",
              cards: [
                mkStory(
                  "Pilot Seat",
                  "Explain Limitations Openly — Judges Trust Honesty",
                  "Senior engineers do not pretend their AI has 100% accuracy. They show architecture, test metrics, known failure modes, and a clear human override button.",
                  {
                    type: "boxes",
                    items: ["Demo Live Flow", "Show Eval Score", "State 2 Limits", "Show Human Override"],
                    highlight: [1, 3],
                    caption: "A mature capstone shows where AI stops and human accountability takes over.",
                  },
                  "Transparency during solution demos turns skepticism into confidence."
                ),
                mkSteps(
                  "Prepare Your Responsible Solution Demo",
                  [
                    "Log AI inputs, outputs, and human edits for clear traceability.",
                    "Place a visible Approve / Edit gate before irreversible sends.",
                    "Present real failure cases caught during your evaluation run.",
                  ],
                  {
                    prompt: "Why do responsible AI tools add an 'Approve & Send' confirmation rather than silently altering grades or bank states?",
                    options: [
                      "To preserve Human Oversight and stop silent automation errors on irreversible actions",
                      "To increase server electricity cost",
                      "To hide logs from users",
                    ],
                    answer: "To preserve Human Oversight and stop silent automation errors on irreversible actions",
                  }
                ),
                mkCode(
                  "Capstone Reflection Template",
                  "Use these 4 transparent points in your final Sem 3 demo:",
                  [
                    ["Problem   : Automated triage of 120 weekly student lab requests", "Concrete real scope"],
                    ["Architecture: Form -> JSON Prompt -> Rule Check -> Draft Slack Card", "Clear 4-stage pipeline"],
                    ["Eval Metric: 92% accuracy on 25 test cases; 2 ambiguity escalations", "Honest quantitative score"],
                    ["Oversight : Mentor clicks [Approve] before any ticket closes", "Final human accountability"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which feature proves strong 'Human Oversight' inside an AI grading or HR assistant?",
                options: [
                  "Visible reasoning quotes + mandatory human Approve/Override control + audit trail",
                  "Hiding confidence scores and auto-rejecting applicants invisibly",
                  "Disabling the Undo button permanently",
                  "Removing all activity logs",
                ],
                answer: "Visible reasoning quotes + mandatory human Approve/Override control + audit trail",
                explain: "Transparency, traceability, and human veto power keep high-stakes decisions ethical and safe.",
              },
              {
                type: "truefalse",
                prompt: "Documenting known model limitations and fallback paths weakens your final project presentation.",
                answer: false,
                explain: "Acknowledging limits + safeguards proves engineering rigor and responsible AI maturity.",
              },
              {
                type: "codeblocks",
                prompt: "Order the 4 parts of an accountable AI Solution Demo:",
                tokens: ["State Problem & Privacy Scope", "Walk Through 4-Stage Pipeline", "Present Honest Eval & Failure Cases", "Demonstrate Human Override Control"],
                answerTokens: ["State Problem & Privacy Scope", "Walk Through 4-Stage Pipeline", "Present Honest Eval & Failure Cases", "Demonstrate Human Override Control"],
                explain: "Scope -> Architecture -> Evaluation -> Oversight forms the complete CO5 defense.",
              },
            ],
          },
          {
            id: "ai_u5_boss",
            title: "CO5 Boss · Responsible AI Lead",
            subtitle: "Synthesize accuracy evals, ethics, privacy & oversight",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO5 proves you can ship evaluated, ethical, privacy-respecting AI systems with human accountability.",
              invariant: "Test, audit fairness, guard privacy, preserve human override.",
              time: "Course Finale",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Your team builds an AI tool that summarizes patient hospital forms. What two controls are non-negotiable BEFORE launch?",
                options: [
                  "Zero-retention private deployment/PII redaction + mandatory clinician verification sign-off",
                  "Posting outputs publicly on social media + removing validation",
                  "Replacing doctors automatically + deleting logs",
                  "Testing with only 1 fake form",
                ],
                answer: "Zero-retention private deployment/PII redaction + mandatory clinician verification sign-off",
                explain: "Medical data demands strict privacy guarantees and qualified human clinical oversight.",
              },
              {
                type: "matchpairs",
                prompt: "Match each CO5 principle to its engineering evidence:",
                pairs: [
                  ["Hallucination Eval", "Golden test suite w/ missing-data traps"],
                  ["Fairness", "Counterfactual swap check across groups"],
                  ["Privacy", "PII scrubber + non-training API tier"],
                  ["Human Oversight", "Audit log + manual Approve/Override UI"],
                ],
                explain: "Every Responsible AI value maps to a testable system control.",
              },
              {
                type: "truefalse",
                prompt: "If an AI system makes a costly error in a live product, the developer/team remains accountable for the outcome.",
                answer: true,
                explain: "Software tools cannot hold legal or moral responsibility — people and teams do.",
              },
              {
                type: "fillblank",
                prompt: "Complete the Responsible AI deployment rule:",
                codeBefore: "High-impact AI outputs must keep a human ",
                codeAfter: " gate before irreversible actions trigger.",
                options: ["in-the-loop", "locked-out", "disconnected", "blind"],
                answer: "in-the-loop",
                explain: "Human-in-the-loop review ensures speed never overrides safety or fairness.",
              },
            ],
          },
        ],
      },
    ],
  },

  /* ═══════════════════════════════════════════════════════════════════════
     2. SOFTWARE ENGINEERING & PROJECT MANAGEMENT (Sem 3 · 2.0 Cr · Mod I–V)
     ═══════════════════════════════════════════════════════════════════════ */
  sepm: {
    id: "sepm",
    title: "Software Engineering & PM",
    subtitle: "Sem 3 · Modules I–V · SDLC, SRS, UML, Testing, CPM & Scrum",
    badge: "SEPM",
    credits: "2.0 Credits · Core",
    color: "sky",
    langTag: "SDLC · UML · CPM",
    units: [
      {
        id: "sepm_u1",
        unitNum: 1,
        co: "CO1",
        color: "emerald",
        title: "Module I · SE Foundations & SDLC Models",
        subtitle: "Software Crisis, Principles, Waterfall, Incremental, Spiral & Agile",
        quip: "Pick SDLC by requirement clarity & risk!",
        guidebook: {
          overview:
            "Module I introduces why ad-hoc hacking caused the 1960s Software Crisis (late, over-budget, buggy software) and how structured SDLC models — Waterfall, Incremental, Spiral, Prototyping, and Agile — manage change and risk across Swiggy, Amazon, WhatsApp, and ERP projects.",
          keyPoints: [
            "Software Crisis: Software grows in complexity faster than hardware, causing budget overruns and unmaintainable spaghetti code.",
            "Waterfall Model: Linear phases (Reqs -> Design -> Code -> Test -> Deploy). Best when requirements are 100% stable.",
            "Incremental & Prototype: Deliver core working slices early and gather UI feedback before heavy build.",
            "Spiral Model: Combines iterative builds with explicit Risk Analysis in every loop; Agile maximizes rapid adaptive response.",
          ],
          blueprintLabel: "SDLC Model Selector Cheat Sheet",
          blueprintCode: `// Choose SDLC Process by Clarity & Risk
if (requirements === "Frozen & Regulated") use("Waterfall / V-Model");
else if (risk === "High / Novel Tech")    use("Spiral Model (Boehm)");
else if (ui_uncertain === true)           use("Evolutionary Prototype");
else                                      use("Agile Scrum / Iterative");`,
          comparisonTable: {
            headers: ["SDLC Model", "Core Strength", "Biggest Weakness"],
            rows: [
              ["Waterfall", "Simple milestones & clear docs", "Painful late requirement changes"],
              ["Incremental", "Working value shipped slice by slice", "Needs clean modular architecture upfront"],
              ["Spiral", "Explicit risk review every cycle", "Heavy risk-analysis overhead for small apps"],
              ["Prototyping", "Visual mockups clarify vague UI fast", "Temptation to ship messy throwaway code"],
              ["Agile", "Rapid customer feedback & adaptability", "Requires engaged client & disciplined teams"],
            ],
          },
          labProblems: [
            "Case Study: Recommend and defend the best SDLC model for Swiggy/Zomato, Amazon, WhatsApp, or an Enterprise ERP.",
            "Map all 6 SDLC phases for a Hostel / College Event portal with deliverables at each gate.",
          ],
          certificates: [
            { title: "Project Management Basics", provider: "Great Learning Academy", hours: "2.25h", note: "Free Cert" },
            { title: "Project Management Fundamentals", provider: "IBM SkillsBuild", hours: "3.5h", note: "Digital Badge" },
          ],
          references: [
            { label: "Software Engineering — Ian Sommerville", url: "https://iansommerville.com/software-engineering-book/" },
            { label: "SEPM — Hughes & Cotterell", url: "https://www.mheducation.co.uk/" },
          ],
        },
        lessons: [
          {
            id: "sepm_u1_l1",
            title: "Software Crisis, SE Principles & SDLC Phases",
            subtitle: "Why engineering beats ad-hoc coding across software lifecycles",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "sdlc",
            keyIdea: {
              summary: "Software does not wear out like hardware, but degrades through poor design changes. SDLC provides disciplined phases from requirements to maintenance.",
              invariant: "Fixing a requirement bug in maintenance costs 10x–100x more than catching it during planning.",
              time: "Cheaper late changes",
              space: "6 core SDLC steps",
            },
            fromScratch: {
              title: "Why We Need Software Engineering Processes",
              badge: "Module I · CO1",
              cards: [
                mkStory(
                  "Hardware vs Software",
                  "Software Does Not Rust — Bad Changes Rot It",
                  "Without disciplined design and tests, every quick patch breaks three other screens. SDLC turns coding chaos into predictable engineering.",
                  {
                    type: "arrows",
                    nodes: ["Plan & Reqs", "Design", "Implement", "Test", "Deploy & Maintain"],
                    caption: "Following phases prevents building the wrong product on schedule.",
                  },
                  "You save far more time planning first than rewriting buggy code later."
                ),
                mkSteps(
                  "Apply Core SE Principles",
                  [
                    "Separate concerns so UI, business rules, and DB live cleanly apart.",
                    "Anticipate requirement changes instead of hardcoding magic numbers.",
                    "Maintain version history, tests, and readable docs from Day 1.",
                  ],
                  {
                    prompt: "Where is the cheapest phase to detect and fix a missing user login rule?",
                    options: [
                      "Requirements & Design phase before coding starts",
                      "Two years after public production launch",
                      "During emergency server downtime",
                    ],
                    answer: "Requirements & Design phase before coding starts",
                  }
                ),
                mkCode(
                  "Real Cost-of-Change Progression",
                  "Watch relative fix cost grow as a bug escapes downstream phases:",
                  [
                    ["Phase 1 Requirements : Fix unclear rule = 1x effort", "Edit one sentence in SRS"],
                    ["Phase 3 Coding       : Fix mismatch   = 5x effort", "Refactor models & controllers"],
                    ["Phase 5 Production   : Fix outage     = 50x effort", "Patch, migrate data, notify users"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What triggered the historical 'Software Crisis' in software projects?",
                options: [
                  "Projects ran over budget, missed deadlines, and shipped unreliable unmaintainable code",
                  "CPUs had too much RAM",
                  "Monitors displayed too many bright colors",
                  "GitHub was shut down in 1990",
                ],
                answer: "Projects ran over budget, missed deadlines, and shipped unreliable unmaintainable code",
                explain: "Rising software scale outpaced informal ad-hoc coding, motivating systematic SE processes.",
              },
              {
                type: "truefalse",
                prompt: "Software wears out physically due to friction over time just like mechanical car brakes.",
                answer: false,
                explain: "Software does not wear out physically; quality degrades due to rushed unarchitected modifications.",
              },
              {
                type: "codeblocks",
                prompt: "Order the core Software Development Life Cycle (SDLC) phases from start to end:",
                tokens: ["Requirements & Feasibility", "System Architecture & Design", "Coding & Unit Implementation", "Testing, Deployment & Maintenance"],
                answerTokens: ["Requirements & Feasibility", "System Architecture & Design", "Coding & Unit Implementation", "Testing, Deployment & Maintenance"],
                explain: "Understand problem -> Design structure -> Code -> Verify & Operate.",
              },
            ],
          },
          {
            id: "sepm_u1_l2",
            title: "Waterfall, Incremental & Spiral Models",
            subtitle: "Matching classic SDLC lifecycles to real risk & clarity",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "sdlc",
            keyIdea: {
              summary: "Waterfall cascades phase-by-phase for stable systems. Incremental builds working releases slice by slice. Spiral repeats 4 quadrants with explicit Risk Analysis.",
              invariant: "Never pick Waterfall when end-user requirements evolve monthly.",
              time: "Phase gate clarity",
              space: "3 classic models",
            },
            fromScratch: {
              title: "Waterfall vs Incremental vs Spiral",
              badge: "Module I · Lifecycles",
              cards: [
                mkStory(
                  "Building vs Sketching",
                  "Three Distinct Ways to Deliver Software",
                  "Waterfall builds the whole house once. Incremental builds room 1 usable today, room 2 next month. Spiral checks major dangers on every turn.",
                  {
                    type: "compare",
                    left: { label: "Waterfall Model", value: "Frozen Specs", sub: "No backwards step -> great for regulated compliance" },
                    right: { label: "Spiral (Boehm)", value: "Risk-Driven Loops", sub: "Plans, evaluates risks, builds prototype, reviews" },
                    caption: "Spiral's standout quadrant is explicit Risk Assessment before heavy spending.",
                  },
                  "Each process model exists because projects differ in certainty and risk."
                ),
                mkSteps(
                  "Trace the 4 Spiral Quadrants",
                  [
                    "Set clear objectives, constraints, and alternative options for the cycle.",
                    "Analyze technical and budget risks, often building a quick prototype.",
                    "Develop, test, and plan the next spiral iteration with client review.",
                  ],
                  {
                    prompt: "Which SDLC model explicitly dedicates a quadrant in every loop to Risk Analysis?",
                    options: [
                      "Spiral Model (Boehm)",
                      "Pure Classical Waterfall",
                      "Throwaway Ad-hoc Coding",
                    ],
                    answer: "Spiral Model (Boehm)",
                  }
                ),
                mkCode(
                  "Matching Sem 3 Practicals to Models",
                  "Compare which SDLC fits famous case studies:",
                  [
                    ["College / Payroll Legacy Rulebook -> Waterfall", "Requirements fixed by government statute"],
                    ["Amazon Storefront Catalog + Cart -> Incremental + Agile", "Ship Search first, Checkout second, Reviews third"],
                    ["New Medical Device Firmware     -> Spiral", "Must test safety hazards every cycle"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What is the hallmark strength of Boehm's Spiral Model?",
                options: [
                  "Dedicated risk analysis & prototyping in every iterative loop before full commitment",
                  "Skipping testing until Year 5",
                  "Zero customer documentation",
                  "Only allowing one waterfall pass",
                ],
                answer: "Dedicated risk analysis & prototyping in every iterative loop before full commitment",
                explain: "Spiral marries iterative construction with formal risk reduction at each revolution.",
              },
              {
                type: "fillblank",
                prompt: "Complete the best SDLC model for shipping usable slices early in an e-commerce app:",
                codeBefore: "To deliver working Catalog search in Month 1 and Payments in Month 2, use the ",
                codeAfter: " model.",
                options: ["Incremental", "Big-Bang", "Broken", "Zero-Test"],
                answer: "Incremental",
                explain: "Incremental delivery releases functional working software increments sequentially.",
              },
              {
                type: "truefalse",
                prompt: "Classical Waterfall works smoothly even when customers change 60% of UI features every two weeks.",
                answer: false,
                explain: "Waterfall assumes stable requirements early; frequent shifts trigger costly rework.",
              },
            ],
          },
          {
            id: "sepm_u1_l3",
            title: "Prototyping & Agile Iterative Delivery",
            subtitle: "Clarifying vague specs fast & responding to change",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "scrum",
            keyIdea: {
              summary: "Prototyping builds rapid interactive mockups to uncover hidden requirements early. Agile embraces changing requirements through short timeboxed increments and constant collaboration.",
              invariant: "Working software + customer feedback beats guessing huge spec binders upfront.",
              time: "1–4 wk sprints",
              space: "4 Agile values",
            },
            fromScratch: {
              title: "Prototyping & Agile Made Crystal Clear",
              badge: "Module I · Agile",
              cards: [
                mkStory(
                  "Clay Mockup",
                  "Show Users a Prototype Before Pouring Concrete",
                  "Users rarely know every button they need from text alone. A quick Prototype lets them click, react, and expose missing rules in one meeting.",
                  {
                    type: "boxes",
                    items: ["Vague Idea", "Quick Prototype", "User Feedback", "Clean Production Build"],
                    highlight: [1, 2],
                    caption: "Throwaway prototypes clarify requirements fast — never turn messy hacks directly into final backend.",
                  },
                  "Agile turns feedback loops from once per year into once every 2 weeks."
                ),
                mkSteps(
                  "Spot the 4 Agile Manifesto Values",
                  [
                    "Value people and team collaboration over rigid tool rituals.",
                    "Deliver working software frequently instead of endless unverified binders.",
                    "Welcome requirement changes that create real customer advantage.",
                  ],
                  {
                    prompt: "Does Agile mean zero planning and zero documentation?",
                    options: [
                      "No — Agile plans continuously in short horizons and documents what adds value",
                      "Yes — Agile forbids architecture diagrams or planning forever",
                      "Yes — Agile teams never talk to customers",
                    ],
                    answer: "No — Agile plans continuously in short horizons and documents what adds value",
                  }
                ),
                mkCode(
                  "Compare Agile Manifesto Tradeoffs",
                  "Agile does not hate plans/docs — it ranks what matters MORE:",
                  [
                    ["Individuals & interactions  >  Processes & tools", "Talk cleanly before fighting ticket tools"],
                    ["Working software            >  Comprehensive docs", "Running demo beats 300-page shelfware"],
                    ["Customer collaboration      >  Contract negotiation", "Adapt together instead of blaming specs"],
                    ["Responding to change        >  Following a stale plan", "Pivot when market reality changes"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Why should teams avoid deploying a quick UI 'Throwaway Prototype' straight into high-traffic production?",
                options: [
                  "Prototypes skip security, scalability, and clean error handling in order to test ideas fast",
                  "Prototypes run too quickly",
                  "HTML refuses to render prototypes",
                  "Agile requires rewriting code every hour",
                ],
                answer: "Prototypes skip security, scalability, and clean error handling in order to test ideas fast",
                explain: "Rapid prototypes trade structural quality for speed of discovery; production needs clean architecture.",
              },
              {
                type: "matchpairs",
                prompt: "Match each real Sem 3 case study to its fitting primary SDLC strategy:",
                pairs: [
                  ["Swiggy Live Rider Tracking App", "Agile Scrum (rapid feature shifts)"],
                  ["Government Tax Calculation Rules", "Waterfall / V-Model (fixed law specs)"],
                  ["Spacecraft Flight Control Software", "Spiral (rigorous hazard risk analysis)"],
                  ["Startup Concept Pitch App", "Prototyping (fast UI validation)"],
                ],
                explain: "Context drives model selection: stability, risk, and speed decide the process.",
              },
              {
                type: "truefalse",
                prompt: "In Agile, 'Working software over comprehensive documentation' means teams are forbidden from writing any API docs.",
                answer: false,
                explain: "Agile prioritizes live working software first while keeping documentation concise and useful.",
              },
            ],
          },
          {
            id: "sepm_u1_boss",
            title: "CO1 Boss · SDLC Strategist",
            subtitle: "Defend SDLC models, Agile tradeoffs & crisis fixes",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO1 Mastery proves you can match any software product to the optimal SDLC model and justify process tradeoffs.",
              invariant: "Clarity + Risk + Change Rate dictate the SDLC.",
              time: "CO1 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which SDLC fits a mission-critical Online Banking core security overhaul where requirements are uncertain and failure risks are huge?",
                options: ["Spiral Model", "Throwaway coding with zero review", "Zero-test Waterfall", "Random commits"],
                answer: "Spiral Model",
                explain: "High-risk novel/critical systems rely on Spiral's iterative risk analysis and prototyping.",
              },
              {
                type: "truefalse",
                prompt: "Discovering a misunderstood requirement during deployment costs much less than fixing it during requirements analysis.",
                answer: false,
                explain: "Cost of defect repair escalates exponentially across downstream SDLC phases.",
              },
              {
                type: "fillblank",
                prompt: "Complete the Swiggy / WhatsApp mobile app delivery cadence:",
                codeBefore: "Consumer mobile apps shipping new features bi-weekly adapt best using ",
                codeAfter: " sprints.",
                options: ["Agile", "Static-only", "5-year Waterfall", "Paper"],
                answer: "Agile",
                explain: "Consumer apps face fast market shifts requiring short Agile release loops.",
              },
              {
                type: "matchpairs",
                prompt: "Match each SDLC term to its plain definition:",
                pairs: [
                  ["Software Crisis", "Late, over-budget, brittle software chaos"],
                  ["Incremental", "Ship usable feature slices sequentially"],
                  ["Prototype", "Early clickable draft to clarify specs"],
                  ["Spiral Risk Loop", "Identify hazards before coding full scale"],
                ],
                explain: "Module I covers crisis motivation through all 5 foundational SDLC families.",
              },
            ],
          },
        ],
      },
      {
        id: "sepm_u2",
        unitNum: 2,
        co: "CO2",
        color: "sky",
        title: "Module II · Requirements Engineering & SRS",
        subtitle: "Functional vs Non-Functional, Elicitation, Feasibility & IEEE SRS",
        quip: "Every requirement needs an ID and a test!",
        guidebook: {
          overview:
            "Module II teaches how to discover what users actually need (Elicitation via Interviews, Surveys, JAD, Observation), check Feasibility (Technical, Economic, Operational), separate Functional from Non-Functional needs, and author an unambiguous IEEE 830 Software Requirements Specification (SRS) with a Traceability Matrix.",
          keyPoints: [
            "Functional Requirements (FR): Specific behaviors the system DOES (e.g. 'User resets password via OTP').",
            "Non-Functional Requirements (NFR): Quality constraints HOW WELL it performs (e.g. 'API latency < 300ms at 99.9% uptime').",
            "Feasibility Study (TELOS / TEO): Verify Technical, Economic (ROI), Legal, Operational, and Schedule viability early.",
            "IEEE 830 SRS Traits: Complete, Consistent, Unambiguous, Verifiable (measurable!), and Traceable via RTM.",
          ],
          blueprintLabel: "IEEE 830 SRS + Traceability Example",
          blueprintCode: `FR-01 : System shall process UPI & Card checkout in <= 3 retries.
NFR-01: Checkout API P95 response time MUST be <= 400ms under 5k users.
RTM   : [FR-01] -> Design [Seq_Pay] -> Code [pay.ts] -> Test [TC-01..03]`,
          comparisonTable: {
            headers: ["Trait / Term", "Meaning", "Good vs Bad Example"],
            rows: [
              ["Functional (FR)", "Action or feature behavior", "Export invoice PDF vs Make app nice"],
              ["Non-Functional (NFR)", "Speed, security, uptime, UX limits", "Load in <= 1.5s vs Run very fast"],
              ["Elicitation (JAD)", "Workshop aligning devs & clients", "Live prototyping session together"],
              ["RTM Matrix", "Links Requirement ID -> Test Case", "Zero forgotten requirements at launch"],
            ],
          },
          labProblems: [
            "Draft a structured IEEE 830 SRS (10 FRs + 6 NFRs + Feasibility section) for a Railway / Hostel / Swiggy system.",
            "Build a Requirements Traceability Matrix mapping 5 FR IDs to UML diagrams and QA test cases.",
          ],
          certificates: [
            { title: "Requirements & Planning Basics", provider: "IBM SkillsBuild", hours: "3.5h", note: "PM Module" },
          ],
          references: [
            { label: "IEEE 830 SRS Structure — Sommerville", url: "https://iansommerville.com/software-engineering-book/" },
          ],
        },
        lessons: [
          {
            id: "sepm_u2_l1",
            title: "Functional vs Non-Functional & Feasibility",
            subtitle: "Separating WHAT it does from HOW FAST/SAFE it must be",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "reqs",
            keyIdea: {
              summary: "Functional requirements specify features and inputs/outputs. Non-functional requirements specify speed, security, reliability, and usability constraints. Feasibility checks TEO (Tech, Economic, Operational) viability before building.",
              invariant: "An NFR without a measurable number ('fast', 'user-friendly') cannot be tested.",
              time: "Clear test criteria",
              space: "FR + NFR + TEO",
            },
            fromScratch: {
              title: "FR vs NFR & Why Numbers Matter",
              badge: "Module II · CO2",
              cards: [
                mkStory(
                  "Car Analogy",
                  "Features (Brakes) vs Qualities (0–60 km/h)",
                  "In software, 'User can pay via UPI' is Functional. 'Payment finishes under 2 seconds with AES-256 encryption' is Non-Functional.",
                  {
                    type: "compare",
                    left: { label: "Functional (FR)", value: "WHAT System Does", sub: "Book seat, refund order, send OTP email" },
                    right: { label: "Non-Functional (NFR)", value: "HOW WELL It Runs", sub: "Uptime >= 99.9%, P95 <= 300ms, WCAG AA" },
                    caption: "Make every NFR measurable with numbers so QA engineers can pass/fail it.",
                  },
                  "Never write 'System should be fast' — write 'Pages load under 1.2s on 4G'."
                ),
                mkSteps(
                  "Run a Feasibility Check Early",
                  [
                    "Check Technical feasibility: Do we have APIs, hardware, and skills?",
                    "Check Economic feasibility: Do long-term benefits outweigh dev/cloud costs?",
                    "Check Operational feasibility: Will staff and customers actually adopt it?",
                  ],
                  {
                    prompt: "Which requirement below is a well-written, TESTABLE Non-Functional Requirement?",
                    options: [
                      "Search results must render within 250ms at 95th percentile under 1,000 concurrent users",
                      "The app should feel kind of snappy and modern",
                      "Admin can delete a user account",
                    ],
                    answer: "Search results must render within 250ms at 95th percentile under 1,000 concurrent users",
                  }
                ),
                mkCode(
                  "FR vs NFR Tagging Inside an E-Commerce Spec",
                  "Verify how engineers classify real specification lines:",
                  [
                    ["FR-01 : Customer filters catalog by brand and price range", "Behavior -> Functional"],
                    ["FR-02 : System emails GST PDF receipt after order capture", "Behavior -> Functional"],
                    ["NFR-01: Checkout page scores >= 90 Lighthouse performance", "Measured speed -> Non-Functional"],
                    ["NFR-02: Passwords salted and hashed using Argon2id", "Security standard -> Non-Functional"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which sentence describes a Functional Requirement (FR)?",
                options: [
                  "Users can cancel an unpaid cab booking within 5 minutes",
                  "The backend API maintains 99.95% annual availability",
                  "Database backups encrypt at rest using AES-256",
                  "Web buttons satisfy 4.5:1 color contrast ratio",
                ],
                answer: "Users can cancel an unpaid cab booking within 5 minutes",
                explain: "Canceling a booking is a concrete system feature/behavior; uptime, encryption, and contrast are NFRs.",
              },
              {
                type: "fillblank",
                prompt: "Complete the Feasibility dimension testing whether staff/users will actually use the new system:",
                codeBefore: "Checking if clinic receptionists will adopt tablet check-in evaluates ",
                codeAfter: " feasibility.",
                options: ["Operational", "Graphical", "Decimal", "Recursive"],
                answer: "Operational",
                explain: "Operational feasibility tests human workflow fit, readiness, and adoption after deployment.",
              },
              {
                type: "truefalse",
                prompt: "'The website must be super user-friendly' is a high-quality verifiable Non-Functional Requirement.",
                answer: false,
                explain: "'Super user-friendly' is vague and untestable; specify concrete tasks, error rates, or completion times.",
              },
            ],
          },
          {
            id: "sepm_u2_l2",
            title: "Requirements Elicitation Techniques",
            subtitle: "Interviews, Questionnaires, Observation & JAD Workshops",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "reqs",
            keyIdea: {
              summary: "Customers rarely state hidden workflow rules on the first try. Combine Interviews (depth), Surveys (scale), Observation (real habits), and JAD workshops (rapid alignment) to uncover true needs.",
              invariant: "Watch what users DO (Observation), not just what they remember in meetings.",
              time: "High spec clarity",
              space: "4 elicitation tools",
            },
            fromScratch: {
              title: "How Analysts Uncover Hidden Needs",
              badge: "Module II · Elicitation",
              cards: [
                mkStory(
                  "Detective Work",
                  "People Forget Shortcuts They Do Automatically",
                  "Ask a librarian how books work and they give ideal steps. Sit next to them for 30 minutes (Observation) and you spot 5 unwritten exceptions immediately.",
                  {
                    type: "boxes",
                    items: ["Interviews (Depth)", "Surveys (Scale)", "JAD (Joint Align)", "Observation (Reality)"],
                    highlight: [2, 3],
                    caption: "Combining two techniques catches blind spots that one method misses.",
                  },
                  "Never rely solely on assumptions; co-design directly with real users."
                ),
                mkSteps(
                  "Lead a Clean Elicitation Session",
                  [
                    "Prepare open-ended questions focused on user goals, not UI buttons.",
                    "Run Joint Application Development (JAD) to resolve stakeholder conflicts fast.",
                    "Record edge exceptions right away into a shared glossary.",
                  ],
                  {
                    prompt: "Why does Ethnography / Shadowing (Observation) uncover requirements missed in boardroom interviews?",
                    options: [
                      "Workers perform subtle informal workarounds they forget to mention verbally",
                      "It replaces the database automatically",
                      "Surveys are illegal in software engineering",
                    ],
                    answer: "Workers perform subtle informal workarounds they forget to mention verbally",
                  }
                ),
                mkCode(
                  "Pick the Best Elicitation Technique",
                  "Match scenario size & problem type to the right method:",
                  [
                    ["Need votes from 2,000 campus students -> Questionnaire Survey", "Scales across large crowd fast"],
                    ["Align conflicting Sales & Finance heads -> JAD Workshop", "Facilitated group sign-off"],
                    ["Learn messy ICU nurse alert workflow   -> Observation", "See real clicks & interruptions"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which elicitation technique brings developers and key stakeholders into one structured workshop to agree on specs quickly?",
                options: [
                  "JAD (Joint Application Development)",
                  "Blind coding",
                  "Post-launch crash logs",
                  "Linear Probing",
                ],
                answer: "JAD (Joint Application Development)",
                explain: "JAD accelerates consensus among conflicting departments and architects via facilitated sessions.",
              },
              {
                type: "matchpairs",
                prompt: "Match each elicitation method to its strongest use case:",
                pairs: [
                  ["Structured Interview", "Deep dive with 1 domain expert"],
                  ["Questionnaires", "Quantify preferences across 1,000+ users"],
                  ["Observation / Shadowing", "Spot unstated daily manual shortcuts"],
                  ["JAD Session", "Resolve competing department priorities"],
                ],
                explain: "Analysts pick methods based on stakeholder count, depth needed, and alignment risk.",
              },
              {
                type: "truefalse",
                prompt: "Good analysts start elicitation by immediately writing database schemas before asking users what problem they need solved.",
                answer: false,
                explain: "Understanding user goals and domain constraints precedes technical table design.",
              },
            ],
          },
          {
            id: "sepm_u2_l3",
            title: "IEEE 830 SRS & Requirements Traceability",
            subtitle: "Qualities of an SRS + Traceability Matrix (RTM)",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "reqs",
            keyIdea: {
              summary: "An IEEE 830 SRS acts as the contract between client and engineering: Unambiguous, Complete, Consistent, Verifiable, and Modifiable. An RTM maps every Requirement ID forward to Design, Code, and Test Cases.",
              invariant: "Every SRS item MUST have a unique ID so zero requirements vanish before release.",
              time: "Zero lost specs",
              space: "IEEE 830 + RTM",
            },
            fromScratch: {
              title: "IEEE 830 SRS & The Traceability Matrix",
              badge: "Module II · SRS Contract",
              cards: [
                mkStory(
                  "Contract Map",
                  "Ambiguous Words Cause Lawsuits & Bugs",
                  "Two devs reading 'System handles errors gracefully' build two incompatible behaviors. IEEE SRS demands numbered, unambiguous, testable rules.",
                  {
                    type: "arrows",
                    nodes: ["SRS [FR-04]", "Design [Seq-4]", "Code [auth.js]", "QA [Test-04]"],
                    caption: "A Requirements Traceability Matrix links every ID end-to-end.",
                  },
                  "If you change FR-04 later, the RTM tells you instantly which code and tests need updates."
                ),
                mkSteps(
                  "Verify SRS Quality Before Sign-off",
                  [
                    "Give each requirement a unique ID such as FR-01 or NFR-02.",
                    "Remove vague adjectives and verify every rule has a measurable test.",
                    "Cross-check the SRS for contradictions between modules.",
                  ],
                  {
                    prompt: "Why do teams maintain a Requirements Traceability Matrix (RTM)?",
                    options: [
                      "To prove every approved requirement was built, tested, and traced for impact if specs change",
                      "To encrypt user passwords in local storage",
                      "To speed up CSS gradient rendering",
                    ],
                    answer: "To prove every approved requirement was built, tested, and traced for impact if specs change",
                  }
                ),
                mkCode(
                  "IEEE 830 SRS Outline + RTM Row",
                  "Read the standard sections of an IEEE 830 SRS document:",
                  [
                    ["Sec 1 Introduction  : Purpose, Scope, Definitions, Overview", "Sets boundaries cleanly"],
                    ["Sec 2 Overall Desc  : Users, Constraints, Assumptions", "Environment & assumptions"],
                    ["Sec 3 Specific Reqs : Functional, Interfaces, NFRs", "Exact numbered behavior"],
                    ["RTM Row: [FR-12 Reset OTP] -> UML_Auth -> otp.py -> QA_Test_12", "100% forward & backward trace"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Requirement A says 'Delete logs after 30 days' and Requirement B says 'Keep all logs forever'. Which IEEE SRS quality is violated?",
                options: ["Consistency", "Memory speed", "Typography", "Syntax color"],
                answer: "Consistency",
                explain: "Two requirements that contradict each other make an SRS inconsistent and impossible to implement both.",
              },
              {
                type: "fillblank",
                prompt: "Complete the IEEE SRS property requiring each rule to have ONE exact meaning:",
                codeBefore: "Writing 'shall lock out after 3 failed PIN attempts' instead of 'soon' keeps the SRS ",
                codeAfter: ".",
                options: ["Unambiguous", "Invisible", "Circular", "Poetic"],
                answer: "Unambiguous",
                explain: "Every reader (client, developer, QA) must extract the identical single meaning.",
              },
              {
                type: "truefalse",
                prompt: "A Requirements Traceability Matrix links Requirement IDs to both Design components and Verification Test Cases.",
                answer: true,
                explain: "RTM guarantees bidirectional coverage between customer needs and executed tests.",
              },
            ],
          },
          {
            id: "sepm_u2_boss",
            title: "CO2 Boss · SRS Architect",
            subtitle: "Audit FR vs NFR, Feasibility, Elicitation & RTM coverage",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO2 Mastery proves you can elicit user truth, validate feasibility, and lock unambiguous requirements into an IEEE SRS + RTM.",
              invariant: "No vague NFRs; 100% RTM traceability.",
              time: "CO2 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "matchpairs",
                prompt: "Match each requirement statement to FR vs NFR:",
                pairs: [
                  ["Student downloads hall ticket PDF", "Functional Requirement (FR)"],
                  ["Page renders under 800ms for 5k concurrent logins", "Non-Functional (Performance)"],
                  ["Admin suspends overdue account", "Functional Requirement (FR)"],
                  ["All API calls enforce TLS 1.3 + JWT auth", "Non-Functional (Security)"],
                ],
                explain: "Features/behaviors are FR; measurable quality attributes (speed, security, uptime) are NFR.",
              },
              {
                type: "mcq",
                prompt: "Which IEEE 830 SRS section holds detailed Functional Requirements, External Interfaces, and Performance rules?",
                options: [
                  "Section 3: Specific Requirements",
                  "Cover Page Copyright",
                  "Printer Setup Footer",
                  "Variable Font Index",
                ],
                answer: "Section 3: Specific Requirements",
                explain: "IEEE 830 organizes specs into 1. Intro, 2. Overall Description, and 3. Specific Requirements.",
              },
              {
                type: "truefalse",
                prompt: "Economic Feasibility examines whether a project's projected benefits justify development and operating costs.",
                answer: true,
                explain: "Cost-benefit / ROI analysis anchors Economic Feasibility prior to building.",
              },
              {
                type: "predict",
                prompt: "QA discovers FR-09 in the RTM has ZERO linked test cases 2 days before release. What did the RTM catch?",
                stateBox: "RTM Audit: [FR-09] -> Design OK -> Code OK -> Tests: NONE",
                options: [
                  "An untested feature gap before production release",
                  "A CPU cooling fan fault",
                  "Valid 100% code coverage",
                  "Automatic deployment trigger",
                ],
                answer: "An untested feature gap before production release",
                explain: "Empty cells in an RTM spotlight missing design, implementation, or QA verification immediately.",
              },
            ],
          },
        ],
      },
      {
        id: "sepm_u3",
        unitNum: 3,
        co: "CO3",
        color: "purple",
        title: "Module III · Software Design & UML Diagrams",
        subtitle: "Cohesion/Coupling, Use Case, Class, Sequence, Activity, State & Deployment",
        quip: "High Cohesion inside, Low Coupling between!",
        guidebook: {
          overview:
            "Module III covers architectural & object-oriented design principles (High Cohesion, Low Coupling, Modularity) and all core UML diagrams used to model systems before writing thousands of lines of code.",
          keyPoints: [
            "High Cohesion (GOOD): Everything inside one module belongs together doing one focused job cleanly.",
            "Low Coupling (GOOD): Modules depend minimally on each other via narrow public interfaces, so changing one rarely breaks others.",
            "Structural UML (Static): Use Case (Actors + Goals), Class (Attributes/Methods/Relationships), Component (Software modules), Deployment (Physical nodes/servers).",
            "Behavioral UML (Dynamic): Sequence (Time-ordered messages), Activity (Flowcharts/swimlanes), State Machine (Object lifecycle transitions).",
          ],
          blueprintLabel: "Coupling & Cohesion Engineering Rule",
          blueprintCode: `// High Cohesion + Low Coupling Pattern
class AuthService   { login(); logout(); }      // 1 cohesive responsibility
class OrderService  {
  constructor(private notifier: Notifier) {}   // Depend on interface, not Gmail internals!
}`,
          comparisonTable: {
            headers: ["UML Diagram", "Category", "What It Models Best"],
            rows: [
              ["Use Case", "Behavioral / Scope", "Actors interacting with top-level system goals"],
              ["Class Diagram", "Structural (Static)", "Classes, fields, methods, inheritance & associations"],
              ["Sequence Diagram", "Behavioral (Time)", "Step-by-step message order across lifelines"],
              ["Activity Diagram", "Behavioral (Flow)", "Branching steps, loops & parallel forks (swimlanes)"],
              ["State Diagram", "Behavioral (State)", "Order lifecycle: Created -> Paid -> Shipped -> Delivered"],
              ["Deployment", "Structural (Hardware)", "Containers, mobile clients, cloud servers & DB nodes"],
            ],
          },
          labProblems: [
            "Model an Online E-Commerce App in Draw.io / StarUML: Use Case, Class (Product/Cart/Order/Payment), Sequence (Checkout), and State (Order) diagrams.",
          ],
          certificates: [
            { title: "System Design & UML Architecture Track", provider: "IBM SkillsBuild / Guided", hours: "2h", note: "CO3 Modeling" },
          ],
          references: [
            { label: "OMG UML Specification Overview", url: "https://www.uml.org/" },
          ],
        },
        lessons: [
          {
            id: "sepm_u3_l1",
            title: "High Cohesion, Low Coupling & Modularity",
            subtitle: "The two golden laws of clean maintainable architecture",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "uml",
            keyIdea: {
              summary: "Great software architecture aims for High Cohesion (focused modules) and Low Coupling (minimal tangled dependencies between modules).",
              invariant: "Maximize Cohesion inside modules; Minimize Coupling across modules.",
              time: "Fast safe edits",
              space: "Clean boundaries",
            },
            fromScratch: {
              title: "Cohesion vs Coupling in Everyday Terms",
              badge: "Module III · CO3",
              cards: [
                mkStory(
                  "Kitchen Drawers",
                  "High Cohesion = Utensils Together · Low Coupling = Swap Toaster Easily",
                  "One drawer with forks, spoons, and knives has High Cohesion. Plugging any toaster into a standard wall socket shows Low Coupling.",
                  {
                    type: "compare",
                    left: { label: "Target Design (GOOD)", value: "High Cohesion + Low Coupling", sub: "Focused modules talking via clean interfaces" },
                    right: { label: "Spaghetti Design (BAD)", value: "Low Cohesion + Tight Coupling", sub: "One mega file touching global vars everywhere" },
                    caption: "When coupling is low, upgrading Payments never forces you to rewrite Login.",
                  },
                  "Split God-classes (>500 lines doing 7 jobs) into focused cohesive helpers."
                ),
                mkSteps(
                  "Improve Module Quality Fast",
                  [
                    "Ensure every class or file performs one clear domain job.",
                    "Pass explicit parameters or interfaces instead of mutating shared globals.",
                    "Hide internal database SQL inside a clean repository boundary.",
                  ],
                  {
                    prompt: "What happens when Module A reaches directly into Module B's private global arrays?",
                    options: [
                      "Tight (Content) Coupling -> tiny changes in B break A unexpectedly",
                      "Ideal Low Coupling",
                      "Improved security",
                    ],
                    answer: "Tight (Content) Coupling -> tiny changes in B break A unexpectedly",
                  }
                ),
                mkCode(
                  "Low Coupling via Narrow Interface",
                  "Notice why swapping Email -> SMS becomes a 1-line config change:",
                  [
                    ["interface AlertSender { send(to, msg); }", "Narrow clean contract"],
                    ["class OrderMgr { AlertSender alerts; }", "OrderMgr has ZERO idea if SMS or Email runs"],
                    ["// High Cohesion: OrderMgr handles orders ONLY, never SMTP sockets!", "Clean single responsibility"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What combination defines the healthiest modular software architecture?",
                options: [
                  "High Cohesion + Low Coupling",
                  "Low Cohesion + High Coupling",
                  "Zero Cohesion + Global Variables Everywhere",
                  "Single 10,000-line function",
                ],
                answer: "High Cohesion + Low Coupling",
                explain: "Focused internal elements (high cohesion) + minimal external dependencies (low coupling) minimize ripple bugs.",
              },
              {
                type: "truefalse",
                prompt: "A single `GodUtils.java` file mixing password hashing, PDF export, tax calculation, and UI popups exhibits High Cohesion.",
                answer: false,
                explain: "Mixing unrelated tasks in one dumping file is Low (Coincidental) Cohesion.",
              },
              {
                type: "matchpairs",
                prompt: "Match each coupling/cohesion property to its effect:",
                pairs: [
                  ["Functional Cohesion (Best)", "All code in module solves 1 single clear task"],
                  ["Data Coupling (Low/Good)", "Modules exchange only needed primitive/DTO args"],
                  ["Content Coupling (High/Bad)", "One module alters private guts of another"],
                  ["Modularity", "Splits large apps into independently testable units"],
                ],
                explain: "Strong cohesion + weak coupling keep systems easy to test and refactor.",
              },
            ],
          },
          {
            id: "sepm_u3_l2",
            title: "Structural UML (Use Case, Class, Component, Deploy)",
            subtitle: "Drawing system actors, objects, packages & servers",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "uml",
            keyIdea: {
              summary: "Structural diagrams capture what exists: Use Case maps Actors & Goals (`<<include>>` vs `<<extend>>`); Class shows Attributes/Methods & relationships; Component & Deployment map modules onto physical hardware.",
              invariant: "Use Case describes WHAT users accomplish with the system, never internal DB tables.",
              time: "Clear blueprint",
              space: "4 core diagrams",
            },
            fromScratch: {
              title: "Reading Class & Use Case Diagrams Fast",
              badge: "Module III · Structural UML",
              cards: [
                mkStory(
                  "Blueprint Stack",
                  "From User Stick-Figures to Cloud Servers",
                  "Use Case draws who clicks what. Class diagrams draw the code blueprint. Component & Deployment diagrams draw which servers host each piece.",
                  {
                    type: "boxes",
                    items: ["Use Case (Actors)", "Class (Code Types)", "Component (Modules)", "Deployment (Servers)"],
                    highlight: [0, 1],
                    caption: "In Class boxes: Top = Name, Middle = Fields/Attributes, Bottom = Methods().",
                  },
                  "Visibility symbols: `+` means public, `-` means private, `#` means protected."
                ),
                mkSteps(
                  "Distinguish Class Arrows at a Glance",
                  [
                    "Use hollow triangle (`---|>`) for Inheritance ('Dog IS-A Animal').",
                    "Use filled diamond (`*---`) for Composition ('House owns Rooms lifecycle').",
                    "Use hollow diamond (`o---`) for Aggregation ('Team has Players who survive alone').",
                  ],
                  {
                    prompt: "If deleting an `Order` must automatically destroy all its `OrderItems`, which UML relation applies?",
                    options: [
                      "Composition (filled diamond — strong lifetime ownership)",
                      "Inheritance (IS-A)",
                      "Deployment node",
                    ],
                    answer: "Composition (filled diamond — strong lifetime ownership)",
                  }
                ),
                mkCode(
                  "Use Case Relationship Check",
                  "Read the critical difference between <<include>> and <<extend>>:",
                  [
                    ["[Checkout] ..<<include>>..> [Verify Payment]  // MANDATORY every time", "Always runs inside base use case"],
                    ["[Checkout] <..<<extend>>.. [Apply Coupon]     // OPTIONAL conditional path", "Runs only if user enters code"],
                    ["Visibility in Class BankAccount: -balance : double | +deposit(amt)", "- private, + public"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "In an E-Commerce Use Case diagram, logging in MUST always happen when checking out, while applying a gift card is optional. Which stereotypes match?",
                options: [
                  "<<include>> for Login/Verify, <<extend>> for Optional Gift Card",
                  "<<extend>> for Login, <<include>> for Optional Gift Card",
                  "Deployment for both",
                  "Inheritance for both",
                ],
                answer: "<<include>> for Login/Verify, <<extend>> for Optional Gift Card",
                explain: "`<<include>>` marks mandatory reusable steps; `<<extend>>` marks optional conditional behavior.",
              },
              {
                type: "matchpairs",
                prompt: "Match each Structural UML diagram to what it shows:",
                pairs: [
                  ["Use Case Diagram", "External Actors + functional system goals"],
                  ["Class Diagram", "Attributes, methods, inheritance & multiplicities (1..*)"],
                  ["Component Diagram", "High-level code modules & provided interfaces"],
                  ["Deployment Diagram", "Physical servers, containers, mobile devices & DBs"],
                ],
                explain: "Static diagrams answer who interacts and how code & servers are organized.",
              },
              {
                type: "truefalse",
                prompt: "In UML Class notation, a minus sign (`-password`) means the field is private.",
                answer: true,
                explain: "UML visibility syntax uses `+` public, `-` private, `#` protected.",
              },
            ],
          },
          {
            id: "sepm_u3_l3",
            title: "Behavioral UML (Sequence, Activity, State)",
            subtitle: "Modeling time-ordered calls, parallel flows & object states",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "uml",
            keyIdea: {
              summary: "Behavioral UML animates systems over time: Sequence shows vertical lifelines & top-to-bottom messages; Activity models workflow decisions/parallel forks; State Machine models object states and event transitions.",
              invariant: "Sequence reads time TOP -> BOTTOM; State tracks ONE object across its lifecycle.",
              time: "Catch race/flow bugs",
              space: "3 dynamic views",
            },
            fromScratch: {
              title: "Sequence, Activity & State Diagrams",
              badge: "Module III · Behavioral UML",
              cards: [
                mkStory(
                  "Movie Script vs Status Badge",
                  "Time Messages vs Object States",
                  "A Sequence diagram reads like a movie script showing who calls whom line by line. A State diagram follows ONE Order badge from Created -> Paid -> Delivered.",
                  {
                    type: "arrows",
                    nodes: ["Order: Created", "[pay_ok] Paid", "[dispatch] Shipped", "Delivered"],
                    caption: "State transitions fire only when a valid Event + [Guard] arrives!",
                  },
                  "Sequence catches missing API calls; State catches invalid transitions (like shipping before payment!)."
                ),
                mkSteps(
                  "Choose the Right Dynamic Diagram",
                  [
                    "Pick Sequence when tracing step-by-step API calls across services.",
                    "Pick Activity when mapping business decisions, loops, and parallel swimlanes.",
                    "Pick State when one critical entity (Order, Ticket, ATM) shifts modes.",
                  ],
                  {
                    prompt: "Which UML diagram shows vertical dashed lifelines and horizontal arrows ordered from top to bottom in time?",
                    options: ["Sequence Diagram", "Deployment Diagram", "Class Box"],
                    answer: "Sequence Diagram",
                  }
                ),
                mkCode(
                  "Sequence vs Activity Quick Notation",
                  "Recognize key symbols across both dynamic diagrams:",
                  [
                    ["Sequence : Client -> AuthAPI : login(user, pw) ---> HTTP 200 JWT", "Solid call down, dashed return reply"],
                    ["Activity : [Fork Bar ===] splits Email + Inventory in parallel", "Join bar waits until both finish"],
                    ["State    : [Locked] --(admin_unlock)--> [Active]", "Event triggers transition cleanly"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which UML diagram best models a Swiggy checkout flowchart with parallel 'Notify Restaurant' and 'Find Rider' branches using swimlanes?",
                options: ["Activity Diagram", "Deployment Diagram", "Use Case Diagram", "Class Diagram"],
                answer: "Activity Diagram",
                explain: "Activity diagrams model workflow control flow, decisions, swimlanes, and parallel fork/join bars.",
              },
              {
                type: "predict",
                prompt: "In an Online Payment State Machine, state is `[Pending]`. Event `payment_failed` fires with `[retries == 3]`. What should happen?",
                stateBox: "[Pending] --(payment_failed [retries < 3])--> [Retry]\n[Pending] --(payment_failed [retries == 3])--> [???]",
                options: [
                  "Transition to [Failed / Cancelled]",
                  "Jump back to Deployed server node",
                  "Ignore retries and ship free goods",
                  "Turn into a Class diagram",
                ],
                answer: "Transition to [Failed / Cancelled]",
                explain: "Exhausting the guard condition transitions cleanly into a terminal failure state.",
              },
              {
                type: "truefalse",
                prompt: "In a UML Sequence diagram, time flows downwards from the top of the lifelines toward the bottom.",
                answer: true,
                explain: "Messages drawn lower down on vertical lifelines occur later in execution time.",
              },
            ],
          },
          {
            id: "sepm_u3_boss",
            title: "CO3 Boss · UML Modeler",
            subtitle: "Audit Cohesion/Coupling & all 7 core UML diagrams",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO3 Mastery proves you design loosely coupled modules and choose the right Structural or Behavioral UML diagram for any system.",
              invariant: "Structure = What exists; Behavior = How it flows.",
              time: "CO3 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "matchpairs",
                prompt: "Match each real problem to the ideal UML diagram:",
                pairs: [
                  ["Client -> API -> BankGateway timing order", "Sequence Diagram"],
                  ["AWS EC2 Server + Docker + RDS Node", "Deployment Diagram"],
                  ["Order: Created -> Paid -> Shipped", "State Machine Diagram"],
                  ["Tables/Classes for Product, Cart, User", "Class Diagram"],
                ],
                explain: "Knowing which UML lens reveals each class of design bug is core CO3 skill.",
              },
              {
                type: "mcq",
                prompt: "Refactoring one 900-line helper class into `TaxCalculator`, `InvoicePrinter`, and `EmailClient` directly improves:",
                options: ["Cohesion", "Data corruption", "Tight coupling", "Deadlock risk"],
                answer: "Cohesion",
                explain: "Giving each class a focused single responsibility raises Cohesion.",
              },
              {
                type: "truefalse",
                prompt: "An `<<extend>>` arrow in a Use Case diagram means the extended sub-step is mandatory on every single run.",
                answer: false,
                explain: "`<<include>>` is mandatory; `<<extend>>` is optional/conditional.",
              },
              {
                type: "codeblocks",
                prompt: "Order the architectural workflow from high-level scope down to dynamic call tracing:",
                tokens: ["1. Use Case Actors & Goals", "2. Class Responsibilities (High Cohesion)", "3. Sequence Message Flows", "4. Component & Server Deployment"],
                answerTokens: ["1. Use Case Actors & Goals", "2. Class Responsibilities (High Cohesion)", "3. Sequence Message Flows", "4. Component & Server Deployment"],
                explain: "Scope -> Static objects -> Dynamic interactions -> Runtime deployment nodes.",
              },
            ],
          },
        ],
      },
      {
        id: "sepm_u4",
        unitNum: 4,
        co: "CO4",
        color: "amber",
        title: "Module IV · Testing, BDD & Quality Assurance",
        subtitle: "V&V, White/Black Box, BVA, Regression, BDD & Metrics",
        quip: "Check Boundaries: min-1, min, min+1!",
        guidebook: {
          overview:
            "Module IV builds quality into every commit: Verification ('building the system right') vs Validation ('building the right system'), Testing levels (Unit -> Integration -> System -> Acceptance), White Box vs Black Box (BVA & Equivalence Partitioning), Regression suites, Behaviour-Based Testing (BDD Given/When/Then), SQA, and Metrics.",
          keyPoints: [
            "Verification vs Validation: Verification = Static reviews/specs ('Are we building the product right?'); Validation = Running tests with user goals ('Did we build the right product?').",
            "Equivalence Partitioning & BVA: Bugs cluster at input edges! Test min-1, min, mid, max, max+1.",
            "White Box vs Black Box: White inspects internal loops/branches (Statement/Branch coverage); Black tests inputs/outputs from the SRS without reading code.",
            "BDD (Given / When / Then): Plain-English executable acceptance specs shared by QA, Devs, and Clients.",
          ],
          blueprintLabel: "BVA & BDD Executable Spec Template",
          blueprintCode: `// Boundary Value Analysis for Exam Score [0..100]
Test Values: -1 (Fail), 0 (Pass), 1 (Pass), 99 (Pass), 100 (Pass), 101 (Fail)

// Behaviour-Driven Development (Gherkin / BDD)
Feature: ATM Cash Withdrawal
  Given account balance is 5000 INR
  When  user withdraws 2000 INR with valid PIN
  Then  dispense 2000 INR and new balance equals 3000 INR`,
          comparisonTable: {
            headers: ["Test Type / Concept", "Scope / Target", "Key Strength"],
            rows: [
              ["Unit Test", "Single function / class (isolated)", "Milliseconds fast; localizes exact bug"],
              ["Integration Test", "API + DB + Auth talking together", "Catches mismatched interfaces/contracts"],
              ["Black Box (BVA)", "Edges of valid/invalid input ranges", "Finds <= vs < off-by-one bugs fast"],
              ["White Box", "Code paths, branches & loops", "Exposes dead code & untested if/else paths"],
              ["Regression Suite", "Re-run old passes after new edits", "Stops fixed bugs from returning secretly"],
            ],
          },
          labProblems: [
            "Online Banking App: Design BVA + Equivalence test matrix for OTP/transfer limits + write 3 BDD Given/When/Then scenarios (Selenium IDE / Postman).",
          ],
          certificates: [
            { title: "Software Quality & Testing Basics", provider: "IBM SkillsBuild / Great Learning", hours: "2h", note: "QA Core" },
          ],
          references: [
            { label: "Testing & SQA — Ian Sommerville Ch. 8 & 24", url: "https://iansommerville.com/software-engineering-book/" },
          ],
        },
        lessons: [
          {
            id: "sepm_u4_l1",
            title: "Verification vs Validation & Testing Levels",
            subtitle: "Unit -> Integration -> System -> Acceptance pyramid",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "testing",
            keyIdea: {
              summary: "Verification inspects artifacts against specs ('Building the product right'). Validation tests live software against real customer needs ('Building the right product'). Testing climbs from fast Unit tests up to User Acceptance.",
              invariant: "Never swap the Pyramid upside-down: catch most bugs in fast Unit/Integration tests, not manual UI clicks.",
              time: "Fast CI feedback",
              space: "4 testing levels",
            },
            fromScratch: {
              title: "Verification vs Validation & The Test Pyramid",
              badge: "Module IV · CO4",
              cards: [
                mkStory(
                  "Chef vs Diner",
                  "Recipe Check (Verification) vs Taste Test (Validation)",
                  "Verification checks whether code follows specs and reviews cleanly. Validation asks the real customer: does this actually solve your problem?",
                  {
                    type: "stack",
                    items: ["4. Acceptance (UAT - Client checks goals)", "3. System (End-to-end whole app)", "2. Integration (Service + DB contracts)", "1. Unit (Fast single functions)"],
                    topLabel: "Closest to User",
                    caption: "Base Unit tests run in milliseconds; top Acceptance tests confirm customer happiness.",
                  },
                  "Catch logic bugs at Level 1 (Unit) rather than discovering them at Level 4 (Acceptance)."
                ),
                mkSteps(
                  "Build a Balanced Test Suite",
                  [
                    "Start with dozens of fast isolated Unit tests per function.",
                    "Add Integration tests checking API + database queries together.",
                    "Verify whole-app flows via System & User Acceptance checks.",
                  ],
                  {
                    prompt: "A bank app passes every Unit test, yet crashes when Checkout calls PaymentService due to mismatched JSON field names. Which level catches that?",
                    options: ["Integration Testing", "Font inspection", "Unit test mocking everything"],
                    answer: "Integration Testing",
                  }
                ),
                mkCode(
                  "Barry Boehm's Classic V&V Definitions",
                  "Memorize this classic exam distinction in one glance:",
                  [
                    ['Verification : "Are we building the product RIGHT?"', "Code matches SRS, reviews, static analysis"],
                    ['Validation   : "Are we building the RIGHT product?"', "Meets real user business goals in UAT"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which question defines Software Validation?",
                options: [
                  '"Are we building the right product for actual user needs?"',
                  '"Did we use 2 spaces or 4 spaces indentation?"',
                  '"Are variable names written in camelCase?"',
                  '"Does the Dockerfile compile offline?"',
                ],
                answer: '"Are we building the right product for actual user needs?"',
                explain: "Validation evaluates live software usefulness against customer expectations; Verification checks spec compliance.",
              },
              {
                type: "codeblocks",
                prompt: "Order the 4 Testing Levels from smallest/lowest scope to broadest user acceptance:",
                tokens: ["1. Unit Testing", "2. Integration Testing", "3. System Testing", "4. Acceptance Testing (UAT)"],
                answerTokens: ["1. Unit Testing", "2. Integration Testing", "3. System Testing", "4. Acceptance Testing (UAT)"],
                explain: "Test single units first, interfaces second, whole system third, client acceptance fourth.",
              },
              {
                type: "truefalse",
                prompt: "Code reviews and static inspections before running the binary are examples of Verification.",
                answer: true,
                explain: "Static verification catches design and spec flaws without even executing the program.",
              },
            ],
          },
          {
            id: "sepm_u4_l2",
            title: "Black Box (BVA, Equivalence) vs White Box",
            subtitle: "Finding off-by-one bugs & measuring branch coverage",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "testing",
            keyIdea: {
              summary: "Equivalence Partitioning divides inputs into valid/invalid buckets (1 test per bucket). Boundary Value Analysis (BVA) tests exact edges (`min-1, min, max, max+1`). White Box ensures every code branch executes.",
              invariant: "Developers slip `<` instead of `<=` at edges — always test boundaries!",
              time: "Max bugs, fewer cases",
              space: "Edge + Path checks",
            },
            fromScratch: {
              title: "Why Boundary Tests Catch Bugs Fast",
              badge: "Module IV · BVA & Coverage",
              cards: [
                mkStory(
                  "Fence Posts",
                  "Bugs Hide Right on the Edges of Ranges",
                  "Suppose valid age is 18 to 60. Testing 25, 30, 35 repeats the same middle bucket. Testing 17, 18, 60, 61 catches `>` vs `>=` instantly.",
                  {
                    type: "boxes",
                    items: ["17 (Invalid)", "18 (Min)", "35 (Mid)", "60 (Max)", "61 (Invalid)"],
                    highlight: [0, 1, 3, 4],
                    pointers: { 0: "min-1", 1: "min", 3: "max", 4: "max+1" },
                    caption: "Equivalence picks 1 middle case (35); BVA stress-tests every boundary edge!",
                  },
                  "Use Equivalence to avoid 100 redundant tests, and BVA to catch fence-post bugs."
                ),
                mkSteps(
                  "Compare Black Box vs White Box",
                  [
                    "Black Box derives test inputs purely from the SRS without reading code.",
                    "White Box inspects `if/else` conditions to cover 100% of branches.",
                    "Pair both so specs AND internal hidden conditions get tested.",
                  ],
                  {
                    prompt: "A bank portal allows daily UPI transfers from Rs. 1 to Rs. 100,000. What is the crispest BVA test set?",
                    options: [
                      "0, 1, 2, 99999, 100000, 100001",
                      "500, 600, 700, 800, 900",
                      "50000 only",
                    ],
                    answer: "0, 1, 2, 99999, 100000, 100001",
                  }
                ),
                mkCode(
                  "Branch vs Statement Coverage Trap",
                  "See why Statement Coverage alone can miss a bug on skipped `else`:",
                  [
                    ["if (amt > balance) throw Err;  // T1 covers true branch only", "50% branch coverage!"],
                    ["// Missing else case might only fail when amt == balance!", "Test BOTH true AND false paths"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "A coupon discount code works for cart totals [500 .. 5000]. Which pair shows strictly VALID and INVALID Boundary Value values around the upper edge?",
                options: [
                  "5000 (Valid) and 5001 (Invalid)",
                  "2000 (Valid) and 2500 (Valid)",
                  "50 (Invalid) and 100 (Invalid)",
                  "10 and 20",
                ],
                answer: "5000 (Valid) and 5001 (Invalid)",
                explain: "Testing `max` and `max+1` verifies exact `<= 5000` boundary enforcement.",
              },
              {
                type: "predict",
                prompt: "Developer wrote `if (score > 40) pass();` instead of `>= 40` for pass mark 40..100. Which test input EXPOSES the bug immediately?",
                stateBox: "Spec: Pass >= 40  |  Buggy Code: score > 40",
                options: ["40 (Boundary!)", "75 (Middle)", "10 (Invalid)", "95 (Near top)"],
                answer: "40 (Boundary!)",
                explain: "Mid-range tests like 75 miss the off-by-one `<` vs `<=` bug; testing boundary 40 exposes it instantly.",
              },
              {
                type: "truefalse",
                prompt: "White-box testing designs test inputs based purely on code flow, branches, and internal paths.",
                answer: true,
                explain: "White-box (glass-box) inspects internal implementation structure for statement, branch, and path coverage.",
              },
            ],
          },
          {
            id: "sepm_u4_l3",
            title: "Regression, BDD, SQA & Software Metrics",
            subtitle: "Preventing comeback bugs + Given/When/Then + Maintenace",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "testing",
            keyIdea: {
              summary: "Regression Testing re-runs existing checks after edits so new features don't silently break old ones. Behaviour-Driven Development (BDD) expresses acceptance tests as `Given / When / Then`. SQA & metrics monitor defect density and maintenance health.",
              invariant: "Never celebrate a new feature until old Regression tests stay green.",
              time: "CI green builds",
              space: "Given/When/Then",
            },
            fromScratch: {
              title: "Regression Safety, BDD & Maintenance Types",
              badge: "Module IV · BDD & SQA",
              cards: [
                mkStory(
                  "Safety Net",
                  "Regression Guards Yesterday's Working Code",
                  "Fixing a tax rounding bug often breaks checkout discounts. Automated Regression suites run all prior checks in seconds after every Git commit.",
                  {
                    type: "boxes",
                    items: ["Edit Code", "Run Regression Suite", "All Green?", "Merge Safely"],
                    highlight: [1, 3],
                    caption: "Behaviour-Driven specs let testers and clients verify scenarios in plain English.",
                  },
                  "Keep 4 Maintenance categories clear: Corrective (bugs), Adaptive (new OS/API), Perfective (speed/features), Preventive (refactor)."
                ),
                mkSteps(
                  "Write Clean BDD Acceptance Scenarios",
                  [
                    "Write `Given` to set up exact starting preconditions.",
                    "Write `When` to state the single user action.",
                    "Write `Then` to verify the measurable expected result.",
                  ],
                  {
                    prompt: "Upgrading an Android app so it runs smoothly on a newly released Android 16 OS is which Maintenance type?",
                    options: ["Adaptive Maintenance", "Corrective Maintenance", "Zero Maintenance"],
                    answer: "Adaptive Maintenance",
                  }
                ),
                mkCode(
                  "Gherkin BDD + Maintenance Types",
                  "Inspect a BDD banking test alongside Maintenance definitions:",
                  [
                    ["Given balance = 1000 AND status = Active", "Precondition state"],
                    ["When  user transfers 400 to VerifiedBeneficiary", "Action under test"],
                    ["Then  balance becomes 600 AND ledger writes TX_OK", "Observable assertion"],
                    ["// Maintenance: Corrective=Bugfix | Adaptive=Env | Perfective=Enhance | Preventive=Refactor", "All 4 classic types"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Adding dark-mode toggle or improving checkout query latency in an already-working app falls under which Software Maintenance category?",
                options: ["Perfective Maintenance", "Corrective Maintenance", "Emergency crash rollback", "Hardware lubrication"],
                answer: "Perfective Maintenance",
                explain: "Perfective updates improve features or performance; Corrective fixes bugs; Adaptive handles environment changes.",
              },
              {
                type: "matchpairs",
                prompt: "Match each BDD / QA term to its role:",
                pairs: [
                  ["Given (BDD)", "Initial context & starting state"],
                  ["When (BDD)", "Event or user action triggered"],
                  ["Then (BDD)", "Expected verifiable system outcome"],
                  ["Regression Testing", "Ensure new edits didn't break old features"],
                ],
                explain: "BDD aligns business intent with automated QA verification.",
              },
              {
                type: "truefalse",
                prompt: "Cyclomatic Complexity measures the number of linearly independent paths in a function to estimate testing difficulty.",
                answer: true,
                explain: "High cyclomatic complexity (`M = Edges - Nodes + 2P`) means deeply nested branches requiring more tests.",
              },
            ],
          },
          {
            id: "sepm_u4_boss",
            title: "CO4 Boss · QA Lead",
            subtitle: "Prove mastery of V&V, BVA, BDD, Regression & Maintenance",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO4 Mastery proves you build quality into software using layered testing, sharp edge selection, BDD, and continuous regression safety.",
              invariant: "Test edges, automate regression, track SQA metrics.",
              time: "CO4 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Refactor a gnarly legacy billing function before future bugs happen (no user behavior changes). What Maintenance type is this?",
                options: ["Preventive Maintenance", "Adaptive Maintenance", "Black-Box Testing", "Use Case Draw"],
                answer: "Preventive Maintenance",
                explain: "Preventive maintenance boosts internal maintainability and prevents future defects.",
              },
              {
                type: "fillblank",
                prompt: "Complete the BVA test formula around inclusive minimum `M`:",
                codeBefore: "Around minimum age M = 18, test ",
                codeAfter: ", 18, and 19.",
                options: ["17", "50", "99", "0.5"],
                answer: "17",
                explain: "Checking `min - 1`, `min`, and `min + 1` catches off-by-one errors precisely.",
              },
              {
                type: "truefalse",
                prompt: "Verification confirms you built the product right according to specifications, while Validation confirms you built the right product for users.",
                answer: true,
                explain: "That exact distinction anchors all IEEE & Sommerville QA terminology.",
              },
              {
                type: "matchpairs",
                prompt: "Match each test strategy to its main goal:",
                pairs: [
                  ["Black Box + BVA", "Check valid/invalid input edges from SRS"],
                  ["White Box", "Cover every `if/else` loop branch inside code"],
                  ["Regression CI", "Verify past features pass after new commit"],
                  ["BDD Gherkin", "Readable Given/When/Then acceptance scenarios"],
                ],
                explain: "Modern QA combines all four to ship fast without breaking trust.",
              },
            ],
          },
        ],
      },
      {
        id: "sepm_u5",
        unitNum: 5,
        co: "CO5",
        color: "teal",
        title: "Module V · Project Management, CPM & Scrum",
        subtitle: "WBS, Gantt, PERT/CPM, COCOMO, Risk, Git & Agile Scrum",
        quip: "Zero Slack = Critical Path! Protect it!",
        guidebook: {
          overview:
            "Module V transitions from coding into leading engineering projects on time and within budget: Work Breakdown Structure (WBS), Gantt charts, PERT & Critical Path Method (CPM), COCOMO cost estimation, Risk registers, Software Configuration Management (Git), and Agile Scrum (Sprint Planning, Burndown Charts, Jira).",
          keyPoints: [
            "WBS (Work Breakdown Structure): Decompose a giant project tree-wise into concrete deliverable Work Packages before estimating time.",
            "PERT / CPM Critical Path: Longest-duration path through the task network (`Float / Slack == 0`). Delaying ANY Critical task delays the entire project launch!",
            "PERT Expected Time: `t_e = (O + 4M + P) / 6` (Optimistic, Most Likely, Pessimistic).",
            "Agile Scrum: Fixed 1–4 week Sprints, Product Owner (what), Scrum Master (process), Dev Team (how), Daily Standup, Sprint Review/Retro & Burndown chart.",
          ],
          blueprintLabel: "PERT Expected Time & CPM Formulas",
          blueprintCode: `// 1. PERT Three-Point Duration
O = 4d (Optimistic), M = 7d (Likely), P = 16d (Pessimistic)
t_e = (4 + 4*7 + 16) / 6 = 48 / 6 = 8.0 days

// 2. CPM Slack / Float
Slack = LS - ES = LF - EF
Critical Path Tasks have Slack == 0 (zero schedule cushion!)`,
          comparisonTable: {
            headers: ["PM Tool / Metric", "Formula / Meaning", "Manager Takeaway"],
            rows: [
              ["WBS", "Hierarchical tree of deliverables", "Stops hidden scope before costing"],
              ["Gantt Chart", "Horizontal timeline bars + dependencies", "Shows schedule overlap visually"],
              ["CPM Critical Path", "Longest dependency chain (`Slack = 0`)", "Focus overtime/resources strictly here"],
              ["COCOMO", "Effort = `a * (KLOC)^b` person-months", "Software cost scales non-linearly with size"],
              ["Scrum Burndown", "Remaining story points vs Sprint days", "Spotted upward spike -> scope creep alert"],
            ],
          },
          labProblems: [
            "Compute ES, EF, LS, LF, Slack, and Critical Path for a 6-task College Portal schedule and track Sprint 1 in Jira.",
          ],
          certificates: [
            { title: "Project Management Basics", provider: "Great Learning", hours: "2.25h", note: "Free Certificate" },
            { title: "Project Management Fundamentals", provider: "IBM SkillsBuild", hours: "3.5h", note: "Career Track + PMP prep" },
          ],
          references: [
            { label: "Software Project Management — Hughes & Cotterell", url: "https://www.mheducation.co.uk/" },
            { label: "The Official Scrum Guide", url: "https://scrumguides.org/" },
          ],
        },
        lessons: [
          {
            id: "sepm_u5_l1",
            title: "WBS, Gantt Charts & PERT / CPM Critical Path",
            subtitle: "Finding Early/Late dates, Slack & Zero-Float bottlenecks",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "cpm",
            keyIdea: {
              summary: "Break big deliverables via WBS, then compute Earliest Start/Finish (forward pass) and Latest Start/Finish (backward pass). Tasks with Slack = LF - EF = 0 form the Critical Path.",
              invariant: "Accelerating a non-critical task with Slack > 0 does NOT shorten total project duration!",
              time: "Critical path length",
              space: "ES / EF / LS / LF",
            },
            fromScratch: {
              title: "How Critical Path (CPM) Finds True Bottlenecks",
              badge: "Module V · CO5",
              cards: [
                mkStory(
                  "Dinner Cooking Analogy",
                  "The Slowest Unbreakable Chain Sets Finish Time",
                  "Boiling pasta takes 12 min; chopping garlic takes 3 min in parallel. Total dinner time is 12 min (Critical Path!). Chopping garlic 1 min faster saves zero minutes.",
                  {
                    type: "arrows",
                    nodes: ["A (3d) -> B (6d) -> D (4d) = 13d*", "A (3d) -> C (2d) -> D (4d) = 9d"],
                    caption: "Path A-B-D takes 13d (Slack 0 = CRITICAL). Task C has 4 days of Slack!",
                  },
                  "Track Critical Path tasks daily — any 1-day slip pushes the launch date by 1 day."
                ),
                mkSteps(
                  "Calculate CPM in 3 Steps",
                  [
                    "Forward Pass: Compute ES and EF (`EF = ES + duration`) from Start to End.",
                    "Backward Pass: Compute LF and LS (`LS = LF - duration`) from Finish backwards.",
                    "Subtract (`Slack = LS - ES`); highlight every zero-slack task.",
                  ],
                  {
                    prompt: "Task C takes 2 days and has Slack = 4 days. It slips by 2 days. Does final project delivery slip?",
                    options: [
                      "No — 2 days slip stays inside its 4-day Slack cushion",
                      "Yes — the whole project slips 6 days",
                      "Project finishes earlier",
                    ],
                    answer: "No — 2 days slip stays inside its 4-day Slack cushion",
                  }
                ),
                mkCode(
                  "PERT 3-Point Formula Trace",
                  "Compute weighted PERT estimate when task duration is uncertain:",
                  [
                    ["O = 2d (Optimistic), M = 5d (Most Likely), P = 14d (Pessimistic)", "Weight Likely 4x higher"],
                    ["t_e = (O + 4*M + P) / 6 = (2 + 20 + 14) / 6 = 6.0 days", "Smooths optimistic bias cleanly"],
                    ["Variance sigma^2 = ((P - O) / 6)^2 = ((14 - 2) / 6)^2 = 4.0", "Quantifies schedule risk spread"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "predict",
                prompt: "PERT values for API Integration: Optimistic = 3d, Most Likely = 6d, Pessimistic = 15d. What is `t_e`?",
                stateBox: "t_e = (O + 4*M + P) / 6",
                options: ["7.0 days", "8.0 days", "6.0 days", "24.0 days"],
                answer: "7.0 days",
                explain: "`(3 + 4*6 + 15) / 6 = 42 / 6 = 7.0` days.",
              },
              {
                type: "mcq",
                prompt: "Which statement is ALWAYS true about every task on a project's Critical Path?",
                options: [
                  "Its Total Slack (Float) equals zero (`LS - ES == 0`), so any delay pushes the final deadline",
                  "It always uses the fewest developers",
                  "It never has dependencies",
                  "It costs $0",
                ],
                answer: "Its Total Slack (Float) equals zero (`LS - ES == 0`), so any delay pushes the final deadline",
                explain: "Because Critical Path is the longest path from Start to Finish, zero slack cushion remains.",
              },
              {
                type: "truefalse",
                prompt: "Breaking a project into a Work Breakdown Structure (WBS) stops overlooked subtasks before estimating effort.",
                answer: true,
                explain: "WBS decomposes deliverables cleanly into estimable work packages.",
              },
            ],
          },
          {
            id: "sepm_u5_l2",
            title: "COCOMO Estimation, Risk & Git Config Mgmt",
            subtitle: "Effort formulas, Risk Matrices & Version Baseline Control",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "cpm",
            keyIdea: {
              summary: "COCOMO estimates effort non-linearly from code size (`KLOC`) across Organic, Semi-detached, and Embedded projects. Risk Management scores `Exposure = Probability × Impact`, while SCM (Git) controls baselines, branches, and safe merges.",
              invariant: "Bigger software multiplies communication overhead — doubling staff mid-crisis slows projects (Brooks's Law).",
              time: "Controlled scope",
              space: "Risk + Git SCM",
            },
            fromScratch: {
              title: "Cost Estimation, Risk & Git Version Control",
              badge: "Module V · Cost & SCM",
              cards: [
                mkStory(
                  "Effort Scales Non-Linearly",
                  "Why 2x Larger Code Needs More Than 2x Effort",
                  "Small familiar apps (Organic) communicate easily. Complex real-time systems (Embedded) require extra testing and coordination (`Effort = a * KLOC^b`).",
                  {
                    type: "boxes",
                    items: ["Organic (Simple)", "Semi-Detached (Mix)", "Embedded (Tight HW/RT)"],
                    highlight: [2],
                    caption: "Higher complexity increases the exponent `b`, raising person-months faster than linear size.",
                  },
                  "Manage Risks upfront (`P × I`), and isolate edits cleanly via Git Configuration Management."
                ),
                mkSteps(
                  "Run a Simple Risk Register",
                  [
                    "Identify technical, schedule, and team risks before Sprint 1.",
                    "Score Risk Exposure as Probability multiplied by Impact.",
                    "Write concrete Mitigation (prevent) and Contingency (fallback) plans.",
                  ],
                  {
                    prompt: "A key API vendor might deprecate endpoints (P = 0.4, Impact = 10 weeks delay -> Exposure = 4.0). What is a Mitigation action?",
                    options: [
                      "Wrap vendor calls behind an adapter interface so switching takes 1 day",
                      "Hope nobody notices until launch day",
                      "Delete version history",
                    ],
                    answer: "Wrap vendor calls behind an adapter interface so switching takes 1 day",
                  }
                ),
                mkCode(
                  "COCOMO & Git SCM Check",
                  "Review core estimation and version control terms:",
                  [
                    ["COCOMO Basic : Effort E = a * (KLOC)^b person-months", "Non-linear exponent b >= 1.05"],
                    ["Brooks's Law : Adding devs to a late software project makes it LATER", "Newbies consume mentor time"],
                    ["SCM Baseline : git tag v1.0.0 + protected main branch + PR review", "Reproducible audited releases"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "In Boehm's COCOMO model, which mode models tight real-time hardware/safety constraints (e.g. flight avionics)?",
                options: ["Embedded Mode", "Organic Mode", "Casual Script", "Waterfall UI"],
                answer: "Embedded Mode",
                explain: "Basic COCOMO distinguishes Organic (small/familiar), Semi-detached (medium), and Embedded (tight constraints).",
              },
              {
                type: "fillblank",
                prompt: "Complete the quantitative Risk Exposure formula:",
                codeBefore: "Risk Exposure = Probability × ",
                codeAfter: "",
                options: ["Impact", "FontSize", "RandomSeed", "Margin"],
                answer: "Impact",
                explain: "Prioritizing `Probability × Impact` focuses mitigation budget on the sharpest threats.",
              },
              {
                type: "truefalse",
                prompt: "Software Configuration Management (SCM / Git) tracks code baselines, handles change control, and prevents conflicting overwrites.",
                answer: true,
                explain: "SCM ensures every shipped release can be traced and reproduced reliably.",
              },
            ],
          },
          {
            id: "sepm_u5_l3",
            title: "Agile Scrum, Burndown Charts & Jira",
            subtitle: "Roles, Artifacts, Sprint Velocity & Tracking Burndowns",
            kind: "lesson",
            xp: 25,
            vizId: "sepmlab",
            vizPreset: "scrum",
            keyIdea: {
              summary: "Scrum delivers increments in fixed 1–4 week Sprints led by 3 roles (Product Owner, Scrum Master, Developers), tracking Backlog/Sprint Backlog and visualizing remaining Story Points via a Sprint Burndown Chart.",
              invariant: "Never swap the Sprint Goal mid-sprint silently; measure Velocity across completed Sprints.",
              time: "Predictable velocity",
              space: "3 Roles · 5 Events",
            },
            fromScratch: {
              title: "How Agile Scrum Runs a 2-Week Sprint",
              badge: "Module V · Scrum",
              cards: [
                mkStory(
                  "Sports Team Roles",
                  "Who Does What Inside Scrum?",
                  "Product Owner prioritizes the wishlist (WHAT). Developers build & estimate (HOW). Scrum Master removes blockers and coaches the team.",
                  {
                    type: "boxes",
                    items: ["Product Backlog", "Sprint Plan -> Sprint", "Daily 15m Standup", "Review + Retro"],
                    highlight: [1, 3],
                    caption: "Sprint Review inspects the working software; Retrospective inspects how the team worked.",
                  },
                  "Use a Burndown Chart in Jira: actual work remaining should trend down toward 0 by Day 10."
                ),
                mkSteps(
                  "Read a Scrum Burndown Chart",
                  [
                    "Look at remaining Story Points on the vertical Y-axis over Sprint Days.",
                    "Spot flat plateaus meaning tasks are blocked or stuck in review.",
                    "Spot sudden upward jumps indicating mid-sprint scope creep.",
                  ],
                  {
                    prompt: "Who prioritizes the Product Backlog based on customer business value in Scrum?",
                    options: ["Product Owner", "Database Trigger", "External Intern only"],
                    answer: "Product Owner",
                  }
                ),
                mkCode(
                  "Scrum Ceremonies & Roles Cheat Sheet",
                  "Keep these clean distinctions sharp for exams & Jira sprints:",
                  [
                    ["Product Owner : Owns Product Backlog priority & ROI", "Maximizes value"],
                    ["Scrum Master  : Servant-leader clearing blockers (NOT boss)", "Protects Scrum process"],
                    ["Sprint Review : Demo WORKING software to stakeholders", "Inspect the product"],
                    ["Retrospective : Team improves workflow before next Sprint", "Inspect how we work"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "matchpairs",
                prompt: "Match each Scrum artifact or ceremony to its exact job:",
                pairs: [
                  ["Product Owner", "Prioritizes Product Backlog by value"],
                  ["Scrum Master", "Clears blockers & coaches Agile rules"],
                  ["Sprint Burndown Chart", "Plots remaining story points vs Sprint days"],
                  ["Sprint Retrospective", "Team reflects to improve process next sprint"],
                ],
                explain: "Clear separation between Product Owner (value), Scrum Master (process), and Developers avoids conflicts.",
              },
              {
                type: "predict",
                prompt: "On Day 6 of a 10-day Sprint, the Burndown line spikes UPWARD from 18 pts to 32 pts. What happened?",
                stateBox: "Remaining Points: Day 1=40 -> Day 5=18 -> Day 6=32 (Jump Up!)",
                options: [
                  "Mid-sprint scope creep: new stories were added to an active Sprint",
                  "The team finished early",
                  "Unit tests became faster",
                  "Zero code was edited",
                ],
                answer: "Mid-sprint scope creep: new stories were added to an active Sprint",
                explain: "Upward spikes on an active Sprint Burndown warn of unplanned scope additions.",
              },
              {
                type: "truefalse",
                prompt: "Daily Standups are kept to 15 minutes to sync blockers and daily progress, not run 2-hour architecture debates.",
                answer: true,
                explain: "Fast focused 15-min standups surface blockers quickly without derailing deep coding time.",
              },
            ],
          },
          {
            id: "sepm_u5_boss",
            title: "CO5 Boss · Delivery Manager",
            subtitle: "Synthesize PERT, CPM Critical Path, COCOMO, Risk & Scrum",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO5 Mastery proves you can estimate schedules reliably, isolate Critical Path risks, manage Git releases, and lead high-velocity Scrum teams.",
              invariant: "Protect Zero-Slack tasks + track Sprint Burndown.",
              time: "Course Finale",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Which network path sets the minimum total completion duration of a software project?",
                options: [
                  "Critical Path (longest path with 0 total Slack)",
                  "Shortest optional path",
                  "Task with highest cost",
                  "Alphabetical first task",
                ],
                answer: "Critical Path (longest path with 0 total Slack)",
                explain: "Every dependency path must complete; therefore the longest path controls earliest total finish.",
              },
              {
                type: "predict",
                prompt: "Task X has `ES=4, EF=9, LS=7, LF=12`. What is Task X's Slack and is it Critical?",
                stateBox: "Slack = LS - ES = LF - EF",
                options: [
                  "Slack = 3 days · NOT on Critical Path",
                  "Slack = 0 days · ON Critical Path",
                  "Slack = 9 days · Critical",
                  "Slack = -3 days",
                ],
                answer: "Slack = 3 days · NOT on Critical Path",
                explain: "`LS - ES = 7 - 4 = 3` days cushion, so Task X is not critical.",
              },
              {
                type: "truefalse",
                prompt: "The Sprint Review demos working product increments to stakeholders, whereas the Sprint Retrospective improves team collaboration.",
                answer: true,
                explain: "Review = Product inspection; Retro = Team process inspection.",
              },
              {
                type: "fillblank",
                prompt: "Complete Brooks's Law on late software teams:",
                codeBefore: "Adding programmers to a late software project makes it ",
                codeAfter: ".",
                options: ["later", "twice as fast instantly", "zero-bug", "cost-free"],
                answer: "later",
                explain: "Communication overhead and onboarding time reduce net velocity initially.",
              },
            ],
          },
        ],
      },
    ],
  },

  /* ═══════════════════════════════════════════════════════════════════════
     3. MACHINE LEARNING FUNDAMENTALS (Sem 3 · 3.0 Cr · 30 Hrs · Mod I–IX)
     ═══════════════════════════════════════════════════════════════════════ */
  ml: {
    id: "ml",
    title: "Machine Learning Fundamentals",
    subtitle: "Sem 3 · Modules I–IX · Sklearn, Regression, Classification, KMeans, PCA & MLP",
    badge: "ML",
    credits: "3.0 Credits · 30 Hrs",
    color: "teal",
    langTag: "Python · Sklearn",
    units: [
      {
        id: "ml_u1",
        unitNum: 1,
        co: "CO1",
        color: "emerald",
        title: "Mod I–II · ML Paradigms & Python Stack",
        subtitle: "ML vs Code, Supervised/Unsupervised/RL, EDA, NumPy, Pandas & Sklearn",
        quip: "Fit on train data only — clean EDA first!",
        guidebook: {
          overview:
            "Covers Module I (Intro to ML, Supervised/Unsupervised/RL, End-to-End Workflow & EDA) and Module II (virtual environments, NumPy vectorization, Pandas DataFrames, Matplotlib visuals, and Scikit-Learn `fit`/`predict` API).",
          keyPoints: [
            "Traditional Programming vs ML: Rules + Data -> Answers; ML takes Data + Answers -> Learned Model Rules.",
            "3 Paradigms: Supervised (labeled `X, y`), Unsupervised (unlabeled `X` clustering/PCA), Reinforcement (agent actions + rewards).",
            "EDA (Exploratory Data Analysis): Check shape, nulls, outliers, class imbalance, and correlations BEFORE choosing models.",
            "Python Stack: Always isolate dependencies in `venv`, vectorize arrays in NumPy, manipulate tables in Pandas, and model cleanly in Scikit-Learn.",
          ],
          blueprintLabel: "Python ML Stack Skeleton (NumPy + Pandas + Sklearn)",
          blueprintCode: `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

df = pd.read_csv("housing.csv")
print(df.isna().sum())          # 1. EDA: check missing values first
X = df[["area", "rooms"]]
y = df["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)`,
          comparisonTable: {
            headers: ["Library", "Primary Role in Sem 3", "Key Idiom"],
            rows: [
              ["NumPy (`np`)", "Fast C-speed vectorized tensors & math", "arr.mean(), np.dot(w, x)"],
              ["Pandas (`pd`)", "Tabular CSV DataFrames, nulls & grouping", "df.info(), df.dropna(), df.isna()"],
              ["Matplotlib (`plt`)", "Scatter plots, histograms & loss curves", "plt.scatter(x, y); plt.show()"],
              ["Scikit-Learn", "Unified fit(), transform(), predict() API", "model.fit(X_train, y_train)"],
            ],
          },
          labProblems: [
            "Set up an isolated Python `venv`, load a CSV in Pandas, compute EDA summary stats + missing heatmap, and split train/test cleanly.",
          ],
          certificates: [
            { title: "Intro to Machine Learning", provider: "Kaggle Learn", hours: "3h", note: "Free Cert · Sem 3 Req" },
            { title: "Intermediate Machine Learning", provider: "Kaggle Learn", hours: "4h", note: "Pipelines + Imputation Cert" },
          ],
          references: [
            { label: "Hands-On ML — Aurélien Géron", url: "https://github.com/ageron/handson-ml3" },
            { label: "Scikit-Learn Official User Guide", url: "https://scikit-learn.org/stable/user_guide.html" },
          ],
        },
        lessons: [
          {
            id: "ml_u1_l1",
            title: "Traditional Programming vs ML Paradigms",
            subtitle: "Supervised, Unsupervised & Reinforcement Learning clearly separated",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "pipeline",
            keyIdea: {
              summary: "Traditional code requires human-written rules; Machine Learning learns rules automatically from examples. Supervised needs labels (`y`), Unsupervised finds hidden clusters, and RL learns from trial rewards.",
              invariant: "Labels `y` present -> Supervised; No labels -> Unsupervised; Action-Reward environment -> RL.",
              time: "Learn patterns automatically",
              space: "3 ML paradigms",
            },
            fromScratch: {
              title: "How Machine Learning Flips Traditional Coding",
              badge: "Module I · CO1",
              cards: [
                mkStory(
                  "Input -> Output Flip",
                  "Code Takes Rules · ML Discovers Rules",
                  "Writing 10,000 `if` statements to detect spam fails fast. Feed ML labeled spam + ham emails and it learns which word patterns predict spam automatically.",
                  {
                    type: "compare",
                    left: { label: "Traditional Code", value: "Data + Rules -> Answers", sub: "Human writes explicit logic by hand" },
                    right: { label: "Machine Learning", value: "Data + Answers -> Rules", sub: "Model discovers patterns automatically" },
                    caption: "Switch to ML when rules are too complex or change faster than programmers can update.",
                  },
                  "Use labels for Supervised, raw structure for Unsupervised, and sequential rewards for RL."
                ),
                mkSteps(
                  "Classify Any ML Problem Fast",
                  [
                    "Ask if training rows already contain the target answer `y`.",
                    "If yes: predict numbers with Regression or categories with Classification.",
                    "If no: discover clusters with Unsupervised Learning, or maximize rewards with RL.",
                  ],
                  {
                    prompt: "Grouping unlabeled e-commerce shoppers by purchase behavior without preset categories is:",
                    options: [
                      "Unsupervised Learning (Clustering)",
                      "Supervised Regression",
                      "Waterfall Compilation",
                    ],
                    answer: "Unsupervised Learning (Clustering)",
                  }
                ),
                mkCode(
                  "Spot the Paradigm on 4 Classic Problems",
                  "Match inputs & labels to the exact ML family:",
                  [
                    ["House area -> Price (continuous ₹)       = Supervised Regression", "Labeled numeric output"],
                    ["MRI scan -> Benign / Malignant label     = Supervised Classification", "Labeled discrete class"],
                    ["Unlabeled news -> Group into topics      = Unsupervised Clustering", "No y labels given"],
                    ["Chess bot plays & wins +1 / loses -1     = Reinforcement Learning", "Sequential trial + reward"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Predicting tomorrow's temperature in Celsius using historical weather features and past measured temperatures is:",
                options: [
                  "Supervised Regression",
                  "Unsupervised Clustering",
                  "Pure CSS Styling",
                  "Binary Encryption",
                ],
                answer: "Supervised Regression",
                explain: "Continuous numeric target (`temperature`) with historical labeled examples defines Supervised Regression.",
              },
              {
                type: "matchpairs",
                prompt: "Match each ML problem to its learning paradigm:",
                pairs: [
                  ["Spam / Not-Spam labeled email filter", "Supervised Classification"],
                  ["Predict taxi fare in INR", "Supervised Regression"],
                  ["Segment customers with ZERO labels", "Unsupervised Clustering"],
                  ["Train game agent via win/loss rewards", "Reinforcement Learning"],
                ],
                explain: "Presence of `y` labels and target type cleanly decide the paradigm.",
              },
              {
                type: "truefalse",
                prompt: "Reinforcement Learning trains an agent through actions and environment feedback rewards rather than a static labeled spreadsheet.",
                answer: true,
                explain: "RL agents explore states and maximize cumulative rewards over trajectories.",
              },
            ],
          },
          {
            id: "ml_u1_l2",
            title: "End-to-End ML Workflow & EDA",
            subtitle: "Frame -> EDA -> Clean -> Split -> Train -> Eval -> Deploy",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "pipeline",
            keyIdea: {
              summary: "Good ML starts BEFORE fitting models: frame the target metric, explore distributions/nulls via Exploratory Data Analysis (EDA), split train/test cleanly to prevent peeking, then train and evaluate.",
              invariant: "Never touch or look at Test data distribution when fitting scalers or choosing features!",
              time: "Zero leakage",
              space: "7 workflow steps",
            },
            fromScratch: {
              title: "The End-to-End ML Workflow & EDA",
              badge: "Module I · Workflow",
              cards: [
                mkStory(
                  "Garbage In, Garbage Out",
                  "EDA Catches Broken Data Before Models Train",
                  "If half of age entries are `-999` or missing, feeding raw CSV directly into linear models ruins accuracy. Five minutes of EDA saves five hours of model tuning.",
                  {
                    type: "arrows",
                    nodes: ["Frame Metric", "EDA & Plots", "Split Train/Test", "Clean & Model", "Eval"],
                    caption: "ALWAYS split Train vs Test before fitting preprocessing parameters!",
                  },
                  "Test set simulates unseen future world data — locking it away prevents fake inflated accuracy."
                ),
                mkSteps(
                  "Perform Crisp EDA in Pandas",
                  [
                    "Inspect row/column counts and data types with `df.info()`.",
                    "Count missing cells per column using `df.isna().sum()`.",
                    "Plot histograms and check target class balance via `value_counts()`.",
                  ],
                  {
                    prompt: "Why do data scientists inspect `df.isna().sum()` and `df.describe()` BEFORE training any model?",
                    options: [
                      "To spot missing values, impossible negative outliers, and skewed scales early",
                      "To increase dataset file size on disk",
                      "To skip train/test splitting",
                    ],
                    answer: "To spot missing values, impossible negative outliers, and skewed scales early",
                  }
                ),
                mkCode(
                  "Clean EDA Check in Pandas",
                  "Read each exploratory check carefully:",
                  [
                    ["df.shape                 # Check total (rows, cols)", "Spot tiny datasets early"],
                    ["df.isna().sum()          # Count missing values per column", "Decide drop vs impute"],
                    ["df.describe()            # Min, mean, std, 25/50/75% quartiles", "Spot -999 outliers instantly"],
                    ["y.value_counts(normalize=True)  # Class ratios", "Detect 99:1 imbalance early"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "codeblocks",
                prompt: "Order the core End-to-End ML Workflow in leakage-safe execution sequence:",
                tokens: ["1. Frame Problem & Metric", "2. Explore Data (EDA)", "3. Split Train / Test Sets", "4. Fit Scaler+Model on Train Only", "5. Evaluate on Held-Out Test"],
                answerTokens: ["1. Frame Problem & Metric", "2. Explore Data (EDA)", "3. Split Train / Test Sets", "4. Fit Scaler+Model on Train Only", "5. Evaluate on Held-Out Test"],
                explain: "Splitting BEFORE fitting scalers/imputers prevents Test data information from leaking into training.",
              },
              {
                type: "mcq",
                prompt: "EDA discovers 98% Negative and 2% Positive fraud rows (`y.value_counts()`). Why does this discovery matter?",
                options: [
                  "Raw accuracy alone looks like 98% even if a dumb model predicts Negative every single time!",
                  "Matplotlib refuses to render two bars",
                  "Pandas deletes negative rows automatically",
                  "It proves Linear Regression gets 100%",
                ],
                answer: "Raw accuracy alone looks like 98% even if a dumb model predicts Negative every single time!",
                explain: "Class imbalance requires Precision, Recall, F1, or class weighting rather than blind accuracy.",
              },
              {
                type: "truefalse",
                prompt: "Exploratory Data Analysis (EDA) helps spot typos, missing values, and extreme outliers before selecting an ML algorithm.",
                answer: true,
                explain: "Data quality determines model ceiling far more often than fancy hyperparameters.",
              },
            ],
          },
          {
            id: "ml_u1_l3",
            title: "Python ML Stack: NumPy, Pandas & Sklearn",
            subtitle: "venv isolation, vectorized arrays & fit/transform/predict API",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "pipeline",
            keyIdea: {
              summary: "Isolated `venv` environments keep package versions reproducible. NumPy speeds up vector math 50x over loops, Pandas handles tables cleanly, and Scikit-Learn standardizes `.fit()`, `.transform()`, and `.predict()` across every estimator.",
              invariant: "Never run `fit_transform()` on Test data — call `.fit_transform(X_train)` and `.transform(X_test)`!",
              time: "C-speed vectorization",
              space: "Unified Estimator API",
            },
            fromScratch: {
              title: "Why Python ML Runs on NumPy + Pandas + Sklearn",
              badge: "Module II · Python Stack",
              cards: [
                mkStory(
                  "Assembly Line vs One Tool",
                  "Each Library Handles One Layer Cleanly",
                  "You isolate packages in `venv`, wrangle CSV columns with Pandas, crunch fast matrices with NumPy, plot trends with Matplotlib, and train models with Scikit-Learn's uniform API.",
                  {
                    type: "boxes",
                    items: ["venv (Env)", "Pandas (CSV)", "NumPy (Vectors)", "Matplotlib (Plots)", "Sklearn (fit/predict)"],
                    highlight: [2, 4],
                    caption: "Scikit-Learn uses the exact same `.fit(X, y)` and `.predict(X)` pattern across dozens of algorithms.",
                  },
                  "Learning `.fit()` and `.predict()` once unlocks Linear Regression, Trees, KNN, KMeans, and MLPs."
                ),
                mkSteps(
                  "Follow Scikit-Learn's Estimator Contract",
                  [
                    "Create an estimator instance such as `model = LinearRegression()`.",
                    "Call `model.fit(X_train, y_train)` so it learns weights from Train ONLY.",
                    "Call `model.predict(X_test)` to score unseen inputs safely.",
                  ],
                  {
                    prompt: "Why do ML projects use a Python `venv` + `requirements.txt` instead of installing everything globally?",
                    options: [
                      "Isolates conflicting library versions so builds stay reproducible across laptops",
                      "Turns off Python garbage collection",
                      "Deletes CSV files automatically",
                    ],
                    answer: "Isolates conflicting library versions so builds stay reproducible across laptops",
                  }
                ),
                mkCode(
                  "NumPy Vectorization + Sklearn API",
                  "Notice why `.fit_transform` belongs ONLY on training data:",
                  [
                    ["import numpy as np; np.dot(w, x)        # Fast C vector math", "Zero slow Python for-loops"],
                    ["scaler.fit_transform(X_train)           # Learn mean/std + scale", "Fit stats from TRAIN only"],
                    ["scaler.transform(X_test)                # Apply train mean/std", "ZERO test data leakage!"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "fillblank",
                prompt: "Complete the leakage-free Sklearn preprocessing call on unseen `X_test`:",
                codeBefore: "X_train_sc = scaler.fit_transform(X_train)\nX_test_sc = scaler.",
                codeAfter: "(X_test)",
                options: ["transform", "fit_transform", "reset", "delete"],
                answer: "transform",
                explain: "Calling `fit_transform` on `X_test` leaks test mean and variance into scaling; always call `.transform(X_test)`.",
              },
              {
                type: "mcq",
                prompt: "Which command activates isolation best practice before running `pip install numpy pandas scikit-learn`?",
                options: [
                  "Create and activate a dedicated Python virtual environment (`python -m venv .venv`)",
                  "Edit system kernel binaries",
                  "Install libraries globally without versions",
                  "Delete Python standard library",
                ],
                answer: "Create and activate a dedicated Python virtual environment (`python -m venv .venv`)",
                explain: "Virtual environments prevent version clashes across multiple Sem 3 and personal projects.",
              },
              {
                type: "truefalse",
                prompt: "In Scikit-Learn, Transformers (`StandardScaler`, `SimpleImputer`, `PCA`) implement `.fit()` and `.transform()`, while Estimators implement `.fit()` and `.predict()`.",
                answer: true,
                explain: "That uniform interface lets you chain preprocessing + models smoothly inside a single `Pipeline`.",
              },
            ],
          },
          {
            id: "ml_u1_boss",
            title: "CO1 Boss · ML Stack Ready",
            subtitle: "Master paradigms, EDA, leakage safety & Sklearn API",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO1 Mastery proves you can distinguish ML paradigms, inspect dirty CSVs via EDA, and wire NumPy/Pandas/Sklearn without train/test leakage.",
              invariant: "Split first; fit transformers on train only.",
              time: "CO1 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What is 'Data Leakage' in a Machine Learning workflow?",
                options: [
                  "Information from the held-out Test set accidentally influences training or scaling decisions",
                  "Saving a model with joblib",
                  "Drawing a Matplotlib scatter plot",
                  "Using `random_state=42` in train_test_split",
                ],
                answer: "Information from the held-out Test set accidentally influences training or scaling decisions",
                explain: "Leakage produces deceptively high lab scores that collapse on real unseen production data.",
              },
              {
                type: "matchpairs",
                prompt: "Match each Python library to its primary responsibility:",
                pairs: [
                  ["NumPy", "Fast vectorized arrays & linear algebra"],
                  ["Pandas", "Tabular CSV loading, nulls & groupbys"],
                  ["Matplotlib", "Scatter, histogram & training plots"],
                  ["Scikit-Learn", "Unified preprocessing & ML models"],
                ],
                explain: "Module II establishes this exact 4-library PyData core.",
              },
              {
                type: "truefalse",
                prompt: "Passing `random_state=42` to `train_test_split` makes your train/test partition reproducible across runs.",
                answer: true,
                explain: "Fixed random seeds let teammates and graders reproduce exact experiments.",
              },
              {
                type: "predict",
                prompt: "A dataset has `shape = (1000, 12)` and `train_test_split(..., test_size=0.2)`. How many rows go into `X_train` and `X_test`?",
                stateBox: "1000 total rows · test_size = 0.2 (20%)",
                options: ["800 Train · 200 Test", "200 Train · 800 Test", "1000 Train · 1000 Test", "12 Train · 80 Test"],
                answer: "800 Train · 200 Test",
                explain: "20% of 1000 = 200 held-out test rows; remaining 80% = 800 training rows.",
              },
            ],
          },
        ],
      },
      {
        id: "ml_u2",
        unitNum: 2,
        co: "CO2",
        color: "sky",
        title: "Mod III · Data Preprocessing & Feature Engineering",
        subtitle: "Missing Imputation, One-Hot Encoding & Normalization vs Standardization",
        quip: "Trees love raw scales; KNN & GD need Scaling!",
        guidebook: {
          overview:
            "Real datasets arrive messy with missing blanks, string categories, and wildly mismatched scales (`Salary = 80,000` vs `Rooms = 3`). Module III fixes missing data (`SimpleImputer`), encodes text safely (`OneHotEncoder` vs Label/Ordinal), and explains Min-Max Normalization vs Z-Score Standardization inside `Pipeline`s.",
          keyPoints: [
            "Missing Data Imputation: Mean works on symmetric numeric data; Median resists extreme outliers; Most-Frequent (`mode`) works on text categories.",
            "Categorical Encoding trap: Never assign arbitrary integers `Delhi=1, Mumbai=2, Pune=3` to unordered cities — models assume Pune > Delhi! Use `OneHotEncoder` instead.",
            "Min-Max Normalization `[0, 1]`: `(x - min) / (max - min)`. Preserves bounds cleanly; sensitive to outliers.",
            "Z-Score Standardization (`StandardScaler`): `(x - mean) / std` -> mean `0`, std `1`. Required for Distance (KNN/KMeans), PCA, and Gradient Descent!",
          ],
          blueprintLabel: "Zero-Leakage Sklearn Preprocessing Pipeline",
          blueprintCode: `from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

num_pipe = Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())])
cat_pipe = Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("ohe", OneHotEncoder(handle_unknown="ignore"))])
prep = ColumnTransformer([("num", num_pipe, ["age", "income"]), ("cat", cat_pipe, ["city"])])`,
          comparisonTable: {
            headers: ["Technique / Formula", "Formula", "Best When"],
            rows: [
              ["SimpleImputer(median)", "Replace NaN w/ train median", "Skewed numeric columns with outliers"],
              ["OneHotEncoder", "Binary 0/1 column per category", "Unordered nominal strings (City, Color)"],
              ["MinMaxScaler", "(x - min) / (max - min)", "Bounded `[0,1]` pixels / neural inputs"],
              ["StandardScaler", "(x - mu) / sigma", "KNN, K-Means, Logistic/Linear GD, PCA, MLP"],
            ],
          },
          labProblems: [
            "Clean a messy Titanic/Housing dataset combining `SimpleImputer`, `OneHotEncoder`, and `StandardScaler` inside `ColumnTransformer`.",
          ],
          certificates: [
            { title: "Data Cleaning & Pipelines", provider: "Kaggle Intermediate ML", hours: "4h", note: "Free Cert Module" },
          ],
          references: [
            { label: "Sklearn Preprocessing Docs", url: "https://scikit-learn.org/stable/modules/preprocessing.html" },
          ],
        },
        lessons: [
          {
            id: "ml_u2_l1",
            title: "Handling Missing Values Safely (Imputation)",
            subtitle: "Mean, Median & Mode strategies inside leakage-free Pipelines",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "scaling",
            keyIdea: {
              summary: "Dropping every row with one missing field shrinks data dangerously. `SimpleImputer` fills numeric gaps with Mean/Median and text gaps with Mode — computed from Train data ONLY.",
              invariant: "Use Median instead of Mean when extreme millionaire outliers skew a column.",
              time: "Preserves samples",
              space: "Mean / Median / Mode",
            },
            fromScratch: {
              title: "Why Dropping Missing Rows Hurts & How Imputation Works",
              badge: "Module III · CO2",
              cards: [
                mkStory(
                  "Outlier Trap",
                  "Mean Gets Hijacked by Outliers · Median Stays Calm",
                  "Imagine salaries `[30k, 35k, 40k, NaN, 10_000_000]`. Mean spikes above 2M! Median picks the calm middle `37.5k` safely.",
                  {
                    type: "compare",
                    left: { label: "Mean Imputation", value: "Sensitive to Outliers", sub: "Best when numeric bell-curve is clean" },
                    right: { label: "Median Imputation", value: "Outlier-Resistant", sub: "Best for skewed salary, price & wait times" },
                    caption: "And remember: compute the median ONLY on `X_train`, never the full CSV!",
                  },
                  "For string categories like City or Plan Tier, fill blanks with `most_frequent` (mode) or a new `'Missing'` token."
                ),
                mkSteps(
                  "Pick an Imputation Strategy",
                  [
                    "Check how many % rows lack values in each column.",
                    "Pick `median` for skewed numbers or `most_frequent` for categories.",
                    "Wrap inside `Pipeline` so `.fit()` learns values strictly on Train.",
                  ],
                  {
                    prompt: "An `income` column has 5% blanks and 3 billionaires skewing the average. Which strategy resists those outliers?",
                    options: [
                      'SimpleImputer(strategy="median")',
                      'SimpleImputer(strategy="constant", fill_value=99999999)',
                      "Multiply everything by zero",
                    ],
                    answer: 'SimpleImputer(strategy="median")',
                  }
                ),
                mkCode(
                  "Safe Sklearn Imputation Trace",
                  "Read how `Pipeline` protects `X_test` from training-set stats leakage:",
                  [
                    ['imp = SimpleImputer(strategy="median")', "Choose outlier-safe midpoint"],
                    ["X_train_clean = imp.fit_transform(X_train)  # Learns train median", "Stores train statistics internally"],
                    ["X_test_clean  = imp.transform(X_test)       # Reuses train median", "Never peeks at X_test values!"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Why must you compute imputation medians on `X_train` BEFORE filling blanks in `X_test`?",
                options: [
                  "Computing medians across the full dataset leaks test distribution signals into training evaluation",
                  "Pandas refuses to compute median on X_train",
                  "It deletes missing rows",
                  "To make X_test larger than X_train",
                ],
                answer: "Computing medians across the full dataset leaks test distribution signals into training evaluation",
                explain: "Every preprocessing parameter learned from data (mean, median, vocab) must be fit exclusively on Train folds.",
              },
              {
                type: "fillblank",
                prompt: "Fill the Sklearn strategy parameter for filling missing text categories like `Embarked` (`S`, `C`, `Q`):",
                codeBefore: 'cat_imp = SimpleImputer(strategy="',
                codeAfter: '")',
                options: ["most_frequent", "square_root", "eigen", "sigmoid"],
                answer: "most_frequent",
                explain: "`most_frequent` (mode) works cleanly on string/categorical features where mathematical means don't exist.",
              },
              {
                type: "truefalse",
                prompt: "If 15 columns each miss just 3% random values in different rows, running `df.dropna()` can wipe out almost half your dataset.",
                answer: true,
                explain: "Row-wise deletion compounds across many features; imputation retains valuable signal.",
              },
            ],
          },
          {
            id: "ml_u2_l2",
            title: "Categorical Encoding (One-Hot vs Ordinal)",
            subtitle: "Converting text labels to numbers without fake ordering",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "scaling",
            keyIdea: {
              summary: "Models only compute numbers, not raw words. Use `OrdinalEncoder` when categories carry natural order (`Small < Medium < Large`), and `OneHotEncoder` for unordered categories (`Red, Green, Blue`).",
              invariant: "Never label-encode unordered cities (`Pune=0, Delhi=1, Goa=2`) — math assumes `Pune + Goa = 2*Delhi`!",
              time: "Clean numeric features",
              space: "k binary columns",
            },
            fromScratch: {
              title: "Why Linear Models Hate Fake Integer Labels",
              badge: "Module III · Encoding",
              cards: [
                mkStory(
                  "No Fake Arithmetic",
                  "One-Hot Turns Text Into Fair 0/1 Switches",
                  "If you code `Red=1, Blue=2, Green=3`, Linear Regression assumes Green is 3x larger than Red! One-Hot gives each color its own equal `0/1` toggle.",
                  {
                    type: "boxes",
                    items: ["Color=Blue", "-> is_Red: 0", "is_Blue: 1", "is_Green: 0"],
                    highlight: [2],
                    caption: "Every category sits equidistant and fair with zero fake magnitude order.",
                  },
                  "Use `handle_unknown='ignore'` in production so unseen test categories never crash your model."
                ),
                mkSteps(
                  "Choose One-Hot vs Ordinal Encoding",
                  [
                    "Check if the text values have true ranking (`Low < Med < High`).",
                    "Use `OrdinalEncoder` for ranked tiers; `OneHotEncoder` for unordered names.",
                    "Enable `handle_unknown='ignore'` to survive new test strings safely.",
                  ],
                  {
                    prompt: "Which feature column should use `OneHotEncoder` rather than integer codes `0, 1, 2, 3`?",
                    options: [
                      'Car_Brand = ["Tata", "Honda", "Toyota", "Hyundai"]',
                      'Shirt_Size = ["S", "M", "L", "XL"]',
                      'Star_Rating = [1, 2, 3, 4, 5]',
                    ],
                    answer: 'Car_Brand = ["Tata", "Honda", "Toyota", "Hyundai"]',
                  }
                ),
                mkCode(
                  "OneHotEncoder Safe Production Flag",
                  "Notice `handle_unknown='ignore'` preventing crashes on rare categories:",
                  [
                    ['enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False)', "Unknown test string -> all zeros"],
                    ['enc.fit_transform([["Delhi"], ["Mumbai"]])', "Learns 2 clean indicator columns"],
                    ['enc.transform([["Kochi"]])  # Returns [[0., 0.]] safely!', "Zero KeyError crash in prod!"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "You replace `City = ['Pune', 'Mumbai', 'Kochi']` with `[0, 1, 2]` and pass it into `LogisticRegression`. What conceptual bug did you create?",
                options: [
                  "False numerical ordering implying Kochi > Mumbai > Pune and fake midpoints",
                  "Python runs out of RAM",
                  "Gradient descent multiplies faster",
                  "Train/Test split stops shuffling",
                ],
                answer: "False numerical ordering implying Kochi > Mumbai > Pune and fake midpoints",
                explain: "Unordered nominal labels require One-Hot dummy columns so weights apply independently per city.",
              },
              {
                type: "matchpairs",
                prompt: "Match each feature column to the right encoding choice:",
                pairs: [
                  ["Color: Red, Blue, Green", "OneHotEncoder"],
                  ["Priority: Low < Medium < High", "OrdinalEncoder (ordered)"],
                  ["Rare unseen city string in Test", 'handle_unknown="ignore"'],
                  ["Binary Pass / Fail flag", "0 / 1 Binary encode"],
                ],
                explain: "Respect whether natural ordering actually exists before picking the encoder.",
              },
              {
                type: "truefalse",
                prompt: "Adding `OneHotEncoder` on a text column with 4 distinct values expands it into up to 4 binary 0/1 indicator columns.",
                answer: true,
                explain: "Each distinct training category receives a binary column (or `k-1` with `drop='first'`).",
              },
            ],
          },
          {
            id: "ml_u2_l3",
            title: "Normalization vs Standardization Scaling",
            subtitle: "MinMax [0, 1] vs Z-Score Mean 0 Std 1 — when each shines",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "scaling",
            keyIdea: {
              summary: "Distance & gradient algorithms (KNN, KMeans, PCA, Logistic/Linear GD, MLP) fail when `Salary` (50,000) swamps `Experience` (2). Min-Max squeezes to `[0, 1]`; `StandardScaler` centers at `mean=0, std=1`. Decision Trees/Random Forests are scale-invariant!",
              invariant: "Never scale target metrics just blindly; remember Trees split thresholds regardless of feature scale.",
              time: "Faster convergence",
              space: "Equal feature weight",
            },
            fromScratch: {
              title: "Why Scale Matters & Min-Max vs StandardScaler",
              badge: "Module III · Feature Scaling",
              cards: [
                mkStory(
                  "Giant vs Ant Distance",
                  "Without Scaling, Salary Bullies Small Features",
                  "In KNN Euclidean distance, a Rs. 5,000 pay gap dominates a 10-year age gap completely! Scaling puts Salary and Age on the exact same fair ruler.",
                  {
                    type: "compare",
                    left: { label: "MinMaxScaler [0..1]", value: "(x - min) / (max - min)", sub: "Exact bounded range [0,1]; squeezed if outlier spikes max" },
                    right: { label: "StandardScaler (Z-score)", value: "(x - mean) / std", sub: "Mean=0, Std=1; handles moderate outliers better" },
                    caption: "Rule of thumb: StandardScaler for PCA/KNN/KMeans/Logistic/MLP; Tree models need zero scaling!",
                  },
                  "Scaling speeds up Gradient Descent convergence because error bowls become circular instead of squashed."
                ),
                mkSteps(
                  "Know When to Scale Features",
                  [
                    "Always scale before KNN, KMeans, SVM, PCA, or Neural Networks.",
                    "Choose `StandardScaler` by default unless you strictly need `[0, 1]` bounds.",
                    "Skip scaling for Decision Trees and Random Forests when not strictly needed.",
                  ],
                  {
                    prompt: "A feature `x = 12` comes from a training column with `mean = 10` and `std = 2`. What is its `StandardScaler` value?",
                    options: ["+1.0", "12.0", "-2.0"],
                    answer: "+1.0",
                  }
                ),
                mkCode(
                  "Manual Z-Score vs Min-Max Numbers",
                  "Trace both formulas on `[10, 20, 30]` (`mean=20, min=10, max=30`):",
                  [
                    ["MinMax(20) = (20 - 10) / (30 - 10) = 10 / 20 = 0.5", "Exact midpoint of [0, 1]"],
                    ["ZScore(20) = (20 - 20) / std       = 0.0", "Mean centers neatly at 0.0"],
                    ["Tree split: if (Salary > 50000) == if (Salary_sc > 0.4)", "Trees care only about sort order!"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "predict",
                prompt: "Training feature `[0, 50, 100]` is transformed by `MinMaxScaler([0, 1])`. What does `25` become?",
                stateBox: "(x - min) / (max - min)   with min=0, max=100",
                options: ["0.25", "25.0", "-0.5", "1.0"],
                answer: "0.25",
                explain: "`(25 - 0) / (100 - 0) = 0.25`.",
              },
              {
                type: "mcq",
                prompt: "Which algorithm family is naturally scale-invariant and works fine even without `StandardScaler`?",
                options: [
                  "Decision Trees & Random Forests",
                  "K-Nearest Neighbors (KNN)",
                  "K-Means Clustering",
                  "Principal Component Analysis (PCA)",
                ],
                answer: "Decision Trees & Random Forests",
                explain: "Tree thresholds test `x <= threshold` monotonically, so linear rescaling doesn't alter split structure; distance/variance/gradient methods DO depend heavily on scale.",
              },
              {
                type: "truefalse",
                prompt: "`StandardScaler` shifts a column's training values to have mean 0 and standard deviation 1.",
                answer: true,
                explain: "Z-score standardization (`(x - mu) / sigma`) centers variance uniformly across numeric columns.",
              },
            ],
          },
          {
            id: "ml_u2_boss",
            title: "CO2 Boss · Feature Engineer",
            subtitle: "Master Imputation, One-Hot, Scaling & ColumnTransformer",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO2 Mastery proves you turn raw, incomplete, mixed-type tables into clean, leakage-free Sklearn Pipelines.",
              invariant: "ColumnTransformer + Pipeline prevents test leakage cleanly.",
              time: "CO2 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Why wrap `SimpleImputer`, `OneHotEncoder`, and `StandardScaler` inside a `sklearn.pipeline.Pipeline`?",
                options: [
                  "Guarantees `.fit()` runs solely on Train during splits/cross-validation, eliminating preprocessing leakage",
                  "Eliminates Python completely",
                  "Converts images into PDFs",
                  "Disables train_test_split",
                ],
                answer: "Guarantees `.fit()` runs solely on Train during splits/cross-validation, eliminating preprocessing leakage",
                explain: "Pipelines automatically scope `.fit_transform` inside CV folds cleanly with zero boilerplate errors.",
              },
              {
                type: "matchpairs",
                prompt: "Match each preprocessing hazard to its Sklearn fix:",
                pairs: [
                  ["Salary outlier skewing mean fill", 'SimpleImputer(strategy="median")'],
                  ["Text colors creating fake 1 < 2 < 3 order", "OneHotEncoder"],
                  ["Unseen category crashing prod predict", 'handle_unknown="ignore"'],
                  ["KM distance dominated by large units", "StandardScaler"],
                ],
                explain: "Each Module III tool patches a distinct real-world CSV trap.",
              },
              {
                type: "truefalse",
                prompt: "Fitting `StandardScaler` on the full dataset BEFORE running `train_test_split` is safe and causes zero leakage.",
                answer: false,
                explain: "Scaling before splitting leaks test-set mean and standard deviation into training!",
              },
              {
                type: "codeblocks",
                prompt: "Order the clean `Pipeline` processing sequence for numeric features with blanks before KNN:",
                tokens: ["1. Split Train & Test first", "2. SimpleImputer(median) on Train", "3. StandardScaler() on Train", "4. Fit KNN & .transform Test"],
                answerTokens: ["1. Split Train & Test first", "2. SimpleImputer(median) on Train", "3. StandardScaler() on Train", "4. Fit KNN & .transform Test"],
                explain: "Always split first, impute second, scale third, model fourth!",
              },
            ],
          },
        ],
      },
      {
        id: "ml_u3",
        unitNum: 3,
        co: "CO3",
        color: "purple",
        title: "Mod IV–V · Supervised Regression & Classification",
        subtitle: "Linear/Poly Regression, MSE, R², Overfitting, Logistic, KNN & Trees",
        quip: "Simple fits steady; deg 10 overfits noise!",
        guidebook: {
          overview:
            "Covers Module IV (Linear Regression, MSE cost function, R², Polynomial Degree 2 vs Degree 4 & Overfitting/Underfitting) and Module V (Logistic Regression sigmoid probabilities, K-Nearest Neighbors `k`, and Decision Trees / Gini / Top Feature Inspection).",
          keyPoints: [
            "Linear Regression: Fits line `y = w*x + b` minimizing Mean Squared Error (`MSE = mean((y - y_hat)^2)`).",
            "Underfitting vs Overfitting: Too simple (`deg 1` on curved data) = High Bias (misses trend). Too complex (`deg 10`) = High Variance (memorizes training noise and flops on Test!).",
            "Logistic Regression: Despite its name, it is a binary Classifier wrapping linear score inside Sigmoid `1 / (1 + e^-z)` to output probability `[0, 1]`.",
            "KNN & Decision Trees: KNN votes by `k` closest scaled neighbors; Decision Trees split features recursively by purity (`Gini / Entropy`) and reveal feature importances directly.",
          ],
          blueprintLabel: "Regression + Classification Comparison in Sklearn",
          blueprintCode: `from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.preprocessing import PolynomialFeatures
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier

# Polynomial degree check: compare Train vs Test MSE!
poly = PolynomialFeatures(degree=2)
reg  = LinearRegression().fit(poly.fit_transform(X_tr), y_tr)
clf  = DecisionTreeClassifier(max_depth=4, random_state=42).fit(X_tr, y_tr_cls)`,
          comparisonTable: {
            headers: ["Model", "Output Type", "Key Hyperparameter / Caution"],
            rows: [
              ["Linear Regression", "Continuous number", "Sensitive to outliers; assumes linear trend"],
              ["Polynomial Reg", "Curved continuous line", "Watch `degree`: >3 risks wild Test overfitting"],
              ["Logistic Regression", "Class probability [0..1]", "Needs linear separability or poly features + scale"],
              ["KNN Classifier", "Majority vote of `k` peers", "`k=1` overfits; MUST scale features first"],
              ["Decision Tree", "Human-readable rules", "Unconstrained depth overfits; cap `max_depth`"],
            ],
          },
          labProblems: [
            "Compare Polynomial Degree 1, Degree 2, and Degree 4 on synthetic data: plot Train MSE vs Test MSE to spot Overfitting.",
            "Train Logistic Regression, KNN, and Decision Tree on Iris/Titanic and inspect `feature_importances_`.",
          ],
          certificates: [
            { title: "Your First ML Model & Underfitting/Overfitting", provider: "Kaggle Intro to ML", hours: "3h", note: "Core Cert" },
          ],
          references: [
            { label: "ISLR (James, Witten, Hastie, Tibshirani)", url: "https://www.statlearning.com/" },
          ],
        },
        lessons: [
          {
            id: "ml_u3_l1",
            title: "Linear Regression, MSE Cost & R²",
            subtitle: "Fitting y = wx + b & understanding error minimization",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "regression",
            keyIdea: {
              summary: "Linear Regression learns slope `w` and intercept `b` to minimize Mean Squared Error (MSE) between predictions and true targets. `R²` checks how much variance the line explains beyond a flat average.",
              invariant: "Squaring residuals punishes huge outlier mistakes heavily and keeps the MSE curve smooth for optimization.",
              time: "Fast closed-form / GD",
              space: "w, b parameters",
            },
            fromScratch: {
              title: "How Linear Regression Draws the Best Line",
              badge: "Module IV · Regression",
              cards: [
                mkStory(
                  "Tightrope Balance",
                  "Minimize Squared Vertical Drops (Residuals)",
                  "Imagine rubber bands pulling a straight ruler toward data dots. Minimizing squared band lengths (MSE) lands the best-fit line cleanly through the trend.",
                  {
                    type: "boxes",
                    items: ["Residual e = y - y_hat", "Square e^2", "Mean = MSE", "Closer R^2 to 1.0"],
                    highlight: [2, 3],
                    caption: "Open the Regression visual lab next to drag `w` and `b` and watch MSE drop live!",
                  },
                  "Always plot residuals too — if errors curve like a U-shape, data isn't purely linear."
                ),
                mkSteps(
                  "Interpret MSE and R² Together",
                  [
                    "Fit `LinearRegression().fit(X_train, y_train)` cleanly.",
                    "Compute MSE or RMSE (`sqrt(MSE)`) on unseen Test data.",
                    "Check `R²`: near `1.0` means strong fit; near `0.0` means flat baseline.",
                  ],
                  {
                    prompt: "Why does MSE square each error `(y - y_hat)^2` instead of just summing `y - y_hat`?",
                    options: [
                      "So positive and negative errors never cancel to zero, and big misses stand out",
                      "To make errors negative",
                      "Because Python cannot add decimals",
                    ],
                    answer: "So positive and negative errors never cancel to zero, and big misses stand out",
                  }
                ),
                mkCode(
                  "Sklearn Linear Regression in 5 Lines",
                  "Inspect prediction + MSE & R² scoring:",
                  [
                    ["model = LinearRegression().fit(X_train, y_train)", "Learns slope coef_ & intercept_"],
                    ["preds = model.predict(X_test)", "Predicts unseen test prices"],
                    ["mse = mean_squared_error(y_test, preds)", "Lower MSE = tighter predictions"],
                    ["r2  = model.score(X_test, y_test)", "Proportion of variance explained (max 1.0)"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "predict",
                prompt: "Line is `y_hat = 10x + 5`. Actual points are `(1, 17)` and `(2, 23)`. What is the Mean Squared Error (MSE)?",
                stateBox: "At x=1: y_hat=15 (err=2) · At x=2: y_hat=25 (err=-2)",
                options: ["4.0", "0.0", "8.0", "16.0"],
                answer: "4.0",
                explain: "Squared errors are `2^2 = 4` and `(-2)^2 = 4`; Mean = `(4 + 4) / 2 = 4.0`.",
              },
              {
                type: "mcq",
                prompt: "What does `R² = 0.0` tell you about your Linear Regression model on Test data?",
                options: [
                  "The model predicts no better than always guessing the flat mean of y",
                  "The model achieved 100% perfection",
                  "There are zero missing rows",
                  "The computer turned off",
                ],
                answer: "The model predicts no better than always guessing the flat mean of y",
                explain: "R² compares model MSE against predicting constant `y_mean` (and negative R² means worse than the mean!).",
              },
              {
                type: "truefalse",
                prompt: "RMSE (`sqrt(MSE)`) expresses prediction error back in the original target units (e.g. INR or USD) rather than squared units.",
                answer: true,
                explain: "Square-rooting MSE restores interpretable target units while preserving MSE's penalty behavior.",
              },
            ],
          },
          {
            id: "ml_u3_l2",
            title: "Polynomial Degree 2 vs 4 & Overfitting",
            subtitle: "Bias-Variance tradeoff & spotting memorization",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "regression",
            keyIdea: {
              summary: "Polynomial features fit curves cleanly (`deg 2` captures U-shapes). Pushing degree too high (`deg 4` or `12` on sparse data) lets the curve wiggle through every noisy training dot — crushing Train MSE while Test MSE explodes (Overfitting).",
              invariant: "Near-0 Train error + terrible Test error = Overfitting (High Variance).",
              time: "Compare Train vs Test",
              space: "Bias vs Variance",
            },
            fromScratch: {
              title: "Underfitting (Too Rigid) vs Overfitting (Too Wiggly)",
              badge: "Module IV · Bias-Variance",
              cards: [
                mkStory(
                  "Goldilocks Curve",
                  "A Straight Stick Misses Curves; A Noodle Memorizes Noise",
                  "Imagine fitting student height vs age up to age 25: a line (deg 1) underfits. A smooth curve (deg 2/3) generalizes cleanly. A wild deg 12 curve zigzags at every bump and bombs new students.",
                  {
                    type: "compare",
                    left: { label: "Underfitting (High Bias)", value: "Train Err HIGH · Test Err HIGH", sub: "Model too simple (e.g. deg 1 on parabola)" },
                    right: { label: "Overfitting (High Variance)", value: "Train Err ~0 · Test Err HIGH", sub: "Memorized training noise (e.g. wild deg 10)" },
                    caption: "Goldilocks Degree 2–3 hits low Train AND low Test error together.",
                  },
                  "Never pick a model solely by Training Score — always compare against Validation/Test Score."
                ),
                mkSteps(
                  "Fix Overfitting When You Spot It",
                  [
                    "Reduce model complexity (lower polynomial degree or tree `max_depth`).",
                    "Collect more clean diverse training examples.",
                    "Apply Regularization (`Ridge` L2 / `Lasso` L1) to shrink huge weights.",
                  ],
                  {
                    prompt: "Degree 2 gets Train MSE=3.1, Test MSE=3.4. Degree 8 gets Train MSE=0.02, Test MSE=48.9. Which ships?",
                    options: [
                      "Degree 2 — low Test error proves it generalizes cleanly",
                      "Degree 8 — Train error 0.02 is smaller!",
                      "Degree 50 — maximize wiggle",
                    ],
                    answer: "Degree 2 — low Test error proves it generalizes cleanly",
                  }
                ),
                mkCode(
                  "Compare Degree 2 vs Degree 4 Overfit Signature",
                  "Notice how PolynomialFeatures explodes curve parameters fast:",
                  [
                    ["poly2 = PolynomialFeatures(degree=2)  # Captures smooth curve safely", "Low bias + low variance"],
                    ["poly9 = PolynomialFeatures(degree=9)  # High variance wiggles", "Test error spikes out of bounds!"],
                    ["Ridge(alpha=1.0)                      # Shrinks large weights via L2", "Regularizes noisy curves smoothly"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "predict",
                prompt: "Decision Tree `max_depth=None` gives 100% Train Accuracy and 64% Test Accuracy. `max_depth=4` gives 89% Train and 87% Test. Diagnosis?",
                stateBox: "Unbounded depth: 100% Train vs 64% Test -> 36% generalization gap!",
                options: [
                  "Unbounded tree OVERFIT training noise; `max_depth=4` generalizes best",
                  "Unbounded tree UNDERFIT the data",
                  "Dataset has zero features",
                  "You must train for fewer test rows",
                ],
                answer: "Unbounded tree OVERFIT training noise; `max_depth=4` generalizes best",
                explain: "Huge gap between perfect training accuracy and weak test accuracy signals Overfitting.",
              },
              {
                type: "mcq",
                prompt: "What happens if a model suffers from High Bias (Underfitting)?",
                options: [
                  "Both Training error and Test error stay unacceptably high because the model is too simple",
                  "Training error is 0.00% while Test error is huge",
                  "It only runs on GPUs",
                  "It over-memorized every outlier",
                ],
                answer: "Both Training error and Test error stay unacceptably high because the model is too simple",
                explain: "Underfitting fails to learn even the training signal — add better features or capacity.",
              },
              {
                type: "truefalse",
                prompt: "Adding L2 Regularization (Ridge) penalizes huge polynomial coefficients to calm Overfitting.",
                answer: true,
                explain: "Penalty term `alpha * sum(w^2)` discourages extreme weights fitting random noise.",
              },
            ],
          },
          {
            id: "ml_u3_l3",
            title: "Logistic Regression, KNN & Decision Trees",
            subtitle: "Binary probabilities, distance voting & explainable tree splits",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "metrics",
            keyIdea: {
              summary: "Logistic Regression maps scores through the Sigmoid curve to output class probability `[0, 1]`. KNN classifies by distance vote of `k` nearest scaled neighbors. Decision Trees ask sequential yes/no splits ranked by Gini Impurity and expose top feature importances.",
              invariant: "Never use plain Linear Regression `[-\u221e, +\u221e]` for binary classification — use Sigmoid!",
              time: "Compare 3 core classifiers",
              space: "Linear vs Local vs Tree",
            },
            fromScratch: {
              title: "Three Classic Classifiers Under the Microscope",
              badge: "Module V · Classification",
              cards: [
                mkStory(
                  "3 Different Ways to Decide Yes / No",
                  "Draw a Border, Ask Neighbors, or Play 20 Questions",
                  "Logistic Regression draws one smooth dividing boundary. KNN asks its `k` closest neighbors. A Decision Tree plays '20 Questions' splitting the most informative feature first.",
                  {
                    type: "boxes",
                    items: ["Logistic (Sigmoid)", "KNN (k Neighbors)", "Tree (If-Else Splits)"],
                    highlight: [0, 2],
                    pointers: { 0: "P(y=1) in [0..1]", 1: "Needs Scaling!", 2: "feature_importances_" },
                    caption: "Trees give crisp readable feature importances directly out of the box.",
                  },
                  "Watch `k` in KNN: `k=1` creates jagged noisy boundaries; `k=N` predicts only the majority class."
                ),
                mkSteps(
                  "Pick Classifier Guardrails",
                  [
                    "Squash Logistic Regression outputs using `sigmoid(z) = 1 / (1 + e^-z)`.",
                    "Scale numeric columns BEFORE running KNN so big units don't dominate.",
                    "Inspect `tree.feature_importances_` and limit `max_depth` against overfit.",
                  ],
                  {
                    prompt: "Why does `LogisticRegression` apply the Sigmoid function to linear score `z = w·x + b`?",
                    options: [
                      "To map any real number `(-inf, +inf)` cleanly into a probability between `0` and `1`",
                      "To sort training rows alphabetically",
                      "To compute K-Means cluster centers",
                    ],
                    answer: "To map any real number `(-inf, +inf)` cleanly into a probability between `0` and `1`",
                  }
                ),
                mkCode(
                  "Train & Compare Top Classifier Features",
                  "Compare all three Sklearn classifiers side-by-side:",
                  [
                    ["log = LogisticRegression().fit(X_tr_sc, y_tr)  # .predict_proba(X)", "Outputs smooth [0..1] probabilities"],
                    ["knn = KNeighborsClassifier(n_neighbors=5).fit(X_tr_sc, y_tr)", "Votes across 5 closest scaled points"],
                    ["dt  = DecisionTreeClassifier(max_depth=4).fit(X_tr, y_tr)", "Splits pure leaves via Gini impurity"],
                    ["dt.feature_importances_  # Ranks top splitting columns!", "Answers: Which feature drove decisions?"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Using `k = 1` in K-Nearest Neighbors (`KNeighborsClassifier(n_neighbors=1)`) causes what risk?",
                options: [
                  "Severe Overfitting — every noisy mislabeled training dot creates a tiny wrong island",
                  "Massive Underfitting predicting a single constant",
                  "Zero training accuracy",
                  "Removal of Sigmoid curves",
                ],
                answer: "Severe Overfitting — every noisy mislabeled training dot creates a tiny wrong island",
                explain: "Small `k` (like `k=1`) follows noise strictly; tuning odd `k` via cross-validation smooths boundaries.",
              },
              {
                type: "matchpairs",
                prompt: "Match each classifier property to the right algorithm:",
                pairs: [
                  ["Sigmoid outputs P(y=1) in (0,1)", "Logistic Regression"],
                  ["Sensitive to unscaled feature units", "KNN"],
                  ["Splits nodes via Gini / Entropy + readable rules", "Decision Tree"],
                  ["Lower `max_depth` prevents leaf memorization", "Tree Regularization"],
                ],
                explain: "Knowing each family's geometry lets you pick baselines fast.",
              },
              {
                type: "truefalse",
                prompt: "Logistic Regression is primarily a Classification algorithm despite having 'Regression' in its name.",
                answer: true,
                explain: "It regresses log-odds linearly and squashes via sigmoid into class probabilities.",
              },
            ],
          },
          {
            id: "ml_u3_boss",
            title: "CO3 Boss · Supervised Predictor",
            subtitle: "Solve MSE, Poly Overfitting, Logistic, KNN & Decision Trees",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO3 Mastery proves you train Regression & Classification models, diagnose Bias vs Variance, and interpret feature importances.",
              invariant: "Never trust Train error alone; balance complexity cleanly.",
              time: "CO3 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "If Logistic Regression gives `predict_proba = [0.22, 0.78]` at threshold 0.5, which class gets predicted?",
                options: ["Class 1 (78% probability)", "Class 0 (22%)", "Error exception", "Mean 0.5"],
                answer: "Class 1 (78% probability)",
                explain: "`0.78 >= 0.5` -> Class 1! And adjusting threshold (e.g. `0.3` for cancer recall) tunes sensitivity.",
              },
              {
                type: "fillblank",
                prompt: "Complete the pure Gini Impurity score when a tree leaf node holds 100% single-class samples:",
                codeBefore: "When all samples in a leaf belong to Class 1 (0% mixed), Gini Impurity = ",
                codeAfter: "",
                options: ["0.0", "1.0", "100", "-1"],
                answer: "0.0",
                explain: "`1 - (1.0^2 + 0.0^2) = 0.0` (completely pure node).",
              },
              {
                type: "truefalse",
                prompt: "Polynomial degree 4 can easily overfit noisy small regression datasets compared to degree 2.",
                answer: true,
                explain: "Extra polynomial curvature tracks training noise closely when sample count is modest.",
              },
              {
                type: "matchpairs",
                prompt: "Match each diagnostic clue to the action you should take:",
                pairs: [
                  ["Train Error LOW, Test Error HIGH", "Overfitting -> Simplify or Regularize"],
                  ["Train Error HIGH, Test Error HIGH", "Underfitting -> Add features/degree"],
                  ["KNN predicts wildly wrong", "Check StandardScaler was applied!"],
                  ["Want ranked explanatory features", "Inspect Tree feature_importances_"],
                ],
                explain: "Fast accurate model diagnosis saves hours of blind parameter tweaking.",
              },
            ],
          },
        ],
      },
      {
        id: "ml_u4",
        unitNum: 4,
        co: "CO4",
        color: "amber",
        title: "Mod VI–VII · Model Evaluation & Clustering",
        subtitle: "k-Fold CV, Confusion Matrix, Precision/Recall/F1, K-Means & Elbow",
        quip: "Precision checks false alarms; Recall catches misses!",
        guidebook: {
          overview:
            "Covers Module VI (Train/Test split, k-Fold Cross-Validation `mean ± std`, Confusion Matrix `TP/FP/FN/TN`, Accuracy vs Precision vs Recall vs F1) and Module VII (Unsupervised Learning with K-Means Clustering, Elbow Method WCSS/inertia, and Hierarchical Clustering dendrograms).",
          keyPoints: [
            "k-Fold Cross-Validation: Splits training data into `k` folds (e.g. `k=5`), training `k` times and reporting `mean ± std` instead of gambling on one lucky split.",
            "Confusion Matrix Metrics: Precision = `TP/(TP+FP)` (accuracy of positive alarms); Recall = `TP/(TP+FN)` (fraction of real positives caught); F1 = Harmonic Mean.",
            "K-Means Clustering: Randomly seeds `k` centroids -> Assign nearest points -> Update centroid means -> Repeat until convergence. Always scale features first!",
            "Elbow Method & Hierarchical: Plot Inertia vs `k` to pick the bend (`elbow`) for K-Means; Hierarchical builds a tree (`Dendrogram`) needing no upfront `k`.",
          ],
          blueprintLabel: "k-Fold CV, Classification Report & K-Means Elbow",
          blueprintCode: `from sklearn.model_selection import cross_val_score
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.cluster import KMeans

scores = cross_val_score(clf, X_train, y_train, cv=5, scoring="f1")
print(f"F1 Mean={scores.mean():.3f} +/- {scores.std():.3f}")

inertias = [KMeans(n_clusters=k, n_init="auto").fit(X_sc).inertia_ for k in range(1, 8)]`,
          comparisonTable: {
            headers: ["Metric / Algo", "Formula / Purpose", "When Most Critical"],
            rows: [
              ["k-Fold CV (`cv=5`)", "Mean ± Std across k folds", "Avoid lucky split; tune hyperparameters"],
              ["Precision", "TP / (TP + FP)", "Spam filter / courtroom (hate false positives!)"],
              ["Recall (Sensitivity)", "TP / (TP + FN)", "Cancer / Fraud detection (hate missed cases!)"],
              ["F1 Score", "2 * (P * R) / (P + R)", "Imbalanced classes needing both P & R"],
              ["K-Means + Elbow", "Minimize within-cluster SSE", "Fast customer segments (`k` chosen at elbow bend)"],
            ],
          },
          labProblems: [
            "Evaluate binary fraud models with 5-Fold CV + Confusion Matrix and select `k` on Mall Customers using the K-Means Elbow Curve.",
          ],
          certificates: [
            { title: "Cross-Validation & Model Validation", provider: "Kaggle Intermediate ML", hours: "4h", note: "CV Cert Module" },
          ],
          references: [
            { label: "Sklearn Model Evaluation Docs", url: "https://scikit-learn.org/stable/modules/model_evaluation.html" },
          ],
        },
        lessons: [
          {
            id: "ml_u4_l1",
            title: "Train/Test Split & k-Fold Cross-Validation",
            subtitle: "Measuring mean ± std reliability instead of one lucky split",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "pipeline",
            keyIdea: {
              summary: "One fixed train/test split can get lucky or unlucky on small datasets. k-Fold Cross-Validation rotates `k` validation slices cleanly to output stable `mean ± std` performance while locking Test away for final check.",
              invariant: "High std across folds warns your model is unstable across subsets!",
              time: "kx training runs",
              space: "Mean ± Std reliability",
            },
            fromScratch: {
              title: "Why k-Fold Cross-Validation Beats One Split",
              badge: "Module VI · CO4",
              cards: [
                mkStory(
                  "5 Exam Papers",
                  "One Lucky Split Lies — 5 Rotating Folds Tell Truth",
                  "Testing on one 20% slice might happen to land all easy examples. 5-Fold CV lets every single chunk serve as Validation once, then averages all 5 scores.",
                  {
                    type: "boxes",
                    items: ["Fold 1 [Val]", "Fold 2 [Train]", "Fold 3 [Train]", "Fold 4 [Train]", "Fold 5 [Train]"],
                    highlight: [0],
                    caption: "Fold 1 rotates through 1 -> 2 -> 3 -> 4 -> 5, returning 5 independent validation scores.",
                  },
                  "Use `StratifiedKFold` on imbalanced Classification so every fold keeps identical class percentages!"
                ),
                mkSteps(
                  "Run Reliable Model Selection",
                  [
                    "Split off a final locked Test set first before any CV tuning.",
                    "Pass a full `Pipeline` into `cross_val_score(..., cv=5)`.",
                    "Compare BOTH mean score AND standard deviation (`± std`).",
                  ],
                  {
                    prompt: "Model A has 5-Fold Accuracy `0.85 ± 0.01`; Model B has `0.86 ± 0.14`. Why might engineers prefer Model A?",
                    options: [
                      "Tiny ± 0.01 std proves consistent stability across unseen subsets",
                      "0.14 variance means Model B is zero-variance",
                      "Smaller std slows inference",
                    ],
                    answer: "Tiny ± 0.01 std proves consistent stability across unseen subsets",
                  }
                ),
                mkCode(
                  "Cross-Validation Inside Pipeline",
                  "Notice why placing Scaler INSIDE `Pipeline` matters during `cv=5`:",
                  [
                    ["pipe = Pipeline([('sc', StandardScaler()), ('clf', KNeighborsClassifier())])", "Scales cleanly per fold!"],
                    ["scores = cross_val_score(pipe, X_train, y_train, cv=5)", "5 separate fit/eval runs"],
                    ['print(f"{scores.mean():.3f} +/- {scores.std():.3f}")', "Reports honest mean and stability"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "In 5-Fold Cross-Validation on 500 training rows, how many rows validate each fold iteration and how many train it?",
                options: [
                  "100 validate (20%), 400 train (80%) per fold",
                  "500 validate, 0 train",
                  "5 validate, 495 train",
                  "250 validate, 250 train",
                ],
                answer: "100 validate (20%), 400 train (80%) per fold",
                explain: "1/5 of 500 = 100 validation rows rotated cleanly across 5 iterations.",
              },
              {
                type: "truefalse",
                prompt: "Using `StratifiedKFold` ensures rare positive labels appear in every fold in the same proportion as the full training set.",
                answer: true,
                explain: "Stratification prevents an imbalanced fold from receiving zero minority positive cases.",
              },
              {
                type: "fillblank",
                prompt: "Complete the Sklearn cross-validation score call:",
                codeBefore: "scores = ",
                codeAfter: "(pipe, X_train, y_train, cv=5)",
                options: ["cross_val_score", "train_once", "confusion_split", "pca_transform"],
                answer: "cross_val_score",
                explain: "`cross_val_score` evaluates an estimator or Pipeline across `cv` stratified folds automatically.",
              },
            ],
          },
          {
            id: "ml_u4_l2",
            title: "Confusion Matrix, Precision, Recall & F1",
            subtitle: "Choosing the right metric when false alarms vs misses hurt differently",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "metrics",
            keyIdea: {
              summary: "A Confusion Matrix breaks predictions into TP, FP, TN, and FN. Precision (`TP/(TP+FP)`) curbs False Alarms; Recall (`TP/(TP+FN)`) prevents Missed Positives; F1 balances both via Harmonic Mean.",
              invariant: "Medical/Fraud detection prioritizes Recall; Spam filtering prioritizes Precision!",
              time: "Metric fits business cost",
              space: "2x2 Confusion Matrix",
            },
            fromScratch: {
              title: "Understanding TP, FP, FN, Precision & Recall",
              badge: "Module VI · Metrics",
              cards: [
                mkStory(
                  "Smoke Alarm vs Cancer Test",
                  "False Positive (Fire Drill) vs False Negative (Missed Danger)",
                  "Precision asks: 'When my alarm rings, how often was it actually real?' Recall asks: 'Out of all real positives out there, how many did my alarm catch?'",
                  {
                    type: "compare",
                    left: { label: "High Precision Focus", value: "TP / (TP + FP)", sub: "Minimize False Alarms (Important email marked Spam!)" },
                    right: { label: "High Recall Focus", value: "TP / (TP + FN)", sub: "Minimize Missed Cases (Missed Cancer / Credit Fraud!)" },
                    caption: "Raising classification threshold raises Precision but lowers Recall — use F1 when both matter.",
                  },
                  "Always check the 2×2 Confusion Matrix on imbalanced datasets before trusting headline Accuracy."
                ),
                mkSteps(
                  "Read Any 2×2 Confusion Matrix",
                  [
                    "Locate True Positives (TP) where Predicted=1 and Actual=1.",
                    "Compute Precision (`TP / Predicted Pos`) and Recall (`TP / Actual Pos`).",
                    "Take Harmonic Mean `2*P*R / (P+R)` to penalize weak extreme ratios.",
                  ],
                  {
                    prompt: "TP=40, FP=10, FN=0. What is Precision and Recall?",
                    options: [
                      "Precision = 40/50 (0.80) · Recall = 40/40 (1.00)",
                      "Precision = 1.00 · Recall = 0.50",
                      "Precision = 0.20 · Recall = 0.80",
                    ],
                    answer: "Precision = 40/50 (0.80) · Recall = 40/40 (1.00)",
                  }
                ),
                mkCode(
                  "F1 Harmonic Mean Trap Check",
                  "See why F1 punishes cheating (`Precision=1.0, Recall=0.01`):",
                  [
                    ["Arithmetic Mean(1.0, 0.01) = 0.505  // Misleadingly high!", "Simple average hides disaster!"],
                    ["F1 = 2 * (1.0 * 0.01) / (1.01) = 0.0198  // Honest collapse!", "Harmonic mean enforces BOTH P & R"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "predict",
                prompt: "A cancer test produces `TP = 80, FN = 20, FP = 10, TN = 890`. What is its Recall (`TP / (TP + FN)`)?",
                stateBox: "Actual Positives = TP + FN = 80 + 20 = 100",
                options: ["0.80 (80%)", "0.89 (89%)", "0.97 (97%)", "0.10 (10%)"],
                answer: "0.80 (80%)",
                explain: "Out of 100 actual cancer patients, it caught 80 (`80 / 100 = 0.80`), missing 20 FN.",
              },
              {
                type: "mcq",
                prompt: "Which metric should an emergency Cancer Screening classifier optimize FIRST so sick patients aren't falsely sent home healthy?",
                options: ["Recall (Sensitivity)", "Spam count", "Training speed", "RMSE"],
                answer: "Recall (Sensitivity)",
                explain: "Minimizing False Negatives (missed disease) directly corresponds to maximizing Recall.",
              },
              {
                type: "truefalse",
                prompt: "If a fraud dataset has 99% legitimate and 1% fraud rows, a trivial classifier outputting 'Legitimate' always scores 99% Accuracy yet 0.00 Recall on fraud.",
                answer: true,
                explain: "That exact accuracy paradox explains why Confusion Matrices and Precision/Recall/F1 are essential.",
              },
            ],
          },
          {
            id: "ml_u4_l3",
            title: "K-Means, Elbow Method & Hierarchical Clustering",
            subtitle: "Centroid iterations, inertia bends & dendrogram merges",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "kmeans",
            keyIdea: {
              summary: "K-Means repeats Assign-to-Centroid and Move-Centroid-to-Mean until cluster inertia stabilizes. Pick `k` using the Elbow Method bend. Hierarchical Clustering merges closest points bottom-up into a Dendrogram without preset `k`.",
              invariant: "Always apply `StandardScaler` before K-Means/Hierarchical — distance defines clusters!",
              time: "Iterative Lloyd steps",
              space: "k centroids / dendrogram",
            },
            fromScratch: {
              title: "How K-Means & Elbow Method Group Unlabeled Data",
              badge: "Module VII · Unsupervised",
              cards: [
                mkStory(
                  "Campfire Gathering",
                  "Pick k Centers -> Claim Nearest Points -> Re-Center",
                  "K-Means drops `k` flags on a scaled scatter plot. Points join their closest flag, then every flag walks to the average middle of its crowd until nobody moves.",
                  {
                    type: "arrows",
                    nodes: ["1. Init k Centroids", "2. Assign Nearest", "3. Recompute Means", "4. Stop When Stable"],
                    loopTo: 1,
                    caption: "Steps 2 & 3 repeat until cluster centroids stop shifting!",
                  },
                  "Use `Elbow Plot` (Inertia vs `k`) where steep drop bends flat — `k = N` always reaches Inertia 0, which is useless!"
                ),
                mkSteps(
                  "Compare K-Means vs Hierarchical",
                  [
                    "Scale features first so large columns do not warp Euclidean radius.",
                    "Test `k = 1..8` and inspect the Elbow bend in WCSS Inertia.",
                    "Use Agglomerative Hierarchical Dendrograms when you want tree levels without guessing `k` first.",
                  ],
                  {
                    prompt: "Why don't we simply pick the largest `k = number_of_points` where K-Means Inertia reaches 0.0?",
                    options: [
                      "Putting every point in its own solo cluster yields useless zero compression",
                      "Python throws ZeroDivisionError",
                      "Hierarchical clustering bans k > 1",
                    ],
                    answer: "Putting every point in its own solo cluster yields useless zero compression",
                  }
                ),
                mkCode(
                  "Inspect K-Means Loop Metrics",
                  "Read how inertia and cluster assignments work in Sklearn:",
                  [
                    ["km = KMeans(n_clusters=3, init='k-means++', n_init='auto')", "Smart centroid seeding avoids bad local minima"],
                    ["labels = km.fit_predict(X_scaled)", "Assigns cluster ID 0, 1, or 2 per customer"],
                    ["km.inertia_  # Sum squared distances to centroids (WCSS)", "Plot across k=1..8 -> find Elbow bend"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "What happens inside Step 2 ('Update') of each K-Means iteration after points are assigned to clusters?",
                options: [
                  "Each centroid moves to the arithmetic mean position of all points currently in its cluster",
                  "All clusters merge into one",
                  "Labels are converted to strings",
                  "Decision trees prune leaves",
                ],
                answer: "Each centroid moves to the arithmetic mean position of all points currently in its cluster",
                explain: "Re-centering each centroid to its cluster mean minimizes within-cluster squared distance.",
              },
              {
                type: "matchpairs",
                prompt: "Match each Unsupervised Clustering tool to its role:",
                pairs: [
                  ["Elbow Method", "Pick `k` where Inertia drop bends sharply flat"],
                  ["k-means++ init", "Spreads starting centroids to prevent poor clustering"],
                  ["Dendrogram Tree", "Visualizes bottom-up Hierarchical merges"],
                  ["StandardScaler", "Prevents large units from biasing cluster distances"],
                ],
                explain: "Clustering quality depends critically on proper scaling and `k` validation.",
              },
              {
                type: "truefalse",
                prompt: "Agglomerative Hierarchical Clustering requires specifying exact `k` before building the merge tree (Dendrogram).",
                answer: false,
                explain: "You build the full merge Dendrogram first, then slice horizontally at your chosen height/cluster count.",
              },
            ],
          },
          {
            id: "ml_u4_boss",
            title: "CO4 Boss · Evaluator & Clusterer",
            subtitle: "Master CV stability, Precision/Recall/F1 & K-Means clustering",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO4 Mastery proves you validate classifiers with rigor on imbalanced metrics and group unlabeled datasets reliably.",
              invariant: "Match metric to error cost; scale before clustering.",
              time: "CO4 Gate",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "predict",
                prompt: "An email spam filter sends 0 real job offers to Spam (`FP=0`) and catches 60 of 100 spams (`TP=60, FN=40`). What is Precision vs Recall?",
                stateBox: "Precision = TP/(TP+FP) · Recall = TP/(TP+FN)",
                options: [
                  "Precision = 1.00 · Recall = 0.60",
                  "Precision = 0.60 · Recall = 1.00",
                  "Precision = 0.40 · Recall = 0.60",
                  "Both 0.50",
                ],
                answer: "Precision = 1.00 · Recall = 0.60",
                explain: "Zero false alarms means 100% Precision (`60/60`); catching 60 of 100 real spams means 60% Recall.",
              },
              {
                type: "mcq",
                prompt: "Inertia drops sharply from `k=1 -> 2 -> 3` (1200 -> 520 -> 190), then barely bends `k=3 -> 4 -> 5` (190 -> 175 -> 164). Which `k` does the Elbow Method indicate?",
                options: ["k = 3", "k = 1", "k = 50", "k = 0"],
                answer: "k = 3",
                explain: "Beyond `k = 3`, adding clusters mostly fragments cohesive clusters with diminishing returns.",
              },
              {
                type: "truefalse",
                prompt: "Cross-validation should wrap scalers inside a `Pipeline` rather than scaling before CV splits.",
                answer: true,
                explain: "Per-fold fitting prevents held-out validation fold averages from leaking into training.",
              },
              {
                type: "fillblank",
                prompt: "Complete the metric combining Precision and Recall evenly for imbalanced problems:",
                codeBefore: "The harmonic mean balancing Precision and Recall is the ",
                codeAfter: " score.",
                options: ["F1", "R2", "MSE", "KLOC"],
                answer: "F1",
                explain: "F1 score stays high only when both Precision and Recall perform strongly together.",
              },
            ],
          },
        ],
      },
      {
        id: "ml_u5",
        unitNum: 5,
        co: "CO5",
        color: "teal",
        title: "Mod VIII–IX · PCA, Ensembles, Neural Nets & Deploy",
        subtitle: "PCA Variance, Random Forest, Boosting, Perceptron/MLP & joblib Deploy",
        quip: "Scale -> PCA -> Ensemble / MLP -> joblib!",
        guidebook: {
          overview:
            "Covers Module VIII (Curse of Dimensionality, PCA explained variance ratio, Bagging & Random Forest feature importance, Gradient Boosting) and Module IX (Perceptron decision weights, Multi-Layer Perceptron `MLPClassifier`, saving/loading models safely with `joblib`/`pickle` and production error handling).",
          keyPoints: [
            "Curse of Dimensionality & PCA: Too many correlated features make distance metrics sparse and slow. PCA projects scaled data onto orthogonal Principal Components keeping e.g. 95% variance.",
            "Bagging (Random Forest) vs Boosting: Bagging trains independent deep trees on bootstrap samples in parallel to cut Overfit Variance! Boosting trains shallow trees sequentially correcting previous errors.",
            "Perceptron & MLP: A Perceptron sums weighted inputs (`w·x + b`); chaining hidden nonlinear layers (ReLU/Sigmoid) inside an `MLPClassifier` learns complex curves like XOR!",
            "Model Deployment: Save BOTH preprocessing Pipeline + trained estimator together via `joblib.dump(pipe, 'model.joblib')`, wrapping file loads in `try/except FileNotFoundError`.",
          ],
          blueprintLabel: "Save & Serve Full ML Pipeline Safely (joblib)",
          blueprintCode: `import joblib
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier

# Train + Save full Pipeline (Preprocessor + Model together!)
joblib.dump(full_pipeline, "churn_pipeline_v1.joblib")

# Safe Production Serve Helper
model_path = Path("churn_pipeline_v1.joblib")
if not model_path.exists():
    raise FileNotFoundError(f"Missing artifact: {model_path}")
served = joblib.load(model_path)`,
          comparisonTable: {
            headers: ["Technique / Class", "Core Idea", "Best Use / Watch-out"],
            rows: [
              ["PCA(`n_components=0.95`)", "Orthogonal axes of max variance", "MUST standardize first; compresses correlated features"],
              ["Random Forest (Bagging)", "Parallel trees on random feature/row subsets", "Huge overfit reduction vs 1 single Decision Tree"],
              ["Boosting (GBM / XGB)", "Sequential trees fix prior mistakes", "Top tabular accuracy; tune learning rate against overfit"],
              ["Perceptron / MLP", "Weighted layers + nonlinear activation", "Single Perceptron fails XOR; MLP solves non-linear curves"],
              ["joblib / pickle", "Serialize fitted Pipeline to disk", "Pin library versions & guard FileNotFoundError"],
            ],
          },
          labProblems: [
            "Compress scaled 30-feature breast cancer/MNIST data via PCA keeping 95% variance, compare Random Forest feature importances vs MLP, and deploy a saved `joblib` predictor.",
          ],
          certificates: [
            { title: "Random Forests & Kaggle Submissions", provider: "Kaggle Intro & Intermediate ML", hours: "4h", note: "Free Capstone" },
          ],
          references: [
            { label: "Deep Learning — Goodfellow et al.", url: "https://www.deeplearningbook.org/" },
            { label: "Google ML Crash Course", url: "https://developers.google.com/machine-learning/crash-course" },
          ],
        },
        lessons: [
          {
            id: "ml_u5_l1",
            title: "Curse of Dimensionality & PCA Compression",
            subtitle: "Retaining 95% variance cleanly across orthogonal components",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "pca",
            keyIdea: {
              summary: "In high dimensions points sit far apart (`Curse of Dimensionality`), inflating overfit risk and runtime. PCA finds orthogonal Principal Components ordered by retained variance — always standardize features BEFORE fitting PCA!",
              invariant: "Never run PCA on unscaled features: big numeric units hijack PC1 automatically!",
              time: "Compact features",
              space: "95% explained variance",
            },
            fromScratch: {
              title: "How PCA Squashes 50 Columns Into 10 Smart Axes",
              badge: "Module VIII · Dimensionality",
              cards: [
                mkStory(
                  "Best Camera Angle",
                  "Rotate Camera to Capture Maximum Spread First",
                  "Imagine photographing a long diagonal skateboard from the side vs head-on. Side view (PC1) preserves 95% of its true shape; PC2 captures thickness.",
                  {
                    type: "boxes",
                    items: ["50 Raw Scaled Cols", "Rotate -> PC1..PC50", "Keep Top Variance", "E.g. 95% Kept in 8 PCs!"],
                    highlight: [2, 3],
                    caption: "`PCA(n_components=0.95)` drops redundant correlated noise while keeping 95% information.",
                  },
                  "Remember: PCA is Unsupervised (uses only `X`) and assumes features are standardized first."
                ),
                mkSteps(
                  "Apply PCA Correctly in Sklearn",
                  [
                    "Put `StandardScaler()` directly before `PCA()` inside a `Pipeline`.",
                    "Fit PCA on Training features only to compute principal axes.",
                    "Inspect `pca.explained_variance_ratio_.cumsum()` to verify retained info.",
                  ],
                  {
                    prompt: "Before applying PCA on `[age (20..60), salary (20k..200k)]`, what happens if you forget `StandardScaler()`?",
                    options: [
                      "Salary's larger numerical variance dominates PC1 almost 100%, drowning out age",
                      "PCA switches to supervised labels automatically",
                      "Nothing — PCA converts text into numbers automatically",
                    ],
                    answer: "Salary's larger numerical variance dominates PC1 almost 100%, drowning out age",
                  }
                ),
                mkCode(
                  "Check Explained Variance Ratio",
                  "Verify how many components keep >= 95% original variance:",
                  [
                    ["pipe = Pipeline([('sc', StandardScaler()), ('pca', PCA(n_components=0.95))])", "Scale -> auto-keep 95%"],
                    ["X_tr_pca = pipe.fit_transform(X_train)  # Fit axes on Train only", "Zero test leakage"],
                    ["pipe.named_steps['pca'].explained_variance_ratio_.sum()  # >= 0.95!", "Exact retained fraction"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "predict",
                prompt: "PCA prints `explained_variance_ratio_ = [0.68, 0.24, 0.05, 0.03]`. How much total variance do the top 2 Principal Components retain?",
                stateBox: "Sum first 2 variance ratios: 0.68 + 0.24",
                options: ["0.92 (92%)", "0.68 (68%)", "0.08 (8%)", "1.00 (100%)"],
                answer: "0.92 (92%)",
                explain: "Principal components are orthogonal, so their variance fractions add cleanly: `0.68 + 0.24 = 0.92`.",
              },
              {
                type: "mcq",
                prompt: "Why does reducing 500 correlated columns to 25 PCA components help downstream classifiers like KNN?",
                options: [
                  "Beats the Curse of Dimensionality by removing correlated noise and fixing distance sparsity",
                  "Doubles dataset row labels",
                  "Replaces target y with random clusters",
                  "Deletes training samples",
                ],
                answer: "Beats the Curse of Dimensionality by removing correlated noise and fixing distance sparsity",
                explain: "In hundreds of noisy dimensions all pairwise distances converge toward similar lengths; PCA denoises space.",
              },
              {
                type: "truefalse",
                prompt: "PCA requires target `y` labels in order to rotate features along orthogonal axes of maximum variance.",
                answer: false,
                explain: "PCA is unsupervised (it maximizes variance in `X` only), unlike LDA which uses class labels.",
              },
            ],
          },
          {
            id: "ml_u5_l2",
            title: "Bagging, Boosting & Random Forest Importance",
            subtitle: "Wisdom of diverse crowds vs sequential residual correction",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "pca",
            keyIdea: {
              summary: "One deep Decision Tree overfits easily. Bagging / Random Forest builds many independent trees on random bootstrapped data & feature subsets in parallel to slash Variance. Boosting chains weak trees sequentially so each tree focuses on prior errors.",
              invariant: "Random Forest lowers Variance via parallel bagging; Boosting lowers Bias sequentially.",
              time: "Top tabular accuracy",
              space: "Many weak/diverse trees",
            },
            fromScratch: {
              title: "Why Ensembles Beat a Single Tree Almost Every Time",
              badge: "Module VIII · Ensembles",
              cards: [
                mkStory(
                  "Jury vs Tutor Loop",
                  "Bagging Votes in Parallel · Boosting Coaches Sequentially",
                  "A Random Forest asks 100 slightly different trees and averages their votes (stabilizing noisy variance!). Boosting learns sequentially — each new tree zooms in on rows the last tree got wrong.",
                  {
                    type: "compare",
                    left: { label: "Random Forest (Bagging)", value: "Parallel Independent Trees", sub: "Bootstrap rows + random subset features -> slashes Overfitting" },
                    right: { label: "Gradient Boosting", value: "Sequential Error-Fixing", sub: "Each tree predicts prior residuals -> strong Bias reduction" },
                    caption: "Inspect `rf.feature_importances_` to rank top signals on tabular Sem 3 datasets.",
                  },
                  "Use Random Forest as your rock-solid tabular baseline — hard to overfit dramatically with safe `n_estimators`."
                ),
                mkSteps(
                  "Compare Ensemble Design Knobs",
                  [
                    "Use `RandomForestClassifier(n_estimators=200)` for fast low-variance accuracy.",
                    "Subsample features at each split (`max_features='sqrt'`) so trees stay diverse.",
                    "Sort `rf.feature_importances_` descending to explain predictions cleanly.",
                  ],
                  {
                    prompt: "Why does Random Forest restrict each tree split to a random subset of `m` features (`sqrt(p)`)?",
                    options: [
                      "Stops one dominant column from making all 100 trees identical clones, cutting correlation",
                      "To corrupt test set indices",
                      "Because Python lists hold max 5 columns",
                    ],
                    answer: "Stops one dominant column from making all 100 trees identical clones, cutting correlation",
                  }
                ),
                mkCode(
                  "Random Forest Feature Importance Readout",
                  "Inspect training and explainability in Sklearn:",
                  [
                    ["rf = RandomForestClassifier(n_estimators=200, random_state=42)", "200 diverse bootstrap trees"],
                    ["rf.fit(X_train, y_train)", "Trains independent trees in parallel"],
                    ["sorted(zip(cols, rf.feature_importances_), key=lambda x: -x[1])", "Reveals top predictive columns!"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "matchpairs",
                prompt: "Match each Ensemble method to its exact training mechanism:",
                pairs: [
                  ["Bagging / Random Forest", "Parallel independent trees on bootstrap samples"],
                  ["Boosting (Ada / GBM)", "Sequential trees weighted toward prior mistakes"],
                  ["Feature Subsampling (`max_features`)", "Decorrelates trees so averaging drops variance"],
                  ["rf.feature_importances_", "Ranks columns by mean impurity reduction"],
                ],
                explain: "Understanding variance reduction (Bagging) vs residual learning (Boosting) underpins tabular ML.",
              },
              {
                type: "mcq",
                prompt: "A single unconstrained `DecisionTreeClassifier` scores 99% Train and 71% Test. Switching to a 200-tree `RandomForestClassifier` typically improves Test score primarily by:",
                options: [
                  "Averaging many diverse decorrelated trees to drastically cut Variance (Overfitting)",
                  "Adding more missing NaNs",
                  "Shrinking training rows to 5",
                  "Removing all tree splits",
                ],
                answer: "Averaging many diverse decorrelated trees to drastically cut Variance (Overfitting)",
                explain: "Ensembling uncorrelated high-variance trees via voting dampens individual sample noise.",
              },
              {
                type: "truefalse",
                prompt: "Boosting trains all weak learners independently in parallel with zero communication between iterations.",
                answer: false,
                explain: "Boosting is strictly sequential: Tree `t` specifically corrects errors left behind by Trees `1..t-1`.",
              },
            ],
          },
          {
            id: "ml_u5_l3",
            title: "Perceptron, MLP Neural Nets & Safe Deployment",
            subtitle: "Weights + ReLU layers, XOR limit & saving/loading via joblib/pickle",
            kind: "lesson",
            xp: 25,
            vizId: "mllab",
            vizPreset: "perceptron",
            keyIdea: {
              summary: "A single Perceptron computes `w·x + b >= 0` (linear plane — cannot solve non-linear XOR!). Chaining hidden layers with ReLU nonlinear activations (`MLPClassifier`) solves non-linear patterns. Always scale inputs first and serialize the FULL `Pipeline` with `joblib`/`pickle` + file checks.",
              invariant: "Never save ONLY the model and lose `StandardScaler`! Save the combined Pipeline so live inputs get identical scaling.",
              time: "ms inference",
              space: "Pipeline.joblib",
            },
            fromScratch: {
              title: "From Single Perceptron to Saved Production MLP",
              badge: "Module IX · NN & Deploy",
              cards: [
                mkStory(
                  "One Straight Line vs Bendable Net",
                  "One Perceptron Draws 1 Line · Hidden Layers Bend Space",
                  "Try separating opposite XOR corners `(0,1),(1,0)` vs `(0,0),(1,1)` with one ruler — impossible! Adding 1 hidden ReLU layer lets an MLP combine lines to classify XOR effortlessly.",
                  {
                    type: "arrows",
                    nodes: ["Inputs x1..xn", "Hidden Layer (w·x + b -> ReLU)", "Output Prob", "joblib.dump(pipe)"],
                    caption: "Always wrap `[StandardScaler(), MLPClassifier()]` inside ONE Pipeline before saving to disk.",
                  },
                  "Without non-linear activations (ReLU/Sigmoid), 10 stacked dense layers collapse into 1 plain linear equation!"
                ),
                mkSteps(
                  "Deploy an ML Model Without Silent Bugs",
                  [
                    "Fit a unified `Pipeline([scaler, estimator])` cleanly on `X_train`.",
                    "Save it via `joblib.dump(pipe, 'model.joblib')` alongside package versions.",
                    "Wrap `joblib.load()` in `try/except FileNotFoundError` and schema validation.",
                  ],
                  {
                    prompt: "Why can't a single-layer linear Perceptron classify non-linear XOR truth pairs perfectly?",
                    options: [
                      "One hyperplane cannot separate diagonally opposite classes linearly",
                      "XOR contains negative numbers only",
                      "Perceptrons require 64GB VRAM minimum",
                    ],
                    answer: "One hyperplane cannot separate diagonally opposite classes linearly",
                  }
                ),
                mkCode(
                  "Safe Serialization & Load Error Handling",
                  "Inspect clean deployment best practice with `joblib` and `Path`:",
                  [
                    ["joblib.dump(full_pipe, 'churn_v1.joblib')     # Saves scaler + MLP!", "Bundled preprocessing + weights"],
                    ["try: model = joblib.load('churn_v1.joblib')", "Clean runtime artifact load"],
                    ["except FileNotFoundError: raise RuntimeError('Run train.py first!')", "Clear recovery error if missing!"],
                  ]
                ),
              ],
            },
            challenges: [
              {
                type: "mcq",
                prompt: "Why are non-linear activation functions like ReLU (`max(0, z)`) essential inside multi-layer neural networks (`MLPClassifier`)?",
                options: [
                  "Without nonlinearity, stacking multiple linear layers algebraically collapses into a single linear boundary unable to learn curves like XOR",
                  "To slow down gradient updates 100x",
                  "To turn classification into K-Means",
                  "To skip input features",
                ],
                answer: "Without nonlinearity, stacking multiple linear layers algebraically collapses into a single linear boundary unable to learn curves like XOR",
                explain: "Non-linear activations unlock universal function approximation across multi-layer representations.",
              },
              {
                type: "fillblank",
                prompt: "Complete the safe serialization call bundling BOTH `StandardScaler` and `MLPClassifier` into one artifact:",
                codeBefore: "import joblib\njoblib.",
                codeAfter: '(Pipeline([("sc", sc), ("mlp", mlp)]), "model.joblib")',
                options: ["dump", "delete", "split", "train"],
                answer: "dump",
                explain: "`joblib.dump(pipeline, path)` persists large NumPy-backed scikit-learn pipelines faster and cleanly.",
              },
              {
                type: "truefalse",
                prompt: "Saving ONLY the trained classifier (`clf.joblib`) and rebuilding an unfitted `StandardScaler()` at inference time causes wrong distorted predictions.",
                answer: true,
                explain: "Production predictions MUST reuse the exact `mean_` and `scale_` learned on Training data — bundle the full Pipeline!",
              },
            ],
          },
          {
            id: "ml_u5_boss",
            title: "CO5 Boss · Production ML Engineer",
            subtitle: "Synthesize PCA, Ensembles, MLP Neural Nets & Safe Deployment",
            kind: "boss",
            xp: 50,
            keyIdea: {
              summary: "CO5 Mastery proves you can compress noisy high-dimensional inputs, boost/bag ensembles, train non-linear MLPs, and serve versioned `.joblib` Pipelines safely.",
              invariant: "Scale -> Reduce/Model inside Pipeline -> Verify -> Dump safely.",
              time: "Course Finale",
              space: "Pass 4/4 checks",
            },
            challenges: [
              {
                type: "mcq",
                prompt: "An `MLPClassifier` saved separately from its `StandardScaler` expects scaled Z-scores, but your REST endpoint passes raw `salary = 95000`. What happens?",
                options: [
                  "Activations saturate violently and predictions garbage-fail because train scaling params weren't bundled",
                  "MLP auto-invents training mean magically",
                  "Accuracy jumps +20%",
                  "Python downgrades NumPy",
                ],
                answer: "Activations saturate violently and predictions garbage-fail because train scaling params weren't bundled",
                explain: "Bundling `[StandardScaler(), MLPClassifier()]` into a serialized `Pipeline` guarantees train/serve skew zeroing.",
              },
              {
                type: "matchpairs",
                prompt: "Match each Module VIII–IX concept to its key insight:",
                pairs: [
                  ["Curse of Dimensionality", "High dimensions inflate distance sparsity & overfit"],
                  ["PCA", "Keep top orthogonal variance axes after scaling"],
                  ["Random Forest", "Parallel bagged trees lower Variance"],
                  ["Single Perceptron vs MLP", "Hidden ReLU layers crack non-linear XOR"],
                ],
                explain: "Complete mastery of unsupervised compression, tree ensembles, neural networks, and serving!",
              },
              {
                type: "truefalse",
                prompt: "Wrapping `joblib.load()` in a clean missing-file check gives helpful startup diagnostics instead of cryptic mid-request server crashes.",
                answer: true,
                explain: "Fail-fast validation on model startup protects API reliability.",
              },
              {
                type: "codeblocks",
                prompt: "Order a safe End-to-End Production Tabular ML Deployment Pipeline:",
                tokens: ["1. Split X_train / X_test safely", "2. Build Pipeline([Imputer, Scaler, Classifier])", "3. Evaluate 5-Fold CV + Held-out Test Metrics", "4. joblib.dump(pipe) & Guard Load in API"],
                answerTokens: ["1. Split X_train / X_test safely", "2. Build Pipeline([Imputer, Scaler, Classifier])", "3. Evaluate 5-Fold CV + Held-out Test Metrics", "4. joblib.dump(pipe) & Guard Load in API"],
                explain: "From leak-free split to validated metrics to safe serialized serving!",
              },
            ],
          },
        ],
      },
    ],
  },
  placepredict: PLACEPREDICT_COURSE,
};

/* ═══════════════════════════════════════════════════════════════════════════
   SYLLABUS QUIZ BANKS (Used inside Exam Runner + Mixed Quizzes)
   ═══════════════════════════════════════════════════════════════════════════ */

export const AI_QUIZ = [
  { q: "What best describes 'Co-Intelligence' when using AI tools?", o: ["Treating AI as a fast collaborator while keeping human verification & ownership", "Turning off human oversight completely", "Deleting all source citations", "Using AI only for games"], c: "A" },
  { q: "What causes an LLM to generate a plausible-looking but nonexistent research citation?", o: ["Token probability prediction without live verified database lookup", "Low laptop battery", "Encrypted CSS stylesheets", "Overflowing CPU cache"], c: "A" },
  { q: "Which element of a 6-part prompt explicitly caps length, forbidden words, or formatting style?", o: ["Constraints", "Font Weight", "Port Number", "Dark Mode"], c: "A" },
  { q: "When do Few-Shot examples improve prompt quality MOST noticeably?", o: ["When strict custom output structure (JSON/labels/tone) is required", "When typing 2+2", "When you want unpredictable random length", "Never"], c: "A" },
  { q: "What is the main advantage of Prompt Chaining over one giant 12-rule prompt?", o: ["Focused smaller steps reduce skipped constraints and allow mid-chain verification", "It runs without text tokens", "It hides errors", "It removes all structure"], c: "A" },
  { q: "Why use NotebookLM over ungrounded general chat on 4 course PDFs?", o: ["Answers remain grounded to quotes inside your uploaded documents", "It writes GPU shaders", "It creates fake references faster", "It deletes original files"], c: "A" },
  { q: "Which item must NEVER be pasted into public non-enterprise chatbots?", o: ["Passwords, .env secrets, medical records & private customer PII", "HTTP 404 definition", "Merge sort time complexity", "Public documentation snippets"], c: "A" },
  { q: "In an 8-slide Gamma/Canva presentation prompt, what keeps slides clean?", o: ["One clear takeaway and <= 25 concise words per slide + real data visuals", "400 words per slide in 8pt font", "Five conflicting color palettes", "Invented benchmarks"], c: "A" },
  { q: "When generating Python functions with an AI assistant, what should you ALWAYS request and run?", o: ["Type hints + edge-case pytest unit tests executed locally", "Only comments with no code", "Zero error checks", "Unverified obfuscated one-liners"], c: "A" },
  { q: "Which pipeline order matches the canonical Stage 1–4 AI automation flow?", o: ["Input -> AI Processing -> Validation Gate -> Output / Fallback", "Output -> Validation -> Random Input", "AI Step -> Unchecked Mass Email -> Delete Logs", "Trigger -> Skip Validation -> Production Drop"], c: "A" },
  { q: "In Zapier or Make, what detects a new form entry or webhook event automatically?", o: ["Trigger", "Footer", "JSON key error", "Static image"], c: "A" },
  { q: "Why should a workflow combine deterministic Python/Regex rules with an AI LLM node?", o: ["Code enforces exact math/schema invariants while AI handles unstructured text", "Code cannot do addition", "LLMs cannot read words", "It removes Triggers"], c: "A" },
  { q: "If an AI workflow returns malformed JSON lacking required fields, the Validation Gate should:", o: ["Route the item safely to a Human Review / Alert Queue instead of publishing", "Email all users an error stack trace", "Delete the database table", "Ignore silently forever"], c: "A" },
  { q: "What distinguishes Multimodal AI from text-only chatbots?", o: ["Ability to reason over images, screenshots, charts, audio & text together", "Only works offline on watches", "Strictly ASCII output only", "Guaranteed zero mistakes"], c: "A" },
  { q: "How should an ethical ATS resume tailoring prompt behave?", o: ["Reorder and clarify truthful owned project outcomes to align with JD keywords", "Invent fake internships at big tech firms", "Pad invisible white keywords at 1pt font", "Copy someone else's repo claim"], c: "A" },
  { q: "What does counterfactual prompt evaluation test?", o: ["Whether swapping sensitive names/groups changes model scores unfairly on equal facts", "RAM overclock speed", "Printer ink levels", "Browser zoom ratio"], c: "A" },
  { q: "When building a Q&A assistant, what instruction curbs guesses when facts are missing?", o: ["Explicit escape clause: 'Reply Not found in source if omitted'", "Always invent a balanced number", "Raise temperature to 2.0", "Disable context"], c: "A" },
  { q: "What happens when chat history exceeds the LLM's fixed Context Window?", o: ["Early instructions drop out of active attention and hallucinations increase", "The laptop upgrades SSD automatically", "Accuracy hits 100%", "Tokens become free"], c: "A" },
  { q: "In a Responsible AI demo, what proves Human Oversight in critical workflows?", o: ["Audit logs + clear Approve / Override controls before irreversible actions run", "Auto-executing irreversible rejections silently", "Hiding source snippets", "Zero documentation"], c: "A" },
  { q: "When should you skip an AI agent completely and use a simple spreadsheet formula or script?", o: ["Pure deterministic math (sum/average/tax) where 100% exact arithmetic is needed", "Summarizing messy free-text interviews", "Drafting 3 polite email openings", "Clustering survey comments"], c: "A" },
];

export const SEPM_QUIZ = [
  { q: "Which condition directly describes the historical 'Software Crisis'?", o: ["Projects shipped late, exceeded budgets & suffered brittle defects due to ad-hoc coding", "Monitors had too high DPI", "CPUs ran too cold", "Version control didn't use icons"], c: "A" },
  { q: "In Boehm's Spiral Model, what distinguishes every cycle revolution?", o: ["Dedicated Risk Analysis & prototyping before full downstream engineering commitment", "Zero customer demos until Year 4", "Strictly frozen static specs forever", "No testing stage"], c: "A" },
  { q: "Why is classical Waterfall poorly suited for consumer apps like Swiggy or WhatsApp?", o: ["Requirements shift constantly and Waterfall makes late requirement changes expensive", "Waterfall runs only in Python", "Waterfall creates agile boards", "Users never want UI changes"], c: "A" },
  { q: "Which statement captures a VALID testable Non-Functional Requirement (NFR)?", o: ["Search endpoint P95 latency must remain <= 250ms under 5,000 active sessions", "App should feel kinda fast", "Users can edit profile avatar", "Admin creates discount coupons"], c: "A" },
  { q: "Which elicitation technique reveals hidden manual shortcuts users forget to describe in meetings?", o: ["Observation / Ethnographic shadowing", "Static compiler flag", "Database indexing", "Deployment diagram"], c: "A" },
  { q: "Two SRS rules contradict each other ('Delete after 30 days' vs 'Retain logs forever'). What IEEE 830 property fails?", o: ["Consistency", "Compilation", "Color balance", "Deployment"], c: "A" },
  { q: "What does a Requirements Traceability Matrix (RTM) prove before release?", o: ["Every requirement ID maps forward to design, source code & executed QA tests", "CPU utilization under 10%", "UI animations run at 120Hz", "Zero SQL joins exist"], c: "A" },
  { q: "Which combination characterizes clean maintainable software architecture?", o: ["High Cohesion inside modules + Low Coupling between modules", "Low Cohesion + Content Coupling globals", "10,000 lines inside `main()`", "Zero interfaces"], c: "A" },
  { q: "In a UML Use Case diagram, an optional add-on behavior like `[Apply Coupon]` connects via:", o: ["<<extend>>", "<<include>>", "<<deploy>>", "<<inheritance>>"], c: "A" },
  { q: "Which UML diagram models step-by-step time-ordered API calls along vertical lifelines?", o: ["Sequence Diagram", "Deployment Diagram", "Component Diagram", "Class Box"], c: "A" },
  { q: "Which UML diagram shows physical cloud servers, containers, mobile clients & DB hardware nodes?", o: ["Deployment Diagram", "State Diagram", "Activity Swimlane", "Use Case"], c: "A" },
  { q: "What contrast cleanly separates Verification from Validation?", o: ["Verification builds product RIGHT (matches specs); Validation builds RIGHT product (solves user need)", "Verification runs after launch; Validation skips specs", "Both mean typing CSS", "Validation never involves customers"], c: "A" },
  { q: "Allowed quantity is integers [1 .. 50]. Which test values exemplify Boundary Value Analysis (BVA)?", o: ["0, 1, 2, 49, 50, 51", "15, 25, 35", "100, 200", "-50 only"], c: "A" },
  { q: "What is the primary goal of Automated Regression Testing?", o: ["Confirm new edits did NOT break previously working functionality", "Delete older unit tests", "Skip integration tests", "Avoid writing BDD stories"], c: "A" },
  { q: "Upgrading an application so it runs cleanly on new PostgreSQL 17 & Android 16 APIs is:", o: ["Adaptive Maintenance", "Corrective Maintenance", "Preventive Maintenance", "White-Box Coverage"], c: "A" },
  { q: "Using PERT (`O=2, M=5, P=14`), what is expected duration `t_e = (O + 4M + P)/6`?", o: ["6.0 days", "7.0 days", "21.0 days", "5.0 days"], c: "A" },
  { q: "How much schedule cushion (Slack / Float) exists on ANY Critical Path task?", o: ["Zero (0 days) — any slip delays final completion", "Always 10 days", "Infinite cushion", "Double total duration"], c: "A" },
  { q: "What does an upward jump mid-sprint on a Scrum Sprint Burndown Chart reveal?", o: ["Scope creep: additional work entered the active Sprint mid-flight", "All bugs vanished early", "Velocity tripled cleanly", "Daily standups stopped"], c: "A" },
  { q: "In Scrum, who prioritizes Product Backlog items to maximize product value?", o: ["Product Owner", "QA Intern", "External Printer", "Jenkins Trigger"], c: "A" },
  { q: "In COCOMO cost estimation, effort (`E = a * KLOC^b`) grows non-linearly because:", o: ["Larger team communication, integration & coordination overhead scale faster than lines alone", "Bigger keyboards weigh more", "Git shrinks files exponentially", "Clean modularity lowers cost infinitely"], c: "A" },
];

export const ML_QUIZ = [
  { q: "How does supervised ML differ fundamentally from traditional imperative code?", o: ["ML learns decision rules from labeled (X, y) examples instead of hardcoding rules manually", "ML never uses numbers", "Traditional code learns weights via gradient descent", "ML forbids test evaluation"], c: "A" },
  { q: "Predicting continuous laptop resale price from specs & condition is:", o: ["Supervised Regression", "Unsupervised Clustering", "Reinforcement Control", "Dimensionality Compression"], c: "A" },
  { q: "Why explore data (`df.isna().sum()`, distributions, class counts) during EDA BEFORE modeling?", o: ["Reveals missing blanks, extreme outliers & class imbalance that distort naive models", "Makes CSVs bigger", "Eliminates need for train/test splits", "Converts strings to images"], c: "A" },
  { q: "Which Scikit-Learn step order prevents Data Leakage strictly?", o: ["train_test_split first -> fit_transform(X_train) -> transform(X_test)", "fit_transform(all X) -> train_test_split", "Fit model on X_test first", "Compute test mean before split"], c: "A" },
  { q: "Salary column contains mostly 40k–80k rows plus 2 outliers at 90M and 5% blanks. Best numeric imputer?", o: ['SimpleImputer(strategy="median")', 'SimpleImputer(strategy="mean")', "Fill with 90M", "Drop 50% columns randomly"], c: "A" },
  { q: "Why does `OneHotEncoder` beat integer numbering (`Mumbai=1, Pune=2, Goa=3`) for nominal cities?", o: ["Prevents false arithmetic ordering/magnitudes between unrelated categories", "Uses 1 column total always", "Works without Sklearn", "Turns strings into continuous salary"], c: "A" },
  { q: "Which algorithm MUST receive standardized/scaled numeric features (`StandardScaler`) for valid distances?", o: ["K-Nearest Neighbors (KNN), K-Means & PCA", "Single DecisionTreeClassifier", "RandomForestClassifier", "Constant Dummy Majority"], c: "A" },
  { q: "A column has mean = 50, std = 10. Applying `StandardScaler`, value `x = 70` transforms to:", o: ["+2.0", "-2.0", "0.70", "1.20"], c: "A" },
  { q: "Why square prediction residuals inside Mean Squared Error (MSE)?", o: ["Prevents + and - residuals cancelling out and penalizes large errors smoothly", "Makes MSE negative", "Turns Regression into Classification", "Ignores outliers completely"], c: "A" },
  { q: "Degree-4 polynomial hits Train MSE = 0.01 and Test MSE = 62.5; Degree-2 hits Train MSE = 1.9 and Test MSE = 2.1. What occurred in Degree 4?", o: ["High Variance Overfitting to training noise", "Severe Underfitting", "Perfect generalization", "Missing label noise"], c: "A" },
  { q: "What mathematical curve squashes linear score `w·x + b` into probability `(0, 1)` inside Logistic Regression?", o: ["Sigmoid function `1 / (1 + e^-z)`", "MSE Squared Parabola", "Euclidean Dendrogram", "Elbow WCSS step"], c: "A" },
  { q: "What happens in KNN (`KNeighborsClassifier`) when setting extreme `n_neighbors=1`?", o: ["Follows every noisy training point closely -> noisy jagged overfitting", "Global majority flat underfit", "Zero training prediction", "Computes PCA eigenvectors"], c: "A" },
  { q: "In Decision Trees, which attribute exposes which input columns drove the biggest purity splits?", o: ["`tree.feature_importances_`", "`tree.inertia_`", "`tree.explained_variance_ratio_`", "`tree.coef_zero_`"], c: "A" },
  { q: "What advantage does 5-Fold Cross-Validation provide over a single train/test split?", o: ["Rotates 5 validation folds to yield reliable mean ± std score across subsets", "Skips model fitting", "Allows peeking at final test labels", "Only trains on 10 rows"], c: "A" },
  { q: "On 99% legitimate vs 1% fraud transactions, a blind classifier predicting Legitimate ALWAYS reaches 99% Accuracy yet:", o: ["0.00 Recall & 0.00 F1 on the critical Fraud positive class", "100% F1 Fraud score", "100% Precision & Recall", "Perfect confusion diagonal"], c: "A" },
  { q: "To avoid telling genuinely sick cancer patients 'All Clear', maximize which metric?", o: ["Recall = TP / (TP + FN)", "Spam false alarm count", "Unscaled Euclidean radius", "Tree leaf count"], c: "A" },
  { q: "What do the two repeating steps of K-Means Clustering execute until convergence?", o: ["1. Assign points to nearest centroid -> 2. Move centroids to cluster means", "1. Drop labels -> 2. Multiply weights", "1. Build Decision Trees -> 2. One-Hot encode", "1. Run Sigmoid -> 2. Compute R²"], c: "A" },
  { q: "How does the Elbow Method choose cluster count `k` cleanly?", o: ["Inspect WCSS Inertia vs k and pick the sharp bend where marginal drop flattens", "Pick largest k = N points where Inertia = 0", "Always fix k = 2", "Pick k giving maximum inertia"], c: "A" },
  { q: "Unlike K-Means, Agglomerative Hierarchical Clustering allows inspecting multi-scale groupings using:", o: ["A Dendrogram merge tree without guessing `k` before merging", "Only Sigmoid weights", "Backward pass Slack", "Degree-9 polynomials"], c: "A" },
  { q: "Why MUST features be scaled with `StandardScaler` BEFORE fitting `PCA`?", o: ["PCA maximizes directional variance — huge raw units (e.g. Salary) would hijack PC1 unfairly", "PCA requires strings", "StandardScaler calculates F1 scores", "PCA fails on decimals in [0,1]"], c: "A" },
  { q: "What does `PCA(n_components=0.95)` guarantee on transformed training features?", o: ["Retains the minimum orthogonal Principal Components capturing >= 95% total variance", "Drops 95% rows", "Deletes Test labels", "Replaces linear axes with K-Means"], c: "A" },
  { q: "How does Random Forest (Bagging) improve generalization over one unconstrained Decision Tree?", o: ["Combines many bootstrap + random-feature trees in parallel to cut Overfit Variance", "Trains one deep tree slower", "Drops 90% training rows permanently", "Removes nonlinear splits"], c: "A" },
  { q: "How does Gradient Boosting differ cleanly from Bagging/Random Forest?", o: ["Boosting fits trees sequentially so each tree corrects previous residual mistakes", "Boosting builds unrelated parallel trees", "Boosting removes all learning rates", "Boosting runs unsupervised"], c: "A" },
  { q: "Why fails a single linear Perceptron on XOR `(0,1)->1, (1,0)->1, (0,0)->0, (1,1)->0` while `MLPClassifier` solves it?", o: ["XOR isn't linearly separable by 1 hyperplane; MLP uses hidden layers + non-linear activations", "XOR has 3 classes", "MLP runs zero weights", "Perceptron ignores biases"], c: "A" },
  { q: "What is best practice when saving and loading trained ML models for production predictions?", o: ["Serialize the FULL Preprocessing + Estimator Pipeline via `joblib.dump` and handle missing artifact errors", "Save model weights alone and recompute new scaler means per incoming API request", "Retrain inside every browser tap", "Store weights in raw CSV comments"], c: "A" },
];

/* ═══════════════════════════════════════════════════════════════════════════
   SM-2 FLASHCARD DECKS (Pre-seeded on fresh install & v4->v5 migration)
   ═══════════════════════════════════════════════════════════════════════════ */

export const AI_MODULE_CARDS = [
  ["AI · Unit 1 Foundations", "Human-AI Co-Intelligence", "Treat AI as a fast collaborator while YOU own goals, domain facts, verification & accountability."],
  ["AI · Unit 1 Foundations", "Why LLMs Hallucinate", "Next-token statistical prediction samples fluent text without querying a guaranteed truth database unless grounded."],
  ["AI · Unit 1 Foundations", "Token & Context Window", "Sub-word units fed into the model's finite working memory; past instructions drop off once exceeded."],
  ["AI · Unit 1 Foundations", "Multimodal AI", "Models able to process text, images, diagrams, tables, audio, and screenshots in one context."],
  ["AI · Unit 1 Foundations", "Privacy Redaction Rule", "ALWAYS strip customer PII, API secrets, passwords & unpublished code before public AI prompts."],
  ["AI · Unit 1 Foundations", "Source Grounding Tools", "NotebookLM & Perplexity anchor summaries in uploaded PDFs or live cited search links you can click-verify."],

  ["AI · Unit 2 Prompting", "6-Part Prompt Anatomy", "Role + Context + Task + Constraints + Examples (Few-Shot) + Output Format."],
  ["AI · Unit 2 Prompting", "Constraints Block", "Explicit limits: word count, tone, plain STE-100 English, exclusions & refusal escape hatch."],
  ["AI · Unit 2 Prompting", "Zero-Shot vs Few-Shot", "Zero-shot asks with 0 examples; Few-shot gives 2–3 input->output demos to lock labels or JSON structure."],
  ["AI · Unit 2 Prompting", "Prompt Chaining", "Splitting giant jobs into modular linked steps (Extract -> Check -> Draft -> Format) for higher reliability."],
  ["AI · Unit 2 Prompting", "JSON Schema Guardrail", "Ask for exact keys + allowed value types/enums + zero surrounding markdown chatter."],
  ["AI · Unit 2 Prompting", "Prompt Debugging", "Inspect exact failed constraints, add counter-examples or split overloaded steps one change at a time."],

  ["AI · Unit 3 Applied AI", "Literature Matrix Prompt", "Restrict AI to ONLY uploaded papers; extract Method, Dataset, Metrics, Limits + exact page quotes."],
  ["AI · Unit 3 Applied AI", "Citation Verification Rule", "Never trust unclicked references — open original DOI/PDF to confirm numbers & claims."],
  ["AI · Unit 3 Applied AI", "8-Slide Deck Rule (Gamma/Canva)", "One clear claim per slide, <= 25 crisp words, real charts — never dense paragraphs."],
  ["AI · Unit 3 Applied AI", "Ethical ATS Resume Tuning", "Align truthful owned project verbs & measurable metrics to JD skills; zero fabricated claims."],
  ["AI · Unit 3 Applied AI", "AI-Assisted Python Loop", "Specify typed signature -> Generate function + docstrings + pytest edge cases -> Execute locally."],
  ["AI · Unit 3 Applied AI", "Debugging via Traceback", "Share minimal reproducing code, sample input & full Python traceback line for sharp fixes."],

  ["AI · Unit 4 Workflows", "4-Stage AI Pipeline", "Input / Trigger -> Structured AI Processing -> Deterministic Validation Gate -> Output or Fallback Queue."],
  ["AI · Unit 4 Workflows", "No-Code Triggers (Zapier/Make)", "Event listener (Form submit, Gmail label, Webhook) firing downstream AI & Router nodes automatically."],
  ["AI · Unit 4 Workflows", "Validation Gate Role", "Deterministic parser/allowlist verifying AI schema & enum bounds BEFORE external writes/emails execute."],
  ["AI · Unit 4 Workflows", "Fallback Error Path", "Route invalid AI parses or rate-limit errors safely to a #review-alerts queue instead of crashing silently."],
  ["AI · Unit 4 Workflows", "Workflow vs Plain Code ROI", "Use deterministic code/Excel for exact math; reserve LLMs for high-frequency unstructured text triage."],
  ["AI · Unit 4 Workflows", "Batch Safety Check", "Always test no-code AI workflows on 2 sample payloads before triggering thousands of historical rows."],

  ["AI · Unit 5 Responsible AI", "Golden Evaluation Set", "Evaluate prompts across 5–10 repeatable normal, blank, ambiguous & trap test cases — never 1 lucky prompt."],
  ["AI · Unit 5 Responsible AI", "Safe Refusal Clause", "Instructing models to reply 'Not stated in source' eliminates confident fabrication on missing info."],
  ["AI · Unit 5 Responsible AI", "Counterfactual Fairness Check", "Swap sensitive names/attributes across identical facts to test whether AI scores shift unfairly."],
  ["AI · Unit 5 Responsible AI", "Copyright & IP Hygiene", "Check code/media licenses, cite references honestly, and never clone proprietary brand trademarks."],
  ["AI · Unit 5 Responsible AI", "Human-in-the-Loop Oversight", "Keep visible confidence/citations, audit logs & manual Approve/Override gates before irreversible actions."],
  ["AI · Unit 5 Responsible AI", "Solution Demo Credibility", "Presenting honest accuracy evals, 2 known edge limitations & working human fallback builds judge trust."],
];

export const SEPM_MODULE_CARDS = [
  ["SEPM · Mod I SDLC", "Software Crisis", "Projects ran late, broke budgets & shipped brittle unmaintainable code before disciplined SE processes."],
  ["SEPM · Mod I SDLC", "Cost of Change Escalation", "Fixing misunderstood requirements costs ~1x in planning, ~5x in coding, and ~50x–100x in live production."],
  ["SEPM · Mod I SDLC", "Waterfall Model Fit", "Sequential linear stages — fits frozen statutory specs cleanly, struggles when UI/features shift often."],
  ["SEPM · Mod I SDLC", "Boehm's Spiral Model", "Iterative loops dedicating a core quadrant to explicit Risk Analysis & prototyping every cycle."],
  ["SEPM · Mod I SDLC", "Incremental vs Prototype", "Incremental delivers usable slices early; Prototype validates vague UI quickly before clean build."],
  ["SEPM · Mod I SDLC", "Agile 4 Core Values", "Individuals/interactions > processes; Working code > docs; Collaboration > contract fight; Change > fixed plan."],

  ["SEPM · Mod II SRS", "Functional Requirement (FR)", "Specific action/behavior system DOES ('User resets password via OTP link')."],
  ["SEPM · Mod II SRS", "Non-Functional Requirement (NFR)", "Measurable system quality constraint ('Checkout P95 <= 350ms, 99.9% uptime, TLS 1.3')."],
  ["SEPM · Mod II SRS", "Feasibility Dimensions (TEO/TELOS)", "Verify Technical, Economic (ROI), Legal, Operational (user adoption), and Schedule feasibility pre-build."],
  ["SEPM · Mod II SRS", "4 Elicitation Techniques", "Interviews (depth), Surveys (crowd scale), JAD Workshop (align teams), Observation (real unstated habits)."],
  ["SEPM · Mod II SRS", "IEEE 830 SRS Traits", "Unambiguous (1 meaning), Complete, Consistent (no contradictions), Verifiable (measurable) & Modifiable."],
  ["SEPM · Mod II SRS", "Traceability Matrix (RTM)", "Maps unique Requirement IDs -> UML Design -> Code modules -> Executed QA Test IDs."],

  ["SEPM · Mod III UML", "High Cohesion (Goal)", "Every part inside one module belongs tightly to a single focused domain responsibility."],
  ["SEPM · Mod III UML", "Low Coupling (Goal)", "Modules interact minimally through slim clean interfaces so changes don't ripple break elsewhere."],
  ["SEPM · Mod III UML", "Use Case: <<include>> vs <<extend>>", "<<include>> is mandatory every run (e.g. Auth check); <<extend>> is optional conditional behavior (Coupon)."],
  ["SEPM · Mod III UML", "Composition vs Aggregation", "Composition (filled diamond): part dies with owner (Order->OrderItem); Aggregation (hollow): shared independent life."],
  ["SEPM · Mod III UML", "Sequence vs Activity vs State", "Sequence = vertical time messages; Activity = workflow branches/forks; State = 1 object lifecycle transitions."],
  ["SEPM · Mod III UML", "Component vs Deployment", "Component maps logical software modules/APIs; Deployment maps physical servers, containers & DB nodes."],

  ["SEPM · Mod IV Testing", "Verification vs Validation", "Verification: 'Building the product RIGHT?' (specs/reviews); Validation: 'RIGHT product for users?' (live QA/UAT)."],
  ["SEPM · Mod IV Testing", "Testing Pyramid Order", "Unit (fast isolated fns) -> Integration (service+DB contracts) -> System (whole app) -> Acceptance (UAT)."],
  ["SEPM · Mod IV Testing", "Equivalence & Boundary Value Analysis", "Partition valid/invalid ranges once; test exact edges (`min-1, min, max, max+1`) to catch `< vs <=` bugs."],
  ["SEPM · Mod IV Testing", "White Box vs Black Box", "White = code branch/statement/cyclomatic paths; Black = inputs/outputs tested against SRS spec."],
  ["SEPM · Mod IV Testing", "BDD Gherkin Format", "Executable plain-English scenario steps: Given (precondition) -> When (action) -> Then (expected outcome)."],
  ["SEPM · Mod IV Testing", "4 Maintenance Categories", "Corrective (fix bugs), Adaptive (new OS/API), Perfective (improve UX/speed), Preventive (refactor safety)."],

  ["SEPM · Mod V CPM & Scrum", "WBS & Gantt Chart", "WBS breaks scope into work packages tree-wise; Gantt visualizes schedule bar timelines & dependencies."],
  ["SEPM · Mod V CPM & Scrum", "PERT Expected Time Formula", "`t_e = (Optimistic + 4*MostLikely + Pessimistic) / 6`; smooths optimistic single estimates."],
  ["SEPM · Mod V CPM & Scrum", "CPM Critical Path & Slack", "Slack = LS - ES = LF - EF. Critical Path = longest path where Slack == 0 (delaying it delays final delivery!)."],
  ["SEPM · Mod V CPM & Scrum", "COCOMO & Brooks's Law", "Effort `E = a*(KLOC)^b` scales super-linearly; adding devs late slows projects down due to onboarding tax."],
  ["SEPM · Mod V CPM & Scrum", "Scrum 3 Roles", "Product Owner (Backlog priority/ROI), Scrum Master (process coach/unblocker), Developers (build & estimate)."],
  ["SEPM · Mod V CPM & Scrum", "Burndown vs Review vs Retro", "Burndown tracks remaining pts vs Sprint days (up-spike = scope creep); Review demos app; Retro improves process."],
];

export const ML_MODULE_CARDS = [
  ["ML · Mod I–II Stack", "Traditional Code vs ML", "Code needs hand-written Rules (`Data+Rules->Ans`); ML infers Model weights from Data + Examples."],
  ["ML · Mod I–II Stack", "Supervised vs Unsupervised vs RL", "Supervised = labeled `X, y` (Reg/Clf); Unsupervised = unlabeled `X` (Cluster/PCA); RL = Action/Reward trials."],
  ["ML · Mod I–II Stack", "Exploratory Data Analysis (EDA)", "Inspect shape, `df.isna().sum()`, outliers (`describe()`) & target class ratios BEFORE picking models."],
  ["ML · Mod I–II Stack", "PyData Stack (NP/PD/PLT/SKL)", "NumPy vectors, Pandas DataFrames, Matplotlib plots & Scikit-Learn `.fit/.transform/.predict` API inside `venv`."],
  ["ML · Mod I–II Stack", "Train/Test Leakage Golden Rule", "Split BEFORE preprocessing! Fit scalers/imputers with `.fit_transform(X_train)`, ONLY `.transform(X_test)`."],
  ["ML · Mod I–II Stack", "`random_state=42`", "Fixes pseudo-random seed in splits/forests so experiments stay 100% reproducible across teammates."],

  ["ML · Mod III Preprocessing", "Mean vs Median Imputation", "Mean suits clean bell distributions; Median resists extreme skewness/outliers safely; Mode suits text."],
  ["ML · Mod III Preprocessing", "Categorical Encoding Trap", "Never number unrelated cities `1, 2, 3`! Use `OneHotEncoder(handle_unknown='ignore')` for nominal categories."],
  ["ML · Mod III Preprocessing", "Min-Max Normalization", "`(x - min) / (max - min)` compresses features into `[0, 1]`; preserves exact min/max bounds."],
  ["ML · Mod III Preprocessing", "Z-Score Standardization", "`(x - mean) / std` centers values at mean 0, std 1 (`StandardScaler`); less warped by moderate outliers."],
  ["ML · Mod III Preprocessing", "When Feature Scaling Is Critical", "REQUIRED for Distance (KNN, KMeans), Variance (PCA) & Gradient models (Logistic, MLP). Trees ignore linear scales."],
  ["ML · Mod III Preprocessing", "ColumnTransformer + Pipeline", "Routes numeric & categorical columns to clean separate steps inside one leak-proof cross-validated Pipeline."],

  ["ML · Mod IV–V Supervised", "Linear Regression & MSE Cost", "Learns line `y = w·x + b` minimizing mean squared residuals; R² checks variance explained over baseline mean."],
  ["ML · Mod IV–V Supervised", "Underfitting (High Bias)", "Model too rigid (`deg 1` on curved trend) -> BOTH Train and Test error stay poorly high."],
  ["ML · Mod IV–V Supervised", "Overfitting (High Variance)", "Model memorizes training noise (`deg 9` or unbounded tree) -> Train error ~0 while Test error explodes!"],
  ["ML · Mod IV–V Supervised", "Regularization (`Ridge` / `max_depth`)", "L2 penalty shrinks huge noisy weights; pruning/capping `max_depth` stops decision trees memorizing single outliers."],
  ["ML · Mod IV–V Supervised", "Logistic Regression Sigmoid", "Binary Classifier mapping linear `w·x + b` through `1 / (1 + e^-z)` to predict calibrated probability `[0, 1]`."],
  ["ML · Mod IV–V Supervised", "KNN & Decision Trees", "KNN votes `k` nearest scaled peers (`k=1` overfits!); Decision Trees greedily split Gini purity & score feature importance."],

  ["ML · Mod VI–VII Eval & Cluster", "k-Fold Cross-Validation", "Rotates `k` validation slices inside Train, outputting honest `mean ± std` score without peeking at held-out Test."],
  ["ML · Mod VI–VII Eval & Cluster", "StratifiedKFold", "Guarantees minority classification labels keep balanced class percentages across every CV fold."],
  ["ML · Mod VI–VII Eval & Cluster", "Accuracy Paradox", "99% Negative class skews raw accuracy to 99% even on a useless model predicting Negative 100% of the time!"],
  ["ML · Mod VI–VII Eval & Cluster", "Precision vs Recall vs F1", "Precision `TP/(TP+FP)` limits False Alarms; Recall `TP/(TP+FN)` catches real Positives; F1 = harmonic mean."],
  ["ML · Mod VI–VII Eval & Cluster", "K-Means Centroid Loop & Scaling", "Repeat Assign nearest points -> Move centroids to means until stable; MUST `StandardScaler` first!"],
  ["ML · Mod VI–VII Eval & Cluster", "Elbow Method & Hierarchical", "Elbow picks K at steep Inertia (`WCSS`) bend; Hierarchical builds a Dendrogram tree needing no upfront `k`."],

  ["ML · Mod VIII–IX PCA & NN", "Curse of Dimensionality", "High dimensions scatter points evenly far apart, crippling unregularized distances & starving sparse bins."],
  ["ML · Mod VIII–IX PCA & NN", "PCA (`explained_variance_ratio_`)", "Unsupervised orthogonal rotation keeping maximum variance axes (e.g. 95%) AFTER StandardScaler."],
  ["ML · Mod VIII–IX PCA & NN", "Bagging vs Boosting", "Bagging / Random Forest builds diverse parallel trees (cuts Variance); Boosting builds sequential residual trees (cuts Bias)."],
  ["ML · Mod VIII–IX PCA & NN", "Random Forest Decorrelation", "Randomly subsamples both rows (bootstrap) & features (`max_features`) per split so trees vote cleanly."],
  ["ML · Mod VIII–IX PCA & NN", "Single Perceptron vs MLP & XOR", "One Perceptron draws one straight line (fails XOR!); multi-layer MLPs + ReLU solve non-linear decision surfaces."],
  ["ML · Mod VIII–IX PCA & NN", "Safe Model Deployment (`joblib`)", "Dump FULL `Pipeline([prep, model])` with `joblib.dump`, guard `FileNotFoundError` on load & pin deps."],
];

/* ═══════════════════════════════════════════════════════════════════════════
   MIXED BLITZ GENERATOR FOR SEM 3 SUBJECTS (Used in Practice Tab)
   ═══════════════════════════════════════════════════════════════════════════ */

export function buildSem3MixedBlitz(subjectId) {
  const configs = {
    ai: {
      id: "ai-mixed-blitz",
      title: "AI & Prompt Mixed Blitz",
      subtitle: "All quiz styles across CO1–CO5",
      vizId: "promptlab",
      keyIdea: {
        summary: "Rapid-fire mix testing 6-part prompts, Few-Shot JSON, grounded research, 4-stage Zapier/Make gates & Responsible AI.",
        invariant: "Structure prompts + Validate workflows + Keep humans in control.",
        time: "3 min blitz",
        space: "CO1–CO5 mix",
      },
      challenges: [
        {
          type: "truefalse",
          prompt: "An LLM always verifies historical statistics against a live authoritative database before outputting confident prose.",
          answer: false,
          explain: "Token prediction creates fluent text that can hallucinate citations unless retrieval/search grounding is active.",
        },
        {
          type: "matchpairs",
          prompt: "Match each AI concept to its best engineering habit:",
          pairs: [
            ["Few-Shot Demos", "2–3 examples locking JSON keys"],
            ["NotebookLM", "Quotes grounded in uploaded PDFs"],
            ["Stage 3 Validation", "Check allowed labels before output action"],
            ["Counterfactual Audit", "Swap demographic names to test fairness"],
          ],
          explain: "Pairs CO2 prompting, CO3 grounding, CO4 safety gates, and CO5 fairness.",
        },
        {
          type: "fillblank",
          prompt: "Complete the safe fallback step inside an AI automation workflow:",
          codeBefore: "if not valid_schema(ai_json):\n    route_to(",
          codeAfter: ")",
          options: ['"human_review_queue"', '"mass_customer_blast"', '"drop_all_tables"', '"ignore_forever"'],
          answer: '"human_review_queue"',
          explain: "Validation failures degrade cleanly into human review rather than corrupting live systems.",
        },
        {
          type: "predict",
          prompt: "Your Python helper generated by AI fails on an empty list `[]`. What missing CO3 step would have caught it immediately?",
          stateBox: "Generated def mean(nums): return sum(nums)/len(nums) -> ZeroDivisionError!",
          options: [
            "Asking for & running pytest edge-case tests locally (empty input check)",
            "Turning dark mode OFF",
            "Renaming `nums` to `z`",
            "Skipping execution completely",
          ],
          answer: "Asking for & running pytest edge-case tests locally (empty input check)",
          explain: "Running edge-case unit tests catches empty-list ZeroDivision bugs immediately.",
        },
        {
          type: "codeblocks",
          prompt: "Order the 4 canonical stages of an AI Workflow pipeline:",
          tokens: ["1. Trigger / Input", "2. AI Structured Prompt", "3. Deterministic Validation", "4. Output or Human Fallback"],
          answerTokens: ["1. Trigger / Input", "2. AI Structured Prompt", "3. Deterministic Validation", "4. Output or Human Fallback"],
          explain: "Canonical CO4 automation blueprint.",
        },
      ],
    },
    sepm: {
      id: "sepm-mixed-blitz",
      title: "SEPM Mixed Duolingo Blitz",
      subtitle: "SDLC, SRS, UML, BVA Testing, CPM & Scrum",
      vizId: "sepmlab",
      keyIdea: {
        summary: "Multi-mechanic sprint spanning Spiral/Agile SDLC, IEEE SRS Traceability, High Cohesion UML, Boundary Testing & PERT/CPM Slack.",
        invariant: "Catch req gaps early, test edges & protect Zero-Slack tasks.",
        time: "3 min blitz",
        space: "Mod I–V mix",
      },
      challenges: [
        {
          type: "truefalse",
          prompt: "High Coupling + Low Cohesion makes software easier to refactor cleanly over time.",
          answer: false,
          explain: "Target architecture is ALWAYS High Cohesion inside modules + Low Coupling between modules.",
        },
        {
          type: "matchpairs",
          prompt: "Match each SEPM artifact across Modules I–V:",
          pairs: [
            ["Spiral Model", "Risk analysis quadrant every loop"],
            ["RTM Matrix", "Links Requirement ID -> Design -> QA Tests"],
            ["Sequence Diagram", "Vertical time-ordered API calls"],
            ["Critical Path Task", "Zero Slack (LS - ES == 0)"],
          ],
          explain: "Covers SDLC, SRS, UML, and Project Management in one sweep.",
        },
        {
          type: "fillblank",
          prompt: "Complete Barry Boehm's PERT weighted task estimate formula:",
          codeBefore: "t_e = (O + 4*",
          codeAfter: " + P) / 6",
          options: ["M", "0", "KLOC", "Slack"],
          answer: "M",
          explain: "`M` (Most Likely) is weighted 4x relative to Optimistic `O` and Pessimistic `P`.",
        },
        {
          type: "predict",
          prompt: "Valid coupon price is INR [500 .. 5000], and buggy code checks `price > 500 && price <= 5000`. Which test input immediately catches the bug?",
          stateBox: "Boundary Values around Lower Edge = 499, 500, 501",
          options: ["500 (Exact lower edge)", "2500 (Midpoint)", "5001 (Top invalid)", "200 (Way below)"],
          answer: "500 (Exact lower edge)",
          explain: "Boundary Value Analysis checks `min=500`, exposing `>` instead of `>=` instantly.",
        },
        {
          type: "codeblocks",
          prompt: "Order the 4 Testing Levels from narrow code unit up to user sign-off:",
          tokens: ["1. Unit Testing", "2. Integration Testing", "3. System Testing", "4. Acceptance Testing (UAT)"],
          answerTokens: ["1. Unit Testing", "2. Integration Testing", "3. System Testing", "4. Acceptance Testing (UAT)"],
          explain: "Follows the standard V-Model / Testing Pyramid.",
        },
      ],
    },
    ml: {
      id: "ml-mixed-blitz",
      title: "ML Fundamentals Mixed Blitz",
      subtitle: "Sklearn Pipelines, Metrics, KMeans, PCA & MLP",
      vizId: "mllab",
      keyIdea: {
        summary: "Rapid challenge across leak-proof preprocessing, Overfitting vs Underfitting, Confusion Matrix F1, K-Means Elbow, PCA Scaling & joblib Pipelines.",
        invariant: "Split first -> Scale inside Pipeline -> Evaluate honestly.",
        time: "3 min blitz",
        space: "Mod I–IX mix",
      },
      challenges: [
        {
          type: "truefalse",
          prompt: "Calling `StandardScaler().fit_transform(X_all)` before splitting Train/Test causes Data Leakage.",
          answer: true,
          explain: "All preprocessing statistics must be learned exclusively from `X_train`!",
        },
        {
          type: "matchpairs",
          prompt: "Match each ML symptom to its exact fix or tool:",
          pairs: [
            ["Skewed salary w/ billion outlier blanks", 'SimpleImputer(strategy="median")'],
            ["Unordered City strings", "OneHotEncoder"],
            ["Cancer detection missing real patients", "Maximize Recall = TP/(TP+FN)"],
            ["Compress 40 correlated scaled dims", "PCA(n_components=0.95)"],
          ],
          explain: "Connects Modules III, VI, and VIII into practical engineering choices.",
        },
        {
          type: "fillblank",
          prompt: "Complete leak-proof test-set feature scaling in Scikit-Learn:",
          codeBefore: "X_tr_s = scaler.fit_transform(X_train)\nX_te_s = scaler.",
          codeAfter: "(X_test)",
          options: ["transform", "fit_transform", "predict_proba", "inertia_"],
          answer: "transform",
          explain: "Re-use training mean/std via `.transform(X_test)` instead of refitting.",
        },
        {
          type: "predict",
          prompt: "Degree-1 line gets Train MSE=22, Test MSE=24. Degree-2 curve gets Train MSE=2.1, Test MSE=2.4. Degree-8 hits Train MSE=0.01, Test MSE=81. Best model?",
          stateBox: "Compare generalization gap vs lowest Test MSE",
          options: [
            "Degree-2 (low bias, low variance, lowest Test MSE=2.4)",
            "Degree-8 (lowest Train MSE=0.01)",
            "Degree-1 (highest stability even though MSE=24)",
            "Random Guessing",
          ],
          answer: "Degree-2 (low bias, low variance, lowest Test MSE=2.4)",
          explain: "Degree-1 underfits; Degree-8 overfits violently; Degree-2 hits the generalization sweet spot.",
        },
        {
          type: "codeblocks",
          prompt: "Order a safe End-to-End Sklearn Production Workflow:",
          tokens: ["1. EDA + train_test_split", "2. Pipeline([Imputer, StandardScaler, Model])", "3. Evaluate 5-Fold CV + Test Confusion/MSE", "4. joblib.dump(pipe) with missing-file guard"],
          answerTokens: ["1. EDA + train_test_split", "2. Pipeline([Imputer, StandardScaler, Model])", "3. Evaluate 5-Fold CV + Test Confusion/MSE", "4. joblib.dump(pipe) with missing-file guard"],
          explain: "Protects against data leakage and train/serve skew end-to-end.",
        },
      ],
    },
    placepredict: PLACEPREDICT_MIXED_BLITZ,
  };
  return configs[subjectId] || configs.ml;
}
