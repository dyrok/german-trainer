import React, { useState, useMemo } from "react";
import { ExternalLink, ShieldAlert, CheckCircle2 } from "lucide-react";
import { AppleSegmentedControl } from "../duolingo/ApplePrimitives.jsx";

const LIVE_URL = "https://placepredicter.streamlit.app";

const MODELS = [
  { name: "Random Forest", tag: "100 trees · Winner", acc: 88.4, prec: 90.3, rec: 93.3, f1: 91.8, auc: 92.6, winner: true },
  { name: "Logistic Regression", tag: "max_iter=1000", acc: 86.0, prec: 96.2, rec: 83.3, f1: 89.3, auc: 93.8, winner: false },
  { name: "Decision Tree", tag: "max_depth=4", acc: 74.4, prec: 91.3, rec: 70.0, f1: 79.2, auc: 82.4, winner: false },
];

const CV_FOLDS = [
  { fold: "Fold 1", f1: 93.8, acc: 90.7, rec: 100.0 },
  { fold: "Fold 2", f1: 90.9, acc: 86.0, rec: 100.0 },
  { fold: "Fold 3", f1: 92.1, acc: 88.4, rec: 96.7 },
  { fold: "Fold 4", f1: 87.1, acc: 81.4, rec: 93.1 },
  { fold: "Fold 5", f1: 92.1, acc: 88.4, rec: 100.0 },
];

const FEATURES = [
  { label: "10th % (ssc_p)", pct: 25.2, group: "marks" },
  { label: "Degree % (degree_p)", pct: 18.7, group: "marks" },
  { label: "12th % (hsc_p)", pct: 15.4, group: "marks" },
  { label: "MBA % (mba_p)", pct: 10.1, group: "other" },
  { label: "Employability test (etest_p)", pct: 7.2, group: "other" },
  { label: "Work experience (Yes / No)", pct: 5.8, group: "other" },
  { label: "Specialisation (Mkt&Fin / HR)", pct: 4.2, group: "other" },
  { label: "Gender & Boards (remaining)", pct: 13.4, group: "other" },
];

const CM_CELLS = {
  tn: { label: "True Negative", count: 10, verdict: "Spot on — actually Not Placed, predicted Not Placed", tone: "pos" },
  fp: { label: "False Positive", count: 3, verdict: "False hope — actually Not Placed, but model predicted Placed", tone: "warn" },
  fn: { label: "False Negative", count: 2, verdict: "Missed talent — actually Placed, but model predicted Not Placed", tone: "neg" },
  tp: { label: "True Positive", count: 28, verdict: "Spot on — actually Placed, predicted Placed", tone: "pos" },
};

/**
 * Interactive PlacePredict Mini-Project Lab:
 *  - simulator : Slide real student inputs or click Strong / Weak demo profiles
 *  - leakage   : Toggle the Salary Trap on vs off to feel target leakage first-hand
 *  - models    : Compare all 3 models, click Confusion Matrix cells, inspect 5-Fold CV
 *  - drivers   : Explore Top Feature Importances + exploratory Gender ablation check
 */
