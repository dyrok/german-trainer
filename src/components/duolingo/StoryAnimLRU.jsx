import React, { useEffect, useRef } from "react";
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
   10 LOOPING LRU CACHE STORY ANIMATIONS (every beat = the lesson text)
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

/* ── lru-u1-l1 · The desk and the faraway library ─────────────────── */
const DESK_BOOKS = [4, 1, 3, 7, 2, 8, 5, 6]; // a messy desk; Book 6 sits at the far end
const deskX = (i) => 50 + i * 27;

function AnimDeskLibrary() {
  const step = useStoryPhase(4, 1500, 3);
  const beats = [
    "1. Ask for Book 3 → it's already on the desk: HIT (1 second)",
    "2. Ask for Book 9 → not on the desk: MISS, walk to the library (50 seconds)",
    "3. Desk is full (8/8) → one book goes back: EVICTION",
    "4. Book 9 lands on the desk · cost so far 1 + 50 = 51",
  ];
  const costText = ["Cost: 1", "Cost: 1 + 50", "Cost: 1 + 50", "Cost: 1 + 50 = 51"];
  const walker = [
    { x: 0, opacity: 0 },
    { x: 62, opacity: 1 },
    { x: 30, opacity: 1 },
    { x: 0, opacity: 0 },
  ][step];
  return (
    <AnimStage label="Looping animation of a student finding a book on the desk, walking to the library for a missing one, and sending a book back when the desk is full" step={step} total={4} beatText={beats[step]}>
      {/* Student + request bubble */}
      <motion.g animate={{ opacity: step <= 1 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x="8" y="22" width="74" height="22" rx="8" fill={SC.paper} stroke={step === 1 ? SC.amber : SC.green} strokeWidth="1.5" />
        <text x="45" y="37" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">
          {step === 1 ? "Book 9?" : "Book 3?"}
        </text>
      </motion.g>
      <g stroke={SC.ink} strokeWidth="1.6" strokeLinecap="round" fill="none">
        <circle cx="24" cy="62" r="8" fill={SC.paper} />
        <line x1="24" y1="70" x2="24" y2="96" />
        <line x1="14" y1="80" x2="34" y2="80" />
        <line x1="24" y1="96" x2="16" y2="112" />
        <line x1="24" y1="96" x2="32" y2="112" />
      </g>

      {/* Desk counter */}
      <text x="158" y="30" textAnchor="middle" fill={step === 2 ? SC.accent : SC.muted} fontSize="10" fontFamily={MONO} fontWeight={step === 2 ? "600" : "400"}>
        {step === 2 ? "Desk full: 8/8" : "Desk: 8 slots"}
      </text>

      {/* HIT chip over Book 3 */}
      <motion.g animate={{ opacity: step === 0 ? 1 : 0, y: step === 0 ? 0 : 4 }} transition={STORY_TRANS}>
        <rect x="91" y="48" width="48" height="17" rx="5" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.2" />
        <text x="115" y="60" textAnchor="middle" fill={SC.green} fontSize="9.5" fontFamily={MONO} fontWeight="600">HIT 1s</text>
      </motion.g>

      {/* Books */}
      {DESK_BOOKS.map((b, i) => {
        const isHit = b === 3 && step === 0;
        if (b === 6) {
          const gone = step >= 2;
          return (
            <motion.g
              key={b}
              initial={false}
              animate={{ x: gone ? 96 : 0, y: gone ? -34 : 0, opacity: step === 2 ? 0.25 : step === 3 ? 0 : 1 }}
              transition={step === 0 ? SNAP : { duration: 0.8, ease: STORY_EASE }}
            >
              <rect x={deskX(i)} y="72" width="22" height="38" rx="3" fill={SC.fill} stroke={step === 2 ? SC.accent : SC.ink} strokeWidth={step === 2 ? 1.8 : 1.3} />
              <text x={deskX(i) + 11} y="95" textAnchor="middle" fill={step === 2 ? SC.accent : SC.ink} fontSize="10" fontFamily={MONO} fontWeight="600">6</text>
            </motion.g>
          );
        }
        return (
          <g key={b}>
            <rect x={deskX(i)} y="72" width="22" height="38" rx="3" fill={isHit ? SC.greenSoft : SC.fill} stroke={isHit ? SC.green : SC.ink} strokeWidth={isHit ? 2 : 1.3} />
            <text x={deskX(i) + 11} y="95" textAnchor="middle" fill={isHit ? SC.green : SC.ink} fontSize="10" fontFamily={MONO} fontWeight="600">{b}</text>
          </g>
        );
      })}
      {/* Book 9 lands in the freed slot */}
      <motion.g
        initial={false}
        animate={{ y: step === 3 ? 0 : -30, opacity: step === 3 ? 1 : 0 }}
        transition={step === 3 ? STORY_TRANS : SNAP}
      >
        <rect x={deskX(7)} y="72" width="22" height="38" rx="3" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.8" />
        <text x={deskX(7) + 11} y="95" textAnchor="middle" fill={SC.accent} fontSize="10" fontFamily={MONO} fontWeight="600">9</text>
      </motion.g>

      {/* Desk */}
      <rect x="40" y="110" width="236" height="10" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.5" />
      <line x1="50" y1="120" x2="50" y2="160" stroke={SC.ink} strokeWidth="1.5" />
      <line x1="266" y1="120" x2="266" y2="160" stroke={SC.ink} strokeWidth="1.5" />

      {/* Path to the library + walker */}
      <line x1="282" y1="150" x2="350" y2="150" stroke={step === 1 ? SC.amber : SC.line} strokeWidth="2" strokeDasharray="4 4" />
      <motion.g animate={{ opacity: step === 1 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x="282" y="100" width="64" height="17" rx="5" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.2" />
        <text x="314" y="112" textAnchor="middle" fill={SC.amber} fontSize="9.5" fontFamily={MONO} fontWeight="600">MISS 50s</text>
      </motion.g>
      <motion.g initial={false} animate={walker} transition={step === 1 ? { duration: 1.1, ease: STORY_EASE } : STORY_TRANS}>
        <circle cx="286" cy="128" r="5" fill={SC.paper} stroke={SC.amber} strokeWidth="1.6" />
        <line x1="286" y1="133" x2="286" y2="146" stroke={SC.amber} strokeWidth="1.6" strokeLinecap="round" />
      </motion.g>

      {/* Library */}
      <polygon points="342,66 386,42 430,66" fill={SC.fill} stroke={SC.ink} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="348" y="66" width="76" height="72" fill={SC.paper} stroke={SC.ink} strokeWidth="1.5" />
      {[360, 371, 401, 412].map((x) => (
        <line key={x} x1={x} y1="74" x2={x} y2="132" stroke={SC.line} strokeWidth="2" />
      ))}
      <rect x="380" y="108" width="12" height="30" rx="2" fill={step === 1 ? SC.amberSoft : SC.fill} stroke={SC.ink} strokeWidth="1.2" />
      <text x="386" y="156" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Library</text>

      {/* Running cost */}
      <rect x="93" y="168" width="130" height="20" rx="6" fill={step === 3 ? SC.accentSoft : SC.paper} stroke={step === 3 ? SC.accent : SC.line} strokeWidth="1.3" />
      <text x="158" y="182" textAnchor="middle" fill={step === 3 ? SC.accent : SC.ink} fontSize="10" fontFamily={MONO} fontWeight="600">{costText[step]}</text>
    </AnimStage>
  );
}

/* ── lru-u1-l2 · Three roommates, one tiny fridge ─────────────────── */
const FRIDGE_LABELS = { A: "Pizza (A)", B: "Biryani (B)", C: "Cake (C)" };
const LRU_FRIDGE = [{ B: 0, A: 1 }, { A: 0, B: 1 }, { C: 0, A: 1 }, { C: 0, A: 1 }];
const FIFO_FRIDGE = [{ A: 0, B: 1 }, { A: 0, B: 1 }, { A: 0, B: 1 }, { B: 0, C: 1 }];
const fridgeSlotY = (s) => 50 + s * 44;

function FridgeItem({ x0, label, curSlot, prevSlot, glow }) {
  let animate;
  let transition = STORY_TRANS;
  if (curSlot != null && prevSlot != null) {
    animate = { x: 0, y: fridgeSlotY(curSlot), opacity: 1 };
  } else if (curSlot != null) {
    animate = { x: 0, y: [fridgeSlotY(curSlot) - 24, fridgeSlotY(curSlot)], opacity: [0, 1] };
  } else if (prevSlot != null) {
    animate = { x: -34, y: fridgeSlotY(prevSlot), opacity: 0 };
  } else {
    animate = { x: 0, y: 30, opacity: 0 };
    transition = SNAP;
  }
  return (
    <motion.g initial={false} animate={animate} transition={transition}>
      <rect x={x0 + 12} y="0" width="106" height="30" rx="7" fill={glow ? SC.greenSoft : SC.paper} stroke={glow ? SC.green : SC.ink} strokeWidth={glow ? 2 : 1.3} />
      <text x={x0 + 65} y="19.5" textAnchor="middle" fill={glow ? SC.green : SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">{label}</text>
    </motion.g>
  );
}

function Fridge({ x0, title, caption, states, step, status, statusTone }) {
  const prevStepRef = useRef(step);
  const prevStep = prevStepRef.current;
  useEffect(() => {
    prevStepRef.current = step;
  }, [step]);
  const cur = states[step];
  const prev = states[prevStep] || cur;
  return (
    <g>
      <text x={x0 + 65} y="24" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">{title}</text>
      <rect x={x0} y="34" width="130" height="112" rx="12" fill={SC.fill} stroke={SC.ink} strokeWidth="1.6" />
      <line x1={x0 + 122} y1="52" x2={x0 + 122} y2="76" stroke={SC.ink} strokeWidth="2" strokeLinecap="round" />
      <line x1={x0 + 8} y1="87" x2={x0 + 116} y2="87" stroke={SC.line} strokeWidth="1.2" />
      {["A", "B", "C"].map((k) => (
        <FridgeItem key={k} x0={x0} label={FRIDGE_LABELS[k]} curSlot={cur[k]} prevSlot={prev[k]} glow={k === "A" && step === 1} />
      ))}
      <text x={x0 + 65} y="139" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>{caption}</text>
      <text x={x0 + 65} y="166" textAnchor="middle" fill={statusTone} fontSize="9.5" fontFamily={MONO} fontWeight="600">{status}</text>
    </g>
  );
}

function AnimFridgeRoommates() {
  const step = useStoryPhase(4, 1600, 3);
  const beats = [
    "1. Pizza (A), then Biryani (B) go in · fridge full (2/2)",
    "2. Someone eats Pizza again → A is now the most recently used",
    "3. Cake (C) arrives · LRU throws out Biryani (untouched longest)",
    "4. FIFO throws out Pizza (arrived first) · No Cache walks to the shop every time",
  ];
  const lruStatus = ["full 2/2", "Pizza used → top", "Biryani out", "Biryani out"][step];
  const fifoStatus = ["full 2/2", "Pizza used (no move)", "Cake waiting…", "Pizza out"][step];
  const lruTone = step >= 2 ? SC.accent : step === 1 ? SC.green : SC.muted;
  const fifoTone = step === 3 ? SC.accent : step === 1 ? SC.green : SC.muted;
  return (
    <AnimStage label="Looping animation of an LRU fridge and a FIFO fridge throwing out different food, while the No Cache roommate walks to the shop" step={step} total={4} beatText={beats[step]}>
      <Fridge x0={20} title="LRU roommate" caption="top = most recent" states={LRU_FRIDGE} step={step} status={lruStatus} statusTone={lruTone} />
      <Fridge x0={170} title="FIFO roommate" caption="top = came in first" states={FIFO_FRIDGE} step={step} status={fifoStatus} statusTone={fifoTone} />

      {/* No Cache roommate + shop */}
      <text x="372" y="24" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">No Cache roommate</text>
      <text x="372" y="40" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>no fridge at all</text>
      <polygon points="382,70 430,70 426,80 386,80" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.3" />
      <rect x="386" y="80" width="40" height="50" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <rect x="400" y="104" width="12" height="26" fill={SC.fill} stroke={SC.ink} strokeWidth="1.1" />
      <text x="406" y="146" textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">Shop</text>
      <motion.g
        initial={false}
        animate={{ x: step === 3 ? [0, 44, 44, 0] : 0 }}
        transition={step === 3 ? { duration: 1.5, times: [0, 0.4, 0.6, 1], ease: STORY_EASE } : STORY_TRANS}
      >
        <g stroke={step === 3 ? SC.amber : SC.ink} strokeWidth="1.6" strokeLinecap="round" fill="none">
          <circle cx="334" cy="92" r="8" fill={SC.paper} />
          <line x1="334" y1="100" x2="334" y2="122" />
          <line x1="325" y1="108" x2="343" y2="108" />
          <line x1="334" y1="122" x2="327" y2="136" />
          <line x1="334" y1="122" x2="341" y2="136" />
        </g>
      </motion.g>
      <text x="372" y="166" textAnchor="middle" fill={step === 3 ? SC.amber : SC.muted} fontSize="9.5" fontFamily={MONO} fontWeight="600">
        {step === 3 ? "MISS every time" : "always a shop trip"}
      </text>
    </AnimStage>
  );
}

/* ── lru-u2-l1 · The bouncer's clipboard and the conga line ───────── */
const CONGA_X = [168, 232, 296, 360, 418];

function DoubleLink({ x1, x2, y, color, width = 1.4 }) {
  return (
    <g stroke={color} strokeWidth={width} fill={color}>
      <line x1={x1} y1={y - 3.5} x2={x2 - 4} y2={y - 3.5} />
      <polygon points={`${x2},${y - 3.5} ${x2 - 5},${y - 6.5} ${x2 - 5},${y - 0.5}`} stroke="none" />
      <line x1={x1 + 4} y1={y + 3.5} x2={x2} y2={y + 3.5} />
      <polygon points={`${x1},${y + 3.5} ${x1 + 5},${y + 0.5} ${x1 + 5},${y + 6.5}`} stroke="none" />
    </g>
  );
}

function AnimCongaClipboard() {
  const step = useStoryPhase(4, 1600, 3);
  const beats = [
    "1. Clipboard (unordered_map): key 3 points straight at its spot in line",
    "2. Conga line (doubly linked list): most recent at the front, oldest at the back",
    "3. Two mannequins at the ends = dummy head & tail · nobody has an empty hand",
    "4. Use key 3 → it steps out, its neighbours join hands, it moves to the front",
  ];
  const moved = step === 3;
  const pointerOn = step === 0 || step === 3;
  const linkColor = (i) => {
    if (step === 2 && (i === 0 || i === 3)) return SC.accent;
    if (moved && i === 0) return SC.accent;
    if (moved && i === 2) return SC.green;
    return SC.line;
  };
  const person3 = moved
    ? { x: [CONGA_X[2], CONGA_X[2], CONGA_X[1], CONGA_X[1]], y: [0, -34, -34, 0] }
    : { x: CONGA_X[2], y: 0 };
  const person5 = moved ? { x: [CONGA_X[1], CONGA_X[1], CONGA_X[2]] } : { x: CONGA_X[1] };
  return (
    <AnimStage label="Looping animation of a clipboard pointing at a person in a conga line, with dummy mannequins at both ends, and person 3 moving to the front when used" step={step} total={4} beatText={beats[step]}>
      {/* Clipboard */}
      <rect x="14" y="30" width="108" height="140" rx="10" fill={SC.paper} stroke={step === 0 ? SC.accent : SC.ink} strokeWidth="1.6" />
      <rect x="48" y="24" width="40" height="12" rx="4" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
      <text x="68" y="58" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Clipboard</text>
      <rect x="24" y="98" width="88" height="22" rx="6" fill={pointerOn ? SC.accentSoft : "transparent"} />
      {[
        { k: "1", y: 88 },
        { k: "3", y: 113 },
        { k: "5", y: 138 },
      ].map((r) => (
        <text key={r.k} x="36" y={r.y} fill={r.k === "3" && pointerOn ? SC.accent : SC.ink} fontSize="11" fontFamily={MONO} fontWeight="600">
          {r.k} → spot
        </text>
      ))}
      <text x="68" y="162" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={MONO}>key → where</text>

      {/* Pointer from clipboard row "3" to person 3 */}
      <motion.path
        d="M 112 109 Q 208 26 290 82"
        initial={false}
        animate={{
          d: moved ? "M 112 109 Q 176 30 226 82" : "M 112 109 Q 208 26 290 82",
          opacity: pointerOn ? 1 : 0.18,
        }}
        transition={moved ? { duration: 1.2, ease: STORY_EASE } : STORY_TRANS}
        fill="none"
        stroke={SC.accent}
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />

      {/* Conga line */}
      <text x="296" y="38" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Conga line</text>
      <rect x="402" y="46" width="32" height="14" rx="3" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1" />
      <text x="418" y="56.5" textAnchor="middle" fill={SC.green} fontSize="9" fontFamily={MONO} fontWeight="600">EXIT</text>
      {[0, 1, 2, 3].map((i) => (
        <DoubleLink key={i} x1={CONGA_X[i] + 16} x2={CONGA_X[i + 1] - 16} y={100} color={linkColor(i)} width={linkColor(i) === SC.line ? 1.4 : 2} />
      ))}
      {/* Dummy mannequins */}
      {[0, 4].map((slot) => (
        <g key={slot}>
          <circle cx={CONGA_X[slot]} cy="100" r="16" fill={SC.fill} stroke={step === 2 ? SC.accent : SC.muted} strokeWidth={step === 2 ? 2 : 1.4} strokeDasharray="3 3" />
          <text x={CONGA_X[slot]} y="128" textAnchor="middle" fill={step === 2 ? SC.accent : SC.muted} fontSize="9" fontFamily={MONO} fontWeight="600">
            {slot === 0 ? "head" : "tail"}
          </text>
          <motion.text
            x={CONGA_X[slot]}
            y="76"
            textAnchor="middle"
            fill={SC.accent}
            fontSize="9"
            fontFamily={MONO}
            animate={{ opacity: step === 2 ? 1 : 0 }}
            transition={STORY_TRANS}
          >
            dummy
          </motion.text>
        </g>
      ))}
      {/* People */}
      <motion.g initial={false} animate={person5} transition={moved ? { duration: 1.2, times: [0, 0.6, 1], ease: STORY_EASE } : SNAP}>
        <circle cx="0" cy="100" r="16" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
        <text x="0" y="104.5" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="600">5</text>
      </motion.g>
      <g>
        <circle cx={CONGA_X[3]} cy="100" r="16" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
        <text x={CONGA_X[3]} y="104.5" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="600">1</text>
      </g>
      <motion.g initial={false} animate={person3} transition={moved ? { duration: 1.2, times: [0, 0.3, 0.7, 1], ease: STORY_EASE } : SNAP}>
        <circle cx="0" cy="100" r="16" fill={pointerOn ? SC.accentSoft : SC.paper} stroke={pointerOn ? SC.accent : SC.ink} strokeWidth="1.8" />
        <text x="0" y="104.5" textAnchor="middle" fill={pointerOn ? SC.accent : SC.ink} fontSize="12" fontFamily={MONO} fontWeight="600">3</text>
      </motion.g>

      {/* Front / back labels */}
      <text x={CONGA_X[1]} y="152" textAnchor="middle" fill={step === 1 ? SC.green : SC.muted} fontSize="9.5" fontFamily={FONT} fontWeight={step === 1 ? "600" : "400"}>
        front · most recent
      </text>
      <text x={CONGA_X[3]} y="152" textAnchor="middle" fill={step === 1 ? SC.amber : SC.muted} fontSize="9.5" fontFamily={FONT} fontWeight={step === 1 ? "600" : "400"}>
        back · oldest
      </text>
      <motion.text
        x="296"
        y="172"
        textAnchor="middle"
        fill={SC.green}
        fontSize="9.5"
        fontFamily={MONO}
        fontWeight="600"
        animate={{ opacity: moved ? 1 : 0 }}
        transition={STORY_TRANS}
      >
        5 and 1 join hands · 3 now at the front
      </motion.text>
    </AnimStage>
  );
}

/* ── lru-u2-l2 · The 2-seat sofa (matches ./cache_eval --trace) ───── */
const SOFA = [[1], [2, 1], [1, 2], [3, 1], [3, 1], [4, 3], [4, 3], [3, 4], [4, 3]];
const SOFA_VALS = { 1: 10, 2: 20, 3: 30, 4: 40 };
const SOFA_OPS = [
  { op: "PUT(1,10)", res: "SET (1/2)", tone: "set" },
  { op: "PUT(2,20)", res: "SET (2/2)", tone: "set" },
  { op: "GET(1)", res: "HIT (val=10)", tone: "hit", who: 1 },
  { op: "PUT(3,30)", res: "EVICT 2", tone: "evict", who: 2 },
  { op: "GET(2)", res: "MISS", tone: "miss", who: 2 },
  { op: "PUT(4,40)", res: "EVICT 1", tone: "evict", who: 1 },
  { op: "GET(1)", res: "MISS", tone: "miss", who: 1 },
  { op: "GET(3)", res: "HIT (val=30)", tone: "hit", who: 3 },
  { op: "GET(4)", res: "HIT (val=40)", tone: "hit", who: 4 },
];
const SEAT_X = [173, 267];
const SOFA_LEFT_PARK = 52;
const SOFA_RIGHT_PARK = 392;
const TONE = {
  set: { stroke: SC.blue, fill: SC.blueSoft },
  hit: { stroke: SC.green, fill: SC.greenSoft },
  evict: { stroke: SC.accent, fill: SC.accentSoft },
  miss: { stroke: SC.amber, fill: SC.amberSoft },
};

function AnimSofaTrace() {
  const step = useStoryPhase(9, 1500, 8);
  const beats = [
    "1. PUT(1,10) → SET (1/2) · sofa: 1",
    "2. PUT(2,20) → SET (2/2) · sofa: 2, 1",
    "3. GET(1) → HIT (val=10) · 1 slides to MRU: 1, 2",
    "4. PUT(3,30) → EVICT 2 · sofa: 3, 1",
    "5. GET(2) → MISS · 2 isn't here · sofa: 3, 1",
    "6. PUT(4,40) → EVICT 1 · sofa: 4, 3",
    "7. GET(1) → MISS · sofa: 4, 3",
    "8. GET(3) → HIT (val=30) · sofa: 3, 4",
    "9. GET(4) → HIT (val=40) · final sofa: 4, 3",
  ];
  const prevStepRef = useRef(step);
  const prevStep = prevStepRef.current;
  useEffect(() => {
    prevStepRef.current = step;
  }, [step]);
  const op = SOFA_OPS[step];
  const tone = TONE[op.tone];
  const cur = SOFA[step];
  const prev = SOFA[prevStep] || cur;
  const knocking = op.tone === "miss";
  return (
    <AnimStage label="Looping animation of a two-seat sofa replaying the nine LRU trace steps with capacity 2" step={step} total={9} beatText={beats[step]}>
      <text x="16" y="28" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>Op {step + 1}/9</text>
      <text x="424" y="28" textAnchor="end" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>2 seats</text>
      <rect x="100" y="12" width="240" height="24" rx="7" fill={tone.fill} stroke={tone.stroke} strokeWidth="1.4" />
      <text x="220" y="28" textAnchor="middle" fill={tone.stroke} fontSize="10.5" fontFamily={MONO} fontWeight="600">
        {op.op} → {op.res}
      </text>

      {/* Sofa */}
      <rect x="118" y="58" width="204" height="38" rx="12" fill={SC.fill} stroke={SC.ink} strokeWidth="1.5" />
      <rect x="104" y="78" width="20" height="48" rx="8" fill={SC.fill} stroke={SC.ink} strokeWidth="1.5" />
      <rect x="316" y="78" width="20" height="48" rx="8" fill={SC.fill} stroke={SC.ink} strokeWidth="1.5" />
      <rect x="126" y="96" width="92" height="26" rx="6" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
      <rect x="222" y="96" width="92" height="26" rx="6" fill={SC.paper} stroke={SC.ink} strokeWidth="1.3" />
      <rect x="110" y="122" width="220" height="10" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
      <line x1="122" y1="132" x2="122" y2="140" stroke={SC.ink} strokeWidth="1.5" />
      <line x1="318" y1="132" x2="318" y2="140" stroke={SC.ink} strokeWidth="1.5" />
      <text x="172" y="156" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">MRU</text>
      <text x="172" y="168" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>most recent</text>
      <text x="268" y="156" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">LRU</text>
      <text x="268" y="168" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>least recent</text>

      {/* MISS: the asked-for number knocks at the side */}
      <motion.g animate={{ opacity: knocking ? 1 : 0, x: knocking ? 0 : -10 }} transition={STORY_TRANS}>
        <circle cx={SOFA_LEFT_PARK} cy="86" r="18" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.6" strokeDasharray="4 3" />
        <text x={SOFA_LEFT_PARK} y="91" textAnchor="middle" fill={SC.amber} fontSize="13" fontFamily={MONO} fontWeight="600">
          {knocking ? op.who : ""}
        </text>
        <text x={SOFA_LEFT_PARK} y="58" textAnchor="middle" fill={SC.amber} fontSize="14" fontFamily={FONT} fontWeight="600">?</text>
        <text x={SOFA_LEFT_PARK} y="122" textAnchor="middle" fill={SC.amber} fontSize="9" fontFamily={MONO}>not here</text>
      </motion.g>

      {/* People */}
      {[1, 2, 3, 4].map((p) => {
        const c = cur.indexOf(p);
        const pv = prev.indexOf(p);
        let animate;
        let transition = STORY_TRANS;
        if (c >= 0 && pv >= 0) animate = { x: SEAT_X[c], opacity: 1 };
        else if (c >= 0) animate = { x: [SOFA_LEFT_PARK, SEAT_X[c]], opacity: [0, 1] };
        else if (pv >= 0) animate = { x: SOFA_RIGHT_PARK, opacity: 0 };
        else {
          animate = { x: SOFA_LEFT_PARK, opacity: 0 };
          transition = SNAP;
        }
        const isHit = op.tone === "hit" && op.who === p;
        const isEvicted = op.tone === "evict" && op.who === p;
        const stroke = isHit ? SC.green : isEvicted ? SC.accent : SC.ink;
        return (
          <motion.g key={p} initial={false} animate={animate} transition={transition}>
            <circle cx="0" cy="86" r="18" fill={isHit ? SC.greenSoft : SC.paper} stroke={stroke} strokeWidth={isHit || isEvicted ? 2.2 : 1.6} />
            <text x="0" y="88" textAnchor="middle" fill={stroke} fontSize="13" fontFamily={MONO} fontWeight="600">{p}</text>
            <text x="0" y="99" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={MONO}>{SOFA_VALS[p]}</text>
          </motion.g>
        );
      })}
    </AnimStage>
  );
}

/* ── lru-u3-l1 · The FIFO tray rack and the forgetful waiter ──────── */
const RACK = [[1, 2], [1, 2], [2, 3], [2, 3]];
const RACK_X = [40, 130];

function AnimTrayRackWaiter() {
  const step = useStoryPhase(4, 1600, 2);
  const beats = [
    "1. FIFO rack: tray 1 then tray 2 · front = oldest",
    "2. Use tray 1 → HIT, but nothing moves (FIFO ignores recency)",
    "3. Tray 3 arrives, rack full → tray 1 at the front leaves first",
    "4. No Cache waiter remembers nothing → every order is a kitchen trip (MISS)",
  ];
  const prevStepRef = useRef(step);
  const prevStep = prevStepRef.current;
  useEffect(() => {
    prevStepRef.current = step;
  }, [step]);
  const cur = RACK[step];
  const prev = RACK[prevStep] || cur;
  const chip = [
    { t: "front = oldest", c: SC.muted, f: SC.paper },
    { t: "HIT · nothing moves", c: SC.green, f: SC.greenSoft },
    { t: "full → tray 1 leaves", c: SC.accent, f: SC.accentSoft },
    { t: "rack now: 2, 3", c: SC.muted, f: SC.paper },
  ][step];
  return (
    <AnimStage label="Looping animation of a first-in-first-out tray rack and a No Cache waiter who walks to the kitchen for every order" step={step} total={4} beatText={beats[step]}>
      <text x="130" y="28" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">FIFO tray rack · fits 2</text>
      <rect x="22" y="56" width="120" height="20" rx="6" fill={chip.f} stroke={chip.c} strokeWidth="1.2" />
      <text x="82" y="70" textAnchor="middle" fill={chip.c} fontSize="9.5" fontFamily={MONO} fontWeight="600">{chip.t}</text>

      {/* Rail + slot outlines */}
      <line x1="24" y1="124" x2="232" y2="124" stroke={SC.ink} strokeWidth="1.8" strokeLinecap="round" />
      {RACK_X.map((x) => (
        <rect key={x} x={x} y="98" width="76" height="24" rx="6" fill="none" stroke={SC.line} strokeWidth="1.2" strokeDasharray="3 3" />
      ))}
      {[1, 2, 3].map((t) => {
        const c = cur.indexOf(t);
        const pv = prev.indexOf(t);
        let animate;
        let transition = STORY_TRANS;
        if (step === 0) {
          animate = c >= 0 ? { x: RACK_X[c], opacity: 1 } : { x: 236, opacity: 0 };
          transition = SNAP;
        } else if (c >= 0 && pv >= 0) animate = { x: RACK_X[c], opacity: 1 };
        else if (c >= 0) animate = { x: [236, RACK_X[c]], opacity: [0, 1] };
        else if (pv >= 0) animate = { x: -40, opacity: 0 };
        else {
          animate = { x: 236, opacity: 0 };
          transition = SNAP;
        }
        const isHit = t === 1 && step === 1;
        const isLeaving = t === 1 && step === 2;
        const stroke = isHit ? SC.green : isLeaving ? SC.accent : SC.ink;
        return (
          <motion.g key={t} initial={false} animate={animate} transition={transition}>
            <rect x="0" y="98" width="76" height="24" rx="6" fill={isHit ? SC.greenSoft : SC.fill} stroke={stroke} strokeWidth={isHit || isLeaving ? 2 : 1.3} />
            <text x="38" y="114" textAnchor="middle" fill={stroke} fontSize="10.5" fontFamily={FONT} fontWeight="600">Tray {t}</text>
          </motion.g>
        );
      })}
      <text x="78" y="146" textAnchor="middle" fill={step === 2 ? SC.accent : SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">front</text>
      <text x="78" y="158" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>leaves first</text>
      <text x="168" y="146" textAnchor="middle" fill={step === 2 ? SC.green : SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">back</text>
      <text x="168" y="158" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>joins here</text>

      <line x1="256" y1="18" x2="256" y2="182" stroke={SC.line} strokeWidth="1.2" strokeDasharray="4 4" />

      {/* No Cache waiter */}
      <text x="344" y="28" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">No Cache waiter</text>
      <rect x="388" y="60" width="40" height="80" rx="4" fill={step === 3 ? SC.amberSoft : SC.fill} stroke={SC.ink} strokeWidth="1.4" />
      <circle cx="396" cy="102" r="2.4" fill={SC.ink} />
      <text x="408" y="156" textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">Kitchen</text>
      <motion.g
        initial={false}
        animate={{ x: step === 3 ? [0, 74, 74, 0] : 0 }}
        transition={step === 3 ? { duration: 1.5, times: [0, 0.4, 0.6, 1], ease: STORY_EASE } : STORY_TRANS}
      >
        <g stroke={step === 3 ? SC.amber : SC.ink} strokeWidth="1.6" strokeLinecap="round" fill="none">
          <circle cx="288" cy="76" r="9" fill={SC.paper} />
          <line x1="288" y1="85" x2="288" y2="116" />
          <line x1="278" y1="96" x2="300" y2="98" />
          <line x1="288" y1="116" x2="280" y2="134" />
          <line x1="288" y1="116" x2="296" y2="134" />
        </g>
        <rect x="300" y="90" width="18" height="24" rx="2" fill={SC.paper} stroke={SC.ink} strokeWidth="1.2" />
      </motion.g>
      <text x="309" y="148" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={MONO}>notepad: empty</text>
      <text x="344" y="172" textAnchor="middle" fill={step === 3 ? SC.amber : SC.muted} fontSize="9.5" fontFamily={FONT} fontWeight={step === 3 ? "600" : "400"}>
        {step === 3 ? "every order = kitchen trip (MISS)" : "remembers nothing"}
      </text>
    </AnimStage>
  );
}

/* ── lru-u3-l2 · Four kinds of customers at the chai stall ────────── */
const CUSTOMERS = [
  { name: "Locality 80/20", tokens: [0, 1, 0, 0, 7, 1], hits: [1, 1, 1, 1, 0, 1], board: [0, 1, 22, 5, 14, 9, 30, 7], result: "5 of 6 HIT", tone: SC.green },
  { name: "Uniform random", tokens: [17, 3, 29, 3, 11, 24], hits: [0, 0, 0, 1, 0, 0], board: [3, 8, 19, 27, 5, 12, 30, 1], result: "1 of 6 HIT · about 25% overall", tone: SC.amber },
  { name: "Cyclic C+1", tokens: [0, 1, 2, 3, 4, 5, 6, 7, 8], hits: [0, 0, 0, 0, 0, 0, 0, 0, 0], board: [1, 2, 3, 4, 5, 6, 7, 8], result: "0 HIT · always one slot short", tone: SC.accent },
  { name: "Sequential scan", tokens: [0, 1, 2, 3, 4, 5, 6, "…", 15], hits: [0, 0, 0, 0, 0, 0, 0, -1, 0], board: [8, 9, 10, 11, 12, 13, 14, 15], result: "0 HIT · gone before it comes back", tone: SC.accent },
];

function AnimFourCustomers() {
  const step = useStoryPhase(4, 1900, 2);
  const beats = [
    "1. Locality 80/20: regulars keep ordering keys 0 and 1 → lots of HITs",
    "2. Uniform random: any of 32 keys → only about 8/32 ≈ 25% HITs",
    "3. Cyclic C+1: 9 friends, 8 slots → always forgets the one who's next (0%)",
    "4. Sequential scan: 16 keys in order → gone before they come back (0%)",
  ];
  const w = CUSTOMERS[step];
  const many = w.tokens.length > 6;
  const gap = many ? 31 : 46;
  const r = many ? 12 : 14;
  const hitKeys = new Set(w.tokens.filter((_, i) => w.hits[i] === 1));
  return (
    <AnimStage label="Looping animation of four request patterns arriving at a counter that remembers 8 keys, showing hits and misses" step={step} total={4} beatText={beats[step]}>
      <rect x="20" y="12" width="150" height="24" rx="7" fill={SC.paper} stroke={w.tone} strokeWidth="1.5" />
      <text x="95" y="28" textAnchor="middle" fill={w.tone} fontSize="11" fontFamily={FONT} fontWeight="600">{w.name}</text>
      <text x="32" y="54" fill={SC.muted} fontSize="9" fontFamily={MONO}>requests arriving →</text>

      {w.tokens.map((t, i) => {
        const x = 34 + i * gap;
        const mark = w.hits[i];
        return (
          <motion.g
            key={`${step}-${i}`}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1, duration: 0.3, ease: STORY_EASE }}
          >
            {t === "…" ? (
              <text x={x} y="78" textAnchor="middle" fill={SC.muted} fontSize="13" fontFamily={MONO}>…</text>
            ) : (
              <>
                <circle cx={x} cy="74" r={r} fill={mark === 1 ? SC.greenSoft : SC.paper} stroke={mark === 1 ? SC.green : SC.ink} strokeWidth="1.5" />
                <text x={x} y="78" textAnchor="middle" fill={mark === 1 ? SC.green : SC.ink} fontSize={many ? 10 : 11} fontFamily={MONO} fontWeight="600">{t}</text>
              </>
            )}
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 + 0.3, duration: 0.25 }}>
              {mark === 1 && <Tick x={x} y={106} />}
              {mark === 0 && <Cross x={x} y={106} />}
            </motion.g>
          </motion.g>
        );
      })}

      <motion.text
        key={`res-${step}`}
        x="32"
        y="150"
        fill={w.tone}
        fontSize="11"
        fontFamily={FONT}
        fontWeight="600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.3 }}
      >
        {w.result}
      </motion.text>

      {/* Counter memory board: 8 slots */}
      <text x="370" y="40" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Counter remembers 8</text>
      {w.board.map((k, i) => {
        const c = i % 4;
        const row = Math.floor(i / 4);
        const hot = hitKeys.has(k);
        return (
          <g key={i}>
            <rect x={318 + c * 27} y={52 + row * 30} width="24" height="24" rx="5" fill={hot ? SC.greenSoft : SC.fill} stroke={hot ? SC.green : SC.line} strokeWidth="1.3" />
            <text x={330 + c * 27} y={68 + row * 30} textAnchor="middle" fill={hot ? SC.green : SC.ink} fontSize="10" fontFamily={MONO} fontWeight="600">{k}</text>
          </g>
        );
      })}
      <text x="370" y="128" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={MONO}>capacity C = 8</text>
      <text x="370" y="144" textAnchor="middle" fill={step >= 2 ? SC.accent : SC.muted} fontSize="9" fontFamily={MONO}>
        {step === 2 ? "asked 0 · board has 1–8" : step === 3 ? "asked 0 · board has 8–15" : "same seed 42 every run"}
      </text>
    </AnimStage>
  );
}

/* ── lru-u4-l1 · A fair race with a stopwatch ─────────────────────── */
const LANES = [
  { name: "LRU", y: 45, color: SC.accent, dur: 1.2 },
  { name: "FIFO", y: 75, color: SC.blue, dur: 0.95 },
  { name: "No Cache", y: 105, color: SC.muted, dur: 0.4 },
];
const LAPS = [0.031, 0.024, 0.023, 0.026, 0.022];
const LAP_X = [36, 94, 152, 210, 268];
const LAP_RANK = LAPS.map((v) => [...LAPS].sort((a, b) => a - b).indexOf(v));

function AnimRaceStopwatch() {
  const step = useStoryPhase(4, 1700, 2);
  const beats = [
    "1. Same 2,000-request track for LRU, FIFO and No Cache",
    "2. Warm-up lap is thrown away (not timed)",
    "3. 5 timed laps → sort them → the middle lap is the median",
    "4. Score: HIT = 1 coin, MISS = 50 coins · results go to summary.csv",
  ];
  return (
    <AnimStage label="Looping animation of three runners on identical tracks, a discarded warm-up lap, five sorted lap times with the median highlighted, and a coin score" step={step} total={4} beatText={beats[step]}>
      <text x="188" y="24" textAnchor="middle" fill={step === 0 ? SC.accent : SC.ink} fontSize="10" fontFamily={MONO} fontWeight="600">same track: 2,000 requests each</text>
      {LANES.map((l) => (
        <g key={l.name}>
          <text x="14" y={l.y + 4} fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">{l.name}</text>
          <rect x="72" y={l.y - 11} width="232" height="22" rx="11" fill={SC.fill} stroke={SC.line} strokeWidth="1.2" />
          <motion.circle
            key={`${l.name}-${step}`}
            cx={84}
            cy={l.y}
            r="7"
            fill={l.color}
            initial={{ cx: 84 }}
            animate={{ cx: 292 }}
            transition={{ duration: l.dur, ease: STORY_EASE }}
          />
        </g>
      ))}
      <line x1="300" y1="30" x2="300" y2="120" stroke={SC.ink} strokeWidth="1.4" strokeDasharray="3 3" />

      {/* Stopwatch */}
      <rect x="366" y="22" width="12" height="7" rx="2" fill={SC.ink} />
      <circle cx="372" cy="56" r="24" fill={SC.paper} stroke={SC.ink} strokeWidth="1.8" />
      <motion.g initial={false} animate={{ rotate: step * 90 }} transition={step === 0 ? SNAP : STORY_TRANS}>
        <circle cx="372" cy="56" r="20" fill="transparent" />
        <line x1="372" y1="56" x2="372" y2="40" stroke={SC.accent} strokeWidth="2" strokeLinecap="round" />
      </motion.g>
      <circle cx="372" cy="56" r="2.5" fill={SC.ink} />
      <text x="372" y="96" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>stopwatch</text>

      {/* Beat 2: warm-up lap discarded */}
      <motion.g animate={{ opacity: step === 1 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x="36" y="128" width="112" height="22" rx="6" fill={SC.paper} stroke={SC.amber} strokeWidth="1.3" />
        <text x="92" y="143" textAnchor="middle" fill={SC.amber} fontSize="10" fontFamily={MONO}>warm-up 0.090</text>
        <motion.line
          x1="40"
          y1="139"
          x2="144"
          y2="139"
          stroke={SC.accent}
          strokeWidth="2"
          initial={false}
          animate={{ pathLength: step === 1 ? 1 : 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        />
        <text x="92" y="168" textAnchor="middle" fill={SC.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">thrown away · not timed</text>
      </motion.g>

      {/* Beat 3: five laps sorted, middle one = median */}
      <motion.g animate={{ opacity: step === 2 ? 1 : 0 }} transition={STORY_TRANS}>
        {LAPS.map((v, i) => {
          const isMedian = LAP_RANK[i] === 2;
          return (
            <motion.g
              key={`${v}-${step === 2}`}
              initial={false}
              animate={step === 2 ? { x: [LAP_X[i], LAP_X[i], LAP_X[LAP_RANK[i]]] } : { x: LAP_X[i] }}
              transition={step === 2 ? { duration: 1.2, times: [0, 0.35, 1], ease: STORY_EASE } : SNAP}
            >
              <motion.rect
                x="0"
                y="128"
                width="52"
                height="22"
                rx="6"
                initial={false}
                animate={{ fill: step === 2 && isMedian ? SC.accentSoft : SC.paper }}
                transition={{ delay: step === 2 ? 1.1 : 0, duration: 0.3 }}
                stroke={isMedian ? SC.accent : SC.ink}
                strokeWidth="1.3"
              />
              <text x="26" y="143" textAnchor="middle" fill={isMedian ? SC.accent : SC.ink} fontSize="10" fontFamily={MONO}>{v.toFixed(3)}</text>
            </motion.g>
          );
        })}
        <motion.text
          x="178"
          y="168"
          textAnchor="middle"
          fill={SC.accent}
          fontSize="9.5"
          fontFamily={FONT}
          fontWeight="600"
          initial={false}
          animate={{ opacity: step === 2 ? 1 : 0 }}
          transition={{ delay: step === 2 ? 1.1 : 0, duration: 0.3 }}
        >
          median = middle lap (ms)
        </motion.text>
      </motion.g>

      {/* Beat 4: coins + CSV */}
      <motion.g animate={{ opacity: step === 3 ? 1 : 0 }} transition={STORY_TRANS}>
        <circle cx="42" cy="140" r="9" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.5" />
        <text x="42" y="143.5" textAnchor="middle" fill={SC.amber} fontSize="9" fontFamily={MONO} fontWeight="600">1</text>
        <text x="58" y="144" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">per HIT</text>
        <circle cx="150" cy="140" r="9" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.5" />
        <text x="150" y="143.5" textAnchor="middle" fill={SC.amber} fontSize="9" fontFamily={MONO} fontWeight="600">50</text>
        <text x="166" y="144" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">per MISS</text>
        <text x="36" y="170" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>cost = hits × 1 + misses × 50</text>
        <rect x="340" y="112" width="64" height="56" rx="5" fill={SC.paper} stroke={SC.green} strokeWidth="1.5" />
        {[126, 138, 150].map((y) => (
          <line key={y} x1="346" y1={y} x2="398" y2={y} stroke={SC.line} strokeWidth="1" />
        ))}
        <line x1="366" y1="118" x2="366" y2="150" stroke={SC.line} strokeWidth="1" />
        <text x="372" y="163" textAnchor="middle" fill={SC.green} fontSize="9" fontFamily={MONO} fontWeight="600">24 rows</text>
        <text x="372" y="182" textAnchor="middle" fill={SC.ink} fontSize="9" fontFamily={MONO}>summary.csv</text>
      </motion.g>
    </AnimStage>
  );
}

/* ── lru-u4-l2 · The scoreboard ───────────────────────────────────── */
const SCORE_GROUPS = [
  { label: "Locality", lru: 82.8, fifo: 78.5, gx: 72 },
  { label: "Uniform", lru: 26.0, fifo: 26.4, gx: 156 },
  { label: "Cyclic C+1", lru: 0, fifo: 0, gx: 240 },
  { label: "Seq. scan", lru: 0, fifo: 0, gx: 324 },
];
const BASE_Y = 146;

function ScoreBar({ x, value, visible, color }) {
  return (
    <g transform={`translate(0, ${BASE_Y}) scale(1, -1)`}>
      <motion.rect
        x={x}
        y="0"
        width="24"
        height={0}
        rx="3"
        fill={color}
        initial={false}
        animate={{ height: visible ? Math.max(value, 0.01) : 0 }}
        transition={{ duration: 0.7, ease: STORY_EASE }}
      />
    </g>
  );
}

function AnimScoreboard() {
  const step = useStoryPhase(4, 1800, 3);
  const beats = [
    "1. Locality 80/20: LRU 82.8% beats FIFO 78.5%",
    "2. Uniform random: LRU 26.0% ≈ FIFO 26.4% (about 8/32)",
    "3. Cyclic C+1 and Sequential scan: 0% for everyone",
    "4. No Cache: fastest stopwatch, worst cost (100,000 coins)",
  ];
  const showGroup = (i) => (step === 2 ? true : i <= step);
  const highlighted = (i) => (step === 2 ? i >= 2 : i === step);
  return (
    <AnimStage label="Looping scoreboard animation of LRU and FIFO hit percentages per workload, then a cost comparison against No Cache" step={step} total={4} beatText={beats[step]}>
      <motion.g animate={{ opacity: step < 3 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x="20" y="14" width="10" height="10" rx="2" fill={SC.accent} />
        <text x="35" y="23" fill={SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">LRU</text>
        <rect x="70" y="14" width="10" height="10" rx="2" fill={SC.blue} />
        <text x="85" y="23" fill={SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">FIFO</text>
        <text x="130" y="23" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>hit % · C = 8 · 2,000 requests</text>
        <line x1="34" y1={BASE_Y} x2="356" y2={BASE_Y} stroke={SC.ink} strokeWidth="1.4" />
        {SCORE_GROUPS.map((g, i) => {
          const vis = showGroup(i);
          const hot = highlighted(i);
          return (
            <g key={g.label}>
              <ScoreBar x={g.gx - 26} value={g.lru} visible={vis} color={SC.accent} />
              <ScoreBar x={g.gx + 2} value={g.fifo} visible={vis} color={SC.blue} />
              <motion.g initial={false} animate={{ opacity: vis ? 1 : 0 }} transition={{ delay: vis ? 0.4 : 0, duration: 0.3 }}>
                <text x={g.gx - 14} y={BASE_Y - g.lru - 5} textAnchor="middle" fill={g.lru === 0 ? SC.amber : SC.accent} fontSize="9" fontFamily={MONO} fontWeight="600">
                  {g.lru === 0 ? "0%" : g.lru.toFixed(1)}
                </text>
                <text x={g.gx + 14} y={BASE_Y - g.fifo - 5} textAnchor="middle" fill={g.fifo === 0 ? SC.amber : SC.blue} fontSize="9" fontFamily={MONO} fontWeight="600">
                  {g.fifo === 0 ? "0%" : g.fifo.toFixed(1)}
                </text>
              </motion.g>
              <text x={g.gx} y="162" textAnchor="middle" fill={hot ? SC.accent : SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight={hot ? "600" : "400"}>{g.label}</text>
            </g>
          );
        })}
        <rect x="366" y="54" width="62" height="70" rx="8" fill={SC.fill} stroke={SC.line} strokeWidth="1.2" />
        <text x="397" y="72" textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">No Cache</text>
        <text x="397" y="98" textAnchor="middle" fill={SC.muted} fontSize="15" fontFamily={MONO} fontWeight="600">0%</text>
        <text x="397" y="114" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>always</text>
      </motion.g>

      {/* Beat 4: cost view */}
      <motion.g animate={{ opacity: step === 3 ? 1 : 0 }} transition={STORY_TRANS}>
        <text x="220" y="34" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Total cost · Locality 80/20 · 2,000 requests</text>
        <text x="20" y="72" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">LRU</text>
        <rect x="96" y="60" width="300" height="18" rx="4" fill={SC.fill} />
        <motion.rect x="96" y="60" width={0} height="18" rx="4" fill={SC.accent} initial={false} animate={{ width: step === 3 ? 56 : 0 }} transition={{ duration: 0.7, ease: STORY_EASE }} />
        <text x="160" y="73" fill={SC.accent} fontSize="10" fontFamily={MONO} fontWeight="600">18,807</text>
        <text x="96" y="94" fill={SC.muted} fontSize="9" fontFamily={MONO}>stopwatch 0.023 ms</text>
        <text x="20" y="124" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">No Cache</text>
        <rect x="96" y="112" width="300" height="18" rx="4" fill={SC.fill} />
        <motion.rect x="96" y="112" width={0} height="18" rx="4" fill={SC.amber} initial={false} animate={{ width: step === 3 ? 300 : 0 }} transition={{ duration: 0.9, ease: STORY_EASE }} />
        <text x="390" y="125" textAnchor="end" fill={SC.paper} fontSize="10" fontFamily={MONO} fontWeight="600">100,000</text>
        <text x="96" y="146" fill={SC.green} fontSize="9" fontFamily={MONO} fontWeight="600">stopwatch 0.002 ms (fastest)</text>
        <text x="220" y="174" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>fast only because it never checks anything</text>
      </motion.g>
    </AnimStage>
  );
}

/* ── lru-u5-l1 · Turning the key: build and run ───────────────────── */
const TERM_LINES = [
  { b: 0, t: "$ g++ -std=c++17 -O2 main.cpp -o cache_eval", kind: "cmd" },
  { b: 0, t: "  (no output = success, cache_eval built)", kind: "muted" },
  { b: 1, t: "$ ./cache_eval --trace", kind: "cmd" },
  { b: 1, t: "=== Step-by-Step Hand-Worked Trace (C=2) ===", kind: "out" },
  { b: 1, t: "  … Op #01 to Op #08 …", kind: "muted" },
  { b: 1, t: "Op #09 GET(4)    -> HIT (val=40)  | [MRU] 4 -> 3 [LRU]", kind: "out" },
  { b: 2, t: "$ ./cache_eval", kind: "cmd" },
  { b: 2, t: "locality_80_20  | LRU      |  82.8%", kind: "out" },
  { b: 2, t: "locality_80_20  | FIFO     |  78.5%", kind: "out" },
  { b: 3, t: "[OK] saved results/summary.csv (24 rows)", kind: "ok" },
];

function AnimTerminalRun() {
  const step = useStoryPhase(4, 1900, 3);
  const beats = [
    "1. g++ -std=c++17 -O2 main.cpp -o cache_eval → builds the program",
    "2. ./cache_eval --trace → 9 steps, ends with [MRU] 4 -> 3 [LRU]",
    "3. ./cache_eval → comparison table for 4 workloads × 3 policies",
    "4. [OK] saved results/summary.csv (24 rows)",
  ];
  // Fixed dark graphite palette so dark mode never flips terminal white
  const term = { bg: "#141415", text: "#EDEDED", muted: "#9A9A9F", ok: "#4CC38A", cmd: "#F47C54" };
  const color = { cmd: term.text, out: term.text, muted: term.muted, ok: term.ok };
  let withinBeat = 0;
  let lastBeat = -1;
  return (
    <AnimStage label="Looping animation of a terminal compiling the project, running trace mode, running the benchmark and saving the CSV" step={step} total={4} beatText={beats[step]}>
      <rect x="12" y="8" width="416" height="180" rx="10" fill={term.bg} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
      <circle cx="28" cy="22" r="4" fill={term.cmd} />
      <circle cx="42" cy="22" r="4" fill="#F59E0B" />
      <circle cx="56" cy="22" r="4" fill={term.ok} />
      <text x="220" y="25" textAnchor="middle" fill={term.muted} fontSize="9" fontFamily={MONO}>terminal · minip/</text>
      {TERM_LINES.map((l, i) => {
        if (l.b !== lastBeat) {
          lastBeat = l.b;
          withinBeat = 0;
        } else {
          withinBeat += 1;
        }
        const visible = l.b <= step;
        const isNew = l.b === step;
        const highlight = isNew && (l.kind === "cmd" || l.kind === "ok");
        return (
          <motion.text
            key={i}
            x="24"
            y={46 + i * 14}
            fill={l.kind === "cmd" && highlight ? term.cmd : color[l.kind]}
            fontSize="9.5"
            fontFamily={MONO}
            fontWeight={l.kind === "cmd" || l.kind === "ok" ? "600" : "400"}
            initial={false}
            animate={{ opacity: visible ? 1 : 0, x: visible ? 0 : -6 }}
            transition={!visible ? SNAP : isNew ? { delay: withinBeat * 0.35, duration: 0.3 } : SNAP}
            style={{ whiteSpace: "pre" }}
          >
            {l.t}
          </motion.text>
        );
      })}
    </AnimStage>
  );
}

/* ── lru-u5-l2 · Crash-test dummies: the 7 tests ──────────────────── */
const TESTS = [
  "empty_trace",
  "capacity_1",
  "repeated_single_key",
  "put_update_no_growth",
  "c2_hand_worked_trace",
  "invalid_capacity",
  "random_400_step_fuzz_and_cyclic",
];

function AnimCrashTests() {
  const step = useStoryPhase(4, 1700, 3);
  const beats = [
    "1. Compile and run tests/test_caches.cpp",
    "2. Edge cases: empty, capacity 1, same key ×10, update, C=2 trace",
    "3. Capacity 0 must be refused · 400 random ops checked after every op",
    "4. 7 / 7 PASS → safe to demo",
  ];
  const passed = (i) => (step === 1 ? i < 5 : step >= 2);
  const newlyPassed = (i) => (step === 1 && i < 5) || (step === 2 && i >= 5);
  const firstNew = step === 2 ? 5 : 0;
  const status = [
    { t: "g++ -std=c++17 test_caches.cpp -o run_tests", c: SC.muted },
    { t: "5 edge cases passed", c: SC.green },
    { t: "fuzz: 400 ops, every link checked", c: SC.green },
    { t: "7 / 7 PASS → safe to demo", c: SC.green },
  ][step];
  return (
    <AnimStage label="Looping animation of a crash-test car hitting a wall while a checklist of seven cache tests ticks to pass" step={step} total={4} beatText={beats[step]}>
      <text x="14" y="24" fill={SC.ink} fontSize="9.5" fontFamily={MONO} fontWeight="600">tests/test_caches.cpp</text>

      {/* Wall */}
      <rect x="128" y="62" width="12" height="78" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" />
      {[72, 90, 108, 126].map((y) => (
        <line key={y} x1="128" y1={y} x2="140" y2={y + 8} stroke={SC.amber} strokeWidth="2" />
      ))}
      <line x1="14" y1="134" x2="140" y2="134" stroke={SC.line} strokeWidth="1.5" />

      {/* Car with crash-test dummy, bumps the wall every beat */}
      <motion.g key={`car-${step}`} initial={{ x: 0 }} animate={{ x: [0, 46, 38] }} transition={{ duration: 0.9, times: [0, 0.7, 1], ease: STORY_EASE }}>
        <rect x="20" y="104" width="56" height="20" rx="6" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.5" />
        <rect x="32" y="92" width="30" height="14" rx="4" fill={SC.paper} stroke={SC.accent} strokeWidth="1.3" />
        <circle cx="47" cy="99" r="4.5" fill={SC.amberSoft} stroke={SC.ink} strokeWidth="1" />
        <line x1="47" y1="94.5" x2="47" y2="103.5" stroke={SC.ink} strokeWidth="0.8" />
        <line x1="42.5" y1="99" x2="51.5" y2="99" stroke={SC.ink} strokeWidth="0.8" />
        <circle cx="34" cy="126" r="6" fill={SC.ink} />
        <circle cx="64" cy="126" r="6" fill={SC.ink} />
      </motion.g>
      <motion.polygon
        key={`bump-${step}`}
        points="126,84 118,80 122,88 114,92 123,94 120,102 128,96"
        fill={SC.amber}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 0] }}
        transition={{ duration: 1.2, times: [0, 0.5, 0.65, 1] }}
      />

      {/* Big badge */}
      <motion.g animate={{ opacity: step === 3 ? 1 : 0, scale: step === 3 ? 1 : 0.9 }} transition={STORY_TRANS}>
        <rect x="20" y="148" width="112" height="32" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.8" />
        <text x="76" y="169" textAnchor="middle" fill={SC.green} fontSize="14" fontFamily={MONO} fontWeight="600">7/7 PASS</text>
      </motion.g>

      {/* Checklist */}
      <text x="166" y="26" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">7 crash tests</text>
      {TESTS.map((name, i) => {
        const y = 46 + i * 18;
        const ok = passed(i);
        const delay = newlyPassed(i) ? (i - firstNew) * 0.15 : 0;
        return (
          <g key={name}>
            <rect x="166" y={y - 10} width="12" height="12" rx="3" fill={ok ? SC.greenSoft : SC.paper} stroke={ok ? SC.green : SC.line} strokeWidth="1.2" />
            <motion.g initial={false} animate={{ opacity: ok ? 1 : 0 }} transition={ok ? { delay, duration: 0.25 } : SNAP}>
              <Tick x={172} y={y - 4} />
            </motion.g>
            <text x="186" y={y} fill={ok ? SC.ink : SC.muted} fontSize="9.5" fontFamily={MONO}>{name}</text>
            <motion.text
              x="426"
              y={y}
              textAnchor="end"
              fill={SC.green}
              fontSize="9.5"
              fontFamily={MONO}
              fontWeight="600"
              initial={false}
              animate={{ opacity: ok ? 1 : 0 }}
              transition={ok ? { delay: delay + 0.1, duration: 0.25 } : SNAP}
            >
              [PASS]
            </motion.text>
          </g>
        );
      })}
      <text x="296" y="182" textAnchor="middle" fill={status.c} fontSize="8.3" fontFamily={MONO} fontWeight="600">{status.t}</text>
    </AnimStage>
  );
}

export const LRU_STORY_SCENES = {
  "lru-u1-l1": AnimDeskLibrary,
  "lru-u1-l2": AnimFridgeRoommates,
  "lru-u2-l1": AnimCongaClipboard,
  "lru-u2-l2": AnimSofaTrace,
  "lru-u3-l1": AnimTrayRackWaiter,
  "lru-u3-l2": AnimFourCustomers,
  "lru-u4-l1": AnimRaceStopwatch,
  "lru-u4-l2": AnimScoreboard,
  "lru-u5-l1": AnimTerminalRun,
  "lru-u5-l2": AnimCrashTests,
};

export function LRUStoryScene({ sceneKey }) {
  const Scene = LRU_STORY_SCENES[sceneKey] || AnimDeskLibrary;
  return <Scene />;
}

export default LRUStoryScene;
