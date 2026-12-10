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
   9 LOOPING SEPM · PETPAL STORY ANIMATIONS (every beat = the story card)
   Source lessons: src/data/sprint2/sepmPetPalCurriculum.js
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

/* Fades a group in and out with the shared story easing. */
function Show({ on, off = 0, children }) {
  return (
    <motion.g initial={false} animate={{ opacity: on ? 1 : off }} transition={STORY_TRANS}>
      {children}
    </motion.g>
  );
}

const TONES = {
  plain: [SC.paper, SC.line, SC.ink],
  muted: [SC.fill, SC.line, SC.muted],
  green: [SC.greenSoft, SC.green, SC.green],
  accent: [SC.accentSoft, SC.accent, SC.accent],
  amber: [SC.amberSoft, SC.amber, SC.amber],
  blue: [SC.blueSoft, SC.blue, SC.blue],
};

function Chip({ x, y, w, h = 18, text, tone = "plain", size = 10, mono = false, weight = 600 }) {
  const [fill, stroke, ink] = TONES[tone];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2.4} fill={fill} stroke={stroke} strokeWidth="1.2" />
      <text x={x + w / 2} y={y + h / 2 + size * 0.36} textAnchor="middle" fill={ink} fontSize={size} fontFamily={mono ? MONO : FONT} fontWeight={weight}>
        {text}
      </text>
    </g>
  );
}

function Label({ x, y, children, size = 10, color = SC.ink, anchor = "middle", weight = 400, mono = false }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontFamily={mono ? MONO : FONT} fontWeight={weight}>
      {children}
    </text>
  );
}

/* Stick figure: (x, y) is the centre of the head. Height is about 53 * s. */
function Person({ x, y, color = SC.ink, s = 1 }) {
  return (
    <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
      <circle cx={x} cy={y} r={7 * s} fill={SC.paper} />
      <line x1={x} y1={y + 7 * s} x2={x} y2={y + 30 * s} />
      <line x1={x - 10 * s} y1={y + 16 * s} x2={x + 10 * s} y2={y + 16 * s} />
      <line x1={x} y1={y + 30 * s} x2={x - 8 * s} y2={y + 46 * s} />
      <line x1={x} y1={y + 30 * s} x2={x + 8 * s} y2={y + 46 * s} />
    </g>
  );
}

/* Small arrowhead pointing right, up or down. */
function Head({ x, y, dir = "r", color = SC.ink }) {
  const pts = {
    r: `${x},${y} ${x - 6},${y - 3.5} ${x - 6},${y + 3.5}`,
    u: `${x},${y} ${x - 3.5},${y + 6} ${x + 3.5},${y + 6}`,
    d: `${x},${y} ${x - 3.5},${y - 6} ${x + 3.5},${y - 6}`,
  }[dir];
  return <polygon points={pts} fill={color} />;
}

/* ── s2se-u1-l1 · Suresh the wedding caterer: the SDLC stages ────── */
const CATER = ["Ask", "Plan", "Cook", "Taste", "Serve", "Feedback"];
const SDLC = ["Requirements", "Design", "Coding", "Testing", "Deployment", "Maintenance"];
const rowX = (i) => 8 + i * 71;

function AnimCatererSDLC() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "Suresh books a wedding: 400 guests at ₹350 a plate, a ₹1.4 lakh order",
    "Last year he cooked first. 150 guests wanted Jain food, so he cooked again",
    "Now he works in stages: ask, plan, cook, taste, serve, then feedback",
    "Software teams call these stages the SDLC, from requirements to maintenance",
    "PetPal agrees on the 5 clinics' needs before spending its 87 person-days",
  ];
  return (
    <AnimStage label="Looping animation of a wedding caterer who learns to ask and plan before cooking, mapped to the six SDLC stages" step={step} total={5} beatText={beats[step]}>
      {/* Suresh in a chef's hat */}
      <rect x="20" y="9" width="16" height="9" rx="3" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <Person x={28} y={26} />

      {/* The wedding order */}
      <rect x="50" y="10" width="128" height="60" rx="8" fill={SC.paper} stroke={step === 0 ? SC.accent : SC.line} strokeWidth="1.4" />
      <Label x={114} y={27} size={10.5} weight={600}>Wedding order</Label>
      <Label x={114} y={45} mono>400 guests × ₹350</Label>
      <Label x={114} y={62} size={10.5} weight={600} color={SC.accent} mono>= ₹1.4 lakh</Label>

      {/* Last year: cooked before asking */}
      <Show on={step === 1}>
        <path d="M210 38 q-3 -4 0 -8 q3 -4 0 -8 M221 38 q-3 -4 0 -8 q3 -4 0 -8 M232 38 q-3 -4 0 -8 q3 -4 0 -8" fill="none" stroke={SC.muted} strokeWidth="1.2" strokeLinecap="round" />
        <line x1="192" y1="44" x2="250" y2="44" stroke={SC.ink} strokeWidth="1.8" strokeLinecap="round" />
        <rect x="198" y="44" width="46" height="26" rx="5" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
        <Cross x={221} y={57} />
        <Chip x={260} y={14} w={168} text="150 guests want Jain food" tone="amber" />
        <Chip x={260} y={44} w={168} text="Cooked again, lost money" tone="accent" />
      </Show>
      <Show on={step === 2}>
        <Chip x={196} y={28} w={232} h={24} text="Ask and plan before cooking" tone="green" size={10.5} />
      </Show>
      <Show on={step === 3}>
        <Chip x={196} y={28} w={232} h={24} text="Same stages in software: the SDLC" tone="blue" size={10.5} />
      </Show>
      <Show on={step === 4}>
        <rect x="196" y="12" width="210" height="60" rx="8" fill={SC.paper} stroke={SC.accent} strokeWidth="1.5" />
        <Label x={301} y={28} size={10.5} weight={600} color={SC.accent}>PetPal</Label>
        <Label x={210} y={46} anchor="start">First, agree on the 5 clinics' needs</Label>
        <Label x={210} y={63} anchor="start">Then spend 87 person-days</Label>
      </Show>

      {/* Suresh's stages */}
      {CATER.map((label, i) => {
        const skipped = step === 1 && i < 2;
        const cookedFirst = step === 1 && i === 2;
        const lit = step >= 2;
        const stroke = cookedFirst ? SC.accent : lit ? SC.green : SC.line;
        const fill = cookedFirst ? SC.accentSoft : lit ? SC.greenSoft : SC.paper;
        return (
          <motion.g
            key={label}
            initial={false}
            animate={{ opacity: step === 0 ? 0.45 : 1 }}
            transition={step === 2 ? { ...STORY_TRANS, delay: i * 0.08 } : STORY_TRANS}
          >
            <rect x={rowX(i)} y="92" width="69" height="22" rx="6" fill={fill} stroke={stroke} strokeWidth="1.4" strokeDasharray={skipped ? "3 3" : undefined} />
            <Label x={rowX(i) + 34.5} y={107} weight={600} color={skipped ? SC.muted : cookedFirst ? SC.accent : SC.ink}>{label}</Label>
          </motion.g>
        );
      })}
      <Show on={step === 1}>
        <Label x={(rowX(0) + rowX(1) + 69) / 2} y={131} size={9.5} color={SC.accent} weight={600}>skipped</Label>
        <Label x={rowX(2) + 34.5} y={131} size={9.5} color={SC.accent} weight={600}>done first</Label>
      </Show>

      {/* The SDLC row */}
      <Show on={step >= 3}>
        {SDLC.map((label, i) => {
          const first = step === 4 && i === 0;
          return (
            <g key={label}>
              <line x1={rowX(i) + 34.5} y1="116" x2={rowX(i) + 34.5} y2="138" stroke={SC.line} strokeWidth="1.2" strokeDasharray="2 3" />
              <rect x={rowX(i)} y="140" width="69" height="22" rx="6" fill={first ? SC.accentSoft : SC.blueSoft} stroke={first ? SC.accent : SC.blue} strokeWidth={first ? 1.8 : 1.3} />
              <Label x={rowX(i) + 34.5} y={155} size={9.5} weight={500} color={first ? SC.accent : SC.blue}>{label}</Label>
            </g>
          );
        })}
        <Label x={220} y={180} size={9.5} color={SC.muted}>SDLC = Software Development Life Cycle</Label>
      </Show>
    </AnimStage>
  );
}

