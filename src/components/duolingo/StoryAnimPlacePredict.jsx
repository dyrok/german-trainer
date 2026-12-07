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

export {
  STORY_EASE,
  STORY_TRANS,
  SC,
  FONT,
  MONO,
  useStoryPhase,
  AnimStage,
};

/* ═══════════════════════════════════════════════════════════════════
   10 LOOPING PLACEPREDICT STORY ANIMATIONS (100% synced to text)
   ═══════════════════════════════════════════════════════════════════ */

// pp-u1-l1: 12 clues slide into PlacePredict -> gauge fills to 94% Placed -> honest disclaimer
function AnimPpMission() {
  const step = useStoryPhase(4, 1400, 2);
  const beats = [
    "1. Feed 12 pre-interview facts from a student profile",
    "2. Model compares against 215 historical seniors",
    "3. Outputs Placed / Not Placed + estimated probability",
    "4. Pattern estimate only — never a guarantee",
  ];
  const gaugeProgress = step >= 2 ? 0.94 : step === 1 ? 0.48 : 0.08;
  return (
    <AnimStage label="Looping animation of 12 student clues entering PlacePredict and sweeping the placement probability gauge" step={step} total={4} beatText={beats[step]}>
      {/* Student Profile Card sliding subtly toward model */}
      <motion.g animate={{ x: step === 0 ? 0 : 8 }} transition={STORY_TRANS}>
        <rect x="18" y="28" width="136" height="136" rx="11" fill={SC.paper} stroke={step === 0 ? SC.accent : SC.ink} strokeWidth="1.8" />
        <text x="86" y="48" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">12 Student Clues</text>
        {["10th: 80%", "12th: 80%", "Degree: 75%", "WorkEx: Yes"].map((line, i) => (
          <motion.g key={line} animate={{ opacity: step === 1 && i % 2 === 0 ? 1 : 0.9 }}>
            <rect x="30" y={58 + i * 24} width="112" height="19" rx="5" fill={step === 1 ? SC.accentSoft : SC.fill} />
            <text x="86" y={71 + i * 24} textAnchor="middle" fill={step === 1 ? SC.accent : SC.ink} fontSize="9.5" fontFamily={MONO}>{line}</text>
          </motion.g>
        ))}
      </motion.g>

      {/* Moving data pulse dot along arrow */}
      <line x1="166" y1="96" x2="236" y2="96" stroke={SC.line} strokeWidth="2" strokeDasharray="4 4" />
      <motion.circle
        cx={172}
        cy="96"
        r="5.5"
        fill={SC.accent}
        initial={{ cx: 172, opacity: 1 }}
        animate={{ cx: step === 0 ? 172 : step === 1 ? 204 : 234, opacity: step === 3 ? 0.3 : 1 }}
        transition={STORY_TRANS}
      />
      <text x="201" y="82" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={MONO}>215 seniors</text>

      {/* Probability Gauge Box */}
      <rect x="246" y="24" width="174" height="148" rx="12" fill={SC.paper} stroke={step >= 2 ? SC.green : SC.line} strokeWidth="1.8" />
      <text x="333" y="46" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">PlacePredict Output</text>
      {/* Background arc */}
      <path d="M 283 110 A 50 50 0 0 1 383 110" fill="none" stroke={SC.line} strokeWidth="10" strokeLinecap="round" />
      {/* Animated active arc */}
      <motion.path
        d="M 283 110 A 50 50 0 0 1 383 110"
        fill="none"
        stroke={SC.green}
        strokeWidth="10"
        strokeLinecap="round"
        initial={{ pathLength: 0.08 }}
        animate={{ pathLength: gaugeProgress }}
        transition={{ duration: 0.65, ease: STORY_EASE }}
      />
      <text x="333" y="108" textAnchor="middle" fill={SC.ink} fontSize="16" fontFamily={MONO} fontWeight="600">
        {step >= 2 ? "94%" : step === 1 ? "48%" : "--"}
      </text>
      <motion.g animate={{ opacity: step >= 2 ? 1 : 0.35 }} transition={STORY_TRANS}>
        <text x="333" y="132" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">
          {step >= 2 ? "Likely Placed" : "Scanning..."}
        </text>
      </motion.g>
      <motion.rect
        x="262" y="142" width="142" height="20" rx="5"
        fill={step === 3 ? SC.amberSoft : "transparent"}
        stroke={step === 3 ? SC.amber : "transparent"}
        animate={{ opacity: step === 3 ? 1 : 0.65 }}
      />
      <text x="333" y="156" textAnchor="middle" fill={step === 3 ? SC.amber : SC.muted} fontSize="9" fontFamily={FONT} fontWeight={step === 3 ? "600" : "400"}>
        Estimate only — not destiny
      </text>
    </AnimStage>
  );
}

