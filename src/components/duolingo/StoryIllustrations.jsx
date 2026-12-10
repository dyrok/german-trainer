import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  SC,
  FONT,
  MONO,
  STORY_EASE,
  STORY_TRANS,
  AnimVisibilityContext,
  StoryPlaybackProvider,
  useStoryPhase,
  AnimStage,
} from "./storyAnimBase.jsx";

const LazyPlacePredictScene = lazy(() => import("./StoryAnimPlacePredict.jsx"));
const LazyLruScene = lazy(() => import("./StoryAnimLRU.jsx"));

/* Sem 3 Sprint 2 story scenes: one lazy chunk per subject, keyed by lesson id. */
const S2_SCENE_GROUPS = [
  {
    Lazy: lazy(() => import("./StoryAnimS2Sepm.jsx")),
    keys: new Set(["s2se-u1-l1", "s2se-u1-l2", "s2se-u1-l3", "s2se-u2-l1", "s2se-u2-l2", "s2se-u3-l1", "s2se-u3-l2", "s2se-u3-l3", "s2se-u4-l1"]),
  },
  {
    Lazy: lazy(() => import("./StoryAnimS2Ml.jsx")),
    keys: new Set(["s2ml-u1-l1", "s2ml-u1-l2", "s2ml-u1-l3", "s2ml-u2-l1", "s2ml-u2-l2", "s2ml-u3-l1", "s2ml-u3-l2", "s2ml-u3-l3", "s2ml-u4-l1"]),
  },
  {
    Lazy: lazy(() => import("./StoryAnimS2Ai.jsx")),
    keys: new Set(["s2ai-u1-l1", "s2ai-u1-l2", "s2ai-u1-l3", "s2ai-u2-l1", "s2ai-u2-l2", "s2ai-u3-l1", "s2ai-u3-l2", "s2ai-u3-l3", "s2ai-u4-l1"]),
  },
  {
    Lazy: lazy(() => import("./StoryAnimS2Dsa2.jsx")),
    keys: new Set(["s2dp-u1-l1", "s2dp-u1-l2", "s2dp-u2-l1", "s2dp-u2-l2", "s2dp-u3-l1", "s2dp-u3-l2", "s2dp-u4-l1"]),
  },
];
const findS2SceneGroup = (lessonId) => S2_SCENE_GROUPS.find((g) => g.keys.has(lessonId)) || null;

const LRU_SCENE_KEYS = new Set([
  "lru-u1-l1",
  "lru-u1-l2",
  "lru-u2-l1",
  "lru-u2-l2",
  "lru-u3-l1",
  "lru-u3-l2",
  "lru-u4-l1",
  "lru-u4-l2",
  "lru-u5-l1",
  "lru-u5-l2",
]);

const PLACEPREDICT_SCENE_KEYS = new Set([
  "pp-u1-l1",
  "pp-u1-l2",
  "pp-u2-l1",
  "pp-u2-l2",
  "pp-u3-l1",
  "pp-u3-l2",
  "pp-u4-l1",
  "pp-u4-l2",
  "pp-u5-l1",
  "pp-u5-l2",
]);

/* ═══════════════════════════════════════════════════════════════════
   27 LOOPING DSA STORY ANIMATIONS (Every beat matches its story text)
   ═══════════════════════════════════════════════════════════════════ */

// u0-l1: Scanner walks Locker #0 (4) -> #1 (7) -> #2 (2), dropping coins into Sum Jar (0 -> 4 -> 11 -> 13)
function AnimGymLockers() {
  const step = useStoryPhase(4, 1250, 3);
  const sums = [0, 4, 11, 13];
  const beats = [
    "Start with sum jar empty at 0",
    "Open Locker #0 -> drop 4 into sum jar (total 4)",
    "Open Locker #1 -> drop 7 into sum jar (total 11)",
    "Open Locker #2 -> drop 2 into sum jar (total 13)",
  ];
  const lockers = [
    { x: 34, num: "#0", val: "4", idx: 1 },
    { x: 108, num: "#1", val: "7", idx: 2 },
    { x: 182, num: "#2", val: "2", idx: 3 },
  ];
  return (
    <AnimStage label="Looping animation scanning numbered gym lockers 0, 1, 2 and summing into a Mason jar" step={step} total={4} beatText={beats[step]}>
      <line x1="20" y1="166" x2="420" y2="166" stroke={SC.line} strokeWidth="2" strokeLinecap="round" />
      {lockers.map((l) => {
        const cur = step === l.idx;
        const done = step > l.idx;
        return (
          <g key={l.num}>
            <rect
              x={l.x} y="34" width="64" height="132" rx="6"
              fill={cur ? SC.accentSoft : SC.paper}
              stroke={cur ? SC.accent : done ? SC.green : SC.ink}
              strokeWidth={cur ? 2.2 : 1.7}
            />
            <line x1={l.x + 14} y1="48" x2={l.x + 50} y2="48" stroke={SC.line} strokeWidth="2" strokeLinecap="round" />
            <line x1={l.x + 14} y1="54" x2={l.x + 50} y2="54" stroke={SC.line} strokeWidth="2" strokeLinecap="round" />
            <rect x={l.x + 18} y="64" width="28" height="18" rx="4" fill={cur ? SC.accent : SC.fill} />
            <text x={l.x + 32} y="77" textAnchor="middle" fill={cur ? "#FFFFFF" : SC.muted} fontSize="10" fontFamily={MONO} fontWeight="600">{l.num}</text>
            <circle cx={l.x + 32} cy="116" r="16" fill={SC.paper} stroke={cur ? SC.accent : SC.line} strokeWidth="1.6" />
            <text x={l.x + 32} y="121" textAnchor="middle" fill={SC.ink} fontSize="14" fontFamily={MONO} fontWeight="600">{l.val}</text>
          </g>
        );
      })}

      {/* Active scanner marker hopping across lockers 0 -> 1 -> 2 */}
      <motion.circle
        cx={66}
        cy={18}
        r="6.5"
        fill={SC.accent}
        initial={{ cx: 66, cy: 18, opacity: 0.3 }}
        animate={{
          cx: step === 0 ? 66 : step === 1 ? 66 : step === 2 ? 140 : 214,
          cy: step === 0 ? 18 : 20,
          opacity: step === 0 ? 0.3 : 1,
        }}
        transition={STORY_TRANS}
      />

      {/* Mason Jar */}
      <g transform="translate(302, 54)">
        <rect x="16" y="0" width="60" height="12" rx="4" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.8" />
        <rect x="8" y="12" width="76" height="100" rx="14" fill={SC.paper} stroke={SC.ink} strokeWidth="1.8" />
        <motion.rect
          x="12" y={0} width="68" height={4} rx="10" fill={SC.greenSoft}
          initial={{ y: 104, height: 4 }}
          animate={{ y: step === 0 ? 104 : 108 - step * 22, height: Math.max(4, step * 22) }}
          transition={STORY_TRANS}
        />
        <rect x="18" y="34" width="56" height="26" rx="5" fill={SC.paper} stroke={SC.line} strokeWidth="1.2" />
        <text x="46" y="51" textAnchor="middle" fill={SC.ink} fontSize="11.5" fontFamily={MONO} fontWeight="600">
          Sum: {sums[step]}
        </text>
      </g>
      <text x="66" y="184" textAnchor="middle" fill={SC.accent} fontSize="10" fontFamily={FONT} fontWeight="500">starts at 0</text>
    </AnimStage>
  );
}

// u0-l2: Shared Google Doc edits live vs photocopier spitting copies into trash
function AnimGoogleDocVsCopier() {
  const step = useStoryPhase(3, 1400, 1);
  const beats = [
    "Edit score += 10 in helper function",
    "With &: original updates instantly (0 copies)",
    "Without &: only a disposable photocopy changes",
  ];
  return (
    <AnimStage label="Looping animation comparing live shared Google Doc edit against wasteful photocopying" step={step} total={3} beatText={beats[step]}>
      {/* Left: Shared Live Doc */}
      <rect x="20" y="20" width="182" height="156" rx="12" fill={SC.paper} stroke={SC.green} strokeWidth="1.8" />
      <text x="111" y="40" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">Live Doc (&amp;)</text>
      <rect x="38" y="56" width="146" height="58" rx="8" fill={step >= 1 ? SC.greenSoft : SC.fill} stroke={SC.green} strokeWidth="1.5" />
      <text x="111" y="82" textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="600">
        score = {step >= 1 ? "20" : "10"}
      </text>
      <text x="111" y="102" textAnchor="middle" fill={SC.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">
        {step >= 1 ? "Original updated live" : "Same box, zero copy"}
      </text>
      <text x="111" y="156" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Fast · edits caller directly</text>

      {/* Right: Photocopier spitting paper */}
      <rect x="234" y="20" width="186" height="156" rx="12" fill={SC.fill} stroke={SC.line} strokeWidth="1.6" />
      <text x="327" y="40" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={FONT} fontWeight="600">Photocopy (no &amp;)</text>
      <rect x="252" y="64" width="76" height="56" rx="7" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
      <text x="290" y="96" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO}>orig: 10</text>
      <motion.g initial={false} animate={{ x: step === 0 ? 0 : step === 1 ? 16 : 28, y: step === 2 ? 16 : 0, opacity: step === 2 ? 0.35 : 1 }} transition={STORY_TRANS}>
        <rect x="334" y="68" width="52" height="44" rx="6" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.5" />
        <text x="360" y="94" textAnchor="middle" fill={SC.accent} fontSize="10" fontFamily={MONO}>copy</text>
      </motion.g>
      <text x="327" y="156" textAnchor="middle" fill={SC.accent} fontSize="9.5" fontFamily={FONT}>
        {step === 2 ? "Copy trashed — orig still 10" : "Copying 400 pages..."}
      </text>
    </AnimStage>
  );
}

// u0-l3: 3-Hop Pizza Menu / Code X-Ray Scanner jumping 1 -> 2 -> 3
function AnimPizzaMenu() {
  const step = useStoryPhase(3, 1250, 1);
  const beats = [
    "Jump 1: Spot the storage box (unordered_map / vector)",
    "Jump 2: Count the loops (1 loop = fast single walk)",
    "Jump 3: Read the return line (what wins)",
  ];
  const bands = [
    { y: 48, lbl: "1. Storage: unordered_map seen", sub: "Fast lookup notebook" },
    { y: 92, lbl: "2. Loops: one for loop", sub: "Single O(n) stroll" },
    { y: 136, lbl: "3. Return: {seen[need], i}", sub: "Hands back winning pair" },
  ];
  return (
    <AnimStage label="Looping 3-jump code scanner highlighting Container, Loop, and Return sequentially" step={step} total={3} beatText={beats[step]}>
      <rect x="44" y="16" width="352" height="164" rx="12" fill={SC.paper} stroke={SC.ink} strokeWidth="1.8" />
      <text x="220" y="36" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={MONO}>5-SECOND X-RAY SCAN</text>
      {bands.map((b, i) => {
        const active = step === i;
        return (
          <motion.g key={b.lbl} animate={{ scale: active ? 1.01 : 1 }} transition={STORY_TRANS}>
            <rect
              x="60" y={b.y} width="320" height="34" rx="8"
              fill={active ? SC.accentSoft : SC.fill}
              stroke={active ? SC.accent : SC.line}
              strokeWidth={active ? 2 : 1.2}
            />
            <text x="76" y={b.y + 15} fill={active ? SC.accent : SC.ink} fontSize="10.5" fontFamily={MONO} fontWeight="600">{b.lbl}</text>
            <text x="76" y={b.y + 28} fill={SC.muted} fontSize="9" fontFamily={FONT}>{b.sub}</text>
          </motion.g>
        );
      })}
    </AnimStage>
  );
}

