import React, { useState } from "react";
import { motion } from "framer-motion";
import { VizShell, useFramePlayer } from "./VizShell.jsx";
import { APPLE_SPRING_SNAPPY } from "../../utils/appleMotion.js";

/* ═══════════════════════════════════════════════════════════════════════════
   1. AI TOOLS & PROMPT ENGINEERING VISUAL LAB (promptlab)
   ═══════════════════════════════════════════════════════════════════════════ */

const PROMPT_TABS = [
  ["anatomy", "6-Part Prompt"],
  ["fewshot", "Few-Shot JSON"],
  ["chain", "Prompt Chain"],
  ["workflow", "4-Stage Gate"],
  ["compare", "Tool Matrix"],
];

export function PromptWorkflowViz({ initialMode = "anatomy" }) {
  const validInit = PROMPT_TABS.some(([id]) => id === initialMode) ? initialMode : "anatomy";
  const [mode, setMode] = useState(validInit);
  const [failTest, setFailTest] = useState(false);

  const player = useFramePlayer(() => {
    if (mode === "anatomy") {
      return [
        { active: 0, hl: [0], msg: "Start with Role: tell AI what expert voice and student level to match.", out: "Voice locked: Senior CS Mentor" },
        { active: 1, hl: [0, 1], msg: "Add Context: supply safe background facts without any private PII.", out: "Context: Sorting O(n^2) bottleneck" },
        { active: 2, hl: [0, 1, 2], msg: "State Task: give one concrete action verb like refactor or explain.", out: "Action: Propose O(n log n) fix" },
        { active: 3, hl: [0, 1, 2, 3], msg: "Add Constraints: cap word count and ask for STE-100 English.", out: "Rule: <= 80 words, no jargon" },
        { active: 4, hl: [0, 1, 2, 3, 4], msg: "Lock Format: demand JSON or a clean Markdown table to stop fluff.", out: '{"fix":"Merge Sort","bigO":"O(n log n)"}' },
      ];
    }
    if (mode === "fewshot") {
      return [
        { active: 0, shot: 1, msg: "Zero-shot guesses formats randomly. Start by giving Shot 1 with strict keys.", out: 'Shot 1 -> {"tag":"BUG","prio":"P1"}' },
        { active: 1, shot: 2, msg: "Add contrast Shot 2 showing a feature request with identical JSON shape.", out: 'Shot 2 -> {"tag":"FEATURE","prio":"P2"}' },
        { active: 2, shot: 3, msg: "Send new ticket text. Model completes exact tag + prio keys cleanly.", out: '{"tag":"BILLING","prio":"P1"}' },
      ];
    }
    if (mode === "chain") {
      return [
        { active: 0, node: 0, msg: "Step 1 Extract: isolate raw claims and metrics from messy lecture PDFs.", out: "Extracted 4 metrics + page refs" },
        { active: 1, node: 1, msg: "Step 2 Verify: click citations or run Python checks before keeping claims.", out: "1 hallucinated metric removed!" },
        { active: 2, node: 2, msg: "Step 3 Format: turn verified facts into an 8-slide deck or JSON report.", out: "Clean 8-slide outline ready" },
      ];
    }
    if (mode === "workflow") {
      return [
        { active: 0, stage: 0, msg: "Stage 1 Trigger: New form arrives and strips secret tokens or emails.", out: "Input clean payload ready" },
        { active: 1, stage: 1, msg: "Stage 2 AI Step: Prompt classifies issue and drafts a structured reply.", out: failTest ? '{"tag":"UNKNOWN"}' : '{"tag":"BUG","prio":"P1"}' },
        { active: 2, stage: 2, msg: "Stage 3 Validation Gate: Check JSON keys and allowlisted tags.", out: failTest ? "GATE FAIL -> Safe Route!" : "GATE PASS -> Schema Valid" },
        { active: 3, stage: 3, msg: failTest ? "Stage 4 Fallback: Post error alert to #human-review queue." : "Stage 4 Output: Create Jira ticket & post clean Slack summary.", out: failTest ? "Human Review Alerted Safely" : "Jira #412 Created!" },
      ];
    }
    return [
      { active: 0, row: 0, msg: "Use Perplexity or NotebookLM when source citations matter most.", out: "Grounded research -> Verified cites" },
      { active: 1, row: 1, msg: "Use deterministic Python or Excel sums for exact arithmetic totals.", out: "Exact math -> Zero LLM guesses" },
      { active: 2, row: 2, msg: "Use AI Copilot + pytest for Python code, docs & edge-case tests.", out: "Code + local tests pass" },
    ];
  }, [mode, failTest]);

  const f = player.frame;

  const codeMap = {
    anatomy: [
      "Role: Senior Python TA for 2nd-year CS students.",
      "Context: Input list may be empty [] or large.",
      "Task: Write safe_mean() and explain each step.",
      "Constraints: Max 70 words, plain English.",
      'Format: JSON {"code": "...", "note": "..."}',
    ],
    fewshot: [
      'Ex 1: "Crash on login" -> {"tag":"BUG","prio":"P1"}',
      'Ex 2: "Add PDF export" -> {"tag":"FEATURE","prio":"P2"}',
      'Live: "Charged twice"  -> ??? (locks JSON schema)',
    ],
    chain: [
      "1. Prompt 1: Extract stats + page numbers ONLY",
      "2. Human / Rule Gate: Verify PDF numbers match",
      "3. Prompt 2: Format verified points into 8 slides",
    ],
    workflow: [
      "1. Trigger  : Form webhook -> strip PII",
      "2. AI Node  : Output JSON {tag, prio, draft}",
      "3. Validate : tag in ['BUG','BILLING','FEATURE']",
      "4. Route    : Valid -> Slack/Jira | Invalid -> Review",
    ],
    compare: [
      "Papers & PDFs  -> NotebookLM (citation-grounded)",
      "Exact Totals   -> Python / Excel formula (deterministic)",
      "Dev & UnitTest -> Copilot + local pytest runner",
    ],
  };

  return (
    <VizShell
      title="AI Tools & Prompt Engineering Lab"
      subtitle="See 6-part prompts, Few-Shot JSON, chaining & validation gates animate step-by-step"
      codeBadge="Prompt / Python"
      tabs={PROMPT_TABS}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode === "workflow" && (
          <button
            type="button"
            onClick={() => setFailTest((v) => !v)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
              failTest
                ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1F28] text-stone-700 dark:text-slate-200"
            }`}
          >
            Simulate: {failTest ? "Invalid AI Output (Fallback)" : "Valid JSON Output"}
          </button>
        )
      }
      player={player}
      pseudocode={codeMap[mode]}
      activeLine={f.active ?? -1}
      narration={f.msg}
      vars={{ Stage: PROMPT_TABS.find(([id]) => id === mode)?.[1], State: f.out || "Ready" }}
      facts={[["Pattern", "6-Part Spec"], ["Safety", "Stage 3 Gate"], ["Control", "Human-in-Loop"]]}
      howItClicks="Probabilistic AI drafts fast; Validation Gates and Humans guarantee trust."
    >
      {mode === "anatomy" && (
        <div className="space-y-3 py-2">
          <div className="flex flex-wrap justify-center gap-2">
            {["Role", "Context", "Task", "Constraints", "Format"].map((slot, i) => {
              const on = (f.hl || []).includes(i);
              return (
                <div
                  key={slot}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                    on
                      ? "bg-[#157A4B] border-[#157A4B] text-white"
                      : "bg-[var(--bg-subtle)] border-[var(--border-soft)] text-[var(--text-muted)]"
                  }`}
                >
                  {i + 1}. {slot}
                </div>
              );
            })}
          </div>
          <div className="rounded-xl bg-[#141413] border border-[var(--border-soft)] px-3.5 py-2.5 font-mono text-xs text-[#6EE7B7] text-center">
            {f.out}
          </div>
        </div>
      )}

      {mode === "fewshot" && (
        <div className="space-y-2.5 py-1">
          {[
            { label: "Shot 1 (Demo)", inp: '"Crash on login"', res: '{"tag":"BUG","prio":"P1"}' },
            { label: "Shot 2 (Demo)", inp: '"Add PDF export"', res: '{"tag":"FEATURE","prio":"P2"}' },
            { label: "Target Output", inp: '"Charged twice"', res: '{"tag":"BILLING","prio":"P1"}' },
          ].map((row, idx) => {
            const active = (f.shot || 1) >= idx + 1;
            const current = (f.shot || 1) === idx + 1;
            return (
              <div
                key={row.label}
                className={`rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono transition-colors ${
                  current
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--text-main)]"
                    : active
                    ? "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-main)]"
                    : "border-[var(--border-soft)] opacity-45"
                }`}
              >
                <span className="font-sans font-semibold">{row.label}: {row.inp}</span>
                <span className="text-[var(--accent-primary)] font-semibold">{active ? row.res : "..."}</span>
              </div>
            );
          })}
        </div>
      )}

      {mode === "chain" && (
        <div className="flex flex-wrap items-center justify-center gap-2 py-3">
          {["1. Extract Claims", "2. Cite / Rule Check", "3. Format Output"].map((lbl, idx) => {
            const on = f.node === idx;
            return (
              <React.Fragment key={lbl}>
                <div
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                    on
                      ? "border-[#157A4B] bg-[#157A4B] text-white"
                      : (f.node ?? 0) > idx
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                      : "border-[var(--border-soft)] text-[var(--text-muted)]"
                  }`}
                >
                  {lbl}
                </div>
                {idx < 2 && <span className="font-mono font-semibold text-[var(--text-muted)]">&rarr;</span>}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {mode === "workflow" && (
        <div className="space-y-3 py-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {["1. Input", "2. AI Prompt", "3. Validate", failTest ? "4. #Review Alert" : "4. Create Jira"].map((lbl, i) => {
              const cur = f.stage === i;
              const warn = failTest && i >= 2 && (f.stage ?? 0) >= i;
              return (
                <div
                  key={lbl}
                  className={`rounded-xl border p-2.5 text-center text-xs font-semibold transition-colors ${
                    warn
                      ? "border-[#A66F14] bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      : cur
                      ? "border-[#157A4B] bg-[#157A4B] text-white"
                      : "border-[var(--border-soft)] text-[var(--text-muted)]"
                  }`}
                >
                  {lbl}
                </div>
              );
            })}
          </div>
          <div className="rounded-xl bg-[#141413] border border-[var(--border-soft)] px-3 py-2 font-mono text-xs text-stone-200 text-center">
            {f.out}
          </div>
        </div>
      )}

      {mode === "compare" && (
        <div className="space-y-2 py-1">
          {[
            { tool: "NotebookLM / Perplexity", fit: "Academic PDFs & Verified Citations", badge: "Accuracy 1st" },
            { tool: "Python / Spreadsheet Formula", fit: "Exact totals, sorting & financial math", badge: "Zero Drift" },
            { tool: "Copilot + Local Pytest", fit: "Function boilerplate & automated tests", badge: "Verified Code" },
          ].map((item, idx) => (
            <div
              key={item.tool}
              className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-xs transition-colors ${
                f.row === idx
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--text-main)]"
                  : "border-[var(--border-soft)] text-[var(--text-muted)]"
              }`}
            >
              <div>
                <div className="font-semibold text-[var(--text-main)]">{item.tool}</div>
                <div className="text-[11px] opacity-85">{item.fit}</div>
              </div>
              <span className="rounded-lg bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] px-2 py-0.5 text-[10px] font-mono font-semibold">
                {item.badge}
              </span>
            </div>
          ))}
        </div>
      )}
    </VizShell>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. SOFTWARE ENGINEERING & PROJECT MANAGEMENT LAB (sepmlab)
   ═══════════════════════════════════════════════════════════════════════════ */

