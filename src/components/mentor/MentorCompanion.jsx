import React, { useState, useEffect } from "react";
import {
  Send,
  X,
  Minimize2,
  Maximize2,
  Volume2,
  VolumeX,
  Undo2,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Code,
  Layers,
  Lock,
  LogIn,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import { MentorAvatarFigure, MENTOR_PERSONAS, getMentorPersona } from "./MentorAvatarFigure.jsx";
import { getActiveAnimationState } from "../../utils/animationBus.js";

function ContextChipIcon({ kind }) {
  if (kind === "viz" || kind === "lesson") return <Layers size={12} strokeWidth={1.7} />;
  if (kind === "code") return <Code size={12} strokeWidth={1.7} />;
  if (kind === "ref") return <BookOpen size={12} strokeWidth={1.7} />;
  return <Sparkles size={12} strokeWidth={1.7} />;
}

export function MentorReferenceCards({ references = [], actions }) {
  if (!references?.length) return null;
  return (
    <div className="space-y-2">
      {references.map((ref, idx) => (
        <div
          key={`${ref.title}-${idx}`}
          className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3 space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-main)] truncate">{ref.title}</span>
            <span className="rounded px-1.5 py-0.5 text-[10px] font-mono bg-[var(--bg-surface)] border border-[var(--border-soft)] text-[var(--accent-primary-ink)] shrink-0">
              {ref.badge}
            </span>
          </div>
          {ref.summary && (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{ref.summary}</p>
          )}
          {ref.bullets?.length > 0 && (
            <ul className="space-y-0.5 pl-3 list-disc text-[11px] text-[var(--text-secondary)]">
              {ref.bullets.slice(0, 2).map((b, bi) => (
                <li key={bi}>{b}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {ref.unitId && actions?.openGuidebook && (
              <button
                type="button"
                onClick={() => actions.openGuidebookById && actions.openGuidebookById(ref.unitId)}
                className="h-7 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-main)] inline-flex items-center gap-1"
              >
                <BookOpen size={11} /> Open Guidebook
              </button>
            )}
            {ref.problemId && actions?.openCode100Problem && (
              <button
                type="button"
                onClick={() => actions.openCode100Problem(ref.problemId)}
                className="h-7 px-2.5 rounded-lg border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[11px] font-medium text-[var(--accent-primary-ink)] inline-flex items-center gap-1"
              >
                <Code size={11} /> Practice: {ref.problemTitle || ref.problemId}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Floating Embodied Mentor Companion — docks bottom-right across the entire app.
 * Presents an Avatar Stage + Stage-First Cue Card (not a text chatbot window).
 */
export const MentorCompanion = React.memo(function MentorCompanion({
  engine,
  subject,
  subjectLabel,
  tab,
  actions,
  authUser,
  aiAccess,
  onOpenAuth,
  onOpenAdmin,
  onOpenWorkbench,
  renderMarkdown,
  hidden = false,
}) {
  const [input, setInput] = useState("");
  const [showNotes, setShowNotes] = useState(false);

  const persona = getMentorPersona(engine.persona);
  const cleanEmail = String(authUser?.email || "").trim().toLowerCase();
  const isUnauthenticated = !authUser || engine.needLogin;
  const accessMatches = aiAccess && (!aiAccess.email || String(aiAccess.email).trim().toLowerCase() === cleanEmail);
  const notAllowlisted =
    !!authUser &&
    (engine.needAuth || (accessMatches && !aiAccess.offline && aiAccess.authorized === false));
  const isAdmin = authUser?.role === "admin";

  useEffect(() => {
    if (!engine.dockOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        engine.setDockOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [engine.dockOpen, engine]);

  useEffect(() => {
    if (!engine.spotlight || !engine.dockOpen) return;
    const collapseOnNarrow = () => {
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        engine.setDockOpen(false);
      }
    };
    collapseOnNarrow();
    window.addEventListener("resize", collapseOnNarrow);
    return () => window.removeEventListener("resize", collapseOnNarrow);
  }, [engine.spotlight, engine.dockOpen, engine]);

  if (hidden || tab === "tutor") return null;

  const hasLiveAnim = engine.dockOpen ? Boolean(getActiveAnimationState()) : false;

  const quickIntents = hasLiveAnim
    ? [
        "Pause the animation and point out what is happening",
        "Step forward once and explain the next move",
        "Point to where I should look first",
        "Switch between showing and hiding code",
      ]
    : subject === "dsa"
    ? [
        "Point me to my next best step",
        "Open Two Pointers & walk me through",
        "Pull up the Hash Map Pattern clue",
        "Open C++ Sandbox trace",
      ]
    : subject === "ai"
    ? [
        "What should I study next?",
        "Open the Prompt Safety visual lab",
        "Explain prompt injection simply",
        "Give me a 5-question quiz",
      ]
    : [
        `What should I practice next in ${subjectLabel}?`,
        "Open my course visual lab",
        "Give me a quick 5-question quiz",
      ];

  function submit(txt) {
    const q = (txt ?? input).trim();
    if (!q || engine.loading) return;
    setInput("");
    engine.ask(q);
  }

  // Collapsed Avatar Desk-Buddy Badge
  if (!engine.dockOpen) {
    return (
      <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40">
        <button
          type="button"
          data-testid="mentor-avatar-dock"
          onClick={() => engine.setDockOpen(true)}
          aria-label={`Open ${persona.name} mentor companion`}
          className="duo-btn group flex items-center gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 shadow-[0_8px_24px_rgba(25,24,22,0.12)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:border-[var(--accent-primary-border)] transition-all"
        >
          <MentorAvatarFigure character={engine.persona} mood={engine.mood} size={40} speaking={engine.speaking} />
          <div className="hidden sm:block text-left pr-1">
            <div className="text-xs font-semibold text-[var(--text-main)] leading-tight flex items-center gap-1.5">
              <span>{persona.name}</span>
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: engine.mood === "shielded" ? "#B45309" : persona.accent }}
              />
            </div>
            <div className="text-[11px] text-[var(--text-muted)] leading-tight mt-0.5 max-w-[130px] truncate">
              {engine.activeContext ? "Topic ready" : engine.statusLabel}
            </div>
          </div>
          {engine.activeContext && (
            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] sm:hidden" aria-hidden="true" />
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="mentor-companion-panel"
      className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-5 sm:w-[410px] lg:bottom-6 lg:right-6 z-40 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_14px_40px_rgba(25,24,22,0.18)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.55)] flex flex-col max-h-[78dvh] overflow-hidden"
    >
      {/* Avatar Stage Header */}
      <div className="px-3.5 py-2.5 border-b border-[var(--border-soft)] bg-[var(--bg-subtle)]/70 flex items-center gap-3 shrink-0">
        <MentorAvatarFigure
          character={engine.persona}
          mood={engine.mood}
          size={50}
          speaking={engine.speaking}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-[var(--text-main)]">{persona.name}</span>
            <span className="rounded px-1.5 py-0.5 text-[10px] font-mono bg-[var(--bg-surface)] border border-[var(--border-soft)] text-[var(--text-muted)]">
              {persona.stamp}
            </span>
          </div>
          <div className="text-[11px] font-mono text-[var(--text-secondary)] truncate mt-0.5 flex items-center gap-1">
            {engine.mood === "shielded" && <ShieldCheck size={12} className="text-[var(--sem-warn)] shrink-0" />}
            <span className="truncate">{engine.statusLabel}</span>
          </div>
        </div>

        {/* Persona cycle + Voice + Expand + Minimize */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            title="Switch mentor persona"
            onClick={() => {
              const ids = MENTOR_PERSONAS.map((p) => p.id);
              const next = ids[(ids.indexOf(engine.persona) + 1) % ids.length];
              engine.setPersona(next);
            }}
            className="h-8 px-2 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-main)]"
          >
            {persona.name}
          </button>
          <button
            type="button"
            aria-label={engine.voiceEnabled ? "Mute mentor voice" : "Read mentor guidance aloud"}
            title={engine.voiceEnabled ? "Voice readout on" : "Voice readout off"}
            onClick={engine.toggleVoice}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
              engine.voiceEnabled
                ? "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            {engine.voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          {onOpenWorkbench && (
            <button
              type="button"
              aria-label="Open full Mentor Studio"
              title="Open full Mentor Studio"
              onClick={onOpenWorkbench}
              className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              <Maximize2 size={14} />
            </button>
          )}
          <button
            type="button"
            aria-label="Minimize mentor"
            onClick={() => engine.setDockOpen(false)}
            className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <Minimize2 size={14} />
          </button>
        </div>
      </div>

      {/* Scrollable Stage Body */}
      <div className="flex-1 overflow-auto p-3.5 space-y-3">
        {/* Focused Topic Context Pill */}
        {engine.activeContext && (
          <div className="rounded-xl border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] px-3 py-2 text-xs flex items-start gap-2">
            <Sparkles size={14} className="text-[var(--accent-primary-ink)] shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-[var(--accent-primary-ink)] truncate">
                Focused: {engine.activeContext.title}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] line-clamp-2 mt-0.5">
                {engine.activeContext.text}
              </div>
            </div>
            <button
              type="button"
              aria-label="Clear focused context"
              onClick={engine.clearContext}
              className="text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              <X size={13} />
            </button>
          </div>
        )}

        {/* Auth / Allowlist Gate */}
        {(isUnauthenticated || notAllowlisted) && (
          <div className="rounded-xl border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] p-3 text-xs space-y-2">
            <div className="font-medium text-[var(--text-main)] flex items-center gap-1.5">
              <Lock size={13} className="text-[var(--sem-warn)]" />
              {isUnauthenticated ? "Sign in to chat with Byte" : "Mentor access pending"}
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              {isUnauthenticated
                ? "Browse freely anytime, or sign in to let your interactive mentor point on screen, pause visuals, and guide your practice."
                : `Signed in as "${cleanEmail}" — ask an admin to enable mentor access for your account.`}
            </p>
            <div className="flex flex-wrap gap-2">
              {isUnauthenticated && onOpenAuth && (
                <button
                  type="button"
                  onClick={() => onOpenAuth("login")}
                  className="h-7 px-2.5 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] font-medium inline-flex items-center gap-1"
                >
                  <LogIn size={12} /> Sign in
                </button>
              )}
              {isAdmin && onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="h-7 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] font-medium"
                >
                  Admin Dashboard
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Guidance Stage Card (Replaces scrolling chat bubbles) */}
        {engine.guidance ? (
          <div
            data-testid="mentor-cue-card"
            className={`rounded-xl border p-3.5 space-y-3 ${
              engine.guidance.guarded
                ? "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)]"
                : "border-[var(--border-soft)] bg-[var(--bg-canvas)]"
            }`}
          >
            {engine.guidance.guarded && (
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--sem-warn)]">
                <ShieldCheck size={14} /> Staying focused on your study session
              </div>
            )}

            {/* Executed Website-Control Pills */}
            {engine.guidance.actions?.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {engine.guidance.actions.map((act) => (
                  <span
                    key={act.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--sem-positive)]"
                  >
                    <ContextChipIcon kind={act.kind} />
                    {act.label}
                  </span>
                ))}
                {engine.canUndo && engine.undoNavigation && (
                  <button
                    type="button"
                    onClick={engine.undoNavigation}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)] hover:border-[var(--border-strong)]"
                  >
                    <Undo2 size={11} /> Undo
                  </button>
                )}
              </div>
            )}

            {engine.guidance.text && (
              <div className="text-sm text-[var(--text-main)] leading-relaxed">
                {renderMarkdown ? renderMarkdown(engine.guidance.text) : engine.guidance.text}
              </div>
            )}

            <MentorReferenceCards references={engine.guidance.references} actions={actions} />
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5 space-y-2.5">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Ask <strong className="text-[var(--text-main)]">{persona.name}</strong> to open any visual lab, pull up a Code 100 puzzle, show a formula or pattern clue, or explain this step without spoilers.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickIntents.map((intent) => (
                <button
                  key={intent}
                  type="button"
                  onClick={() => submit(intent)}
                  className="text-left text-[11px] font-medium rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] px-2.5 py-1.5 text-[var(--text-main)] transition-colors"
                >
                  {intent}
                </button>
              ))}
            </div>
          </div>
        )}

        {engine.error && !notAllowlisted && (
          <div className="rounded-lg border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-3 py-2 text-xs text-[var(--sem-warn)]">
            {engine.error}
          </div>
        )}

        {/* Collapsible Session Notes (calm access without chat clutter) */}
        {engine.history.length > 0 && (
          <div className="border-t border-[var(--border-soft)] pt-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                className="text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-1"
              >
                {showNotes ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                Session notes ({engine.history.length})
              </button>
              <button
                type="button"
                onClick={engine.resetSession}
                className="text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-1"
              >
                <RotateCcw size={11} /> Clear
              </button>
            </div>
            {showNotes && (
              <div className="mt-2 space-y-1.5 max-h-40 overflow-auto pr-1">
                {engine.history.slice(-8).map((item, idx) => (
                  <div
                    key={`${item.ts}-${idx}`}
                    className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)]/60 px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-mono text-[10px] text-[var(--text-muted)] mr-1.5">
                      {item.role === "user" ? "You:" : `${persona.name}:`}
                    </span>
                    <span className="text-[var(--text-secondary)] line-clamp-2">{item.content}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compact Ask Bar */}
      <div className="border-t border-[var(--border-soft)] p-2.5 bg-[var(--bg-surface)] flex items-end gap-2 shrink-0">
        <label htmlFor="mentor-companion-input" className="sr-only">
          Ask your Mentor
        </label>
        <input
          id="mentor-companion-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={`Ask ${persona.name} to pause, point, or explain…`}
          className="flex-1 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-sm sm:text-xs focus:outline-none focus:border-[var(--accent-primary)]"
        />
        <button
          type="button"
          aria-label="Send to Mentor"
          onClick={() => submit()}
          disabled={!input.trim() || engine.loading}
          className="w-9 h-9 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] flex items-center justify-center disabled:opacity-40 shrink-0"
        >
          <Send size={15} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
});