// u1-l1: Left opens Locker #5 once (1 sec) while Right spider-webs handshakes live across guests!
function AnimWeddingHandshakes() {
  const step = useStoryPhase(4, 1100, 3);
  const cx = 326, cy = 94, r = 38;
  const guests = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI * 2) / 8 - Math.PI / 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
  const edges = [];
  for (let i = 0; i < guests.length; i++) for (let j = i + 1; j < guests.length; j++) edges.push([guests[i], guests[j]]);
  const visibleCount = [1, 10, 20, edges.length][step];
  const counterLabels = ["1 handshake", "10 handshakes", "20 handshakes", "124,750 handshakes"];
  const beats = [
    "Locker #5 takes 1 step — Wedding begins",
    "Handshake pairs multiply quickly (O(n²))",
    "Every new guest adds a web of handshakes",
    "500 guests = 124,750 handshakes vs 1 locker check",
  ];

  return (
    <AnimStage label="Looping animation comparing 1 instant locker check against exploding wedding handshakes" step={step} total={4} beatText={beats[step]}>
      {/* Left: 1 Locker Check */}
      <rect x="20" y="16" width="174" height="164" rx="12" fill={SC.paper} stroke={SC.green} strokeWidth="1.8" />
      <text x="107" y="36" textAnchor="middle" fill={SC.green} fontSize="11" fontFamily={FONT} fontWeight="600">Open your locker</text>
      <motion.rect
        x="78" y="48" width="58" height="84" rx="6"
        fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.8"
        animate={{ scale: step === 0 ? 1.05 : 1 }}
        transition={STORY_TRANS}
      />
      <text x="107" y="96" textAnchor="middle" fill={SC.ink} fontSize="14" fontFamily={MONO} fontWeight="600">#5</text>
      <text x="107" y="152" textAnchor="middle" fill={SC.green} fontSize="11" fontFamily={FONT} fontWeight="600">Always 1 step</text>
      <text x="107" y="166" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Even with 10,000 lockers</text>

      <text x="213" y="100" textAnchor="middle" fill={SC.muted} fontSize="12" fontFamily={FONT} fontWeight="600">vs</text>

      {/* Right: Exploding Wedding Handshakes */}
      <rect x="232" y="16" width="188" height="164" rx="12" fill={SC.paper} stroke={SC.accent} strokeWidth="1.8" />
      <text x="326" y="36" textAnchor="middle" fill={SC.accent} fontSize="11" fontFamily={FONT} fontWeight="600">Shake every guest's hand</text>
      {edges.slice(0, visibleCount).map(([a, b], idx) => (
        <line key={idx} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={SC.accent} strokeOpacity="0.4" strokeWidth="1.3" />
      ))}
      {guests.map((g, i) => (
        <g key={i}>
          <circle cx={g.x} cy={g.y} r="7.5" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
          <circle cx={g.x - 2} cy={g.y - 1} r="1" fill={SC.ink} />
          <circle cx={g.x + 2} cy={g.y - 1} r="1" fill={SC.ink} />
        </g>
      ))}
      <text x="326" y="154" textAnchor="middle" fill={SC.accent} fontSize="11" fontFamily={MONO} fontWeight="600">{counterLabels[step]}</text>
      <text x="326" y="168" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Explodes as crowd grows</text>
    </AnimStage>
  );
}

// u1-l2: Sticky notes pile up call(3) -> call(2) -> call(1) -> base 0, then unwind!
function AnimStickyNotes() {
  const step = useStoryPhase(6, 1000, 3);
  const stackSizes = [1, 2, 3, 4, 2, 1];
  const count = stackSizes[step];
  const notes = [
    { label: "call(3) waiting", fill: SC.amberSoft, stroke: SC.amber },
    { label: "call(2) waiting", fill: SC.amberSoft, stroke: SC.amber },
    { label: "call(1) waiting", fill: SC.accentSoft, stroke: SC.accent },
    { label: "base 0 -> return", fill: SC.greenSoft, stroke: SC.green },
  ];
  const beat = step < 3 ? `Pushing sticky note #${count} onto desk` : step === 3 ? "Base case 0 hit -> start returning" : "Popping finished sticky notes back off";
  return (
    <AnimStage label="Looping animation of sticky notes stacking up on a desk and unwinding on base case" step={step} total={6} beatText={beat}>
      <rect x="44" y="154" width="352" height="14" rx="4" fill={SC.fill} stroke={SC.ink} strokeWidth="1.8" />
      {notes.slice(0, count).map((n, i) => (
        <motion.g key={n.label} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={STORY_TRANS}>
          <rect x="136" y={120 - i * 30} width="168" height="27" rx="6" fill={n.fill} stroke={n.stroke} strokeWidth="1.8" />
          <text x="220" y={138 - i * 30} textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO} fontWeight="600">{n.label}</text>
        </motion.g>
      ))}
      <text x="348" y="100" fill={SC.muted} fontSize="10" fontFamily={MONO}>Depth: {count}</text>
    </AnimStage>
  );
}

// u2-l1: Dictionary cracks open at middle, tosses A-M left half away, locks on "Zebra"
function AnimRipDictionary() {
  const step = useStoryPhase(4, 1300, 2);
  const beats = [
    "1. Open sorted dictionary right at the middle (M)",
    "2. Zebra > M -> toss entire left half A–M away",
    "3. Cut remaining half again -> zero in on Z",
    "4. Found Zebra in a fraction of the steps",
  ];
  const tossed = step >= 1;
  return (
    <AnimStage label="Looping animation ripping a dictionary in half to discard A through M and find Zebra" step={step} total={4} beatText={beats[step]}>
      {/* Left half sliding away and fading */}
      <motion.g animate={{ x: tossed ? -24 : 0, opacity: tossed ? 0.25 : 1 }} transition={STORY_TRANS}>
        <rect x="44" y="34" width="154" height="122" rx="10" fill={SC.fill} stroke={tossed ? SC.accent : SC.ink} strokeWidth="1.8" strokeDasharray={tossed ? "4 3" : "none"} />
        <text x="121" y="88" textAnchor="middle" fill={SC.muted} fontSize="16" fontFamily={FONT} fontWeight="600">A – M</text>
        <text x="121" y="114" textAnchor="middle" fill={SC.accent} fontSize="10" fontFamily={FONT} fontWeight="600">{tossed ? "Tossed out" : "Pages 1–500"}</text>
      </motion.g>

      {/* Center middle peek indicator */}
      <line x1="216" y1="24" x2="216" y2="168" stroke={SC.accent} strokeWidth="2" strokeDasharray="4 4" />

      {/* Right kept half */}
      <rect x="234" y="34" width="166" height="122" rx="10" fill={SC.paper} stroke={step >= 2 ? SC.green : SC.ink} strokeWidth="2" />
      <text x="317" y="64" textAnchor="middle" fill={SC.green} fontSize="15" fontFamily={FONT} fontWeight="600">N – Z</text>
      <rect
        x={step >= 2 ? 290 : 254} y="82"
        width={step >= 2 ? 96 : 126} height="34" rx="7"
        fill={step >= 3 ? SC.greenSoft : SC.accentSoft}
        stroke={step >= 3 ? SC.green : SC.accent}
        strokeWidth="1.8"
      />
      <text x={step >= 2 ? 338 : 317} y="104" textAnchor="middle" fill={SC.ink} fontSize="11.5" fontFamily={FONT} fontWeight="600">
        {step >= 3 ? "Zebra found" : step === 2 ? "S – Z left" : "Look here"}
      </text>
    </AnimStage>
  );
}

// u3-l1: Merge Sort playing cards splitting apart then zipping down into [2, 4, 7, 9]
function AnimPlayingCards() {
  const step = useStoryPhase(4, 1300, 3);
  const beats = [
    "1. Start with messy deck [7, 2, 9, 4]",
    "2. Split into two tidy halves [2, 7] and [4, 9]",
    "3. Compare front cards and zip smaller first",
    "4. Clean sorted deck [2, 4, 7, 9] in O(n log n)",
  ];
  const cards = [
    { v: "2", x0: 152, x1: 86, x2: 126, y2: 124 },
    { v: "4", x0: 248, x1: 288, x2: 174, y2: 124 },
    { v: "7", x0: 104, x1: 134, x2: 222, y2: 124 },
    { v: "9", x0: 200, x1: 336, x2: 270, y2: 124 },
  ];
  return (
    <AnimStage label="Looping animation of playing cards splitting and zipping into sorted order" step={step} total={4} beatText={beats[step]}>
      <text x="220" y="24" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={MONO}>
        {step === 0 ? "UNSORTED DECK" : step === 1 ? "SPLIT & TIDY HALVES" : "ZIP SMALLER CARD FIRST"}
      </text>
      {cards.map((c, idx) => {
        const zipped = step >= 3 || (step === 2 && idx < 2);
        const targetX = zipped ? c.x2 : step >= 1 ? c.x1 : c.x0;
        const targetY = zipped ? c.y2 : 44;
        return (
          <motion.g key={c.v} initial={false} animate={{ x: targetX, y: targetY }} transition={{ duration: 0.55, ease: STORY_EASE }}>
            <rect
              x="0" y="0" width="40" height="52" rx="7"
              fill={zipped ? SC.greenSoft : SC.paper}
              stroke={zipped ? SC.green : idx % 2 === 0 ? SC.blue : SC.amber}
              strokeWidth="1.8"
            />
            <text x="20" y="31" textAnchor="middle" fill={SC.ink} fontSize="15" fontFamily={MONO} fontWeight="600">{c.v}</text>
          </motion.g>
        );
      })}
    </AnimStage>
  );
}

