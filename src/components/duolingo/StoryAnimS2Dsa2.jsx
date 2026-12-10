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
   7 LOOPING STORY ANIMATIONS · S2 DSA II · Weighted string transform (#148)
   Every beat follows the story card in dsa2StringTransformCurriculum.js.
   Every number on screen is a number from that story, and each one traces to the
   final project's src/results.csv, src/tests.cpp or src/edit_distance.cpp.
   ═══════════════════════════════════════════════════════════════════ */

const SNAP = { duration: 0 };
const SLIDE = { duration: 0.7, ease: STORY_EASE };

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

const TONE = {
  ink: { f: SC.paper, s: SC.ink, t: SC.ink },
  muted: { f: SC.fill, s: SC.line, t: SC.muted },
  green: { f: SC.greenSoft, s: SC.green, t: SC.green },
  accent: { f: SC.accentSoft, s: SC.accent, t: SC.accent },
  amber: { f: SC.amberSoft, s: SC.amber, t: SC.amber },
  blue: { f: SC.blueSoft, s: SC.blue, t: SC.blue },
};

/* A stick figure. (x, y) is the centre of the head; the feet end at y + 44. */
function Person({ x, y, color = SC.ink }) {
  return (
    <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
      <circle cx={x} cy={y} r="7" fill={SC.paper} />
      <line x1={x} y1={y + 7} x2={x} y2={y + 30} />
      <line x1={x - 10} y1={y + 16} x2={x + 10} y2={y + 16} />
      <line x1={x} y1={y + 30} x2={x - 7} y2={y + 44} />
      <line x1={x} y1={y + 30} x2={x + 7} y2={y + 44} />
    </g>
  );
}

function Pill({ x, y, w, h = 20, text, tone = "ink", size = 10, mono = false }) {
  const c = TONE[tone];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={c.f} stroke={c.s} strokeWidth="1.3" />
      <text x={x + w / 2} y={y + h / 2 + size * 0.36} textAnchor="middle" fill={c.t} fontSize={size} fontFamily={mono ? MONO : FONT} fontWeight="600">
        {text}
      </text>
    </g>
  );
}

/* ── s2dp-u1-l1 · Imran's signboard: cat becomes cut ─────────────── */
const signX = (k) => 112 + k * 44;

function SignTile({ k, letter, tone, animate, transition }) {
  const c = TONE[tone];
  return (
    <motion.g initial={false} animate={animate} transition={transition}>
      <rect x={signX(k)} y="44" width="36" height="42" rx="5" fill={c.f} stroke={c.s} strokeWidth="1.6" />
      <text x={signX(k) + 18} y="72" textAnchor="middle" fill={c.t} fontSize="18" fontFamily={MONO} fontWeight="700">{letter}</text>
    </motion.g>
  );
}

