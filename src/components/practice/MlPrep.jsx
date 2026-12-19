import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CirclePlay,
  Clock,
  Flag,
  Moon,
  Sun,
  RotateCcw,
} from "lucide-react";
import { papers } from "../../data/mlPapers";
import { review } from "../../data/mlReview";
import { moduleQuizzes } from "../../data/mlModuleQuizzes";
import "./mlPrep.css";

const key = "algolingo.ml.prep.v1";
const params = new URLSearchParams(location.search);
const homeSubject = params.get("subject") === "s2_ml" ? "s2_ml" : "ml";
const names = ["Easy", "Medium", "Hard"];
const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const clock = (n) => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
const toTop = () => window.scrollTo(0, 0);

function options() {
  const a = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getState() {
  const empty = { complete: [], results: {}, best: {}, moduleQuizBest: {}, timed: false, active: null };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(key)) };
  } catch {
    return empty;
  }
}

function Plot() {
  return (
    <svg className="ml-plot" viewBox="0 0 260 145" aria-hidden="true">
      <defs>
        <pattern id="graph" width="13" height="13" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="currentColor" opacity=".21" />
        </pattern>
      </defs>
      <rect width="260" height="145" fill="url(#graph)" />
      <path d="M9 124L249 19" stroke="var(--accent-primary)" strokeWidth="3" strokeLinecap="round" />
      {[19, 24, 35, 44, 58, 69, 83, 92, 107, 117, 130, 146, 160, 176, 184, 203, 217, 234, 243].map((x, i) => {
        const y = 128 - x * 0.438,
          v = y + [5, -19, 12, 8, -11, 20, -25, -5, 15, -18, 5, 21, -12, 9, 17, -18, 8, -8, 12][i];
        return (
          <g key={x}>
            <path d={"M" + x + " " + y + "V" + v} stroke="currentColor" strokeDasharray="2 2" opacity=".5" />
            <circle
              cx={x}
              cy={v}
              r={i % 4 === 0 ? 5 : 3.6}
              fill={i % 4 === 0 ? "var(--accent-primary)" : "currentColor"}
            />
          </g>
        );
      })}
    </svg>
  );
}

function Matrix() {
  const [threshold, set] = useState(50);
  const pos = [95, 81, 70, 64, 53, 48, 42, 12],
    neg = [71, 58, 46, 36, 32, 29, 25, 17, 13, 10, 6, 2];
  const tp = pos.filter((n) => n >= threshold).length,
    fp = neg.filter((n) => n >= threshold).length;
  const fn = pos.length - tp,
    tn = neg.length - fp;
  const pct = (a, b) => (b ? Math.round((100 * a) / b) + "%" : "—");
  return (
    <section className="ml-lab">
      <h3>How strict should a spam filter be?</h3>
      <p>
        8 spam emails and 12 genuine ones. Drag the threshold down to 40% to catch more spam. Watch what
        happens to false alarms.
      </p>
      <label>
        Flag as spam at <b>{threshold}%</b> or above
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={threshold}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <table>
        <thead>
          <tr>
            <th>Actual ↓</th>
            <th>Flagged</th>
            <th>Inbox</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Spam</th>
            <td className="good">{tp} TP</td>
            <td>{fn} FN</td>
          </tr>
          <tr>
            <th>Genuine</th>
            <td>{fp} FP</td>
            <td className="good">{tn} TN</td>
          </tr>
        </tbody>
      </table>
      <div className="ml-stats" aria-live="polite">
        {Object.entries({
          Precision: pct(tp, tp + fp),
          Recall: pct(tp, 8),
          F1: pct(2 * tp, 2 * tp + fp + fn),
          Accuracy: pct(tp + tn, 20),
        }).map(([label, value]) => (
          <span key={label}>
            {label}
            <b>{value}</b>
          </span>
        ))}
      </div>
      {tp + fp === 0 && <p>Nothing was flagged, so precision is undefined.</p>}
    </section>
  );
}