// u4-l1: Left lifts TOP cafeteria plate up/down; Right serves FRONT coffee customer and steps line forward!
function AnimPlatesVsCoffee() {
  const step = useStoryPhase(3, 1300, 1);
  const beats = [
    "Both hold 3 items waiting",
    "Stack grabs TOP plate (#3) · Coffee line serves FRONT (1st)",
    "Next item moves smoothly into position",
  ];
  const served = step >= 1;
  return (
    <AnimStage label="Looping animation lifting the top cafeteria plate while the front coffee customer gets served" step={step} total={3} beatText={beats[step]}>
      {/* Left: Stack */}
      <rect x="18" y="16" width="186" height="164" rx="12" fill={SC.paper} stroke={SC.accent} strokeWidth="1.8" />
      <text x="111" y="36" textAnchor="middle" fill={SC.accent} fontSize="11" fontFamily={FONT} fontWeight="600">Plate Stack (LIFO)</text>
      <ellipse cx="111" cy="136" rx="44" ry="9" fill={SC.fill} stroke={SC.ink} strokeWidth="1.6" />
      <ellipse cx="111" cy="122" rx="44" ry="9" fill={SC.fill} stroke={SC.ink} strokeWidth="1.6" />
      <motion.g animate={{ y: served ? -26 : 0, opacity: step === 2 ? 0.35 : 1 }} transition={STORY_TRANS}>
        <ellipse cx="111" cy="108" rx="44" ry="9" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="2" />
        <text x="111" y="111" textAnchor="middle" fill={SC.accent} fontSize="8.5" fontFamily={MONO} fontWeight="600">TOP</text>
      </motion.g>
      <text x="111" y="164" textAnchor="middle" fill={SC.muted} fontSize="9.8" fontFamily={FONT}>Last on → first off</text>

      {/* Right: Coffee Line */}
      <rect x="220" y="16" width="202" height="164" rx="12" fill={SC.paper} stroke={SC.green} strokeWidth="1.8" />
      <text x="321" y="36" textAnchor="middle" fill={SC.green} fontSize="11" fontFamily={FONT} fontWeight="600">Coffee Line (FIFO)</text>
      <rect x="234" y="88" width="44" height="44" rx="6" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.7" />
      <text x="256" y="114" textAnchor="middle" fill={SC.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">Cafe</text>
      {[
        { id: "1st", x: served ? 292 : 306, op: step === 2 ? 0.25 : 1, col: SC.green },
        { id: "2nd", x: step === 2 ? 306 : 344, op: 1, col: SC.ink },
        { id: "3rd", x: step === 2 ? 344 : 382, op: 1, col: SC.muted },
      ].map((p) => (
        <motion.g key={p.id} initial={false} animate={{ x: p.x, opacity: p.op }} transition={STORY_TRANS}>
          <circle cx="0" cy="86" r="9" fill={SC.paper} stroke={p.col} strokeWidth="1.7" />
          <circle cx="-2.5" cy="85" r="1.1" fill={p.col} />
          <circle cx="2.5" cy="85" r="1.1" fill={p.col} />
          <path d="M -10 118 Q 0 99 10 118" fill={SC.fill} stroke={p.col} strokeWidth="1.7" />
          <text x="0" y="134" textAnchor="middle" fill={p.col} fontSize="9.5" fontFamily={MONO} fontWeight="600">{p.id}</text>
        </motion.g>
      ))}
      <text x="321" y="164" textAnchor="middle" fill={SC.muted} fontSize="9.8" fontFamily={FONT}>First in → first served</text>
    </AnimStage>
  );
}

// u4-l2: Glowing seeker hops along Pillow -> Toaster -> Couch -> Prize
function AnimScavengerHunt() {
  const step = useStoryPhase(4, 1100, 2);
  const stops = [
    { x: 32, y: 66, title: "Pillow", sub: "Clue #1", col: SC.accent },
    { x: 136, y: 38, title: "Toaster", sub: "Clue #2", col: SC.blue },
    { x: 244, y: 88, title: "Couch", sub: "Clue #3", col: SC.amber },
    { x: 346, y: 52, title: "Prize", sub: "nullptr", col: SC.green },
  ];
  return (
    <AnimStage label="Looping scavenger hunt animation hopping from Pillow to Toaster to Couch to Prize" step={step} total={4} beatText={`Following next arrow -> ${stops[step].title} (${stops[step].sub})`}>
      <path d="M 96 86 Q 116 60 136 60" fill="none" stroke={SC.line} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M 206 62 Q 226 100 244 108" fill="none" stroke={SC.line} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M 314 106 Q 332 78 346 74" fill="none" stroke={SC.line} strokeWidth="2" strokeDasharray="4 4" />
      {stops.map((s, i) => (
        <g key={s.title}>
          <rect x={s.x} y={s.y} width="72" height="52" rx="10" fill={step === i ? SC.accentSoft : SC.paper} stroke={step === i ? SC.accent : s.col} strokeWidth={step === i ? 2.2 : 1.6} />
          <text x={s.x + 36} y={s.y + 23} textAnchor="middle" fill={SC.ink} fontSize="11.5" fontFamily={FONT} fontWeight="600">{s.title}</text>
          <text x={s.x + 36} y={s.y + 40} textAnchor="middle" fill={s.col} fontSize="9.5" fontFamily={MONO}>{s.sub}</text>
        </g>
      ))}
      <motion.circle
        cx={68} cy={56} r="6" fill={SC.accent}
        initial={{ cx: 68, cy: 56 }}
        animate={{ cx: stops[step].x + 36, cy: stops[step].y - 10 }}
        transition={STORY_TRANS}
      />
    </AnimStage>
  );
}

// u5-l1: BST search token starts at 50 -> goes left to 30 -> resets and checks right to 70
function AnimFamilyTree() {
  const step = useStoryPhase(4, 1200, 1);
  const pos = [
    { x: 220, y: 46, txt: "Check 50" },
    { x: 122, y: 136, txt: "30 < 50 -> go Left" },
    { x: 220, y: 46, txt: "Check 50 again" },
    { x: 318, y: 136, txt: "70 > 50 -> go Right" },
  ][step];
  return (
    <AnimStage label="Looping BST animation stepping smaller values left and bigger values right" step={step} total={4} beatText={pos.txt}>
      <line x1="220" y1="54" x2="122" y2="126" stroke={step === 1 ? SC.blue : SC.line} strokeWidth="2.2" />
      <line x1="220" y1="54" x2="318" y2="126" stroke={step === 3 ? SC.accent : SC.line} strokeWidth="2.2" />
      <rect x="172" y="24" width="96" height="44" rx="10" fill={SC.paper} stroke={SC.ink} strokeWidth="2" />
      <text x="220" y="51" textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="600">Root 50</text>
      <rect x="66" y="114" width="112" height="46" rx="10" fill={step === 1 ? SC.blueSoft : SC.paper} stroke={SC.blue} strokeWidth="1.8" />
      <text x="122" y="142" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={FONT} fontWeight="600">Left: 30</text>
      <rect x="262" y="114" width="112" height="46" rx="10" fill={step === 3 ? SC.accentSoft : SC.paper} stroke={SC.accent} strokeWidth="1.8" />
      <text x="318" y="142" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={FONT} fontWeight="600">Right: 70</text>
      <motion.circle cx={220} cy={22} r="8" fill={SC.accent} initial={{ cx: 220, cy: 22 }} animate={{ cx: pos.x, cy: pos.y - 24 }} transition={STORY_TRANS} />
    </AnimStage>
  );
}

// u6-l1: Two friends stepping inward on sorted thrift rack ($2, $7, $11, $15) toward $9
function AnimThriftRack() {
  const step = useStoryPhase(3, 1300, 2);
  const rIdx = [3, 2, 1][step];
  const sums = ["$2 + $15 = $17 (too big -> R left)", "$2 + $11 = $13 (too big -> R left)", "$2 + $7 = $9 (exact budget match)"];
  const prices = ["$2", "$7", "$11", "$15"];
  const xs = [90, 164, 238, 312];
  return (
    <AnimStage label="Looping two-pointer animation stepping Friend R left until $2 plus $7 hits $9" step={step} total={3} beatText={sums[step]}>
      <line x1="54" y1="34" x2="386" y2="34" stroke={SC.ink} strokeWidth="3" strokeLinecap="round" />
      {prices.map((p, i) => {
        const hit = i === 0 || i === rIdx;
        const win = step === 2 && hit;
        return (
          <g key={p}>
            <rect
              x={xs[i]} y="54" width="44" height="58" rx="8"
              fill={win ? SC.greenSoft : hit ? SC.accentSoft : SC.paper}
              stroke={win ? SC.green : hit ? SC.accent : SC.ink}
              strokeWidth={hit ? 2 : 1.5}
            />
            <text x={xs[i] + 22} y="88" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="600">{p}</text>
          </g>
        );
      })}
      <motion.g initial={false} animate={{ x: xs[0] + 22 }} transition={STORY_TRANS}>
        <text x="0" y="138" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">L</text>
      </motion.g>
      <motion.g initial={false} animate={{ x: xs[rIdx] + 22 }} transition={STORY_TRANS}>
        <text x="0" y="138" textAnchor="middle" fill={SC.accent} fontSize="10.5" fontFamily={FONT} fontWeight="600">R</text>
      </motion.g>
      <text x="220" y="172" textAnchor="middle" fill={step === 2 ? SC.green : SC.muted} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        {step === 2 ? "Found $2 + $7 = $9 in one sweep" : "Target: $9"}
      </text>
    </AnimStage>
  );
}

// u6-l2: Orange 3-house cardboard frame physically slides right across 5 houses!
function AnimHouseFrame() {
  const step = useStoryPhase(3, 1300, 1);
  const vals = [3, 5, 2, 8, 1];
  const sums = [10, 15, 11];
  const frameX = [26, 104, 182][step];
  const outVal = step > 0 ? vals[step - 1] : 0;
  const outLabel = `-${outVal} out`;
  return (
    <AnimStage
      label="Looping sliding window animation moving a 3-house frame right across 5 houses"
      step={step}
      total={3}
      beatText={`Frame [${step}..${step + 2}] -> sum = ${sums[step]} ${step > 0 ? `(+${vals[step + 2]} in, ${outLabel})` : "(initial count)"}`}
    >
      <line x1="20" y1="150" x2="420" y2="150" stroke={SC.line} strokeWidth="2" />
      {vals.map((v, i) => {
        const inside = i >= step && i <= step + 2;
        const x = 34 + i * 78;
        return (
          <g key={i} opacity={inside ? 1 : 0.42}>
            <polygon points={`${x + 28},58 ${x + 2},82 ${x + 54},82`} fill={inside ? SC.amberSoft : SC.fill} stroke={SC.ink} strokeWidth="1.6" strokeLinejoin="round" />
            <rect x={x + 8} y="82" width="40" height="66" rx="3" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
            <text x={x + 28} y="120" textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="600">{v}</text>
          </g>
        );
      })}
      <motion.rect
        x={0} y="44" width="228" height="114" rx="10" fill="none" stroke={SC.accent} strokeWidth="2.8" strokeDasharray="7 4"
        initial={false}
        animate={{ x: frameX }}
        transition={{ duration: 0.55, ease: STORY_EASE }}
      />
      <text x="220" y="28" textAnchor="middle" fill={SC.accent} fontSize="11" fontFamily={MONO} fontWeight="600">
        Window Sum: {sums[step]}
      </text>
    </AnimStage>
  );
}

// u6-l3: Little car drives down the road illuminating odometer readings & subtraction 11 - 3 = 8
function AnimCarOdometer() {
  const step = useStoryPhase(4, 1200, 3);
  const stops = [
    { x: 54, name: "Home", mi: 0 },
    { x: 158, name: "Taco Stand", mi: 3 },
    { x: 266, name: "Bridge", mi: 9 },
    { x: 374, name: "Beach", mi: 11 },
  ];
  return (
    <AnimStage
      label="Looping car odometer animation driving from Home to Beach and subtracting two readings"
      step={step}
      total={4}
      beatText={step === 3 ? "Taco Stand -> Beach = 11 - 3 = 8 miles in 1 subtraction" : `Driving past ${stops[step].name} (odometer: ${stops[step].mi} mi)`}
    >
      <line x1="36" y1="88" x2="404" y2="88" stroke={SC.ink} strokeWidth="4" strokeLinecap="round" />
      <motion.line x1="158" y1="88" x2="374" y2="88" stroke={SC.accent} strokeWidth="4.5" animate={{ opacity: step === 3 ? 1 : 0.2 }} />
      {stops.map((s, i) => (
        <g key={s.name}>
          <circle cx={s.x} cy="88" r="8" fill={i <= step ? SC.accent : SC.paper} stroke={SC.ink} strokeWidth="1.8" />
          <text x={s.x} y="68" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">{s.name}</text>
          <text x={s.x} y="110" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>{s.mi} mi</text>
        </g>
      ))}
      <motion.rect x={0} y="36" width="28" height="14" rx="5" fill={SC.accent} initial={false} animate={{ x: stops[step].x - 14 }} transition={STORY_TRANS} />
      <rect x="114" y="130" width="212" height="42" rx="10" fill="#141415" />
      <text x="220" y="156" textAnchor="middle" fill="#EDEDED" fontSize="12" fontFamily={MONO} fontWeight="600">
        {step === 3 ? "11 − 3 = 8 mi (O(1))" : `Odometer: ${stops[step].mi} mi`}
      </text>
    </AnimStage>
  );
}

// u6-l4: Kadane walker drops negative -$3 baggage then lights up winning +4, -1, +2, +1 = 6 streak
function AnimBoardwalkBaggage() {
  const step = useStoryPhase(4, 1250, 3);
  const beats = [
    "Walking past early booths: pocket dips to -$4 debt",
    "Debt < 0 -> drop the -$4 baggage at the curb",
    "Start fresh at +$4 -> streak climbs",
    "Winning streak [+$4, -$1, +$2, +$1] = +$6",
  ];
  return (
    <AnimStage label="Looping Kadane animation dropping negative baggage before catching the winning streak" step={step} total={4} beatText={beats[step]}>
      <line x1="24" y1="142" x2="416" y2="142" stroke={SC.line} strokeWidth="2" />
      <motion.g animate={{ opacity: step >= 1 ? 0.3 : 1, y: step >= 1 ? 10 : 0 }} transition={STORY_TRANS}>
        <rect x="40" y="64" width="66" height="62" rx="10" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="73" y="94" textAnchor="middle" fill={SC.accent} fontSize="13" fontFamily={MONO} fontWeight="600">-$4</text>
        <text x="73" y="112" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>{step >= 1 ? "dropped" : "debt"}</text>
      </motion.g>
      {["+4", "-1", "+2", "+1"].map((v, i) => {
        const lit = step >= 2 && (step === 3 || i === 0);
        return (
          <g key={i}>
            <circle cx={176 + i * 62} cy="96" r="22" fill={lit ? SC.greenSoft : SC.paper} stroke={lit ? SC.green : SC.line} strokeWidth="1.8" />
            <text x={176 + i * 62} y="101" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="600">{v}</text>
          </g>
        );
      })}
      <text x="270" y="168" textAnchor="middle" fill={SC.green} fontSize="11" fontFamily={MONO} fontWeight="600">
        {step >= 3 ? "Best Streak = +6" : step === 2 ? "Fresh Start = +4" : "Check pocket..."}
      </text>
    </AnimStage>
  );
}

// u7-l1: Two lines taking turns stepping forward into one merged photo line
function AnimSchoolPhotoLines() {
  const step = useStoryPhase(4, 1150, 3);
  const picks = ["Compare fronts: 1 vs 2 -> pick 1", "Compare 4 vs 2 -> pick 2", "Compare 4 vs 5 -> pick 4", "Attach leftover 5 -> done [1, 2, 4, 5]"];
  const merged = ["1", "2", "4", "5"].slice(0, step + 1);
  return (
    <AnimStage label="Looping merge animation pulling the smaller front item from two sorted lines" step={step} total={4} beatText={picks[step]}>
      <text x="84" y="34" textAnchor="middle" fill={SC.blue} fontSize="10" fontFamily={FONT} fontWeight="600">Line 1: [1, 4]</text>
      {[{ v: "1", used: step >= 0 }, { v: "4", used: step >= 2 }].map((c, idx) => (
        <g key={c.v} opacity={c.used ? 0.3 : 1}>
          <rect x={44 + idx * 44} y="44" width="36" height="36" rx="7" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.6" />
          <text x={62 + idx * 44} y="67" textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="600">{c.v}</text>
        </g>
      ))}

      <text x="84" y="114" textAnchor="middle" fill={SC.amber} fontSize="10" fontFamily={FONT} fontWeight="600">Line 2: [2, 5]</text>
      {[{ v: "2", used: step >= 1 }, { v: "5", used: step >= 3 }].map((c, idx) => (
        <g key={c.v} opacity={c.used ? 0.3 : 1}>
          <rect x={44 + idx * 44} y="124" width="36" height="36" rx="7" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.6" />
          <text x={62 + idx * 44} y="147" textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="600">{c.v}</text>
        </g>
      ))}

      <rect x="170" y="42" width="242" height="106" rx="12" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.8" />
      <text x="291" y="64" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">Merged Sorted Line</text>
      {merged.map((v, i) => (
        <motion.g key={v} initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={STORY_TRANS}>
          <rect x={190 + i * 52} y="82" width="42" height="44" rx="8" fill={SC.paper} stroke={SC.green} strokeWidth="1.8" />
          <text x={211 + i * 52} y="109" textAnchor="middle" fill={SC.ink} fontSize="14" fontFamily={MONO} fontWeight="600">{v}</text>
        </motion.g>
      ))}
    </AnimStage>
  );
}

// u7-l2: Reversing arrows one by one after bookmarking nxt
function AnimCongaLine() {
  const step = useStoryPhase(4, 1200, 2);
  const beats = [
    "1. Start: Alice -> Bob -> Cara",
    "2. Bookmark nxt (Cara) BEFORE letting go",
    "3. Flip arrow: Bob now points backward <- Alice",
    "4. Advance pointers and repeat cleanly",
  ];
  const flipped = step >= 2;
  return (
    <AnimStage label="Looping linked list reversal bookmarking next before flipping each arrow backward" step={step} total={4} beatText={beats[step]}>
      {[
        { x: 76, n: "Alice", c: step === 3 ? SC.muted : SC.green },
        { x: 220, n: "Bob", c: SC.accent },
        { x: 364, n: "Cara", c: step === 3 ? SC.accent : SC.blue },
      ].map((d, idx) => (
        <g key={d.n}>
          <rect
            x={d.x - 42} y="74" width="84" height="48" rx="10"
            fill={step === 3 && idx === 2 ? SC.accentSoft : SC.paper}
            stroke={d.c}
            strokeWidth={step === 3 && idx >= 1 ? 2.4 : 2}
          />
          <text x={d.x} y="103" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={FONT} fontWeight="600">{d.n}</text>
        </g>
      ))}
      <motion.text x="148" y="104" textAnchor="middle" fill={flipped ? SC.accent : SC.muted} fontSize="20" fontFamily={MONO} fontWeight="600" animate={{ scale: flipped ? 1.2 : 1 }}>
        {flipped ? "←" : "→"}
      </motion.text>
      <text x="292" y="104" textAnchor="middle" fill={step === 3 ? SC.accent : SC.blue} fontSize="18" fontFamily={MONO} fontWeight={step === 3 ? "700" : "400"}>
        {step === 3 ? "←" : "→"}
      </text>
      <motion.g initial={false} animate={{ opacity: step >= 1 ? 1 : 0.25 }} transition={STORY_TRANS}>
        <rect x="326" y="42" width="76" height="22" rx="6" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.4" />
        <text x="364" y="57" textAnchor="middle" fill={SC.blue} fontSize="9.5" fontFamily={MONO} fontWeight="600">
          {step === 3 ? "cur = Cara" : "saved nxt"}
        </text>
      </motion.g>
    </AnimStage>
  );
}

// u7-l3: REAL ORBITING 1x Jogger and 2x Sprinter lapping each other on an oval track!
function AnimRunningTrack() {
  const step = useStoryPhase(8, 700, 4);
  const pt = (idx) => {
    const a = ((idx % 8) * Math.PI * 2) / 8 - Math.PI / 2;
    return { x: 220 + 116 * Math.cos(a), y: 94 + 46 * Math.sin(a) };
  };
  const tick = step === 0 ? 0 : step + 1;
  const slow = pt(tick);
  const fast = pt(tick * 2);
  const meet = step === 7;
  return (
    <AnimStage
      label="Looping Floyd cycle animation with 2x sprinter visibly lapping 1x jogger on a looped track"
      step={step}
      total={8}
      beatText={
        step === 0
          ? "Start together at top gate: Slow (+1) vs Fast (+2)"
          : meet
          ? "Shoulder tap: 2x sprinter lapped 1x jogger -> loop proven"
          : `Slow +1 step · Fast +2 steps (closing gap every turn)`
      }
    >
      <ellipse cx="220" cy="94" rx="116" ry="46" fill={SC.greenSoft} stroke={SC.accent} strokeWidth="2.4" />
      <ellipse cx="220" cy="94" rx="90" ry="26" fill={SC.paper} stroke={SC.line} strokeWidth="1.2" />
      <text x="220" y="98" textAnchor="middle" fill={meet ? SC.accent : SC.ink} fontSize="11" fontFamily={FONT} fontWeight="600">
        {meet ? "Loop confirmed" : step === 0 ? "Start Line" : "Looped Track"}
      </text>
      <motion.g initial={false} animate={{ x: slow.x, y: slow.y }} transition={{ duration: 0.55, ease: STORY_EASE }}>
        <circle r="12" fill={SC.paper} stroke={SC.blue} strokeWidth="2.2" />
        <text y="4" textAnchor="middle" fill={SC.blue} fontSize="9.5" fontFamily={MONO} fontWeight="600">1x</text>
      </motion.g>
      <motion.g initial={false} animate={{ x: fast.x, y: fast.y }} transition={{ duration: 0.55, ease: STORY_EASE }}>
        <circle r="12" fill={SC.accent} />
        <text y="4" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily={MONO} fontWeight="600">2x</text>
      </motion.g>
    </AnimStage>
  );
}

// u7-l4: Train measuring-tape scout sliding forward until hitting End
function AnimTrainTapeMeasure() {
  const step = useStoryPhase(3, 1300, 2);
  const shift = [0, 70, 140][step];
  return (
    <AnimStage
      label="Looping train animation keeping a fixed 3-car gap until scout reaches End"
      step={step}
      total={3}
      beatText={step === 2 ? "Scout hits End -> you stand right before Car 3 to unlink it" : "Sliding scout & follower forward with fixed gap"}
    >
      <line x1="20" y1="146" x2="420" y2="146" stroke={SC.line} strokeWidth="2.5" />
      {["Cone", "Car 1", "Car 2", "Car 3", "Car 4"].map((c, i) => (
        <g key={c}>
          <rect x={22 + i * 70} y="88" width="56" height="44" rx="7" fill={i === 3 ? SC.accentSoft : SC.paper} stroke={i === 3 ? SC.accent : SC.ink} strokeWidth="1.7" />
          <text x={50 + i * 70} y="114" textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">{c}</text>
        </g>
      ))}
      <text x="394" y="114" textAnchor="middle" fill={SC.green} fontSize="10" fontFamily={MONO} fontWeight="600">End</text>
      <motion.g animate={{ x: shift }} transition={STORY_TRANS}>
        <line x1="50" y1="46" x2="260" y2="46" stroke={SC.amber} strokeWidth="4" strokeLinecap="round" />
        <circle cx="50" cy="46" r="7" fill={SC.blue} />
        <circle cx="260" cy="46" r="7" fill={SC.green} />
        <text x="155" y="34" textAnchor="middle" fill={SC.amber} fontSize="9.5" fontFamily={FONT} fontWeight="600">Fixed gap</text>
      </motion.g>
    </AnimStage>
  );
}

// u8-l1: Treehouse traversal dot visiting Main -> Left -> Right
function AnimTreehouseVillage() {
  const step = useStoryPhase(3, 1150, 0);
  const huts = [
    { x: 220, y: 48, lbl: "Main Hub (1)" },
    { x: 114, y: 132, lbl: "Left Hut (2)" },
    { x: 326, y: 132, lbl: "Right Hut (3)" },
  ];
  return (
    <AnimStage label="Looping treehouse traversal animation pulsing Main, Left, and Right huts" step={step} total={3} beatText={`Visiting ${huts[step].lbl}`}>
      <line x1="220" y1="62" x2="114" y2="122" stroke={SC.amber} strokeWidth="2.2" strokeDasharray="4 3" />
      <line x1="220" y1="62" x2="326" y2="122" stroke={SC.amber} strokeWidth="2.2" strokeDasharray="4 3" />
      {huts.map((h, i) => (
        <g key={h.lbl}>
          <rect x={h.x - 52} y={h.y - 20} width="104" height="40" rx="9" fill={step === i ? SC.accentSoft : SC.paper} stroke={step === i ? SC.accent : SC.ink} strokeWidth={step === i ? 2.2 : 1.6} />
          <text x={h.x} y={h.y + 4} textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">{h.lbl}</text>
        </g>
      ))}
      <motion.circle cx={220} cy={20} r="7" fill={SC.accent} initial={{ cx: 220, cy: 20 }} animate={{ cx: huts[step].x, cy: huts[step].y - 28 }} transition={STORY_TRANS} />
    </AnimStage>
  );
}

// u8-l2: BST delete promoting 55 smoothly into open chair 50
function AnimOfficePromotion() {
  const step = useStoryPhase(3, 1300, 2);
  const beats = ["1. Manager 50 leaves an open chair", "2. Find leftmost node on right side (55)", "3. Promote 55 cleanly — sorted rule preserved"];
  return (
    <AnimStage label="Looping BST deletion animation promoting 55 up into chair 50" step={step} total={3} beatText={beats[step]}>
      <line x1="220" y1="62" x2="124" y2="114" stroke={SC.line} strokeWidth="1.8" />
      <line x1="220" y1="62" x2="316" y2="114" stroke={SC.line} strokeWidth="1.8" />
      <line x1="316" y1="138" x2="264" y2="160" stroke={SC.green} strokeWidth="1.8" />
      <rect x="166" y="22" width="108" height="40" rx="9" fill={step === 2 ? SC.greenSoft : SC.accentSoft} stroke={step === 2 ? SC.green : SC.accent} strokeWidth="1.8" strokeDasharray={step === 2 ? "none" : "4 3"} />
      <text x="220" y="46" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO} fontWeight="600">{step === 2 ? "Chair: 55" : "Open Chair"}</text>
      <rect x="82" y="106" width="84" height="34" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
      <text x="124" y="127" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO}>Left 30</text>
      <rect x="274" y="106" width="84" height="34" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
      <text x="316" y="127" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO}>Right 70</text>
      <motion.g initial={false} animate={{ x: step === 2 ? -44 : 0, y: step === 2 ? -124 : 0, opacity: step === 2 ? 0 : 1 }} transition={{ duration: 0.65, ease: STORY_EASE }}>
        <rect x="216" y="148" width="96" height="30" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth={step === 1 ? 2.6 : 1.6} />
        <text x="264" y="167" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={MONO} fontWeight="600">
          {step === 1 ? "Pick 55 ↑" : "Next: 55"}
        </text>
      </motion.g>
    </AnimStage>
  );
}

