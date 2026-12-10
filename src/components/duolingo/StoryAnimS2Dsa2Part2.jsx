import React from "react";
import { motion } from "framer-motion";
import { STORY_TRANS, SC, FONT, MONO, useStoryPhase, AnimStage } from "./storyAnimBase.jsx";
import { Tick, Cross, TONE, Pill } from "./StoryAnimS2Dsa2Shared.jsx";

/* ═══════════════════════════════════════════════════════════════════
   12 LOOPING STORY SCENES · S2 DSA II (Python) · units 5 to 11
   traceback, ties, two_row, the cost swap, replay, tests, benchmark samples,
   the benchmark race, growth, the viva pitch, the last drill and the wider syllabus.
   Every number on screen comes from main.py output or from results.csv
   (the project's real benchmark file), as quoted in dsa2StringTransformCurriculum.js.
   ═══════════════════════════════════════════════════════════════════ */

const T = ({ x, y, size = 11, fill = SC.ink, anchor = "middle", weight = 600, mono = false, children, ...rest }) => (
  <text x={x} y={y} textAnchor={anchor} fill={fill} fontSize={size} fontFamily={mono ? MONO : FONT} fontWeight={weight} {...rest}>
    {children}
  </text>
);

const Box = ({ x, y, w, h, tone = "ink", rx = 6, sw = 1.4, dashed = false }) => {
  const c = TONE[tone];
  return <rect x={x} y={y} width={w} height={h} rx={rx} fill={c.f} stroke={c.s} strokeWidth={sw} strokeDasharray={dashed ? "3 3" : undefined} />;
};

const fade = (on, delay = 0) => ({ initial: false, animate: { opacity: on ? 1 : 0 }, transition: { ...STORY_TRANS, delay: on ? delay : 0 } });

/* The cat -> cut table with costs (1,1,5), as printed by full_dp. */
const GRID = [
  [0, 1, 2, 3],
  [1, 0, 1, 2],
  [2, 1, 2, 3],
  [3, 2, 3, 2],
];
const ROWL = ["∅", "c", "a", "t"];
const COLL = ["∅", "c", "u", "t"];

/* ── s2py-traceback · walk back from dp[3][3] ───────────────────── */
const TB_GX = 56;
const TB_GY = 38;
const TB_CW = 44;
const TB_CH = 30;
const tbc = (i, j) => ({ x: TB_GX + j * TB_CW + TB_CW / 2, y: TB_GY + i * TB_CH + TB_CH / 2 });
const TB_PATH = [
  [3, 3],
  [2, 2],
  [2, 1],
  [1, 1],
  [0, 0],
];
const TB_MOVES = [
  { label: "match t", glyph: "↖", tone: "green" },
  { label: "insert u", glyph: "←", tone: "blue" },
  { label: "delete a", glyph: "↑", tone: "amber" },
  { label: "match c", glyph: "↖", tone: "green" },
];

function PathArrow({ p, q }) {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const a = { x: p.x + ux * 11, y: p.y + uy * 11 };
  const b = { x: q.x - ux * 11, y: q.y - uy * 11 };
  const mx = a.x + (b.x - a.x) * 0.7;
  const my = a.y + (b.y - a.y) * 0.7;
  const nx = -uy;
  const ny = ux;
  const pts = `${mx + ux * 5},${my + uy * 5} ${mx - ux * 3 + nx * 4},${my - uy * 3 + ny * 4} ${mx - ux * 3 - nx * 4},${my - uy * 3 - ny * 4}`;
  return (
    <g>
      <motion.line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={SC.accent} strokeWidth="2.4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={STORY_TRANS} />
      <motion.polygon points={pts} fill={SC.accent} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...STORY_TRANS, delay: 0.3 }} />
    </g>
  );
}

