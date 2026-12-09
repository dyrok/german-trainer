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
   S2 · AI REFUND TRIAGE (#181) · 9 LOOPING STORY ANIMATIONS
   Every beat follows the story card of the same lesson in
   src/data/sprint2/aiRefundCurriculum.js, and every number shown
   equals the number in that story.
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

/* Stick figure. (x, y) is the centre of the head; total height is 47 * s. */
function Person({ x, y, color = SC.ink, s = 1 }) {
  return (
    <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
      <circle cx={x} cy={y} r={7 * s} fill={SC.paper} />
      <line x1={x} y1={y + 7 * s} x2={x} y2={y + 27 * s} />
      <line x1={x - 9 * s} y1={y + 14 * s} x2={x + 9 * s} y2={y + 14 * s} />
      <line x1={x} y1={y + 27 * s} x2={x - 7 * s} y2={y + 40 * s} />
      <line x1={x} y1={y + 27 * s} x2={x + 7 * s} y2={y + 40 * s} />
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

function Chip({ x, y, w, h = 18, text, tone = "ink", mono = false, size = 9.5, bold = true }) {
  const [bg, fg] = TONES[tone];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="5" fill={bg} stroke={fg} strokeWidth="1.2" />
      <text x={x + w / 2} y={y + h / 2 + size * 0.36} textAnchor="middle" fill={fg} fontSize={size} fontFamily={mono ? MONO : FONT} fontWeight={bold ? 600 : 400}>
        {text}
      </text>
    </g>
  );
}

/* Fades a group in or out. */
function Show({ on, children, dy = 0, delay = 0 }) {
  return (
    <motion.g initial={false} animate={{ opacity: on ? 1 : 0, y: on ? 0 : dy }} transition={on ? { ...STORY_TRANS, delay } : STORY_TRANS}>
      {children}
    </motion.g>
  );
}

function Label({ x, y, children, size = 10, color = SC.ink, bold = false, mono = false, anchor = "middle" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontFamily={mono ? MONO : FONT} fontWeight={bold ? 600 : 400}>
      {children}
    </text>
  );
}

/* ── s2ai-u1-l1 · The keyboard that guessed the train time ───────── */
function AnimKeyboardTrain() {
  const step = useStoryPhase(4, 1700, 3);
  const beats = [
    "1. Kabir types 'My train leaves at' and the keyboard suggests '6 pm'",
    "2. He taps it and sends: 'My train leaves at 6 pm'",
    "3. His ticket says 7:40 pm. The keyboard only picked likely next words",
    "4. An LLM reads ORD-88412 from Maya's email, but $34 lives in orders.json",
  ];
  const sent = step >= 1;
  const wrong = step >= 2;
  return (
    <AnimStage label="Looping animation of a phone keyboard suggesting a wrong train time, then an LLM reading an order number while the price comes from the store's records" step={step} total={4} beatText={beats[step]}>
      {/* Kabir */}
      <Person x={26} y={76} />
      <line x1="35" y1="90" x2="52" y2="100" stroke={SC.ink} strokeWidth="1.6" strokeLinecap="round" />
      <Label x={26} y={138} size={10} bold>Kabir</Label>

      {/* Phone */}
      <rect x="52" y="12" width="118" height="172" rx="14" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
      <Label x={111} y={30} size={9.5} color={SC.muted}>Chat with Mom</Label>
      <line x1="60" y1="38" x2="162" y2="38" stroke={SC.line} strokeWidth="1" />

      <Show on={sent} dy={8}>
        <rect x="74" y="48" width="88" height="36" rx="9" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.2" />
        <Label x={118} y={63} size={10}>My train leaves</Label>
        <text x="118" y="77" textAnchor="middle" fontSize="10" fontFamily={FONT} fill={SC.ink}>
          at{" "}
          <tspan fill={wrong ? SC.accent : SC.ink} fontWeight="600">6 pm</tspan>
        </text>
      </Show>
      <Show on={wrong}>
        <Cross x={64} y={66} />
      </Show>

      {/* Input field + suggestions */}
      <rect x="60" y="128" width="102" height="20" rx="6" fill={SC.fill} stroke={SC.line} strokeWidth="1.2" />
      <text x="66" y="142" fill={sent ? SC.muted : SC.ink} fontSize="9.5" fontFamily={FONT}>
        {sent ? "Message" : "My train leaves at"}
      </text>
      <Chip x={60} y={154} w={34} h={16} text="6 pm" tone={step === 0 ? "amber" : "muted"} />
      <Chip x={98} y={154} w={28} h={16} text="the" tone="muted" bold={false} />
      <Chip x={130} y={154} w={32} h={16} text="night" tone="muted" bold={false} />

      {/* Ticket */}
      <motion.g initial={false} animate={{ opacity: wrong ? (step === 3 ? 0.3 : 1) : 0, y: wrong ? 0 : 8 }} transition={STORY_TRANS}>
        <rect x="186" y="34" width="114" height="84" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
        <line x1="186" y1="58" x2="300" y2="58" stroke={SC.line} strokeWidth="1" strokeDasharray="3 3" />
        <Label x={243} y={51} size={10.5} bold>Train ticket</Label>
        <Label x={243} y={74} size={9.5} color={SC.muted}>Pune to Mumbai</Label>
        <Label x={243} y={90} size={9.5} color={SC.muted}>Departs</Label>
        <Label x={243} y={108} size={12} bold mono color={SC.green}>7:40 pm</Label>
      </motion.g>
      <Show on={step === 2} dy={6}>
        <Chip x={186} y={128} w={114} h={20} text="Never saw the ticket" tone="accent" size={10} />
        <Label x={243} y={166} size={9.5} color={SC.muted}>likely words, not facts</Label>
      </Show>

      {/* Cedar & Clay: what the LLM reads vs what the records hold */}
      <Show on={step === 3} dy={8}>
        <rect x="312" y="12" width="120" height="78" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
        <Label x={372} y={29} size={10} bold>Maya's email</Label>
        <Chip x={330} y={38} w={84} h={20} text="ORD-88412" tone="green" mono size={10} />
        <Label x={372} y={78} size={9.5} color={SC.green}>LLM pulls it out</Label>

        <rect x="312" y="100" width="120" height="84" rx="8" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
        <Label x={372} y={117} size={10} bold mono>orders.json</Label>
        <Label x={372} y={139} size={12} bold mono color={SC.accent}>$34.00</Label>
        <Label x={372} y={157} size={10}>4 days ago</Label>
        <Label x={372} y={175} size={9.5} color={SC.muted}>only in the records</Label>
      </Show>
    </AnimStage>
  );
}

/* ── s2ai-u1-l2 · The wedding cook who needed a better brief ─────── */
const BRIEF_ROWS = [
  ["1 Role", "wedding cook"],
  ["2 Event", "lunch, 300 guests"],
  ["3 Dish", "plain yellow dal"],
  ["4 Limits", "no onion"],
  ["5 Sample", "one bowl"],
  ["6 Serving", "how to serve"],
];
const PROMPT_ROWS = [
  ["1 Role", "intake clerk"],
  ["2 Context", "messy emails"],
  ["3 Task", "pull out 4 fields"],
  ["4 Constraints", "never guess"],
  ["5 Examples", "2 worked, A and B"],
  ["6 Format", "JSON only"],
];

function CardRows({ rows, on, hi }) {
  return (
    <Show on={on}>
      {rows.map(([k, v], i) => {
        const y = 52 + i * 21;
        const isHi = hi === i;
        return (
          <g key={k}>
            {isHi && <rect x="238" y={y - 13} width="186" height="18" rx="4" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.1" />}
            <text x="246" y={y} fill={isHi ? SC.green : SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">{k}</text>
            <text x="330" y={y} fill={isHi ? SC.green : SC.muted} fontSize="10" fontFamily={FONT}>{v}</text>
          </g>
        );
      })}
    </Show>
  );
}

function AnimWeddingBrief() {
  const step = useStoryPhase(4, 1700, 3);
  const beats = [
    "1. Sunita wants plain dal for 300, no onion. She says only 'Make dal.'",
    "2. The cook makes dal makhani for 50, with onion. The brief was too thin",
    "3. She writes six lines: role, event, dish, limits, sample bowl, serving",
    "4. Prompt 1 uses the same 6 parts and shows 2 worked examples",
  ];
  const title = ["What Sunita wants", "What Sunita wants", "Sunita's 6-line brief", "Prompt 1 · the same 6 parts"][step];
  return (
    <AnimStage label="Looping animation of a vague one-line brief giving the wrong dal, then a six-line brief that matches the six parts of Prompt 1" step={step} total={4} beatText={beats[step]}>
      <motion.g initial={false} animate={{ opacity: step >= 2 ? 0.4 : 1 }} transition={STORY_TRANS}>
        {/* Sunita + speech bubble */}
        <Person x={30} y={84} />
        <Label x={30} y={146} size={10} bold>Sunita</Label>
        <Show on={step <= 1}>
          <rect x="8" y="34" width="72" height="24" rx="8" fill={SC.paper} stroke={SC.amber} strokeWidth="1.4" />
          <polygon points="26,58 34,58 28,66" fill={SC.paper} stroke={SC.amber} strokeWidth="1.2" strokeLinejoin="round" />
          <Label x={44} y={50} size={10.5} bold>Make dal.</Label>
        </Show>

        {/* Cook with hat */}
        <rect x="111" y="66" width="16" height="9" rx="2" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
        <Person x={119} y={84} />
        <Label x={119} y={146} size={10} bold>Cook</Label>

        {/* Pot */}
        <Show on={step >= 1} dy={6}>
          <ellipse cx="174" cy="112" rx="26" ry="6" fill={SC.amberSoft} stroke={SC.ink} strokeWidth="1.4" />
          <path d="M148 112 L152 138 Q174 146 196 138 L200 112" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
          <Label x={174} y={162} size={10} bold color={SC.accent}>Dal makhani for 50</Label>
          <Label x={174} y={176} size={9.5} color={SC.accent}>with onion</Label>
          <Cross x={174} y={96} />
        </Show>
      </motion.g>

      {/* Right card */}
      <rect x="230" y="14" width="202" height="164" rx="10" fill={SC.paper} stroke={step >= 2 ? SC.ink : SC.line} strokeWidth="1.4" strokeDasharray={step >= 2 ? "0" : "4 3"} />
      <text x="331" y="32" textAnchor="middle" fill={step === 3 ? SC.green : SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">{title}</text>
      <Show on={step <= 1}>
        <Label x={331} y={66} size={10.5}>Plain yellow dal</Label>
        <Label x={331} y={92} size={10.5} color={step === 1 ? SC.accent : SC.ink} bold={step === 1}>300 guests</Label>
        <Label x={331} y={118} size={10.5} color={step === 1 ? SC.accent : SC.ink} bold={step === 1}>No onion</Label>
        <Label x={331} y={156} size={9.5} color={SC.muted}>{step === 1 ? "Not what she got" : "Only in her head"}</Label>
      </Show>
      <CardRows rows={BRIEF_ROWS} on={step === 2} hi={-1} />
      <CardRows rows={PROMPT_ROWS} on={step === 3} hi={4} />
    </AnimStage>
  );
}

/* ── s2ai-u1-l3 · The dabbawala who checks the code ──────────────── */
const STATION_X = [10, 114, 218, 322];
const STATION_TITLES = ["Input", "AI processing", "Validation", "Output"];
const DABBA_SUBS = [
  ["40 tiffins", "in Andheri"],
  ["sorter reads", "lid codes"],
  ["Ganesh checks", "his list"],
  ["Mr. Desai's", "own lunch"],
];
const SHOP_SUBS = [
  ["email", "arrives"],
  ["Prompt 1", "reads it"],
  ["rules check", "orders.json"],
  ["reply", "goes out"],
];

function Tiffin({ x, y }) {
  return (
    <g>
      <path d={`M${x - 7} ${y - 4} Q${x} ${y - 14} ${x + 7} ${y - 4}`} fill="none" stroke={SC.ink} strokeWidth="1.4" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x - 12} y={y - 4 + i * 8} width="24" height="7" rx="2" fill={i === 0 ? SC.amberSoft : SC.fill} stroke={SC.ink} strokeWidth="1.2" />
      ))}
    </g>
  );
}

function AnimDabbawala() {
  const step = useStoryPhase(5, 1600, 4);
  const beats = [
    "1. Input: Ganesh collects 40 tiffins in Andheri",
    "2. AI processing: at Dadar, a new sorter misreads a smudged lid code",
    "3. Validation: Ganesh checks his list and catches the mistake",
    "4. Output: Mr. Desai gets his own lunch, not a stranger's",
    "5. Cedar & Clay runs the same 4 stages: email, Prompt 1, rules, reply",
  ];
  const project = step === 4;
  const tiffinX = [57, 161, 265, 369, 369][step];
  const code = step === 1 ? { t: "K8?", tone: "amber" } : step >= 2 ? { t: "K3", tone: "green" } : { t: "K3", tone: "muted" };
  return (
    <AnimStage label="Looping animation of a tiffin moving through four stations, with a misread code caught at the check, then the same four stages for refund emails" step={step} total={5} beatText={beats[step]}>
      {STATION_X.map((x, i) => {
        const active = project || i === step;
        const stroke = project ? SC.green : active ? SC.accent : SC.line;
        const subs = project ? SHOP_SUBS[i] : DABBA_SUBS[i];
        return (
          <g key={i}>
            <rect x={x} y="14" width="94" height="60" rx="9" fill={active ? (project ? SC.greenSoft : SC.accentSoft) : SC.paper} stroke={stroke} strokeWidth={active ? 1.8 : 1.2} />
            <Label x={x + 47} y={32} size={10.5} bold color={active ? (project ? SC.green : SC.accent) : SC.ink}>{STATION_TITLES[i]}</Label>
            <Label x={x + 47} y={50} size={9.5} color={SC.muted} mono={project && i === 2}>{subs[0]}</Label>
            <Label x={x + 47} y={64} size={9.5} color={SC.muted} mono={project && i === 2}>{subs[1]}</Label>
            {i < 3 && <polygon points={`${x + 98},40 ${x + 106},44 ${x + 98},48`} fill={SC.muted} />}
          </g>
        );
      })}

      {/* Rail */}
      <line x1="20" y1="126" x2="420" y2="126" stroke={SC.line} strokeWidth="2" strokeDasharray="5 4" />

      {/* Tiffin with its lid code */}
      <Show on={!project}>
        <motion.g initial={false} animate={{ x: tiffinX - 57 }} transition={{ duration: 0.7, ease: STORY_EASE }}>
          <Tiffin x={57} y={104} />
          <Chip x={73} y={88} w={30} h={16} text={code.t} tone={code.tone} mono size={9.5} />
        </motion.g>
      </Show>
      <Show on={step === 2} delay={0.3}>
        <Tick x={322} y={95} />
        <Label x={332} y={99} size={9.5} bold color={SC.green} anchor="start">caught</Label>
      </Show>

      {/* People */}
      <Show on={!project}>
        <motion.g initial={false} animate={{ x: step >= 2 ? 208 : 0 }} transition={{ duration: 0.7, ease: STORY_EASE }}>
          <Person x={40} y={142} s={0.8} color={step === 0 || step === 2 ? SC.accent : SC.ink} />
          <Label x={52} y={150} size={9.5} bold anchor="start">Ganesh</Label>
        </motion.g>
        <Person x={146} y={142} s={0.8} color={step === 1 ? SC.amber : SC.ink} />
        <Label x={158} y={150} size={9.5} anchor="start">Sorter</Label>
        <Person x={354} y={142} s={0.8} color={step === 3 ? SC.green : SC.ink} />
        <Label x={366} y={150} size={9.5} anchor="start">Mr. Desai</Label>
      </Show>

      <Show on={project} dy={6}>
        <Chip x={120} y={146} w={200} h={22} text="Same 4 stages at Cedar & Clay" tone="green" size={10.5} />
      </Show>
    </AnimStage>
  );
}

/* ── s2ai-u2-l1 · The dhaba where one waiter did everything ──────── */
const COL_X = [12, 156, 300];
const DHABA_ROLES = ["Prep cook", "Kitchen manager", "Server"];
const CHAIN_ROLES = ["Prompt 1", "Rules + orders.json", "Prompt 2"];

function AnimDhabaChain() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. At Sharma Dhaba, one waiter takes orders, checks stock, promises dishes",
    "2. He promises paneer tikka to table 7, but the paneer ran out an hour ago",
    "3. Split it: prep cook writes, manager checks stock, server tells the table",
    "4. Prompt 1 writes Maya's slip: ORD-88412, damaged_in_transit, replacement",
    "5. Rules pass, so Prompt 2 promises a replacement within 2 business days",
  ];
  const solo = step <= 1;
  const chain = step >= 3;
  return (
    <AnimStage label="Looping animation of one waiter making a wrong promise, then the job split into prep cook, manager and server, then Prompt 1, rules and Prompt 2 handling Maya's mug" step={step} total={5} beatText={beats[step]}>
      {/* ── One waiter doing everything ── */}
      <Show on={solo}>
        <Chip x={12} y={14} w={76} h={20} text="Take order" tone="muted" />
        <Chip x={96} y={14} w={80} h={20} text="Check stock" tone="muted" />
        <Chip x={184} y={14} w={86} h={20} text="Promise dish" tone={step === 1 ? "accent" : "muted"} />
        <Person x={92} y={66} color={step === 1 ? SC.accent : SC.ink} />
        <Label x={92} y={128} size={10} bold>One waiter</Label>

        {/* Stock register */}
        <rect x="140" y="96" width="104" height="80" rx="6" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
        <Label x={192} y={112} size={10} bold>Stock register</Label>
        <line x1="148" y1="118" x2="236" y2="118" stroke={SC.line} strokeWidth="1" />
        <Label x={152} y={134} size={10} anchor="start" color={step === 1 ? SC.accent : SC.ink} bold={step === 1}>Paneer · out</Label>
        <Label x={152} y={150} size={10} anchor="start">Dal · ok</Label>
        <Label x={152} y={166} size={10} anchor="start">Roti · ok</Label>

        {/* Table 7 */}
        <Person x={392} y={84} />
        <rect x="296" y="122" width="112" height="8" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
        <line x1="306" y1="130" x2="306" y2="164" stroke={SC.ink} strokeWidth="1.3" />
        <line x1="398" y1="130" x2="398" y2="164" stroke={SC.ink} strokeWidth="1.3" />
        <Chip x={322} y={140} w={60} h={18} text="Table 7" tone="ink" />
        <Show on={step === 1} dy={6}>
          <rect x="262" y="54" width="116" height="24" rx="8" fill={SC.paper} stroke={SC.accent} strokeWidth="1.4" />
          <Label x={320} y={70} size={10} bold color={SC.accent}>Paneer tikka coming</Label>
          <Cross x={254} y={66} />
        </Show>
      </Show>

      {/* ── The job split into three checked steps ── */}
      <Show on={!solo}>
        {COL_X.map((x, i) => {
          const live = step === 2 || (step === 3 && i === 0) || step === 4;
          const tone = chain ? (live ? "green" : "muted") : "ink";
          return (
            <g key={i}>
              <Chip x={x} y={12} w={128} h={20} text={chain ? CHAIN_ROLES[i] : DHABA_ROLES[i]} tone={tone} mono={chain && i === 1} size={10} />
              <Person x={x + 64} y={48} s={0.72} color={live ? SC.ink : SC.muted} />
              <rect x={x} y="90" width="128" height="88" rx="8" fill={SC.paper} stroke={live ? SC.ink : SC.line} strokeWidth="1.3" />
              {i < 2 && <polygon points={`${x + 133},130 ${x + 141},134 ${x + 133},138`} fill={SC.muted} />}
            </g>
          );
        })}

        {/* Step 3: the dhaba version */}
        <Show on={step === 2}>
          <Label x={76} y={110} size={10} bold>Order slip</Label>
          <Label x={76} y={134} size={10}>Table 7</Label>
          <Label x={76} y={152} size={10}>paneer tikka</Label>
          <Label x={220} y={110} size={10} bold>Stock register</Label>
          <Label x={220} y={140} size={10} bold color={SC.accent}>Paneer · out</Label>
          <Label x={364} y={110} size={10} bold>Tells table 7</Label>
          <Label x={364} y={134} size={10}>only what the</Label>
          <Label x={364} y={152} size={10}>register allows</Label>
        </Show>

        {/* Steps 4 and 5: Maya's mug through the chain */}
        <Show on={chain}>
          <Label x={76} y={108} size={10} bold>Maya's slip</Label>
          <Label x={76} y={128} size={9.5} mono>ORD-88412</Label>
          <Label x={76} y={146} size={9.5} mono>damaged_in_transit</Label>
          <Label x={76} y={164} size={9.5} mono>replacement</Label>
        </Show>
        <Show on={step === 3}>
          <Label x={220} y={138} size={9.5} color={SC.muted}>waiting for the slip</Label>
          <Label x={364} y={138} size={9.5} color={SC.muted}>waiting for rules</Label>
        </Show>
        <Show on={step === 4} delay={0.15}>
          {["Order paid", "In return window", "Not final sale"].map((t, k) => (
            <g key={t}>
              <Tick x={178} y={112 + k * 20} />
              <Label x={190} y={116 + k * 20} size={10} anchor="start">{t}</Label>
            </g>
          ))}
          <Label x={220} y={170} size={9.5} bold mono color={SC.green}>AUTO_ELIGIBLE</Label>
        </Show>
        <Show on={step === 4} delay={0.45}>
          <Label x={364} y={110} size={10} bold>Reply to Maya</Label>
          <Label x={364} y={132} size={10} color={SC.green} bold>Free replacement</Label>
          <Label x={364} y={150} size={10} color={SC.green} bold>within 2</Label>
          <Label x={364} y={168} size={10} color={SC.green} bold>business days</Label>
        </Show>
      </Show>
    </AnimStage>
  );
}