// u8-l3: AVL tree physically rotating from leaning stick (10->20->30) into level balanced mobile!
function AnimHangingMobile() {
  const step = useStoryPhase(2, 1600, 1);
  const balanced = step === 1;
  return (
    <AnimStage label="Looping AVL rotation swinging leaning 10-20-30 stick into balanced tree with 20 on top" step={step} total={2} beatText={balanced ? "Balanced: 20 swings to top -> height shrinks to O(log n)" : "Tipping right (10 -> 20 -> 30) · Balance Factor = -2"}>
      <motion.line x1={170} y1={48} x2={220} y2={96} stroke={balanced ? SC.green : SC.accent} strokeWidth="2" initial={{ x1: 170, y1: 48, x2: 220, y2: 96 }} animate={{ x1: balanced ? 220 : 170, y1: balanced ? 56 : 48, x2: balanced ? 140 : 220, y2: balanced ? 128 : 96 }} transition={STORY_TRANS} />
      <motion.line x1={220} y1={96} x2={270} y2={144} stroke={balanced ? SC.green : SC.accent} strokeWidth="2" initial={{ x1: 220, y1: 96, x2: 270, y2: 144 }} animate={{ x1: balanced ? 220 : 220, y1: balanced ? 56 : 96, x2: balanced ? 300 : 270, y2: balanced ? 128 : 144 }} transition={STORY_TRANS} />
      {[
        { v: "10", x: balanced ? 140 : 170, y: balanced ? 128 : 48 },
        { v: "20", x: 220, y: balanced ? 56 : 96 },
        { v: "30", x: balanced ? 300 : 270, y: balanced ? 128 : 144 },
      ].map((n) => (
        <motion.g key={n.v} initial={false} animate={{ x: n.x, y: n.y }} transition={{ duration: 0.65, ease: STORY_EASE }}>
          <circle r="18" fill={n.v === "20" && balanced ? SC.greenSoft : SC.paper} stroke={balanced ? SC.green : SC.accent} strokeWidth="2" />
          <text y="5" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO} fontWeight="600">{n.v}</text>
        </motion.g>
      ))}
    </AnimStage>
  );
}

