import React, { useState } from "react";
import {
  Send,
  ShieldCheck,
  Volume2,
  VolumeX,
  RotateCcw,
  Undo2,
  Layers,
  Terminal,
  Compass,
  BookOpen,
  Sparkles,
  Brain,
  Lock,
  LogIn,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { NIM_MODELS } from "../../utils/aiMentorApi.js";
import { MentorAvatarFigure, MENTOR_PERSONAS, getMentorPersona } from "./MentorAvatarFigure.jsx";
import { MentorReferenceCards } from "./MentorCompanion.jsx";

export const MentorStudio = React.memo(function MentorStudio({
  engine,
  subject,
  subjectLabel,
  actions,
  authUser,
  aiAccess,
  onOpenAuth,
  onOpenAdmin,
  renderMarkdown,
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

  const controlChips =
    subject === "dsa"
      ? [
          { icon: Compass, label: "Next step for me", prompt: "Analyze my progress and recommend the best next step right now." },
          { icon: Layers, label: "Open Two Pointers Lab", prompt: "Open the Two Pointers visual lab and give me a 1-sentence intuition." },
          { icon: Terminal, label: "Open C++ Sandbox", prompt: "Open the C++17 Sandbox with Binary Search Halving preset." },
          { icon: BookOpen, label: "Pattern Compass: Hash Map", prompt: "Look up the Hash Map clue from the Pattern Compass and suggest a practice problem." },
          { icon: Sparkles, label: "Open LeetCode Two Sum", prompt: "Open Code 100 problem Two Sum without spoiling the solution." },
          { icon: Brain, label: "Mini Quiz: Arrays & Big-O", prompt: "Create a gentle 5-question quiz on Arrays and Big-O complexity." },
        ]
      : subject === "ai"
      ? [
          { icon: Layers, label: "Open Prompt Safety Lab", prompt: "Open the AI Prompt Safety visual lab." },
          { icon: ShieldCheck, label: "What is Prompt Injection?", prompt: "Explain what prompt injection is and how safety gates defend against it in plain English." },
          { icon: Brain, label: "Quiz me on Safety Gates", prompt: "Create a 5-question AI Tools quiz on safety gates and hallucinations." },
        ]
      : [
          { icon: Compass, label: "Recommend next step", prompt: `Check my ${subjectLabel} progress and recommend what to do next.` },
          { icon: Layers, label: "Open course visual lab", prompt: `Open the interactive visual lab for ${subjectLabel}.` },
          { icon: Brain, label: "Create a mini quiz", prompt: `Create a friendly 5-question practice quiz for ${subjectLabel}.` },
        ];

  function submit(txt) {
    const q = (txt ?? input).trim();
    if (!q || engine.loading) return;
    setInput("");
    engine.ask(q);
  }

  return (
    <div data-testid="mentor-studio" className="space-y-4">
      {/* Embodied Avatar Stage Card */}
      <div className="studio-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <MentorAvatarFigure
              character={engine.persona}
              mood={engine.mood}
              size={84}
              speaking={engine.speaking}
            />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-studio text-2xl font-medium text-[var(--text-main)] leading-none">
                  {persona.name}
                </h2>
                <span className="rounded-md px-2 py-0.5 text-[11px] font-mono bg-[var(--bg-subtle)] border border-[var(--border-soft)] text-[var(--text-secondary)]">
                  {persona.role}
                </span>
              </div>
              <div className="text-xs font-mono text-[var(--text-secondary)] flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: engine.mood === "shielded" ? "#B45309" : persona.accent }}
                />
                <span>{engine.statusLabel}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--sem-positive)] mt-1">
                <Sparkles size={12} /> Points on screen · Plays visuals · Guides C++
              </div>
            </div>
          </div>

          {/* Controls: Persona pills, Admin model picker, Voice toggle, Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-0.5">
              {MENTOR_PERSONAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => engine.setPersona(p.id)}
                  className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors ${
                    engine.persona === p.id
                      ? "bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm border border-[var(--border-soft)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            {isAdmin && (
              <select
                aria-label="Mentor model"
                value={engine.model}
                onChange={(e) => engine.setModel(e.target.value)}
                className="h-8 max-w-[180px] rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-2.5 text-xs font-medium truncate"
              >
                {NIM_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={engine.toggleVoice}
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 ${
                engine.voiceEnabled
                  ? "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                  : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              }`}
            >
              {engine.voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              {engine.voiceEnabled ? "Voice on" : "Voice"}
            </button>

            <button
              type="button"
              onClick={engine.resetSession}
              aria-label="Reset mentor session"
              className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] inline-flex items-center gap-1"
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>

        {/* Website-Control Command Palette */}
        <div className="border-t border-[var(--border-soft)] pt-3 space-y-2">
          <div className="text-[11px] font-mono text-[var(--text-muted)]">
            Ask {persona.name} to open a lab, point on screen, or pull up notes
          </div>
          <div className="flex flex-wrap gap-2">
            {controlChips.map(({ icon: Icon, label, prompt }) => (
              <button
                key={label}
                type="button"
                onClick={() => submit(prompt)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] transition-colors"
              >
                <Icon size={13} className="text-[var(--accent-primary-ink)]" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Auth / Allowlist Gate */}
      {(isUnauthenticated || notAllowlisted) && (
        <div className="rounded-xl border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-4 py-3 text-xs space-y-2">
          <div className="font-medium text-[var(--text-main)] flex items-center gap-1.5">
            <Lock size={14} className="text-[var(--sem-warn)]" />
            {isUnauthenticated ? "Sign in to wake your mentor" : "Mentor access pending"}
          </div>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            {isUnauthenticated
              ? "Sign in or create an account to let your interactive mentor open labs, point on screen, and walk you through steps."
              : `Signed in as "${cleanEmail}", waiting for admin approval.`}
          </p>
          <div className="flex flex-wrap gap-2">
            {isUnauthenticated && onOpenAuth && (
              <button
                type="button"
                onClick={() => onOpenAuth("login")}
                className="h-8 px-3 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] font-medium inline-flex items-center gap-1.5"
              >
                <LogIn size={13} /> Sign in / Create account
              </button>
            )}
            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="h-8 px-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] font-medium"
              >
                Open Admin Dashboard
              </button>
            )}
          </div>
        </div>
      )}

      {/* Active Guidance Stage Cue Card */}
      {engine.guidance && (
        <div
          className={`studio-card p-5 space-y-3 ${
            engine.guidance.guarded ? "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)]" : ""
          }`}
        >
          {engine.guidance.guarded && (
            <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--sem-warn)]">
              <ShieldCheck size={15} /> Staying focused on your study session
            </div>
          )}

          {engine.guidance.actions?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {engine.guidance.actions.map((act) => (
                <span
                  key={act.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-2.5 py-1 text-xs font-medium text-[var(--sem-positive)]"
                >
                  <Sparkles size={12} /> {act.label}
                </span>
              ))}
              {engine.canUndo && engine.undoNavigation && (
                <button
                  type="button"
                  onClick={engine.undoNavigation}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)]"
                >
                  <Undo2 size={12} /> Previous screen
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
      )}

      {engine.error && !notAllowlisted && (
        <div className="rounded-xl border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-4 py-2.5 text-xs text-[var(--sem-warn)]">
          {engine.error}
        </div>
      )}

      {/* Ask Bar */}
      <div className="studio-card p-3 flex items-end gap-2">
        <label htmlFor="mentor-studio-input" className="sr-only">
          Ask your Mentor
        </label>
        <textarea
          id="mentor-studio-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={`Tell ${persona.name} what to open, look up, or teach you…`}
          className="flex-1 resize-none rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 py-2.5 text-sm max-h-28"
        />
        <button
          type="button"
          aria-label="Send to Mentor"
          onClick={() => submit()}
          disabled={!input.trim() || engine.loading}
          className="shrink-0 h-10 px-4 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-40"
        >
          <Send size={15} strokeWidth={1.6} /> Ask {persona.name}
        </button>
      </div>

      {/* Collapsible Session Notes */}
      {engine.history.length > 0 && (
        <div className="studio-card p-4">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <span>Session notes ({engine.history.length})</span>
            {showNotes ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
          {showNotes && (
            <div className="mt-3 space-y-2 max-h-64 overflow-auto">
              {engine.history.map((item, idx) => (
                <div
                  key={`${item.ts}-${idx}`}
                  className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)]/60 p-3 text-xs space-y-1"
                >
                  <div className="font-mono text-[10px] text-[var(--text-muted)]">
                    {item.role === "user" ? "You" : persona.name}
                  </div>
                  <div className="text-[var(--text-main)] whitespace-pre-wrap">{item.content}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