/* ── s2se-u1-l2 · Kavita's blouse order: FR vs NFR ───────────────── */
function AnimTailorOrder() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "Kavita orders a blouse: a back zip, a comfortable fit, quick delivery",
    "The zip is easy to check. It's there or it isn't",
    "Quick meant 3 days to Kavita. The tailor took 9. Nobody wrote a number",
    "The zip is a functional requirement. 'Ready in 3 days' is non-functional",
    "PetPal's SRS: 12 functional and 8 non-functional requirements",
  ];
  const quickText = step >= 3 ? "Ready in 3 days" : "Quick delivery";
  return (
    <AnimStage label="Looping animation of a blouse order slip where the zip is checkable but quick is vague until it becomes ready in 3 days" step={step} total={5} beatText={beats[step]}>
      {/* Kavita and the tailor */}
      <Person x={34} y={70} />
      <Label x={34} y={132} size={9.5} color={SC.muted}>Kavita</Label>
      <Person x={150} y={70} />
      <rect x="112" y="104" width="80" height="12" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
      <Label x={152} y={132} size={9.5} color={SC.muted}>Tailor</Label>

      <Show on={step === 0}>
        <Chip x={8} y={18} w={100} h={22} text="Zip, comfy, quick" />
      </Show>
      <Show on={step === 2}>
        <Chip x={8} y={18} w={60} h={22} text="3 days" tone="amber" size={10.5} />
        <Chip x={120} y={18} w={60} h={22} text="9 days" tone="amber" size={10.5} />
      </Show>

      {/* Order slip */}
      <rect x="206" y="12" width="130" height="114" rx="6" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <Label x={271} y={29} size={10.5} weight={600}>Order slip</Label>
      <line x1="214" y1="36" x2="328" y2="36" stroke={SC.line} strokeWidth="1.2" />
      <Label x={214} y={58} anchor="start">Back zip</Label>
      <Label x={214} y={84} anchor="start">Comfortable fit</Label>
      <Label x={214} y={110} anchor="start" color={step >= 3 ? SC.blue : SC.ink} weight={step >= 3 ? 600 : 400}>{quickText}</Label>

      <Show on={step === 1 || step === 2}>
        <Tick x={318} y={54} />
      </Show>
      <Show on={step === 2}>
        <Label x={318} y={88} size={12} weight={600} color={SC.amber}>?</Label>
        <Label x={318} y={114} size={12} weight={600} color={SC.amber}>?</Label>
      </Show>
      <Show on={step >= 3}>
        <Chip x={298} y={46} w={32} h={16} text="FR" tone="green" size={9.5} />
        <Chip x={298} y={98} w={32} h={16} text="NFR" tone="blue" size={9.5} />
        <Label x={220} y={164} size={10} color={SC.muted}>FR: what it does. NFR: how well, with a number</Label>
      </Show>

      {/* PetPal's SRS */}
      <Show on={step === 4}>
        <rect x="346" y="16" width="84" height="50" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.4" />
        <Label x={388} y={40} size={14} weight={600} color={SC.green} mono>12</Label>
        <Label x={388} y={57} size={9.5} color={SC.green}>functional</Label>
        <rect x="346" y="74" width="84" height="50" rx="8" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.4" />
        <Label x={388} y={98} size={14} weight={600} color={SC.blue} mono>8</Label>
        <Label x={388} y={115} size={9.5} color={SC.blue}>non-functional</Label>
        <Label x={388} y={140} size={9.5} color={SC.muted}>PetPal's SRS</Label>
      </Show>
    </AnimStage>
  );
}