function ModuleQuiz({ i, best, onFinish }) {
  const qs = moduleQuizzes[i] || [];
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState(() => qs.map(() => null));
  const [order, setOrder] = useState(() => qs.map(options));
  const [recorded, setRecorded] = useState(false);

  if (!qs.length) return null;
  const q = qs[at];
  const picked = picks[at];
  const answered = picks.filter((p) => p !== null).length;
  const allDone = answered === qs.length;
  const score = picks.filter((p) => p === 0).length;

  function choose(id) {
    if (picks[at] !== null) return;
    const next = picks.map((v, j) => (j === at ? id : v));
    setPicks(next);
    if (next.every((p) => p !== null) && !recorded) {
      setRecorded(true);
      onFinish?.(
        next.filter((p) => p === 0).length,
        qs.length,
      );
    }
  }

  function nextUnansweredOrNext() {
    for (let k = at + 1; k < qs.length; k++) {
      if (picks[k] === null) return setAt(k);
    }
    const firstOpen = picks.findIndex((p) => p === null);
    if (firstOpen !== -1) return setAt(firstOpen);
    if (at < qs.length - 1) setAt(at + 1);
  }

  function retake() {
    setAt(0);
    setPicks(qs.map(() => null));
    setOrder(qs.map(options));
    setRecorded(false);
  }

  return (
    <section className="ml-sheet ml-modquiz" aria-label={`Quick check for Module ${roman[i]}`}>
      <div className="ml-modquiz-head">
        <div className="ml-meta">
          Quick check · Module {roman[i]} · {qs.length} questions
          {best != null ? ` · Best ${best}/${qs.length}` : ""}
        </div>
        <div className="ml-modquiz-pills" role="group" aria-label="Module quiz questions">
          {qs.map((_, idx) => {
            const p = picks[idx];
            const cls = p === 0 ? "is-ok" : p !== null ? "is-bad" : "";
            return (
              <button
                key={idx}
                type="button"
                className={cls}
                aria-current={at === idx ? "step" : undefined}
                aria-label={`Question ${idx + 1}${p === 0 ? ", correct" : p !== null ? ", incorrect" : ""}`}
                onClick={() => setAt(idx)}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <h3 className="ml-modquiz-q">{q.question}</h3>

      {order[at].map((id, optIdx) => {
        const revealed = picked !== null;
        const cls = revealed
          ? id === 0
            ? "ml-choice is-correct"
            : picked === id
            ? "ml-choice is-wrong"
            : "ml-choice is-dim"
          : "ml-choice";
        return (
          <button
            key={optIdx}
            type="button"
            className={cls}
            disabled={revealed}
            aria-pressed={picked === id}
            onClick={() => choose(id)}
          >
            <span>{"ABCD"[optIdx]}</span>
            {q.options[id]}
          </button>
        );
      })}

      {picked !== null && (
        <div className={"ml-modquiz-why " + (picked === 0 ? "good" : "bad")} role="status">
          <b>{picked === 0 ? "Correct" : "Not quite"}</b>
          <p>{q.why}</p>
        </div>
      )}

      {allDone ? (
        <div className="ml-modquiz-done">
          <div>
            <strong>
              You scored {score} / {qs.length}
            </strong>
            <p>
              {score === qs.length
                ? `Clean sweep on Module ${roman[i]}.`
                : score >= qs.length - 1
                ? "Solid grasp — check any missed explanation above."
                : "Read the explanations above, then give it another try."}
            </p>
          </div>
          <button type="button" className="ml-btn" onClick={retake}>
            <RotateCcw size={15} />
            Retake quiz
          </button>
        </div>
      ) : (
        <div className="ml-modquiz-nav">
          <span className="ml-meta">
            Question {at + 1} of {qs.length}
          </span>
          <div className="ml-actions">
            {at > 0 && (
              <button type="button" className="ml-btn" onClick={() => setAt(at - 1)}>
                Previous
              </button>
            )}
            {(picked !== null || at < qs.length - 1) && (
              <button
                type="button"
                className={"ml-btn " + (picked !== null ? "primary" : "")}
                onClick={nextUnansweredOrNext}
              >
                {picked !== null ? "Next question" : "Skip"}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Lesson({ i, done, mark, go, quizBest, onFinishQuiz }) {
  const m = review[i];
  return (
    <>
      <button className="ml-back" onClick={() => go("study")}>
        <ArrowLeft size={16} /> Study plan
      </button>
      <div className="ml-meta">
        Module {roman[i]} · Sessions {m.hours} · {m.mins} min
      </div>
      <h1>{m.title}</h1>
      <div className="ml-sheet">
        {m.videos.map(([id, creator, label, len]) => (
          <a
            key={id}
            className="ml-video"
            href={"https://www.youtube.com/watch?v=" + id}
            target="_blank"
            rel="noopener noreferrer"
          >
            <CirclePlay />
            <span>
              {label}
              <small>{creator} · YouTube ↗</small>
            </span>
            <time>{clock(len)}</time>
          </a>
        ))}
        <article>
          {m.notes.map((n, j) => (
            <p key={j}>{n}</p>
          ))}
          {m.code && <pre>{m.code}</pre>}
        </article>
        {i === 5 && <Matrix />}
        <details>
          <summary>
            <small>Say it before you reveal it</small>
            {m.check[0]}
            <ChevronDown size={18} />
          </summary>
          <p>{m.check[1]}</p>
        </details>
      </div>
      <ModuleQuiz i={i} best={quizBest} onFinish={onFinishQuiz} />
      <div className="ml-row">
        <button className="ml-btn" aria-pressed={done} onClick={mark}>
          {done && <Check size={17} />}
          {done ? "Completed" : "Mark complete"}
        </button>
        <button
          className="ml-btn primary"
          onClick={() => {
            if (!done) mark();
            go(i === 5 || i === 8 ? "tests" : i + 1);
          }}
        >
          {i === 5 ? "Easy mock" : i === 8 ? "Mock tests" : "Next module"}
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}

function Hub({ page, go, state, save, start }) {
  const { complete, results, best, timed, active, moduleQuizBest = {} } = state;
  const next = review.findIndex((_, i) => !complete.includes(i));
  const testing = page === "tests";
  return (
    <>
      <section className="ml-hero">
        <div>
          <div className="ml-meta">Semester 3 · Exam prep</div>
          <h1>
            Machine Learning
            <br />
            Fundamentals
          </h1>
          <p>9 modules · 13 videos · 9 module quizzes · 60 mock questions</p>
        </div>
        <Plot />
      </section>
      <nav>
        {["Study plan", "Mock tests"].map((tab, i) => (
          <button key={tab} aria-pressed={testing === !!i} onClick={() => go(i ? "tests" : "study")}>
            {tab}
          </button>
        ))}
      </nav>
      {active && (
        <button className="ml-btn primary full" onClick={() => go("quiz")}>
          Resume {names[active.level]} · Question {active.at + 1}/{active.ids.length}
          {active.end ? " · Timer running" : ""}
          <ArrowRight size={18} />
        </button>
      )}
      {testing ? (
        <>
          <div className="ml-row">
            <h2>Choose a paper</h2>
            <label className="ml-toggle">
              <input type="checkbox" checked={timed} onChange={() => save({ timed: !timed })} />
              20 min timer
            </label>
          </div>
          <p>
            Each set covers all nine modules. One mark per correct answer. Answers and explanations appear
            after submission. {timed ? "The clock keeps running if you leave." : "Take as long as you need."}
          </p>
          <div className="ml-sheet">
            {names.map((n, i) => (
              <div className="ml-paper" key={n}>
                <div>
                  <h3>{n}</h3>
                  <p>
                    {
                      [
                        "Definitions and core ideas",
                        "Scenarios and short calculations",
                        "Multi-step problems and traps",
                      ][i]
                    }
                  </p>
                  <small>20 questions{best[i] != null ? " · Best " + best[i] + "/20" : ""}</small>
                </div>
                <div className="ml-actions">
                  {results[i] && (
                    <button className="ml-btn" onClick={() => go("review" + i)}>
                      Review {results[i].score}/20
                    </button>
                  )}
                  <button className="ml-btn primary" disabled={!!active} onClick={() => start(i)}>
                    {results[i] ? "Retake" : "Start"} {n}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {active && <p>Finish the open attempt before starting a new one.</p>}
          <p className="ml-note">
            The optional timer is a practice target. These are original questions based on the syllabus.
          </p>
        </>
      ) : (
        <>
          <div className="ml-row">
            <h2>3 hr 15 min plan</h2>
            <span className="ml-meta">{complete.length} / 9 done</span>
          </div>
          <p>
            Watch 50 min 56 sec of short clips in total. Read each example, then answer the recall question
            out loud.
          </p>
          {[
            [0, 6, "19 Dec", "1 hr 50 min", "Easy", 9],
            [6, 9, "20 Dec", "1 hr 25 min", "Medium and Hard", 11],
          ].map(([first, last, date, duration, tests, mins]) => (
            <section key={date} className="ml-day">
              <div className="ml-row">
                <h3>{date}</h3>
                <time>{duration}</time>
              </div>
              <div className="ml-sheet">
                {review.slice(first, last).map((m, j) => {
                  const i = j + first,
                    done = complete.includes(i);
                  return (
                    <button key={i} className="ml-lesson" onClick={() => go(i)}>
                      <span className={"ml-number " + (done ? "good" : next === i ? "current" : "")}>
                        {done ? <Check size={18} aria-label="Completed" /> : roman[i]}
                      </span>
                      <span>
                        {m.title}
                        <small>
                          {m.videos.map((v) => v[1]).join(" · ")}
                          {moduleQuizBest[i] != null ? ` · Quiz ${moduleQuizBest[i]}/4` : ""}
                        </small>
                      </span>
                      <time>{m.mins} min</time>
                      <ArrowRight size={16} />
                    </button>
                  );
                })}
                <button className="ml-after" onClick={() => go("tests")}>
                  {tests} · {first === 0 ? 20 : 40} min + {mins} min review <ArrowRight size={16} />
                </button>
              </div>
            </section>
          ))}
          <p className="ml-note">
            Short on time? Start with Modules III–VI. With an extra 45 minutes, redo your misses and explain
            each answer without looking.
          </p>
        </>
      )}
    </>
  );
}

function SubmitDialog({ count, n, flagged, cancel, submit }) {
  const ref = React.useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);
  return (
    <dialog ref={ref} className="ml-sheet ml-confirm" aria-label="Submit test" onCancel={cancel}>
      <h2>
        Submit {count} of {n} answers?
      </h2>
      <p>
        {n - count} blank · {flagged} flagged. Unanswered questions score zero.
      </p>
      <div className="ml-row">
        <button autoFocus className="ml-btn" onClick={cancel}>
          Go back
        </button>
        <button className="ml-btn primary" onClick={submit}>
          Submit now
        </button>
      </div>
    </dialog>
  );
}

function Quiz({ run, change, submit, go }) {
  const { level, at, ids, picks, order, flags, end } = run;
  const q = papers[level][ids[at]],
    n = ids.length,
    count = picks.filter((p) => p != null).length;
  const [confirm, setConfirm] = useState(false);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!end) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [end]);
  function move(at) {
    change({ at });
    setConfirm(false);
    toTop();
  }
  function select(id) {
    change({ picks: picks.map((v, j) => (j === at ? id : v)) });
  }
  useEffect(() => {
    if (confirm) return;
    function onKey(e) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      const target = e.target;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (target?.closest?.("[data-mentor-surface], [data-mentor-entry]")) return;
      if (/^[1-4]$/.test(e.key)) select(order[at][Number(e.key) - 1]);
      else if (e.key === "ArrowRight" && at < n - 1) move(at + 1);
      else if (e.key === "ArrowLeft" && at > 0) move(at - 1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <>
      <div className="ml-row">
        <button className="ml-back" onClick={() => go("tests")}>
          <ArrowLeft size={16} /> Tests
        </button>
        <span className="ml-meta">
          {names[level]} {n < 20 ? "retry" : "mock"}
        </span>
        {end ? (
          <time className="ml-toggle">
            <Clock size={15} />
            {clock(Math.max(0, Math.ceil((end - now) / 1000)))}
          </time>
        ) : (
          <time>Untimed</time>
        )}
      </div>
      <div className="ml-bar">
        <div style={{ width: (100 * count) / n + "%" }} />
      </div>
      <div className="ml-row">
        <span className="ml-meta">
          Question {at + 1} of {n}
        </span>
        <button
          className="ml-btn"
          aria-pressed={flags.includes(at)}
          onClick={() =>
            change({ flags: flags.includes(at) ? flags.filter((i) => i !== at) : [...flags, at] })
          }
        >
          <Flag size={15} />
          {flags.includes(at) ? "Flagged" : "Flag"}
        </button>
      </div>
      <h2 className="ml-question">{q.question}</h2>
      {order[at].map((id, i) => (
        <button key={i} className="ml-choice" aria-pressed={picks[at] === id} onClick={() => select(id)}>
          <span>{"ABCD"[i]}</span>
          {q.options[id]}
        </button>
      ))}
      <div className="ml-row">
        <button className="ml-btn" disabled={!at} onClick={() => move(at - 1)}>
          Previous
        </button>
        {at < n - 1 ? (
          <button className="ml-btn primary" onClick={() => move(at + 1)}>
            {picks[at] == null ? "Skip" : "Next"}
            <ArrowRight size={16} />
          </button>
        ) : (
          <button className="ml-btn primary" onClick={() => setConfirm(true)}>
            Finish
          </button>
        )}
      </div>
      <div className="ml-row">
        <p>
          {count} answered · {flags.length} flagged
        </p>
        <button className="ml-link" onClick={() => setConfirm(true)}>
          Submit test
        </button>
      </div>
      <div className="ml-map">
        {ids.map((id, i) => (
          <button
            key={id}
            className={picks[i] != null ? "filled" : ""}
            aria-current={at === i ? "step" : undefined}
            aria-label={
              "Question " +
              (i + 1) +
              (picks[i] != null ? ", answered" : ", blank") +
              (flags.includes(i) ? ", flagged" : "")
            }
            onClick={() => move(i)}
          >
            {i + 1}
            {flags.includes(i) && <i />}
          </button>
        ))}
      </div>
      <p className="ml-keys">1–4 to answer · ← → to move</p>
      {confirm && (
        <SubmitDialog
          count={count}
          n={n}
          flagged={flags.length}
          cancel={() => setConfirm(false)}
          submit={submit}
        />
      )}
    </>
  );
}

function Score({ run, go, retry, busy }) {
  const [all, setAll] = useState(run.score === run.ids.length);
  const { ids, picks, level, score, flags } = run;
  const misses = ids.filter((id, i) => picks[i] !== 0);
  const topics = [...new Set(misses.map((id) => papers[level][id].module - 1))];
  return (
    <>
      <button className="ml-back" onClick={() => go("tests")}>
        <ArrowLeft size={16} /> Mock tests
      </button>
      <div className="ml-meta">
        {names[level]} · {run.retry ? "Retry" : "Results"}
        {run.expired ? " · Time’s up" : ""}
      </div>
      <h1>
        {score} / {ids.length} correct
      </h1>
      <p>
        {misses.length
          ? "Review the reasoning, then try the missed questions again."
          : "Clean sweep. Try explaining the answers without the options."}
      </p>
      {misses.length > 0 && (
        <>
          <div className="ml-actions">
            {topics.map((i) => (
              <button key={i} className="ml-btn" onClick={() => go(i)}>
                Revise {roman[i]} · {review[i].title}
              </button>
            ))}
          </div>
          <button disabled={busy} className="ml-btn primary" onClick={() => retry(level, misses)}>
            <RotateCcw size={16} />
            Retry {misses.length} missed
          </button>
        </>
      )}
      <div className="ml-row">
        <h2>Answer key</h2>
        <label className="ml-toggle">
          <input type="checkbox" checked={all} onChange={() => setAll(!all)} />
          Show all
        </label>
      </div>
      {ids.map((id, i) => {
        const q = papers[level][id],
          correct = picks[i] === 0;
        if (!all && correct) return null;
        return (
          <article key={id} className="ml-sheet ml-answer">
            <small>
              Q{i + 1} · Module {roman[q.module - 1]} ·{" "}
              {correct ? "Correct" : picks[i] == null ? "Skipped" : "Incorrect"}
              {flags.includes(i) ? " · Flagged" : ""}
            </small>
            <h3>{q.question}</h3>
            {!correct && <p className="wrong">Your answer · {q.options[picks[i]] ?? "Blank"}</p>}
            <p className="right">Correct · {q.options[0]}</p>
            <p>{q.why}</p>
          </article>
        );
      })}
      <button className="ml-btn" onClick={() => go("tests")}>
        Back to tests
      </button>
    </>
  );
}

export default function MlPrep({
  embedded = false,
  initialView = null,
  viewRequest = null,
  onSyncComplete = null,
  onModuleToggle = null,
  onQuizComplete = null,
} = {}) {
  const [state, setState] = useState(getState);
  const [page, setPage] = useState(() =>
    state.active ? "quiz" : (initialView || (!embedded && params.get("view"))) === "tests" ? "tests" : "study",
  );
  const [dark, setDark] = useState(
    params.get("theme")
      ? params.get("theme") === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [temp, setTemp] = useState(false);
  const { active, complete, results, best, moduleQuizBest = {} } = state;
  const syncRef = useRef(onSyncComplete);
  syncRef.current = onSyncComplete;
  const save = (patch) => setState((prev) => ({ ...prev, ...patch }));
  function go(p) {
    setPage(p);
    toTop();
  }
  useEffect(() => {
    if (!viewRequest?.view) return;
    setPage(viewRequest.view);
    toTop();
  }, [viewRequest?.nonce, viewRequest?.view]);
  useEffect(() => {
    syncRef.current?.(complete);
  }, [complete]);
  useEffect(() => {
    if (embedded) return;
    document.documentElement.classList.toggle("dark", dark);
    document.title = "ML Fundamentals · AlgoLingo";
  }, [dark, embedded]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      setTemp(true);
    }
  }, [state]);
  function toggleModule(idx) {
    const wasDone = complete.includes(idx);
    save({
      complete: wasDone ? complete.filter((n) => n !== idx) : [...complete, idx],
    });
    onModuleToggle?.(idx, !wasDone);
  }
  function finishModuleQuiz(modIndex, score, total) {
    setState((prev) => ({
      ...prev,
      moduleQuizBest: {
        ...(prev.moduleQuizBest || {}),
        [modIndex]: Math.max(prev.moduleQuizBest?.[modIndex] ?? 0, score),
      },
    }));
    onQuizComplete?.({ level: modIndex, score, total, retry: false, moduleQuiz: true });
  }
  function start(level, missed) {
    if (active) return;
    const ids = missed ?? papers[level].map((_, i) => i);
    save({
      active: {
        level,
        ids,
        at: 0,
        flags: [],
        order: ids.map(options),
        picks: ids.map(() => null),
        retry: !!missed,
        end: !missed && state.timed ? Date.now() + 1200000 : null,
      },
    });
    go("quiz");
  }
  function finish(expired = false) {
    if (!active) return;
    const { level, picks, retry, ids } = active;
    const score = picks.filter((p) => p === 0).length;
    const result = { ...active, score, expired };
    if (retry) {
      save({ active: null, lastRetry: result });
      go("retry");
    } else {
      save({
        active: null,
        results: { ...results, [level]: result },
        best: { ...best, [level]: Math.max(best[level] ?? 0, score) },
      });
      go("review" + level);
    }
    onQuizComplete?.({ level, score, total: ids.length, retry: !!retry });
  }
  useEffect(() => {
    if (!active?.end) return;
    const check = () => {
      if (Date.now() >= active.end) finish(true);
    };
    const timer = setInterval(check, 300);
    document.addEventListener("visibilitychange", check);
    check();
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [active]);
  const result =
    page === "retry" ? state.lastRetry : String(page).startsWith("review") ? results[page.slice(6)] : null;
  const Wrapper = embedded ? "div" : "main";
  return (
    <Wrapper className={embedded ? "ml-prep ml-prep-embedded" : "ml-prep"}>
      {!embedded && (
        <header>
          <a href={"/?tab=practice&subject=" + homeSubject}>
            <ArrowLeft size={16} />
            AlgoLingo
          </a>
          <button aria-label="Change theme" className="ml-btn" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </header>
      )}
      {temp && <p>Storage unavailable. Keep this tab open to retain your attempt.</p>}
      {typeof page === "number" ? (
        <Lesson
          key={page}
          i={page}
          done={complete.includes(page)}
          mark={() => toggleModule(page)}
          go={go}
          quizBest={moduleQuizBest[page]}
          onFinishQuiz={(score, total) => finishModuleQuiz(page, score, total)}
        />
      ) : page === "quiz" && active ? (
        <Quiz
          run={active}
          change={(patch) => save({ active: { ...active, ...patch } })}
          submit={() => finish(false)}
          go={go}
        />
      ) : result ? (
        <Score key={page} run={result} go={go} retry={start} busy={!!active} />
      ) : (
        <Hub page={page} go={go} state={state} save={save} start={start} />
      )}
      <footer>
        {embedded ? "ML Fundamentals" : "AlgoLingo · ML Fundamentals"} ·{" "}
        {temp ? "Session only" : "Progress saved in this browser"}
      </footer>
    </Wrapper>
  );
}