// pp-u1-l2: The Salary Trap — Beat 0 raw rows -> Beat 1 cheat arrow -> Beat 2 drop salary -> Beat 3 clean 12 clues
function AnimPpSalaryTrap() {
  const step = useStoryPhase(4, 1500, 2);
  const beats = [
    "1. Raw CSV: all 67 blank salaries are Not Placed",
    "2. Keeping salary lets the model cheat (100% fake)",
    "3. Drop salary and sl_no before training",
    "4. Now the model learns from 12 honest clues",
  ];
  const dropped = step >= 2;
  return (
    <AnimStage label="Looping animation showing blank salary leaking the Not Placed label and getting dropped before training" step={step} total={4} beatText={beats[step]}>
      {/* Table frame */}
      <rect x="20" y="20" width="268" height="154" rx="12" fill={SC.paper} stroke={SC.ink} strokeWidth="1.6" />
      <text x="48" y="40" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>10th %</text>
      <motion.text x="138" y="40" textAnchor="middle" fill={dropped ? SC.accent : SC.ink} fontSize="9.5" fontFamily={MONO} fontWeight="600" animate={{ opacity: dropped ? 0.25 : 1 }}>
        salary
      </motion.text>
      <text x="234" y="40" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>status</text>
      <line x1="30" y1="48" x2="278" y2="48" stroke={SC.line} strokeWidth="1.2" />

      {[
        { y: 66, m: "74%", s: "₹2.7L", st: "Placed", blank: false },
        { y: 98, m: "56%", s: "BLANK", st: "Not Placed", blank: true },
        { y: 130, m: "81%", s: "₹3.0L", st: "Placed", blank: false },
        { y: 158, m: "61%", s: "BLANK", st: "Not Placed", blank: true },
      ].map((r) => (
        <g key={r.y}>
          <text x="48" y={r.y} fill={SC.ink} fontSize="10" fontFamily={MONO}>{r.m}</text>
          <motion.g
            animate={{
              x: dropped ? 18 : 0,
              opacity: dropped ? 0.14 : 1,
            }}
            transition={STORY_TRANS}
          >
            <rect
              x="104" y={r.y - 13} width="68" height="19" rx="5"
              fill={r.blank && step === 1 ? SC.accentSoft : SC.fill}
              stroke={r.blank && step === 1 ? SC.accent : "transparent"}
              strokeWidth="1.4"
            />
            <text x="138" y={r.y} textAnchor="middle" fill={r.blank ? SC.accent : SC.green} fontSize="9.5" fontFamily={MONO} fontWeight="600">{r.s}</text>
          </motion.g>
          <text x="234" y={r.y} textAnchor="middle" fill={r.blank ? SC.muted : SC.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">{r.st}</text>
        </g>
      ))}

      {/* Cheat highlight line on step 1 */}
      <motion.g animate={{ opacity: step === 1 ? 1 : 0 }} transition={STORY_TRANS}>
        <line x1="174" y1="94" x2="196" y2="94" stroke={SC.accent} strokeWidth="2.2" />
        <polygon points="200,94 193,90 193,98" fill={SC.accent} />
      </motion.g>

      {/* Drop strike line across salary column on step 2+ */}
      <motion.line
        x1="138" y1="30" x2="138" y2="168"
        stroke={SC.accent} strokeWidth="2.4" strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: dropped ? 1 : 0, opacity: dropped ? 0.85 : 0 }}
        transition={STORY_TRANS}
      />

      {/* Right Verdict Card */}
      <rect
        x="302" y="28" width="120" height="138" rx="12"
        fill={step === 1 ? SC.accentSoft : step >= 3 ? SC.greenSoft : SC.paper}
        stroke={step === 1 ? SC.accent : step >= 2 ? SC.green : SC.line}
        strokeWidth="1.8"
      />
      <text x="362" y="64" textAnchor="middle" fill={step === 1 ? SC.accent : SC.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        {step === 0 ? "67 Blanks" : step === 1 ? "Data Leakage" : step === 2 ? "Dropped" : "Honest Data"}
      </text>
      <text x="362" y="98" textAnchor="middle" fill={SC.ink} fontSize="16" fontFamily={MONO} fontWeight="600">
        {step === 1 ? "100%" : dropped ? "12 cols" : "67/67"}
      </text>
      <text x="362" y="122" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>
        {step === 1 ? "Fake cheat" : dropped ? "salary + sl_no" : "All Not Placed"}
      </text>
      <text x="362" y="138" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>
        {step === 1 ? "answer key" : dropped ? "removed" : "rows"}
      </text>
    </AnimStage>
  );
}