/* ── s2se-u1-l3 · Anil's ticket rail: cohesion and coupling ───────── */
function AnimTicketRail() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "The cashier runs into the kitchen to shout every order at the cook",
    "Sunday: 300 orders. The cashier is stuck on a long bill, so cooking stops",
    "Anil puts up a ticket rail. Orders now travel on paper slips",
    "One job each: high cohesion. Talking only via the rail: loose coupling",
    "PetPal: modules post events on a shared bus and never call each other",
  ];
  const railOn = step === 2 || step === 3;
  return (
    <AnimStage label="Looping animation of a restaurant cashier and cook who stop shouting and use a ticket rail, then the same idea as PetPal's event bus" step={step} total={5} beatText={beats[step]}>
      <motion.g initial={false} animate={{ opacity: step === 4 ? 0 : 1 }} transition={STORY_TRANS}>
        {/* Counter and stove */}
        <rect x="34" y="104" width="24" height="14" rx="2" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
        <rect x="24" y="118" width="84" height="12" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
        <rect x="330" y="118" width="86" height="12" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
        <ellipse cx="398" cy="114" rx="14" ry="4" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
        <Person x={360} y={70} />

        {/* Cashier: runs to the kitchen at step 0 */}
        <motion.g initial={false} animate={{ x: step === 0 ? 200 : 0 }} transition={step === 1 ? { duration: 0.7, ease: STORY_EASE } : STORY_TRANS}>
          <Person x={80} y={70} />
        </motion.g>
        <Show on={step === 0}>
          <line x1="96" y1="128" x2="262" y2="128" stroke={SC.amber} strokeWidth="1.6" strokeDasharray="4 4" />
          <Chip x={232} y={30} w={84} h={22} text="New order" tone="amber" />
        </Show>

        {/* Sunday rush */}
        <Show on={step === 1}>
          <Chip x={12} y={10} w={124} text="Sunday: 300 orders" tone="amber" />
          <rect x="92" y="84" width="16" height="30" rx="2" fill={SC.paper} stroke={SC.muted} strokeWidth="1.2" />
          {[92, 99, 106].map((y) => (
            <line key={y} x1="95" y1={y} x2="105" y2={y} stroke={SC.muted} strokeWidth="1" />
          ))}
          <Chip x={30} y={40} w={96} text="Still billing" />
          <Chip x={302} y={40} w={124} text="Nothing to cook" tone="accent" />
        </Show>

        {/* Ticket rail */}
        <Show on={railOn}>
          <line x1="120" y1="38" x2="320" y2="38" stroke={SC.ink} strokeWidth="2.2" strokeLinecap="round" />
          <motion.g initial={false} animate={{ x: railOn ? 0 : -40 }} transition={railOn ? { duration: 0.8, ease: STORY_EASE } : SNAP}>
            {[160, 210, 260].map((x) => (
              <g key={x}>
                <rect x={x} y="41" width="18" height="24" rx="2" fill={SC.paper} stroke={SC.ink} strokeWidth="1.2" />
                <line x1={x + 4} y1="49" x2={x + 14} y2="49" stroke={SC.muted} strokeWidth="1" />
                <line x1={x + 4} y1="55" x2={x + 14} y2="55" stroke={SC.muted} strokeWidth="1" />
              </g>
            ))}
          </motion.g>
          <line x1="92" y1="86" x2="120" y2="42" stroke={SC.muted} strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="320" y1="42" x2="348" y2="86" stroke={SC.muted} strokeWidth="1.2" strokeDasharray="3 3" />
        </Show>
        <Show on={step === 2}>
          <Label x={220} y={26} size={10.5} weight={600}>Ticket rail</Label>
        </Show>
        <Show on={step === 3}>
          <Chip x={110} y={8} w={220} text="Talking via the rail: loose coupling" tone="blue" />
          <Label x={66} y={150} weight={600} color={SC.green}>Bills only</Label>
          <Label x={373} y={150} weight={600} color={SC.green}>Cooks only</Label>
          <Chip x={130} y={140} w={180} h={20} text="One job each: high cohesion" tone="green" />
        </Show>
      </motion.g>

      {/* PetPal's event bus */}
      <Show on={step === 4}>
        <Chip x={110} y={10} w={220} text="Modules post events on a shared bus" />
        <rect x="16" y="74" width="112" height="26" rx="6" fill={SC.paper} stroke={SC.accent} strokeWidth="1.5" />
        <Label x={72} y={91} mono size={9.5} color={SC.accent} weight={600}>BookingService</Label>
        <line x1="128" y1="87" x2="144" y2="87" stroke={SC.ink} strokeWidth="1.4" />
        <Head x={150} y={87} />
        <rect x="150" y="76" width="136" height="22" rx="6" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.5" />
        <Label x={218} y={91} mono color={SC.blue} weight={600}>DomainEventBus</Label>
        <line x1="286" y1="87" x2="302" y2="55" stroke={SC.ink} strokeWidth="1.3" />
        <line x1="286" y1="87" x2="302" y2="119" stroke={SC.ink} strokeWidth="1.3" />
        <rect x="306" y="40" width="116" height="24" rx="6" fill={SC.paper} stroke={SC.green} strokeWidth="1.4" />
        <Label x={364} y={56} mono size={10} color={SC.green} weight={600}>ReminderJob</Label>
        <rect x="306" y="110" width="116" height="24" rx="6" fill={SC.paper} stroke={SC.green} strokeWidth="1.4" />
        <Label x={364} y={126} mono size={9.5} color={SC.green} weight={600}>DashboardProjection</Label>
        <line x1="412" y1="68" x2="412" y2="106" stroke={SC.accent} strokeWidth="1.3" strokeDasharray="3 3" />
        <Cross x={412} y={87} />
        <Label x={400} y={91} anchor="end" size={9.5} color={SC.accent}>no direct calls</Label>
        <Label x={220} y={164} size={9.5} color={SC.muted}>Each module does one job and only listens for events</Label>
      </Show>
    </AnimStage>
  );
}

/* ── s2se-u2-l1 · Bruno's missed booster: BRD and the Chief Vet ──── */
function Dog({ x, y }) {
  return (
    <g stroke={SC.ink} strokeWidth="1.5" strokeLinecap="round">
      <ellipse cx={x} cy={y} rx="16" ry="8" fill={SC.fill} />
      <circle cx={x + 18} cy={y - 8} r="6.5" fill={SC.fill} />
      <path d={`M${x + 14} ${y - 13} l-2 -7 l6 4`} fill={SC.fill} />
      <line x1={x - 10} y1={y + 6} x2={x - 10} y2={y + 15} />
      <line x1={x + 10} y1={y + 6} x2={x + 10} y2={y + 15} />
      <path d={`M${x - 16} ${y - 2} q-7 -5 -5 -11`} fill="none" />
    </g>
  );
}

const CLINIC_X = [132, 192, 252, 312, 372];
const BAR = { x: 124, y: 160, w: 304, h: 18 };

function AnimBrunoBooster() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "Bruno's vaccine card is lost, and the clinic phone is busy 08:30 to 11:30",
    "Across the 5 clinics, only 46% of pets get boosters on time",
    "The Chief Vet's rule: medical notes stay in the clinic's own software",
    "The BRD's goal: 80% on time, about 850 more visits a year (assumed volumes)",
    "PetPal keeps vaccine dates and an ehrRefId link. Clinical notes: 0",
  ];
  return (
    <AnimStage label="Looping animation of a dog owner who missed a booster, the 46 percent on-time rate, the Chief Vet's rule and PetPal's 80 percent goal" step={step} total={5} beatText={beats[step]}>
      {/* Lakshmi and Bruno */}
      <Person x={30} y={50} />
      <Label x={30} y={112} size={9.5} color={SC.muted}>Lakshmi</Label>
      <Dog x={82} y={110} />
      <Label x={88} y={142} size={9.5} color={SC.muted}>Bruno</Label>

      {/* Step 0: busy phone and lost card */}
      <Show on={step === 0}>
        <rect x="148" y="22" width="36" height="60" rx="6" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
        <rect x="152" y="30" width="28" height="40" rx="2" fill={SC.accentSoft} />
        <Label x={166} y={54} size={9.5} weight={600} color={SC.accent}>Busy</Label>
        <Label x={166} y={98} size={9.5} mono>08:30 to 11:30</Label>
        <rect x="220" y="26" width="76" height="48" rx="5" fill={SC.paper} stroke={SC.muted} strokeWidth="1.3" strokeDasharray="4 3" />
        <Label x={258} y={46} color={SC.muted}>Vaccine</Label>
        <Label x={258} y={60} color={SC.muted}>card</Label>
        <Label x={258} y={92} weight={600} color={SC.accent}>Lost</Label>
        <Chip x={308} y={40} w={120} h={20} text="Rabies booster missed" tone="accent" />
      </Show>

      {/* Step 1: five clinics */}
      <Show on={step === 1}>
        <Label x={276} y={22} size={10.5} weight={600}>5 clinics in Bengaluru</Label>
        {CLINIC_X.map((hx) => (
          <g key={hx}>
            <polygon points={`${hx - 4},50 ${hx + 22},32 ${hx + 48},50`} fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" strokeLinejoin="round" />
            <rect x={hx} y="50" width="44" height="34" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
            <line x1={hx + 22} y1="60" x2={hx + 22} y2="74" stroke={SC.blue} strokeWidth="2.2" />
            <line x1={hx + 15} y1="67" x2={hx + 29} y2="67" stroke={SC.blue} strokeWidth="2.2" />
          </g>
        ))}
        <Label x={276} y={112} color={SC.amber} weight={600}>Only 46% of pets get boosters on time</Label>
      </Show>

      {/* Step 2: the Chief Vet's rule */}
      <Show on={step === 2}>
        <Person x={150} y={36} color={SC.blue} />
        <Label x={150} y={100} size={9.5} weight={600} color={SC.blue}>Chief Vet</Label>
        <rect x="190" y="24" width="238" height="70" rx="8" fill={SC.paper} stroke={SC.accent} strokeWidth="1.5" />
        <Label x={309} y={44} size={10.5} weight={600} color={SC.accent}>Chief Vet's rule</Label>
        <Label x={309} y={64}>Medical notes stay in</Label>
        <Label x={309} y={82}>the clinic's own software</Label>
      </Show>

      {/* Step 3: the BRD goal */}
      <Show on={step === 3}>
        <Label x={276} y={24} size={9.5} color={SC.muted}>Business Requirements Document</Label>
        <Label x={276} y={50} size={12} weight={600} color={SC.green}>Goal: 80% on time</Label>
        <Chip x={206} y={66} w={140} h={22} text="+850 visits a year" tone="green" size={10.5} />
      </Show>

      {/* Step 4: what PetPal keeps vs the clinic EHR */}
      <Show on={step === 4}>
        <rect x="124" y="18" width="140" height="96" rx="8" fill={SC.paper} stroke={SC.green} strokeWidth="1.5" />
        <Label x={194} y={36} weight={600} color={SC.green}>PetPal keeps</Label>
        <Label x={194} y={58}>Pet details</Label>
        <Label x={194} y={78}>Vaccine dates</Label>
        <Label x={194} y={98} mono size={9.5} weight={600} color={SC.green}>ehrRefId link</Label>
        <line x1="266" y1="94" x2="286" y2="94" stroke={SC.green} strokeWidth="1.4" />
        <Head x={292} y={94} color={SC.green} />
        <rect x="292" y="18" width="136" height="96" rx="8" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
        <Label x={360} y={36} weight={600}>Clinic EHR keeps</Label>
        <Label x={360} y={58}>Diagnoses</Label>
        <Label x={360} y={78}>Lab reports</Label>
        <Label x={360} y={98}>Prescriptions</Label>
        <Chip x={170} y={124} w={196} h={20} text="Clinical notes in PetPal: 0" tone="green" />
      </Show>

      {/* On-time booster bar: 46% today, 80% is the goal */}
      <Show on={step >= 1}>
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx="5" fill={SC.paper} stroke={SC.line} strokeWidth="1.2" />
        <rect x={BAR.x} y={BAR.y} width={BAR.w * 0.46} height={BAR.h} rx="5" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.3" />
        <Label x={BAR.x + 8} y={BAR.y + 13} anchor="start" mono weight={600} color={SC.amber}>46% on time</Label>
      </Show>
      <Show on={step >= 3}>
        <rect x={BAR.x + BAR.w * 0.46} y={BAR.y} width={BAR.w * 0.34} height={BAR.h} rx="5" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.3" strokeDasharray="4 3" />
        <Label x={BAR.x + BAR.w * 0.63} y={BAR.y + 13} mono weight={600} color={SC.green}>goal 80%</Label>
      </Show>
    </AnimStage>
  );
}