const SEPM_TABS = [
  ["cpm", "CPM Graph"],
  ["scrum", "Scrum Burndown"],
  ["sdlc", "SDLC & Cost"],
  ["testing", "BVA & BDD"],
  ["uml", "UML State"],
  ["reqs", "RTM Trace"],
];

export function SepmProjectViz({ initialMode = "cpm" }) {
  const validInit = SEPM_TABS.some(([id]) => id === initialMode) ? initialMode : "cpm";
  const [mode, setMode] = useState(validInit);

  const player = useFramePlayer(() => {
    if (mode === "cpm") {
      return [
        { active: 0, pass: "fwd", critical: [], msg: "Forward Pass builds ES and EF. Task A finishes Day 3.", vars: { A: "0..3", B: "3..9", C: "3..5", D: "9..13" } },
        { active: 1, pass: "bwd", critical: ["A", "B", "D"], msg: "Backward Pass finds LF and LS. Path A -> B -> D has 0 Slack!", vars: { TotalDays: "13d", Critical: "A-B-D", C_Slack: "4d cushion" } },
      ];
    }
    if (mode === "scrum") {
      return [
        { active: 0, dayIdx: 2, msg: "Days 1-4 track smoothly down near the dashed ideal burn line.", vars: { SprintDay: 3, Remaining: "28 pts" } },
        { active: 1, dayIdx: 4, msg: "Alert on Day 6! Mid-sprint scope creep pushes remaining points UP to 32.", vars: { SprintDay: 6, Alert: "+14 pts Scope Creep" } },
        { active: 2, dayIdx: 6, msg: "Team cuts non-critical stretch task and burns cleanly down by Day 10.", vars: { SprintDay: 10, Completed: "40 / 40 pts" } },
      ];
    }
    if (mode === "sdlc") {
      return [
        { active: 0, phase: 0, msg: "Waterfall: fixing a requirement mistake early costs only 1x effort.", vars: { Phase: "Requirements", FixCost: "1x" } },
        { active: 1, phase: 1, msg: "Wait until Coding & Testing: same bug now costs 5x to 15x rework.", vars: { Phase: "Build/Test", FixCost: "10x" } },
        { active: 2, phase: 2, msg: "Wait until Production: defect costs 50x! Agile & Spiral verify early.", vars: { Phase: "Production", FixCost: "50x" } },
      ];
    }
    if (mode === "testing") {
      return [
        { active: 0, edge: 0, msg: "BVA tests edge 17 (min-1): passes invalid check safely.", vars: { Input: 17, Spec: "Invalid" } },
        { active: 1, edge: 1, msg: "BUG EXPOSED at Boundary 18! Code checked `age > 18` instead of `>= 18`.", vars: { Input: 18, Status: "BUG FOUND!" } },
        { active: 2, edge: 3, msg: "Boundary 60 & 61 verify upper threshold cleanly before shipping.", vars: { Edges: "17,18,60,61", Rule: ">= 18 && <= 60" } },
      ];
    }
    if (mode === "uml") {
      return [
        { active: 0, st: 0, msg: "Order starts in [Created]. No rider or shipping state unlocked yet.", vars: { State: "Created" } },
        { active: 1, st: 1, msg: "Payment succeeds -> transition Guard [amt > 0] moves to [Paid].", vars: { State: "Paid" } },
        { active: 2, st: 2, msg: "Dispatch triggers [Shipped] then [Delivered]. Invalid jumps blocked!", vars: { State: "Shipped -> Delivered" } },
      ];
    }
    return [
      { active: 0, col: 0, msg: "SRS ID [FR-01] defines OTP login unambiguously.", vars: { Req: "FR-01" } },
      { active: 1, col: 1, msg: "RTM maps [FR-01] forward to Sequence UML and `auth.js`.", vars: { Linked: "Seq_Auth + auth.js" } },
      { active: 2, col: 2, msg: "QA Test [TC-01] proves [FR-01] is verified before launch.", vars: { Coverage: "100% Traced" } },
    ];
  }, [mode]);

  const f = player.frame;

  const codeMap = {
    cpm: [
      "Forward Pass  : EF = ES + duration",
      "Critical Path : Slack = LS - ES == 0 (A -> B -> D = 13d)",
    ],
    scrum: [
      "Ideal Line    : Linear burn from 40 pts -> 0 pts",
      "Day 6 Spike   : +Scope added mid-sprint -> warn PO",
      "Day 10 Close  : Sprint Review + Retrospective",
    ],
    sdlc: [
      "Planning Fix  : 1x cost (edit SRS sentence)",
      "Code/QA Fix   : 10x cost (rewrite module + tests)",
      "Live Prod Fix : 50x cost (hotfix + user notice)",
    ],
    testing: [
      "Lower Edges   : age = 17 (False), 18 (Boundary!)",
      "Bug Found     : if (age > 18) fails on age == 18!",
      "Upper Edges   : age = 60 (True), 61 (False)",
    ],
    uml: [
      "[Created] --(pay_ok [amt>0])--> [Paid]",
      "[Paid]    --(dispatch)--------> [Shipped]",
      "[Shipped] --(handoff)---------> [Delivered]",
    ],
    reqs: [
      "FR-01 : System resets password with OTP",
      "Link  : Seq_OTP + otp_service.py",
      "QA    : TC-01 BVA Pass (0 forgotten specs)",
    ],
  };

  return (
    <VizShell
      title="SEPM Process, CPM & Scrum Lab"
      subtitle="Animate Critical Path Slack, Scrum Burndowns, BVA Bugs & UML States"
      codeBadge="SEPM / CPM"
      tabs={SEPM_TABS}
      activeTab={mode}
      onTab={setMode}
      player={player}
      pseudocode={codeMap[mode]}
      activeLine={f.active ?? -1}
      narration={f.msg}
      vars={f.vars || { Mode: mode.toUpperCase() }}
      facts={[["Design", "High Cohesion"], ["Critical Path", "Slack == 0"], ["QA", "BVA Edges"]]}
      howItClicks="Visual schedules, traceability matrices & boundary checks stop late-stage chaos."
    >
      {mode === "cpm" && (
        <svg viewBox="0 0 420 155" className="w-full h-40">
          {[
            [70, 78, 175, 42, true],
            [70, 78, 175, 114, false],
            [205, 42, 315, 78, true],
            [205, 114, 315, 78, false],
          ].map(([x1, y1, x2, y2, isCrit], i) => {
            const hl = isCrit && (f.critical || []).length > 0;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={hl ? "#FFC800" : "#94A3B8"}
                strokeWidth={hl ? 4 : 2}
                strokeDasharray={isCrit ? undefined : "4 3"}
              />
            );
          })}
          {[
            { id: "A", x: 55, y: 78, d: "3d", s: "S=0" },
            { id: "B", x: 190, y: 42, d: "6d", s: "S=0" },
            { id: "C", x: 190, y: 114, d: "2d", s: "S=4d" },
            { id: "D", x: 330, y: 78, d: "4d", s: "S=0" },
          ].map((nd) => {
            const isCrit = (f.critical || []).includes(nd.id);
            return (
              <g key={nd.id}>
                <rect
                  x={nd.x - 36}
                  y={nd.y - 24}
                  width="72"
                  height="48"
                  rx="12"
                  fill={isCrit ? "#FFC800" : "#1C1F28"}
                  stroke={isCrit ? "#E5A400" : "#475569"}
                  strokeWidth="2"
                />
                <text
                  x={nd.x}
                  y={nd.y - 2}
                  textAnchor="middle"
                  className="text-[11px] font-bold"
                  fill={isCrit ? "#1C1917" : "#F8FAFC"}
                >
                  {nd.id} ({nd.d})
                </text>
                <text
                  x={nd.x}
                  y={nd.y + 13}
                  textAnchor="middle"
                  className="text-[10px] font-mono font-bold"
                  fill={isCrit ? "#78350F" : "#38BDF8"}
                >
                  {nd.s}
                </text>
              </g>
            );
          })}
        </svg>
      )}

      {mode === "scrum" && (
        <svg viewBox="0 0 400 155" className="w-full h-40">
          <line x1="40" y1="20" x2="40" y2="128" stroke="#64748B" strokeWidth="1.5" />
          <line x1="40" y1="128" x2="375" y2="128" stroke="#64748B" strokeWidth="1.5" />
          <line x1="45" y1="26" x2="365" y2="125" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
          <polyline
            fill="none"
            stroke="#58CC02"
            strokeWidth="3"
            points={[
              [45, 26],
              [100, 42],
              [155, 62],
              [210, 82],
              [245, 48],
              [305, 86],
              [365, 124],
            ]
              .slice(0, Math.min(7, (f.dayIdx ?? 2) + 2))
              .map(([x, y]) => `${x},${y}`)
              .join(" ")}
          />
          {(f.dayIdx ?? 0) >= 4 && (
            <circle cx="245" cy="48" r="6" fill="#FF3B30" />
          )}
          <text x="52" y="20" className="text-[10px] font-bold fill-stone-500 dark:fill-slate-400">
            40 Story Pts (Dashed = Ideal)
          </text>
          {(f.dayIdx ?? 0) >= 4 && (
            <text x="255" y="45" className="text-[10px] font-extrabold fill-[#FF3B30]">
              Day 6 Scope Spike!
            </text>
          )}
        </svg>
      )}

      {mode === "sdlc" && (
        <div className="flex items-end justify-center gap-5 py-2 h-36">
          {[
            { name: "1. Plan", h: 24, cost: "1x", cls: "bg-[#157A4B]" },
            { name: "2. Code/QA", h: 58, cost: "10x", cls: "bg-[#A66F14]" },
            { name: "3. Live Prod", h: 98, cost: "50x", cls: "bg-[#C84B31]" },
          ].map((b, i) => (
            <div key={b.name} className="flex flex-col items-center gap-1.5">
              <span className="font-mono text-xs font-semibold text-[var(--text-main)]">{b.cost}</span>
              <div
                style={{ height: `${b.h}px` }}
                className={`w-16 rounded-t-lg ${b.cls} ${f.phase === i ? "ring-2 ring-[var(--text-main)] ring-offset-2 ring-offset-[var(--bg-surface)]" : "opacity-65"}`}
              />
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">{b.name}</span>
            </div>
          ))}
        </div>
      )}

      {mode === "testing" && (
        <div className="flex flex-wrap justify-center gap-2 py-3">
          {[
            { v: "17 (min-1)", res: "Invalid ✓" },
            { v: "18 (min BUG!)", res: "Off-by-one ✗" },
            { v: "60 (max)", res: "Valid ✓" },
            { v: "61 (max+1)", res: "Invalid ✓" },
          ].map((b, i) => (
            <div
              key={b.v}
              className={`rounded-xl border px-3 py-2 text-center text-xs font-mono font-semibold ${
                i === 1 && f.edge === 1
                  ? "border-[#C84B31] bg-[#C84B31]/15 text-[#C84B31]"
                  : f.edge === i
                  ? "border-[#157A4B] bg-[#157A4B] text-white"
                  : "border-[var(--border-soft)] text-[var(--text-main)]"
              }`}
            >
              <div>{b.v}</div>
              <div className="text-[10px] opacity-85">{b.res}</div>
            </div>
          ))}
        </div>
      )}

      {mode === "uml" && (
        <div className="flex flex-wrap items-center justify-center gap-2 py-3">
          {["Created", "Paid [amt>0]", "Shipped", "Delivered"].map((st, i) => (
            <React.Fragment key={st}>
              <div
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                  f.st === i
                    ? "bg-[#157A4B] border-[#157A4B] text-white"
                    : "border-[var(--border-soft)] text-[var(--text-muted)]"
                }`}
              >
                {st}
              </div>
              {i < 3 && <span className="font-mono font-semibold text-[var(--text-muted)]">&rarr;</span>}
            </React.Fragment>
          ))}
        </div>
      )}

      {mode === "reqs" && (
        <div className="grid grid-cols-3 gap-2 py-3 text-center text-xs">
          {["FR-01\nSRS Spec", "Seq_OTP\nUML + Code", "TC-01\nQA Verified"].map((box, i) => (
            <div
              key={box}
              className={`rounded-xl border p-3 whitespace-pre-line font-semibold ${
                (f.col ?? 0) >= i
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                  : "border-[var(--border-soft)] opacity-45"
              }`}
            >
              {box}
            </div>
          ))}
        </div>
      )}
    </VizShell>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. MACHINE LEARNING FUNDAMENTALS LAB (mllab)
   ═══════════════════════════════════════════════════════════════════════════ */

const ML_TABS = [
  ["regression", "Poly Fit"],
  ["metrics", "Confusion / F1"],
  ["kmeans", "K-Means + Elbow"],
  ["scaling", "Scale Features"],
  ["pca", "PCA Variance"],
  ["perceptron", "Perceptron XOR"],
  ["pipeline", "CV & Leak Check"],
];

export function MlFundamentalsViz({ initialMode = "regression" }) {
  const validInit = ML_TABS.some(([id]) => id === initialMode) ? initialMode : "regression";
  const [mode, setMode] = useState(validInit);
  const [thresh, setThresh] = useState(0.5);

  // Confusion matrix recalculates live as threshold moves on 100 validation points
  const cm =
    thresh <= 0.35
      ? { tp: 45, fn: 5, fp: 25, tn: 25 }
      : thresh <= 0.65
      ? { tp: 40, fn: 10, fp: 8, tn: 42 }
      : { tp: 28, fn: 22, fp: 2, tn: 48 };
  const prec = cm.tp / (cm.tp + cm.fp);
  const rec = cm.tp / (cm.tp + cm.fn);
  const f1 = (2 * prec * rec) / (prec + rec);

  const player = useFramePlayer(() => {
    if (mode === "regression") {
      return [
        { active: 0, deg: 1, trainMse: 19.4, testMse: 21.0, msg: "Degree 1 straight line misses the curve: High Bias Underfitting." },
        { active: 1, deg: 2, trainMse: 2.1, testMse: 2.3, msg: "Degree 2 smooth curve captures true signal: Best Test MSE = 2.3!" },
        { active: 2, deg: 6, trainMse: 0.05, testMse: 49.8, msg: "Degree 6 wiggles to hit noise: Train MSE ~0 while Test MSE spikes!" },
      ];
    }
    if (mode === "kmeans") {
      return [
        { active: 0, step: 0, msg: "Step 1: Drop k=3 random cluster centroids on scaled features." },
        { active: 1, step: 1, msg: "Step 2: Assign every data point to its closest Euclidean centroid." },
        { active: 2, step: 2, msg: "Step 3: Move each centroid to cluster mean -> Inertia converges at Elbow k=3!" },
      ];
    }
    if (mode === "scaling") {
      return [
        { active: 0, scaled: false, msg: "Raw scale: Salary (80,000) completely swamps Age (25) inside distance formulas." },
        { active: 1, scaled: true, msg: "StandardScaler Z-score puts every feature near [-2, +2] cleanly!" },
      ];
    }
    if (mode === "pca") {
      return [
        { active: 0, keep: 1, msg: "PC1 captures 68% total dataset variance along the widest spread axis." },
        { active: 1, keep: 2, msg: "PC1 + PC2 retain 92% variance! Drop PC3 & PC4 with minimal loss." },
      ];
    }
    if (mode === "perceptron") {
      return [
        { active: 0, mlp: false, msg: "Single Perceptron draws ONE line: impossible to separate opposite XOR pairs!" },
        { active: 1, mlp: true, msg: "Adding 2 hidden ReLU neurons folds space cleanly -> 100% XOR accuracy!" },
      ];
    }
    if (mode === "pipeline") {
      return [
        { active: 0, fold: 1, msg: "Fold 1: Fit Imputer & Scaler on Folds 2..5 ONLY, score Fold 1." },
        { active: 1, fold: 3, msg: "Rotate across 5 folds to compute honest mean ± std with ZERO leakage." },
      ];
    }
    return [
      { active: 0, msg: "Slide the probability threshold above to watch Precision vs Recall tradeoff." },
    ];
  }, [mode]);

  const f = player.frame;

  const codeMap = {
    regression: [
      "Degree 1 : High Train MSE (19.4) -> Underfit",
      "Degree 2 : Low Test MSE  ( 2.3) -> Best Generalization",
      "Degree 6 : Train 0.05 vs Test 49.8 -> Overfit!",
    ],
    metrics: [
      "Precision = TP / (TP + FP)  # Curbs False Alarms",
      "Recall    = TP / (TP + FN)  # Catches Real Positives",
      "F1        = 2 * P * R / (P + R)",
    ],
    kmeans: [
      "1. Seed k=3 centroids on StandardScaled points",
      "2. Assign points to min ||x - centroid||^2",
      "3. Update centroids = mean(cluster) -> repeat",
    ],
    scaling: [
      "# Unscaled: Salary delta 5000 >> Age delta 10",
      "StandardScaler().fit_transform(X_train) -> mean=0, std=1",
    ],
    pca: [
      "PC1 retains 68% variance (standardize FIRST!)",
      "PC1 + PC2 keep 92% -> cut dims in half cleanly",
    ],
    perceptron: [
      "Single Perceptron: w1*x1 + w2*x2 + b >= 0  (Fails XOR!)",
      "MLPClassifier(hidden=(4,), activation='relu') -> Solves XOR!",
    ],
    pipeline: [
      "pipe = Pipeline([('sc', StandardScaler()), ('clf', model)])",
      "cross_val_score(pipe, X_train, y_train, cv=5)",
    ],
  };

  return (
    <VizShell
      title="Machine Learning Fundamentals Lab"
      subtitle="See Overfitting, Confusion Metrics, K-Means, PCA, Scaling & Perceptron XOR"
      codeBadge="Python / Sklearn"
      tabs={ML_TABS}
      activeTab={mode}
      onTab={setMode}
      extraToolbar={
        mode === "metrics" && (
          <div className="flex items-center gap-2 text-xs font-bold text-stone-700 dark:text-slate-200">
            <span>Threshold:</span>
            {[0.25, 0.5, 0.75].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setThresh(t)}
                className={`rounded-lg px-2.5 py-1 border font-mono ${
                  thresh === t
                    ? "border-[#157A4B] bg-[#157A4B] text-white"
                    : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )
      }
      player={player}
      pseudocode={codeMap[mode]}
      activeLine={f.active ?? -1}
      narration={f.msg}
      vars={
        mode === "regression"
          ? { Degree: f.deg, TrainMSE: f.trainMse, TestMSE: f.testMse }
          : mode === "metrics"
          ? { Precision: prec.toFixed(2), Recall: rec.toFixed(2), F1: f1.toFixed(2) }
          : { View: ML_TABS.find(([id]) => id === mode)?.[1] }
      }
      facts={[["Safety", "Zero Leakage"], ["Generalize", "Train vs Test"], ["Scaling", "Std for Dist/PCA"]]}
      howItClicks="Good ML balances complexity against unseen validation data so the model never memorizes noise."
    >
      {mode === "regression" && (
        <svg viewBox="0 0 380 155" className="w-full h-40">
          {[
            [45, 118],
            [95, 86],
            [145, 62],
            [205, 58],
            [260, 74],
            [325, 112],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="5" fill="#1F5E8C" />
          ))}
          {f.deg === 1 && <line x1="35" y1="88" x2="340" y2="82" stroke="#A66F14" strokeWidth="3" />}
          {f.deg === 2 && (
            <path d="M 35 125 Q 190 20 340 122" fill="none" stroke="#157A4B" strokeWidth="3.5" />
          )}
          {f.deg === 6 && (
            <path
              d="M 35 130 L 45 118 L 70 100 L 95 86 L 120 42 L 145 62 L 175 75 L 205 58 L 235 45 L 260 74 L 295 125 L 325 112 L 345 68"
              fill="none"
              stroke="#C84B31"
              strokeWidth="3"
            />
          )}
          <text x="16" y="20" className="text-[11px] font-semibold fill-[var(--text-main)]">
            Degree {f.deg} · Train MSE: {f.trainMse} · Test MSE: {f.testMse}
          </text>
        </svg>
      )}

      {mode === "metrics" && (
        <div className="grid grid-cols-2 gap-2.5 max-w-sm mx-auto py-1 text-center text-xs">
          <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] p-2.5">
            <div className="font-mono text-lg font-semibold text-[var(--accent-primary)]">TP: {cm.tp}</div>
            <div className="font-medium">True Positive</div>
          </div>
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/12 p-2.5">
            <div className="font-mono text-lg font-semibold text-[#A66F14] dark:text-amber-300">FP: {cm.fp}</div>
            <div className="font-medium">False Alarm</div>
          </div>
          <div className="rounded-xl border border-[#C84B31]/40 bg-[#C84B31]/12 p-2.5">
            <div className="font-mono text-lg font-semibold text-[#C84B31]">FN: {cm.fn}</div>
            <div className="font-medium">Missed Case</div>
          </div>
          <div className="rounded-xl border border-[#1F5E8C]/40 bg-[#1F5E8C]/12 p-2.5">
            <div className="font-mono text-lg font-semibold text-[#1F5E8C] dark:text-sky-300">TN: {cm.tn}</div>
            <div className="font-medium">True Negative</div>
          </div>
        </div>
      )}

      {mode === "kmeans" && (
        <svg viewBox="0 0 380 155" className="w-full h-40">
          {[
            [65, 45, 0],
            [82, 58, 0],
            [52, 68, 0],
            [185, 110, 1],
            [205, 122, 1],
            [220, 96, 1],
            [300, 44, 2],
            [320, 58, 2],
            [312, 32, 2],
          ].map(([cx, cy, g], i) => {
            const col = f.step === 0 ? "#94A3B8" : g === 0 ? "#58CC02" : g === 1 ? "#0A84FF" : "#BF5AF2";
            return <circle key={i} cx={cx} cy={cy} r="6" fill={col} />;
          })}
          {(f.step === 0
            ? [[120, 80, "#58CC02"], [175, 72, "#0A84FF"], [250, 82, "#BF5AF2"]]
            : f.step === 1
            ? [[95, 68, "#58CC02"], [192, 95, "#0A84FF"], [285, 60, "#BF5AF2"]]
            : [[66, 57, "#58CC02"], [203, 109, "#0A84FF"], [310, 45, "#BF5AF2"]]
          ).map(([x, y, c], idx) => (
            <polygon key={idx} points={`${x},${y - 9} ${x + 9},${y + 7} ${x - 9},${y + 7}`} fill={c} stroke="#fff" strokeWidth="1.5" />
          ))}
        </svg>
      )}

      {mode === "scaling" && (
        <div className="space-y-3 py-2">
          {[
            { name: "Salary", raw: "80,000", rawW: "95%", sc: "+0.82", scW: "58%" },
            { name: "Age", raw: "25", rawW: "6%", sc: "-0.45", scW: "44%" },
          ].map((row) => (
            <div key={row.name} className="space-y-1 text-xs">
              <div className="flex justify-between font-bold">
                <span>{row.name}</span>
                <span className="font-mono">{f.scaled ? `Z = ${row.sc}` : `Raw = ${row.raw}`}</span>
              </div>
              <div className="h-3 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-soft)] overflow-hidden">
                <div
                  style={{ width: f.scaled ? row.scW : row.rawW }}
                  className={`h-full rounded-full transition-all duration-300 ${f.scaled ? "bg-[#157A4B]" : "bg-[#A66F14]"}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {mode === "pca" && (
        <div className="flex items-end justify-center gap-4 py-2 h-36">
          {[
            { pc: "PC1", v: "68%", h: 88 },
            { pc: "PC2", v: "24%", h: 36 },
            { pc: "PC3", v: "5%", h: 10 },
            { pc: "PC4", v: "3%", h: 7 },
          ].map((b, i) => (
            <div key={b.pc} className="flex flex-col items-center gap-1">
              <span className="font-mono text-xs font-semibold">{b.v}</span>
              <div
                style={{ height: `${b.h}px` }}
                className={`w-12 rounded-t-lg ${i < (f.keep ?? 2) ? "bg-[#157A4B]" : "bg-[var(--border-soft)]"}`}
              />
              <span className="text-[11px] font-semibold">{b.pc}</span>
            </div>
          ))}
        </div>
      )}

      {mode === "perceptron" && (
        <svg viewBox="0 0 360 155" className="w-full h-40">
          <circle cx="115" cy="115" r="9" fill="#1F5E8C" />
          <circle cx="245" cy="38" r="9" fill="#1F5E8C" />
          <rect x="106" y="29" width="18" height="18" rx="4" fill="#A66F14" />
          <rect x="236" y="106" width="18" height="18" rx="4" fill="#A66F14" />
          {!f.mlp ? (
            <line x1="75" y1="85" x2="290" y2="55" stroke="#C84B31" strokeWidth="3" strokeDasharray="5 4" />
          ) : (
            <>
              <line x1="115" y1="20" x2="235" y2="140" stroke="#157A4B" strokeWidth="3" />
              <line x1="115" y1="140" x2="235" y2="20" stroke="#157A4B" strokeWidth="3" />
            </>
          )}
          <text x="14" y="20" className="text-[11px] font-semibold fill-[var(--text-main)]">
            {f.mlp ? "MLP Hidden ReLU solves XOR (100%)" : "1 Line Fails XOR (Blue vs Ochre diagonals)"}
          </text>
        </svg>
      )}

      {mode === "pipeline" && (
        <div className="flex flex-wrap justify-center gap-2 py-4">
          {[1, 2, 3, 4, 5].map((n) => {
            const val = n === (f.fold || 1);
            return (
              <div
                key={n}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  val
                    ? "border-[#A66F14] bg-[#A66F14] text-white"
                    : "border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-main)]"
                }`}
              >
                Fold {n} {val ? "(Val)" : "(Train)"}
              </div>
            );
          })}
        </div>
      )}
    </VizShell>
  );
}
