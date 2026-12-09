import React from "react";
import { motion } from "framer-motion";
import {
  STORY_EASE,
  STORY_TRANS,
  SC,
  FONT,
  MONO,
  useStoryPhase,
  AnimStage,
} from "./storyAnimBase.jsx";

/* ═══════════════════════════════════════════════════════════════════
   9 LOOPING STORY ANIMATIONS · S2 ML Campaign Response Predictor (#32)
   Every beat follows the lesson's story card, and every number shown
   matches the story text in mlCampaignCurriculum.js.
   ═══════════════════════════════════════════════════════════════════ */

const SNAP = { duration: 0 };

function Tick({ x, y, color = SC.green }) {
  return (
    <polyline
      points={`${x - 5},${y} ${x - 1.5},${y + 4} ${x + 5.5},${y - 5}`}
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Cross({ x, y, color = SC.accent }) {
  return (
    <g stroke={color} strokeWidth="2" strokeLinecap="round">
      <line x1={x - 4.5} y1={y - 4.5} x2={x + 4.5} y2={y + 4.5} />
      <line x1={x + 4.5} y1={y - 4.5} x2={x - 4.5} y2={y + 4.5} />
    </g>
  );
}

const TONES = {
  ink: [SC.paper, SC.ink],
  muted: [SC.fill, SC.muted],
  green: [SC.greenSoft, SC.green],
  amber: [SC.amberSoft, SC.amber],
  accent: [SC.accentSoft, SC.accent],
  blue: [SC.blueSoft, SC.blue],
};

/* A rounded label box with centred text. */
function Chip({ x, y, w, h = 20, text, tone = "ink", size = 10, font = MONO, weight = 600 }) {
  const [bg, fg] = TONES[tone];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={bg} stroke={fg} strokeWidth="1.2" />
      <text x={x + w / 2} y={y + h / 2 + size * 0.36} textAnchor="middle" fill={fg} fontSize={size} fontFamily={font} fontWeight={weight}>
        {text}
      </text>
    </g>
  );
}

/* A stick figure. (x, y) is the centre of the head. */
function Person({ x, y, color = SC.ink, s = 1, fill = SC.paper }) {
  const r = 7 * s;
  return (
    <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
      <circle cx={x} cy={y} r={r} fill={fill} />
      <line x1={x} y1={y + r} x2={x} y2={y + r + 22 * s} />
      <line x1={x - 10 * s} y1={y + r + 8 * s} x2={x + 10 * s} y2={y + r + 8 * s} />
      <line x1={x} y1={y + r + 22 * s} x2={x - 8 * s} y2={y + r + 36 * s} />
      <line x1={x} y1={y + r + 22 * s} x2={x + 8 * s} y2={y + r + 36 * s} />
    </g>
  );
}

/* Fades a group in and out with the story clock. */
function Show({ on, children, dy = 4, fade = 0 }) {
  return (
    <motion.g initial={false} animate={{ opacity: on ? 1 : fade, y: on ? 0 : dy }} transition={STORY_TRANS}>
      {children}
    </motion.g>
  );
}

/* ── s2ml-u1-l1 · Meena's mango notebook ───────────────────────────── */
const MANGO_NOTES = [
  { feel: "soft", ans: "sweet" },
  { feel: "hard", ans: "sour" },
  { feel: "soft", ans: "sweet" },
  { feel: "soft", ans: "sour" },
  { feel: "soft", ans: "sweet" },
];
const noteY = (i) => 74 + i * 20;

function AnimMangoNotebook() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Meena tasted 100 mangoes and noted each: soft or hard, sweet or sour",
    "2. A new crate arrives. She feels one mango: it is soft",
    "3. Soft mangoes in her notes were mostly sweet, so she guesses sweet",
    "4. Learning from examples that have answers is supervised learning",
    "5. The project learns from 4,521 bank customers, and 521 said yes",
  ];
  return (
    <AnimStage label="Looping animation of a mango seller using her notebook of tasted mangoes to guess if a new mango is sweet" step={step} total={5} beatText={beats[step]}>
      {/* Meena at her stall */}
      <Person x={34} y={58} />
      <rect x="10" y="108" width="50" height="14" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
      <text x="35" y="140" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Meena</text>

      {/* Notebook */}
      <rect x="72" y="14" width="168" height="150" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.5" />
      <text x="156" y="31" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Notes: 100 mangoes</text>
      <line x1="80" y1="39" x2="232" y2="39" stroke={SC.line} strokeWidth="1.2" />
      <text x="118" y="53" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>feel</text>
      <text x="203" y="53" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>answer</text>
      {MANGO_NOTES.map((n, i) => {
        const y = noteY(i);
        const lit = step >= 2 && n.feel === "soft";
        const sweet = n.ans === "sweet";
        return (
          <g key={i}>
            <motion.rect
              x="82" y={y - 13} width="152" height="18" rx="4"
              fill={sweet ? SC.greenSoft : SC.amberSoft}
              initial={false}
              animate={{ opacity: lit ? 1 : 0 }}
              transition={STORY_TRANS}
            />
            <ellipse cx="98" cy={y - 4} rx="8" ry="5.5" fill={n.feel === "soft" ? SC.amberSoft : SC.greenSoft} stroke={n.feel === "soft" ? SC.amber : SC.green} strokeWidth="1.3" />
            <text x="118" y={y} fill={SC.ink} fontSize="10" fontFamily={MONO}>{n.feel}</text>
            <Chip x={180} y={y - 13} w={46} h={16} text={n.ans} tone={sweet ? "green" : "accent"} size={9.5} />
          </g>
        );
      })}

      {/* The new mango in its crate */}
      <motion.g initial={false} animate={{ opacity: step >= 1 ? 1 : 0, x: step >= 1 ? 0 : 20 }} transition={STORY_TRANS}>
        <ellipse cx="300" cy="66" rx="18" ry="13" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.6" />
        <line x1="300" y1="53" x2="303" y2="46" stroke={SC.green} strokeWidth="2" strokeLinecap="round" />
        <rect x="266" y="80" width="68" height="24" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
        {[280, 300, 320].map((x) => (
          <line key={x} x1={x} y1="80" x2={x} y2="104" stroke={SC.line} strokeWidth="1.2" />
        ))}
        <Chip x={262} y={112} w={76} h={18} text="feels soft" tone="amber" size={9.5} />
      </motion.g>
      <Show on={step === 1}>
        <Chip x={334} y={56} w={92} h={20} text="sweet or sour?" tone="amber" size={9.5} />
      </Show>
      <Show on={step >= 2}>
        <Chip x={334} y={56} w={92} h={20} text="Guess: sweet" tone="green" size={10} />
        <text x="380" y="92" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>like the soft ones</text>
      </Show>

      {/* Concept, then the project */}
      <Show on={step === 3}>
        <rect x="252" y="140" width="180" height="42" rx="8" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.4" />
        <text x="342" y="157" textAnchor="middle" fill={SC.blue} fontSize="11" fontFamily={FONT} fontWeight="700">Supervised learning</text>
        <text x="342" y="173" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT}>examples that have answers</text>
      </Show>
      <Show on={step === 4}>
        <rect x="252" y="140" width="180" height="42" rx="8" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.4" />
        <text x="342" y="157" textAnchor="middle" fill={SC.accent} fontSize="10.5" fontFamily={MONO} fontWeight="700">bank.csv: 4,521 rows</text>
        <text x="342" y="173" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={MONO}>521 said yes</text>
      </Show>
    </AnimStage>
  );
}