/* ── s2se-u2-l2 · Neha's kitchen: the two-layer budget ───────────── */
const KIT = { base: 168, k: 120 / 2.8 }; // px per lakh, kitchen chart
const PET = { base: 168, k: 120 / 10.5 }; // px per lakh, PetPal chart
const segY = (c, to) => c.base - to * c.k;
const segH = (c, from, to) => (to - from) * c.k;

function Seg({ c, x, from, to, tone, on }) {
  const [fill, stroke] = TONES[tone];
  return (
    <motion.rect
      x={x}
      y={segY(c, to)}
      width="40"
      height={segH(c, from, to)}
      initial={false}
      animate={{ opacity: on ? 1 : 0 }}
      transition={STORY_TRANS}
      fill={fill}
      stroke={stroke}
      strokeWidth="1.3"
    />
  );
}

function AnimTwoLayerBudget() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "Kitchen budget ₹2 lakh: wages ₹50,000 plus fittings ₹1.2 lakh = ₹1.7 lakh",
    "Balcony garden added. The carpenter says only ₹25,000 more in wages",
    "Pots, plants and waterproofing add ₹60,000. Total ₹2.55 lakh: over budget",
    "PetPal's store on labour alone: ₹4.26 lakh, under the ₹8 lakh cap",
    "With its assumed other costs added, the store version comes to ₹9.75 lakh",
  ];
  const capK = segY(KIT, 2);
  const capP = segY(PET, 8);
  return (
    <AnimStage label="Looping animation of two stacked cost bars: a kitchen that goes over budget once the balcony extras are added, and PetPal's store that only looks cheap on labour" step={step} total={5} beatText={beats[step]}>
      {/* Neha's kitchen */}
      <motion.g initial={false} animate={{ opacity: step >= 3 ? 0.35 : 1 }} transition={STORY_TRANS}>
        <Label x={110} y={20} size={10.5} weight={600}>Neha's kitchen</Label>
        <line x1="50" y1={KIT.base} x2="206" y2={KIT.base} stroke={SC.ink} strokeWidth="1.4" />
        <Seg c={KIT} x={66} from={0} to={0.5} tone="plain" on />
        <Seg c={KIT} x={66} from={0.5} to={1.7} tone="muted" on />
        <Seg c={KIT} x={66} from={1.7} to={1.95} tone="amber" on={step >= 1} />
        <Seg c={KIT} x={66} from={1.95} to={2.55} tone="accent" on={step >= 2} />
        <line x1="62" y1={capK} x2="112" y2={capK} stroke={SC.ink} strokeWidth="1.3" strokeDasharray="4 3" />
        <Label x={60} y={capK - 10} anchor="end" size={9.5} color={SC.muted}>Budget</Label>
        <Label x={60} y={capK + 1} anchor="end" size={9.5} mono>₹2 lakh</Label>
        <Label x={114} y={161} anchor="start" size={9.5}>Wages ₹50,000</Label>
        <Label x={114} y={125} anchor="start" size={9.5}>Fittings ₹1.2 lakh</Label>
        <Show on={step >= 1}>
          <Label x={114} y={93} anchor="start" size={9.5} weight={600} color={SC.amber}>+₹25,000 wages</Label>
        </Show>
        <Show on={step >= 2}>
          <Label x={114} y={73} anchor="start" size={9.5} weight={600} color={SC.accent}>+₹60,000 garden</Label>
          <Chip x={56} y={172} w={100} h={16} text="Over budget" tone="accent" size={9.5} />
        </Show>
        <Show on={step === 0}>
          <Chip x={50} y={28} w={120} h={18} text="Total ₹1.7 lakh" tone="green" />
        </Show>
        <Show on={step >= 2}>
          <Chip x={40} y={28} w={140} h={18} text="Total ₹2.55 lakh: over" tone="accent" />
        </Show>
      </motion.g>

      {/* PetPal with the store */}
      <Show on={step >= 3}>
        <Label x={330} y={20} size={10.5} weight={600}>PetPal + pet-food store</Label>
        <line x1="262" y1={PET.base} x2="424" y2={PET.base} stroke={SC.ink} strokeWidth="1.4" />
        <Seg c={PET} x={280} from={0} to={4.26} tone="plain" on />
        <Seg c={PET} x={280} from={4.26} to={9.75} tone="accent" on={step === 4} />
        <line x1="276" y1={capP} x2="424" y2={capP} stroke={SC.ink} strokeWidth="1.3" strokeDasharray="4 3" />
        <Label x={274} y={capP - 10} anchor="end" size={9.5} color={SC.muted}>Cap</Label>
        <Label x={274} y={capP + 1} anchor="end" size={9.5} mono>₹8 lakh</Label>
        <Label x={328} y={147} anchor="start" size={9.5}>Labour ₹4.26 lakh</Label>
      </Show>
      <Show on={step === 3}>
        <Chip x={262} y={28} w={136} h={18} text="Labour only: looks fine" tone="green" />
      </Show>
      <Show on={step === 4}>
        <Label x={328} y={92} anchor="start" size={9.5} weight={600} color={SC.accent}>+ other costs</Label>
        <Chip x={262} y={28} w={136} h={18} text="Plan total ₹9.75 lakh" tone="accent" />
        <Chip x={270} y={172} w={100} h={16} text="Scope creep" tone="accent" size={9.5} />
      </Show>
    </AnimStage>
  );
}

