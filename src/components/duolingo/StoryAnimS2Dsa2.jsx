import React from "react";
import { motion } from "framer-motion";
import { STORY_TRANS, SC, FONT, MONO, useStoryPhase, AnimStage } from "./storyAnimBase.jsx";
import { Tick, Cross, TONE, Person, Pill } from "./StoryAnimS2Dsa2Shared.jsx";
import { S2DSA2_STORY_SCENES_2 } from "./StoryAnimS2Dsa2Part2.jsx";

/* ═══════════════════════════════════════════════════════════════════
   Story scenes, part 1 · S2 DSA II · Weighted string transform (#148, Python)
   Units 1 to 4: the problem, recursion, DP ideas and the table.
   Every number on screen comes from the project's main.py output or the call
   counts of its naive() function. Part 2 (units 4 to 11) lives in
   StoryAnimS2Dsa2Part2.jsx and is merged into the registry at the bottom.
   ═══════════════════════════════════════════════════════════════════ */

/* ── small shared helpers ─────────────────────────────────────────── */

function G({ on, children, dy = 0, delay = 0 }) {
  return (
    <motion.g
      initial={false}
      animate={{ opacity: on ? 1 : 0, y: on ? 0 : dy }}
      transition={{ ...STORY_TRANS, delay: on ? delay : 0 }}
    >
      {children}
    </motion.g>
  );
}

function T({ x, y, children, size = 11, fill = SC.ink, anchor = "middle", mono = false, weight = 600, halo = false }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={fill}
      fontSize={size}
      fontFamily={mono ? MONO : FONT}
      fontWeight={weight}
      stroke={halo ? SC.paper : undefined}
      strokeWidth={halo ? 3 : undefined}
      paintOrder={halo ? "stroke" : undefined}
    >
      {children}
    </text>
  );
}