/* ── s2ml-u1-l2 · Kavya's society savings form ─────────────────────── */
const FLATS = ["₹2,000", "₹3,000", "₹3,000", "₹4,000", "₹88,000"];
const flatX = (i) => 12 + i * 70;
const SORTED = ["2,000", "3,000", "3,000", "4,000", "88,000"];
const JOBS = ["teacher", "driver", "nurse"];

function AnimSavingsForm() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Six flats fill a savings form. Flat 6 leaves its box blank",
    "2. Fill it with the average? One ₹88,000 flat pulls it up to ₹20,000",
    "3. Sorted, the middle value is ₹3,000: the median, a fairer guess",
    "4. Jobs written in words become 0 or 1 columns: one-hot encoding",
    "5. Project: balance runs from -3,313 to 71,188, but the median is 444",
  ];
  const f6 = step === 0 ? { t: "?", tone: "amber" } : step === 1 ? { t: "₹20,000", tone: "accent" } : { t: "₹3,000", tone: "green" };
  return (
    <AnimStage label="Looping animation of a savings form where one blank box is filled with the median instead of the average, then job words become 0 or 1 columns" step={step} total={5} beatText={beats[step]}>
      {/* Six flat boxes */}
      {FLATS.map((v, i) => {
        const outlier = i === 4 && step === 1;
        return (
          <g key={i}>
            <rect x={flatX(i)} y="12" width="62" height="44" rx="6" fill={outlier ? SC.accentSoft : SC.paper} stroke={outlier ? SC.accent : SC.ink} strokeWidth={outlier ? 1.8 : 1.3} />
            <text x={flatX(i) + 31} y="27" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Flat {i + 1}</text>
            <text x={flatX(i) + 31} y="46" textAnchor="middle" fill={outlier ? SC.accent : SC.ink} fontSize="10.5" fontFamily={MONO} fontWeight="600">{v}</text>
          </g>
        );
      })}
      <rect x={flatX(5)} y="12" width="62" height="44" rx="6" fill={TONES[f6.tone][0]} stroke={TONES[f6.tone][1]} strokeWidth="1.6" strokeDasharray={step === 0 ? "4 3" : "0"} />
      <text x={flatX(5) + 31} y="27" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Flat 6</text>
      <text x={flatX(5) + 31} y="46" textAnchor="middle" fill={TONES[f6.tone][1]} fontSize="10.5" fontFamily={MONO} fontWeight="700">{f6.t}</text>

      {/* Average versus median */}
      <Show on={step === 1}>
        <Chip x={110} y={74} w={180} h={24} text="Average = ₹20,000" tone="accent" size={10.5} />
        <Cross x={306} y={86} />
        <text x="200" y="118" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={FONT}>one rich flat drags it far too high</text>
      </Show>
      <Show on={step === 2}>
        <Chip x={110} y={74} w={180} h={24} text="Median = ₹3,000" tone="green" size={10.5} />
        <Tick x={306} y={86} />
        {SORTED.map((v, i) => (
          <Chip key={v + i} x={64 + i * 64} y={112} w={58} h={20} text={v} tone={i === 2 ? "green" : "muted"} size={9.5} />
        ))}
        <text x="221" y="150" textAnchor="middle" fill={SC.green} fontSize="10" fontFamily={FONT} fontWeight="600">the middle value</text>
      </Show>

      {/* Words become 0 or 1 columns */}
      <Show on={step >= 3}>
        <text x="74" y="86" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>job</text>
        {JOBS.map((j, r) => (
          <g key={j}>
            <text x="74" y={106 + r * 18} textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={MONO}>{j}</text>
            {JOBS.map((_, c) => (
              <text key={c} x={220 + c * 70} y={106 + r * 18} textAnchor="middle" fill={r === c ? SC.green : SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight={r === c ? "700" : "400"}>
                {r === c ? 1 : 0}
              </text>
            ))}
          </g>
        ))}
        {JOBS.map((j, c) => (
          <text key={j} x={220 + c * 70} y="86" textAnchor="middle" fill={SC.blue} fontSize="9.5" fontFamily={MONO} fontWeight="600">{j}?</text>
        ))}
        <line x1="120" y1="118" x2="160" y2="118" stroke={SC.blue} strokeWidth="1.6" />
        <polyline points="154,113 161,118 154,123" fill="none" stroke={SC.blue} strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="182" y="72" width="216" height="72" rx="6" fill="none" stroke={SC.blue} strokeWidth="1.2" />
      </Show>
      <Show on={step === 4}>
        <Chip x={60} y={156} w={320} h={24} text="balance: -3,313 to 71,188 · median 444" tone="accent" size={10} />
      </Show>
    </AnimStage>
  );
}