/* ── s2se-u3-l1 · Arjun's house plans: UML's five views ─────────── */
const SHEETS = [
  { x: 14, title: "Floor plan", kitchenLeft: false },
  { x: 156, title: "Wiring plan", kitchenLeft: true },
  { x: 298, title: "Plumbing plan", kitchenLeft: false },
];
const UML_CARDS = ["Use case", "Class", "Sequence", "Activity", "State"];
const STATES = ["Requested", "Confirmed", "CheckedIn", "Completed", "Cancelled", "NoShow"];

function UmlIcon({ i, cx }) {
  const st = { stroke: SC.ink, strokeWidth: 1.3, fill: "none" };
  if (i === 0)
    return (
      <g {...st}>
        <circle cx={cx - 26} cy={64} r="3" />
        <line x1={cx - 26} y1={67} x2={cx - 26} y2={77} />
        <ellipse cx={cx + 6} cy={72} rx="20" ry="9" fill={SC.fill} />
      </g>
    );
  if (i === 1)
    return (
      <g {...st}>
        <rect x={cx - 18} y={56} width="36" height="30" fill={SC.fill} />
        <line x1={cx - 18} y1={65} x2={cx + 18} y2={65} />
        <line x1={cx - 18} y1={75} x2={cx + 18} y2={75} />
      </g>
    );
  if (i === 2)
    return (
      <g {...st}>
        <line x1={cx - 14} y1={56} x2={cx - 14} y2={88} strokeDasharray="3 2" />
        <line x1={cx + 14} y1={56} x2={cx + 14} y2={88} strokeDasharray="3 2" />
        <line x1={cx - 14} y1={66} x2={cx + 12} y2={66} />
        <line x1={cx + 14} y1={78} x2={cx - 12} y2={78} />
      </g>
    );
  if (i === 3)
    return (
      <g {...st}>
        <circle cx={cx} cy={56} r="3" fill={SC.ink} />
        <line x1={cx} y1={59} x2={cx} y2={64} />
        <polygon points={`${cx},${64} ${cx + 8},${72} ${cx},${80} ${cx - 8},${72}`} fill={SC.fill} />
        <line x1={cx} y1={80} x2={cx} y2={85} />
        <circle cx={cx} cy={88} r="3" />
      </g>
    );
  return (
    <g {...st}>
      <rect x={cx - 26} y={64} width="20" height="14" rx="5" fill={SC.fill} />
      <rect x={cx + 6} y={64} width="20" height="14" rx="5" fill={SC.fill} />
      <line x1={cx - 6} y1={71} x2={cx + 2} y2={71} />
    </g>
  );
}

function AnimHousePlans() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "The architect draws 3 plans of one house: floor, wiring and plumbing",
    "Wiring plan: kitchen on the left. Floor plan: kitchen on the right",
    "The electrician cuts into the wrong wall. The fix costs ₹15,000",
    "UML is a set of standard diagrams for software. PetPal draws 5 of them",
    "All 5 use the same 5 actors and the same 6 appointment states",
  ];
  const plansOn = step <= 2;
  return (
    <AnimStage label="Looping animation of three house plans that disagree about the kitchen, then PetPal's five UML diagrams sharing the same actors and states" step={step} total={5} beatText={beats[step]}>
      <Show on={plansOn}>
        {SHEETS.map((sh, si) => {
          const kx = sh.kitchenLeft ? sh.x + 14 : sh.x + 64;
          const hx = sh.kitchenLeft ? sh.x + 64 : sh.x + 14;
          const hl = step >= 1 && si < 2;
          const tone = hl ? (si === 0 ? SC.green : SC.accent) : SC.ink;
          return (
            <g key={sh.title}>
              <Label x={sh.x + 64} y={22} weight={600}>{sh.title}</Label>
              <rect x={sh.x} y="28" width="128" height="100" rx="6" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
              <rect x={kx} y="46" width="50" height="60" fill={hl ? (si === 0 ? SC.greenSoft : SC.accentSoft) : SC.fill} />
              <rect x={sh.x + 14} y="46" width="100" height="60" fill="none" stroke={SC.ink} strokeWidth="1.5" />
              <line x1={sh.x + 64} y1="46" x2={sh.x + 64} y2="106" stroke={SC.ink} strokeWidth="1.3" />
              <Label x={kx + 25} y={80} size={9.5} weight={600} color={tone}>Kitchen</Label>
              <Label x={hx + 25} y={80} size={9.5} color={SC.muted}>Hall</Label>
              {si === 1 && <line x1={sh.x + 20} y1="116" x2={sh.x + 108} y2="116" stroke={SC.amber} strokeWidth="1.5" strokeDasharray="5 3" />}
              {si === 2 && <line x1={sh.x + 20} y1="116" x2={sh.x + 108} y2="116" stroke={SC.blue} strokeWidth="2.2" />}
            </g>
          );
        })}
      </Show>
      <Show on={step === 1}>
        <Label x={149} y={84} size={12} weight={600} color={SC.accent}>≠</Label>
        <Label x={220} y={148} color={SC.accent} weight={600}>Kitchen: right on one plan, left on another</Label>
      </Show>
      <Show on={step === 2}>
        <path d="M28 66 l5 5 l-5 5 l5 5 l-5 5" fill="none" stroke={SC.accent} strokeWidth="2" strokeLinejoin="round" />
        <Label x={39} y={122} anchor="start" size={9.5} weight={600} color={SC.accent}>wrong wall</Label>
        <Person x={40} y={144} s={0.8} color={SC.amber} />
        <line x1="50" y1="157" x2="72" y2="157" stroke={SC.amber} strokeWidth="2.4" strokeLinecap="round" />
        <Chip x={150} y={150} w={140} h={22} text="Fix costs ₹15,000" tone="accent" size={10.5} />
        <Cross x={304} y={161} />
      </Show>

      {/* PetPal's five UML diagrams */}
      <Show on={!plansOn}>
        <Label x={220} y={18} size={10.5} weight={600}>UML: PetPal's 5 standard diagrams</Label>
        {UML_CARDS.map((name, i) => {
          const x = 12 + i * 84;
          return (
            <g key={name}>
              <rect x={x} y="28" width="76" height="68" rx="7" fill={SC.paper} stroke={step === 4 ? SC.blue : SC.ink} strokeWidth="1.4" />
              <Label x={x + 38} y={44} weight={600}>{name}</Label>
              <UmlIcon i={i} cx={x + 38} />
            </g>
          );
        })}
      </Show>
      <Show on={step === 4}>
        {UML_CARDS.map((name, i) => (
          <line key={name} x1={50 + i * 84} y1="96" x2={50 + i * 84} y2="106" stroke={SC.blue} strokeWidth="1.3" />
        ))}
        <rect x="12" y="106" width="416" height="20" rx="6" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.3" />
        <Label x={220} y={120} weight={600} color={SC.blue}>5 actors: owner, receptionist, vet, partner, 09:00 timer</Label>
        {STATES.map((s, i) => (
          <g key={s}>
            <rect x={12 + i * 70} y="136" width="66" height="20" rx="10" fill={SC.paper} stroke={SC.green} strokeWidth="1.3" />
            <Label x={45 + i * 70} y={150} size={9.5} mono color={SC.green}>{s}</Label>
          </g>
        ))}
        <Label x={220} y={176} size={9.5} color={SC.muted}>6 appointment states, the same in all 5 diagrams</Label>
      </Show>
    </AnimStage>
  );
}