// u8-l4: Urgent ER patient 95 bubbles up past 80 and 90 to #1 Top slot
function AnimErTriage() {
  const step = useStoryPhase(3, 1300, 2);
  const y95 = [128, 82, 36][step];
  const y80 = [82, 128, 128][step];
  const y90 = [36, 36, 82][step];
  return (
    <AnimStage label="Looping Max-Heap bubble-up animation moving urgent priority 95 past 80 and 90 to top of ER board" step={step} total={3} beatText={step === 0 ? "Urgent 95 arrives at bottom slot" : step === 1 ? "95 > 80 -> swaps up one rank" : "95 > 90 -> takes #1 Top slot in O(log n)"}>
      <rect x="96" y="16" width="248" height="164" rx="14" fill={SC.paper} stroke={SC.ink} strokeWidth="1.8" />
      <motion.g initial={false} animate={{ y: y90 }} transition={STORY_TRANS}>
        <rect x="116" y="0" width="208" height="36" rx="8" fill={SC.fill} stroke={SC.line} strokeWidth="1.5" />
        <text x="220" y="22" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO}>Priority 90</text>
      </motion.g>
      <motion.g initial={false} animate={{ y: y80 }} transition={STORY_TRANS}>
        <rect x="116" y="0" width="208" height="36" rx="8" fill={SC.fill} stroke={SC.line} strokeWidth="1.5" />
        <text x="220" y="22" textAnchor="middle" fill={SC.muted} fontSize="11" fontFamily={MONO}>Priority 80</text>
      </motion.g>
      <motion.g initial={false} animate={{ y: y95 }} transition={STORY_TRANS}>
        <rect x="116" y="0" width="208" height="36" rx="8" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="2" />
        <text x="220" y="22" textAnchor="middle" fill={SC.accent} fontSize="11" fontFamily={MONO} fontWeight="600">New Urgent: 95</text>
      </motion.g>
    </AnimStage>
  );
}

// u9-l1: Coat ticket 14 (14 % 4 = 2) hits busy hook #2 and probes +1 to open hook #3
function AnimCoatCheck() {
  const step = useStoryPhase(3, 1250, 2);
  const ticketX = [266, 266, 358][step];
  const ticketY = [24, 78, 78][step];
  return (
    <AnimStage label="Looping hash collision animation probing ticket 14 from busy hook 2 to open hook 3" step={step} total={3} beatText={step === 0 ? "Ticket 14 % 4 = 2 -> aims straight for Hook #2" : step === 1 ? "Collision: Hook #2 is already taken" : "Linear probe +1 -> hangs safely on Hook #3"}>
      <rect x="28" y="42" width="384" height="14" rx="5" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.5" />
      {["#0", "#1", "#2 (Taken)", "#3 (Open)"].map((h, i) => (
        <g key={h}>
          <rect x={44 + i * 92} y="74" width="76" height="72" rx="9" fill={i === 2 ? SC.accentSoft : i === 3 && step === 2 ? SC.greenSoft : SC.paper} stroke={i === 2 ? SC.accent : i === 3 && step === 2 ? SC.green : SC.line} strokeWidth="1.6" />
          <text x={82 + i * 92} y="114" textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">{h}</text>
        </g>
      ))}
      <motion.g initial={false} animate={{ x: ticketX, y: ticketY }} transition={STORY_TRANS}>
        <circle r="11" fill={step === 2 ? SC.green : SC.accent} />
        <text y="4" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontFamily={MONO} fontWeight="600">14</text>
      </motion.g>
    </AnimStage>
  );
}

// u9-l2: Scanning mostly empty Matrix vs jumping directly to Pocket List neighbors
function AnimAirlineGridVsCard() {
  const step = useStoryPhase(4, 900, 2);
  return (
    <AnimStage label="Looping comparison between scanning a mostly-empty adjacency matrix vs reading an adjacency list" step={step} total={4} beatText="Matrix wastes space on 'no road' squares; List stores only real neighbors">
      <rect x="22" y="18" width="176" height="160" rx="12" fill={SC.fill} stroke={SC.line} strokeWidth="1.6" />
      <text x="110" y="38" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={FONT} fontWeight="600">Wall Grid O(V²)</text>
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 4 }).map((__, c) => {
          const scan = r === step;
          const lit = (r === 0 && c === 2) || (r === 2 && c === 3);
          return <rect key={`${r}-${c}`} x={54 + c * 28} y={54 + r * 24} width="22" height="18" rx="3" fill={lit ? SC.accent : scan ? SC.amberSoft : SC.paper} stroke={SC.line} strokeWidth="1" />;
        })
      )}
      <rect x="238" y="18" width="180" height="160" rx="12" fill={SC.paper} stroke={SC.green} strokeWidth="1.8" />
      <text x="328" y="38" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">Pocket List O(V+E)</text>
      {["Austin -> Dallas, Denver", "Dallas -> Austin, Miami", "Miami -> Dallas"].map((row, i) => (
        <rect key={row} x="252" y={54 + i * 32} width="152" height="24" rx="6" fill={step % 3 === i ? SC.greenSoft : SC.fill} />
      ))}
      {["Austin -> Dallas, Denver", "Dallas -> Austin, Miami", "Miami -> Dallas"].map((row, i) => (
        <text key={row} x="328" y={70 + i * 32} textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={MONO}>{row}</text>
      ))}
    </AnimStage>
  );
}