/* ── s2ml-u1-l3 · Sunil the ticket checker ─────────────────────────── */
const NO_TICKET = new Set([2, 7, 13, 16]);
const TP_SET = new Set([2, 7, 13]);
const FP_SET = new Set([4, 11]);
const MISSED = 16;
const seatX = (i) => 26 + (i % 10) * 28;
const seatY = (i) => (i < 10 ? 40 : 86);

function AnimTicketChecker() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. A coach of 20 passengers. Four of them have no ticket",
    "2. Lazy checker says all is fine: right on 16 of 20, catches nobody",
    "3. Sunil stops 5 people: 3 have no ticket, 2 had one. He misses 1",
    "4. Precision is 3 of 5, or 60%. Recall is 3 of 4, or 75%",
    "5. Project: always no is 88.51% accurate but catches 0 of 104 buyers",
  ];
  const lazy = step === 1;
  const chips = [
    [["20 passengers", "ink", 128], ["4 have no ticket", "accent", 140]],
    [["Right 16 of 20 = 80%", "amber", 160], ["Caught: 0", "accent", 96]],
    [["Stopped 5: 3 right, 2 wrong", "blue", 186], ["Missed: 1", "amber", 96]],
    [["Precision 3 of 5 = 60%", "blue", 160], ["Recall 3 of 4 = 75%", "green", 146]],
    [["Always no: 88.51% accurate", "amber", 178], ["0 of 104 buyers caught", "accent", 160]],
  ][step];
  return (
    <AnimStage label="Looping animation of a ticket checker in a train coach, showing why a lazy checker can be 80 percent accurate yet catch nobody" step={step} total={5} beatText={beats[step]}>
      <motion.g initial={false} animate={{ opacity: step === 4 ? 0.4 : 1 }} transition={STORY_TRANS}>
        <rect x="8" y="12" width="292" height="114" rx="10" fill={SC.fill} stroke={SC.ink} strokeWidth="1.5" />
        {Array.from({ length: 20 }, (_, i) => {
          const x = seatX(i);
          const y = seatY(i);
          const bad = NO_TICKET.has(i);
          return (
            <g key={i} stroke={bad ? SC.accent : SC.ink} strokeWidth="1.4" strokeLinecap="round" fill="none">
              <circle cx={x} cy={y} r="6" fill={bad ? SC.accentSoft : SC.paper} />
              <line x1={x} y1={y + 6} x2={x} y2={y + 20} />
              <line x1={x - 6} y1={y + 11} x2={x + 6} y2={y + 11} />
              <line x1={x} y1={y + 20} x2={x - 5} y2={y + 29} />
              <line x1={x} y1={y + 20} x2={x + 5} y2={y + 29} />
            </g>
          );
        })}
        {/* Sunil's stops */}
        <Show on={step === 2 || step === 3}>
          {[...TP_SET].map((i) => (
            <g key={i}>
              <circle cx={seatX(i)} cy={seatY(i)} r="10" fill="none" stroke={SC.green} strokeWidth="1.8" />
              <Tick x={seatX(i) + 12} y={seatY(i) - 8} />
            </g>
          ))}
          {[...FP_SET].map((i) => (
            <g key={i}>
              <circle cx={seatX(i)} cy={seatY(i)} r="10" fill="none" stroke={SC.amber} strokeWidth="1.8" />
              <Cross x={seatX(i) + 13} y={seatY(i) - 8} color={SC.amber} />
            </g>
          ))}
          <circle cx={seatX(MISSED)} cy={seatY(MISSED)} r="10" fill="none" stroke={SC.accent} strokeWidth="1.6" strokeDasharray="3 3" />
        </Show>
      </motion.g>

      {/* The checker on the right */}
      <Person x={368} y={52} color={lazy ? SC.amber : SC.blue} />
      <text x="368" y="112" textAnchor="middle" fill={lazy ? SC.amber : SC.blue} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        {lazy ? "Lazy colleague" : "Sunil"}
      </text>
      <Show on={lazy}>
        <Chip x={312} y={14} w={112} h={20} text="All have tickets" tone="amber" size={9.5} />
      </Show>

      {/* Step chips */}
      <g>
        <Chip x={12} y={146} w={chips[0][2]} h={24} text={chips[0][0]} tone={chips[0][1]} size={10} />
        <Chip x={24 + chips[0][2]} y={146} w={chips[1][2]} h={24} text={chips[1][0]} tone={chips[1][1]} size={10} />
      </g>
    </AnimStage>
  );
}