/* ── s2se-u3-l2 · Farah's biryani and raita: critical path & float ── */
const xm = (min) => 80 + min * 3;
const NODES = {
  A: { x: 12, y: 56, t: "A Profile" },
  B: { x: 98, y: 56, t: "B Booking" },
  E: { x: 184, y: 56, t: "E Dashboard" },
  F: { x: 270, y: 56, t: "F Testing" },
  G: { x: 356, y: 56, t: "G Deploy" },
  C: { x: 98, y: 12, t: "C Reminders" },
  D: { x: 184, y: 120, t: "D Payments" },
};
const CRIT = ["A", "B", "E", "F", "G"];

function AnimBiryaniCPM() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "The biryani takes 90 minutes. The raita takes 10 and fits anywhere inside",
    "Raita starts 20 minutes late. Dinner is still ready at minute 90",
    "Biryani starts 20 minutes late. Dinner slips to minute 110",
    "PetPal's critical path, A, B, E, F, G, takes 34 working days",
    "Reminders, task C, has 3 days of float. Launch stays on day 34",
  ];
  const foodOn = step <= 2;
  const biryaniShift = step === 2 ? 60 : 0;
  const raitaShift = step === 1 ? 60 : 0;
  const floatX = xm(10) + 30 + raitaShift;
  return (
    <AnimStage label="Looping animation of biryani and raita on a timeline showing float, then PetPal's critical path network" step={step} total={5} beatText={beats[step]}>
      <Show on={foodOn}>
        <Label x={12} y={78} anchor="start" size={10.5} weight={600}>Biryani</Label>
        <Label x={12} y={92} anchor="start" size={9.5} color={SC.muted}>90 min</Label>
        <Label x={12} y={118} anchor="start" size={10.5} weight={600}>Raita</Label>
        <Label x={12} y={132} anchor="start" size={9.5} color={SC.muted}>10 min</Label>

        <Show on={step === 2}>
          <rect x={xm(0)} y="64" width="60" height="22" rx="4" fill="none" stroke={SC.accent} strokeWidth="1.2" strokeDasharray="3 3" />
          <Label x={xm(10)} y={79} size={9.5} color={SC.accent} weight={600}>20 min late</Label>
        </Show>
        <motion.g initial={false} animate={{ x: biryaniShift }} transition={{ duration: 0.8, ease: STORY_EASE }}>
          <rect x={xm(0)} y="64" width={90 * 3} height="22" rx="5" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.4" />
        </motion.g>

        <motion.rect
          y="104"
          height="22"
          rx="5"
          initial={false}
          animate={{ x: floatX, width: xm(90) - floatX }}
          transition={{ duration: 0.8, ease: STORY_EASE }}
          fill={SC.amberSoft}
          stroke={SC.amber}
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <motion.text
          y="119"
          initial={false}
          animate={{ x: (floatX + xm(90)) / 2 }}
          transition={{ duration: 0.8, ease: STORY_EASE }}
          textAnchor="middle"
          fill={SC.amber}
          fontSize="9.5"
          fontFamily={FONT}
          fontWeight="600"
        >
          spare time
        </motion.text>
        <motion.g initial={false} animate={{ x: raitaShift }} transition={{ duration: 0.8, ease: STORY_EASE }}>
          <rect x={xm(10)} y="104" width="30" height="22" rx="5" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.4" />
        </motion.g>
        <Show on={step === 1}>
          <Chip x={133} y={130} w={104} h={15} text="starts 20 min late" tone="green" size={9.5} />
        </Show>

        {/* Dinner marker */}
        <motion.line
          y1="50"
          y2="146"
          initial={false}
          animate={{ x1: step === 2 ? xm(110) : xm(90), x2: step === 2 ? xm(110) : xm(90) }}
          transition={{ duration: 0.8, ease: STORY_EASE }}
          stroke={step === 2 ? SC.accent : SC.green}
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <Show on={step < 2}>
          <Label x={xm(90)} y={44} weight={600} color={SC.green}>Dinner at 90</Label>
        </Show>
        <Show on={step === 2}>
          <Label x={428} y={44} anchor="end" weight={600} color={SC.accent}>Dinner at 110</Label>
        </Show>

        <line x1={xm(0)} y1="150" x2={xm(110)} y2="150" stroke={SC.ink} strokeWidth="1.3" />
        <Label x={xm(0)} y={164} size={9.5} mono color={SC.muted}>start</Label>
        <Label x={xm(90)} y={164} size={9.5} mono color={SC.muted}>90</Label>
        <Show on={step === 2}>
          <Label x={xm(110)} y={164} size={9.5} mono color={SC.muted}>110</Label>
        </Show>
        <Label x={xm(45)} y={180} size={9.5} color={SC.muted}>minutes</Label>
      </Show>

      {/* PetPal's network */}
      <Show on={!foodOn}>
        {[
          ["M84 68 H92", 98, 68, "r", true],
          ["M170 68 H178", 184, 68, "r", true],
          ["M256 68 H264", 270, 68, "r", true],
          ["M342 68 H350", 356, 68, "r", true],
          ["M48 56 V24 H92", 98, 24, "r", false],
          ["M170 24 H220 V50", 220, 56, "d", false],
          ["M134 80 V132 H178", 184, 132, "r", false],
          ["M256 132 H306 V86", 306, 80, "u", false],
        ].map(([d, hx, hy, dir, crit]) => (
          <g key={d}>
            <path d={d} fill="none" stroke={crit ? SC.accent : SC.muted} strokeWidth={crit ? 2 : 1.3} />
            <Head x={hx} y={hy} dir={dir} color={crit ? SC.accent : SC.muted} />
          </g>
        ))}
        {Object.entries(NODES).map(([k, n]) => {
          const crit = CRIT.includes(k);
          const isC = k === "C" && step === 4;
          const stroke = crit ? SC.accent : isC ? SC.green : SC.ink;
          const fill = crit ? SC.accentSoft : isC ? SC.greenSoft : SC.paper;
          return (
            <g key={k}>
              <rect x={n.x} y={n.y} width="72" height="24" rx="6" fill={fill} stroke={stroke} strokeWidth={crit || isC ? 1.6 : 1.3} />
              <Label x={n.x + 36} y={n.y + 16} weight={600} color={crit ? SC.accent : isC ? SC.green : SC.ink}>{n.t}</Label>
            </g>
          );
        })}
      </Show>
      <Show on={step === 3}>
        <Chip x={110} y={160} w={220} h={20} text="Critical path: 34 working days, no float" tone="accent" />
      </Show>
      <Show on={step === 4}>
        <Chip x={236} y={14} w={144} h={20} text="Task C: 3 days of float" tone="green" />
        <Chip x={130} y={160} w={180} h={20} text="Launch stays on day 34" tone="green" />
      </Show>
    </AnimStage>
  );
}