function AnimSignboard() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Imran's board says cat. He wants it to say cut",
    "2. Prices: peel off ₹1, stick on ₹1, repaint in place ₹5",
    "3. Plan A: repaint a into u. That costs ₹5",
    "4. Plan B: peel off a (₹1) and stick on u (₹1). Total ₹2, cheaper",
    "5. Weighted edit distance: cat to cut costs 2 with (1,1,5), 1 with (1,1,1)",
  ];
  const peeled = step >= 3;
  return (
    <AnimStage label="Looping animation of a shop sign changing from cat to cut, comparing a ₹5 repaint with a ₹1 peel and a ₹1 stick" step={step} total={5} beatText={beats[step]}>
      {/* Imran and his wish */}
      <rect x="10" y="14" width="78" height="22" rx="8" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
      <text x="49" y="29" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">I want: cut</text>
      <Person x={34} y={58} />
      <text x="34" y="118" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={FONT}>Imran</text>

      {/* Signboard */}
      <rect x="102" y="36" width="140" height="58" rx="6" fill={SC.fill} stroke={SC.ink} strokeWidth="1.6" />
      <line x1="118" y1="94" x2="118" y2="112" stroke={SC.ink} strokeWidth="1.6" />
      <line x1="226" y1="94" x2="226" y2="112" stroke={SC.ink} strokeWidth="1.6" />
      <SignTile k={0} letter="c" tone={step === 4 ? "green" : "ink"} animate={{ opacity: 1 }} transition={STORY_TRANS} />
      <SignTile
        k={1}
        letter="a"
        tone={step === 2 ? "amber" : "ink"}
        animate={{ y: peeled ? -22 : 0, opacity: peeled ? 0 : 1 }}
        transition={peeled ? STORY_TRANS : SNAP}
      />
      <SignTile
        k={1}
        letter="u"
        tone="green"
        animate={{ y: peeled ? 0 : -22, opacity: peeled ? 1 : 0 }}
        transition={peeled ? { ...STORY_TRANS, delay: 0.35 } : SNAP}
      />
      <SignTile k={2} letter="t" tone={step === 4 ? "green" : "ink"} animate={{ opacity: 1 }} transition={STORY_TRANS} />
      <motion.g initial={false} animate={{ opacity: step === 2 ? 1 : 0 }} transition={STORY_TRANS}>
        <Pill x={127} y={10} w={90} h={20} text="repaint ₹5" tone="amber" size={10} />
      </motion.g>

      {/* Price list */}
      <motion.g initial={false} animate={{ opacity: step >= 1 ? 1 : 0.25 }} transition={STORY_TRANS}>
        <rect x="270" y="14" width="160" height="88" rx="8" fill={SC.paper} stroke={step === 1 ? SC.accent : SC.line} strokeWidth="1.4" />
        <text x="350" y="32" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Sign maker's prices</text>
        {[
          ["Peel off a letter", "₹1", 54],
          ["Stick on a letter", "₹1", 72],
          ["Repaint in place", "₹5", 90],
        ].map(([label, price, y]) => (
          <g key={label}>
            <text x="282" y={y} fill={SC.ink} fontSize="10" fontFamily={FONT}>{label}</text>
            <text x="418" y={y} textAnchor="end" fill={price === "₹5" ? SC.amber : SC.green} fontSize="10.5" fontFamily={MONO} fontWeight="600">{price}</text>
          </g>
        ))}
      </motion.g>

      {/* Plan A and Plan B */}
      <motion.g initial={false} animate={{ opacity: step === 2 || step === 3 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x="102" y="126" width="328" height="24" rx="7" fill={step === 3 ? SC.fill : SC.amberSoft} stroke={step === 3 ? SC.line : SC.amber} strokeWidth="1.3" />
        <text x="112" y="142" fill={step === 3 ? SC.muted : SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Plan A: repaint a into u</text>
        <text x="400" y="142" textAnchor="end" fill={SC.amber} fontSize="10.5" fontFamily={MONO} fontWeight="600">₹5</text>
        {step === 3 && <Cross x={416} y={138} />}
      </motion.g>
      <motion.g initial={false} animate={{ opacity: step === 3 ? 1 : 0, y: step === 3 ? 0 : 6 }} transition={STORY_TRANS}>
        <rect x="102" y="156" width="328" height="24" rx="7" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.3" />
        <text x="112" y="172" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Plan B: peel off a, stick on u</text>
        <text x="400" y="172" textAnchor="end" fill={SC.green} fontSize="10.5" fontFamily={MONO} fontWeight="600">₹1 + ₹1 = ₹2</text>
        <Tick x={416} y={168} />
      </motion.g>

      {/* The concept */}
      <motion.g initial={false} animate={{ opacity: step === 4 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x="102" y="124" width="328" height="60" rx="8" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.4" />
        <text x="266" y="143" textAnchor="middle" fill={SC.accent} fontSize="11.5" fontFamily={FONT} fontWeight="700">Weighted edit distance</text>
        <text x="266" y="160" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO} fontWeight="600">cat to cut, prices (1,1,5): cost 2</text>
        <text x="266" y="176" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={MONO}>equal prices (1,1,1): cost 1</text>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2dp-u1-l2 · Aarav's fingers and Diya's times-table chart ───── */
const CHART = [
  ["×", "6", "7", "8"],
  ["6", "36", "42", "48"],
  ["7", "42", "49", "56"],
  ["8", "48", "56", "64"],
];

function AnimTimesTable() {
  const step = useStoryPhase(4, 1800, 3);
  const beats = [
    "1. Aarav needs 7 × 8, so he counts on his fingers all over again",
    "2. Diya wrote a times-table chart once. She just reads the box: 56",
    "3. Naive code on 13-letter words: 2,114,900,428 calls in 3.24 seconds",
    "4. DP chart: 14 × 14 = 196 boxes, each filled once, done in 0.45 µs",
  ];
  return (
    <AnimStage label="Looping animation comparing a boy who recounts 7 times 8 on his fingers with a sister who reads it from a chart, then naive recursion against a DP table" step={step} total={4} beatText={beats[step]}>
      {/* Aarav counting */}
      <motion.g initial={false} animate={{ opacity: step === 0 || step === 2 ? 1 : 0.45 }} transition={STORY_TRANS}>
        <Person x={28} y={44} color={step === 0 ? SC.amber : SC.ink} />
        <text x="28" y="104" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={FONT}>Aarav</text>
        <rect x="48" y="12" width="150" height="46" rx="10" fill={SC.paper} stroke={step === 0 ? SC.amber : SC.line} strokeWidth="1.4" />
        <text x="123" y="30" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO} fontWeight="600">7 × 8 = ?</text>
        <text x="123" y="48" textAnchor="middle" fill={SC.amber} fontSize="10" fontFamily={MONO}>7, 14, 21, 28 ...</text>
        <text x="123" y="74" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>counts again every time</text>
      </motion.g>

      {/* Diya and her chart */}
      <motion.g initial={false} animate={{ opacity: step === 1 || step === 3 ? 1 : 0.45 }} transition={STORY_TRANS}>
        <Person x={232} y={44} color={step === 1 ? SC.green : SC.ink} />
        <text x="232" y="104" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={FONT}>Diya</text>
        {CHART.map((row, r) =>
          row.map((cell, c) => {
            const hit = r === 2 && c === 3 && step >= 1;
            const head = r === 0 || c === 0;
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={262 + c * 40}
                  y={12 + r * 20}
                  width="40"
                  height="20"
                  fill={hit ? SC.greenSoft : head ? SC.fill : SC.paper}
                  stroke={hit ? SC.green : SC.line}
                  strokeWidth={hit ? 1.8 : 1}
                />
                <text x={282 + c * 40} y={26 + r * 20} textAnchor="middle" fill={hit ? SC.green : head ? SC.muted : SC.ink} fontSize="10" fontFamily={MONO} fontWeight={hit || head ? "700" : "400"}>
                  {cell}
                </text>
              </g>
            );
          })
        )}
      </motion.g>

      {/* Naive code panel */}
      <rect x="10" y="112" width="204" height="74" rx="8" fill={step === 2 ? SC.accentSoft : SC.paper} stroke={step === 2 ? SC.accent : SC.line} strokeWidth="1.4" />
      <text x="112" y="129" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Naive code, 13 letters</text>
      <motion.g initial={false} animate={{ opacity: step >= 2 ? 1 : 0 }} transition={step >= 2 ? STORY_TRANS : SNAP}>
        <text x="112" y="151" textAnchor="middle" fill={SC.accent} fontSize="11.5" fontFamily={MONO} fontWeight="700">2,114,900,428 calls</text>
        <text x="112" y="172" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO}>3.24 seconds</text>
      </motion.g>

      {/* DP chart panel */}
      <rect x="226" y="112" width="204" height="74" rx="8" fill={step === 3 ? SC.greenSoft : SC.paper} stroke={step === 3 ? SC.green : SC.line} strokeWidth="1.4" />
      <text x="328" y="129" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">DP chart, 13 letters</text>
      <motion.g initial={false} animate={{ opacity: step === 3 ? 1 : 0 }} transition={step === 3 ? STORY_TRANS : SNAP}>
        <text x="328" y="151" textAnchor="middle" fill={SC.green} fontSize="11.5" fontFamily={MONO} fontWeight="700">14 × 14 = 196 boxes</text>
        <text x="328" y="172" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO}>0.45 µs</text>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2dp-u2-l1 · Sunita's billing app and the missing paisa ─────── */
function AnimKiranaPaise() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Karan's app adds ₹0.10 + ₹0.20, then checks: is the total ₹0.30?",
    "2. The computer gets 0.30000000000000004, so the check fails",
    "3. Switch to whole paise: 10 + 20 = 30, exact every time",
    "4. validInput stops a negative cost or one above 100,000",
    "5. Project: whole-number int costs, each cost from 0 to 100,000",
  ];
  const screen = step >= 2 ? 2 : step;
  return (
    <AnimStage label="Looping animation of a kirana billing app where 0.1 plus 0.2 misses 0.3, then whole paise add up exactly, and a validInput gate stops bad costs" step={step} total={5} beatText={beats[step]}>
      {/* Kirana awning */}
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={10 + i * 22} y="10" width="22" height="16" fill={i % 2 ? SC.paper : SC.amberSoft} stroke={SC.amber} strokeWidth="1" />
      ))}
      <Person x={26} y={72} />
      <text x="26" y="132" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={FONT}>Karan</text>

      {/* Laptop with the billing app */}
      <motion.g initial={false} animate={{ opacity: step >= 3 ? 0.45 : 1 }} transition={STORY_TRANS}>
        <rect x="52" y="36" width="178" height="92" rx="7" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
        <rect x="44" y="128" width="194" height="7" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
        <text x="141" y="52" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Billing app</text>
        {screen === 0 && (
          <g>
            <text x="141" y="80" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO} fontWeight="600">₹0.10 + ₹0.20</text>
            <text x="141" y="104" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO}>total == ₹0.30 ?</text>
          </g>
        )}
        {screen === 1 && (
          <g>
            <text x="141" y="74" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO}>0.1 + 0.2 =</text>
            <text x="141" y="93" textAnchor="middle" fill={SC.accent} fontSize="10.5" fontFamily={MONO} fontWeight="700">0.30000000000000004</text>
            <Cross x={112} y={111} />
            <text x="124" y="115" fill={SC.accent} fontSize="10" fontFamily={FONT} fontWeight="600">check fails</text>
          </g>
        )}
        {screen === 2 && (
          <g>
            <text x="141" y="82" textAnchor="middle" fill={SC.green} fontSize="11" fontFamily={MONO} fontWeight="700">10 + 20 = 30 paise</text>
            <Tick x={116} y={104} />
            <text x="128" y="108" fill={SC.green} fontSize="10" fontFamily={FONT} fontWeight="600">exact</text>
          </g>
        )}
      </motion.g>

      {/* validInput gate */}
      <motion.g initial={false} animate={{ opacity: step >= 3 ? 1 : 0.3 }} transition={STORY_TRANS}>
        <text x="298" y="24" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO} fontWeight="700">validInput</text>
        <rect x="348" y="34" width="6" height="96" rx="2" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
        <motion.line
          x1="354"
          y1="44"
          x2="418"
          y2="44"
          stroke={SC.accent}
          strokeWidth="4"
          strokeLinecap="round"
          initial={false}
          animate={{ rotate: step === 4 ? -28 : 0 }}
          style={{ originX: "354px", originY: "44px" }}
          transition={STORY_TRANS}
        />
        <g opacity={step >= 3 ? 1 : 0}>
          <Pill x={252} y={52} w={92} text="cost < 0" tone="accent" />
          <Cross x={242} y={62} />
          <Pill x={252} y={80} w={92} text="cost > 100,000" tone="accent" />
          <Cross x={242} y={90} />
        </g>
        <motion.g
          initial={false}
          animate={{ x: step === 4 ? 106 : 0, opacity: step >= 3 ? 1 : 0 }}
          transition={step === 4 ? SLIDE : SNAP}
        >
          <Pill x={252} y={108} w={72} text="0 to 100,000" tone="green" />
        </motion.g>
      </motion.g>

      {/* The concept */}
      <motion.g initial={false} animate={{ opacity: step === 4 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x="10" y="148" width="420" height="36" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.4" />
        <text x="220" y="170" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Project: whole-number int costs, each cost from 0 to 100,000</text>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2dp-u2-l2 · Kavya retraces her walk to the temple ──────────── */
const STOPS = [
  { x: 40, label: "Home" },
  { x: 150, label: "Bus stop" },
  { x: 270, label: "Flower shop" },
  { x: 392, label: "Temple" },
];
const ROUTE_BACK = ["Temple", "Flower shop", "Bus stop", "Home"];
const DP_BACK = ["match t", "insert u", "delete a", "match c"];
const chipX = (k) => 16 + k * 104;

function ListChips({ items, show, flipped, tone }) {
  const c = TONE[tone];
  return items.map((label, k) => {
    const slot = flipped ? items.length - 1 - k : k;
    return (
      <motion.g key={label} initial={false} animate={{ x: chipX(slot), opacity: show ? 1 : 0 }} transition={show ? SLIDE : SNAP}>
        <rect x="0" y="126" width="96" height="24" rx="7" fill={c.f} stroke={c.s} strokeWidth="1.4" />
        <text x="48" y="142" textAnchor="middle" fill={c.t} fontSize="10.5" fontFamily={FONT} fontWeight="600">{label}</text>
      </motion.g>
    );
  });
}

function AnimTempleRoute() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "1. Kavya walks: home, bus stop, flower shop, temple",
    "2. At the temple she can only recall the route backwards",
    "3. She flips the list, so home comes first and the temple last",
    "4. The DP walk back on cat to cut saves: match t, insert u, delete a, match c",
    "5. reverse() gives the real order: match c, delete a, insert u, match t",
  ];
  const listLabel = [
    "",
    "Kavya's list, written from the end",
    "Read out loud, after the flip",
    "DP walk back saves (cat to cut, prices 1,1,5)",
    "After reverse(): the forward edit steps",
  ][step];
  return (
    <AnimStage label="Looping animation of a girl walking to a temple, recalling the route backwards and flipping the list, then the DP walk back saving edit steps and reversing them" step={step} total={5} beatText={beats[step]}>
      {/* Road and stops */}
      <line x1="24" y1="70" x2="420" y2="70" stroke={SC.line} strokeWidth="3" strokeLinecap="round" />
      <rect x="28" y="48" width="24" height="20" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <polygon points="24,48 40,34 56,48" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <line x1="150" y1="36" x2="150" y2="68" stroke={SC.ink} strokeWidth="1.6" />
      <rect x="139" y="30" width="22" height="12" rx="3" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.3" />
      <rect x="256" y="46" width="28" height="22" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <rect x="252" y="38" width="36" height="9" rx="2" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.2" />
      {[263, 270, 277].map((x) => (
        <circle key={x} cx={x} cy="60" r="3" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1" />
      ))}
      <polygon points="378,68 406,68 401,54 383,54" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.3" strokeLinejoin="round" />
      <polygon points="384,54 400,54 396,42 388,42" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.3" strokeLinejoin="round" />
      <polygon points="389,42 395,42 392,32" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.3" strokeLinejoin="round" />
      {STOPS.map((s) => (
        <text key={s.label} x={s.x} y="88" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={FONT}>{s.label}</text>
      ))}

      {/* Kavya */}
      <motion.g
        initial={false}
        animate={{ x: step === 0 ? [0, 356] : 356 }}
        transition={step === 0 ? { duration: 1.4, ease: "easeInOut" } : SNAP}
      >
        <circle cx="62" cy="50" r="5" fill={SC.paper} stroke={SC.accent} strokeWidth="1.6" />
        <line x1="62" y1="55" x2="62" y2="63" stroke={SC.accent} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="62" y1="63" x2="58" y2="69" stroke={SC.accent} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="62" y1="63" x2="66" y2="69" stroke={SC.accent} strokeWidth="1.6" strokeLinecap="round" />
      </motion.g>

      {/* Memory arrow: backwards, then flipped forwards */}
      <motion.g initial={false} animate={{ opacity: step === 1 || step === 2 ? 1 : 0 }} transition={STORY_TRANS}>
        <line x1="44" y1="18" x2="396" y2="18" stroke={step === 2 ? SC.green : SC.accent} strokeWidth="1.8" strokeDasharray="5 4" />
        {step === 1 ? (
          <polyline points="52,12 42,18 52,24" fill="none" stroke={SC.accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <polyline points="388,12 398,18 388,24" fill="none" stroke={SC.green} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </motion.g>

      {/* The list */}
      <text x="16" y="116" fill={step >= 3 ? SC.ink : SC.muted} fontSize="10.5" fontFamily={FONT} fontWeight="600">{listLabel}</text>
      <ListChips items={ROUTE_BACK} show={step === 1 || step === 2} flipped={step === 2} tone={step === 2 ? "green" : "amber"} />
      <ListChips items={DP_BACK} show={step >= 3} flipped={step === 4} tone={step === 4 ? "green" : "blue"} />
      <motion.text
        x="220"
        y="176"
        textAnchor="middle"
        fill={SC.green}
        fontSize="10"
        fontFamily={MONO}
        fontWeight="600"
        initial={false}
        animate={{ opacity: step === 4 ? 1 : 0 }}
        transition={STORY_TRANS}
      >
        reverse(edits.begin(), edits.end());
      </motion.text>
    </AnimStage>
  );
}

/* ── s2dp-u3-l1 · Mr. Pillai's coach bills at the Kollam yard ───── */
const coachX = (k) => 20 + k * 50;

function Coach({ k, letter, tone, dashed, animate, transition }) {
  const c = TONE[tone];
  return (
    <motion.g initial={false} animate={animate} transition={transition}>
      <rect x={coachX(k)} y="98" width="42" height="24" rx="5" fill={c.f} stroke={c.s} strokeWidth="1.5" strokeDasharray={dashed ? "4 3" : undefined} />
      <text x={coachX(k) + 21} y="114" textAnchor="middle" fill={c.t} fontSize="11" fontFamily={MONO} fontWeight="700">{letter}</text>
      <circle cx={coachX(k) + 10} cy="125" r="3" fill={SC.paper} stroke={c.s} strokeWidth="1.2" />
      <circle cx={coachX(k) + 32} cy="125" r="3" fill={SC.paper} stroke={c.s} strokeWidth="1.2" />
    </motion.g>
  );
}

function AnimCoachYard() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "1. Mr. Pillai keeps only two sheets: the line above and the new line",
    "2. Attach ₹1, detach ₹4. Adding coaches C and D: two attaches = ₹2",
    "3. He flips the trains but not the prices, so he bills two detaches: ₹8",
    "4. Flip the prices too, and the flipped job costs ₹1 + ₹1 = ₹2 again",
    "5. twoRowDP keeps two rows: 67,239,964 bytes becomes 32,776 bytes",
  ];
  const flippedJob = step === 2 || step === 3;
  const pricesSwapped = step === 3;
  const extraTone = step === 1 ? "green" : flippedJob ? "accent" : "ink";
  const bill = [
    null,
    { what: "C and D attached", sum: "₹1 + ₹1 = ₹2", tone: SC.green, ok: true },
    { what: "C and D detached", sum: "₹4 + ₹4 = ₹8", tone: SC.accent, ok: false },
    { what: "C and D detached", sum: "₹1 + ₹1 = ₹2", tone: SC.green, ok: true },
    null,
  ][step];
  return (
    <AnimStage label="Looping animation of a railway clerk with two sheets billing coach attaches and detaches, showing the wrong ₹8 bill when prices are not flipped and the right ₹2 bill when they are" step={step} total={5} beatText={beats[step]}>
      {/* Mr. Pillai and his two sheets */}
      <Person x={22} y={22} />
      <text x="8" y="82" fill={SC.muted} fontSize="10" fontFamily={FONT}>Mr. Pillai</text>
      {["line above", "new line"].map((label, r) => {
        const rowLabel = step === 4 ? (r === 0 ? "prev" : "cur") : label;
        const hot = step === 0 || step === 4;
        return (
          <g key={label}>
            <rect x="44" y={12 + r * 30} width="104" height="24" rx="4" fill={hot ? (step === 4 ? SC.greenSoft : SC.blueSoft) : SC.paper} stroke={hot ? (step === 4 ? SC.green : SC.blue) : SC.line} strokeWidth="1.4" />
            <text x="96" y={28 + r * 30} textAnchor="middle" fill={hot ? (step === 4 ? SC.green : SC.blue) : SC.muted} fontSize="10" fontFamily={step === 4 ? MONO : FONT} fontWeight="600">{rowLabel}</text>
          </g>
        );
      })}

      {/* Price board */}
      <rect x="282" y="10" width="148" height="66" rx="8" fill={SC.paper} stroke={step === 3 ? SC.green : SC.line} strokeWidth="1.4" />
      <text x="356" y="27" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        {step === 2 ? "Prices, not flipped" : step === 3 ? "Prices, flipped too" : "Yard prices"}
      </text>
      <text x="294" y="47" fill={SC.ink} fontSize="10" fontFamily={FONT}>Attach a coach</text>
      <text x="294" y="66" fill={SC.ink} fontSize="10" fontFamily={FONT}>Detach a coach</text>
      <motion.text x="418" y="47" textAnchor="end" fill={SC.green} fontSize="10.5" fontFamily={MONO} fontWeight="700" initial={false} animate={{ y: pricesSwapped ? 19 : 0 }} transition={STORY_TRANS}>₹1</motion.text>
      <motion.text x="418" y="66" textAnchor="end" fill={SC.accent} fontSize="10.5" fontFamily={MONO} fontWeight="700" initial={false} animate={{ y: pricesSwapped ? -19 : 0 }} transition={STORY_TRANS}>₹4</motion.text>

      {/* Train */}
      <line x1="12" y1="129" x2="226" y2="129" stroke={SC.line} strokeWidth="2.5" strokeLinecap="round" />
      <Coach k={0} letter="A" tone="ink" animate={{ opacity: 1 }} transition={STORY_TRANS} />
      <Coach k={1} letter="B" tone="ink" animate={{ opacity: 1 }} transition={STORY_TRANS} />
      {["C", "D"].map((letter, i) => (
        <Coach
          key={letter}
          k={2 + i}
          letter={letter}
          tone={extraTone}
          dashed={flippedJob}
          animate={{ x: step === 0 ? 40 : flippedJob ? 8 : 0, opacity: step === 0 ? 0 : 1 }}
          transition={step === 0 ? SNAP : { ...STORY_TRANS, delay: i * 0.15 }}
        />
      ))}

      {/* Bill */}
      {bill && (
        <g>
          <rect x="240" y="92" width="190" height="40" rx="8" fill={bill.ok ? SC.greenSoft : SC.accentSoft} stroke={bill.tone} strokeWidth="1.4" />
          <text x="252" y="108" fill={SC.ink} fontSize="10" fontFamily={FONT}>{bill.what}</text>
          <text x="252" y="124" fill={bill.tone} fontSize="11" fontFamily={MONO} fontWeight="700">{bill.sum}</text>
          {bill.ok ? <Tick x={414} y={112} /> : <Cross x={414} y={112} />}
        </g>
      )}
      <motion.text x="16" y="160" fill={SC.muted} fontSize="10" fontFamily={FONT} initial={false} animate={{ opacity: flippedJob ? 1 : 0 }} transition={STORY_TRANS}>
        Flipped job: the long train becomes the short one, to keep the sheet short
      </motion.text>

      {/* The concept */}
      <motion.g initial={false} animate={{ opacity: step === 4 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x="10" y="142" width="420" height="44" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.4" />
        <text x="220" y="159" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">twoRowDP keeps two rows: prev and cur</text>
        <text x="220" y="177" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO} fontWeight="700">4096 × 4096: 67.2 MB down to 32.8 KB</text>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2dp-u3-l2 · Meera the proofreader and her pointing finger ──── */
const tileX = (k) => 128 + k * 44;
const FIX_LIST = ["keep c", "delete a", "add u", "keep t"];
const OLD_WORD = ["c", "a", "t"];
const NEW_WORD = ["c", "u", "t"];
const NEW_SHOWN_AT = [1, 3, 4]; // the step at which each letter of "cut" is written
const POS = [0, 1, 2, 2, 3]; // the finger on the old word: replayOk's pos
const RESULT = ["", "c", "c", "cu", "cut"];
const COST = [0, 0, 1, 2, 2];

function Tile({ k, y, letter, tone, dashed, animate, transition }) {
  const c = TONE[tone];
  return (
    <motion.g initial={false} animate={animate} transition={transition}>
      <rect x={tileX(k)} y={y} width="38" height="32" rx="5" fill={c.f} stroke={c.s} strokeWidth="1.5" strokeDasharray={dashed ? "4 3" : undefined} />
      {letter && (
        <text x={tileX(k) + 19} y={y + 22} textAnchor="middle" fill={c.t} fontSize="16" fontFamily={MONO} fontWeight="700">{letter}</text>
      )}
    </motion.g>
  );
}

function AnimProofreader() {
  const step = useStoryPhase(5, 1700, 4);
  const beats = [
    "1. Fix list for cat: keep c, delete a, add u, keep t. Finger on c, clean sheet empty",
    "2. Keep c: the finger moves on to a, and c goes on the clean sheet",
    "3. Delete a: the finger moves on to t, but nothing is written",
    "4. Add u: no old letter is used, so the finger stays on t, and u goes on the sheet",
    "5. Keep t: finger past the end, the sheet says cut, total cost 2. Replay passes",
  ];
  const rule = [
    "Start: pos = 0, result = \"\"",
    "Match: pos moves on, result += 'c'",
    "Delete: pos moves on, nothing is added to result",
    "Insert: pos stays put, result += 'u'",
    "replayOk passes: pos == a.size(), result == \"cut\"",
  ][step];
  const fx = tileX(POS[step]) + 19;
  return (
    <AnimStage label="Looping animation of a proofreader applying keep c, delete a, add u, keep t to the word cat. Her finger moves on a keep or a delete but stays put on an add, and the corrected word cut grows on a clean sheet" step={step} total={5} beatText={beats[step]}>
      <Person x={26} y={66} />
      <text x="26" y="126" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={FONT}>Meera</text>

      {/* Fix list */}
      {FIX_LIST.map((label, k) => {
        const active = k === step - 1;
        const done = k < step - 1;
        return <Pill key={label} x={64 + k * 92} y={6} w={84} h={22} text={label} tone={active ? (k === 1 ? "amber" : "green") : done ? "muted" : "ink"} size={10.5} />;
      })}

      {/* Paper: the old word on top, the clean sheet below */}
      <rect x="110" y="36" width="208" height="140" rx="6" fill={SC.paper} stroke={SC.line} strokeWidth="1.4" />
      <text x="120" y="51" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>old word (a)</text>
      {OLD_WORD.map((letter, k) => (
        <Tile key={k} k={k} y={56} letter={letter} tone={step === 2 && k === 1 ? "amber" : k < POS[step] ? "muted" : "ink"} animate={{ opacity: 1 }} transition={STORY_TRANS} />
      ))}
      <motion.g initial={false} animate={{ opacity: step === 4 ? 1 : 0 }} transition={STORY_TRANS}>
        <rect x={tileX(3)} y="56" width="38" height="32" rx="5" fill="none" stroke={SC.muted} strokeWidth="1.2" strokeDasharray="3 3" />
        <text x={tileX(3) + 19} y="76" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>end</text>
      </motion.g>

      {/* Finger, and the wrong move it must not make on an insert */}
      <motion.g initial={false} animate={{ x: fx }} transition={step === 0 ? SNAP : SLIDE}>
        <polygon points="0,93 -7,105 7,105" fill={SC.accent} />
        <text x="0" y="117" textAnchor="middle" fill={SC.accent} fontSize="9.5" fontFamily={MONO} fontWeight="600">pos</text>
      </motion.g>
      <motion.g initial={false} animate={{ opacity: step === 3 ? 1 : 0 }} transition={STORY_TRANS}>
        <polygon points={`${tileX(3) + 19},93 ${tileX(3) + 12},105 ${tileX(3) + 26},105`} fill="none" stroke={SC.muted} strokeWidth="1.2" strokeDasharray="3 2" />
        <Cross x={tileX(3) + 40} y={99} />
      </motion.g>

      <text x="120" y="133" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>clean sheet (result)</text>
      {NEW_WORD.map((letter, k) => (
        <Tile key={`slot-${k}`} k={k} y={138} tone="muted" dashed animate={{ opacity: 1 }} transition={STORY_TRANS} />
      ))}
      {NEW_WORD.map((letter, k) => {
        const shown = step >= NEW_SHOWN_AT[k];
        return (
          <Tile
            key={`new-${k}`}
            k={k}
            y={138}
            letter={letter}
            tone={step === 4 ? "green" : step === NEW_SHOWN_AT[k] ? "green" : "ink"}
            animate={{ y: shown ? 0 : -8, opacity: shown ? 1 : 0 }}
            transition={shown && step === NEW_SHOWN_AT[k] ? STORY_TRANS : SNAP}
          />
        );
      })}

      {/* Status card */}
      <rect x="330" y="36" width="100" height="140" rx="8" fill={step === 4 ? SC.greenSoft : SC.paper} stroke={step === 4 ? SC.green : SC.line} strokeWidth="1.4" />
      <text x="342" y="54" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>pos</text>
      <text x="342" y="73" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="700">{POS[step]}</text>
      <text x="342" y="95" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>result</text>
      <text x="342" y="114" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="700">{`"${RESULT[step]}"`}</text>
      <text x="342" y="136" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>cost</text>
      <text x="342" y="155" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="700">{COST[step]}</text>
      {step === 4 && <Tick x={412} y={70} />}

      {/* Rule of this step */}
      <text x="220" y="190" textAnchor="middle" fill={step === 4 ? SC.green : SC.ink} fontSize="10" fontFamily={MONO} fontWeight="600">{rule}</text>
    </AnimStage>
  );
}

/* ── s2dp-u4-l1 · Dev walks to the chai stall but drives to work ──── */
const BAR_X = 70;

function Bar({ y, label, width, value, tone }) {
  const c = TONE[tone];
  return (
    <g>
      <text x="14" y={y + 11} fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">{label}</text>
      <motion.rect x={BAR_X} y={y} height="15" rx="4" fill={c.f} stroke={c.s} strokeWidth="1.3" initial={false} animate={{ width }} transition={SLIDE} />
      <motion.text y={y + 11.5} fill={c.t} fontSize="10" fontFamily={MONO} fontWeight="600" initial={false} animate={{ x: BAR_X + width + 8 }} transition={SLIDE}>
        {value}
      </motion.text>
    </g>
  );
}

function AnimChaiCar() {
  const step = useStoryPhase(5, 1800, 4);
  const beats = [
    "1. Chai stall 50 m away: Dev walks, because getting the car out is slower",
    "2. Office 12 km away: the car wins easily",
    "3. 1-letter words: naive 0.0075 µs, full table 0.0596 µs, the DP sets up a table",
    "4. From 4 letters on, the full table wins, like the car on a long trip",
    "5. Identical 2048-letter words: naive 0.77 µs, full table 3.61 ms",
  ];
  const panel = [
    null,
    null,
    { title: "1-letter words", rows: [["naive", 22, "0.0075 µs", "green"], ["Full DP", 170, "0.0596 µs, sets up a table", "accent"]] },
    { title: "From 4 letters on", rows: [["naive", 230, "slower", "accent"], ["Full DP", 40, "faster", "green"]] },
    { title: "Identical 2048-letter words", rows: [["naive", 3, "0.77 µs", "green"], ["Full DP", 230, "3.61 ms", "accent"]] },
  ][step];
  return (
    <AnimStage label="Looping animation of a man walking to a nearby chai stall and driving to a far office, then benchmark bars where naive recursion beats the full table DP on tiny and identical words" step={step} total={5} beatText={beats[step]}>
      {/* Road and places */}
      <line x1="12" y1="84" x2="428" y2="84" stroke={SC.line} strokeWidth="3" strokeLinecap="round" />
      <rect x="24" y="58" width="30" height="24" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <polygon points="20,58 39,42 58,58" fill={SC.fill} stroke={SC.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="136" y="62" width="34" height="20" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      <rect x="132" y="54" width="42" height="9" rx="2" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.2" />
      <path d="M147 70 h10 v8 h-10 z" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1" />
      <rect x="376" y="22" width="40" height="60" fill={SC.paper} stroke={SC.ink} strokeWidth="1.4" />
      {[30, 44, 58].map((y) => (
        <g key={y}>
          <rect x="384" y={y} width="9" height="8" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="0.8" />
          <rect x="399" y={y} width="9" height="8" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="0.8" />
        </g>
      ))}
      <text x="39" y="98" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={FONT}>Home</text>
      <text x="153" y="98" textAnchor="middle" fill={step === 0 ? SC.green : SC.muted} fontSize="10" fontFamily={FONT}>Chai stall, 50 m</text>
      <text x="392" y="98" textAnchor="middle" fill={step === 1 ? SC.green : SC.muted} fontSize="10" fontFamily={FONT}>Office, 12 km</text>

      {/* Dev walks */}
      <motion.g initial={false} animate={{ x: step === 0 ? [0, 54] : 54 }} transition={step === 0 ? { duration: 1.2, ease: "easeInOut" } : SNAP}>
        <circle cx="68" cy="62" r="5" fill={SC.paper} stroke={step === 0 ? SC.green : SC.ink} strokeWidth="1.6" />
        <line x1="68" y1="67" x2="68" y2="75" stroke={step === 0 ? SC.green : SC.ink} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="68" y1="75" x2="64" y2="82" stroke={step === 0 ? SC.green : SC.ink} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="68" y1="75" x2="72" y2="82" stroke={step === 0 ? SC.green : SC.ink} strokeWidth="1.6" strokeLinecap="round" />
      </motion.g>

      {/* Car drives to the office */}
      <motion.g initial={false} animate={{ x: step === 0 ? 0 : 280 }} transition={step === 1 ? { duration: 1.2, ease: "easeInOut" } : SNAP}>
        <path d="M66 80 v-8 l6 -6 h14 l6 6 v8 z" fill={step === 1 ? SC.greenSoft : SC.fill} stroke={step === 1 ? SC.green : SC.ink} strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="72" cy="81" r="3" fill={SC.paper} stroke={SC.ink} strokeWidth="1.2" />
        <circle cx="86" cy="81" r="3" fill={SC.paper} stroke={SC.ink} strokeWidth="1.2" />
      </motion.g>

      {/* Benchmark panel */}
      <rect x="8" y="108" width="424" height="80" rx="8" fill={SC.paper} stroke={panel ? SC.line : "none"} strokeWidth="1.3" />
      {panel && (
        <g>
          <text x="14" y="124" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="700">{panel.title}</text>
          {step === 3 && <Tick x={418} y={120} />}
          <Bar y={136} label={panel.rows[0][0]} width={panel.rows[0][1]} value={panel.rows[0][2]} tone={panel.rows[0][3]} />
          <Bar y={162} label={panel.rows[1][0]} width={panel.rows[1][1]} value={panel.rows[1][2]} tone={panel.rows[1][3]} />
        </g>
      )}
    </AnimStage>
  );
}

export const S2DSA2_STORY_SCENES = {
  "s2dp-u1-l1": AnimSignboard,
  "s2dp-u1-l2": AnimTimesTable,
  "s2dp-u2-l1": AnimKiranaPaise,
  "s2dp-u2-l2": AnimTempleRoute,
  "s2dp-u3-l1": AnimCoachYard,
  "s2dp-u3-l2": AnimProofreader,
  "s2dp-u4-l1": AnimChaiCar,
};

export function S2Dsa2StoryScene({ sceneKey }) {
  const Scene = S2DSA2_STORY_SCENES[sceneKey] || AnimSignboard;
  return <Scene />;
}

export default S2Dsa2StoryScene;