/* ── s2ml-u2-l1 · Arjun's perfect cricket predictions ──────────────── */
function AnimLeakyPredictor() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Arjun says he can predict every IPL winner: 10 out of 10 so far",
    "2. His secret: he picks after reading the final score in the paper",
    "3. Before the toss there is no score, so his method has nothing",
    "4. Using a clue that exists only after the result is target leakage",
    "5. Buyers' calls last 442 s, others 167 s, but only after the call ends",
  ];
  return (
    <AnimStage label="Looping animation of a friend who predicts cricket winners by reading the next day's newspaper, showing target leakage" step={step} total={5} beatText={beats[step]}>
      {/* Arjun and a friend */}
      <Person x={40} y={62} />
      <Person x={98} y={74} s={0.8} color={SC.muted} />
      <text x="40" y="124" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Arjun</text>
      <Show on={step <= 1}>
        <Chip x={8} y={14} w={104} h={22} text="10 of 10 right" tone="green" size={10} />
      </Show>
      <Show on={step === 2}>
        <Chip x={8} y={14} w={104} h={22} text="no pick" tone="accent" size={10} />
      </Show>

      {/* Next morning's paper */}
      <Show on={step === 1 || step === 2} dy={-6}>
        <rect x="138" y="16" width="150" height="96" rx="4" fill={SC.paper} stroke={SC.ink} strokeWidth="1.5" />
        <text x="213" y="32" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Next morning's paper</text>
        <line x1="148" y1="38" x2="278" y2="38" stroke={SC.line} strokeWidth="1.2" />
        <Show on={step === 1}>
          <text x="213" y="56" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={FONT} fontWeight="700">MI beat CSK</text>
          <text x="213" y="72" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>final score</text>
          {[84, 92, 100].map((y) => (
            <line key={y} x1="150" y1={y} x2={y === 100 ? 236 : 276} y2={y} stroke={SC.line} strokeWidth="2" />
          ))}
        </Show>
        <Show on={step === 2}>
          <Chip x={158} y={56} w={110} h={22} text="not printed yet" tone="accent" size={9.5} />
        </Show>
      </Show>

      {/* The toss: no score yet */}
      <Show on={step === 2}>
        <circle cx="213" cy="140" r="14" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.6" />
        <text x="213" y="145" textAnchor="middle" fill={SC.amber} fontSize="12" fontFamily={MONO} fontWeight="700">?</text>
        <text x="213" y="176" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Before the toss: no score</text>
      </Show>

      {/* Concept: a timeline with the clue on the wrong side */}
      <Show on={step >= 3}>
        <Chip x={306} y={14} w={122} h={24} text="Target leakage" tone="accent" size={10.5} />
        <line x1="140" y1="104" x2="424" y2="104" stroke={SC.ink} strokeWidth="1.6" />
        <rect x="148" y="96" width="44" height="16" rx="4" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.2" />
        <text x="170" y="86" textAnchor="middle" fill={SC.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">
          {step === 3 ? "pick time" : "model scores"}
        </text>
        {[
          [170, step === 3 ? "toss" : "before call"],
          [290, step === 3 ? "result" : "call"],
          [390, step === 3 ? "paper" : "after call"],
        ].map(([x, label], i) => (
          <g key={i}>
            <circle cx={x} cy="104" r="4.5" fill={i === 2 ? SC.accent : SC.paper} stroke={i === 2 ? SC.accent : SC.ink} strokeWidth="1.5" />
            <text x={x} y="126" textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={FONT}>{label}</text>
          </g>
        ))}
        <text x="390" y="86" textAnchor="middle" fill={SC.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">
          {step === 3 ? "clue lives here" : "duration known"}
        </text>
      </Show>
      <Show on={step === 4}>
        <Chip x={12} y={150} w={120} h={24} text="Buyers: 442 s" tone="green" size={10} />
        <Chip x={142} y={150} w={120} h={24} text="Others: 167 s" tone="muted" size={10} />
        <Chip x={272} y={150} w={156} h={24} text="duration: dropped" tone="accent" size={10} />
      </Show>
    </AnimStage>
  );
}

/* ── s2ml-u2-l2 · The opener trials at Shivaji Park ────────────────── */
const TRIAL_ROWS = [
  { player: "Batsman A", model: "LogReg", auc: 0.7367, tone: "green" },
  { player: "Batsman B", model: "KNN", auc: 0.684, tone: "blue" },
  { player: "Batsman C", model: "Decision tree", auc: 0.6832, tone: "blue" },
  { player: "Dummy", model: "Always no", auc: 0.5, tone: "muted" },
];
const laneY = (i) => 50 + i * 36;

function AnimFairTrial() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Three batsmen face the same bowler, same pitch, same 30 balls",
    "2. A dummy who blocks every ball joins. Real players must beat it",
    "3. The project: three models face the same 905 test customers",
    "4. Plus an always-no dummy. Same pipeline and same split for all",
    "5. Logistic Regression ranks best: AUC 0.7367, KNN 0.6840, tree 0.6832",
  ];
  const project = step >= 2;
  return (
    <AnimStage label="Looping animation of a fair cricket trial that turns into a fair contest between three machine learning models and a dummy" step={step} total={5} beatText={beats[step]}>
      <text x="236" y="22" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={MONO} fontWeight="600">
        {project ? "Same pipeline · same split · 905 test customers" : "Same bowler · same pitch · 30 balls each"}
      </text>
      {/* Bowler */}
      <Person x={28} y={88} color={project ? SC.muted : SC.ink} />
      <text x="28" y="148" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>{project ? "test set" : "bowler"}</text>
      {TRIAL_ROWS.map((r, i) => {
        const y = laneY(i);
        const isDummy = i === 3;
        const on = !isDummy || step >= 1;
        const done = step === 4;
        const barW = r.auc * 250;
        return (
          <motion.g key={r.player} initial={false} animate={{ opacity: on ? 1 : 0 }} transition={STORY_TRANS}>
            <line x1="44" y1="104" x2="70" y2={y} stroke={SC.line} strokeWidth="1.2" strokeDasharray="3 3" />
            <Chip x={70} y={y - 12} w={118} h={24} text={project ? r.model : r.player} tone={done ? r.tone : isDummy ? "muted" : "ink"} size={10} />
            <Show on={!done}>
              <text x="200" y={y + 4} fill={SC.muted} fontSize="9.5" fontFamily={FONT}>
                {project ? (isDummy ? "says no to everyone" : "same 905 customers") : isDummy ? "blocks every ball" : "30 balls"}
              </text>
            </Show>
            <motion.rect
              x="200" y={y - 8} height="16" rx="4"
              fill={TONES[r.tone][0]} stroke={TONES[r.tone][1]} strokeWidth="1.2"
              initial={false}
              animate={{ width: done ? barW : 0, opacity: done ? 1 : 0 }}
              transition={done ? { duration: 0.7, ease: STORY_EASE } : SNAP}
            />
            <Show on={done}>
              <text x={204 + barW} y={y + 4} fill={TONES[r.tone][1]} fontSize="10" fontFamily={MONO} fontWeight="700">
                {isDummy ? "coin toss" : r.auc.toFixed(4)}
              </text>
            </Show>
          </motion.g>
        );
      })}
    </AnimStage>
  );
}