// u10-l1: Expanding coffee rings (BFS) vs deepening maze path (DFS)
function AnimCoffeeVsMaze() {
  const step = useStoryPhase(4, 1000, 2);
  const ringR = [14, 28, 42, 54][step];
  const dfsPts = ["274,56 274,88", "274,56 274,128 314,128", "274,56 274,128 314,128 314,68 362,68", "274,56 274,128 314,128 314,68 362,68 362,126"][step];
  return (
    <AnimStage label="Looping BFS expanding coffee rings beside DFS sprinting deep into a corn maze" step={step} total={4} beatText={`Step ${step + 1}: BFS expands ring ${step + 1} · DFS pushes deeper down 1 hallway`}>
      <rect x="20" y="16" width="188" height="164" rx="12" fill={SC.paper} stroke={SC.blue} strokeWidth="1.8" />
      <text x="114" y="36" textAnchor="middle" fill={SC.blue} fontSize="10.5" fontFamily={FONT} fontWeight="600">BFS · Coffee Ripples</text>
      <motion.circle cx="114" cy="100" r={14} fill={SC.blueSoft} stroke={SC.blue} strokeWidth="2" initial={{ r: 14 }} animate={{ r: ringR }} transition={STORY_TRANS} />
      <circle cx="114" cy="100" r="8" fill={SC.blue} />
      <text x="114" y="166" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Ring by ring (fewest hops)</text>

      <rect x="228" y="16" width="192" height="164" rx="12" fill={SC.paper} stroke={SC.accent} strokeWidth="1.8" />
      <text x="324" y="36" textAnchor="middle" fill={SC.accent} fontSize="10.5" fontFamily={FONT} fontWeight="600">DFS · Maze Sprinter</text>
      <rect x="260" y="50" width="128" height="92" rx="8" fill={SC.fill} stroke={SC.green} strokeWidth="1.6" />
      <polyline points={dfsPts} fill="none" stroke={SC.accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <text x="324" y="166" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>Commits deep until dead end</text>
    </AnimStage>
  );
}

// u10-l2: GPS dot gliding Home -> Midtown (3m) -> Beach (7m) while negative cashback flashes
function AnimGpsTolls() {
  const step = useStoryPhase(3, 1200, 2);
  const pos = [{ x: 66, y: 94 }, { x: 226, y: 62 }, { x: 372, y: 94 }][step];
  return (
    <AnimStage label="Looping GPS animation traveling 3 min plus 4 min highway while negative cashback road warns" step={step} total={3} beatText={step === 0 ? "Start at Home (0 min)" : step === 1 ? "Lock Midtown (3 min)" : "Arrive Beach (7 min) · Negative tolls require Bellman-Ford"}>
      <path d="M 66 94 Q 146 38 226 62" fill="none" stroke={SC.green} strokeWidth="2.6" />
      <path d="M 226 62 Q 306 54 372 94" fill="none" stroke={SC.green} strokeWidth="2.6" />
      <path d="M 66 94 Q 176 154 372 94" fill="none" stroke={SC.accent} strokeWidth="2" strokeDasharray="5 4" />
      {[{ x: 66, y: 94, l: "Home" }, { x: 226, y: 62, l: "Mid 3m" }, { x: 372, y: 94, l: "Beach 7m" }].map((t) => (
        <g key={t.l}>
          <circle cx={t.x} cy={t.y} r="20" fill={SC.paper} stroke={SC.ink} strokeWidth="1.7" />
          <text x={t.x} y={t.y + 4} textAnchor="middle" fill={SC.ink} fontSize="8.8" fontFamily={FONT} fontWeight="600">{t.l}</text>
        </g>
      ))}
      <motion.circle cx={66} cy={70} r="8" fill={SC.green} initial={{ cx: 66, cy: 70 }} animate={{ cx: pos.x, cy: pos.y - 24 }} transition={STORY_TRANS} />
      <text x="220" y="156" textAnchor="middle" fill={SC.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">-$5 negative toll breaks Dijkstra</text>
    </AnimStage>
  );
}

// u10-l3: Cheapest cables ($2 -> $2 -> $3 -> $4) lighting up one by one across 5 cabins while $9 loop is skipped!
function AnimMountainCabins() {
  const step = useStoryPhase(5, 1050, 4);
  const cabins = [{ x: 58, y: 82 }, { x: 158, y: 36 }, { x: 266, y: 42 }, { x: 186, y: 124 }, { x: 358, y: 106 }];
  const cables = [[0, 1, "$2"], [1, 3, "$2"], [1, 2, "$3"], [2, 4, "$4"]];
  return (
    <AnimStage label="Looping Kruskal MST animation adding cheapest cables one by one and skipping the $9 loop" step={step} total={5} beatText={step < 4 ? `Buy cable #${step + 1} (${cables[step][2]})` : "Skip $9 loop -> all 5 cabins connected for $11 total"}>
      <line x1="204" y1="138" x2="372" y2="120" stroke={SC.line} strokeWidth="1.8" strokeDasharray="4 4" />
      <text x="292" y="148" textAnchor="middle" fill={step === 4 ? SC.accent : SC.muted} fontSize="9.5" fontFamily={FONT} fontWeight="600">$9 skipped (loop)</text>
      {cables.map(([i, j, cost], idx) => {
        const a = cabins[i], b = cabins[j];
        const on = idx <= step;
        return (
          <g key={idx} opacity={on ? 1 : 0.2}>
            <line x1={a.x + 18} y1={a.y + 18} x2={b.x + 18} y2={b.y + 18} stroke={SC.accent} strokeWidth="2.6" />
            <text x={(a.x + b.x) / 2 + 18} y={(a.y + b.y) / 2 + 12} textAnchor="middle" fill={SC.accent} fontSize="10" fontFamily={MONO} fontWeight="600">{cost}</text>
          </g>
        );
      })}
      {cabins.map((c, idx) => (
        <polygon key={idx} points={`${c.x + 18},${c.y} ${c.x},${c.y + 28} ${c.x + 36},${c.y + 28}`} fill={SC.paper} stroke={SC.ink} strokeWidth="1.8" strokeLinejoin="round" />
      ))}
    </AnimStage>
  );
}

// u2-l0: Dynamic vector doubles capacity 2 -> 4 when full
function AnimVectorDouble() {
  const step = useStoryPhase(3, 1300, 2);
  const beats = [
    "Vector [10, 20] fits cleanly in 2 contiguous lockers",
    "push_back(30) arrives — 2 lockers are full!",
    "Doubles capacity to 4 lockers -> v[2] = 30 jumps in O(1)",
  ];
  const slots = step < 2 ? ["10", "20"] : ["10", "20", "30", "free"];
  return (
    <AnimStage label="Vector capacity doubling from 2 slots to 4 contiguous slots" step={step} total={3} beatText={beats[step]}>
      {slots.map((val, i) => {
        const w = 68;
        const startX = step < 2 ? 152 : 76;
        const x = startX + i * 74;
        const highlight = step === 2 && i === 2;
        return (
          <g key={`${slots.length}-${i}`}>
            <rect x={x} y="56" width={w} height="66" rx="8" fill={highlight ? SC.accentSoft : val === "free" ? SC.fill : SC.paper} stroke={highlight ? SC.accent : SC.ink} strokeWidth={highlight ? 2.2 : 1.6} strokeDasharray={val === "free" ? "4 3" : undefined} />
            <text x={x + w / 2} y="94" textAnchor="middle" fill={val === "free" ? SC.muted : SC.ink} fontSize="13" fontFamily={MONO} fontWeight="600">{val}</text>
            <text x={x + w / 2} y="140" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={MONO}>v[{i}]</text>
          </g>
        );
      })}
      <text x="220" y="34" textAnchor="middle" fill={step === 1 ? SC.accent : SC.muted} fontSize="11" fontFamily={MONO} fontWeight="600">
        {step === 0 ? "size = 2, capacity = 2" : step === 1 ? "Full -> allocate 2x row (cap 4)" : "size = 3, capacity = 4"}
      </text>
    </AnimStage>
  );
}

// u4-l3: Deque two-door subway car (front + back push/pop in O(1))
function AnimTwoDoorSubway() {
  const step = useStoryPhase(3, 1300, 1);
  const cars = [
    ["10", "20"],
    ["5", "10", "20"],
    ["5", "10", "20", "30"],
  ][step];
  const beats = [
    "Subway car starts with [10, 20]",
    "Front door opens: push_front(5) -> [5, 10, 20]",
    "Back door opens: push_back(30) -> [5, 10, 20, 30]",
  ];
  return (
    <AnimStage label="Double-ended deque adding items at both front and back doors" step={step} total={3} beatText={beats[step]}>
      <rect x="64" y="54" width="312" height="74" rx="14" fill={SC.fill} stroke={SC.ink} strokeWidth="2" />
      <text x="92" y="42" textAnchor="middle" fill={step === 1 ? SC.blue : SC.muted} fontSize="10" fontFamily={MONO} fontWeight="600">FRONT</text>
      <text x="348" y="42" textAnchor="middle" fill={step === 2 ? SC.green : SC.muted} fontSize="10" fontFamily={MONO} fontWeight="600">BACK</text>
      {cars.map((v, i) => {
        const x = 92 + i * 68;
        const isNew = (step === 1 && i === 0) || (step === 2 && i === cars.length - 1);
        return (
          <g key={`${i}-${v}`}>
            <rect x={x} y="69" width="54" height="44" rx="8" fill={isNew ? SC.accentSoft : SC.paper} stroke={isNew ? SC.accent : SC.ink} strokeWidth={isNew ? 2 : 1.5} />
            <text x={x + 27} y="96" textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="600">{v}</text>
          </g>
        );
      })}
      <text x="220" y="154" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={FONT}>Both ends open in O(1)</text>
    </AnimStage>
  );
}

// u9-l1b: Hash Set VIP check-in scanner
function AnimVipWristbands() {
  const step = useStoryPhase(3, 1250, 2);
  const beats = [
    "Guest #42 arrives -> seen.count(42) is 0 (new!)",
    "Stamp #42 into unordered_set seen -> {42}",
    "Guest #42 returns -> seen.count(42) == 1 in O(1)!",
  ];
  return (
    <AnimStage label="Hash set O(1) membership badge animation" step={step} total={3} beatText={beats[step]}>
      <rect x="70" y="52" width="110" height="72" rx="12" fill={step === 2 ? SC.amberSoft : SC.paper} stroke={step === 2 ? SC.amber : SC.ink} strokeWidth="2" />
      <text x="125" y="84" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={FONT} fontWeight="600">Guest Ticket</text>
      <text x="125" y="106" textAnchor="middle" fill={SC.accent} fontSize="15" fontFamily={MONO} fontWeight="600">#42</text>
      <line x1="186" y1="88" x2="254" y2="88" stroke={SC.accent} strokeWidth="2.4" />
      <rect x="260" y="44" width="122" height="88" rx="12" fill={step >= 1 ? SC.greenSoft : SC.fill} stroke={step >= 1 ? SC.green : SC.ink} strokeWidth="2" />
      <text x="321" y="72" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={MONO} fontWeight="600">seen set</text>
      <text x="321" y="102" textAnchor="middle" fill={step >= 1 ? SC.green : SC.muted} fontSize="13" fontFamily={MONO} fontWeight="600">
        {step === 0 ? "{ }" : "{ 42 }"}
      </text>
    </AnimStage>
  );
}

// u11-l1: Shared-letter Trie spellbook ("cat" and "car")
function AnimSpellbookTrie() {
  const step = useStoryPhase(3, 1250, 2);
  const beats = [
    "Walk shared prefix: c -> a",
    "Word 1 adds leaf 't' -> c-a-t",
    "Word 2 reuses c->a and branches 'r' -> c-a-r",
  ];
  const nodes = [
    { x: 110, y: 88, ch: "c", on: true },
    { x: 210, y: 88, ch: "a", on: true },
    { x: 320, y: 52, ch: "t", on: step >= 1 },
    { x: 320, y: 126, ch: "r", on: step >= 2 },
  ];
  return (
    <AnimStage label="Trie sharing letter paths c and a between cat and car" step={step} total={3} beatText={beats[step]}>
      <line x1="110" y1="88" x2="210" y2="88" stroke={SC.accent} strokeWidth="2.5" />
      <line x1="210" y1="88" x2="320" y2="52" stroke={step >= 1 ? SC.green : SC.line} strokeWidth="2.4" />
      <line x1="210" y1="88" x2="320" y2="126" stroke={step >= 2 ? SC.blue : SC.line} strokeWidth="2.4" />
      {nodes.map((n) => (
        <g key={n.ch} opacity={n.on ? 1 : 0.25}>
          <circle cx={n.x} cy={n.y} r="20" fill={SC.paper} stroke={SC.ink} strokeWidth="2" />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fill={SC.ink} fontSize="14" fontFamily={MONO} fontWeight="600">{n.ch}</text>
        </g>
      ))}
    </AnimStage>
  );
}

// u11-l2: Disjoint Set party cliques & path compression
function AnimCliqueLeader() {
  const step = useStoryPhase(3, 1300, 2);
  const beats = [
    "Team 1 (0, 1) and Team 2 (2, 3) start separate",
    "Handshake unite(1, 2) merges all four nodes",
    "find(3) compresses chain straight to leader 0",
  ];
  return (
    <AnimStage label="Disjoint set union and path compression" step={step} total={3} beatText={beats[step]}>
      {step >= 1 && <line x1="170" y1="88" x2="270" y2="88" stroke={SC.accent} strokeWidth="2.4" strokeDasharray="5 3" />}
      {step === 2 && <path d="M 350 70 Q 220 18 90 70" fill="none" stroke={SC.green} strokeWidth="2.6" />}
      {[
        { x: 90, id: "0*", boss: true },
        { x: 170, id: "1" },
        { x: 270, id: "2" },
        { x: 350, id: "3" },
      ].map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy="92" r="21" fill={n.boss ? SC.greenSoft : SC.paper} stroke={n.boss ? SC.green : SC.ink} strokeWidth="2" />
          <text x={n.x} y="97" textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="600">{n.id}</text>
        </g>
      ))}
    </AnimStage>
  );
}

