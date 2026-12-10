import React from "react";
import { BedDouble, BookOpen, CalendarClock, Coffee, FileCode2, GraduationCap, ListChecks, Table2, Flag, Layers } from "lucide-react";

/* Rich cards that tools return. They are drawn by the app, so the reply text can stay short. */

const EDIT_NAMES = { M: "Keep", S: "Replace", I: "Insert", D: "Delete" };

function DpBlock({ block }) {
  const { a, b, costs, total, table, path, edits, explain } = block;
  const onPath = new Set((path || []).map(([i, j]) => `${i}:${j}`));
  const rowChars = Array.from(a);
  const colChars = Array.from(b);
  return (
    <section className="mentor-block" aria-label={`Edit distance from ${a || "empty"} to ${b || "empty"}`}>
      <header className="mentor-block-title"><Table2 size={15} aria-hidden="true" /> Edit distance table</header>
      <p className="mentor-block-sub">
        <code>{a || "(empty)"}</code> to <code>{b || "(empty)"}</code> · insert {costs.insert} · delete {costs.delete} · replace {costs.substitute}
      </p>
      {table ? (
        <div className="mentor-dp-scroll" tabIndex={0} role="region" aria-label="Table, scrolls sideways">
          <table className="mentor-dp">
            <thead>
              <tr>
                <th scope="col" aria-label="Start" />
                <th scope="col" title="Empty prefix">ε</th>
                {colChars.map((ch, j) => <th scope="col" key={j}>{ch === " " ? "␣" : ch}</th>)}
              </tr>
            </thead>
            <tbody>
              {table.map((row, i) => (
                <tr key={i}>
                  <th scope="row">{i === 0 ? "ε" : rowChars[i - 1] === " " ? "␣" : rowChars[i - 1]}</th>
                  {row.map((cell, j) => (
                    <td key={j} className={onPath.has(`${i}:${j}`) ? "on-path" : undefined} data-last={i === table.length - 1 && j === row.length - 1 ? "" : undefined}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mentor-block-note">These strings are long, so the table is hidden. The edit list is below.</p>
      )}
      <ol className="mentor-edits" aria-label="Edits from the traceback">
        {edits.map((edit, i) => (
          <li key={i} data-type={edit.type} title={EDIT_NAMES[edit.type]}>
            <b>{edit.type}</b>
            <span>{edit.type === "M" ? edit.from : edit.type === "S" ? `${edit.from}→${edit.to}` : edit.type === "I" ? edit.to : edit.from}</span>
          </li>
        ))}
      </ol>
      <p className="mentor-block-note"><strong>Cost {total}.</strong> {explain?.replace(/^Total \d+ ?=? ?/, "") || ""}</p>
      <p className="mentor-block-note">M keep · S replace · I insert · D delete. Highlighted cells are the path back from the corner.</p>
    </section>
  );
}

const PLAN_ICONS = { lesson: BookOpen, notes: FileCode2, viva: GraduationCap, quiz: ListChecks, cards: Layers, sleep: BedDouble, break: Coffee, final: Flag, exam: CalendarClock };

function PlanBlock({ block }) {
  const rows = block.rows || [];
  let lastDay = "";
  return (
    <section className="mentor-block" aria-label="Study plan">
      <header className="mentor-block-title"><CalendarClock size={15} aria-hidden="true" /> Plan until {block.examAt}</header>
      <p className="mentor-block-sub">
        About {Math.round((block.studyMinutes / 60) * 10) / 10} h of study{block.subjects?.length ? ` · ${block.subjects.join(", ")}` : ""}
        {block.notPlanned ? ` · ${block.notPlanned} item${block.notPlanned > 1 ? "s" : ""} did not fit` : ""}
      </p>
      <ol className="mentor-plan">
        {rows.map((row, i) => {
          const Icon = PLAN_ICONS[row.kind] || BookOpen;
          const showDay = row.day !== lastDay;
          lastDay = row.day;
          return (
            <React.Fragment key={i}>
              {showDay && <li className="mentor-plan-day" aria-hidden="true">{row.day}</li>}
              <li data-kind={row.kind}>
                <time>{row.time}</time>
                <Icon size={14} aria-hidden="true" />
                <span>{row.label}</span>
                {row.minutes > 0 && <em>{row.minutes} min</em>}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </section>
  );
}

function VivaBlock({ block }) {
  return (
    <section className="mentor-block mentor-viva" aria-label={`Viva question ${block.number} of ${block.of}`}>
      <header className="mentor-block-title"><GraduationCap size={15} aria-hidden="true" /> Viva · question {block.number} of {block.of}</header>
      <p className="mentor-viva-q">{block.question}</p>
      <p className="mentor-block-note">Answer in your own words. Type, or tap the microphone. Say “skip” or “stop” any time.</p>
    </section>
  );
}

export function MentorBlocks({ blocks }) {
  if (!blocks?.length) return null;
  return (
    <div className="mentor-blocks">
      {blocks.map((block, i) => {
        if (block.type === "dp") return <DpBlock block={block} key={i} />;
        if (block.type === "plan") return <PlanBlock block={block} key={i} />;
        if (block.type === "viva") return <VivaBlock block={block} key={i} />;
        return null;
      })}
    </div>
  );
}