/* ── s2ml-u3-l1 · Nani's rain guess before the wedding ─────────────── */
const SIGMOID_PATH =
  "200.0,159.2 211.0,158.7 222.0,157.8 233.0,156.5 244.0,154.3 255.0,150.9 266.0,145.7 277.0,138.1 288.0,127.7 299.0,114.7 310.0,100.0 321.0,85.3 332.0,72.3 343.0,61.9 354.0,54.3 365.0,49.1 376.0,45.7 387.0,43.5 398.0,42.2 409.0,41.3 420.0,40.8";

function AnimSigmoidRain() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Nani starts at minus 1 point, because May is usually dry",
    "2. Dark clouds add 2 points, so her total is 1 point",
    "3. A curve bends any total into a chance. 1 point becomes about 73%",
    "4. That curve is the sigmoid. The model starts everyone at -0.5857",
    "5. The High preset totals +1.83 points, which becomes an 86.2% chance",
  ];
  const model = step >= 3;
  const dot = step === 4 ? { x: 350.3, y: 56.6, t: "86.2%" } : step === 3 ? { x: 297.1, y: 117.1, t: "start" } : { x: 332, y: 72.3, t: "73%" };
  const rows = model
    ? [["Model start", "-0.5857", "muted"], ["Clue points", "added", "blue"], ["High preset", step === 4 ? "+1.83" : "", "green"]]
    : [["Start (May)", "-1", "muted"], ["Dark clouds", step >= 1 ? "+2" : "", "blue"], ["Total", step >= 1 ? "1" : "", "green"]];
  return (
    <AnimStage label="Looping animation of a grandmother adding rain points and a sigmoid curve turning the total into a chance" step={step} total={5} beatText={beats[step]}>
      {/* Nani and the sky */}
      <Person x={28} y={22} s={0.85} />
      <g fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.4">
        <ellipse cx="96" cy="34" rx="30" ry="14" />
        <ellipse cx="78" cy="30" rx="14" ry="10" />
      </g>
      <motion.g initial={false} animate={{ opacity: step >= 1 && !model ? 1 : 0 }} transition={STORY_TRANS}>
        {[80, 96, 112].map((x) => (
          <line key={x} x1={x} y1="52" x2={x - 3} y2="62" stroke={SC.blue} strokeWidth="1.6" strokeLinecap="round" />
        ))}
      </motion.g>
      <text x="134" y="22" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>{model ? "the bank" : "Nagpur, May"}</text>

      {/* Points tally */}
      <rect x="12" y="76" width="164" height="104" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      {rows.map(([name, val, tone], i) => (
        <g key={name}>
          <text x="22" y={102 + i * 28} fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight={i === 2 ? "700" : "500"}>{name}</text>
          <text x="166" y={102 + i * 28} textAnchor="end" fill={TONES[tone][1]} fontSize="10.5" fontFamily={MONO} fontWeight="700">{val}</text>
          {i === 1 && <line x1="22" y1="138" x2="166" y2="138" stroke={SC.line} strokeWidth="1.2" />}
        </g>
      ))}

      {/* Sigmoid plot */}
      <motion.g initial={false} animate={{ opacity: step >= 2 ? 1 : 0.15 }} transition={STORY_TRANS}>
        <line x1="200" y1="160" x2="424" y2="160" stroke={SC.line} strokeWidth="1.4" />
        <line x1="200" y1="36" x2="200" y2="160" stroke={SC.line} strokeWidth="1.4" />
        <line x1="200" y1="40" x2="424" y2="40" stroke={SC.line} strokeWidth="1" strokeDasharray="3 3" />
        <text x="194" y="163" textAnchor="end" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>0%</text>
        <text x="194" y="43" textAnchor="end" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>100%</text>
        <text x="312" y="178" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>points</text>
        <polyline points={SIGMOID_PATH} fill="none" stroke={SC.blue} strokeWidth="2.2" strokeLinecap="round" />
        <Show on={model}>
          <text x="232" y="132" fill={SC.blue} fontSize="10.5" fontFamily={FONT} fontWeight="700">sigmoid</text>
        </Show>
      </motion.g>
      <Show on={step >= 2}>
        <motion.line initial={false} animate={{ x1: dot.x, x2: dot.x, y1: dot.y, y2: 160 }} transition={STORY_TRANS} stroke={SC.green} strokeWidth="1.2" strokeDasharray="3 3" />
        <motion.circle initial={false} animate={{ cx: dot.x, cy: dot.y }} transition={STORY_TRANS} r="5.5" fill={SC.green} stroke={SC.paper} strokeWidth="1.5" />
        <motion.text initial={false} animate={{ x: dot.x - 10, y: dot.y - 8 }} transition={STORY_TRANS} textAnchor="end" fill={SC.green} fontSize="11" fontFamily={MONO} fontWeight="700">
          {dot.t}
        </motion.text>
      </Show>
    </AnimStage>
  );
}

