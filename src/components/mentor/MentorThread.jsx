import React, { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown, BookOpen, Code, Image as ImageIcon, Lock, LogIn, RotateCcw,
  ShieldCheck, Sparkles, Undo2, Volume2, X,
} from "lucide-react";
import { NIM_MODELS } from "../../utils/aiMentorApi.js";
import { MentorAvatarFigure, MENTOR_PERSONAS } from "./MentorAvatarFigure.jsx";
import "./mentorChat.css";

export function mentorAccess(engine, authUser, aiAccess) {
  const email = String(authUser?.email || "").trim().toLowerCase();
  const sameAccount = aiAccess && (!aiAccess.email || String(aiAccess.email).trim().toLowerCase() === email);
  const needsSignIn = !authUser || engine.needLogin;
  const pending = !needsSignIn && (engine.needAuth || (sameAccount && !aiAccess.offline && aiAccess.authorized === false));
  return { needsSignIn, pending, email, isAdmin: authUser?.role === "admin", disabled: needsSignIn || pending };
}

export function MentorSettings({ engine, access, children }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const disclosure = useRef(null);
  const summary = useRef(null);
  return (
    <details ref={disclosure} className="mentor-settings" onToggle={(event) => {
      if (!event.currentTarget.open) setConfirmReset(false);
    }}>
      <summary ref={summary} className="mentor-control" aria-label="Mentor settings" title="Mentor settings">⋯</summary>
      <div className="mentor-settings-popover">
        <label>
          Persona
          <select value={engine.persona} onChange={(event) => engine.setPersona(event.target.value)}>
            {MENTOR_PERSONAS.map((persona) => <option value={persona.id} key={persona.id}>{persona.name}</option>)}
          </select>
        </label>
        {access.isAdmin && (
          <label>
            Model
            <select value={engine.model || "auto"} onChange={(event) => engine.setModel(event.target.value)}>
              <option value="auto">Auto</option>
              {NIM_MODELS.filter((model) => model.id !== "auto").map((model) => (
                <option value={model.id} key={model.id}>{model.label}</option>
              ))}
            </select>
          </label>
        )}
        <button type="button" aria-pressed={engine.voiceEnabled} onClick={engine.toggleVoice}>
          <Volume2 size={16} /> Read aloud <span className="ml-auto">{engine.voiceEnabled ? "On" : "Off"}</span>
        </button>
        {!access.needsSignIn && (
          <div className="mt-1 border-y border-[var(--border-soft)] py-1">
            <label>
              <span>Share question notes</span>
              <input type="checkbox" checked={engine.shareQuestionNotes} onChange={(event) => engine.setShareQuestionNotes(event.target.checked)} />
            </label>
            <p className="px-2 pb-2 text-xs leading-5 text-[var(--text-secondary)]">Let course admins review short, redacted excerpts for 90 days to improve lessons. On this device only. Leave personal details out of shared questions.</p>
          </div>
        )}
        {children}
        {confirmReset ? (
          <div role="group" aria-label="Confirm clearing the conversation" className="mentor-reset">
            <p>Clear this conversation?</p>
            <button type="button" onClick={() => {
              engine.resetSession();
              disclosure.current.open = false;
              summary.current.focus();
            }}>Clear chat</button>
            <button type="button" onClick={() => setConfirmReset(false)}>Keep chat</button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)}><RotateCcw size={16} /> Clear conversation</button>
        )}
      </div>
    </details>
  );
}