// u11-l3: Bloom Filter bit-switch checklist
function AnimBouncerBits() {
  const step = useStoryPhase(3, 1300, 2);
  const bits = step === 0 ? [0, 0, 0, 0, 0, 0] : [0, 1, 0, 0, 1, 0];
  const beats = [
    "6 bit switches start at 0",
    "add('cat') flips slots 1 and 4 ON",
    "Check 'dog' -> probes slot 2 (0) -> Definitely NOT seen!",
  ];
  return (
    <AnimStage label="Bloom filter bit array showing instant negative lookup" step={step} total={3} beatText={beats[step]}>
      {bits.map((b, i) => {
        const x = 62 + i * 54;
        const probeMiss = step === 2 && i === 2;
        return (
          <g key={i}>
            <rect x={x} y="66" width="44" height="50" rx="8" fill={probeMiss ? SC.amberSoft : b ? SC.greenSoft : SC.paper} stroke={probeMiss ? SC.accent : b ? SC.green : SC.ink} strokeWidth="2" />
            <text x={x + 22} y="97" textAnchor="middle" fill={SC.ink} fontSize="15" fontFamily={MONO} fontWeight="600">{b}</text>
            <text x={x + 22} y="134" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={MONO}>[{i}]</text>
          </g>
        );
      })}
      <text x="220" y="38" textAnchor="middle" fill={step === 2 ? SC.accent : SC.muted} fontSize="11" fontFamily={FONT} fontWeight="600">
        {step === 2 ? "Slot [2] is 0 -> Safe skip (0% false negatives)" : "Compact bit checklist"}
      </text>
    </AnimStage>
  );
}