function Arrow({ x1, y1, x2, y2, color = SC.ink, sw = 1.8, head = 5 }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - head * Math.cos(a);
  const by = y2 - head * Math.sin(a);
  const px = -Math.sin(a) * head * 0.55;
  const py = Math.cos(a) * head * 0.55;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={sw} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}`} fill={color} />
    </g>
  );
}

/* A grid of DP cells. vals[i][j] is a number, or null while the cell is still empty. */
function DpGrid({ gx, gy, cw, ch, vals, tones = {}, fs = 12.5 }) {
  return (
    <g>
      {vals.map((row, i) =>
        row.map((v, j) => {
          const has = v !== null && v !== undefined;
          const t = TONE[tones[`${i}-${j}`] || "ink"];
          const strong = tones[`${i}-${j}`] && tones[`${i}-${j}`] !== "ink" && tones[`${i}-${j}`] !== "muted";
          return (
            <g key={`${i}-${j}`}>
              <rect
                x={gx + j * cw}
                y={gy + i * ch}
                width={cw - 3}
                height={ch - 3}
                rx="5"
                fill={has ? t.f : SC.fill}
                stroke={has ? t.s : SC.line}
                strokeWidth={strong ? 2 : 1.2}
                strokeDasharray={has ? undefined : "3 3"}
              />
              <motion.text
                initial={false}
                animate={{ opacity: has ? 1 : 0 }}
                transition={STORY_TRANS}
                x={gx + j * cw + (cw - 3) / 2}
                y={gy + i * ch + (ch - 3) / 2 + fs * 0.36}
                textAnchor="middle"
                fill={has ? t.t : SC.muted}
                fontSize={fs}
                fontFamily={MONO}
                fontWeight="700"
              >
                {has ? v : ""}
              </motion.text>
            </g>
          );
        })
      )}
    </g>
  );
}

const cellC = (gx, gy, cw, ch, i, j) => [gx + j * cw + (cw - 3) / 2, gy + i * ch + (ch - 3) / 2];

/* A short arrow from one cell towards another, stopping before the numbers. */
function CellArrow({ gx, gy, cw, ch, from, to, color = SC.accent, cut = 0.3, sw = 2 }) {
  const [x1, y1] = cellC(gx, gy, cw, ch, from[0], from[1]);
  const [x2, y2] = cellC(gx, gy, cw, ch, to[0], to[1]);
  return (
    <Arrow
      x1={x1 + (x2 - x1) * cut}
      y1={y1 + (y2 - y1) * cut}
      x2={x2 - (x2 - x1) * cut}
      y2={y2 - (y2 - y1) * cut}
      color={color}
      sw={sw}
      head={5.5}
    />
  );
}

const Q = (s) => `"${s}"`;

/* ── 1 · s2py-signboard · cat becomes cut ─────────────────────────── */
const signX = (k) => 150 + k * 50;

function SignTile({ k, letter, tone, hint, animate, transition }) {
  const c = TONE[tone];
  return (
    <motion.g initial={false} animate={animate} transition={transition}>
      <rect x={signX(k)} y="48" width="40" height="40" rx="6" fill={c.f} stroke={c.s} strokeWidth="1.8" />
      <text x={signX(k) + 20} y={hint ? 67 : 75} textAnchor="middle" fill={c.t} fontSize="19" fontFamily={MONO} fontWeight="700">
        {letter}
      </text>
      {hint && (
        <text x={signX(k) + 20} y="83" textAnchor="middle" fill={c.t} fontSize="10.5" fontFamily={MONO} fontWeight="600">
          {hint}
        </text>
      )}
    </motion.g>
  );
}

function AnimSignboard() {
  const step = useStoryPhase(5, 1900, 4);
  const beats = [
    "1. Turn the sign cat into cut",
    "2. Prices (1,1,1): a to u costs 1",
    "3. Prices (1,1,5): a to u costs 5",
    "4. Plan B: delete + insert = 2. It wins",
    "5. One edit can cost more than two",
  ];
  const swapped = step >= 3;
  const done = step === 4;
  return (
    <AnimStage
      label="Looping animation: a shop sign changes from cat to cut. Substitute a to u costs 1 with prices 1,1,1 but 5 with prices 1,1,5, so delete a and insert u at 1 each wins with cost 2"
      step={step}
      total={5}
      beatText={beats[step]}
    >
      <Pill x={118} y={8} w={88} h={22} text="source: cat" tone="muted" size={11} mono />
      <Pill x={234} y={8} w={88} h={22} text="target: cut" tone="green" size={11} mono />
      <rect x="110" y="38" width="220" height="60" rx="7" fill={SC.fill} stroke={SC.ink} strokeWidth="1.6" />
      <line x1="130" y1="98" x2="130" y2="110" stroke={SC.ink} strokeWidth="1.6" />
      <line x1="310" y1="98" x2="310" y2="110" stroke={SC.ink} strokeWidth="1.6" />

      <SignTile k={0} letter="c" tone={done ? "green" : "ink"} animate={{ opacity: 1 }} transition={STORY_TRANS} />
      <SignTile
        k={1}
        letter="a"
        tone={step === 1 ? "green" : step === 2 ? "amber" : "ink"}
        hint={step === 1 || step === 2 ? "to u" : undefined}
        animate={{ y: swapped ? -24 : 0, opacity: swapped ? 0 : 1 }}
        transition={STORY_TRANS}
      />
      <SignTile
        k={1}
        letter="u"
        tone="green"
        animate={{ y: swapped ? 0 : -24, opacity: swapped ? 1 : 0 }}
        transition={swapped ? { ...STORY_TRANS, delay: 0.3 } : STORY_TRANS}
      />
      <SignTile k={2} letter="t" tone={done ? "green" : "ink"} animate={{ opacity: 1 }} transition={STORY_TRANS} />

      <G on={step === 0}>
        <Pill x={36} y={124} w={96} h={26} text="insert" tone="blue" size={11.5} mono />
        <Pill x={172} y={124} w={96} h={26} text="delete" tone="amber" size={11.5} mono />
        <Pill x={308} y={124} w={96} h={26} text="substitute" tone="accent" size={11.5} mono />
        <T x={220} y={176} size={11.5} fill={SC.muted} weight={500}>Each edit has its own price</T>
      </G>

      <G on={step >= 1 && step <= 3}>
        <rect x="100" y="112" width="240" height="24" rx="7" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
        <text x="220" y="128" textAnchor="middle" fill={SC.ink} fontSize="11.5" fontFamily={MONO} fontWeight="600">
          <tspan>ins 1  delete 1  </tspan>
          <tspan fill={step >= 2 ? SC.amber : SC.ink}>sub {step >= 2 ? 5 : 1}</tspan>
        </text>
        <rect
          x="60"
          y="142"
          width="320"
          height="22"
          rx="7"
          fill={step === 3 ? SC.fill : step === 2 ? SC.amberSoft : SC.greenSoft}
          stroke={step === 3 ? SC.line : step === 2 ? SC.amber : SC.green}
          strokeWidth="1.3"
        />
        <T x={72} y={157} anchor="start" size={11} fill={step === 3 ? SC.muted : SC.ink}>Plan A: substitute a to u</T>
        <T x={368} y={157} anchor="end" size={12} mono fill={step === 2 ? SC.amber : step === 3 ? SC.muted : SC.green}>
          {step === 1 ? "1" : "5"}
        </T>
        {step === 3 && <Cross x={346} y={153} />}
      </G>
      <G on={step === 3} dy={6}>
        <rect x="60" y="168" width="320" height="22" rx="7" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.3" />
        <T x={72} y={183} anchor="start" size={11}>Plan B: delete a, insert u</T>
        <T x={346} y={183} anchor="end" size={12} mono fill={SC.green}>1 + 1 = 2</T>
        <Tick x={362} y={179} />
      </G>

      <G on={step === 4}>
        <rect x="50" y="116" width="340" height="26" rx="7" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
        <T x={62} y={133} anchor="start" size={11}>(1,1,1) substitute a to u</T>
        <T x={378} y={133} anchor="end" size={12} mono fill={SC.green}>cost 1</T>
        <rect x="50" y="148" width="340" height="26" rx="7" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
        <T x={62} y={165} anchor="start" size={11}>(1,1,5) delete a, insert u</T>
        <T x={378} y={165} anchor="end" size={12} mono fill={SC.green}>cost 2</T>
        <T x={220} y={189} size={12} fill={SC.accent} weight={700}>1 edit can cost more than 2 edits</T>
      </G>
    </AnimStage>
  );
}

/* ── 2 · s2py-price-dial · the substitute price decides the plan ──── */
const DIAL_X = [110, 220, 330];
const DIAL_SUB = [1, 2, 5];

function AnimPriceDial() {
  const step = useStoryPhase(4, 2200, 3);
  const cur = Math.min(step, 2);
  const sub = DIAL_SUB[cur];
  const aWins = sub < 2;
  const tie = sub === 2;
  const bars = step < 3;
  const aTone = aWins ? "green" : tie ? "amber" : "muted";
  const bTone = aWins ? "muted" : tie ? "amber" : "green";
  const lines = [
    ["sub = 1: A costs 1, B costs 2", "A is cheaper, so A wins"],
    ["sub = 2: A costs 2, B costs 2. A tie", "The code checks substitute first, so it picks A"],
    ["sub = 5: A costs 5, B costs 2", "B is cheaper, so B wins"],
  ];
  const rows = [
    ["sub = 1", "substitute wins, cost 1", "green"],
    ["sub = 2", "tie at 2, code picks substitute", "amber"],
    ["sub = 5", "delete + insert wins, cost 2", "green"],
  ];
  return (
    <AnimStage
      label="Looping animation: a dial sets the substitute price to 1, 2 and 5 while insert and delete stay at 1. Substitute a to u wins at 1, ties at 2, and delete plus insert wins at 5"
      step={step}
      total={4}
      beatText={[
        "1. sub = 1: plan A wins",
        "2. sub = 2: a tie. Code picks A",
        "3. sub = 5: plan B wins",
        "4. New prices, new best plan",
      ][step]}
    >
      <T x={10} y={34} anchor="start" size={11} fill={SC.muted}>sub price</T>
      <line x1="84" y1="30" x2="344" y2="30" stroke={SC.line} strokeWidth="3" strokeLinecap="round" />
      {DIAL_X.map((x, k) => (
        <g key={x}>
          <circle cx={x} cy="30" r="4.5" fill={SC.paper} stroke={k === cur && step < 3 ? SC.accent : SC.line} strokeWidth="1.6" />
          <T x={x} y={54} size={12} mono fill={k === cur && step < 3 ? SC.accent : SC.muted}>{DIAL_SUB[k]}</T>
        </g>
      ))}
      <motion.circle
        initial={false}
        animate={{ cx: DIAL_X[cur], opacity: step < 3 ? 1 : 0 }}
        transition={STORY_TRANS}
        cy="30"
        r="10"
        fill={SC.accent}
      />
      <rect x="356" y="12" width="76" height="38" rx="8" fill={SC.fill} stroke={SC.line} strokeWidth="1.3" />
      <T x={394} y={28} size={10.5} mono fill={SC.ink}>ins 1</T>
      <T x={394} y={43} size={10.5} mono fill={SC.ink}>delete 1</T>

      <G on={bars}>
        <T x={10} y={88} anchor="start" size={11}>A: substitute a to u</T>
        <T x={10} y={124} anchor="start" size={11}>B: delete a + insert u</T>
        <motion.rect
          initial={false}
          animate={{ width: sub * 50 }}
          transition={STORY_TRANS}
          x="150"
          y="72"
          height="24"
          rx="6"
          fill={TONE[aTone].f}
          stroke={TONE[aTone].s}
          strokeWidth="1.6"
        />
        <motion.g initial={false} animate={{ x: sub * 50 }} transition={STORY_TRANS}>
          <T x={158} y={89} anchor="start" size={13} mono fill={TONE[aTone].t} weight={700}>{sub}</T>
        </motion.g>
        <rect x="150" y="108" width="100" height="24" rx="6" fill={TONE[bTone].f} stroke={TONE[bTone].s} strokeWidth="1.6" />
        <T x={258} y={125} anchor="start" size={13} mono fill={TONE[bTone].t} weight={700}>2</T>
        <motion.g key={cur} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={STORY_TRANS}>
          <rect x="20" y="146" width="400" height="44" rx="9" fill={SC.paper} stroke={tie ? SC.amber : SC.line} strokeWidth="1.3" />
          <T x={220} y={164} size={11.5} fill={SC.ink}>{lines[cur][0]}</T>
          <T x={220} y={181} size={11} fill={SC.muted} weight={500}>{lines[cur][1]}</T>
        </motion.g>
      </G>

      <G on={step === 3}>
        {rows.map(([a, b, tone], k) => (
          <g key={a}>
            <rect x="30" y={70 + k * 34} width="380" height="28" rx="8" fill={TONE[tone].f} stroke={TONE[tone].s} strokeWidth="1.3" />
            <T x={44} y={88 + k * 34} anchor="start" size={12} mono fill={TONE[tone].t} weight={700}>{a}</T>
            <T x={396} y={88 + k * 34} anchor="end" size={11.5} fill={SC.ink}>{b}</T>
          </g>
        ))}
        <T x={220} y={186} size={12} fill={SC.accent} weight={700}>Same words, new prices, new best plan</T>
      </G>
    </AnimStage>
  );
}

/* ── 3 · s2py-norvig · why trying every edit explodes ─────────────── */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function blob(n, cx, cy, rx, ry, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    return [cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry];
  });
}
const NV_DOTS1 = blob(46, 198, 92, 42, 46, 7);
const NV_DOTS2 = blob(170, 354, 92, 72, 50, 11);
const NV_REAL = [6, 27];

function AnimNorvig() {
  const step = useStoryPhase(4, 2100, 3);
  const beats = [
    "1. Start from one word: somthing",
    "2. One edit: 442 strings, 2 real words",
    "3. Two edits: 90,902 strings",
    "4. Each edit multiplies the choices",
  ];
  return (
    <AnimStage
      label="Looping animation: the word somthing, one simple edit gives 442 strings of which 2 are real words, two edits from something give 90,902 strings"
      step={step}
      total={4}
      beatText={beats[step]}
    >
      <G on={step <= 1}>
        {["delete", "transpose", "replace", "insert"].map((w, k) => (
          <Pill key={w} x={50 + k * 84} y={8} w={74} h={22} text={w} tone={["amber", "blue", "accent", "green"][k]} size={11} mono />
        ))}
      </G>
      <G on={step === 2}>
        <Pill x={95} y={8} w={250} h={22} text="edits2: one more edit on every result" tone="muted" size={11} />
      </G>
      <G on={step === 3}>
        <Pill x={80} y={8} w={280} h={22} text="Each extra edit multiplies the choices" tone="accent" size={11.5} />
      </G>

      {/* the word */}
      <rect x="6" y="80" width="92" height="28" rx="8" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
      <T x={52} y={99} size={13} mono>{step >= 2 ? "something" : "somthing"}</T>

      {/* one edit */}
      <G on={step >= 1}>
        {NV_DOTS1.slice(0, 7).map(([x, y], k) => (
          <line key={k} x1="98" y1="94" x2={x} y2={y} stroke={SC.line} strokeWidth="1" />
        ))}
        {NV_DOTS1.map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r="2.6" fill={NV_REAL.includes(k) && step === 1 ? SC.green : SC.muted} opacity={step >= 2 ? 0.45 : 0.85} />
        ))}
        {NV_REAL.map((k) => (
          <circle key={k} cx={NV_DOTS1[k][0]} cy={NV_DOTS1[k][1]} r="6" fill="none" stroke={SC.green} strokeWidth={step === 1 ? 1.8 : 0} />
        ))}
        <T x={198} y={156} size={12.5} mono fill={step === 1 ? SC.accent : SC.muted} weight={700}>{step === 1 ? "442 strings" : "one edit"}</T>
        <G on={step === 1}>
          <T x={198} y={171} size={11} fill={SC.green}>only 2 are real words</T>
        </G>
      </G>

      {/* two edits */}
      <G on={step >= 2}>
        {NV_DOTS2.slice(0, 8).map(([x, y], k) => (
          <line key={k} x1="246" y1="92" x2={x} y2={y} stroke={SC.line} strokeWidth="1" />
        ))}
        {NV_DOTS2.map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r="2.2" fill={SC.accent} opacity="0.7" />
        ))}
        <T x={354} y={156} size={12.5} mono fill={SC.accent} weight={700}>90,902 strings</T>
        <T x={354} y={171} size={11} fill={SC.muted} weight={500}>after two edits</T>
      </G>

      <T x={220} y={191} size={10.5} fill={SC.muted} weight={500}>Norvig, How to Write a Spelling Corrector, 2007</T>
    </AnimStage>
  );
}

/* ── 4 · s2py-recursion-tree · solve(3, 3) for cat to cut ─────────── */
const TREE4 = [
  { k: "a", ij: "3,3", x: 250, y: 17, from: 0, p: null },
  { k: "b", ij: "2,2", x: 250, y: 51, from: 1, p: "a", el: "t = t: one call" },
  { k: "c", ij: "1,2", x: 96, y: 85, from: 2, p: "b", el: "delete" },
  { k: "d", ij: "2,1", x: 282, y: 85, from: 2, p: "b", el: "insert" },
  { k: "e", ij: "1,1", x: 402, y: 85, from: 2, p: "b", el: "substitute" },
  { k: "c1", ij: "0,2", x: 38, y: 119, from: 3, p: "c" },
  { k: "c2", ij: "1,1", x: 96, y: 119, from: 3, p: "c" },
  { k: "c3", ij: "0,1", x: 154, y: 119, from: 3, p: "c" },
  { k: "d1", ij: "1,1", x: 224, y: 119, from: 3, p: "d" },
  { k: "d2", ij: "2,0", x: 282, y: 119, from: 3, p: "d" },
  { k: "d3", ij: "1,0", x: 340, y: 119, from: 3, p: "d" },
  { k: "e1", ij: "0,0", x: 402, y: 119, from: 3, p: "e" },
  { k: "c2a", ij: "0,0", x: 96, y: 153, from: 3, p: "c2" },
  { k: "d1a", ij: "0,0", x: 224, y: 153, from: 3, p: "d1" },
];
const isBase = (ij) => ij.startsWith("0,") || ij.endsWith(",0");
const TREE4_CAPTIONS = [
  ["solve(i, j) = cheapest cost to turn the", "first i letters of a into the first j of b"],
  ["last letters match: t = t", "so only one call is needed"],
  ["last letters differ: a vs u", "so three calls, one for each edit"],
];

function AnimRecursionTree() {
  const step = useStoryPhase(5, 2100, 4);
  const beats = [
    "1. naive() calls solve(i, j)",
    "2. t = t, so just one call",
    "3. a != u, so three calls",
    "4. Base cases stop the tree",
    "5. 14 calls, 10 different states",
  ];
  const byKey = Object.fromEntries(TREE4.map((n) => [n.k, n]));
  return (
    <AnimStage
      label="Looping animation: the call tree of solve(3,3) for cat to cut. One call when the last letters match, three calls when they differ, base cases stop it, 14 calls in total and solve(1,1) three times"
      step={step}
      total={5}
      beatText={beats[step]}
    >
      <T x={8} y={16} anchor="start" size={10.5} mono fill={SC.muted}>a = cat</T>
      <T x={8} y={30} anchor="start" size={10.5} mono fill={SC.muted}>b = cut</T>
      <T x={8} y={44} anchor="start" size={10.5} mono fill={SC.muted}>(ins, delete, sub) = (1,1,5)</T>

      {TREE4.filter((n) => n.p).map((n) => {
        const p = byKey[n.p];
        return (
          <G key={`e-${n.k}`} on={step >= n.from}>
            <line x1={p.x} y1={p.y + 9} x2={n.x} y2={n.y - 9} stroke={SC.ink} strokeWidth="1.3" />
          </G>
        );
      })}
      {TREE4.filter((n) => n.el).map((n) => {
        const p = byKey[n.p];
        const show = n.k === "b" ? step === 1 : step === 2;
        const y1 = p.y + 9;
        const y2 = n.y - 9;
        const lx = n.k === "b" ? p.x + 8 : p.x + 0.6 * (n.x - p.x);
        const ly = n.k === "b" ? (y1 + y2) / 2 + 4 : y1 + 0.6 * (y2 - y1) + 4;
        return (
          <G key={`l-${n.k}`} on={show}>
            <T x={lx} y={ly} anchor={n.k === "b" ? "start" : "middle"} size={10.5} fill={SC.accent} halo>{n.el}</T>
          </G>
        );
      })}
      {TREE4.map((n) => {
        const base = isBase(n.ij);
        const rep = n.ij === "1,1";
        const tone = step === 4 && rep ? "accent" : step >= 3 && base ? "green" : "ink";
        const t = TONE[tone];
        return (
          <G key={n.k} on={step >= n.from} dy={-6}>
            <rect
              x={n.x - 19}
              y={n.y - 9}
              width="38"
              height="18"
              rx="6"
              fill={t.f}
              stroke={t.s}
              strokeWidth={tone === "accent" ? 2 : 1.4}
            />
            <T x={n.x} y={n.y + 4} size={10.5} mono fill={t.t} weight={700}>{n.ij}</T>
          </G>
        );
      })}

      {TREE4_CAPTIONS.map((lines, k) => (
        <G key={k} on={step === k}>
          <T x={220} y={150} size={11.5} fill={SC.ink} weight={500}>{lines[0]}</T>
          <T x={220} y={169} size={11.5} fill={SC.muted} weight={500}>{lines[1]}</T>
        </G>
      ))}
      <G on={step === 3}>
        <rect x="262" y="142" width="10" height="10" rx="3" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.2" />
        <T x={280} y={151} anchor="start" size={11} mono>i == 0: j * ins</T>
        <rect x="262" y="162" width="10" height="10" rx="3" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.2" />
        <T x={280} y={171} anchor="start" size={11} mono>j == 0: i * delete</T>
        <T x={262} y={188} anchor="start" size={10.5} fill={SC.muted} weight={500}>base cases return at once</T>
      </G>
      <G on={step === 4}>
        <T x={262} y={150} anchor="start" size={12} mono fill={SC.ink}>14 calls</T>
        <T x={262} y={168} anchor="start" size={11.5} mono fill={SC.green}>10 different states</T>
        <T x={262} y={186} anchor="start" size={11} mono fill={SC.accent}>solve(1, 1): 3 times</T>
      </G>
    </AnimStage>
  );
}

/* ── 5 · s2py-explosion · the whole tree for ab to xy ─────────────── */
const EXP_NODES = (() => {
  const nodes = [];
  let leaf = 0;
  const rec = (i, j, parent, depth) => {
    const id = nodes.length;
    const n = { id, i, j, parent, depth, kids: [] };
    nodes.push(n);
    if (i === 0 || j === 0) {
      n.x = 22 + leaf * 33;
      leaf += 1;
      return;
    }
    // naive(): delete branch, insert branch, then the diagonal (substitute) branch
    for (const [di, dj] of [[1, 0], [0, 1], [1, 1]]) {
      const kid = nodes.length;
      n.kids.push(kid);
      rec(i - di, j - dj, id, depth + 1);
    }
    n.x = (nodes[n.kids[0]].x + nodes[n.kids[n.kids.length - 1]].x) / 2;
  };
  rec(2, 2, null, 0);
  return nodes;
})();
const EXP_CALLS = [4, 19, 94, 481, 2524, 13483, 72958, 398593];
const fmtN = (n) => n.toLocaleString("en-US");

function AnimExplosion() {
  const step = useStoryPhase(5, 2200, 3);
  const beats = [
    "1. ab to xy: no letters match",
    "2. Every call makes 3 more calls",
    "3. 19 calls, only 9 different states",
    "4. Calls explode, states barely grow",
    "5. Length 8: 16.49 ms vs 0.0068 ms",
  ];
  const maxDepth = [1, 2, 3][Math.min(step, 2)];
  const visible = EXP_NODES.filter((n) => n.depth <= maxDepth);
  const callsNow = visible.length;
  const treeOn = step <= 2;
  const maxCalls = EXP_CALLS[7];
  return (
    <AnimStage
      label="Looping animation: the call tree of naive for ab to xy has 19 calls but only 9 different states, then the number of calls for words of 1 to 8 letters, then 16.49 milliseconds for naive against 0.0068 for full_dp at length 8"
      step={step}
      total={5}
      beatText={beats[step]}
    >
      <G on={treeOn}>
        {EXP_NODES.filter((n) => n.parent !== null).map((n) => {
          const p = EXP_NODES[n.parent];
          return (
            <motion.line
              key={`e${n.id}`}
              initial={false}
              animate={{ opacity: n.depth <= maxDepth ? 1 : 0 }}
              transition={STORY_TRANS}
              x1={p.x}
              y1={14 + p.depth * 36 + 8}
              x2={n.x}
              y2={14 + n.depth * 36 - 8}
              stroke={SC.muted}
              strokeOpacity="0.6"
              strokeWidth="1.3"
            />
          );
        })}
        {EXP_NODES.map((n) => {
          const rep = n.i === 1 && n.j === 1;
          const hi = step === 2 && rep;
          const tone = hi ? "accent" : isBase(`${n.i},${n.j}`) ? "muted" : "ink";
          const t = TONE[tone];
          return (
            <motion.g
              key={n.id}
              initial={false}
              animate={{ opacity: n.depth <= maxDepth ? 1 : 0, y: n.depth <= maxDepth ? 0 : -6 }}
              transition={STORY_TRANS}
            >
              <rect x={n.x - 14} y={14 + n.depth * 36 - 8} width="28" height="16" rx="5" fill={t.f} stroke={t.s} strokeWidth={hi ? 2 : 1.1} />
              <T x={n.x} y={14 + n.depth * 36 + 4} size={10.5} mono fill={t.t} weight={700}>{`${n.i},${n.j}`}</T>
            </motion.g>
          );
        })}
        <T x={14} y={156} anchor="start" size={13} mono fill={SC.ink}>
          {step < 2 ? `${callsNow} calls so far` : "19 calls"}
        </T>
        <G on={step === 2}>
          <T x={14} y={173} anchor="start" size={12} mono fill={SC.green}>9 different states</T>
          <T x={14} y={190} anchor="start" size={12} mono fill={SC.accent}>(1,1) solved 3 times</T>
        </G>
        <T x={430} y={156} anchor="end" size={10.5} fill={SC.muted} weight={500}>ab to xy, no letters match</T>
      </G>

      {/* counts for a*n to b*n */}
      <G on={step === 3}>
        <T x={10} y={16} anchor="start" size={11.5} fill={SC.ink}>Two words of n letters, nothing matches</T>
        {EXP_CALLS.map((c, k) => {
          const cx = 76 + k * 48;
          const h = Math.max(2, (c / maxCalls) * 56);
          return (
            <g key={k}>
              <rect x={cx - 13} y={98 - h} width="26" height={h} rx="3" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.3" />
              <T x={cx} y={114} size={11} mono fill={SC.ink}>{k + 1}</T>
              <T x={cx} y={136} size={10.5} mono fill={SC.accent} weight={700}>{fmtN(c)}</T>
              <T x={cx} y={158} size={10.5} mono fill={SC.green} weight={700}>{(k + 2) * (k + 2)}</T>
            </g>
          );
        })}
        <T x={6} y={114} anchor="start" size={10.5} fill={SC.muted}>n</T>
        <T x={6} y={136} anchor="start" size={10.5} fill={SC.accent}>calls</T>
        <T x={6} y={158} anchor="start" size={10.5} fill={SC.green}>states</T>
        <T x={220} y={184} size={11} fill={SC.muted} weight={500}>states = (n + 1) x (n + 1)</T>
      </G>

      {/* the race at length 8 */}
      <G on={step === 4}>
        <T x={10} y={24} anchor="start" size={11.5} fill={SC.ink}>Same words, 8 letters each, median of 5</T>
        <T x={10} y={66} anchor="start" size={12} mono>naive</T>
        <rect x="80" y="52" width="290" height="20" rx="5" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.5" />
        <T x={376} y={67} anchor="start" size={12} mono fill={SC.accent} weight={700}>16.49 ms</T>
        <T x={10} y={110} anchor="start" size={12} mono>full_dp</T>
        <rect x="80" y="96" width="3" height="20" rx="1.5" fill={SC.green} />
        <T x={92} y={111} anchor="start" size={12} mono fill={SC.green} weight={700}>0.0068 ms</T>
        <T x={220} y={158} size={12} fill={SC.accent} weight={700}>The tree repeats work. The table does not.</T>
      </G>
    </AnimStage>
  );
}

/* ── 6 · s2py-bellman · where the name dynamic programming came from ─ */
function AnimBellman() {
  const step = useStoryPhase(5, 2300, 4);
  const beats = [
    "1. Fall 1950: Bellman at RAND",
    "2. Wilson hates the word research",
    "3. Bellman needs a new name",
    "4. Nobody can object to dynamic",
    "5. Small problems, stored answers",
  ];
  const people = step <= 3 ? 1 : 0.25;
  return (
    <AnimStage
      label="Looping animation: in 1950 Richard Bellman at RAND needed a name for his maths. The Secretary of Defense disliked the word research, so he chose dynamic programming, which today means small subproblems with stored answers"
      step={step}
      total={5}
      beatText={beats[step]}
    >
      <G on={step <= 3}>
        <Pill x={176} y={6} w={88} h={22} text="RAND 1950" tone="blue" size={11} mono />
      </G>

      <motion.g initial={false} animate={{ opacity: people }} transition={STORY_TRANS}>
        <Person x={58} y={64} />
        <rect x="20" y="98" width="76" height="28" rx="3" fill={SC.fill} stroke={SC.ink} strokeWidth="1.5" />

        <T x={58} y={138} size={11} fill={SC.muted} weight={500}>Bellman</T>
      </motion.g>
      <G on={step >= 1 && step <= 3}>
        <Person x={382} y={64} color={SC.accent} />
        <T x={382} y={138} size={11} fill={SC.muted} weight={500}>Wilson</T>
        <T x={382} y={151} size={10.5} fill={SC.muted} weight={500}>Secretary of Defense</T>
      </G>

      {/* 1 */}
      <G on={step === 0}>
        <rect x="116" y="60" width="210" height="44" rx="9" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.4" />
        <T x={221} y={80} size={11.5} fill={SC.blue} weight={700}>multistage decision</T>
        <T x={221} y={95} size={11.5} fill={SC.blue} weight={700}>problems</T>
      </G>
      {/* 2 */}
      <G on={step === 1}>
        <rect x="300" y="14" width="100" height="28" rx="10" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.5" />
        <T x={350} y={32} size={12.5} fill={SC.accent} weight={700}>research!</T>
        <Cross x={414} y={28} />
        <T x={220} y={176} size={11.5} fill={SC.ink} weight={500}>"a pathological fear and hatred of the word"</T>
      </G>
      {/* 3 */}
      <G on={step === 2}>
        <rect x="14" y="14" width="124" height="28" rx="10" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.5" />
        <T x={76} y={32} size={12} fill={SC.amber} weight={700}>a new name?</T>
        <rect x="116" y="60" width="210" height="44" rx="9" fill={SC.paper} stroke={SC.line} strokeWidth="1.4" strokeDasharray="4 3" />
        <T x={221} y={86} size={20} fill={SC.muted} weight={700} mono>? ? ?</T>
      </G>
      {/* 4 */}
      <motion.g initial={false} animate={{ x: step === 3 ? 0 : -24, opacity: step === 3 ? 1 : 0 }} transition={STORY_TRANS}>
        <Pill x={118} y={66} w={84} h={32} text="dynamic" tone="green" size={13} mono />
      </motion.g>
      <motion.g initial={false} animate={{ x: step === 3 ? 0 : 24, opacity: step === 3 ? 1 : 0 }} transition={STORY_TRANS}>
        <Pill x={208} y={66} w={118} h={32} text="programming" tone="green" size={13} mono />
      </motion.g>
      <G on={step === 3}>
        <Tick x={338} y={84} />
        <T x={220} y={176} size={11.5} fill={SC.ink} weight={500}>"impossible to use the word dynamic in a pejorative sense"</T>
      </G>
      {/* 5 */}
      <G on={step === 4}>
        <Pill x={120} y={14} w={200} h={26} text="dynamic programming" tone="green" size={12} mono />
        {[0, 1, 2, 3].map((j) => (
          <g key={j}>
            <rect x={116 + j * 52} y="68" width="42" height="34" rx="7" fill={SC.paper} stroke={SC.green} strokeWidth="1.6" />
            <T x={137 + j * 52} y={91} size={14} mono fill={SC.ink} weight={700}>{j}</T>
            {j < 3 && <Arrow x1={160 + j * 52} y1={85} x2={168 + j * 52} y2={85} color={SC.green} sw={1.8} head={4.5} />}
          </g>
        ))}
        <T x={220} y={124} size={11.5} fill={SC.ink}>small problems, each answer stored once</T>
        <T x={220} y={142} size={11} fill={SC.muted} weight={500}>the first row of the cat to cut table</T>
      </G>
      <T x={220} y={191} size={10.5} fill={SC.muted} weight={500}>Bellman, Eye of the Hurricane (1984), p. 159</T>
    </AnimStage>
  );
}

/* ── 7 · s2py-ones · remember, do not recount ─────────────────────── */
const onesX = (s) => 47 + s * 40;

function AnimOnes() {
  const step = useStoryPhase(5, 2300, 4);
  const beats = [
    "1. Eight 1s. Count them: 8",
    "2. Add one more 1. Total?",
    "3. 9! You remembered the 8",
    "4. naive() solved solve(1,1) 3 times",
    "5. DP solves it once and stores it",
  ];
  return (
    <AnimStage
      label="Looping animation: eight 1s add to 8, one more 1 makes 9 at once because the 8 is remembered. In the same way naive solved solve(1,1) three times, but the DP table stores dp[1][1] once and reads it"
      step={step}
      total={5}
      beatText={beats[step]}
    >
      <G on={step <= 2}>
        {Array.from({ length: 9 }, (_, s) => {
          const isNew = s === 0;
          const show = isNew ? step >= 1 : true;
          const hi = isNew && step >= 1;
          return (
            <motion.g key={s} initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : -10 }} transition={STORY_TRANS}>
              <rect
                x={onesX(s)}
                y="54"
                width="26"
                height="28"
                rx="6"
                fill={hi ? SC.accentSoft : SC.paper}
                stroke={hi ? SC.accent : SC.ink}
                strokeWidth={hi ? 2 : 1.5}
              />
              <T x={onesX(s) + 13} y={73} size={14} mono fill={hi ? SC.accent : SC.ink} weight={700}>1</T>
              {s < 8 && <T x={onesX(s) + 33} y={73} size={13} mono fill={SC.muted} weight={600}>+</T>}
            </motion.g>
          );
        })}
        <T x={402} y={73} anchor="start" size={14} mono fill={step === 1 ? SC.amber : SC.green} weight={700}>
          {step === 0 ? "= 8" : step === 1 ? "= ?" : "= 9"}
        </T>
        <G on={step === 2}>
          <path d={`M ${onesX(1)} 44 Q ${onesX(1)} 34 ${onesX(1) + 12} 34 L ${onesX(8) + 14} 34 Q ${onesX(8) + 26} 34 ${onesX(8) + 26} 44`} fill="none" stroke={SC.green} strokeWidth="1.8" />
          <T x={(onesX(1) + onesX(8) + 26) / 2} y={26} size={11.5} fill={SC.green} weight={700}>remembered: 8</T>
          <T x={onesX(0) + 13} y={104} size={11} fill={SC.accent} weight={700}>+ 1 more</T>
          <T x={220} y={150} size={12} fill={SC.ink}>Only one new addition. No recount.</T>
        </G>
        <G on={step === 0}>
          <T x={220} y={130} size={12} fill={SC.muted} weight={500}>Count them, one by one</T>
        </G>
        <G on={step === 1}>
          <T x={220} y={130} size={12} fill={SC.muted} weight={500}>start again from 1, or use the 8?</T>
        </G>
      </G>

      <G on={step === 3} dy={6}>
        <T x={220} y={22} size={11.5} fill={SC.ink}>naive(), cat to cut, costs (1,1,5)</T>
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <rect x={36 + k * 134} y="40" width="116" height="52" rx="9" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.6" />
            <T x={94 + k * 134} y={62} size={12.5} mono fill={SC.accent} weight={700}>solve(1, 1)</T>
            <T x={94 + k * 134} y={80} size={11} fill={SC.ink} weight={500}>{["1st time", "2nd time again", "3rd time again"][k]}</T>
          </g>
        ))}
        <T x={220} y={124} size={12} fill={SC.ink}>The same small question, answered 3 times.</T>
        <T x={220} y={144} size={11} fill={SC.muted} weight={500}>The answer is always 0, because c equals c.</T>
      </G>

      <G on={step === 4} dy={6}>
        <rect x="40" y="66" width="104" height="44" rx="9" fill={SC.greenSoft} stroke={SC.green} strokeWidth="2" />
        <T x={92} y={86} size={12} mono fill={SC.green} weight={700}>dp[1][1]</T>
        <T x={92} y={102} size={12} mono fill={SC.ink} weight={700}>stored: 0</T>
        {[["dp[1][2]", 30], ["dp[2][1]", 84], ["dp[2][2]", 138]].map(([lbl, y]) => (
          <g key={lbl}>
            <Arrow x1={146} y1={88} x2={232} y2={y + 10} color={SC.green} sw={1.6} head={5} />
            <rect x="236" y={y} width="92" height="22" rx="7" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
            <T x={282} y={y + 15} size={11.5} mono fill={SC.ink}>{lbl}</T>
            <T x={336} y={y + 15} anchor="start" size={11} fill={SC.muted} weight={500}>reads it</T>
          </g>
        ))}
      </G>
      <T x={220} y={191} size={10.5} fill={SC.muted} weight={500}>Jonathan Paulson, Quora answer on dynamic programming</T>
    </AnimStage>
  );
}

/* ── 8 · s2py-memo-tab · memoization against tabulation ───────────── */
function AnimMemoTab() {
  const step = useStoryPhase(5, 2300, 4);
  const beats = [
    "1. Two ways to remember answers",
    "2. Top-down: ask big, then smaller",
    "3. Answers go into a notebook",
    "4. Bottom-up: fill small to big",
    "5. full_dp uses tabulation",
  ];
  const calls = [["ask 3", 44], ["ask 2", 78], ["ask 1", 112]];
  const notes = [["1", 1], ["2", 2], ["3", 3]];
  const tab = step === 4;
  return (
    <AnimStage
      label="Looping animation: memoization asks from the top and writes answers in a notebook, tabulation fills a table from the smallest cell upwards. full_dp uses tabulation and naive has no memoization"
      step={step}
      total={5}
      beatText={beats[step]}
    >
      <rect x="8" y="10" width="208" height="156" rx="12" fill={SC.paper} stroke={step === 1 || step === 2 ? SC.accent : SC.line} strokeWidth="1.5" />
      <rect x="224" y="10" width="208" height="156" rx="12" fill={tab ? SC.greenSoft : SC.paper} stroke={step === 3 || tab ? SC.green : SC.line} strokeWidth="1.5" />
      <T x={112} y={28} size={11.5} fill={SC.ink}>top-down: memoization</T>
      <T x={328} y={28} size={11.5} fill={SC.ink}>bottom-up: tabulation</T>

      {/* top-down */}
      {calls.map(([lbl, y], k) => (
        <G key={lbl} on={step >= 1} delay={k * 0.15}>
          <rect x="20" y={y} width="64" height="22" rx="7" fill={SC.fill} stroke={SC.ink} strokeWidth="1.3" />
          <T x={52} y={y + 15} size={11} mono>{lbl}</T>
          {k < 2 && <Arrow x1={52} y1={y + 23} x2={52} y2={y + 33} color={SC.accent} sw={1.8} head={5} />}
        </G>
      ))}
      <motion.g initial={false} animate={{ opacity: tab ? 0.3 : 1 }} transition={STORY_TRANS}>
        <G on={step >= 1}>
          <rect x="108" y="44" width="98" height="92" rx="8" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.4" />
          <T x={157} y={60} size={11} fill={SC.amber} weight={700}>notebook</T>
        </G>
        {notes.map(([j, v], k) => (
          <G key={j} on={step >= 2} delay={k * 0.3}>
            <T x={118} y={82 + k * 20} anchor="start" size={11.5} mono>{`j=${j}`}</T>
            <T x={196} y={82 + k * 20} anchor="end" size={11.5} mono fill={SC.green} weight={700}>{`${v}`}</T>
          </G>
        ))}
      </motion.g>
      <G on={step === 2}>
        <Arrow x1={92} y1={123} x2={104} y2={123} color={SC.green} sw={1.8} head={5} />
      </G>

      {/* bottom-up */}
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <T x={262 + k * 60} y={54} size={10.5} mono fill={SC.muted}>{`j=${k + 1}`}</T>
          <rect x={240 + k * 60} y="62" width="44" height="38" rx="8" fill={step >= 3 ? SC.greenSoft : SC.fill} stroke={step >= 3 ? SC.green : SC.line} strokeWidth="1.5" strokeDasharray={step >= 3 ? undefined : "3 3"} />
          <motion.text
            initial={false}
            animate={{ opacity: step >= 3 ? 1 : 0 }}
            transition={{ ...STORY_TRANS, delay: step >= 3 ? k * 0.35 : 0 }}
            x={262 + k * 60}
            y="87"
            textAnchor="middle"
            fill={SC.ink}
            fontSize="14"
            fontFamily={MONO}
            fontWeight="700"
          >
            {k + 1}
          </motion.text>
          {k < 2 && (
            <G on={step >= 3} delay={k * 0.35 + 0.2}>
              <Arrow x1={286 + k * 60} y1={81} x2={298 + k * 60} y2={81} color={SC.green} sw={1.8} head={5} />
            </G>
          )}
        </g>
      ))}
      <G on={step >= 3}>
        <T x={328} y={124} size={11} fill={SC.muted} weight={500}>small first, then bigger</T>
      </G>

      {/* naive has no notebook */}
      <G on={tab}>
        <line x1="116" y1="52" x2="198" y2="128" stroke={SC.accent} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="198" y1="52" x2="116" y2="128" stroke={SC.accent} strokeWidth="2.4" strokeLinecap="round" />
        <T x={157} y={156} size={10.5} fill={SC.accent} weight={700}>naive(): no notebook</T>
        <Tick x={414} y={152} />
        <T x={220} y={186} size={11.5} fill={SC.ink} weight={700}>full_dp uses tabulation. naive() has no memoization.</T>
      </G>
    </AnimStage>
  );
}

/* ── 9 · s2py-table-meaning · what dp[i][j] means ─────────────────── */
const SRC9 = ["", "c", "a", "t"];
const TGT9 = ["", "c", "u", "t"];

function AnimTableMeaning() {
  const step = useStoryPhase(6, 2200, 5);
  const beats = [
    "1. Rows: source prefixes. Columns: target prefixes",
    "2. dp[2][2] means: turn ca into cu",
    "3. First row: j * ins (build the target)",
    "4. First column: i * delete (empty the source)",
    "5. dp[0][0] = 0: nothing into nothing",
    "6. dp[3][3] is the answer",
  ];
  const gx = 66;
  const gy = 50;
  const cw = 44;
  const ch = 30;
  const vals = [0, 1, 2, 3].map((i) =>
    [0, 1, 2, 3].map((j) => {
      if (i === 2 && j === 2 && step === 1) return "?";
      if (i === 3 && j === 3 && step === 5) return "?";
      if (i === 0 && j === 0) return step >= 4 ? 0 : null;
      if (i === 0) return step >= 2 ? j : null;
      if (j === 0) return step >= 3 ? i : null;
      return null;
    })
  );
  const tones = {};
  if (step === 1) tones["2-2"] = "accent";
  if (step === 2) [1, 2, 3].forEach((j) => (tones[`0-${j}`] = "blue"));
  if (step === 3) [1, 2, 3].forEach((i) => (tones[`${i}-0`] = "amber"));
  if (step === 4) tones["0-0"] = "green";
  if (step === 5) tones["3-3"] = "green";
  const hiRow = (i) => step === 1 && i >= 1 && i <= 2;
  const hiCol = (j) => step === 1 && j >= 1 && j <= 2;
  const card = [
    ["dp[i][j]", "", ["rows: source prefixes", "columns: target prefixes"]],
    ["dp[2][2]", "", ["cheapest cost to turn the", "first 2 source letters into", "the first 2 target letters"]],
    ["first row", "dp[0][j] = j * ins", ["build the target from", "nothing: insert j letters"]],
    ["first column", "dp[i][0] = i * delete", ["shrink the source to", "nothing: delete i letters"]],
    ["dp[0][0] = 0", "", ["nothing into nothing", "costs nothing"]],
    ["dp[3][3]", "the answer cell", ["whole cat into whole cut", "main.py prints cost 2", "for prices (1,1,5)"]],
  ][step];
  return (
    <AnimStage
      label="Looping animation: the DP table for cat to cut. Rows are source prefixes, columns are target prefixes, dp[2][2] means ca to cu, the first row is j times insert, the first column is i times delete, and dp[3][3] is the answer"
      step={step}
      total={6}
      beatText={beats[step]}
    >
      <T x={gx + 2 * cw} y={12} size={11} fill={SC.muted}>target (j)</T>
      <text transform="rotate(-90 11 112)" x="11" y="112" textAnchor="middle" fill={SC.muted} fontSize="11" fontFamily={FONT} fontWeight="600">
        source (i)
      </text>
      {TGT9.map((c, j) => (
        <g key={`c${j}`}>
          <T x={gx + j * cw + 20} y={28} size={10.5} mono fill={SC.muted}>{j}</T>
          <T x={gx + j * cw + 20} y={44} size={12.5} mono fill={hiCol(j) ? SC.accent : SC.ink} weight={700}>{c === "" ? Q("") : c}</T>
        </g>
      ))}
      {SRC9.map((c, i) => (
        <g key={`r${i}`}>
          <T x={31} y={gy + i * ch + 19} size={10.5} mono fill={SC.muted}>{i}</T>
          <T x={52} y={gy + i * ch + 19} size={12.5} mono fill={hiRow(i) ? SC.accent : SC.ink} weight={700}>{c === "" ? Q("") : c}</T>
        </g>
      ))}
      <DpGrid gx={gx} gy={gy} cw={cw} ch={ch} vals={vals} tones={tones} fs={13} />

      <motion.g key={step} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={STORY_TRANS}>
        <rect x="258" y="40" width="174" height="124" rx="10" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
        <T x={270} y={60} anchor="start" size={12.5} mono fill={SC.accent} weight={700}>{card[0]}</T>
        {card[1] && <T x={270} y={80} anchor="start" size={11.5} mono fill={SC.ink} weight={700}>{card[1]}</T>}
        {card[2].map((ln, k) => (
          <T key={ln} x={270} y={(card[1] ? 100 : 80) + k * 17} anchor="start" size={11} fill={SC.ink} weight={500}>{ln}</T>
        ))}
        {step === 1 && (
          <g>
            <rect x="270" y="132" width="44" height="22" rx="6" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.4" />
            <T x={292} y={147} size={12.5} mono fill={SC.accent} weight={700}>ca</T>
            <Arrow x1={322} y1={143} x2={346} y2={143} color={SC.accent} sw={1.8} head={5} />
            <rect x="352" y="132" width="44" height="22" rx="6" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.4" />
            <T x={374} y={147} size={12.5} mono fill={SC.accent} weight={700}>cu</T>
          </g>
        )}
        {step === 2 && <Arrow x1={270} y1={140} x2={410} y2={140} color={SC.blue} sw={2} head={6} />}
        {step === 3 && <Arrow x1={270} y1={140} x2={410} y2={140} color={SC.amber} sw={2} head={6} />}
      </motion.g>
    </AnimStage>
  );
}

/* ── 10 · s2py-fill-ab · fill the 2 by 2 table for a to b ─────────── */
function AnimFillAb() {
  const step = useStoryPhase(5, 2400, 4);
  const beats = [
    "1. a to b, prices (1,1,5)",
    "2. Fill the first row and column",
    "3. dp[1][1]: three neighbours",
    "4. Above 2, left 2, diagonal 5",
    "5. Smallest is 2. dp[1][1] = 2",
  ];
  const gx = 70;
  const gy = 56;
  const cw = 56;
  const ch = 42;
  const vals = [
    [step >= 1 ? 0 : null, step >= 1 ? 1 : null],
    [step >= 1 ? 1 : null, step >= 4 ? 2 : null],
  ];
  const tones = {};
  if (step >= 2 && step <= 3) {
    tones["0-1"] = "blue";
    tones["1-0"] = "green";
    tones["0-0"] = "amber";
    tones["1-1"] = "accent";
  }
  if (step === 4) tones["1-1"] = "green";
  const cands = [
    ["above, delete", "dp[0][1] + 1", "2", "blue"],
    ["left, insert", "dp[1][0] + 1", "2", "green"],
    ["diagonal, sub", "dp[0][0] + 5", "5", "amber"],
  ];
  return (
    <AnimStage
      label="Looping animation: the 2 by 2 table for a to b with prices insert 1, delete 1, substitute 5. dp[1][1] takes the minimum of above plus 1, left plus 1 and diagonal plus 5, which is 2"
      step={step}
      total={5}
      beatText={beats[step]}
    >
      <T x={gx + 26} y={30} size={12.5} mono weight={700}>{Q("")}</T>
      <T x={gx + cw + 26} y={30} size={12.5} mono weight={700}>b</T>
      <T x={gx - 18} y={gy + 26} size={12.5} mono weight={700}>{Q("")}</T>
      <T x={gx - 18} y={gy + ch + 26} size={12.5} mono weight={700}>a</T>
      <T x={gx + cw} y={12} size={11} fill={SC.muted}>target</T>
      <T x={14} y={gy + 6} anchor="start" size={11} fill={SC.muted}>source</T>
      <DpGrid gx={gx} gy={gy} cw={cw} ch={ch} vals={vals} tones={tones} fs={16} />
      <G on={step >= 2 && step <= 3}>
        <T x={gx + cw + 26} y={gy + ch + 31} size={18} mono fill={SC.accent} weight={700}>?</T>
        <CellArrow gx={gx} gy={gy} cw={cw} ch={ch} from={[0, 1]} to={[1, 1]} color={SC.blue} cut={0.3} />
        <CellArrow gx={gx} gy={gy} cw={cw} ch={ch} from={[1, 0]} to={[1, 1]} color={SC.green} cut={0.3} />
        <CellArrow gx={gx} gy={gy} cw={cw} ch={ch} from={[0, 0]} to={[1, 1]} color={SC.amber} cut={0.3} />
      </G>

      <G on={step === 0}>
        <rect x="206" y="40" width="226" height="94" rx="10" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
        <T x={319} y={64} size={12} mono weight={700}>ins 1  delete 1  sub 5</T>
        <T x={319} y={86} size={11.5} fill={SC.ink}>source a, target b</T>
        <T x={319} y={106} size={11} fill={SC.muted} weight={500}>the table has (1+1) rows</T>
        <T x={319} y={122} size={11} fill={SC.muted} weight={500}>and (1+1) columns</T>
      </G>
      <G on={step === 1}>
        <rect x="206" y="40" width="226" height="94" rx="10" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
        <T x={319} y={64} size={12} mono weight={700}>first row: j * ins</T>
        <T x={319} y={84} size={11.5} fill={SC.ink}>dp[0][1] = 1 * 1 = 1</T>
        <T x={319} y={106} size={12} mono weight={700}>first column: i * delete</T>
        <T x={319} y={126} size={11.5} fill={SC.ink}>dp[1][0] = 1 * 1 = 1</T>
      </G>
      <G on={step >= 2 && step <= 4}>
        {cands.map(([lbl, expr, val, tone], k) => {
          const y = 40 + k * 34;
          const win = step >= 3 && val === "2";
          const lose = step >= 3 && val === "5";
          return (
            <g key={lbl} opacity={lose && step === 4 ? 0.5 : 1}>
              <rect x="206" y={y} width="226" height="28" rx="8" fill={TONE[tone].f} stroke={win && step === 4 ? SC.green : TONE[tone].s} strokeWidth={win && step === 4 ? 2.2 : 1.3} />
              <T x={216} y={y + 18} anchor="start" size={11} fill={SC.ink}>{lbl}</T>
              <T x={424} y={y + 18} anchor="end" size={11.5} mono fill={TONE[tone].t} weight={700}>
                {step >= 3 ? `${expr.replace("dp[0][1]", "1").replace("dp[1][0]", "1").replace("dp[0][0]", "0")} = ${val}` : expr}
              </T>
            </g>
          );
        })}
      </G>
      <G on={step >= 3}>
        <T x={319} y={158} size={12} mono fill={step === 4 ? SC.green : SC.ink} weight={700}>
          {step === 4 ? "min(2, 2, 5) = 2" : "a is not b, so diagonal pays sub"}
        </T>
      </G>
      <G on={step === 4}>
        <T x={319} y={178} size={11} mono fill={SC.muted} weight={500}>python3 main.py a b 1 1 5 : 2</T>
      </G>
    </AnimStage>
  );
}

/* ── 11 · s2py-fill-catcut · fill the whole table for cat to cut ──── */
const A11 = "cat";
const B11 = "cut";
const DP11 = [
  [0, 1, 2, 3],
  [1, 0, 1, 2],
  [2, 1, 2, 3],
  [3, 2, 3, 2],
];
const STEP_CELLS = [
  [],
  [[1, 1]],
  [[1, 2], [1, 3]],
  [[2, 1], [2, 2], [2, 3]],
  [[3, 1], [3, 2]],
  [[3, 3]],
  [],
];
const FOCUS11 = [null, [1, 1], [1, 2], [2, 2], [3, 1], [3, 3], [3, 3]];

function cands11(i, j) {
  const up = DP11[i - 1][j] + 1;
  const left = DP11[i][j - 1] + 1;
  const same = A11[i - 1] === B11[j - 1];
  const diag = DP11[i - 1][j - 1] + (same ? 0 : 5);
  const m = Math.min(up, left, diag);
  return {
    up,
    left,
    diag,
    m,
    same,
    upV: DP11[i - 1][j],
    leftV: DP11[i][j - 1],
    diagV: DP11[i - 1][j - 1],
    win: [up === m && "up", left === m && "left", diag === m && "diag"].filter(Boolean),
  };
}

function AnimFillCatCut() {
  const step = useStoryPhase(7, 2300, 6);
  const beats = [
    "1. Edges first: j * ins, i * delete",
    "2. c = c: the diagonal is free, 0",
    "3. Row c: take the cheapest of three",
    "4. dp[2][2]: up and left tie at 2",
    "5. Row t: dp[3][1] = 2, dp[3][2] = 3",
    "6. t = t: diagonal is free, dp[3][3] = 2",
    "7. Bottom-right cell = answer: 2",
  ];
  const gx = 40;
  const gy = 46;
  const cw = 44;
  const ch = 30;
  const filled = new Set();
  for (let i = 0; i < 4; i += 1) {
    filled.add(`${i}-0`);
    filled.add(`0-${i}`);
  }
  for (let s = 1; s <= step; s += 1) STEP_CELLS[s].forEach(([i, j]) => filled.add(`${i}-${j}`));
  const vals = DP11.map((row, i) => row.map((v, j) => (filled.has(`${i}-${j}`) ? v : null)));
  const focus = FOCUS11[step];
  const c = focus ? cands11(focus[0], focus[1]) : null;
  const tones = {};
  for (let i = 0; i < 4; i += 1) {
    tones[`${i}-0`] = "muted";
    tones[`0-${i}`] = "muted";
  }
  if (step >= 1) tones["1-1"] = "green";
  if (step >= 5) tones["3-3"] = "green";
  if (focus && step >= 2 && step <= 4) {
    c.win.forEach((w) => {
      const [wi, wj] = w === "up" ? [focus[0] - 1, focus[1]] : w === "left" ? [focus[0], focus[1] - 1] : [focus[0] - 1, focus[1] - 1];
      tones[`${wi}-${wj}`] = "blue";
    });
    tones[`${focus[0]}-${focus[1]}`] = "accent";
  }
  if (step === 6) tones["3-3"] = "green";
  const arrowFrom = (w) => (w === "up" ? [focus[0] - 1, focus[1]] : w === "left" ? [focus[0], focus[1] - 1] : [focus[0] - 1, focus[1] - 1]);
  return (
    <AnimStage
      label="Looping animation: the table for cat to cut with prices 1,1,5 fills in row by row. Each cell takes the cheapest of up plus delete, left plus insert and diagonal plus 0 or 5, ending with dp[3][3] equals 2"
      step={step}
      total={7}
      beatText={beats[step]}
    >
      <T x={gx + 2 * cw} y={12} size={11} fill={SC.muted}>target: c u t</T>
      {TGT9.map((ch2, j) => (
        <T key={`c${j}`} x={gx + j * cw + 20} y={gy - 6} size={12.5} mono weight={700}>{ch2 === "" ? Q("") : ch2}</T>
      ))}
      {SRC9.map((ch2, i) => (
        <T key={`r${i}`} x={gx - 14} y={gy + i * ch + 19} size={12.5} mono weight={700}>{ch2 === "" ? Q("") : ch2}</T>
      ))}
      <T x={4} y={gy - 6} anchor="start" size={10.5} fill={SC.muted}>source</T>
      <DpGrid gx={gx} gy={gy} cw={cw} ch={ch} vals={vals} tones={tones} fs={13} />

      {/* free diagonals on the two match cells */}
      <G on={step >= 1}>
        <CellArrow gx={gx} gy={gy} cw={cw} ch={ch} from={[0, 0]} to={[1, 1]} color={SC.green} cut={0.3} />
      </G>
      <G on={step >= 5}>
        <CellArrow gx={gx} gy={gy} cw={cw} ch={ch} from={[2, 2]} to={[3, 3]} color={SC.green} cut={0.3} />
      </G>
      {focus && step >= 2 && step <= 4 &&
        c.win.map((w) => {
          const f = arrowFrom(w);
          return <CellArrow key={w} gx={gx} gy={gy} cw={cw} ch={ch} from={f} to={focus} color={SC.accent} cut={0.3} />;
        })}

      <motion.g key={step} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={STORY_TRANS}>
        <rect x="232" y="36" width="200" height="132" rx="10" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
        {step === 0 && (
          <g>
            <T x={244} y={58} anchor="start" size={11} fill={SC.muted}>the edges come first</T>
            <T x={244} y={82} anchor="start" size={12} mono weight={700}>dp[0][j] = j * ins</T>
            <T x={244} y={104} anchor="start" size={12} mono weight={700}>dp[i][0] = i * delete</T>
            <T x={244} y={132} anchor="start" size={11} fill={SC.muted}>every other cell takes</T>
            <T x={244} y={148} anchor="start" size={11} fill={SC.muted}>the cheapest of 3 moves</T>
          </g>
        )}
        {focus && step >= 1 && step <= 5 && (
          <g>
            <T x={244} y={56} anchor="start" size={12.5} mono fill={SC.accent} weight={700}>{`dp[${focus[0]}][${focus[1]}]: ${A11[focus[0] - 1]} vs ${B11[focus[1] - 1]}`}</T>
            <T x={244} y={78} anchor="start" size={11} mono fill={c.win.includes("up") ? SC.green : SC.ink}>{`up    ${c.upV} + delete 1 = ${c.up}`}</T>
            <T x={244} y={96} anchor="start" size={11} mono fill={c.win.includes("left") ? SC.green : SC.ink}>{`left  ${c.leftV} + insert 1 = ${c.left}`}</T>
            <T x={244} y={114} anchor="start" size={11} mono fill={c.win.includes("diag") ? SC.green : SC.ink}>
              {c.same ? `diag  ${c.diagV} + match 0 = ${c.diag}` : `diag  ${c.diagV} + sub 5 = ${c.diag}`}
            </T>
            <T x={244} y={142} anchor="start" size={12} mono fill={SC.green} weight={700}>{`min = ${c.m}`}</T>
            <T x={244} y={158} anchor="start" size={11} fill={SC.muted} weight={500}>
              {c.win.length > 1 ? `tie: ${c.win.join(" and ")}` : `winner: ${c.win[0]}`}
            </T>
          </g>
        )}
        {step === 6 && (
          <g>
            <T x={244} y={58} anchor="start" size={11} fill={SC.muted}>bottom-right cell</T>
            <T x={244} y={88} anchor="start" size={20} mono fill={SC.green} weight={700}>dp[3][3] = 2</T>
            <T x={244} y={114} anchor="start" size={11} fill={SC.ink}>cat to cut costs 2</T>
            <T x={244} y={132} anchor="start" size={11} fill={SC.muted} weight={500}>python3 main.py</T>
            <T x={244} y={148} anchor="start" size={11} mono fill={SC.muted} weight={500}>cat cut 1 1 5 : 2</T>
          </g>
        )}
      </motion.g>
    </AnimStage>
  );
}

/* ── registry ─────────────────────────────────────────────────────── */
const OWN_SCENES = {
  "s2py-signboard": AnimSignboard,
  "s2py-price-dial": AnimPriceDial,
  "s2py-norvig": AnimNorvig,
  "s2py-recursion-tree": AnimRecursionTree,
  "s2py-explosion": AnimExplosion,
  "s2py-bellman": AnimBellman,
  "s2py-ones": AnimOnes,
  "s2py-memo-tab": AnimMemoTab,
  "s2py-table-meaning": AnimTableMeaning,
  "s2py-fill-ab": AnimFillAb,
  "s2py-fill-catcut": AnimFillCatCut,
};

export const S2DSA2_STORY_SCENES = { ...OWN_SCENES, ...S2DSA2_STORY_SCENES_2 };

export function S2Dsa2StoryScene({ sceneKey }) {
  const Scene = S2DSA2_STORY_SCENES[sceneKey] || AnimSignboard;
  return <Scene />;
}

export default S2Dsa2StoryScene;