// pp-u2-l1: Animated EDA Bars — 69/31 split -> +14.2 10th marks gap -> Mkt&Fin 79.2% vs Mkt&HR 55.8%
function AnimPpEda() {
  const step = useStoryPhase(4, 1500, 2);
  const beats = [
    "1. Class balance: 148 Placed (68.8%) vs 67 Not Placed (31.2%)",
    "2. 10th marks jump +14.2 points (71.7% vs 57.5%)",
    "3. Specialisation: Mkt&Fin 79.2% vs Mkt&HR 55.8%",
    "4. Descriptive association in 215 rows — not causation",
  ];
  const grow10 = step >= 1;
  const growTrack = step >= 2;
  return (
    <AnimStage label="Animated bar chart showing 10th marks gap and Mkt and Fin vs Mkt and HR placement rates" step={step} total={4} beatText={beats[step]}>
      {/* Left Card: 10th Marks */}
      <rect x="20" y="18" width="192" height="160" rx="12" fill={SC.paper} stroke={step === 1 ? SC.accent : SC.line} strokeWidth="1.8" />
      <text x="116" y="38" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Avg 10th Marks</text>
      {/* Not Placed 57.5% */}
      <motion.rect
        x="48" y={0} width="48" height={2} rx="6" fill={SC.fill} stroke={SC.muted} strokeWidth="1.5"
        initial={{ y: 146, height: 2 }}
        animate={{ y: grow10 ? 96 : 146, height: grow10 ? 52 : 2 }}
        transition={STORY_TRANS}
      />
      <text x="72" y="90" textAnchor="middle" fill={SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">57.5%</text>
      <text x="72" y="164" textAnchor="middle" fill={SC.muted} fontSize="9.2" fontFamily={FONT}>Not Placed</text>

      {/* Placed 71.7% */}
      <motion.rect
        x="128" y={0} width="48" height={2} rx="6" fill={SC.greenSoft} stroke={SC.green} strokeWidth="1.8"
        initial={{ y: 146, height: 2 }}
        animate={{ y: grow10 ? 64 : 146, height: grow10 ? 84 : 2 }}
        transition={STORY_TRANS}
      />
      <text x="152" y="58" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={MONO} fontWeight="600">71.7%</text>
      <text x="152" y="164" textAnchor="middle" fill={SC.green} fontSize="9.2" fontFamily={FONT} fontWeight="600">Placed (+14.2)</text>

      {/* Right Card: Track Split */}
      <rect x="228" y="18" width="192" height="160" rx="12" fill={SC.paper} stroke={step === 2 ? SC.accent : SC.line} strokeWidth="1.8" />
      <text x="324" y="38" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Placed Rate by Track</text>

      <text x="246" y="64" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Mkt&amp;Fin (95/120)</text>
      <rect x="246" y="70" width="156" height="22" rx="6" fill={SC.fill} />
      <motion.rect
        x="246" y="70" width={16} height="22" rx="6" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.5"
        initial={{ width: 16 }}
        animate={{ width: growTrack ? 108 : 16 }}
        transition={STORY_TRANS}
      />
      <text x="396" y="85" textAnchor="end" fill={SC.accent} fontSize="10" fontFamily={MONO} fontWeight="600">79.2%</text>

      <text x="246" y="114" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Mkt&amp;HR (53/95)</text>
      <rect x="246" y="120" width="156" height="22" rx="6" fill={SC.fill} />
      <motion.rect
        x="246" y="120" width={16} height="22" rx="6" fill={SC.blueSoft} stroke={SC.blue} strokeWidth="1.5"
        initial={{ width: 16 }}
        animate={{ width: growTrack ? 80 : 16 }}
        transition={STORY_TRANS}
      />
      <text x="396" y="135" textAnchor="end" fill={SC.blue} fontSize="10" fontFamily={MONO} fontWeight="600">55.8%</text>

      <text x="324" y="164" textAnchor="middle" fill={step === 3 ? SC.amber : SC.muted} fontSize="9.2" fontFamily={FONT} fontWeight={step === 3 ? "600" : "400"}>
        68.8% Placed overall · Not causation
      </text>
    </AnimStage>
  );
}

// pp-u2-l2: Split 43 Test behind curtain FIRST -> 172 Train flow through StandardScaler + OneHotEncoder
function AnimPpPipeline() {
  const step = useStoryPhase(4, 1450, 3);
  const beats = [
    "1. Split 215 students FIRST: lock 43 Test behind curtain",
    "2. 172 Train numeric scores scale via StandardScaler",
    "3. 7 text columns flip 0/1 flags via OneHotEncoder",
    "4. Sealed Pipeline prevents any test-set peeking",
  ];
  return (
    <AnimStage label="Looping animation splitting 43 test rows away before fitting StandardScaler and OneHotEncoder on 172 train rows" step={step} total={4} beatText={beats[step]}>
      {/* Train Pipeline Area */}
      <rect x="18" y="20" width="278" height="156" rx="12" fill={SC.paper} stroke={step >= 3 ? SC.green : SC.ink} strokeWidth="1.8" />
      <text x="157" y="40" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        172 Train Rows · Fit Pipeline Here
      </text>

      {/* StandardScaler box */}
      <rect
        x="32" y="54" width="116" height="84" rx="9"
        fill={step === 1 ? SC.blueSoft : SC.fill}
        stroke={step === 1 ? SC.blue : SC.line}
        strokeWidth={step === 1 ? 2 : 1.4}
      />
      <text x="90" y="75" textAnchor="middle" fill={SC.blue} fontSize="10" fontFamily={FONT} fontWeight="600">StandardScaler</text>
      <text x="90" y="96" textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={MONO}>5 percentages</text>
      <motion.rect x="48" y="110" width={24} height="8" rx="4" fill={SC.blue} initial={{ width: 24 }} animate={{ width: step >= 1 ? 84 : 24 }} transition={STORY_TRANS} />

      {/* OneHotEncoder switches */}
      <rect
        x="164" y="54" width="118" height="84" rx="9"
        fill={step === 2 ? SC.amberSoft : SC.fill}
        stroke={step === 2 ? SC.amber : SC.line}
        strokeWidth={step === 2 ? 2 : 1.4}
      />
      <text x="223" y="75" textAnchor="middle" fill={SC.amber} fontSize="10" fontFamily={FONT} fontWeight="600">OneHotEncoder</text>
      <text x="223" y="94" textAnchor="middle" fill={SC.ink} fontSize="9" fontFamily={MONO}>7 text -&gt; 0/1</text>
      {[0, 1, 2].map((b) => {
        const on = step >= 2 && b !== 1;
        return (
          <g key={b}>
            <rect x={182 + b * 30} y="106" width="22" height="16" rx="4" fill={on ? SC.amber : SC.paper} stroke={SC.amber} strokeWidth="1.3" />
            <text x={193 + b * 30} y="118" textAnchor="middle" fill={on ? "#FFFFFF" : SC.muted} fontSize="9" fontFamily={MONO} fontWeight="600">{on ? "1" : "0"}</text>
          </g>
        );
      })}
      <text x="157" y="160" textAnchor="middle" fill={SC.muted} fontSize="9.2" fontFamily={FONT}>
        handle_unknown="ignore" · Zero leakage
      </text>

      {/* Curtain line */}
      <line x1="306" y1="16" x2="306" y2="180" stroke={SC.accent} strokeWidth="2.2" strokeDasharray="5 4" />

      {/* 43 Locked Test Students gliding right */}
      <motion.g animate={{ x: step === 0 ? -8 : 0 }} transition={STORY_TRANS}>
        <rect x="318" y="20" width="104" height="156" rx="12" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.8" />
        <text x="370" y="50" textAnchor="middle" fill={SC.accent} fontSize="10" fontFamily={FONT} fontWeight="600">Locked Test</text>
        <text x="370" y="96" textAnchor="middle" fill={SC.ink} fontSize="24" fontFamily={MONO} fontWeight="600">43</text>
        <text x="370" y="116" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={FONT}>stratified 20%</text>
        <text x="370" y="152" textAnchor="middle" fill={SC.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">No peeking</text>
      </motion.g>
    </AnimStage>
  );
}

// pp-u3-l1: 3-Model Race — bars climb one by one until Random Forest wins 91.8% F1
function AnimPpThreeModels() {
  const step = useStoryPhase(4, 1400, 3);
  const beats = [
    "1. All 3 models train on the exact same 172 balanced rows",
    "2. Decision Tree (depth 4) finishes at 79.2% F1",
    "3. Logistic Regression hits 89.3% F1 (93.8% ROC AUC)",
    "4. Random Forest (100 trees voting) wins at 91.8% F1",
  ];
  const models = [
    { name: "Random Forest (100 trees)", f1: 91.8, w: 204, show: step >= 3, col: SC.accent, sub: "Acc 88.4% · Rec 93.3%" },
    { name: "Logistic Regression", f1: 89.3, w: 192, show: step >= 2, col: SC.blue, sub: "Prec 96.2% · AUC 93.8%" },
    { name: "Decision Tree (depth 4)", f1: 79.2, w: 152, show: step >= 1, col: SC.muted, sub: "Acc 74.4% · Rec 70.0%" },
  ];
  return (
    <AnimStage label="Animated model race showing Decision Tree 79.2%, Logistic Regression 89.3%, and winning Random Forest 91.8% F1" step={step} total={4} beatText={beats[step]}>
      <rect x="20" y="18" width="400" height="160" rx="12" fill={SC.paper} stroke={SC.line} strokeWidth="1.6" />
      <text x="38" y="38" fill={SC.muted} fontSize="10" fontFamily={MONO}>80:20 HOLDOUT F1 SCOREBOARD</text>
      {models.map((m, i) => {
        const y = 52 + i * 40;
        return (
          <g key={m.name}>
            <text x="38" y={y + 11} fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">{m.name}</text>
            <text x="402" y={y + 11} textAnchor="end" fill={m.show ? m.col : SC.muted} fontSize="10.5" fontFamily={MONO} fontWeight="600">
              {m.show ? `${m.f1}% F1` : "..."}
            </text>
            <rect x="38" y={y + 17} width="216" height="14" rx="5" fill={SC.fill} />
            <motion.rect
              x="38" y={y + 17} width={12} height="14" rx="5"
              fill={m.col}
              initial={{ width: 12 }}
              animate={{ width: m.show ? m.w : 12 }}
              transition={{ duration: 0.6, ease: STORY_EASE }}
            />
            <text x="402" y={y + 28} textAnchor="end" fill={SC.muted} fontSize="8.8" fontFamily={MONO}>
              {m.sub}
            </text>
          </g>
        );
      })}
    </AnimStage>
  );
}

// pp-u3-l2: 5-Fold Rotating Test Slice + Holdout CM [[10, 3], [2, 28]]
function AnimPpFoldCv() {
  const step = useStoryPhase(5, 1150, 0);
  const foldF1 = [93.8, 90.9, 92.1, 87.1, 92.1];
  const foldAcc = [90.7, 86.0, 88.4, 81.4, 88.4];
  return (
    <AnimStage
      label="Looping 5-fold cross-validation animation rotating the 20% test slice across all 5 folds alongside the 38 of 43 holdout scorecard"
      step={step}
      total={5}
      beatText={`Fold ${step + 1} Test Slice -> F1 ${foldF1[step]}% · Acc ${foldAcc[step]}% (5-Fold Mean F1: 91.2% ± 2.2%)`}
    >
      {/* Left: Holdout CM */}
      <rect x="18" y="18" width="170" height="160" rx="12" fill={SC.paper} stroke={SC.line} strokeWidth="1.6" />
      <text x="103" y="38" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Holdout (38/43 right)</text>
      {[
        { x: 30, y: 50, n: "10", t: "TN right", fill: SC.greenSoft, stroke: SC.green },
        { x: 108, y: 50, n: "3", t: "FP hope", fill: SC.amberSoft, stroke: SC.amber },
        { x: 30, y: 112, n: "2", t: "FN miss", fill: SC.accentSoft, stroke: SC.accent },
        { x: 108, y: 112, n: "28", t: "TP right", fill: SC.greenSoft, stroke: SC.green },
      ].map((c) => (
        <g key={c.t}>
          <rect x={c.x} y={c.y} width="68" height="52" rx="8" fill={c.fill} stroke={c.stroke} strokeWidth="1.5" />
          <text x={c.x + 34} y={c.y + 26} textAnchor="middle" fill={SC.ink} fontSize="15" fontFamily={MONO} fontWeight="600">{c.n}</text>
          <text x={c.x + 34} y={c.y + 42} textAnchor="middle" fill={SC.muted} fontSize="8.8" fontFamily={FONT}>{c.t}</text>
        </g>
      ))}

      {/* Right: Rotating 5-Fold Strip */}
      <rect x="202" y="18" width="220" height="160" rx="12" fill={SC.paper} stroke={SC.green} strokeWidth="1.8" />
      <text x="312" y="38" textAnchor="middle" fill={SC.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        5-Fold Rotating Test Window
      </text>

      {/* 5 slices of the 215 students */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const isTest = idx === step;
        return (
          <g key={idx}>
            <rect
              x={216 + idx * 39}
              y="56"
              width="34"
              height="36"
              rx="6"
              fill={isTest ? SC.accent : SC.greenSoft}
              stroke={isTest ? SC.accent : SC.green}
              strokeWidth="1.5"
            />
            <text
              x={233 + idx * 39}
              y="78"
              textAnchor="middle"
              fill={isTest ? "#FFFFFF" : SC.green}
              fontSize="9.5"
              fontFamily={MONO}
              fontWeight="600"
            >
              {isTest ? "TEST" : `T${idx + 1}`}
            </text>
          </g>
        );
      })}

      {/* Live Fold Score Box */}
      <rect x="216" y="106" width="192" height="56" rx="9" fill={SC.fill} stroke={SC.line} strokeWidth="1.3" />
      <text x="312" y="126" textAnchor="middle" fill={SC.accent} fontSize="11.5" fontFamily={MONO} fontWeight="600">
        Fold {step + 1} F1: {foldF1[step]}%
      </text>
      <text x="312" y="148" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="500">
        5-Fold Mean: 91.2% ± 2.2%
      </text>
    </AnimStage>
  );
}

// pp-u4-l1: Animated Feature Importance Bars sliding up to 25.2%, 18.7%, 15.4% = 59.3%
function AnimPpImportance() {
  const step = useStoryPhase(4, 1300, 3);
  const beats = [
    "1. Random Forest splits across 21 encoded features",
    "2. 10th % climbs to #1 (25.2%)",
    "3. Degree (18.7%) + 12th (15.4%) push Top 3 to 59.3%",
    "4. Split usage != causal proof",
  ];
  const bars = [
    { lbl: "10th % (ssc_p)", pct: "25.2%", w: 206, show: step >= 1, top: true },
    { lbl: "Degree %", pct: "18.7%", w: 153, show: step >= 2, top: true },
    { lbl: "12th % (hsc_p)", pct: "15.4%", w: 126, show: step >= 2, top: true },
    { lbl: "MBA %", pct: "10.1%", w: 83, show: step >= 3, top: false },
    { lbl: "Test % + WorkEx", pct: "13.0%", w: 106, show: step >= 3, top: false },
  ];
  return (
    <AnimStage label="Animated horizontal bars climbing to show 10th, Degree, and 12th marks contributing 59.3% of splits" step={step} total={4} beatText={beats[step]}>
      <rect x="18" y="16" width="404" height="164" rx="12" fill={SC.paper} stroke={SC.line} strokeWidth="1.6" />
      <text x="34" y="36" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>RANDOM FOREST SPLIT IMPORTANCE</text>
      <motion.text
        x="406" y="36" textAnchor="end" fill={SC.accent} fontSize="10" fontFamily={MONO} fontWeight="600"
        animate={{ opacity: step >= 2 ? 1 : 0.25 }}
      >
        Top 3 = 59.3%
      </motion.text>
      {bars.map((b, i) => {
        const y = 48 + i * 25;
        return (
          <g key={b.lbl}>
            <text x="34" y={y + 13} fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight={b.top ? "600" : "400"}>{b.lbl}</text>
            <rect x="142" y={y + 3} width="212" height="13" rx="4" fill={SC.fill} />
            <motion.rect
              x="142" y={y + 3} width={10} height="13" rx="4"
              fill={b.top ? SC.accent : SC.blue}
              initial={{ width: 10 }}
              animate={{ width: b.show ? b.w : 10 }}
              transition={{ duration: 0.55, ease: STORY_EASE }}
            />
            <text x="406" y={y + 13} textAnchor="end" fill={b.top ? SC.accent : SC.muted} fontSize="9.5" fontFamily={MONO} fontWeight="600">
              {b.show ? b.pct : "--"}
            </text>
          </g>
        );
      })}
    </AnimStage>
  );
}

// pp-u4-l2: Smoothly alternates With Gender vs Without Gender showing Recall locked at 93.3%
function AnimPpGenderAudit() {
  const step = useStoryPhase(2, 2000, 1);
  const withG = step === 0;
  return (
    <AnimStage
      label="Looping comparison toggling the gender column on and off while Recall remains locked at 93.3%"
      step={step}
      total={2}
      beatText={withG ? "Mode A: With gender (12 cols) -> F1 91.8% · Recall 93.3%" : "Mode B: Gender dropped (11 cols) -> F1 88.9% · Recall still 93.3%"}
    >
      <rect x="20" y="18" width="236" height="160" rx="12" fill={SC.paper} stroke={withG ? SC.ink : SC.blue} strokeWidth="1.8" />
      <rect x="34" y="30" width="208" height="24" rx="6" fill={withG ? SC.fill : SC.blueSoft} />
      <text x="138" y="46" textAnchor="middle" fill={withG ? SC.ink : SC.blue} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        {withG ? "With gender (12 features)" : "Without gender (11 features)"}
      </text>

      {[
        { lbl: "F1 Score", val: withG ? "91.8%" : "88.9%", w: withG ? 164 : 154, col: SC.accent },
        { lbl: "ROC AUC", val: withG ? "92.6%" : "91.7%", w: withG ? 166 : 163, col: SC.blue },
        { lbl: "Recall (locked)", val: "93.3%", w: 168, col: SC.green },
      ].map((m, i) => {
        const y = 70 + i * 34;
        return (
          <g key={m.lbl}>
            <text x="36" y={y + 8} fill={SC.muted} fontSize="9.5" fontFamily={FONT}>{m.lbl}</text>
            <text x="240" y={y + 8} textAnchor="end" fill={m.col} fontSize="10" fontFamily={MONO} fontWeight="600">{m.val}</text>
            <rect x="36" y={y + 13} width="204" height="10" rx="4" fill={SC.fill} />
            <motion.rect x="36" y={y + 13} width={m.w} height="10" rx="4" fill={m.col} initial={false} animate={{ width: m.w }} transition={STORY_TRANS} />
          </g>
        );
      })}

      {/* Right Ethics Seal */}
      <rect x="270" y="18" width="150" height="160" rx="12" fill={SC.accentSoft} stroke={SC.accent} strokeWidth="1.8" />
      <circle cx="345" cy="74" r="30" fill={SC.paper} stroke={SC.accent} strokeWidth="2" strokeDasharray="4 3" />
      <text x="345" y="71" textAnchor="middle" fill={SC.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">STUDY</text>
      <text x="345" y="84" textAnchor="middle" fill={SC.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">DEMO</text>
      <text x="345" y="128" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Not a fairness</text>
      <text x="345" y="142" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={FONT} fontWeight="600">certification</text>
      <text x="345" y="162" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>Never for hiring</text>
    </AnimStage>
  );
}

// pp-u5-l1: model.pkl glides from train_model.py into Streamlit app.py and predicts live
function AnimPpPklToApp() {
  const step = useStoryPhase(4, 1350, 3);
  const beats = [
    "1. train_model.py dumps Pipeline into placepredict_model.pkl",
    "2. Suitcase loads once via @st.cache_resource in app.py",
    "3. User submits 12 validated inputs (0–100%)",
    "4. Instant prediction at placepredicter.streamlit.app",
  ];
  return (
    <AnimStage label="Looping animation of placepredict_model.pkl traveling from train_model.py into Streamlit app.py" step={step} total={4} beatText={beats[step]}>
      {/* Left: train_model.py */}
      <rect x="18" y="34" width="116" height="124" rx="11" fill={SC.paper} stroke={step === 0 ? SC.accent : SC.line} strokeWidth="1.8" />
      <text x="76" y="56" textAnchor="middle" fill={SC.ink} fontSize="10" fontFamily={MONO} fontWeight="600">train_model.py</text>
      <rect x="30" y="68" width="92" height="22" rx="5" fill={SC.blueSoft} />
      <text x="76" y="82" textAnchor="middle" fill={SC.blue} fontSize="9" fontFamily={FONT}>Scaler + Encoder</text>
      <rect x="30" y="96" width="92" height="22" rx="5" fill={SC.greenSoft} />
      <text x="76" y="110" textAnchor="middle" fill={SC.green} fontSize="9" fontFamily={FONT}>100-Tree Forest</text>
      <text x="76" y="142" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={MONO}>joblib.dump</text>

      {/* Track + Gliding .pkl Suitcase */}
      <line x1="138" y1="96" x2="238" y2="96" stroke={SC.line} strokeWidth="2" strokeDasharray="4 4" />
      <motion.g initial={false} animate={{ x: step === 0 ? 140 : step === 1 ? 164 : 186 }} transition={{ duration: 0.6, ease: STORY_EASE }}>
        <rect x="0" y="76" width="50" height="38" rx="7" fill={SC.amberSoft} stroke={SC.amber} strokeWidth="1.8" />
        <text x="25" y="99" textAnchor="middle" fill={SC.ink} fontSize="9" fontFamily={MONO} fontWeight="600">.pkl</text>
      </motion.g>

      {/* Right: Streamlit Browser */}
      <rect x="242" y="24" width="180" height="146" rx="12" fill={SC.paper} stroke={step >= 2 ? SC.green : SC.ink} strokeWidth="1.8" />
      <rect x="242" y="24" width="180" height="24" rx="12" fill={SC.fill} />
      <text x="332" y="40" textAnchor="middle" fill={SC.muted} fontSize="8.5" fontFamily={MONO}>placepredicter.streamlit.app</text>
      <text x="332" y="68" textAnchor="middle" fill={SC.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">app.py · Cached</text>
      <rect x="260" y="80" width="144" height="16" rx="5" fill={SC.fill} />
      <motion.rect x="260" y="80" width={14} height="16" rx="5" fill={SC.green} initial={{ width: 14 }} animate={{ width: step >= 3 ? 134 : step === 2 ? 64 : 14 }} transition={STORY_TRANS} />
      <text x="332" y="122" textAnchor="middle" fill={step >= 3 ? SC.green : SC.muted} fontSize="12" fontFamily={MONO} fontWeight="600">
        {step >= 3 ? "94.0% Placed" : step === 2 ? "Predicting..." : "Waiting..."}
      </text>
      <text x="332" y="150" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>Zero train/serve skew</text>
    </AnimStage>
  );
}

// pp-u5-l2: Live Strong vs Weak Demo Loop matching Slide 6
function AnimPpVivaDemo() {
  const step = useStoryPhase(2, 2200, 0);
  const strong = step === 0;
  return (
    <AnimStage
      label="Looping live viva demo contrasting Strong profile 80/80/75/Yes/85 vs Weak profile 45/45/50/No/50"
      step={step}
      total={2}
      beatText={strong ? "Demo 1 · Strong (80/80/75, WorkEx Yes, Test 85) -> High Placed %" : "Demo 2 · Weak (45/45/50, WorkEx No, Test 50) -> Low Not Placed %"}
    >
      {/* Left: Animated Input Sliders */}
      <rect x="18" y="18" width="214" height="160" rx="12" fill={SC.paper} stroke={strong ? SC.green : SC.amber} strokeWidth="1.8" />
      <text x="125" y="38" textAnchor="middle" fill={strong ? SC.green : SC.amber} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        {strong ? "Strong Demo Profile" : "Weak Demo Profile"}
      </text>
      {[
        { lbl: "10th / 12th", val: strong ? "80%" : "45%", w: strong ? 124 : 68 },
        { lbl: "Degree %", val: strong ? "75%" : "50%", w: strong ? 116 : 76 },
        { lbl: "Test %", val: strong ? "85%" : "50%", w: strong ? 132 : 76 },
      ].map((s, i) => (
        <g key={s.lbl}>
          <text x="32" y={62 + i * 32} fill={SC.muted} fontSize="9.5" fontFamily={FONT}>{s.lbl}</text>
          <text x="218" y={62 + i * 32} textAnchor="end" fill={SC.ink} fontSize="9.5" fontFamily={MONO} fontWeight="600">{s.val}</text>
          <rect x="32" y={68 + i * 32} width="186" height="9" rx="4" fill={SC.fill} />
          <motion.rect x="32" y={68 + i * 32} width={s.w} height="9" rx="4" fill={strong ? SC.green : SC.amber} initial={false} animate={{ width: s.w }} transition={STORY_TRANS} />
        </g>
      ))}
      <text x="125" y="164" textAnchor="middle" fill={SC.ink} fontSize="9.5" fontFamily={MONO}>
        WorkEx: {strong ? "Yes" : "No"} · {strong ? "Mkt&Fin" : "Mkt&HR"}
      </text>

      {/* Right: Live Result Card */}
      <rect x="246" y="18" width="176" height="160" rx="12" fill={strong ? SC.greenSoft : SC.amberSoft} stroke={strong ? SC.green : SC.amber} strokeWidth="1.8" />
      <text x="334" y="46" textAnchor="middle" fill={SC.muted} fontSize="9.5" fontFamily={MONO}>STREAMLIT RESULT</text>
      <text x="334" y="92" textAnchor="middle" fill={strong ? SC.green : SC.amber} fontSize="26" fontFamily={MONO} fontWeight="600">
        {strong ? "94%" : "23%"}
      </text>
      <rect x="266" y="106" width="136" height="10" rx="5" fill={SC.paper} />
      <motion.rect x="266" y="106" width={128} height="10" rx="5" fill={strong ? SC.green : SC.amber} initial={false} animate={{ width: strong ? 128 : 34 }} transition={STORY_TRANS} />
      <text x="334" y="142" textAnchor="middle" fill={SC.ink} fontSize="11" fontFamily={FONT} fontWeight="600">
        {strong ? "Likely Placed" : "Not Likely Placed"}
      </text>
      <text x="334" y="160" textAnchor="middle" fill={SC.muted} fontSize="9" fontFamily={FONT}>Live contrast for viva</text>
    </AnimStage>
  );
}

export const PLACEPREDICT_STORY_SCENES = {
  "pp-u1-l1": AnimPpMission,
  "pp-u1-l2": AnimPpSalaryTrap,
  "pp-u2-l1": AnimPpEda,
  "pp-u2-l2": AnimPpPipeline,
  "pp-u3-l1": AnimPpThreeModels,
  "pp-u3-l2": AnimPpFoldCv,
  "pp-u4-l1": AnimPpImportance,
  "pp-u4-l2": AnimPpGenderAudit,
  "pp-u5-l1": AnimPpPklToApp,
  "pp-u5-l2": AnimPpVivaDemo,
};

export function PlacePredictStoryScene({ sceneKey }) {
  const Scene = PLACEPREDICT_STORY_SCENES[sceneKey] || AnimPpMission;
  return <Scene />;
}

export default PlacePredictStoryScene;