/* ── s2ai-u2-l2 · The chai recipe card that failed 4 cups ─────────── */
const CUP_X = (i) => 200 + i * 38;
const V1_RIGHT = [true, false, false, true, false, false]; // 2 of 6 right

function Cup({ x, y, tone }) {
  return (
    <g>
      <path d={`M${x} ${y} L${x + 3} ${y + 22} Q${x + 13} ${y + 26} ${x + 23} ${y + 22} L${x + 26} ${y}`} fill={tone} stroke={SC.ink} strokeWidth="1.3" />
      <path d={`M${x + 26} ${y + 5} Q${x + 33} ${y + 9} ${x + 25} ${y + 15}`} fill="none" stroke={SC.ink} strokeWidth="1.3" />
      <line x1={x - 4} y1={y + 28} x2={x + 30} y2={y + 28} stroke={SC.ink} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

function AnimChaiIteration() {
  const step = useStoryPhase(5, 1600, 4);
  const beats = [
    "1. Pooja's V1 card for her helper says only 'Make chai for the staff'",
    "2. She tests it on 6 orders: only 2 cups come out right",
    "3. V2 card: exact amounts, a sample cup, 'if sugar isn't mentioned, ask'",
    "4. Next round, all 6 cups are right",
    "5. Cedar & Clay, no made-up refund promises: V1 2 of 6, V2 6 of 6",
  ];
  const v2 = step >= 2;
  const marks = step === 1 ? V1_RIGHT : step === 3 ? V1_RIGHT.map(() => true) : null;
  return (
    <AnimStage label="Looping animation of a vague chai recipe card failing four of six cups, a better card passing all six, then the project's V1 and V2 scores" step={step} total={5} beatText={beats[step]}>
      <motion.g initial={false} animate={{ opacity: step === 4 ? 0.4 : 1 }} transition={STORY_TRANS}>
        <Person x={22} y={104} s={0.9} />
        <Label x={22} y={160} size={10} bold>Pooja</Label>

        {/* Recipe card */}
        <rect x="46" y="22" width="128" height="134" rx="8" fill={SC.paper} stroke={v2 ? SC.green : SC.ink} strokeWidth="1.5" />
        <Chip x={60} y={30} w={100} h={20} text={v2 ? "Recipe card V2" : "Recipe card V1"} tone={v2 ? "green" : "amber"} size={10} />
        <Show on={!v2}>
          <Label x={110} y={84} size={10.5}>Make chai for</Label>
          <Label x={110} y={102} size={10.5}>the staff.</Label>
          <Label x={110} y={140} size={9.5} color={SC.muted}>nothing else</Label>
        </Show>
        <Show on={v2}>
          {["Exact amounts", "A sample cup", "Sugar not said:", "ask first"].map((t, k) => (
            <Label key={t} x={58} y={76 + k * 20} size={10} anchor="start" bold={k >= 2} color={k >= 2 ? SC.green : SC.ink}>{t}</Label>
          ))}
        </Show>
      </motion.g>

      {/* Six cups */}
      <Show on={step !== 4}>
        <Label x={309} y={34} size={10} bold>6 test orders</Label>
        {V1_RIGHT.map((_, i) => {
          const ok = marks ? marks[i] : null;
          const tone = ok === null ? SC.fill : ok ? SC.greenSoft : SC.accentSoft;
          return (
            <g key={i}>
              <Cup x={CUP_X(i)} y={92} tone={tone} />
              <motion.g initial={false} animate={{ opacity: ok === null ? 0 : 1 }} transition={ok === null ? SNAP : { duration: 0.25, delay: i * 0.12 }}>
                {ok ? <Tick x={CUP_X(i) + 13} y={74} /> : <Cross x={CUP_X(i) + 13} y={74} />}
              </motion.g>
            </g>
          );
        })}
        <Show on={step === 1 || step === 3} delay={0.6}>
          <Chip x={254} y={140} w={110} h={22} text={step === 1 ? "2 of 6 right" : "6 of 6 right"} tone={step === 1 ? "accent" : "green"} size={10.5} />
        </Show>
      </Show>

      {/* Project scores */}
      <Show on={step === 4} dy={6}>
        <rect x="190" y="18" width="242" height="150" rx="10" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
        <Label x={311} y={38} size={10.5} bold>No made-up refund promises</Label>
        <Label x={311} y={54} size={9.5} color={SC.muted}>Cedar & Clay, 6 test cases</Label>
        <Label x={206} y={88} size={10.5} bold anchor="start">V1</Label>
        <rect x="232" y="76" width="138" height="16" rx="4" fill={SC.fill} stroke={SC.line} strokeWidth="1" />
        <motion.rect x="232" y="76" height="16" rx="4" fill={SC.accent} initial={false} animate={{ width: step === 4 ? 46 : 0 }} transition={{ duration: 0.6, ease: STORY_EASE }} />
        <Label x={378} y={88} size={10} bold mono anchor="start" color={SC.accent}>2 of 6</Label>
        <Label x={206} y={128} size={10.5} bold anchor="start">V2</Label>
        <rect x="232" y="116" width="138" height="16" rx="4" fill={SC.fill} stroke={SC.line} strokeWidth="1" />
        <motion.rect x="232" y="116" height="16" rx="4" fill={SC.green} initial={false} animate={{ width: step === 4 ? 138 : 0 }} transition={{ duration: 0.8, ease: STORY_EASE, delay: 0.2 }} />
        <Label x={378} y={128} size={10} bold mono anchor="start" color={SC.green}>6 of 6</Label>
        <Label x={311} y={156} size={9.5} color={SC.muted}>test, find the failure, fix, test again</Label>
      </Show>
    </AnimStage>
  );
}

/* ── s2ai-u3-l1 · The cashier who checks the stolen list first ───── */
function AnimChequeOrder() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Mr. Iyer sends cheques over ₹50,000 to his manager",
    "2. A ₹60,000 cheque comes in, from a book on the stolen list",
    "3. Amount checked first: it goes to the manager as a normal big payment",
    "4. Stolen list checked first: it goes straight to the fraud desk",
    "5. Devon: $120 and 4 claims in 60 days. RULE-06 runs before RULE-04",
  ];
  const project = step === 4;
  const fraudFirst = step >= 3;
  const notes = [
    ["Over ₹50,000 needs the manager", "ink"],
    ["This book is on the stolen list", "amber"],
    ["Amount first: a normal big payment", "accent"],
    ["Stolen list first: fraud desk", "green"],
    ["Fraud check runs first", "green"],
  ];
  const ROW_Y = [40, 80];
  return (
    <AnimStage label="Looping animation of a cashier checking a stolen cheque in two different orders, then Devon's claim checked for fraud before the refund cap" step={step} total={5} beatText={beats[step]}>
      {/* Mr. Iyer */}
      <motion.g initial={false} animate={{ opacity: project ? 0.3 : 1 }} transition={STORY_TRANS}>
        <Person x={30} y={84} />
        <Label x={30} y={146} size={10} bold>Mr. Iyer</Label>
      </motion.g>

      {/* Cheque, later Devon's claim */}
      <rect x="60" y="14" width="130" height="52" rx="7" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <Label x={125} y={32} size={10} bold>{project ? "Devon's claim · TC-06" : "Cheque"}</Label>
      <Label x={125} y={56} size={12} bold mono color={project ? SC.blue : SC.ink}>{project ? "$120" : "₹60,000"}</Label>
      <Show on={step >= 1}>
        <Chip x={66} y={72} w={118} h={18} text={project ? "4 claims in 60 days" : "On the stolen list"} tone={project ? "accent" : "amber"} />
      </Show>

      {/* Stolen list, later Devon's past claims */}
      <rect x="60" y="98" width="130" height="82" rx="7" fill={SC.fill} stroke={SC.ink} strokeWidth="1.2" />
      <Label x={125} y={114} size={10} bold>{project ? "Claims, last 60 days" : "Stolen cheque books"}</Label>
      {[0, 1, 2, 3].map((k) => {
        const hot = project || (step >= 1 && k === 2);
        return <rect key={k} x="72" y={124 + k * 13} width={hot ? 106 : 80 + (k % 2) * 18} height="7" rx="3" fill={hot ? SC.amber : SC.line} />;
      })}

      {/* Order of checks: the two rows swap places */}
      <Label x={259} y={28} size={10} bold>Check order</Label>
      {ROW_Y.map((y, i) => (
        <g key={i}>
          <rect x="200" y={y} width="118" height="28" rx="6" fill={SC.paper} stroke={SC.line} strokeWidth="1.2" />
          <circle cx="213" cy={y + 14} r="8" fill={SC.fill} stroke={SC.muted} strokeWidth="1" />
          <Label x={213} y={y + 17.5} size={9.5} bold color={SC.muted}>{i + 1}</Label>
        </g>
      ))}
      <motion.g initial={false} animate={{ y: fraudFirst ? ROW_Y[1] : ROW_Y[0] }} transition={{ duration: 0.6, ease: STORY_EASE }}>
        <text x="226" y="18" fill={step === 2 ? SC.accent : SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">
          {project ? "RULE-04 cap" : "Amount check"}
        </text>
      </motion.g>
      <motion.g initial={false} animate={{ y: fraudFirst ? ROW_Y[0] : ROW_Y[1] }} transition={{ duration: 0.6, ease: STORY_EASE }}>
        <text x="226" y="18" fill={fraudFirst ? SC.green : SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">
          {project ? "RULE-06 fraud" : "Stolen list check"}
        </text>
      </motion.g>

      {/* Destinations */}
      {[
        [project ? "Staff approver" : "Manager", 40, step === 2],
        [project ? "Specialist" : "Fraud desk", 80, fraudFirst],
      ].map(([t, y, on]) => (
        <g key={y}>
          <rect x="334" y={y} width="98" height="28" rx="6" fill={on ? (y === 40 ? SC.accentSoft : SC.greenSoft) : SC.paper} stroke={on ? (y === 40 ? SC.accent : SC.green) : SC.line} strokeWidth="1.3" />
          <Label x={376} y={y + 18} size={10} bold color={on ? (y === 40 ? SC.accent : SC.green) : SC.ink}>{t}</Label>
        </g>
      ))}
      <Show on={step === 2}>
        <line x1="320" y1="54" x2="330" y2="54" stroke={SC.accent} strokeWidth="1.6" />
        <Cross x={421} y={54} />
      </Show>
      <Show on={fraudFirst}>
        <path d="M320 54 Q327 54 327 74 Q327 94 332 94" fill="none" stroke={SC.green} strokeWidth="1.6" />
        <Tick x={421} y={94} />
      </Show>

      {/* What happened */}
      {notes.map(([t, tone], k) => (
        <Show key={k} on={step === k}>
          <Chip x={200} y={132} w={232} h={24} text={t} tone={tone} size={10.5} />
        </Show>
      ))}
    </AnimStage>
  );
}

/* ── s2ai-u3-l2 · The medical store that covers card numbers ──────── */
function DigitBlocks({ x, y, color = SC.muted }) {
  return (
    <g>
      {[0, 1, 2, 3].map((g) =>
        [0, 1, 2, 3].map((d) => <rect key={`${g}-${d}`} x={x + g * 24 + d * 5} y={y} width="3.5" height="9" rx="1" fill={color} />)
      )}
    </g>
  );
}

function AnimPharmacyRegister() {
  const step = useStoryPhase(5, 1600, 4);
  const beats = [
    "1. A prescription at Farhan's Lucknow store shows a customer's card number",
    "2. Farhan covers the number before he photocopies it for the file",
    "3. An inspector asks who sold 10 strips of an antibiotic on 3 December",
    "4. The register lists date, medicine, doctor and seller. Found in a minute",
    "5. Card numbers become [REDACTED-CARD], and TC-01 is row AUD-2026-009142",
  ];
  const project = step === 4;
  const COLS = [["Date", 208], ["Medicine", 250], ["Doctor", 344], ["Seller", 392]];
  return (
    <AnimStage label="Looping animation of a card number covered on a prescription and a sale found in a register, then a card number redacted and an audit row logged" step={step} total={5} beatText={beats[step]}>
      <Show on={!project}>
        <Person x={26} y={76} s={0.9} />
        <Label x={26} y={130} size={10} bold>Farhan</Label>

        {/* Prescription */}
        <rect x="52" y="14" width="132" height="104" rx="7" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
        <Label x={118} y={31} size={10} bold>Prescription</Label>
        <rect x="64" y="42" width="96" height="6" rx="3" fill={SC.line} />
        <rect x="64" y="56" width="74" height="6" rx="3" fill={SC.line} />
        <Label x={64} y={86} size={9.5} anchor="start" color={SC.muted}>Card number</Label>
        <DigitBlocks x={66} y={94} color={step === 0 ? SC.accent : SC.muted} />
        <motion.rect x="60" y="90" height="17" rx="3" fill={SC.ink} initial={false} animate={{ width: step >= 1 ? 104 : 0 }} transition={step >= 1 ? { duration: 0.5, ease: STORY_EASE } : SNAP} />
        <Show on={step >= 1}>
          <Chip x={52} y={126} w={132} h={20} text="Covered before copying" tone="green" />
        </Show>

        {/* Register */}
        <motion.g initial={false} animate={{ opacity: step >= 2 ? 1 : 0.35 }} transition={STORY_TRANS}>
          <rect x="198" y="14" width="234" height="118" rx="7" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
          <Label x={315} y={31} size={10} bold>Strong medicine register</Label>
          {COLS.map(([t, x]) => (
            <Label key={t} x={x} y={50} size={9.5} bold anchor="start" color={SC.muted}>{t}</Label>
          ))}
          <line x1="204" y1="56" x2="426" y2="56" stroke={SC.line} strokeWidth="1" />
          {[0, 1, 2, 3].map((r) => {
            const y = 70 + r * 17;
            if (r === 2) return null;
            return (
              <g key={r}>
                <rect x="208" y={y - 6} width="30" height="5" rx="2" fill={SC.line} />
                <rect x="250" y={y - 6} width={58 + r * 8} height="5" rx="2" fill={SC.line} />
                <rect x="344" y={y - 6} width="36" height="5" rx="2" fill={SC.line} />
                <rect x="392" y={y - 6} width="30" height="5" rx="2" fill={SC.line} />
              </g>
            );
          })}
          <rect x="202" y="92" width="226" height="18" rx="4" fill={step === 3 ? SC.greenSoft : "none"} stroke={step === 3 ? SC.green : "none"} strokeWidth="1.1" />
          <text y="105" fontSize="9.5" fontFamily={FONT} fill={step === 3 ? SC.green : SC.ink} fontWeight={step === 3 ? 600 : 400}>
            <tspan x="208">3 Dec</tspan>
            <tspan x="250">Antibiotic, 10</tspan>
          </text>
          <rect x="344" y="98" width="36" height="5" rx="2" fill={step === 3 ? SC.green : SC.line} />
          <text x="392" y="105" fontSize="9.5" fontFamily={FONT} fill={step === 3 ? SC.green : SC.ink} fontWeight={step === 3 ? 600 : 400}>Farhan</text>
        </motion.g>

        <Show on={step === 2} dy={6}>
          <Chip x={198} y={142} w={234} h={22} text="Inspector: 10 strips of antibiotic, 3 Dec" tone="amber" size={10} />
        </Show>
        <Show on={step === 3} dy={6}>
          <Chip x={198} y={142} w={234} h={22} text="Found in a minute" tone="green" size={10.5} />
        </Show>
      </Show>

      {/* Cedar & Clay */}
      <Show on={project} dy={8}>
        <rect x="14" y="14" width="196" height="96" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
        <Label x={112} y={32} size={10} bold>Customer email</Label>
        <Label x={26} y={54} size={9.5} anchor="start" color={SC.muted}>Card number</Label>
        <motion.g initial={false} animate={{ opacity: project ? 0 : 1 }} transition={{ duration: 0.3, delay: project ? 0.6 : 0 }}>
          <DigitBlocks x={28} y={62} color={SC.accent} />
        </motion.g>
        <motion.g initial={false} animate={{ opacity: project ? 1 : 0 }} transition={{ duration: 0.3, delay: project ? 0.8 : 0 }}>
          <Chip x={26} y={60} w={120} h={18} text="[REDACTED-CARD]" tone="green" mono />
        </motion.g>
        <Label x={112} y={100} size={9.5} color={SC.muted}>13 to 19 digits, hidden at intake</Label>

        <rect x="222" y="14" width="210" height="96" rx="8" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
        <Label x={327} y={32} size={10} bold mono>audit_log.json</Label>
        <Label x={234} y={56} size={9.5} anchor="start" color={SC.muted}>one row per decision</Label>
        <Chip x={234} y={66} w={186} h={22} text="AUD-2026-009142 · TC-01" tone="blue" mono size={10} />

        <Chip x={84} y={128} w={272} h={24} text="PII hidden, and every decision on record" tone="green" size={10.5} />
      </Show>
    </AnimStage>
  );
}

/* ── s2ai-u3-l3 · The society secretary who knows her limit ──────── */
function AnimSocietySecretary() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Mrs. Kulkarni approves repair bills up to ₹5,000 by herself",
    "2. A ₹12,000 lift repair needs the committee's sign-off",
    "3. Flat 4B reports its 4th missing parcel in two months",
    "4. No 'thief' post on the group. Security quietly checks the footage",
    "5. Up to $100 is automatic. $245 waits for Ananya, Devon goes to Kavita",
  ];
  const bills = step <= 1;
  const parcel = step === 2 || step === 3;
  const project = step === 4;
  return (
    <AnimStage label="Looping animation of a society secretary sending a big bill to the committee and a parcel problem quietly to security, then refunds routed to human approvers" step={step} total={5} beatText={beats[step]}>
      <Show on={!project}>
        <Person x={46} y={80} />
        <Label x={46} y={142} size={10} bold>Mrs. Kulkarni</Label>
      </Show>

      {/* Steps 1 and 2: her limit and the lift bill */}
      <Show on={bills}>
        <Chip x={96} y={18} w={150} h={22} text="She approves up to ₹5,000" tone="amber" size={10} />
        <motion.g initial={false} animate={{ x: step === 1 ? 110 : 0 }} transition={{ duration: 0.7, ease: STORY_EASE }}>
          <rect x="96" y="62" width="104" height="58" rx="7" fill={SC.paper} stroke={step === 1 ? SC.accent : SC.ink} strokeWidth="1.4" />
          <Label x={148} y={82} size={10} bold>Lift repair bill</Label>
          <Label x={148} y={106} size={12} bold mono color={step === 1 ? SC.accent : SC.ink}>₹12,000</Label>
        </motion.g>
        <rect x="322" y="48" width="110" height="86" rx="8" fill={step === 1 ? SC.greenSoft : SC.paper} stroke={step === 1 ? SC.green : SC.line} strokeWidth="1.3" />
        <Label x={377} y={66} size={10} bold color={step === 1 ? SC.green : SC.ink}>Committee</Label>
        {[355, 377, 399].map((cx) => (
          <circle key={cx} cx={cx} cy="88" r="7" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
        ))}
        <Show on={step === 1} delay={0.5}>
          <Tick x={352} y={118} />
          <Label x={362} y={122} size={9.5} bold anchor="start" color={SC.green}>sign-off</Label>
        </Show>
      </Show>

      {/* Steps 3 and 4: the missing parcel */}
      <Show on={parcel}>
        <rect x="92" y="18" width="116" height="92" rx="8" fill={SC.paper} stroke={SC.amber} strokeWidth="1.4" />
        <rect x="134" y="28" width="32" height="24" rx="2" fill={SC.amberSoft} stroke={SC.ink} strokeWidth="1.3" />
        <line x1="150" y1="28" x2="150" y2="52" stroke={SC.ink} strokeWidth="1.3" />
        <Label x={150} y={70} size={10} bold>Flat 4B</Label>
        <Label x={150} y={86} size={9.5}>4th missing parcel</Label>
        <Label x={150} y={100} size={9.5} color={SC.muted}>in two months</Label>

        <motion.g initial={false} animate={{ opacity: step === 3 ? 1 : 0.3 }} transition={STORY_TRANS}>
          <rect x="222" y="18" width="210" height="64" rx="8" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
          <Label x={327} y={35} size={10} bold>Society group chat</Label>
          <rect x="262" y="44" width="80" height="22" rx="8" fill={SC.fill} stroke={SC.line} strokeWidth="1.1" />
          <Label x={302} y={59} size={10} color={SC.muted}>'thief'</Label>
          <line x1="268" y1="55" x2="336" y2="55" stroke={SC.accent} strokeWidth="1.6" />
          <Cross x={358} y={55} />
          <Label x={372} y={59} size={9.5} anchor="start" color={SC.accent}>not posted</Label>

          <rect x="222" y="94" width="210" height="64" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.3" />
          <Label x={327} y={111} size={10} bold color={SC.green}>Security in-charge</Label>
          <rect x="250" y="122" width="22" height="14" rx="3" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
          <polygon points="272,125 280,121 280,137 272,133" fill={SC.paper} stroke={SC.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <Label x={290} y={133} size={9.5} anchor="start">checks the camera footage</Label>
          <Label x={327} y={151} size={9.5} color={SC.muted}>quietly, no blame</Label>
        </motion.g>
      </Show>

      {/* Step 5: Cedar & Clay */}
      <Show on={project} dy={8}>
        <Chip x={14} y={16} w={130} h={24} text="Up to $100" tone="green" size={10.5} />
        <Label x={156} y={32} size={10} anchor="start">paid by the system itself</Label>

        <rect x="14" y="54" width="190" height="34" rx="7" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
        <Label x={109} y={75} size={10} bold>Priya · TC-05 · $245</Label>
        <line x1="208" y1="71" x2="224" y2="71" stroke={SC.muted} strokeWidth="1.4" />
        <polygon points="224,67 232,71 224,75" fill={SC.muted} />
        <Chip x={236} y={58} w={196} h={26} text="STAFF_LEAD_ANANYA" tone="blue" mono size={10} />

        <rect x="14" y="100" width="190" height="34" rx="7" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
        <Label x={109} y={121} size={10} bold>Devon · TC-06</Label>
        <line x1="208" y1="117" x2="224" y2="117" stroke={SC.muted} strokeWidth="1.4" />
        <polygon points="224,113 232,117 224,121" fill={SC.muted} />
        <Chip x={236} y={104} w={196} h={26} text="SPEC_TRUST_KAVITA" tone="amber" mono size={10} />

        <Tick x={226} y={160} />
        <Label x={238} y={164} size={10} anchor="start" color={SC.green} bold>Devon's reply never mentions fraud</Label>
        <Label x={14} y={164} size={10} anchor="start" bold>Human in the loop</Label>
      </Show>
    </AnimStage>
  );
}

/* ── s2ai-u4-l1 · The driving test with six stops ─────────────────── */
const STOPS = [
  ["Slope", 80, 40],
  ["Reverse park", 149, 40],
  ["Roundabout", 218, 40],
  ["U-turn", 218, 136],
  ["Zebra", 149, 136],
  ["Signal", 80, 136],
];
/* The car drives along the road: the top side in step 2, the bottom side in step 3. */
const CAR_PATH = [
  { x: 24, y: 88 },
  { x: [24, 60, 240, 274], y: [88, 40, 40, 88] },
  { x: [274, 240, 60, 24], y: [88, 136, 136, 88] },
];
const CASES = [
  ["TC-01 · Maya", "Auto eligible", "green"],
  ["TC-02 · Rohan", "Auto ineligible", "accent"],
  ["TC-03 · Elena", "Auto ineligible", "accent"],
  ["TC-04 · Sam", "Clarify", "amber"],
  ["TC-05 · Priya", "Human approval", "blue"],
  ["TC-06 · Devon", "Fraud review", "ink"],
];

function AnimDrivingTest() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Aditi's RTO test in Jaipur has six stops, not just a straight road",
    "2. Each stop checks a different skill: slope, reverse parking, roundabout",
    "3. Aditi passes all six, so the examiner signs her licence",
    "4. TC-01 to TC-06 each push a different path, covering all 5 buckets",
    "5. Running the test command prints 6 passed, 0 failed",
  ];
  const project = step >= 3;
  const done = step === 1 ? 3 : step === 2 ? 6 : 0;
  const car = CAR_PATH[Math.min(step, 2)];
  return (
    <AnimStage label="Looping animation of a driving test with six stops passed one by one, then six test cases covering five routing buckets and a passing test run" step={step} total={5} beatText={beats[step]}>
      <Show on={!project}>
        {/* Track */}
        <rect x="24" y="40" width="250" height="96" rx="34" fill="none" stroke={SC.line} strokeWidth="14" />
        <rect x="24" y="40" width="250" height="96" rx="34" fill="none" stroke={SC.paper} strokeWidth="1.2" strokeDasharray="6 6" />
        {STOPS.map(([t, x, y], i) => {
          const ok = i < done;
          return (
            <g key={t}>
              <circle cx={x} cy={y} r="9" fill={ok ? SC.greenSoft : SC.paper} stroke={ok ? SC.green : SC.ink} strokeWidth="1.4" />
              <Label x={x} y={y + 3.5} size={9.5} bold color={ok ? SC.green : SC.ink}>{i + 1}</Label>
              <Label x={x} y={y < 90 ? y - 15 : y + 22} size={9.5} color={ok ? SC.green : SC.muted} bold={ok}>{t}</Label>
            </g>
          );
        })}
        <Label x={149} y={92} size={10} bold>RTO Jaipur</Label>

        {/* Aditi's car */}
        <motion.g initial={false} animate={car} transition={step === 0 || step > 2 ? SNAP : { duration: 1.1, ease: "linear" }}>
          <rect x="-10" y="-6" width="20" height="12" rx="3" fill={SC.accent} stroke={SC.ink} strokeWidth="1.2" />
        </motion.g>

        {/* Licence */}
        <rect x="290" y="34" width="142" height="108" rx="9" fill={SC.paper} stroke={step === 2 ? SC.green : SC.line} strokeWidth="1.4" strokeDasharray={step === 2 ? "0" : "4 3"} />
        <Label x={361} y={53} size={10.5} bold>Driving licence</Label>
        <Label x={361} y={72} size={10}>Aditi</Label>
        <line x1="306" y1="112" x2="416" y2="112" stroke={SC.line} strokeWidth="1" />
        <Label x={361} y={128} size={9.5} color={SC.muted}>examiner's signature</Label>
        <motion.path d="M318 104 q8 -14 14 0 t14 0 t14 -6 t18 4" fill="none" stroke={SC.blue} strokeWidth="1.6" strokeLinecap="round" initial={false} animate={{ pathLength: step === 2 ? 1 : 0, opacity: step === 2 ? 1 : 0 }} transition={step === 2 ? { duration: 0.7, delay: 0.5 } : SNAP} />
        <Show on={step >= 1}>
          <Chip x={306} y={150} w={110} h={22} text={`${done} of 6 stops passed`} tone={step === 2 ? "green" : "ink"} size={10} />
        </Show>
      </Show>

      {/* Cedar & Clay test cases */}
      <Show on={project} dy={8}>
        {CASES.map(([t, b, tone], i) => {
          const x = 14 + (i % 3) * 96;
          const y = 14 + Math.floor(i / 3) * 66;
          const [bg, fg] = TONES[tone];
          return (
            <g key={t}>
              <rect x={x} y={y} width="90" height="58" rx="7" fill={bg} stroke={fg} strokeWidth="1.3" />
              <Label x={x + 45} y={y + 24} size={10} bold>{t}</Label>
              <Label x={x + 45} y={y + 43} size={9.5} bold color={fg}>{b}</Label>
            </g>
          );
        })}
        <Chip x={64} y={150} w={180} h={24} text="All 5 routing buckets" tone="ink" size={10.5} />

        <rect x="310" y="14" width="122" height="124" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
        <Label x={320} y={34} size={9.5} mono anchor="start" color={SC.muted}>$ python3</Label>
        <Label x={320} y={50} size={9.5} mono anchor="start" color={SC.muted}>triage_engine.py</Label>
        <Label x={320} y={66} size={9.5} mono anchor="start" color={SC.muted}>--test</Label>
        <Show on={step === 4} delay={0.3}>
          <Label x={320} y={98} size={11} mono bold anchor="start" color={SC.green}>6 passed</Label>
          <Label x={320} y={118} size={11} mono bold anchor="start">0 failed</Label>
        </Show>
      </Show>
    </AnimStage>
  );
}

export const S2AI_STORY_SCENES = {
  "s2ai-u1-l1": AnimKeyboardTrain,
  "s2ai-u1-l2": AnimWeddingBrief,
  "s2ai-u1-l3": AnimDabbawala,
  "s2ai-u2-l1": AnimDhabaChain,
  "s2ai-u2-l2": AnimChaiIteration,
  "s2ai-u3-l1": AnimChequeOrder,
  "s2ai-u3-l2": AnimPharmacyRegister,
  "s2ai-u3-l3": AnimSocietySecretary,
  "s2ai-u4-l1": AnimDrivingTest,
};

export function S2AiStoryScene({ sceneKey }) {
  const Scene = S2AI_STORY_SCENES[sceneKey] || AnimKeyboardTrain;
  return <Scene />;
}

export default S2AiStoryScene;