/* ── s2ml-u3-l2 · Neha's tiffin visits ─────────────────────────────── */
const DECILE_RATES = [36.26, 20, 12.09, 10, 9.89, 6.67, 7.78, 7.69, 3.33, 1.1];
const barX = (i) => 60 + i * 36;
const BREAK_Y = 160 - 10 * 2.75;

function AnimTiffinDeciles() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Each visit costs Neha ₹50. Each new customer brings ₹500 of profit",
    "2. ₹50 ÷ ₹500 = 10%, so she needs 1 yes in every 10 visits",
    "3. The project sorts 905 test customers into 10 groups, likeliest first",
    "4. Only the top 3 groups beat the 10% break-even rate",
    "5. Calling that top 30% finds 62 buyers and earns ₹17,400",
  ];
  const story = step <= 1;
  return (
    <AnimStage label="Looping animation of a tiffin seller's break-even rate, then 10 customer groups where only the top 3 beat it" step={step} total={5} beatText={beats[step]}>
      {/* Neha's doorstep maths */}
      <Show on={story}>
        <Person x={34} y={30} />
        <rect x="48" y="58" width="16" height="22" rx="3" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.3" />
        <text x="34" y="96" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Neha</text>
        <Chip x={96} y={22} w={120} h={24} text="Visit: ₹50" tone="accent" size={10.5} />
        <Chip x={228} y={22} w={180} h={24} text="New customer: ₹500" tone="green" size={10.5} />
      </Show>
      <Show on={step === 1}>
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i}>
            <rect x={96 + i * 32} y="70" width="24" height="38" rx="3" fill={i === 6 ? SC.greenSoft : SC.paper} stroke={i === 6 ? SC.green : SC.ink} strokeWidth="1.3" />
            <circle cx={96 + i * 32 + 18} cy="90" r="1.8" fill={SC.ink} />
          </g>
        ))}
        <Tick x={96 + 6 * 32 + 12} y={60} />
        <Chip x={128} y={128} w={188} h={26} text="₹50 ÷ ₹500 = 10%" tone="blue" size={11} />
      </Show>

      {/* The project's 10 groups */}
      <Show on={!story}>
        <text x="52" y="24" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">905 customers, 10 groups</text>
        <line x1="52" y1="160" x2="418" y2="160" stroke={SC.ink} strokeWidth="1.4" />
        {DECILE_RATES.map((r, i) => {
          const h = r * 2.75;
          const tone = step < 3 ? "blue" : i < 3 ? "green" : i === 3 ? "amber" : "accent";
          return (
            <g key={i}>
              <motion.rect
                x={barX(i)} width="26" rx="3"
                fill={TONES[tone][0]} stroke={TONES[tone][1]} strokeWidth="1.3"
                initial={false}
                animate={{ y: 160 - h, height: h }}
                transition={STORY_TRANS}
              />
              <text x={barX(i) + 13} y="176" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>D{i + 1}</text>
            </g>
          );
        })}
      </Show>
      <Show on={step >= 3}>
        <line x1="52" y1={BREAK_Y} x2="418" y2={BREAK_Y} stroke={SC.amber} strokeWidth="1.6" strokeDasharray="5 4" />
        <text x="418" y={BREAK_Y - 6} textAnchor="end" fill={SC.amber} fontSize="10" fontFamily={MONO} fontWeight="700">10% break-even</text>
      </Show>
      <Show on={step === 4}>
        <rect x="56" y="54" width="102" height="110" rx="6" fill="none" stroke={SC.green} strokeWidth="1.6" strokeDasharray="4 3" />
        <Chip x={196} y={38} w={226} h={26} text="Top 30%: 62 buyers · ₹17,400" tone="green" size={10.5} />
      </Show>
    </AnimStage>
  );
}