export function PlacePredictViz({ initialMode = "simulator" }) {
  const validModes = ["simulator", "leakage", "models", "drivers"];
  const [mode, setMode] = useState(validModes.includes(initialMode) ? initialMode : "simulator");

  // Simulator state (matches Slide 6 defaults)
  const [ssc, setSsc] = useState(75);
  const [hsc, setHsc] = useState(75);
  const [deg, setDeg] = useState(70);
  const [etest, setEtest] = useState(70);
  const [mba, setMba] = useState(65);
  const [workex, setWorkex] = useState("No");
  const [spec, setSpec] = useState("Mkt&Fin");

  // Leakage demo toggle
  const [includeSalary, setIncludeSalary] = useState(false);

  // Confusion matrix cell inspector
  const [cmCell, setCmCell] = useState("tp");

  // Gender ablation toggle
  const [withGender, setWithGender] = useState(true);

  // Smooth educational estimator grounded in PlacePredict's real EDA averages & feature importances
  const simResult = useMemo(() => {
    const z =
      (ssc - 65) * 0.088 +
      (deg - 65) * 0.068 +
      (hsc - 64) * 0.058 +
      (mba - 62) * 0.025 +
      (etest - 71) * 0.022 +
      (workex === "Yes" ? 0.65 : -0.15) +
      (spec === "Mkt&Fin" ? 0.45 : -0.35) +
      0.42;
    const prob = Math.max(0.04, Math.min(0.98, 1 / (1 + Math.exp(-z))));
    const pct = Math.round(prob * 1000) / 10;
    const drivers = [
      { name: "10th %", good: ssc >= 68, detail: `${ssc}% (Placed avg 71.7%)` },
      { name: "Degree %", good: deg >= 66, detail: `${deg}% (Placed avg 68.7%)` },
      { name: "12th %", good: hsc >= 66, detail: `${hsc}% (Placed avg 69.9%)` },
      { name: "Work Exp", good: workex === "Yes", detail: workex === "Yes" ? "Yes (boost)" : "No" },
      { name: "Specialisation", good: spec === "Mkt&Fin", detail: spec === "Mkt&Fin" ? "Mkt&Fin (79%)" : "Mkt&HR (56%)" },
    ];
    return { prob, pct, placed: prob >= 0.5, drivers };
  }, [ssc, hsc, deg, etest, mba, workex, spec]);

  const applyPreset = (kind) => {
    if (kind === "strong") {
      setSsc(80); setHsc(80); setDeg(75); setEtest(85); setMba(70); setWorkex("Yes"); setSpec("Mkt&Fin");
    } else if (kind === "weak") {
      setSsc(45); setHsc(45); setDeg(50); setEtest(50); setMba(55); setWorkex("No"); setSpec("Mkt&HR");
    } else {
      setSsc(64); setHsc(64); setDeg(65); setEtest(70); setMba(62); setWorkex("No"); setSpec("Mkt&Fin");
    }
  };

  const activeCell = CM_CELLS[cmCell];

  return (
    <div className="studio-card p-5 space-y-5">
      {/* Header + Live Streamlit link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AppleSegmentedControl
          layoutId="pp-lab-tabs"
          value={mode}
          onChange={setMode}
          items={[
            { id: "simulator", label: "Simulator" },
            { id: "leakage", label: "Salary trap" },
            { id: "models", label: "Models & CV" },
            { id: "drivers", label: "Drivers & fairness" },
          ]}
        />
        <a
          href={LIVE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] h-8 px-3 text-xs font-medium text-[var(--accent-primary-ink)] transition-colors shrink-0"
        >
          Open live Streamlit app <ExternalLink size={13} strokeWidth={1.5} />
        </a>
      </div>

      {/* ── MODE 1: INTERACTIVE PROFILE SIMULATOR ── */}
      {mode === "simulator" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">
              Try Slide 6 demo presets or slide marks to see how PlacePredict reacts
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset("strong")}
                className="rounded-lg border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-2.5 py-1 text-xs font-medium text-[var(--sem-positive)] hover:opacity-90"
              >
                Strong profile
              </button>
              <button
                type="button"
                onClick={() => applyPreset("borderline")}
                className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              >
                Borderline
              </button>
              <button
                type="button"
                onClick={() => applyPreset("weak")}
                className="rounded-lg border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-2.5 py-1 text-xs font-medium text-[var(--sem-warn)] hover:opacity-90"
              >
                Weak profile
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-4 items-start">
            {/* Left Sliders */}
            <div className="md:col-span-7 space-y-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4">
              {[
                { label: "10th percentage (25.2% weight)", val: ssc, set: setSsc },
                { label: "Degree percentage (18.7% weight)", val: deg, set: setDeg },
                { label: "12th percentage (15.4% weight)", val: hsc, set: setHsc },
                { label: "Employability test % (7.2% weight)", val: etest, set: setEtest },
                { label: "MBA percentage (10.1% weight)", val: mba, set: setMba },
              ].map((s) => (
                <div key={s.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">{s.label}</span>
                    <span className="font-mono font-medium text-[var(--text-main)] tabular-nums">{s.val}%</span>
                  </div>
                  <input
                    type="range"
                    min="35"
                    max="95"
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="w-full accent-[var(--accent-primary)]"
                  />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setWorkex((w) => (w === "Yes" ? "No" : "Yes"))}
                  className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--border-strong)]"
                >
                  <div className="text-[var(--text-muted)]">Work experience</div>
                  <div className="font-mono font-medium text-[var(--text-main)] mt-0.5">{workex}</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSpec((sp) => (sp === "Mkt&Fin" ? "Mkt&HR" : "Mkt&Fin"))}
                  className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--border-strong)]"
                >
                  <div className="text-[var(--text-muted)]">Specialisation</div>
                  <div className="font-mono font-medium text-[var(--text-main)] mt-0.5">{spec}</div>
                </button>
              </div>
            </div>

            {/* Right Live Result Card */}
            <div className="md:col-span-5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-4 space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-mono text-[var(--text-muted)]">Estimated placement chance</div>
                <div
                  className={`font-mono text-3xl font-medium tabular-nums ${
                    simResult.placed ? "text-[var(--sem-positive)]" : "text-[var(--sem-warn)]"
                  }`}
                >
                  {simResult.pct.toFixed(1)}%
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      simResult.placed ? "bg-[var(--sem-positive)]" : "bg-[var(--sem-warn)]"
                    }`}
                    style={{ width: `${simResult.pct}%` }}
                  />
                </div>
              </div>

              <div
                className={`rounded-lg border px-3 py-2 text-xs font-medium flex items-center gap-2 ${
                  simResult.placed
                    ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                    : "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]"
                }`}
              >
                {simResult.placed ? <CheckCircle2 size={15} strokeWidth={1.5} /> : <ShieldAlert size={15} strokeWidth={1.5} />}
                {simResult.placed ? "Likely to be Placed" : "Not Likely to be Placed"}
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-[var(--text-muted)]">Signal breakdown</div>
                {simResult.drivers.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs gap-2">
                    <span className="text-[var(--text-secondary)]">{d.name}</span>
                    <span className={`font-mono tabular-nums ${d.good ? "text-[var(--sem-positive)]" : "text-[var(--text-muted)]"}`}>
                      {d.detail}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-[var(--text-muted)] leading-snug border-t border-[var(--border-soft)] pt-2">
                Educational simulator matching PlacePredict's feature weights. Try exact Random Forest inference on the live Streamlit link above.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── MODE 2: THE SALARY LEAKAGE TRAP ── */}
      {mode === "leakage" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-[var(--text-main)]">
                Toggle the <code className="font-mono">salary</code> column to see Target Leakage happen
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                All 67 blank salaries belong exclusively to Not Placed students.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIncludeSalary((v) => !v)}
              className={`rounded-lg h-9 px-3.5 text-xs font-medium border transition-colors ${
                includeSalary
                  ? "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
                  : "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
              }`}
            >
              {includeSalary ? "Salary KEPT (Cheating)" : "Salary DROPPED (Honest)"}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-4 space-y-2">
              <div className="text-xs font-mono text-[var(--text-muted)]">What the model sees</div>
              <div className="space-y-1.5 font-mono text-xs">
                {[
                  { id: "S01", marks: "10th 74%", sal: "₹2,70,000", status: "Placed" },
                  { id: "S02", marks: "10th 56%", sal: "BLANK (NaN)", status: "Not Placed" },
                  { id: "S03", marks: "10th 81%", sal: "₹3,00,000", status: "Placed" },
                  { id: "S04", marks: "10th 62%", sal: "BLANK (NaN)", status: "Not Placed" },
                ].map((row) => (
                  <div key={row.id} className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-soft)] px-3 py-1.5">
                    <span className="text-[var(--text-secondary)]">{row.marks}</span>
                    {includeSalary ? (
                      <span className={row.sal.includes("BLANK") ? "text-[var(--sem-negative)]" : "text-[var(--sem-positive)]"}>
                        {row.sal}
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)] line-through">salary hidden</span>
                    )}
                    <span className="text-[var(--text-main)]">{row.status}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-xl border p-4 space-y-3 ${includeSalary ? "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)]" : "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)]"}`}>
              <div className="text-xs font-mono text-[var(--text-main)]">
                {includeSalary ? "Fake Score (Data Leakage)" : "Honest Production Model"}
              </div>
              <div className="font-mono text-3xl font-medium tabular-nums text-[var(--text-main)]">
                {includeSalary ? "100.0% F1" : "91.8% F1"}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {includeSalary
                  ? "The tree ignores marks completely and learns one dumb cheat rule: 'if salary > 0 -> Placed, else Not Placed'. The second a real student uses the Streamlit app before getting a job, this model is completely useless."
                  : "With salary and sl_no dropped, the model has to learn genuine patterns from 12 pre-interview clues — earning a real, reproducible 91.8% holdout F1 and 91.2% 5-fold CV F1."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── MODE 3: 3-MODEL COMPARISON, CONFUSION MATRIX & 5-FOLD CV ── */}
      {mode === "models" && (
        <div className="space-y-5">
          {/* 3-model comparison table */}
          <div className="overflow-x-auto rounded-xl border border-[var(--border-soft)]">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)] font-mono">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Model</th>
                  <th className="px-3 py-2.5 font-medium text-right">Acc</th>
                  <th className="px-3 py-2.5 font-medium text-right">Prec</th>
                  <th className="px-3 py-2.5 font-medium text-right">Rec</th>
                  <th className="px-3 py-2.5 font-medium text-right">F1</th>
                  <th className="px-3 py-2.5 font-medium text-right">AUC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)] bg-[var(--bg-surface)]">
                {MODELS.map((m) => (
                  <tr key={m.name} className={m.winner ? "bg-[var(--accent-primary-soft)]" : ""}>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-[var(--text-main)]">{m.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{m.tag}</div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">{m.acc}%</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">{m.prec}%</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">{m.rec}%</td>
                    <td className="px-3 py-2.5 text-right font-mono font-medium text-[var(--accent-primary-ink)] tabular-nums">{m.f1}%</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">{m.auc}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Interactive Confusion Matrix + 5-Fold CV */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[var(--text-muted)]">Tap any cell · Holdout CM (43 rows)</span>
                <span className="font-mono text-[var(--text-main)] tabular-nums">38 right / 5 wrong</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "tn", title: "Pred Not Placed · Act Not", n: 10 },
                  { id: "fp", title: "Pred Placed · Act Not", n: 3 },
                  { id: "fn", title: "Pred Not Placed · Act Placed", n: 2 },
                  { id: "tp", title: "Pred Placed · Act Placed", n: 28 },
                ].map((cell) => {
                  const sel = cmCell === cell.id;
                  return (
                    <button
                      key={cell.id}
                      type="button"
                      onClick={() => setCmCell(cell.id)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        sel
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
                          : "border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="font-mono text-2xl font-medium text-[var(--text-main)] tabular-nums">{cell.n}</div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-tight">{cell.title}</div>
                    </button>
                  );
                })}
              </div>
              <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                <span className="font-medium text-[var(--text-main)]">{activeCell.label} ({activeCell.count}): </span>
                {activeCell.verdict}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[var(--text-muted)]">5-Fold CV (Random Forest)</span>
                <span className="font-mono text-[var(--sem-positive)] tabular-nums whitespace-nowrap">Mean F1 91.2% ± 2.2%</span>
              </div>
              <div className="space-y-2">
                {CV_FOLDS.map((f) => (
                  <div key={f.fold} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums">
                      <span className="text-[var(--text-secondary)]">{f.fold}</span>
                      <span className="text-[var(--text-main)]">F1 {f.f1}% · Acc {f.acc}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden">
                      <div className="h-full rounded-full bg-[var(--accent-primary)]" style={{ width: `${f.f1}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                Mean Acc 87.0% · Mean Recall 98.0% · Mean ROC AUC 93.0% across all 215 students.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODE 4: FEATURE DRIVERS & GENDER FAIRNESS CHECK ── */}
      {mode === "drivers" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[var(--text-muted)]">Random Forest split importance</span>
              <span className="font-mono text-[var(--accent-primary-ink)]">Top 3 marks = 59.3% combined</span>
            </div>
            <div className="space-y-2">
              {FEATURES.map((f) => (
                <div key={f.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-main)]">{f.label}</span>
                    <span className="font-mono text-[var(--text-secondary)] tabular-nums">{f.pct.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${f.group === "marks" ? "bg-[var(--accent-primary)]" : "bg-[var(--text-muted)]/60"}`}
                      style={{ width: `${Math.min(100, f.pct * 3.6)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono text-[var(--text-muted)]">Exploratory gender ablation check</div>
                <div className="text-sm font-medium text-[var(--text-main)] mt-0.5">
                  {withGender ? "Baseline: With gender column" : "Ablation: Without gender column"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWithGender((v) => !v)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] h-8 px-3 text-xs font-medium text-[var(--text-main)] transition-colors"
              >
                Switch to {withGender ? "Without gender" : "With gender"}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              {[
                ["Accuracy", withGender ? "88.4%" : "83.7%"],
                ["Precision", withGender ? "90.3%" : "84.8%"],
                ["Recall", "93.3%"],
                ["F1 Score", withGender ? "91.8%" : "88.9%"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">{k}</div>
                  <div className="font-mono text-sm font-medium text-[var(--text-main)] tabular-nums mt-0.5">{v}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Recall stays identical at 93.3% and ROC AUC stays nearly identical (92.6% vs 91.7%). Removing a sensitive column is an exploratory audit — not a fairness certificate — and real hiring must never rely on this demo.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