function References({ references, actions }) {
  if (!references?.length) return null;
  return (
    <ul className="mentor-references" aria-label="Study references">
      {references.map((ref, index) => (
        <li key={`${ref.title}-${index}`}>
          <strong>{ref.title}</strong>
          {ref.badge && <span className="mentor-reference-badge">{ref.badge}</span>}
          {ref.summary && <p>{ref.summary}</p>}
          {ref.bullets?.length > 0 && (
            <ul className="list-disc pl-4">
              {ref.bullets.slice(0, 2).map((bullet, i) => <li key={i}>{bullet}</li>)}
            </ul>
          )}
          {ref.unitId && actions?.openGuidebookById && (
            <button className="mentor-chip" type="button" onClick={() => actions.openGuidebookById(ref.unitId)}>
              <BookOpen size={14} /> Open guidebook
            </button>
          )}
          {ref.problemId && actions?.openCode100Problem && (
            <button className="mentor-chip" type="button" onClick={() => actions.openCode100Problem(ref.problemId)}>
              <Code size={14} /> Practice {ref.problemTitle || ref.problemId}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function currentMessages(history, guidance) {
  if (!guidance || !(guidance.text || guidance.actions?.length || guidance.references?.length)) return history;
  const latest = history.at(-1);
  if (latest?.role === "assistant" && latest.content === guidance.text) return history;
  if (latest?.ts > guidance.ts) return history;
  return [...history, { ...guidance, role: "assistant", content: guidance.text }];
}

function Message({ item, mentorName, engine, access, actions, renderMarkdown, canUndo, current }) {
  const user = item.role === "user";
  const modelLabel = NIM_MODELS.find(({ id }) => id === item.model)?.label || item.model;
  return (
    <li className={user ? "mentor-message mentor-message-user" : "mentor-message mentor-message-reply"} data-testid={current && !user ? "mentor-cue-card" : undefined}>
      <div className="mentor-message-role">
        {!user && <div aria-hidden="true"><MentorAvatarFigure character={engine.persona} size={24} /></div>}
        <span>{user ? "You" : mentorName}</span>
        {!user && access.isAdmin && modelLabel && <span className="mentor-model-label">{modelLabel}</span>}
      </div>
      {!user && item.guarded && <p className="mentor-guard"><ShieldCheck size={15} /> Staying focused on your study session</p>}
      {item.imageName && <p className="mentor-filename"><ImageIcon size={15} /> <span>{item.imageName}</span></p>}
      {item.content && (
        <div className={user ? "whitespace-pre-wrap" : "mentor-markdown"}>
          {!user && renderMarkdown ? renderMarkdown(item.content) : item.content}
        </div>
      )}
      {!user && item.actions?.length > 0 && (
        <div className="mentor-actions" aria-label="Actions taken">
          {item.actions.map((action, i) => (
            <span key={`${action.id}-${i}`}><Sparkles size={13} /> {action.label}</span>
          ))}
          {canUndo && (
            <button type="button" className="mentor-chip" onClick={engine.undoNavigation}><Undo2 size={14} /> Undo navigation</button>
          )}
        </div>
      )}
      {!user && <References references={item.references} actions={actions} />}
    </li>
  );
}

export function MentorThread({
  engine, mentorName, access, actions, renderMarkdown, suggestions = [], onOpenAuth, onOpenAdmin,
}) {
  const viewport = useRef(null);
  const content = useRef(null);
  const follow = useRef(true);
  const [atEnd, setAtEnd] = useState(true);
  const history = currentMessages(engine.history, engine.guidance);
  const latest = history.at(-1);

  function syncScroll() {
    const element = viewport.current;
    if (!element) return;
    follow.current = element.scrollHeight - element.clientHeight - element.scrollTop < 48;
    setAtEnd(follow.current);
  }

  useLayoutEffect(() => {
    const element = viewport.current;
    const update = () => {
      if (follow.current) element.scrollTop = element.scrollHeight;
      syncScroll();
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    observer.observe(content.current);
    update();
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (follow.current) viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [latest?.ts, latest?.content, engine.error, engine.loading]);

  function shortcut(item) {
    return (
      <button
        type="button"
        key={item.label}
        className="mentor-chip"
        onClick={() => {
          follow.current = true;
          engine.ask(item.prompt || item.label);
        }}
      >{item.label}</button>
    );
  }

  return (
    <div className="mentor-thread-frame">
      <div
        className="mentor-thread"
        tabIndex={0}
        role="region"
        aria-label="Mentor conversation"
        ref={viewport}
        onScroll={syncScroll}
      >
        <div className="mentor-thread-content" ref={content}>
          {access.disabled && (
            <section className="mentor-notice">
              <strong><Lock size={15} /> {access.needsSignIn ? `Sign in to chat with ${mentorName}` : "Mentor access pending"}</strong>
              <p>{access.needsSignIn ? "Sign in or create an account to use your study mentor." : `Ask an admin to enable access for ${access.email}.`}</p>
              {access.needsSignIn && onOpenAuth && (
                <button type="button" className="mentor-chip" onClick={() => onOpenAuth("login")}><LogIn size={15} /> Sign in</button>
              )}
              {access.isAdmin && onOpenAdmin && (
                <button type="button" className="mentor-chip" onClick={onOpenAdmin}>Open admin dashboard</button>
              )}
            </section>
          )}

          {engine.activeContext && (
            <section className="mentor-context">
              <div>
                <strong>{engine.activeContext.title || "Current lesson"}</strong>
                {engine.activeContext.text && <p className="line-clamp-2">{engine.activeContext.text}</p>}
              </div>
              <button type="button" className="mentor-control" aria-label="Clear lesson context" onClick={engine.clearContext}><X size={16} /></button>
            </section>
          )}

          {history.length > 0 ? (
            <ol className="mentor-messages">
              {history.map((item, index) => (
                <Message
                  key={`${item.ts}-${item.role}-${index}`}
                  item={item}
                  current={item === latest}
                  mentorName={mentorName}
                  engine={engine}
                  access={access}
                  actions={actions}
                  renderMarkdown={renderMarkdown}
                  canUndo={item === latest && engine.canUndo && engine.undoNavigation}
                />
              ))}
            </ol>
          ) : (
            <div className="mentor-empty">
              <strong>What are you working on?</strong>
              <p>Ask for a hint, an explanation, or help finding a lab.</p>
            </div>
          )}

          {!access.disabled && suggestions.length > 0 && !engine.loading && (
            <>
              {!history.length && <div className="mentor-suggestions" aria-label="Suggested prompts">{suggestions.slice(0, 3).map(shortcut)}</div>}
              {(history.length > 0 || suggestions.length > 3) && (
                <details className="mentor-shortcuts">
                  <summary>{history.length ? "Mentor shortcuts" : "More shortcuts"}</summary>
                  <div className="mentor-suggestions">{suggestions.slice(history.length ? 0 : 3).map(shortcut)}</div>
                </details>
              )}
            </>
          )}

          <div role="status" aria-atomic="true">
            {engine.loading && <p className="mentor-loading">Thinking…</p>}
          </div>
          {engine.error && !access.disabled && <p role="alert" className="mentor-notice">{engine.error}</p>}
        </div>
      </div>
      {!atEnd && history.length > 0 && (
        <button type="button" className="mentor-chip mentor-jump" onClick={() => {
          viewport.current.focus({ preventScroll: true });
          viewport.current.scrollTop = viewport.current.scrollHeight;
          syncScroll();
        }}><ArrowDown size={14} /> Jump to latest</button>
      )}
    </div>
  );
}