/* ── s2ml-u3-l3 · Rohit's new Diwali offer ─────────────────────────── */
function AnimPilotGuardrails() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Before printing 5,000 leaflets, Rohit tests his offer for 2 weeks",
    "2. He sends it to 90 customers from his list and 10 picked at random",
    "3. His list must clearly beat the random 10, or it is not helping",
    "4. A helper messaged one customer 6 times. Now she ignores the shop",
    "5. Pilot: 14 days, 90% to the top 30%, 10% random. Over 5 calls: 7.2% yes",
  ];
  const groups = step === 1 || step === 2;
  return (
    <AnimStage label="Looping animation of a sweet shop testing an offer on its own list against a random group, with a cap on messages" step={step} total={5} beatText={beats[step]}>
      {/* Shop and Rohit */}
      <rect x="12" y="62" width="84" height="62" rx="4" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <path d="M8 62 L18 44 L90 44 L100 62 Z" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.4" strokeLinejoin="round" />
      <text x="54" y="58" textAnchor="middle" fill={SC.amber} fontSize="9.5" fontFamily={FONT} fontWeight="700">Sweets</text>
      <rect x="40" y="94" width="28" height="30" rx="2" fill={SC.fill} stroke={SC.ink} strokeWidth="1.2" />
      <text x="54" y="142" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Rohit, Indore</text>

      {/* Step 1: the plan before printing */}
      <Show on={step <= 3}>
        <Chip x={120} y={12} w={84} h={22} text="2 weeks" tone="blue" size={10} />
        <Chip x={212} y={12} w={124} h={22} text="5,000 leaflets" tone="muted" size={10} />
      </Show>
      <Show on={step === 0}>
        <rect x="200" y="50" width="96" height="70" rx="4" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.4" />
        <text x="248" y="80" textAnchor="middle" fill={SC.amber} fontSize="11" fontFamily={FONT} fontWeight="700">Diwali offer</text>
        <text x="248" y="98" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>test it first</text>
      </Show>

      {/* Steps 2 and 3: list group versus random group */}
      <Show on={groups}>
        <rect x="120" y="46" width="186" height="66" rx="8" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.4" />
        {Array.from({ length: 18 }, (_, i) => (
          <circle key={i} cx={138 + (i % 9) * 19} cy={i < 9 ? 66 : 90} r="6" fill={SC.paper} stroke={SC.blue} strokeWidth="1.3" />
        ))}
        <text x="213" y="128" textAnchor="middle" fill={SC.blue} fontSize="10.5" fontFamily={FONT} fontWeight="700">His list: 90</text>
        <rect x="324" y="46" width="64" height="66" rx="8" fill={SC.fill} stroke={SC.muted} strokeWidth="1.4" />
        {[66, 90].map((y) => (
          <circle key={y} cx="356" cy={y} r="6" fill={SC.paper} stroke={SC.muted} strokeWidth="1.3" />
        ))}
        <text x="356" y="128" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={FONT} fontWeight="700">Random: 10</text>
      </Show>
      <Show on={step === 2}>
        <Chip x={150} y={146} w={208} h={26} text="List must clearly beat random" tone="blue" size={10} />
      </Show>

      {/* Step 4: too many messages */}
      <Show on={step === 3}>
        <rect x="132" y="48" width="44" height="80" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.5" />
        <circle cx="154" cy="118" r="3" fill={SC.ink} />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={192 + (i % 2) * 14} y={46 + i * 13} width="78" height="10" rx="5" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1" />
        ))}
        <Chip x={306} y={56} w={104} h={22} text="6 messages" tone="amber" size={10} />
        <Cross x={358} y={100} />
        <text x="358" y="128" textAnchor="middle" fill={SC.accent} fontSize="10" fontFamily={FONT} fontWeight="600">now ignores the shop</text>
      </Show>

      {/* Step 5: the project's pilot plan */}
      <Show on={step === 4}>
        <rect x="116" y="12" width="312" height="170" rx="10" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
        <text x="272" y="34" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={FONT} fontWeight="700">14-day pilot</text>
        <Chip x={130} y={46} w={284} h={26} text="90%: the model's top 30%" tone="blue" size={10.5} />
        <Chip x={130} y={80} w={284} h={26} text="10%: random customers" tone="muted" size={10.5} />
        <line x1="130" y1="118" x2="414" y2="118" stroke={SC.line} strokeWidth="1.2" />
        <Chip x={130} y={130} w={284} h={26} text="Called more than 5 times: 7.2% yes" tone="amber" size={10.5} />
        <text x="272" y="174" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>so calls get a cap</text>
      </Show>
    </AnimStage>
  );
}

