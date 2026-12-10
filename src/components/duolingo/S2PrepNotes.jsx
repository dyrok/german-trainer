import React, { useEffect, useState } from "react";
import { Terminal, FileCode2, Hash, MessageCircleQuestion, AlertTriangle, Loader2, ChevronDown } from "lucide-react";

/* Final-submission prep notes for a Sprint 2 case study.
   Data: src/data/sprint2/prep/<subject>.json, written from the final project folder
   (how to run it, a tour of the code, the numbers, likely viva questions and traps). */

const PREP_LOADERS = {
  s2_sepm: () => import("../../data/sprint2/prep/s2_sepm.json"),
  s2_ml: () => import("../../data/sprint2/prep/s2_ml.json"),
  s2_ai: () => import("../../data/sprint2/prep/s2_ai.json"),
  s2_dsa2: () => import("../../data/sprint2/prep/s2_dsa2.json"),
};

export function hasS2PrepNotes(subject) {
  return Boolean(PREP_LOADERS[subject]);
}

function Section({ icon: Icon, title, count, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center gap-2 px-4 py-3 text-left"
      >
        <Icon size={16} className="text-[var(--accent-primary)] shrink-0" />
        <span className="font-studio text-sm font-medium text-[var(--text-main)]">{title}</span>
        {typeof count === "number" && <span className="font-mono text-[11px] text-[var(--text-muted)]">{count}</span>}
        <ChevronDown size={15} className={`ml-auto text-[var(--text-muted)] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-4 pb-4 space-y-2">{children}</div>}
    </section>
  );
}

function QaCard({ q, a }) {
  const [shown, setShown] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setShown((v) => !v)}
      className="w-full text-left rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2.5 hover:border-[var(--border-strong)]"
    >
      <div className="text-sm font-medium text-[var(--text-main)] leading-snug">{q}</div>
      {shown ? (
        <div className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">{a}</div>
      ) : (
        <div className="mt-1 text-[11px] font-mono text-[var(--text-muted)]">Say your answer, then tap to check</div>
      )}
    </button>
  );
}

export default function S2PrepNotes({ subject }) {
  const [notes, setNotes] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const load = PREP_LOADERS[subject];
    if (!load) {
      setError("No prep notes for this subject yet.");
      return undefined;
    }
    load()
      .then((mod) => alive && setNotes(mod.default || mod))
      .catch(() => alive && setError("Could not load the prep notes."));
    return () => {
      alive = false;
    };
  }, [subject]);

  if (error) return <p className="text-sm text-[var(--text-secondary)]">{error}</p>;
  if (!notes) {
    return (
      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <Loader2 size={15} className="animate-spin" /> Loading…
      </div>
    );
  }

  const run = notes.howToRun || [];
  const tour = notes.codeTour || [];
  const numbers = notes.numbers || [];
  const viva = notes.viva || [];
  const traps = notes.traps || [];

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <div className="text-[11px] font-mono text-[var(--text-muted)]">Final submission · what you will show and defend</div>
        <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">{notes.title}</h2>
      </div>

      {run.length > 0 && (
        <Section icon={Terminal} title="Run it on your Mac" count={run.length}>
          <ol className="space-y-2">
            {run.map((r, i) => (
              <li key={i} className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-soft)] px-3 py-2">
                <code className="block font-mono text-[12.5px] text-[var(--text-main)] break-words">{r.step}</code>
                {r.expect && <div className="mt-1 text-xs text-[var(--text-secondary)]">Expect: {r.expect}</div>}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {tour.length > 0 && (
        <Section icon={FileCode2} title="Code tour" count={tour.length}>
          {tour.map((t, i) => (
            <div key={i} className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-soft)] px-3 py-2 space-y-1">
              <div className="font-mono text-[12.5px] text-[var(--text-main)]">{t.file}</div>
              <div className="text-sm text-[var(--text-secondary)]">{t.what}</div>
              {t.explainLikeThis && <div className="text-sm text-[var(--text-main)] leading-relaxed">“{t.explainLikeThis}”</div>}
            </div>
          ))}
        </Section>
      )}

      {numbers.length > 0 && (
        <Section icon={Hash} title="Numbers to know" count={numbers.length}>
          <div className="grid sm:grid-cols-2 gap-2">
            {numbers.map((n, i) => (
              <div key={i} className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-soft)] px-3 py-2">
                <div className="font-mono text-sm text-[var(--text-main)]">{n.value}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">{n.meaning}</div>
                {n.source && <div className="text-[11px] font-mono text-[var(--text-muted)] mt-1">{n.source}</div>}
              </div>
            ))}
          </div>
        </Section>
      )}

      {viva.length > 0 && (
        <Section icon={MessageCircleQuestion} title="Viva questions" count={viva.length}>
          {viva.map((v, i) => (
            <QaCard key={i} q={v.q} a={v.a} />
          ))}
        </Section>
      )}

      {traps.length > 0 && (
        <Section icon={AlertTriangle} title="Traps examiners use" count={traps.length} defaultOpen={false}>
          <ul className="space-y-1.5">
            {traps.map((t, i) => (
              <li key={i} className="text-sm text-[var(--text-main)] leading-relaxed rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-soft)] px-3 py-2">
                {t}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