// u11-l4: 2-slot LRU Workbench (move hit to front, evict oldest back)
function AnimLruWorkbench() {
  const step = useStoryPhase(3, 1300, 2);
  const slots = [["A", "B"], ["B", "A"], ["C", "B"]][step];
  const beats = [
    "Full 2-slot desk: [A] freshest, [B] oldest",
    "Touch B -> move B straight to front: [B, A]",
    "New C arrives -> kick oldest [A] off back: [C, B]",
  ];
  return (
    <AnimStage label="LRU cache reordering freshest item to front and evicting oldest back" step={step} total={3} beatText={beats[step]}>
      <text x="160" y="46" textAnchor="middle" fill={SC.green} fontSize="10" fontFamily={MONO} fontWeight="600">FRESH FRONT</text>
      <text x="280" y="46" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={MONO} fontWeight="600">OLDEST BACK</text>
      {slots.map((lbl, i) => {
        const x = 118 + i * 120;
        return (
          <g key={`${step}-${i}`}>
            <rect x={x} y="64" width="84" height="58" rx="10" fill={i === 0 ? SC.greenSoft : SC.paper} stroke={i === 0 ? SC.green : SC.ink} strokeWidth="2" />
            <text x={x + 42} y="99" textAnchor="middle" fill={SC.ink} fontSize="16" fontFamily={MONO} fontWeight="600">{lbl}</text>
          </g>
        );
      })}
      <text x="220" y="152" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={FONT}>HashMap O(1) lookup + Doubly List O(1) reorder</text>
    </AnimStage>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SEM 3 SPRINT 2 · DSA II (Case #148) — Weighted Edit Distance Code Labs
   ═══════════════════════════════════════════════════════════════════ */

// s2-dsa2-u2-code: Fill the weighted grid for "cat" -> "cut" with (ins=1, del=1, sub=5)
function AnimWeightedFlip() {
  const step = useStoryPhase(4, 1500, 3);
  const grid = [
    [0, 1, 2, 3],
    [1, 0, 1, 2],
    [2, 1, 2, 3],
    [3, 2, 3, 2],
  ];
  const rowLbl = ["\"\"", "c", "a", "t"];
  const colLbl = ["\"\"", "c", "u", "t"];
  const path = new Set(["0-0", "1-1", "2-1", "2-2", "3-3"]);
  const shown = (i, j) => i === 0 || j === 0 || (step >= 1 && i === 1) || step >= 2;
  const beats = [
    "Borders first: row 0 = j × ins, column 0 = i × del",
    "Row 'c': each cell = min(diagonal, up + del, left + ins)",
    "Rows 'a' and 't' filled the same way, one cell at a time",
    "dp[3][3] = 2: SUB costs 5, so delete 'a' + insert 'u' is cheaper",
  ];
  const cw = 36;
  const ch = 28;
  const gx = 66;
  const gy = 40;
  return (
    <AnimStage label="Weighted edit distance grid for cat to cut with substitution cost 5" step={step} total={4} beatText={beats[step]}>
      {colLbl.map((c, j) => (
        <text key={`c${j}`} x={gx + j * cw + cw / 2} y={gy - 10} textAnchor="middle" fill={SC.muted} fontSize="11" fontFamily={MONO} fontWeight="600">{c}</text>
      ))}
      {rowLbl.map((r, i) => (
        <text key={`r${i}`} x={gx - 14} y={gy + i * ch + ch / 2 + 4} textAnchor="middle" fill={SC.muted} fontSize="11" fontFamily={MONO} fontWeight="600">{r}</text>
      ))}
      {grid.map((row, i) =>
        row.map((v, j) => {
          const on = shown(i, j);
          const onPath = step === 3 && path.has(`${i}-${j}`);
          const isAns = i === 3 && j === 3 && step === 3;
          const border = i === 0 || j === 0;
          return (
            <g key={`${i}-${j}`}>
              <rect
                x={gx + j * cw}
                y={gy + i * ch}
                width={cw - 3}
                height={ch - 3}
                rx="5"
                fill={isAns ? SC.greenSoft : onPath ? SC.accentSoft : border && on ? SC.fill : SC.paper}
                stroke={isAns ? SC.green : onPath ? SC.accent : SC.line}
                strokeWidth={onPath || isAns ? 2 : 1.2}
              />
              {on && (
                <text x={gx + j * cw + (cw - 3) / 2} y={gy + i * ch + ch / 2 + 3} textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="600">{v}</text>
              )}
            </g>
          );
        })
      )}
      <rect x="236" y="34" width="180" height="26" rx="7" fill={SC.fill} stroke={SC.line} strokeWidth="1.2" />
      <text x="326" y="51" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO} fontWeight="600">ins=1  del=1  sub=5</text>
      <text x="326" y="84" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={MONO}>diag: match 0 / sub 5</text>
      <text x="326" y="102" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={MONO}>up: + delCost</text>
      <text x="326" y="120" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={MONO}>left: + insCost</text>
      <text x="326" y="150" textAnchor="middle" fill={step === 3 ? SC.green : SC.muted} fontSize="12" fontFamily={FONT} fontWeight="600">
        {step === 3 ? "Answer = 2 (not 1)" : "Answer lives at dp[m][n]"}
      </text>
    </AnimStage>
  );
}

// s2-dsa2-u3-code: Flip "AB" -> "ABCD" into "ABCD" -> "AB" and swap ins/del prices with it
function AnimTwoRowSwap() {
  const step = useStoryPhase(4, 1550, 2);
  const flipped = step >= 1;
  const bug = step === 3;
  const beats = [
    "a = \"AB\" is shorter than b = \"ABCD\": rows would be 5 cells wide",
    "Flip to \"ABCD\" -> \"AB\" AND swap costs: ins 1 <-> del 4",
    "Keep only prev + cur, swap(prev, cur) after each row: answer 2",
    "Bug: flip strings but keep ins=1, del=4 -> answer 8, wrong",
  ];
  const insV = flipped && !bug ? 4 : 1;
  const delV = flipped && !bug ? 1 : 4;
  return (
    <AnimStage label="Space optimized edit distance flipping strings and swapping insert and delete costs" step={step} total={4} beatText={beats[step]}>
      <text x="40" y="40" fill={SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">a</text>
      <text x="40" y="70" fill={SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">b</text>
      <text x="60" y="40" fill={SC.ink} fontSize="15" fontFamily={MONO} fontWeight="600">{flipped ? "\"ABCD\"" : "\"AB\""}</text>
      <text x="60" y="70" fill={SC.ink} fontSize="15" fontFamily={MONO} fontWeight="600">{flipped ? "\"AB\"" : "\"ABCD\""}</text>
      <rect x="170" y="24" width="84" height="26" rx="7" fill={bug ? SC.amberSoft : flipped ? SC.greenSoft : SC.fill} stroke={bug ? SC.accent : flipped ? SC.green : SC.line} strokeWidth="1.5" />
      <text x="212" y="41" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO} fontWeight="600">ins={insV}</text>
      <rect x="170" y="56" width="84" height="26" rx="7" fill={bug ? SC.amberSoft : flipped ? SC.greenSoft : SC.fill} stroke={bug ? SC.accent : flipped ? SC.green : SC.line} strokeWidth="1.5" />
      <text x="212" y="73" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={MONO} fontWeight="600">del={delV}</text>
      <text x="340" y="41" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={MONO}>sub=10</text>
      <text x="340" y="73" textAnchor="middle" fill={bug ? SC.accent : flipped ? SC.green : SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">
        {bug ? "twoRowDP(b, a, ins, del)" : flipped ? "twoRowDP(b, a, del, ins)" : "m=2 < n=4"}
      </text>
      {step >= 2 && (
        <g>
          <text x="40" y="118" fill={SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">prev</text>
          <text x="40" y="152" fill={SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">cur</text>
          {(bug ? [[12, 8, 4], [16, 12, 8]] : [[3, 2, 1], [4, 3, 2]]).map((row, r) =>
            row.map((v, k) => {
              const last = r === 1 && k === 2;
              return (
                <g key={`${r}-${k}`}>
                  <rect x={110 + k * 46} y={100 + r * 34} width="40" height="26" rx="6" fill={last ? (bug ? SC.amberSoft : SC.greenSoft) : SC.paper} stroke={last ? (bug ? SC.accent : SC.green) : SC.line} strokeWidth={last ? 2 : 1.2} />
                  <text x={130 + k * 46} y={117 + r * 34} textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="600">{v}</text>
                </g>
              );
            })
          )}
          <path d="M 262 113 C 282 113 282 147 262 147" fill="none" stroke={SC.blue} strokeWidth="1.8" />
          <text x="290" y="134" fill={SC.blue} fontSize="10.5" fontFamily={MONO} fontWeight="600">swap()</text>
          <text x="356" y="134" textAnchor="middle" fill={bug ? SC.accent : SC.green} fontSize="13" fontFamily={FONT} fontWeight="700">{bug ? "= 8 ✗" : "= 2 ✓"}</text>
        </g>
      )}
    </AnimStage>
  );
}

// s2-dsa2-u3-debug: replayOk on "cat" -> "cut" with M c, D a, I u, M t: pos walks a, result grows
function AnimReplayCursor() {
  const step = useStoryPhase(5, 1500, 4);
  const states = [
    { pos: 0, result: "", op: "start", cost: 0 },
    { pos: 1, result: "c", op: "M  c -> c", cost: 0 },
    { pos: 2, result: "c", op: "D  a -> -", cost: 1 },
    { pos: 2, result: "cu", op: "I  - -> u", cost: 2 },
    { pos: 3, result: "cut", op: "M  t -> t", cost: 2 },
  ];
  const st = states[step];
  const beats = [
    "a = \"cat\", pos = 0, result = \"\"",
    "M: a[0] is 'c', so pos moves to 1 and 'c' goes into result",
    "D: a[1] is 'a', pos moves to 2, nothing is written (bug: writing '-')",
    "I: uses no letter of a, so pos stays at 2, 'u' goes into result",
    "M: pos reaches 3 = a.size(), result == \"cut\", price 2 = cost: PASS",
  ];
  const bx = 130;
  const bw = 46;
  const a = ["c", "a", "t"];
  return (
    <AnimStage label="replayOk walking pos through cat and building result cut" step={step} total={5} beatText={beats[step]}>
      <text x="220" y="26" textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="600">edit: {st.op}</text>
      <text x="100" y="62" textAnchor="end" fill={SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">a</text>
      {a.map((c, k) => {
        const used = k < st.pos;
        return (
          <g key={`a-${k}`}>
            <rect x={bx + k * bw} y="40" width={bw - 8} height="36" rx="8" fill={used ? SC.fill : SC.paper} stroke={used ? SC.line : SC.ink} strokeWidth="2" />
            <text x={bx + k * bw + (bw - 8) / 2} y="64" textAnchor="middle" fill={used ? SC.muted : SC.ink} fontSize="16" fontFamily={MONO} fontWeight="600">{c}</text>
          </g>
        );
      })}
      <motion.g initial={false} animate={{ x: st.pos * bw, y: 0 }} transition={STORY_TRANS}>
        <path d={`M ${bx + (bw - 8) / 2} 82 l -7 10 l 14 0 z`} fill={SC.accent} />
        <text x={bx + (bw - 8) / 2} y="104" textAnchor="middle" fill={SC.accent} fontSize="10" fontFamily={MONO} fontWeight="600">pos</text>
      </motion.g>
      <text x="100" y="140" textAnchor="end" fill={SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">result</text>
      {["c", "u", "t"].map((c, k) => {
        const shown = k < st.result.length;
        const fresh = shown && k === st.result.length - 1 && step > 0 && step !== 2;
        return (
          <g key={`r-${k}`}>
            <rect x={bx + k * bw} y="118" width={bw - 8} height="36" rx="8" fill={fresh ? SC.greenSoft : SC.paper} stroke={fresh ? SC.green : shown ? SC.ink : SC.line} strokeWidth={shown ? 2 : 1.2} strokeDasharray={shown ? undefined : "3 3"} />
            {shown && <text x={bx + k * bw + (bw - 8) / 2} y="142" textAnchor="middle" fill={SC.ink} fontSize="16" fontFamily={MONO} fontWeight="600">{c}</text>}
          </g>
        );
      })}
      {step === 2 && (
        <text x={bx + 1 * bw + (bw - 8) / 2} y="172" textAnchor="middle" fill={SC.amber} fontSize="9.5" fontFamily={MONO}>nothing written here</text>
      )}
      <text x="380" y="62" textAnchor="middle" fill={SC.muted} fontSize="10" fontFamily={MONO}>price</text>
      <text x="380" y="86" textAnchor="middle" fill={step === 4 ? SC.green : SC.ink} fontSize="18" fontFamily={MONO} fontWeight="700">{st.cost}</text>
      <text x="380" y="104" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>(1,1,5)</text>
      {step === 4 && (
        <text x="380" y="142" textAnchor="middle" fill={SC.green} fontSize="13" fontFamily={FONT} fontWeight="700">PASS ✓</text>
      )}
    </AnimStage>
  );
}

const LESSON_SCENE_MAP = {
  "u0-l1": AnimGymLockers,
  "u0-l2": AnimGoogleDocVsCopier,
  "u0-l3": AnimPizzaMenu,
  "u1-l1": AnimWeddingHandshakes,
  "u1-l2": AnimStickyNotes,
  "u2-l0": AnimVectorDouble,
  "u2-l1": AnimRipDictionary,
  "u3-l1": AnimPlayingCards,
  "u4-l1": AnimPlatesVsCoffee,
  "u4-l2": AnimScavengerHunt,
  "u4-l3": AnimTwoDoorSubway,
  "u5-l1": AnimTreehouseVillage,
  "u5-l2": AnimFamilyTree,
  "u6-l1": AnimThriftRack,
  "u6-l2": AnimHouseFrame,
  "u6-l3": AnimCarOdometer,
  "u6-l4": AnimBoardwalkBaggage,
  "u7-l1": AnimSchoolPhotoLines,
  "u7-l2": AnimCongaLine,
  "u7-l3": AnimRunningTrack,
  "u7-l4": AnimTrainTapeMeasure,
  "u8-l1": AnimTreehouseVillage,
  "u8-l2": AnimOfficePromotion,
  "u8-l3": AnimHangingMobile,
  "u8-l4": AnimErTriage,
  "u9-l1": AnimCoatCheck,
  "u9-l1b": AnimVipWristbands,
  "u9-l2": AnimAirlineGridVsCard,
  "u10-l1": AnimCoffeeVsMaze,
  "u10-l2": AnimGpsTolls,
  "u10-l3": AnimMountainCabins,
  "u11-l1": AnimSpellbookTrie,
  "u11-l2": AnimCliqueLeader,
  "u11-l3": AnimBouncerBits,
  "u11-l4": AnimLruWorkbench,
  "s2-dsa2-u2-code": AnimWeightedFlip,
  "s2-dsa2-u3-code": AnimTwoRowSwap,
  "s2-dsa2-u3-debug": AnimReplayCursor,
};

const VIZ_SCENE_FALLBACK = {
  cppglance: AnimGymLockers,
  complexity: AnimWeddingHandshakes,
  arrayinternals: AnimVectorDouble,
  search: AnimRipDictionary,
  sorting: AnimPlayingCards,
  stackqueue: AnimPlatesVsCoffee,
  linkedlist: AnimScavengerHunt,
  twopointer: AnimThriftRack,
  slidingwindow: AnimHouseFrame,
  prefixsuffix: AnimCarOdometer,
  kadane: AnimBoardwalkBaggage,
  advll: AnimRunningTrack,
  treebst: AnimFamilyTree,
  balanced: AnimHangingMobile,
  heap: AnimErTriage,
  hashing: AnimCoatCheck,
  graphrep: AnimAirlineGridVsCard,
  graphalgo: AnimCoffeeVsMaze,
  trie: AnimSpellbookTrie,
  unionfind: AnimCliqueLeader,
  bloomfilter: AnimBouncerBits,
};

/**
 * Pass exactOnly=true inside LessonRunner so a lesson NEVER shows an unrelated
 * fallback animation when it doesn't have its own exact matched story scene.
 */
export function hasStoryIllustration(lessonId, vizId, exactOnly = false) {
  if (LESSON_SCENE_MAP[lessonId] || PLACEPREDICT_SCENE_KEYS.has(lessonId) || LRU_SCENE_KEYS.has(lessonId) || findS2SceneGroup(lessonId)) return true;
  if (exactOnly) return false;
  return Boolean(VIZ_SCENE_FALLBACK[vizId] || vizId === "placepredictlab" || vizId === "lrulab");
}

export const StoryIllustration = React.memo(function StoryIllustration({
  lessonId,
  vizId,
  caption,
  compact = false,
}) {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ppKey = PLACEPREDICT_SCENE_KEYS.has(lessonId)
    ? lessonId
    : vizId === "placepredictlab"
    ? "pp-u1-l1"
    : null;
  const lruKey = !ppKey
    ? LRU_SCENE_KEYS.has(lessonId)
      ? lessonId
      : vizId === "lrulab"
      ? "lru-u1-l1"
      : null
    : null;
  const s2Group = !ppKey && !lruKey ? findS2SceneGroup(lessonId) : null;
  const Scene = !ppKey && !lruKey && !s2Group ? LESSON_SCENE_MAP[lessonId] || VIZ_SCENE_FALLBACK[vizId] || AnimWeddingHandshakes : null;
  const S2Lazy = s2Group?.Lazy;

  return (
    <AnimVisibilityContext.Provider value={isVisible}>
      <StoryPlaybackProvider
        key={`${lessonId || ""}:${vizId || ""}`}
        isVisible={isVisible}
        priority={compact ? 10 : 18}
      >
        <div
          ref={containerRef}
          data-mentor-target="story-anim"
          className={`rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] overflow-hidden story-stage-contain ${
            compact ? "p-3" : "p-4 space-y-2"
          }`}
        >
          {ppKey ? (
            <Suspense fallback={<div className="h-[196px] rounded-lg bg-[var(--bg-surface)]/50" />}>
              <LazyPlacePredictScene sceneKey={ppKey} />
            </Suspense>
          ) : lruKey ? (
            <Suspense fallback={<div className="h-[196px] rounded-lg bg-[var(--bg-surface)]/50" />}>
              <LazyLruScene sceneKey={lruKey} />
            </Suspense>
          ) : S2Lazy ? (
            <Suspense fallback={<div className="h-[196px] rounded-lg bg-[var(--bg-surface)]/50" />}>
              <S2Lazy sceneKey={lessonId} />
            </Suspense>
          ) : (
            <Scene />
          )}
          {!compact && caption && (
            <div className="text-center text-xs text-[var(--text-secondary)] leading-snug border-t border-[var(--border-soft)] pt-2">
              {caption}
            </div>
          )}
        </div>
      </StoryPlaybackProvider>
    </AnimVisibilityContext.Provider>
  );
});