/* ── s2se-u3-l3 · The cinema ticket app: boundary value analysis ─── */
const AGE_TICKS = [
  { v: "0", x: 70, ok: false },
  { v: "1", x: 120, ok: true },
  { v: "360", x: 330, ok: true },
  { v: "361", x: 380, ok: false },
];

function AnimCinemaBVA() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "A-rated film: viewers must be 18 or older. The app was tested on 25 and 40",
    "Day one: a 17-year-old buys a ticket. The check said age >= 17",
    "BVA tests the edge: 17 must be refused, and 18 allowed",
    "PetPal pet age must be 1 to 360 months. Test 0, 1, 360 and 361",
    "Sample defect log, DEF-01: a blank age read as 0. A test at 0 catches it",
  ];
  const cinemaOn = step <= 2;
  return (
    <AnimStage label="Looping animation of a cinema ticket app that lets a 17-year-old in, fixed by testing at the age edge, then PetPal's pet-age boundary tests" step={step} total={5} beatText={beats[step]}>
      <Show on={cinemaOn}>
        {/* Ticket booth */}
        <Chip x={14} y={14} w={120} h={20} text="A-rated: 18 or older" tone="accent" />
        <rect x="14" y="42" width="120" height="108" rx="6" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
        <rect x="34" y="62" width="80" height="40" rx="4" fill={SC.paper} stroke={SC.ink} strokeWidth="1.2" />
        <Label x={74} y={86} size={10} weight={600}>Tickets</Label>
        <Person x={166} y={90} />
        <Show on={step === 1}>
          <Chip x={142} y={58} w={48} h={18} text="Age 17" tone="accent" size={9.5} />
          <rect x="176" y="100" width="18" height="11" rx="2" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.2" />
        </Show>

        {/* App checks */}
        <Label x={322} y={24} size={10.5} weight={600}>App checks</Label>
        <rect x="214" y="32" width="216" height="94" rx="8" fill={SC.paper} stroke={SC.line} strokeWidth="1.2" />
        {[
          { y: 52, t: "Age 25: ticket sold", good: true, show: true, dim: step === 2 },
          { y: 72, t: "Age 40: ticket sold", good: true, show: true, dim: step === 2 },
          { y: 92, t: step === 2 ? "Age 17: refused" : "Age 17: ticket sold", good: step === 2, show: step >= 1, dim: false },
          { y: 112, t: "Age 18: ticket sold", good: true, show: step === 2, dim: false },
        ].map((r) => (
          <Show key={r.y} on={r.show}>
            <Label x={224} y={r.y} anchor="start" color={r.dim ? SC.muted : r.good ? SC.ink : SC.accent} weight={r.good ? 400 : 600}>{r.t}</Label>
            {r.good ? <Tick x={414} y={r.y - 4} color={r.dim ? SC.muted : SC.green} /> : <Cross x={414} y={r.y - 4} />}
          </Show>
        ))}
        <Show on={step === 1}>
          <Chip x={240} y={134} w={164} h={22} text="if (age >= 17)  bug" tone="accent" mono size={10} />
        </Show>
        <Show on={step === 2}>
          <Chip x={240} y={134} w={164} h={22} text="if (age >= 18)  fixed" tone="green" mono size={10} />
          <Label x={322} y={176} size={9.5} color={SC.muted}>BVA: test right at the edge</Label>
        </Show>
      </Show>

      {/* PetPal's pet-age boundaries */}
      <Show on={!cinemaOn}>
        <Label x={220} y={26} weight={600}>PetPal: pet age is valid from 1 to 360 months</Label>
        <line x1="40" y1="100" x2="210" y2="100" stroke={SC.ink} strokeWidth="1.4" />
        <path d="M210 100 l5 -6 l5 12 l5 -12 l5 6" fill="none" stroke={SC.ink} strokeWidth="1.4" strokeLinejoin="round" />
        <line x1="230" y1="100" x2="404" y2="100" stroke={SC.ink} strokeWidth="1.4" />
        <rect x="120" y="94" width="210" height="12" rx="3" fill={SC.greenSoft} />
        <Label x={225} y={86} size={9.5} weight={600} color={SC.green}>valid range</Label>
        {AGE_TICKS.map((t) => {
          const bug = step === 4 && t.v === "0";
          const c = bug ? SC.accent : t.ok ? SC.green : SC.accent;
          return (
            <g key={t.v}>
              <circle cx={t.x} cy="100" r="7" fill={bug ? SC.accentSoft : SC.paper} stroke={c} strokeWidth="1.8" />
              <Label x={t.x} y={126} mono weight={600} color={c}>{t.v}</Label>
              <Label x={t.x} y={142} size={9.5} color={SC.muted}>{t.ok ? "accept" : "reject"}</Label>
            </g>
          );
        })}
      </Show>
      <Show on={step === 4}>
        <line x1="70" y1="64" x2="70" y2="92" stroke={SC.accent} strokeWidth="1.3" />
        <Chip x={12} y={46} w={136} h={18} text="Age 0 accepted: DEF-01" tone="accent" size={9.5} />
        <Chip x={130} y={160} w={180} h={20} text="A test at 0 catches it" tone="green" />
      </Show>
    </AnimStage>
  );
}

/* ── s2se-u4-l1 · Mr. Desai and the monsoon: RMMM ────────────────── */
const RMMM_CARDS = [
  { t: "Mitigation", s: "Clean drains first" },
  { t: "Monitoring", s: "Check water hourly" },
  { t: "Management", s: "Cars out, call pump" },
];
const CELL = 24;
const GX = 52;
const GY = 30;
const cellC = (p, i) => ({ x: GX + (i - 1) * CELL + CELL / 2, y: GY + (5 - p) * CELL + CELL / 2 });
const RISKS = [
  { id: "R-01", p: 4, i: 5, score: 20, t: "Scope creep: 4 × 5 = 20", c: SC.accent },
  { id: "R-02", p: 3, i: 5, score: 15, t: "Clinical-notes leak: 15", c: SC.accent },
  { id: "R-03", p: 3, i: 4, score: 12, t: "Reminder failure: 12", c: SC.amber },
];