/* ── s2ml-u4-l1 · Sharma ji's dal pot ──────────────────────────────── */
function AnimDhabaCache() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Sharma ji cooked a fresh pot of dal for every order: 20 minutes each",
    "2. Hungry customers got tired of waiting and walked out",
    "3. Now one big pot stays warm. Each order is a ladle, ready in seconds",
    "4. Streamlit reruns all of app.py on every click, like a fresh pot",
    "5. Caching loads the 7 KB model once and the 4,521-row bank.csv once",
  ];
  const big = step >= 2;
  const app = step >= 3;
  return (
    <AnimStage label="Looping animation of a dhaba cook who switches to one big pot of dal, compared with Streamlit caching the model and data" step={step} total={5} beatText={beats[step]}>
      {/* Dhaba */}
      <motion.g initial={false} animate={{ opacity: app ? 0.45 : 1 }} transition={STORY_TRANS}>
        <Person x={34} y={30} />
        <text x="34" y="94" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Sharma ji</text>
        <rect x="74" y="98" width="140" height="12" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
        {[104, 144, 184].map((x) => (
          <path key={x} d={`M${x - 6} 98 Q${x} 90 ${x + 6} 98`} fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.2" />
        ))}
        <motion.rect
          initial={false}
          animate={big ? { x: 92, y: 50, width: 104, height: 46 } : { x: 120, y: 72, width: 48, height: 24 }}
          transition={STORY_TRANS}
          rx="6" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6"
        />
        <text x="144" y={big ? 79 : 89} textAnchor="middle" fill={SC.amber} fontSize="10" fontFamily={FONT} fontWeight="700">dal</text>
        {[128, 144, 160].map((x) => (
          <motion.path
            key={x}
            d={`M${x} 44 q4 -6 0 -12 q-4 -6 0 -12`}
            fill="none" stroke={SC.muted} strokeWidth="1.3" strokeLinecap="round"
            initial={false}
            animate={{ opacity: big ? 0.9 : 0, y: big ? 0 : 20 }}
            transition={STORY_TRANS}
          />
        ))}
      </motion.g>

      {/* Right side, steps 1 to 3 */}
      <Show on={step <= 1}>
        <circle cx="270" cy="56" r="24" fill={SC.paper} stroke={SC.ink} strokeWidth="1.5" />
        <line x1="270" y1="56" x2="270" y2="40" stroke={SC.ink} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="270" y1="56" x2="282" y2="62" stroke={SC.accent} strokeWidth="1.6" strokeLinecap="round" />
        <text x="270" y="98" textAnchor="middle" fill={SC.accent} fontSize="10.5" fontFamily={MONO} fontWeight="700">20 min</text>
      </Show>
      {[338, 370, 402].map((x, i) => (
        <motion.g key={x} initial={false} animate={{ opacity: app ? 0 : 1, x: step === 1 ? 14 : 0 }} transition={STORY_TRANS}>
          <Person x={x} y={36} s={0.75} color={step === 1 ? SC.muted : SC.ink} />
          <Show on={step === 1}>
            <Cross x={x} y={20} />
          </Show>
          <Show on={step === 2}>
            <Tick x={x} y={20} />
          </Show>
        </motion.g>
      ))}
      <Show on={step === 2}>
        <path d="M206 60 Q236 52 262 70" fill="none" stroke={SC.ink} strokeWidth="2" strokeLinecap="round" />
        <path d="M262 76 Q276 92 292 76 Z" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.4" />
      </Show>

      {/* Bottom strip, steps 1 to 3 */}
      <Show on={step <= 1}>
        <Chip x={74} y={136} w={184} h={26} text="Fresh pot: 20 minutes" tone="accent" size={10.5} />
      </Show>
      <Show on={step === 1}>
        <Chip x={270} y={136} w={156} h={26} text="Customers walk out" tone="accent" size={10.5} />
      </Show>
      <Show on={step === 2}>
        <Chip x={74} y={136} w={260} h={26} text="One big pot: a ladle in seconds" tone="green" size={10.5} />
      </Show>

      {/* Steps 4 and 5: the Streamlit app */}
      <Show on={app}>
        <rect x="236" y="12" width="192" height="100" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.5" />
        <rect x="236" y="12" width="192" height="18" rx="8" fill={SC.fill} />
        <text x="248" y="25" fill={SC.ink} fontSize="9.5" fontFamily={MONO} fontWeight="700">app.py</text>
        <line x1="256" y1="54" x2="408" y2="54" stroke={SC.line} strokeWidth="3" strokeLinecap="round" />
        <motion.circle initial={false} animate={{ cx: step === 4 ? 360 : 300 }} transition={STORY_TRANS} cy="54" r="7" fill={SC.blue} />
        <text x="332" y="82" textAnchor="middle" fill={SC.blue} fontSize="10" fontFamily={FONT} fontWeight="600">each click: rerun</text>
        <text x="332" y="98" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>top to bottom</text>
      </Show>
      <Show on={step === 3}>
        <Chip x={74} y={136} w={300} h={26} text="Without a cache: reload everything each click" tone="amber" size={10} />
      </Show>
      <Show on={step === 4}>
        <rect x="12" y="122" width="202" height="60" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.4" />
        <text x="113" y="144" textAnchor="middle" fill={SC.green} fontSize="10" fontFamily={MONO} fontWeight="700">@st.cache_resource</text>
        <text x="113" y="164" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT}>7 KB model, loaded once</text>
        <rect x="226" y="122" width="202" height="60" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.4" />
        <text x="327" y="144" textAnchor="middle" fill={SC.green} fontSize="10" fontFamily={MONO} fontWeight="700">@st.cache_data</text>
        <text x="327" y="164" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT}>bank.csv: 4,521 rows</text>
      </Show>
    </AnimStage>
  );
}

export const S2ML_STORY_SCENES = {
  "s2ml-u1-l1": AnimMangoNotebook,
  "s2ml-u1-l2": AnimSavingsForm,
  "s2ml-u1-l3": AnimTicketChecker,
  "s2ml-u2-l1": AnimLeakyPredictor,
  "s2ml-u2-l2": AnimFairTrial,
  "s2ml-u3-l1": AnimSigmoidRain,
  "s2ml-u3-l2": AnimTiffinDeciles,
  "s2ml-u3-l3": AnimPilotGuardrails,
  "s2ml-u4-l1": AnimDhabaCache,
};

export function S2MlStoryScene({ sceneKey }) {
  const Scene = S2ML_STORY_SCENES[sceneKey] || AnimMangoNotebook;
  return <Scene />;
}

export default S2MlStoryScene;