function AnimTraceback() {
  const step = useStoryPhase(6, 2100, 5);
  const beats = [
    "1. Start at the bottom-right cell: dp[3][3] = 2, the answer",
    "2. t = t, so the step is match t. Move diagonally to (2, 2)",
    "3. a ≠ u. Substitute would need 0 + 5, not 2. Insert fits: 1 + 1 = 2",
    "4. Nothing else fits at (2, 1), so the step is delete a. Move up",
    "5. c = c, so the step is match c. Move diagonally to (0, 0)",
    "6. We are at (0, 0), so we stop. edits.reverse() fixes the order",
  ];
  const at = Math.min(step, 4);
  const cur = tbc(...TB_PATH[at]);
  const visited = new Set(TB_PATH.slice(0, at + 1).map(([i, j]) => `${i}-${j}`));
  return (
    <AnimStage label="Looping animation of the traceback through the cat to cut table, walking from the bottom-right cell back to the top-left" step={step} total={6} beatText={beats[step]}>
      {COLL.map((c, j) => (
        <T key={`c${j}`} x={TB_GX + j * TB_CW + TB_CW / 2} y={TB_GY - 9} fill={SC.muted} mono>{c}</T>
      ))}
      {ROWL.map((r, i) => (
        <T key={`r${i}`} x={TB_GX - 13} y={TB_GY + i * TB_CH + TB_CH / 2 + 4} fill={SC.muted} mono>{r}</T>
      ))}
      {GRID.map((row, i) =>
        row.map((v, j) => {
          const on = visited.has(`${i}-${j}`);
          const border = i === 0 || j === 0;
          return (
            <rect
              key={`b${i}-${j}`}
              x={TB_GX + j * TB_CW + 1.5}
              y={TB_GY + i * TB_CH + 1.5}
              width={TB_CW - 3}
              height={TB_CH - 3}
              rx="5"
              fill={on ? SC.accentSoft : border ? SC.fill : SC.paper}
              stroke={on ? SC.accent : SC.line}
              strokeWidth={on ? 1.8 : 1.2}
            />
          );
        })
      )}
      {TB_PATH.slice(1, at + 1).map((q, k) => (
        <PathArrow key={k} p={tbc(...TB_PATH[k])} q={tbc(...q)} />
      ))}
      {GRID.map((row, i) =>
        row.map((v, j) => {
          const on = visited.has(`${i}-${j}`);
          const c = tbc(i, j);
          return (
            <text key={`t${i}-${j}`} x={c.x} y={c.y + 4.5} textAnchor="middle" fill={on ? SC.accent : SC.ink} fontSize="13" fontFamily={MONO} fontWeight="700">{v}</text>
          );
        })
      )}
      <motion.circle initial={false} animate={{ cx: cur.x, cy: cur.y }} transition={STORY_TRANS} r="13.5" fill="none" stroke={SC.accent} strokeWidth="2" strokeDasharray="3 2.5" />
      <Box x={TB_GX} y={166} w={176} h={20} tone="muted" rx={7} sw={1.2} />
      <T x={TB_GX + 88} y={180} size={10.5} fill={SC.muted} mono>ins=1  delete=1  sub=5</T>

      <T x={252} y={42} size={11.5} fill={step === 5 ? SC.accent : SC.muted} anchor="start" mono>
        {step === 5 ? "after edits.reverse()" : "edits, found backwards"}
      </T>
      {TB_MOVES.map((m, k) => {
        const slot = step === 5 ? 3 - k : k;
        return (
          <motion.g key={k} initial={false} animate={{ opacity: step >= k + 1 ? 1 : 0, y: slot * 29 }} transition={STORY_TRANS}>
            <Pill x={252} y={52} w={176} h={24} text={`${m.glyph}  ${m.label}`} tone={m.tone} size={12} mono />
          </motion.g>
        );
      })}
      <motion.g {...fade(step === 5)}>
        <Tick x={414} y={180} />
        <T x={402} y={184} size={10.5} fill={SC.green} anchor="end" mono>reading order</T>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2py-tiebreak · ties and edits.reverse() ───────────────────── */
const TIE_CAND = [
  { key: "delete", text: "↓ delete  1 + 1 = 2" },
  { key: "insert", text: "→ insert  1 + 1 = 2" },
  { key: "sub", text: "↘ sub     0 + 2 = 2" },
];
const TIE_LADDER = ["1  match?", "2  substitute?", "3  insert?", "4  else delete"];

function AnimTieBreak() {
  const step = useStoryPhase(6, 2200, 5);
  const beats = [
    "1. With (1, 1, 2) three moves tie at dp[2][2] = 2",
    "2. The code asks in order: match? substitute? insert? else delete",
    "3. a ≠ u, so no match. Substitute fits: 0 + 2 = 2. It is chosen",
    "4. With sub = 5 substitute is 0 + 5, so insert fits: the path changes",
    "5. The traceback collects steps from the end, so the list is backwards",
    "6. edits.reverse() puts the steps in reading order",
  ];
  const sub5 = step === 3;
  const grid = step <= 3;
  const gx = 34;
  const gy = 54;
  const cw = 52;
  const ch = 38;
  const cells = [
    [0, 1],
    [1, 2],
  ];
  const picked = step === 2 ? "sub" : step === 3 ? "insert" : null;
  const ladderState = (k) => {
    if (step === 2) return k === 0 ? "no" : k === 1 ? "yes" : "idle";
    if (step === 3) return k <= 1 ? "no" : k === 2 ? "yes" : "idle";
    return "ask";
  };
  const chips = [
    { text: "match t", tone: "green", from: 0, to: 2 },
    { text: "substitute a→u", tone: "accent", from: 1, to: 1 },
    { text: "match c", tone: "green", from: 2, to: 0 },
  ];
  return (
    <AnimStage label="Looping animation of a three-way tie in the edit table, the order in which the traceback tries moves, and the final reverse of the edit list" step={step} total={6} beatText={beats[step]}>
      <motion.g {...fade(grid)}>
        <T x={gx + cw} y={gy - 18} size={10.5} fill={SC.muted} mono>{sub5 ? "costs (1, 1, 5)" : "costs (1, 1, 2)"}</T>
        {["c", "u"].map((c, j) => (
          <T key={c} x={gx + j * cw + cw / 2} y={gy - 5} fill={SC.muted} mono>{c}</T>
        ))}
        {["c", "a"].map((r, i) => (
          <T key={r} x={gx - 11} y={gy + i * ch + ch / 2 + 4} fill={SC.muted} mono>{r}</T>
        ))}
        {cells.map((row, i) =>
          row.map((v, j) => {
            const target = i === 1 && j === 1;
            return (
              <g key={`${i}-${j}`}>
                <rect x={gx + j * cw + 1.5} y={gy + i * ch + 1.5} width={cw - 3} height={ch - 3} rx="6" fill={target ? SC.accentSoft : SC.paper} stroke={target ? SC.accent : SC.line} strokeWidth={target ? 2 : 1.3} />
                <text x={gx + j * cw + cw / 2} y={gy + i * ch + ch / 2 + 5} textAnchor="middle" fill={target ? SC.accent : SC.ink} fontSize="14" fontFamily={MONO} fontWeight="700">{v}</text>
              </g>
            );
          })
        )}
        {/* three neighbours feed the target cell: one small arrow head each */}
        {[
          { key: "delete", color: SC.amber, pts: `${gx + cw + cw / 2 - 5},${gy + ch - 9} ${gx + cw + cw / 2 + 5},${gy + ch - 9} ${gx + cw + cw / 2},${gy + ch + 2}` },
          { key: "insert", color: SC.blue, pts: `${gx + cw - 9},${gy + ch + ch / 2 - 5} ${gx + cw - 9},${gy + ch + ch / 2 + 5} ${gx + cw + 2},${gy + ch + ch / 2}` },
          { key: "sub", color: SC.accent, pts: `${gx + cw - 9},${gy + ch - 3} ${gx + cw - 3},${gy + ch - 9} ${gx + cw + 3},${gy + ch + 3}` },
        ].map((a) => (
          <motion.polygon key={a.key} points={a.pts} fill={picked === a.key ? SC.green : a.color} initial={false} animate={{ opacity: picked && picked !== a.key ? 0.3 : 1 }} transition={STORY_TRANS} />
        ))}

        {/* the three candidate moves */}
        <T x={152} y={gy - 5} size={10.5} fill={SC.muted} anchor="start" mono>moves into dp[2][2]</T>
        {TIE_CAND.map((c, k) => {
          const isPick = picked === c.key;
          const dim = picked && !isPick && !(sub5 && c.key === "sub");
          const text = c.key === "sub" && sub5 ? "↘ sub     0 + 5 = 5" : c.text;
          const tone = isPick ? "green" : sub5 && c.key === "sub" ? "muted" : c.key === "delete" ? "amber" : c.key === "insert" ? "blue" : "accent";
          return (
            <motion.g key={c.key} initial={false} animate={{ opacity: dim ? 0.4 : 1 }} transition={STORY_TRANS}>
              <Box x={152} y={gy + k * 30} w={150} h={24} tone={tone} rx={7} sw={isPick ? 2 : 1.2} />
              <T x={160} y={gy + k * 30 + 16} size={11} anchor="start" mono fill={isPick ? SC.green : SC.ink}>{text}</T>
              {sub5 && c.key === "sub" && <Cross x={292} y={gy + k * 30 + 12} color={SC.amber} />}
            </motion.g>
          );
        })}

        {/* the order the code asks the questions */}
        <motion.g {...fade(step >= 1)}>
          <T x={316} y={gy - 5} size={10.5} fill={SC.muted} anchor="start" mono>the code asks</T>
          {TIE_LADDER.map((label, k) => {
            const st = ladderState(k);
            const tone = st === "yes" ? "green" : st === "no" ? "amber" : "muted";
            return (
              <motion.g key={label} initial={false} animate={{ opacity: st === "idle" ? 0.35 : 1 }} transition={STORY_TRANS}>
                <Box x={316} y={gy + k * 26} w={112} h={21} tone={tone} rx={6} sw={st === "yes" ? 2 : 1.2} />
                <T x={324} y={gy + k * 26 + 14.5} size={10.5} anchor="start" mono fill={st === "yes" ? SC.green : SC.ink}>{label}</T>
                {st === "yes" && <Tick x={414} y={gy + k * 26 + 10.5} />}
                {st === "no" && <Cross x={414} y={gy + k * 26 + 10.5} color={SC.amber} />}
              </motion.g>
            );
          })}
        </motion.g>

        {/* outcome strip */}
        <motion.g {...fade(step >= 2)}>
          <Box x={20} y={160} w={400} h={26} tone={step === 2 ? "accent" : "green"} rx={8} sw={1.3} />
          <T x={220} y={177} size={11} mono>
            {step === 2 ? "sub=2: match c, substitute a→u, match t  (cost 2)" : "sub=5: match c, delete a, insert u, match t  (cost 2)"}
          </T>
        </motion.g>
      </motion.g>

      {/* part 2: build backwards, then reverse */}
      <motion.g {...fade(step >= 4)}>
        <T x={220} y={36} size={12} fill={step === 5 ? SC.green : SC.amber} mono>
          {step === 5 ? "after edits.reverse()  →" : "←  traceback adds steps from the end"}
        </T>
        <line x1={40} y1={46} x2={400} y2={46} stroke={step === 5 ? SC.green : SC.amber} strokeWidth="2" strokeLinecap="round" />
        <polygon points={step === 5 ? "408,46 398,41 398,51" : "32,46 42,41 42,51"} fill={step === 5 ? SC.green : SC.amber} />
        {chips.map((c, k) => (
          <motion.g key={c.text} initial={false} animate={{ x: (step === 5 ? c.to : c.from) * 142 }} transition={STORY_TRANS}>
            <Pill x={14} y={66} w={124} h={38} text={c.text} tone={c.tone} size={11.5} mono />
            <T x={76} y={124} size={10.5} fill={SC.muted} mono>found {["1st", "2nd", "3rd"][c.from]}</T>
          </motion.g>
        ))}
        <T x={220} y={166} size={11.5} fill={step === 5 ? SC.green : SC.muted} mono>
          {step === 5 ? "edits.reverse()" : "edits.append(...)"}
        </T>
        <T x={220} y={184} size={10.5} fill={SC.muted}>
          {step === 5 ? "now the list reads from the start of the words" : "each new step goes to the end of the list"}
        </T>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2py-two-rows · prev and cur ───────────────────────────────── */
const TR_GX = 30;
const TR_GY = 38;
const TR_CW = 36;
const TR_CH = 25;
const TR_PREV = [
  [0, 1, 2, 3],
  [0, 1, 2, 3],
  [1, 0, 1, 2],
  [2, 1, 2, 3],
  [3, 2, 3, 2],
];
const TR_CUR = [null, [1, 0, 1, 2], [2, 1, 2, 3], [3, 2, 3, 2], [3, 2, 3, 2]];

function AnimTwoRows() {
  const step = useStoryPhase(5, 2200, 4);
  const beats = [
    "1. Row 0 becomes prev = [0, 1, 2, 3]. No other row is stored",
    "2. i = 1: cur is built from prev, giving [1, 0, 1, 2]",
    "3. prev = cur. The old row is dropped. i = 2 gives [2, 1, 2, 3]",
    "4. prev = cur again. i = 3 gives [3, 2, 3, 2]",
    "5. The last row is in prev. Return prev[-1] = 2, with tiny memory",
  ];
  const prevRow = [0, 0, 1, 2, 3][step];
  const curRow = [null, 1, 2, 3, null][step];
  const status = (r) => (r === prevRow ? "prev" : r === curRow ? "cur" : r < prevRow ? "gone" : "future");
  const prev = TR_PREV[step];
  const cur = TR_CUR[step];
  const showBars = step === 4;
  return (
    <AnimStage label="Looping animation of two_row keeping only a prev row and a cur row while the cat to cut table rows fade away" step={step} total={5} beatText={beats[step]}>
      <T x={TR_GX + 2 * TR_CW} y={TR_GY - 20} size={10.5} fill={SC.muted} mono>the full table</T>
      {COLL.map((c, j) => (
        <T key={j} x={TR_GX + j * TR_CW + TR_CW / 2} y={TR_GY - 6} size={11} fill={SC.muted} mono>{c}</T>
      ))}
      {GRID.map((row, i) => {
        const st = status(i);
        const tone = st === "prev" ? "blue" : st === "cur" ? "amber" : "muted";
        return (
          <g key={i}>
            <T x={TR_GX - 10} y={TR_GY + i * TR_CH + TR_CH / 2 + 4} size={11} fill={SC.muted} mono>{ROWL[i]}</T>
            {row.map((v, j) => {
              const live = st === "prev" || st === "cur";
              const c = TONE[tone];
              return (
                <g key={j}>
                  <rect x={TR_GX + j * TR_CW + 1.5} y={TR_GY + i * TR_CH + 1.5} width={TR_CW - 3} height={TR_CH - 3} rx="5" fill={live ? c.f : "none"} stroke={live ? c.s : SC.line} strokeWidth={live ? 1.7 : 1.1} strokeDasharray={live ? undefined : "3 3"} />
                  <motion.text initial={false} animate={{ opacity: live ? 1 : st === "gone" ? 0.22 : 0 }} transition={STORY_TRANS} x={TR_GX + j * TR_CW + TR_CW / 2} y={TR_GY + i * TR_CH + TR_CH / 2 + 4.5} textAnchor="middle" fill={SC.ink} fontSize="12" fontFamily={MONO} fontWeight="700">
                    {v}
                  </motion.text>
                </g>
              );
            })}
            {st === "prev" && <T x={TR_GX + 4 * TR_CW + 5} y={TR_GY + i * TR_CH + TR_CH / 2 + 4} size={10.5} fill={SC.blue} anchor="start" mono>prev</T>}
            {st === "cur" && <T x={TR_GX + 4 * TR_CW + 5} y={TR_GY + i * TR_CH + TR_CH / 2 + 4} size={10.5} fill={SC.amber} anchor="start" mono>cur</T>}
          </g>
        );
      })}

      {/* the two variables */}
      <T x={236} y={TR_GY - 6} size={11.5} fill={SC.blue} anchor="start" mono>prev</T>
      {prev.map((v, k) => {
        const last = step === 4 && k === 3;
        return (
          <g key={`p${k}`}>
            <rect x={236 + k * 39} y={TR_GY} width="35" height="26" rx="6" fill={last ? SC.greenSoft : SC.blueSoft} stroke={last ? SC.green : SC.blue} strokeWidth={last ? 2.2 : 1.6} />
            <text x={236 + k * 39 + 17.5} y={TR_GY + 18} textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="700">{v}</text>
          </g>
        );
      })}
      <T x={236} y={TR_GY + 52} size={11.5} fill={SC.amber} anchor="start" mono>
        {step === 4 ? "cur (same list as prev)" : "cur"}
      </T>
      {[0, 1, 2, 3].map((k) => (
        <g key={`c${k}`}>
          <rect x={236 + k * 39} y={TR_GY + 58} width="35" height="26" rx="6" fill={cur && step !== 4 ? SC.amberSoft : "none"} stroke={cur ? SC.amber : SC.line} strokeWidth={cur ? 1.6 : 1.2} strokeDasharray={cur && step !== 4 ? undefined : "3 3"} opacity={step === 4 ? 0.5 : 1} />
          {cur && <text x={236 + k * 39 + 17.5} y={TR_GY + 76} textAnchor="middle" fill={SC.ink} fontSize="13" fontFamily={MONO} fontWeight="700" opacity={step === 4 ? 0.5 : 1}>{cur[k]}</text>}
        </g>
      ))}
      <motion.g {...fade(step === 4)}>
        <T x={236} y={TR_GY + 106} size={11.5} fill={SC.green} anchor="start" mono>return prev[-1]  →  2</T>
      </motion.g>

      {/* bottom strip: the code line, then the memory bars */}
      <motion.g {...fade(!showBars)}>
        <Box x={20} y={160} w={400} h={26} tone="muted" rx={8} sw={1.2} />
        <T x={220} y={177} size={11} mono>
          {step === 0 ? "prev = [j * ins for j in range(len(b) + 1)]" : step === 1 ? "cur = [i * delete] + [0] * len(b)" : "prev = cur      # the old prev is freed"}
        </T>
      </motion.g>
      <motion.g {...fade(showBars)}>
        <T x={14} y={154} size={10.5} fill={SC.muted} anchor="start">peak bytes at length 128 (tracemalloc)</T>
        <T x={14} y={171} size={10.5} fill={SC.ink} anchor="start" mono>full_dp</T>
        <rect x={74} y={161} width="250" height="13" rx="3" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.2" />
        <T x={330} y={172} size={10.5} fill={SC.amber} anchor="start" mono>138,192 B</T>
        <T x={14} y={188} size={10.5} fill={SC.ink} anchor="start" mono>two_row</T>
        <rect x={74} y={178} width="6" height="13" rx="2" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.2" />
        <T x={88} y={189} size={10.5} fill={SC.green} anchor="start" mono>3,248 B</T>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2py-swap · why ins and delete swap ────────────────────────── */
function WordTiles({ word, x, y, tones, motionY }) {
  return (
    <motion.g initial={false} animate={{ y: motionY }} transition={STORY_TRANS}>
      {word.split("").map((ch, k) => {
        const c = TONE[tones[k] || "ink"];
        return (
          <g key={k}>
            <rect x={x + k * 30} y={y} width="26" height="28" rx="6" fill={c.f} stroke={c.s} strokeWidth="1.6" />
            <text x={x + k * 30 + 13} y={y + 19} textAnchor="middle" fill={c.t} fontSize="15" fontFamily={MONO} fontWeight="700">{ch}</text>
          </g>
        );
      })}
    </motion.g>
  );
}

function AnimSwap() {
  const step = useStoryPhase(5, 2300, 3);
  const beats = [
    "1. ab → abcd with ins=1, delete=4 costs 2: two inserts at 1 each",
    "2. len(b) > len(a), so two_row swaps the strings: a = abcd, b = ab",
    "3. It also runs ins, delete = delete, ins. Now ins = 4, delete = 1",
    "4. The rows end at prev[-1] = 2. Two deletes at 1 each: still 2",
    "5. Bug: swap only the strings. Two deletes at 4 each give 8",
  ];
  const swappedStrings = step >= 1;
  const swappedCosts = step === 2 || step === 3;
  const wTones = step === 0 ? ["muted", "muted", "blue", "blue"] : ["muted", "muted", "amber", "amber"];
  return (
    <AnimStage label="Looping animation showing two_row swapping the strings and also swapping the insert and delete costs, then the bug when only the strings are swapped" step={step} total={5} beatText={beats[step]}>
      <T x={16} y={46} size={11} fill={SC.muted} anchor="start" mono>a</T>
      <T x={16} y={86} size={11} fill={SC.muted} anchor="start" mono>b</T>
      <WordTiles word="ab" x={34} y={28} tones={["ink", "ink"]} motionY={swappedStrings ? 40 : 0} />
      <WordTiles word="abcd" x={34} y={68} tones={wTones.map((t, k) => (k < 2 ? "ink" : t === "muted" ? "ink" : t))} motionY={swappedStrings ? -40 : 0} />

      {/* the two prices and the values that cross over */}
      <T x={18} y={134} size={11} fill={SC.muted} anchor="start" mono>ins</T>
      <T x={112} y={134} size={11} fill={SC.muted} anchor="start" mono>delete</T>
      <rect x={18} y={140} width="78" height="28" rx="7" fill="none" stroke={SC.line} strokeWidth="1.3" strokeDasharray="3 3" />
      <rect x={112} y={140} width="78" height="28" rx="7" fill="none" stroke={SC.line} strokeWidth="1.3" strokeDasharray="3 3" />
      <motion.g initial={false} animate={{ x: swappedCosts ? 94 : 0 }} transition={STORY_TRANS}>
        <rect x={37} y={144} width="40" height="20" rx="6" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.6" />
        <T x={57} y={158.5} size={12} fill={SC.green} mono>1</T>
      </motion.g>
      <motion.g initial={false} animate={{ x: swappedCosts ? -94 : 0 }} transition={STORY_TRANS}>
        <rect x={131} y={144} width="40" height="20" rx="6" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.6" />
        <T x={151} y={158.5} size={12} fill={SC.amber} mono>4</T>
      </motion.g>
      <T x={18} y={186} size={10.5} fill={SC.muted} anchor="start" mono>sub = 10</T>

      {/* right panel */}
      <rect x={238} y={20} width="192" height="150" rx="10" fill={SC.paper} stroke={SC.line} strokeWidth="1.3" />
      <motion.g {...fade(step === 0)}>
        <T x={334} y={42} size={13} mono>ab → abcd</T>
        <T x={256} y={72} size={12} anchor="start" mono fill={SC.blue}>insert c   + 1</T>
        <T x={256} y={96} size={12} anchor="start" mono fill={SC.blue}>insert d   + 1</T>
        <line x1={256} y1={108} x2={412} y2={108} stroke={SC.line} strokeWidth="1.2" />
        <T x={256} y={132} size={13} anchor="start" mono fill={SC.green}>total = 2</T>
      </motion.g>
      <motion.g {...fade(step === 1)}>
        <T x={334} y={42} size={13} mono>abcd → ab</T>
        <T x={334} y={74} size={11}>same job, read backwards</T>
        <T x={334} y={98} size={11}>each insert is now a delete</T>
        <T x={334} y={122} size={11.5} fill={SC.amber} mono>delete c, delete d</T>
        <T x={334} y={148} size={11} fill={SC.accent}>so the prices must swap too</T>
      </motion.g>
      <motion.g {...fade(step === 2)}>
        <Box x={246} y={32} w={176} h={28} tone="muted" rx={7} sw={1.2} />
        <T x={334} y={51} size={11} mono>ins, delete = delete, ins</T>
        <T x={334} y={92} size={12.5} mono fill={SC.green}>ins    = 4</T>
        <T x={334} y={116} size={12.5} mono fill={SC.amber}>delete = 1</T>
        <T x={334} y={150} size={11} fill={SC.muted}>each delete now costs 1</T>
      </motion.g>
      <motion.g {...fade(step === 3)}>
        <T x={256} y={40} size={10.5} anchor="start" fill={SC.muted} mono>rows of prev</T>
        {["start [0, 4, 8]", "i=1  [1, 0, 4]", "i=2  [2, 1, 0]", "i=3  [3, 2, 1]", "i=4  [4, 3, 2]"].map((line, k) => (
          <T key={line} x={256} y={62 + k * 18} size={11.5} anchor="start" mono fill={k === 4 ? SC.green : SC.ink}>{line}</T>
        ))}
        <T x={256} y={160} size={12} anchor="start" mono fill={SC.green}>prev[-1] = 2  ✓</T>
      </motion.g>
      <motion.g {...fade(step === 4)}>
        <T x={334} y={40} size={11} fill={SC.amber}>swap only the strings</T>
        <T x={334} y={62} size={11.5} mono>ins=1, delete=4</T>
        <T x={334} y={84} size={12} mono fill={SC.amber}>2 deletes × 4 = 8  ✗</T>
        <line x1={256} y1={98} x2={412} y2={98} stroke={SC.line} strokeWidth="1.2" />
        <T x={334} y={118} size={11} fill={SC.green}>swap strings and prices</T>
        <T x={334} y={140} size={11.5} mono>ins=4, delete=1</T>
        <T x={334} y={162} size={12} mono fill={SC.green}>2 deletes × 1 = 2  ✓</T>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2py-replay · pos and result ───────────────────────────────── */
const RP = [
  { pos: 0, result: "", cost: 0, op: "start", tone: "muted", rule: "edits = [match c, delete a, insert u, match t]" },
  { pos: 1, result: "c", cost: 0, op: "match c", tone: "green", rule: "match uses a letter of a and writes it" },
  { pos: 2, result: "c", cost: 1, op: "delete a", tone: "amber", rule: "delete uses a letter of a, writes nothing" },
  { pos: 2, result: "cu", cost: 2, op: "insert u", tone: "blue", rule: "insert uses no letter of a, so pos stays" },
  { pos: 3, result: "cut", cost: 2, op: "match t", tone: "green", rule: "pos == len(a) and result == b: PASS" },
];

function AnimReplay() {
  const step = useStoryPhase(5, 2000, 4);
  const beats = [
    "1. replay(a, edits, 1, 1, 5): pos = 0, result = \"\", cost = 0",
    "2. match c: pos moves to 1 and c goes into result",
    "3. delete a: pos moves to 2, nothing is written, cost + 1",
    "4. insert u: pos stays at 2, u goes into result, cost + 1",
    "5. match t: pos = 3 = len(a). Returns (\"cut\", 2): PASS",
  ];
  const st = RP[step];
  const bx = 118;
  const bw = 48;
  return (
    <AnimStage label="Looping animation of replay walking a pointer through cat while building the word cut and adding up the cost" step={step} total={5} beatText={beats[step]}>
      <Pill x={150} y={8} w={140} h={24} text={step === 0 ? "edit: start" : `edit: ${st.op}`} tone={st.tone} size={12} mono />
      <T x={104} y={63} size={11} fill={SC.muted} anchor="end" mono>a</T>
      {["c", "a", "t"].map((c, k) => {
        const used = k < st.pos;
        return (
          <g key={`a${k}`}>
            <rect x={bx + k * bw} y={42} width="40" height="32" rx="8" fill={used ? SC.fill : SC.paper} stroke={used ? SC.line : SC.ink} strokeWidth="2" />
            <text x={bx + k * bw + 20} y={64} textAnchor="middle" fill={used ? SC.muted : SC.ink} fontSize="17" fontFamily={MONO} fontWeight="700">{c}</text>
          </g>
        );
      })}
      <rect x={bx + 3 * bw} y={42} width="40" height="32" rx="8" fill="none" stroke={SC.line} strokeWidth="1.2" strokeDasharray="3 3" />
      <motion.g initial={false} animate={{ x: st.pos * bw }} transition={STORY_TRANS}>
        <path d={`M ${bx + 20} 80 l -7 10 l 14 0 z`} fill={SC.accent} />
        <T x={bx + 20} y={106} size={11} fill={SC.accent} mono>pos</T>
      </motion.g>
      <T x={104} y={140} size={11} fill={SC.muted} anchor="end" mono>result</T>
      {[0, 1, 2].map((k) => {
        const shown = k < st.result.length;
        const fresh = shown && k === st.result.length - 1 && (step === 1 || step === 3 || step === 4);
        const gap = step === 2 && k === 1;
        return (
          <g key={`r${k}`}>
            <rect x={bx + k * bw} y={118} width="40" height="32" rx="8" fill={fresh ? SC.greenSoft : SC.paper} stroke={fresh ? SC.green : shown ? SC.ink : gap ? SC.amber : SC.line} strokeWidth={shown ? 2 : 1.3} strokeDasharray={shown ? undefined : "3 3"} />
            {shown && <text x={bx + k * bw + 20} y={140} textAnchor="middle" fill={SC.ink} fontSize="17" fontFamily={MONO} fontWeight="700">{st.result[k]}</text>}
            {gap && <text x={bx + k * bw + 20} y={140} textAnchor="middle" fill={SC.amber} fontSize="16" fontFamily={MONO} fontWeight="700">–</text>}
          </g>
        );
      })}
      <T x={392} y={58} size={11} fill={SC.muted} mono>cost</T>
      <T x={392} y={90} size={24} fill={step === 4 ? SC.green : SC.ink} mono weight={700}>{st.cost}</T>
      <T x={392} y={110} size={10.5} fill={SC.muted} mono>(1, 1, 5)</T>
      <Box x={40} y={162} w={360} h={26} tone={step === 4 ? "green" : "muted"} rx={8} sw={1.3} />
      <T x={step === 4 ? 214 : 220} y={179} size={11} mono={step === 0} fill={step === 4 ? SC.green : SC.ink}>{st.rule}</T>
      {step === 4 && <Tick x={66} y={175} />}
    </AnimStage>
  );
}

/* ── s2py-tests · what test() checks and what replay cannot prove ── */
const COST_SETS = ["(1,1,1)", "(1,1,5)", "(2,5,3)", "(0,3,1)", "(0,0,0)"];

function AnimTests() {
  const step = useStoryPhase(6, 2300, 3);
  const beats = [
    "1. 12 hand-written cases: empty, identical, asymmetric, ties",
    "2. Three invalid costs must raise ValueError. True and False too",
    "3. Sweep: 15 strings × 15 strings × 5 cost settings = 1125",
    "4. Run: python3 main.py --test prints the PASS line",
    "5. Replay accepts any valid path. It prices it, it does not minimise it",
    "6. Only full_dp = naive = two_row shows that 2 is the minimum",
  ];
  const A = "match c, delete a, insert u, match t";
  const B = "match c, substitute a→u, match t";
  return (
    <AnimStage label="Looping animation of the test suite: twelve cases, three invalid costs, a sweep of 1125 comparisons, the PASS line, and what replay cannot prove" step={step} total={6} beatText={beats[step]}>
      {/* 1 · twelve cases */}
      <motion.g {...fade(step === 0)}>
        <T x={220} y={36} size={13}>12 hand-written cases</T>
        {Array.from({ length: 12 }).map((_, k) => (
          <g key={k}>
            <rect x={22 + k * 33} y={56} width="26" height="26" rx="6" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.5" />
            <Tick x={35 + k * 33} y={68} />
          </g>
        ))}
        <T x={220} y={110} size={11}>empty strings · identical words · asymmetric costs · cat → cut</T>
        <Box x={40} y={128} w={360} h={44} tone="muted" rx={8} sw={1.2} />
        <T x={220} y={147} size={11} mono>each case: full_dp, two_row,</T>
        <T x={220} y={163} size={11} mono>naive and replay must agree</T>
      </motion.g>

      {/* 2 · invalid costs */}
      <motion.g {...fade(step === 1)}>
        <T x={220} y={30} size={13}>3 invalid costs</T>
        {["-1", "1.5", "\"x\""].map((v, k) => (
          <g key={v}>
            <Box x={50 + k * 120} y={44} w={100} h={40} tone="amber" rx={8} sw={1.6} />
            <T x={100 + k * 120} y={69} size={15} mono fill={SC.ink}>{v}</T>
            <Cross x={50 + k * 120 + 86} y={56} color={SC.amber} />
            <T x={100 + k * 120} y={102} size={10.5} fill={SC.amber} mono>ValueError</T>
          </g>
        ))}
        <Box x={40} y={118} w={360} h={26} tone="muted" rx={8} sw={1.2} />
        <T x={220} y={135} size={11.5} mono>type(x) is not int or x &lt; 0</T>
        <T x={220} y={166} size={11}>True and False are rejected too: their type is bool</T>
      </motion.g>

      {/* 3 · the sweep */}
      <motion.g {...fade(step === 2)}>
        <T x={80} y={28} size={11} fill={SC.muted} mono>15 × 15 pairs</T>
        {step === 2 &&
          Array.from({ length: 15 }).map((_, i) =>
            Array.from({ length: 15 }).map((__, j) => (
              <motion.circle key={`${i}-${j}`} cx={22 + j * 8} cy={40 + i * 8} r="2.6" fill={SC.green} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: (i * 15 + j) * 0.0035 }} />
            ))
          )}
        <T x={300} y={42} size={12}>15 strings × 15 strings</T>
        <T x={300} y={60} size={11} fill={SC.muted}>over a and b, length 0 to 3</T>
        <T x={300} y={86} size={12}>× 5 cost settings</T>
        {COST_SETS.map((c, k) => (
          <Pill key={c} x={166 + (k % 3) * 88} y={96 + Math.floor(k / 3) * 26} w={80} h={21} text={c} tone="blue" size={10.5} mono />
        ))}
        <T x={300} y={170} size={15} fill={SC.accent} mono weight={700}>= 1125 comparisons</T>
      </motion.g>

      {/* 4 · the PASS line */}
      <motion.g {...fade(step === 3)}>
        <rect x={20} y={26} width="400" height="112" rx="10" fill="#141415" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
        <text x={36} y={54} fill="#a1a1a6" fontSize="11.5" fontFamily={MONO}>$ python3 main.py --test</text>
        <text x={36} y={84} fill="#4cc38a" fontSize="12.5" fontFamily={MONO} fontWeight="600">PASS: 12 test cases, 3 invalid costs</text>
        <text x={36} y={106} fill="#4cc38a" fontSize="12.5" fontFamily={MONO} fontWeight="600">and 1125 small comparisons</text>
        {[
          ["12 cases", 30],
          ["3 invalid", 160],
          ["1125 sweeps", 290],
        ].map(([t, x]) => (
          <Pill key={t} x={x} y={154} w={120} h={24} text={t} tone="green" size={11.5} mono />
        ))}
      </motion.g>

      {/* 5 and 6 · two valid paths */}
      <motion.g {...fade(step >= 4)}>
        {[
          { y: 18, tag: "A", path: A, res: "(\"cut\", 2)", pill: "minimum", tone: "green" },
          { y: 88, tag: "B", path: B, res: "(\"cut\", 5)", pill: "costs more", tone: "amber" },
        ].map((c) => (
          <g key={c.tag}>
            <Box x={14} y={c.y} w={412} h={60} tone={step === 5 ? c.tone : "muted"} rx={9} sw={step === 5 ? 1.8 : 1.3} />
            <circle cx={36} cy={c.y + 30} r="11" fill={SC.paper} stroke={SC.ink} strokeWidth="1.5" />
            <T x={36} y={c.y + 34.5} size={12} mono>{c.tag}</T>
            <T x={58} y={c.y + 24} size={11} anchor="start" mono>{c.path}</T>
            <T x={58} y={c.y + 46} size={11.5} anchor="start" mono fill={SC.green}>replay → {c.res}</T>
            {step === 4 ? <Tick x={406} y={c.y + 30} /> : <Pill x={338} y={c.y + 19} w={78} h={22} text={c.pill} tone={c.tone} size={10.5} mono />}
          </g>
        ))}
        <T x={220} y={170} size={11.5} fill={step === 5 ? SC.green : SC.ink}>
          {step === 4 ? "valid path, valid price. replay says OK to both" : "full_dp = naive = two_row = 2, so 2 is the minimum"}
        </T>
        <T x={220} y={187} size={10.5} fill={SC.muted}>
          {step === 4 ? "it checks the path and adds up its price" : "path B is valid, but it is not the cheapest"}
        </T>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2py-samples · five samples, the median, tracemalloc ───────── */
const SAMPLES = [16.59, 16.467, 16.399, 16.489, 16.556]; // naive, length 8, sample1..sample5 (ms)
const SORTED_IDX = [2, 1, 3, 4, 0];
const sx = (v) => 222 + ((v - 16.385) / 0.22) * 190;

function AnimSamples() {
  const step = useStoryPhase(5, 2300, 2);
  const beats = [
    "1. naive at length 8 runs 5 times. Five timings, in milliseconds",
    "2. Sort the five timings from fastest to slowest",
    "3. The middle one is the median: 16.489 ms. The ends are ignored",
    "4. A separate run records peak memory with tracemalloc (bytes)",
    "5. tracemalloc counts traced Python allocations, not the whole process",
  ];
  const sorted = step >= 1;
  const left = step <= 2;
  return (
    <AnimStage label="Looping animation of five benchmark samples being sorted so the middle one becomes the median, then a tracemalloc peak memory comparison" step={step} total={5} beatText={beats[step]}>
      <T x={14} y={24} size={10.5} fill={SC.muted} anchor="start" mono>naive, length 8</T>
      {SAMPLES.map((v, k) => {
        const rank = SORTED_IDX.indexOf(k);
        const slot = sorted ? rank : k;
        const med = step >= 2 && rank === 2;
        const ign = step === 2 && (rank === 0 || rank === 4);
        return (
          <motion.g key={k} initial={false} animate={{ y: slot * 26, opacity: ign ? 0.4 : 1 }} transition={STORY_TRANS}>
            <rect x={14} y={36} width="176" height="21" rx="6" fill={med ? SC.greenSoft : SC.paper} stroke={med ? SC.green : SC.line} strokeWidth={med ? 2 : 1.3} />
            <T x={24} y={50.5} size={10.5} fill={SC.muted} anchor="start" mono>sample {k + 1}</T>
            <T x={182} y={50.5} size={11.5} fill={med ? SC.green : SC.ink} anchor="end" mono>{v.toFixed(3)} ms</T>
          </motion.g>
        );
      })}

      {/* the number line */}
      <motion.g {...fade(left)}>
        <line x1={222} y1={112} x2={420} y2={112} stroke={SC.ink} strokeWidth="1.6" strokeLinecap="round" />
        {[16.4, 16.5, 16.6].map((v) => (
          <g key={v}>
            <line x1={sx(v)} y1={108} x2={sx(v)} y2={116} stroke={SC.ink} strokeWidth="1.4" />
            <T x={sx(v)} y={131} size={10.5} fill={SC.muted} mono>{v.toFixed(1)}</T>
          </g>
        ))}
        <T x={320} y={150} size={10.5} fill={SC.muted}>time in ms</T>
        {SAMPLES.map((v, k) => {
          const rank = SORTED_IDX.indexOf(k);
          const med = step >= 2 && rank === 2;
          const ign = step === 2 && (rank === 0 || rank === 4);
          return (
            <motion.g key={k} initial={false} animate={{ opacity: ign ? 0.4 : 1 }} transition={STORY_TRANS}>
              <circle cx={sx(v)} cy={92} r="8" fill={med ? SC.greenSoft : SC.paper} stroke={med ? SC.green : SC.ink} strokeWidth={med ? 2.2 : 1.6} />
              <T x={sx(v)} y={96} size={10.5} mono fill={med ? SC.green : SC.ink}>{k + 1}</T>
            </motion.g>
          );
        })}
        <motion.g {...fade(step === 2)}>
          <T x={sx(16.489)} y={64} size={12} fill={SC.green} mono>median</T>
          <line x1={sx(16.489)} y1={70} x2={sx(16.489)} y2={80} stroke={SC.green} strokeWidth="1.6" />
          <T x={sx(16.399)} y={150} size={10.5} fill={SC.muted}>fastest</T>
          <T x={sx(16.59)} y={150} size={10.5} fill={SC.muted}>slowest</T>
        </motion.g>
      </motion.g>

      {/* tracemalloc peaks at length 8 */}
      <motion.g {...fade(step === 3)}>
        <T x={222} y={34} size={11} fill={SC.muted} anchor="start" mono>peak bytes, length 8</T>
        {[
          ["naive", 632, SC.blue, SC.blueSoft],
          ["full_dp", 840, SC.amber, SC.amberSoft],
          ["two_row", 392, SC.green, SC.greenSoft],
        ].map(([name, b, col, soft], k) => (
          <g key={name}>
            <T x={222} y={78 + k * 38} size={11} anchor="start" mono>{name}</T>
            <rect x={284} y={64 + k * 38} width={(b / 840) * 112} height="20" rx="4" fill={soft} stroke={col} strokeWidth="1.5" />
            <T x={284 + (b / 840) * 112 + 6} y={78 + k * 38} size={11} anchor="start" mono fill={col}>{b} B</T>
          </g>
        ))}
      </motion.g>
      <motion.g {...fade(step === 4)}>
        <rect x={222} y={30} width="204" height="128" rx="10" fill="none" stroke={SC.line} strokeWidth="1.6" strokeDasharray="4 4" />
        <T x={324} y={50} size={11} fill={SC.muted}>whole process memory</T>
        <T x={324} y={65} size={10.5} fill={SC.muted}>(not measured)</T>
        <rect x={252} y={82} width="144" height="56" rx="8" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.8" />
        <T x={324} y={106} size={11.5} fill={SC.green}>traced Python</T>
        <T x={324} y={123} size={11.5} fill={SC.green}>allocations</T>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2py-race · naive explodes, the DP methods stay flat ───────── */
const RACE_X = 78;
const RACE_W = 262;
const logW = (ms) => Math.max(3, ((Math.log10(ms) + 3) / 4.3) * RACE_W);
const RACE = [
  { title: "length 2", mode: "time", note: "all three are tiny", rows: [[0.001666, "0.0017 ms"], [0.001917, "0.0019 ms"], [0.001083, "0.0011 ms"]] },
  { title: "length 4", mode: "time", note: "naive about 8x slower than full_dp", rows: [[0.021, "0.0210 ms"], [0.002584, "0.0026 ms"], [0.001875, "0.0019 ms"]] },
  { title: "length 6", mode: "time", note: "naive about 130x slower", rows: [[0.56075, "0.561 ms"], [0.004292, "0.0043 ms"], [0.003209, "0.0032 ms"]] },
  { title: "length 8", mode: "time", note: "naive about 2,400x slower", rows: [[16.489, "16.489 ms"], [0.006833, "0.0068 ms"], [0.005291, "0.0053 ms"]] },
  { title: "length 128", mode: "time", note: "naive is only run up to length 8", rows: [[null, "not run"], [1.1387, "1.139 ms"], [0.9147, "0.915 ms"]] },
  { title: "length 128 · memory", mode: "bytes", note: "about 42x less memory", rows: [[null, "not run"], [138192, "138,192 B"], [3248, "3,248 B"]] },
];

function AnimRace() {
  const step = useStoryPhase(6, 2200, 3);
  const beats = [
    "1. Length 2: naive 0.0017 ms is even a bit faster than full_dp 0.0019 ms",
    "2. Length 4: naive 0.0210 ms. full_dp 0.0026 ms, two_row 0.0019 ms",
    "3. Length 6: naive 0.561 ms, full_dp only 0.0043 ms",
    "4. Length 8: naive 16.489 ms, full_dp 0.0068 ms, two_row 0.0053 ms",
    "5. Length 128: full_dp 1.139 ms, two_row 0.915 ms. naive is not run here",
    "6. Peak memory at length 128: full_dp 138,192 B, two_row 3,248 B",
  ];
  const d = RACE[step];
  const names = ["naive", "full_dp", "two_row"];
  const tones = [[SC.blue, SC.blueSoft], [SC.amber, SC.amberSoft], [SC.green, SC.greenSoft]];
  const widthOf = (v) => (v === null ? 0 : d.mode === "time" ? logW(v) : Math.max(5, (v / 138192) * RACE_W));
  const ticks = d.mode === "time" ? [[0.001, "0.001"], [0.01, "0.01"], [0.1, "0.1"], [1, "1"], [10, "10"]] : [[0, "0"], [50000, "50k"], [100000, "100k"]];
  const tickX = (v) => (d.mode === "time" ? RACE_X + ((Math.log10(v) + 3) / 4.3) * RACE_W : RACE_X + (v / 138192) * RACE_W);
  return (
    <AnimStage label="Looping bar race of real benchmark medians: naive recursion explodes as the words get longer while full_dp and two_row stay tiny, then a memory comparison at length 128" step={step} total={6} beatText={beats[step]}>
      <T x={14} y={26} size={13} anchor="start">{d.title}</T>
      <T x={426} y={26} size={10.5} fill={step >= 1 && step <= 3 ? SC.accent : SC.muted} anchor="end">{d.note}</T>
      {ticks.map(([v, label]) => (
        <g key={label}>
          <line x1={tickX(v)} y1={40} x2={tickX(v)} y2={146} stroke={SC.line} strokeWidth="1.1" strokeDasharray="2 3" />
          <T x={tickX(v)} y={160} size={10.5} fill={SC.muted} mono>{label}</T>
        </g>
      ))}
      <T x={220} y={180} size={10.5} fill={SC.muted}>
        {d.mode === "time" ? "median time in ms, log scale: each tick is 10x more" : "peak bytes from tracemalloc, linear scale"}
      </T>
      {names.map((name, k) => {
        const [v, label] = d.rows[k];
        const w = widthOf(v);
        return (
          <g key={name}>
            <T x={14} y={66 + k * 34} size={11} anchor="start" mono>{name}</T>
            <motion.rect x={RACE_X} y={50 + k * 34} height="24" rx="4" fill={tones[k][1]} stroke={tones[k][0]} strokeWidth="1.6" initial={false} animate={{ width: w, opacity: v === null ? 0 : 1 }} transition={STORY_TRANS} />
            <motion.text initial={false} animate={{ x: RACE_X + w + 7 }} transition={STORY_TRANS} y={66 + k * 34} fill={v === null ? SC.muted : tones[k][0]} fontSize="11" fontFamily={MONO} fontWeight="600">
              {label}
            </motion.text>
          </g>
        );
      })}
    </AnimStage>
  );
}

/* ── s2py-grow · doubling the length ────────────────────────────── */
const GROW = [
  { n: 32, cells: "1,024", ms: "0.0776", full: "9,288", two: "848", side: 24 },
  { n: 64, cells: "4,096", ms: "0.2991", full: "34,920", two: "1,648", side: 48 },
  { n: 128, cells: "16,384", ms: "1.139", full: "138,192", two: "3,248", side: 96 },
];
const GROW_COLX = [244, 318, 392];

function AnimGrow() {
  const step = useStoryPhase(5, 2300, 4);
  const beats = [
    "1. Length 32: 32 × 32 = 1,024 cells. full_dp takes 0.0776 ms",
    "2. Length 64: 4x the cells. full_dp takes 0.2991 ms, about 3.9x",
    "3. Length 128: 16,384 cells and 1.139 ms, about 3.8x again",
    "4. Memory: full_dp grows about 4x per doubling, two_row about 2x",
    "5. Both DP methods are O(mn) time. The space is what differs",
  ];
  const shownCols = step >= 3 ? 3 : step + 1;
  const strip = step === 4;
  return (
    <AnimStage label="Looping animation of doubling the string length: the number of DP cells grows four times and full_dp memory grows four times, while two_row memory only doubles, then the complexity table" step={step} total={5} beatText={beats[step]}>
      <motion.g initial={false} animate={{ opacity: strip ? 0.3 : 1 }} transition={STORY_TRANS}>
        <T x={18} y={32} size={10.5} fill={SC.muted} anchor="start" mono>cells = n × n</T>
        {GROW.map((g, k) => {
          const on = k < shownCols;
          const active = k === Math.min(step, 2) || step >= 3;
          return (
            <motion.rect key={g.n} initial={false} animate={{ opacity: on ? 1 : 0 }} transition={STORY_TRANS} x={18} y={156 - g.side} width={g.side} height={g.side} rx="3" fill={k === 2 ? SC.accentSoft : k === 1 ? SC.amberSoft : SC.greenSoft} stroke={active ? SC.accent : SC.green} strokeWidth={active && step < 3 ? 2.2 : 1.4} />
          );
        })}
        <T x={18} y={176} size={10.5} fill={SC.muted} anchor="start" mono>n = 32, 64, 128</T>
      </motion.g>

      {/* the table */}
      <motion.g {...fade(!strip)}>
        {[
          ["cells", 66],
          ["full_dp ms", 94],
          ["full_dp B", 122],
          ["two_row B", 150],
        ].map(([label, y], r) => (
          <motion.g key={label} initial={false} animate={{ opacity: r >= 2 && step < 3 ? 0 : 1 }} transition={STORY_TRANS}>
            <T x={134} y={y + 4} size={10.5} fill={SC.muted} anchor="start" mono>{label}</T>
          </motion.g>
        ))}
        {GROW.map((g, k) => (
          <motion.g key={g.n} initial={false} animate={{ opacity: k < shownCols ? 1 : 0 }} transition={STORY_TRANS}>
            <T x={GROW_COLX[k]} y={36} size={12} fill={SC.accent} mono>n = {g.n}</T>
            <line x1={GROW_COLX[k] - 34} y1={44} x2={GROW_COLX[k] + 34} y2={44} stroke={SC.line} strokeWidth="1.2" />
            <T x={GROW_COLX[k]} y={70} size={12} mono>{g.cells}</T>
            <T x={GROW_COLX[k]} y={98} size={12} mono fill={SC.amber}>{g.ms}</T>
            <motion.g initial={false} animate={{ opacity: step >= 3 ? 1 : 0 }} transition={STORY_TRANS}>
              <T x={GROW_COLX[k]} y={126} size={12} mono fill={SC.amber}>{g.full}</T>
              <T x={GROW_COLX[k]} y={154} size={12} mono fill={SC.green}>{g.two}</T>
            </motion.g>
          </motion.g>
        ))}
      </motion.g>

      {/* complexity strip */}
      <motion.g {...fade(strip)}>
        <T x={246} y={34} size={10.5} fill={SC.muted} mono>time</T>
        <T x={364} y={34} size={10.5} fill={SC.muted} mono>extra space</T>
        {[
          ["naive", "exponential", "O(m + n) stack", "blue"],
          ["full_dp", "O(mn)", "O((m+1)(n+1))", "amber"],
          ["two_row", "O(mn)", "O(min(m,n) + 1)", "green"],
        ].map(([name, time, space, tone], r) => (
          <g key={name}>
            <Box x={132} y={44 + r * 44} w={294} h={36} tone={tone} rx={8} sw={1.4} />
            <T x={140} y={67 + r * 44} size={11.5} anchor="start" mono>{name}</T>
            <T x={246} y={67 + r * 44} size={11.5} mono>{time}</T>
            <T x={364} y={67 + r * 44} size={11} mono>{space}</T>
          </g>
        ))}
      </motion.g>
    </AnimStage>
  );
}

/* ── s2py-pitch · the 60-second explanation ─────────────────────── */
const PITCH = [
  { title: "Problem", g1: "Cheapest list of edits from string A to B,", g2: "when each edit type has its own cost." },
  { title: "3 methods", g1: "naive: a reference for small inputs.", g2: "full_dp: cost + edits. two_row: less memory." },
  { title: "vs unit cost", g1: "Compare the weighted result with unit-cost", g2: "Levenshtein distance (all costs 1)." },
  { title: "Check", g1: "Methods must agree on small cases, and the", g2: "edits are replayed at the reported cost." },
  { title: "Benchmark", g1: "Time (median of 5) and traced memory on", g2: "chosen inputs, with the limits stated." },
];

function AnimPitch() {
  const step = useStoryPhase(5, 2300, 4);
  const beats = [
    "1. Say the problem first: the cheapest edits, each with its own price",
    "2. Name the three methods and the job of each",
    "3. Say you compare with unit-cost Levenshtein distance",
    "4. Say how you check: agreement on small cases, and replay",
    "5. Finish with the benchmark: time, memory and its limits",
  ];
  return (
    <AnimStage label="Looping animation of the five parts of the 60-second viva explanation lighting up one after another" step={step} total={5} beatText={beats[step]}>
      {PITCH.map((p, k) => {
        const y = 8 + k * 37;
        const done = k < step;
        const active = k === step;
        const tone = active ? "accent" : done ? "green" : "muted";
        return (
          <motion.g key={p.title} initial={false} animate={{ opacity: active ? 1 : done ? 0.62 : 0.34 }} transition={STORY_TRANS}>
            {k < 4 && <line x1={26} y1={y + 27} x2={26} y2={y + 41} stroke={SC.line} strokeWidth="1.6" />}
            <circle cx={26} cy={y + 15.5} r="11" fill={TONE[tone].f} stroke={TONE[tone].s} strokeWidth="1.6" />
            {done ? <Tick x={26} y={y + 15.5} /> : <T x={26} y={y + 20} size={11.5} fill={TONE[tone].t} mono>{k + 1}</T>}
            <Box x={46} y={y} w={104} h={31} tone={tone} rx={8} sw={active ? 2 : 1.3} />
            <T x={98} y={y + 20} size={12.5} fill={active ? SC.accent : SC.ink}>{p.title}</T>
            <T x={162} y={y + 13} size={10.5} anchor="start" fill={SC.ink} weight={500}>{p.g1}</T>
            <T x={162} y={y + 26} size={10.5} anchor="start" fill={SC.muted} weight={500}>{p.g2}</T>
          </motion.g>
        );
      })}
    </AnimStage>
  );
}

/* ── s2py-drill · the last practice drill ───────────────────────── */
const DRILL = [
  { title: "Explain cat → cut", gloss: "unit costs give 1, weights (1, 1, 5) give 2." },
  { title: "Draw and fill a small table", gloss: "try a → b with (1, 1, 5): the answer is 2." },
  { title: "Trace full_dp()", gloss: "setup, recurrence, traceback, edits.reverse()." },
  { title: "Explain two_row() and the swap", gloss: "prev and cur, and why ins and delete swap." },
  { title: "Discuss one benchmark result", gloss: "quote results.csv, then say its limits." },
];

function DrillGlyph({ k, cx, cy, color }) {
  const s = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  if (k === 0)
    return (
      <g {...s}>
        <rect x={cx - 11} y={cy - 2} width="8" height="10" rx="1.5" />
        <rect x={cx + 3} y={cy - 12} width="8" height="20" rx="1.5" />
      </g>
    );
  if (k === 1)
    return (
      <g {...s}>
        <rect x={cx - 11} y={cy - 11} width="10" height="10" rx="1.5" />
        <rect x={cx + 1} y={cy - 11} width="10" height="10" rx="1.5" />
        <rect x={cx - 11} y={cy + 1} width="10" height="10" rx="1.5" />
        <rect x={cx + 1} y={cy + 1} width="10" height="10" rx="1.5" />
      </g>
    );
  if (k === 2)
    return (
      <g {...s}>
        <polyline points={`${cx + 11},${cy - 11} ${cx + 11},${cy} ${cx},${cy} ${cx},${cy + 11} ${cx - 11},${cy + 11}`} />
        <polyline points={`${cx - 6},${cy + 6} ${cx - 11},${cy + 11} ${cx - 6},${cy + 15}`} />
      </g>
    );
  if (k === 3)
    return (
      <g {...s}>
        <rect x={cx - 12} y={cy - 11} width="24" height="8" rx="2" />
        <rect x={cx - 12} y={cy + 3} width="24" height="8" rx="2" />
        <polyline points={`${cx + 4},${cy - 1} ${cx + 8},${cy + 0} ${cx + 8},${cy + 1}`} />
      </g>
    );
  return (
    <g {...s}>
      <line x1={cx - 12} y1={cy + 12} x2={cx + 12} y2={cy + 12} />
      <rect x={cx - 11} y={cy + 4} width="6" height="8" />
      <rect x={cx - 3} y={cy - 3} width="6" height="15" />
      <rect x={cx + 5} y={cy - 12} width="6" height="24" />
    </g>
  );
}

function AnimDrill() {
  const step = useStoryPhase(5, 2400, 4);
  const beats = [
    "1. Explain cat → cut for unit costs and for weighted costs",
    "2. Draw a small table from memory and fill it in",
    "3. Trace the matching parts of full_dp(), line by line",
    "4. Explain two_row() and the swap of ins and delete",
    "5. Pick one benchmark result and name its limits",
  ];
  const xs = [48, 132, 216, 300, 384];
  const d = DRILL[step];
  return (
    <AnimStage label="Looping animation of the five-step last practice drill lighting up one step at a time" step={step} total={5} beatText={beats[step]}>
      {xs.slice(0, 4).map((x, k) => (
        <line key={k} x1={x + 26} y1={56} x2={xs[k + 1] - 26} y2={56} stroke={k < step ? SC.green : SC.line} strokeWidth="2.4" strokeLinecap="round" />
      ))}
      {xs.map((x, k) => {
        const done = k < step;
        const active = k === step;
        const col = active ? SC.accent : done ? SC.green : SC.muted;
        return (
          <motion.g key={k} initial={false} animate={{ opacity: active ? 1 : done ? 0.85 : 0.45, scale: active ? 1.08 : 1 }} style={{ transformOrigin: `${x}px 56px`, transformBox: "view-box" }} transition={STORY_TRANS}>
            <circle cx={x} cy={56} r="24" fill={active ? SC.accentSoft : done ? SC.greenSoft : SC.fill} stroke={col} strokeWidth={active ? 2.4 : 1.6} />
            <DrillGlyph k={k} cx={x} cy={56} color={active ? SC.accent : done ? SC.green : SC.ink} />
            {done && (
              <g>
                <circle cx={x + 17} cy={38} r="8" fill={SC.green} />
                <polyline points={`${x + 13},${38} ${x + 16},${41} ${x + 21},${35}`} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </motion.g>
        );
      })}
      {xs.map((x, k) => (
        <T key={k} x={x} y={98} size={11} fill={k === step ? SC.accent : SC.muted} mono>{k + 1}</T>
      ))}
      <Box x={20} y={110} w={400} h={74} tone="accent" rx={12} sw={1.5} />
      <motion.g key={step} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={STORY_TRANS}>
        <T x={220} y={142} size={14} fill={SC.ink}>{d.title}</T>
        <T x={220} y={164} size={11.5} fill={SC.muted} weight={500}>{d.gloss}</T>
      </motion.g>
    </AnimStage>
  );
}

/* ── s2py-syllabus · modules I to V of the wider DSA II syllabus ── */
const MODULES = [
  { roman: "I", title: "Array optimization", topics: "Two pointers, windows, prefix sums, Kadane", video: "Video: 20:34 and 3:08:01", unit: "DSA Part 2 · Unit 6" },
  { roman: "II", title: "Linked lists", topics: "Merge, reverse, Floyd's cycle detection", video: "Video: 31:20", unit: "DSA Part 2 · Unit 7" },
  { roman: "III", title: "Trees and heaps", topics: "Traversals, BST, AVL rotations, heaps", video: "Video: 59:41, 1:08:06, 1:15:09, 1:28:27", unit: "DSA Part 2 · Unit 8" },
  { roman: "IV", title: "Hashing and graph representation", topics: "Hash tables, collisions, matrix and list", video: "Video: 48:58 and 2:10:39", unit: "DSA Part 2 · Unit 9" },
  { roman: "V", title: "Graph algorithms", topics: "BFS, DFS, Dijkstra, Bellman–Ford, Prim, Kruskal", video: "Video: 2:10:39 and 2:22:25", unit: "DSA Part 2 · Unit 10" },
];

function ModuleIcon({ k, cx, cy, color }) {
  const s = { fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  if (k === 0)
    return (
      <g {...s}>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={cx - 35 + i * 14} y={cy - 8} width="13" height="16" rx="2" />
        ))}
        <path d={`M ${cx - 21} ${cy - 13} h 28`} stroke={SC.accent} />
        <path d={`M ${cx - 35 + 6} ${cy + 15} l -4 7 h 8 z`} fill={SC.accent} stroke="none" />
        <path d={`M ${cx + 21 - 7 + 6} ${cy + 15} l -4 7 h 8 z`} fill={SC.accent} stroke="none" />
      </g>
    );
  if (k === 1)
    return (
      <g {...s}>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={cx - 36 + i * 26} y={cy - 8} width="18" height="14" rx="2.5" />
        ))}
        <path d={`M ${cx - 18} ${cy - 1} h 8 m -3 -3 l 3 3 l -3 3`} />
        <path d={`M ${cx + 8} ${cy - 1} h 8 m -3 -3 l 3 3 l -3 3`} />
        <path d={`M ${cx + 26} ${cy + 6} q 0 14 -26 14 q -26 0 -26 -14`} stroke={SC.accent} />
      </g>
    );
  if (k === 2)
    return (
      <g {...s}>
        <circle cx={cx} cy={cy - 14} r="6" />
        <circle cx={cx - 20} cy={cy + 2} r="6" />
        <circle cx={cx + 20} cy={cy + 2} r="6" />
        <circle cx={cx - 30} cy={cy + 20} r="5" />
        <circle cx={cx - 10} cy={cy + 20} r="5" />
        <circle cx={cx + 10} cy={cy + 20} r="5" />
        <circle cx={cx + 30} cy={cy + 20} r="5" />
        <path d={`M ${cx - 4} ${cy - 9} L ${cx - 17} ${cy - 3} M ${cx + 4} ${cy - 9} L ${cx + 17} ${cy - 3} M ${cx - 23} ${cy + 7} L ${cx - 28} ${cy + 15} M ${cx - 17} ${cy + 7} L ${cx - 12} ${cy + 15} M ${cx + 17} ${cy + 7} L ${cx + 12} ${cy + 15} M ${cx + 23} ${cy + 7} L ${cx + 28} ${cy + 15}`} />
      </g>
    );
  if (k === 3)
    return (
      <g {...s}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={cx - 34} y={cy - 20 + i * 11} width="14" height="9" rx="2" />
        ))}
        <rect x={cx - 14} y={cy - 20} width="14" height="9" rx="2" stroke={SC.accent} />
        <rect x={cx + 6} y={cy - 20} width="14" height="9" rx="2" stroke={SC.accent} />
        <rect x={cx - 14} y={cy + 2} width="14" height="9" rx="2" stroke={SC.accent} />
        <path d={`M ${cx - 20} ${cy - 15.5} h 6 M ${cx} ${cy - 15.5} h 6 M ${cx - 20} ${cy + 6.5} h 6`} />
      </g>
    );
  return (
    <g {...s}>
      <path d={`M ${cx - 30} ${cy + 8} L ${cx - 10} ${cy - 14} L ${cx + 12} ${cy + 2} L ${cx + 30} ${cy - 12} M ${cx - 10} ${cy - 14} L ${cx + 2} ${cy + 18} L ${cx + 12} ${cy + 2}`} />
      {[
        [-30, 8],
        [-10, -14],
        [12, 2],
        [30, -12],
        [2, 18],
      ].map(([dx, dy], i) => (
        <circle key={i} cx={cx + dx} cy={cy + dy} r="4.5" fill={SC.paper} />
      ))}
      <path d={`M ${cx - 30} ${cy + 8} L ${cx - 10} ${cy - 14} L ${cx + 12} ${cy + 2}`} stroke={SC.accent} strokeWidth="2.6" />
    </g>
  );
}

function AnimSyllabus() {
  const step = useStoryPhase(6, 2500, 5);
  const beats = [
    "1. Module I: array optimization (pointers, windows, sums)",
    "2. Module II: linked lists (merge, reverse, cycles)",
    "3. Module III: trees and heaps",
    "4. Module IV: hashing and graph representation",
    "5. Module V: graph algorithms",
    "6. Five modules, one overview video. Check the gaps separately",
  ];
  const xs = [52, 136, 220, 304, 388];
  const overview = step === 5;
  const m = MODULES[Math.min(step, 4)];
  return (
    <AnimStage label="Looping animation of the five modules of the wider DSA II syllabus lighting up one at a time, each with a small icon, video timestamps and the matching AlgoLingo unit" step={step} total={6} beatText={beats[step]}>
      {xs.slice(0, 4).map((x, k) => (
        <line key={k} x1={x + 19} y1={36} x2={xs[k + 1] - 19} y2={36} stroke={overview || k < step ? SC.green : SC.line} strokeWidth="2.4" strokeLinecap="round" />
      ))}
      {MODULES.map((mod, k) => {
        const active = k === step;
        const done = overview || k < step;
        return (
          <motion.g key={mod.roman} initial={false} animate={{ opacity: active || done ? 1 : 0.45 }} transition={STORY_TRANS}>
            <circle cx={xs[k]} cy={36} r="17" fill={active ? SC.accentSoft : done ? SC.greenSoft : SC.fill} stroke={active ? SC.accent : done ? SC.green : SC.line} strokeWidth={active ? 2.4 : 1.6} />
            <T x={xs[k]} y={41} size={13} fill={active ? SC.accent : done ? SC.green : SC.muted} mono weight={700}>{mod.roman}</T>
          </motion.g>
        );
      })}
      <Box x={14} y={68} w={412} h={122} tone={overview ? "green" : "muted"} rx={12} sw={1.4} />
      {overview ? (
        <motion.g key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={STORY_TRANS}>
          <T x={30} y={94} size={13} anchor="start">Modules I to V</T>
          <T x={30} y={115} size={11} anchor="start" fill={SC.accent} mono>AlgoLingo: DSA Part 2 · Units 6 to 10</T>
          <T x={30} y={136} size={11} anchor="start" mono>Overview video: Nishanth, about 3 h 16 min</T>
          <T x={30} y={158} size={11} anchor="start" fill={SC.muted} weight={500}>The overview may not cover every topic. Check these</T>
          <T x={30} y={175} size={11} anchor="start" fill={SC.muted} weight={500}>separately: Floyd, Bellman–Ford, Prim and Kruskal.</T>
        </motion.g>
      ) : (
        <motion.g key={m.roman} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={STORY_TRANS}>
          <g transform="translate(64 130) scale(1.12)">
            <ModuleIcon k={Math.min(step, 4)} cx={0} cy={0} color={SC.ink} />
          </g>
          <T x={124} y={92} size={13} anchor="start">{m.title}</T>
          <T x={124} y={114} size={11} anchor="start" fill={SC.ink} weight={500}>{m.topics}</T>
          <T x={124} y={140} size={10.5} anchor="start" fill={SC.muted} mono>{m.video}</T>
          <T x={124} y={166} size={11} anchor="start" fill={SC.accent} mono>AlgoLingo: {m.unit}</T>
        </motion.g>
      )}
    </AnimStage>
  );
}

export const S2DSA2_STORY_SCENES_2 = {
  "s2py-traceback": AnimTraceback,
  "s2py-tiebreak": AnimTieBreak,
  "s2py-two-rows": AnimTwoRows,
  "s2py-swap": AnimSwap,
  "s2py-replay": AnimReplay,
  "s2py-tests": AnimTests,
  "s2py-samples": AnimSamples,
  "s2py-race": AnimRace,
  "s2py-grow": AnimGrow,
  "s2py-pitch": AnimPitch,
  "s2py-drill": AnimDrill,
  "s2py-syllabus": AnimSyllabus,
};