function AnimMonsoonRMMM() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "Before the monsoon, Mr. Desai gets the drains cleaned. That's mitigation",
    "During heavy rain, he checks the basement water every hour: monitoring",
    "Water crosses 1 foot: move the 40 cars out, call the pump truck. Management",
    "PetPal scores each risk as probability × impact",
    "Scope creep 4 × 5 = 20, then clinical-notes leak 15, reminder failure 12",
  ];
  const houseOn = step <= 2;
  const water = [0, 8, 24][Math.min(step, 2)];
  return (
    <AnimStage label="Looping animation of a housing society secretary who cleans drains, watches the basement and follows a flood plan, then PetPal's risk grid" step={step} total={5} beatText={beats[step]}>
      <Show on={houseOn}>
        {/* Mr. Desai with a clipboard */}
        <Person x={50} y={52} />
        <rect x="60" y="62" width="12" height="16" rx="2" fill={SC.paper} stroke={SC.ink} strokeWidth="1.2" />
        <Label x={50} y={116} size={9.5} color={SC.muted}>Mr. Desai</Label>
        <Show on={step === 1}>
          <circle cx="92" cy="34" r="10" fill={SC.paper} stroke={SC.blue} strokeWidth="1.4" />
          <line x1="92" y1="34" x2="92" y2="27" stroke={SC.blue} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="92" y1="34" x2="97" y2="36" stroke={SC.blue} strokeWidth="1.4" strokeLinecap="round" />
          <Label x={92} y={58} size={9.5} weight={600} color={SC.blue}>every hour</Label>
        </Show>

        {/* Building and basement */}
        <rect x="150" y="30" width="120" height="104" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
        {[46, 76, 106].map((y) =>
          [166, 202, 238].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="18" height="14" fill={SC.fill} stroke={SC.line} strokeWidth="1" />)
        )}
        <line x1="110" y1="134" x2="310" y2="134" stroke={SC.ink} strokeWidth="1.6" />
        <rect x="150" y="134" width="120" height="40" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
        <motion.rect
          x="151"
          width="118"
          initial={false}
          animate={{ y: 173 - water, height: water }}
          transition={{ duration: 0.8, ease: STORY_EASE }}
          fill={SC.blueSoft}
        />
        <motion.g initial={false} animate={{ opacity: step === 2 ? 0 : 1 }} transition={step === 2 ? { duration: 0.9, ease: STORY_EASE } : SNAP}>
          {[160, 186, 212, 238].map((x) => (
            <g key={x}>
              <rect x={x} y="158" width="20" height="9" rx="3" fill={SC.paper} stroke={SC.ink} strokeWidth="1.1" />
              <circle cx={x + 5} cy="168" r="2" fill={SC.ink} />
              <circle cx={x + 15} cy="168" r="2" fill={SC.ink} />
            </g>
          ))}
        </motion.g>
        <Show on={step < 2}>
          <Label x={210} y={148} size={9.5} mono color={SC.muted}>40 cars</Label>
        </Show>
        <Show on={step === 2}>
          <Label x={210} y={166} size={9.5} weight={600} color={SC.amber}>40 cars moved out</Label>
        </Show>
        <Show on={step === 2}>
          <line x1="150" y1="150" x2="270" y2="150" stroke={SC.amber} strokeWidth="1.4" strokeDasharray="4 3" />
          <Label x={276} y={153} anchor="start" size={9.5} weight={600} color={SC.amber}>1 foot</Label>
          <rect x="18" y="152" width="44" height="18" rx="3" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.2" />
          <rect x="62" y="158" width="16" height="12" rx="2" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.2" />
          <circle cx="30" cy="172" r="3" fill={SC.ink} />
          <circle cx="68" cy="172" r="3" fill={SC.ink} />
          <Label x={48} y={144} size={9.5} weight={600} color={SC.blue}>Pump truck</Label>
        </Show>

        {/* Drain */}
        <line x1="270" y1="44" x2="290" y2="44" stroke={SC.ink} strokeWidth="1.4" />
        <line x1="290" y1="44" x2="290" y2="128" stroke={step === 0 ? SC.green : SC.ink} strokeWidth="2.4" />
        <rect x="282" y="128" width="18" height="6" fill={step === 0 ? SC.greenSoft : SC.fill} stroke={step === 0 ? SC.green : SC.ink} strokeWidth="1.2" />
        <Show on={step === 0}>
          <Tick x={302} y={110} />
        </Show>
        <Show on={step >= 1}>
          {[120, 160, 200, 240, 280].map((x) => (
            <line key={x} x1={x} y1="10" x2={x - 6} y2="22" stroke={SC.blue} strokeWidth="1.3" strokeLinecap="round" />
          ))}
        </Show>

        {/* Before, during, if it happens */}
        {RMMM_CARDS.map((c, i) => {
          const on = step === i;
          return (
            <g key={c.t}>
              <rect x="318" y={20 + i * 52} width="112" height="42" rx="7" fill={on ? SC.accentSoft : SC.paper} stroke={on ? SC.accent : SC.line} strokeWidth={on ? 1.6 : 1.2} />
              <Label x={374} y={37 + i * 52} size={10.5} weight={600} color={on ? SC.accent : SC.muted}>{c.t}</Label>
              <Label x={374} y={53 + i * 52} size={9.5} color={on ? SC.ink : SC.muted}>{c.s}</Label>
            </g>
          );
        })}
      </Show>

      {/* PetPal's risk grid */}
      <Show on={!houseOn}>
        {[5, 4, 3, 2, 1].map((p) =>
          [1, 2, 3, 4, 5].map((i) => {
            const sc = p * i;
            const fill = sc >= 15 ? SC.accentSoft : sc >= 10 ? SC.amberSoft : SC.fill;
            return <rect key={`${p}-${i}`} x={GX + (i - 1) * CELL} y={GY + (5 - p) * CELL} width={CELL} height={CELL} fill={fill} stroke={SC.line} strokeWidth="1" />;
          })
        )}
        <Label x={GX + CELL * 2.5} y={GY + CELL * 5 + 15} size={9.5} color={SC.muted}>Impact, low to high</Label>
        <text x={GX - 10} y={GY + CELL * 2.5} transform={`rotate(-90 ${GX - 10} ${GY + CELL * 2.5})`} textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>
          Probability
        </text>
        <Chip x={196} y={20} w={232} h={22} text="Exposure = probability × impact" tone="blue" size={10.5} />
      </Show>
      <Show on={step === 4}>
        {RISKS.map((r, k) => {
          const c = cellC(r.p, r.i);
          return (
            <g key={r.id}>
              <circle cx={c.x} cy={c.y} r="9" fill={r.c} />
              <Label x={c.x} y={c.y + 3.5} size={9.5} mono weight={600} color={SC.paper}>{r.score}</Label>
              <Label x={204} y={72 + k * 26} anchor="start" weight={600} color={r.c}>{r.t}</Label>
            </g>
          );
        })}
      </Show>
    </AnimStage>
  );
}

export const S2SEPM_STORY_SCENES = {
  "s2se-u1-l1": AnimCatererSDLC,
  "s2se-u1-l2": AnimTailorOrder,
  "s2se-u1-l3": AnimTicketRail,
  "s2se-u2-l1": AnimBrunoBooster,
  "s2se-u2-l2": AnimTwoLayerBudget,
  "s2se-u3-l1": AnimHousePlans,
  "s2se-u3-l2": AnimBiryaniCPM,
  "s2se-u3-l3": AnimCinemaBVA,
  "s2se-u4-l1": AnimMonsoonRMMM,
};

export function S2SepmStoryScene({ sceneKey }) {
  const Scene = S2SEPM_STORY_SCENES[sceneKey] || AnimCatererSDLC;
  return <Scene />;
}

export default S2SepmStoryScene;
