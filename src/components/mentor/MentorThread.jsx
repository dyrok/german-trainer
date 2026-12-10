import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown, BookOpen, Check, Code, Copy, FileText, Lock, LogIn, RefreshCw, RotateCcw,
  ShieldCheck, Sparkles, Undo2, Volume2, X,
} from "lucide-react";
import { NIM_MODELS } from "../../utils/aiMentorApi.js";
import { MentorAvatarFigure, MENTOR_PERSONAS } from "./MentorAvatarFigure.jsx";
import { MentorBlocks } from "./MentorBlocks.jsx";
import { skillsFor } from "./mentorSkills.js";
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

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(field);
    field.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    field.remove();
    return ok;
  }
}

function CopyButton({ text }) {
  const [state, setState] = useState("idle");
  useEffect(() => {
    if (state === "idle") return undefined;
    const id = window.setTimeout(() => setState("idle"), 1600);
    return () => window.clearTimeout(id);
  }, [state]);
  return (
    <button
      type="button"
      className="mentor-mini"
      aria-label={state === "copied" ? "Copied" : "Copy answer"}
      title="Copy answer"
      onClick={async () => setState((await copyText(text)) ? "copied" : "failed")}
    >
      {state === "copied" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      <span>{state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy"}</span>
    </button>
  );
}

function useElapsed(active) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!active) { setSeconds(0); return undefined; }
    const started = Date.now();
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  return seconds;
}

const VISION_MODEL_LABELS = { "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning": "Nemotron 3 Nano Omni (images)" };

function Attachments({ items }) {
  if (!items?.length) return null;
  return (
    <ul className="mentor-sent-attachments" aria-label="Attachments">
      {items.map((item, i) => (
        <li key={i}>
          {item.kind === "image" && item.thumb
            ? <img src={item.thumb} alt="" />
            : <span className="mentor-sent-icon" aria-hidden="true">{item.kind === "image" ? <Sparkles size={14} /> : <FileText size={14} />}</span>}
          <span title={item.name}>{item.name}</span>
        </li>
      ))}
    </ul>
  );
}

function Message({ item, mentorName, engine, access, actions, renderMarkdown, canUndo, current, canRegenerate }) {
  const user = item.role === "user";
  const modelLabel = NIM_MODELS.find(({ id }) => id === item.model)?.label || VISION_MODEL_LABELS[item.model] || item.model;
  return (
    <li className={user ? "mentor-message mentor-message-user" : "mentor-message mentor-message-reply"} data-testid={current && !user ? "mentor-cue-card" : undefined} data-ts={item.ts}>
      <div className="mentor-message-role">
        {!user && <div aria-hidden="true"><MentorAvatarFigure character={engine.persona} size={24} /></div>}
        <span>{user ? "You" : mentorName}</span>
        {!user && access.isAdmin && modelLabel && <span className="mentor-model-label">{modelLabel}</span>}
      </div>
      {!user && item.guarded && <p className="mentor-guard"><ShieldCheck size={15} /> Staying focused on your study session</p>}
      {user && <Attachments items={item.attachments} />}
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
      {!user && <MentorBlocks blocks={item.blocks} />}
      {!user && <References references={item.references} actions={actions} />}
      {!user && item.content && !item.guarded && (
        <div className="mentor-message-tools">
          <CopyButton text={item.content} />
          {canRegenerate && (
            <button type="button" className="mentor-mini" onClick={engine.regenerate} aria-label="Answer again" title="Answer again">
              <RefreshCw size={15} aria-hidden="true" /> <span>Again</span>
            </button>
          )}
        </div>
      )}
    </li>
  );
}

export function MentorThread({
  engine, mentorName, access, actions, renderMarkdown, suggestions = [], subject = "", onOpenAuth, onOpenAdmin,
}) {
  const viewport = useRef(null);
  const content = useRef(null);
  const follow = useRef(true);
  const hasHistory = useRef(false);
  const lastKey = useRef(null);
  const [atEnd, setAtEnd] = useState(true);
  const history = currentMessages(engine.history, engine.guidance);
  const latest = history.at(-1);
  hasHistory.current = history.length > 0;
  const seconds = useElapsed(engine.loading);
  const lastUser = history.map((turn) => turn.role).lastIndexOf("user");
  const canRegenerate = !engine.loading && latest?.role === "assistant" && !latest.guarded && lastUser >= 0
    && !history[lastUser].guarded && !history[lastUser].attachments?.length;

  function syncScroll() {
    const element = viewport.current;
    if (!element) return;
    follow.current = element.scrollHeight - element.clientHeight - element.scrollTop < 48;
    setAtEnd(follow.current);
  }

  useLayoutEffect(() => {
    const element = viewport.current;
    const update = () => {
      if (follow.current && hasHistory.current) element.scrollTop = element.scrollHeight;
      const near = element.scrollHeight - element.clientHeight - element.scrollTop < 48;
      setAtEnd(near);
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    observer.observe(content.current);
    update();
    return () => observer.disconnect();
  }, []);

  // New messages: your own message and short replies scroll to the end. A long reply starts at its first line,
  // so you read it from the top instead of landing at the bottom of it.
  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element || !latest) return;
    const key = `${latest.role}:${latest.ts}`;
    const first = lastKey.current === null;
    if (key === lastKey.current) return;
    lastKey.current = key;
    if (first || latest.role === "user") {
      follow.current = true;
      element.scrollTop = element.scrollHeight;
      return;
    }
    const node = element.querySelector(`[data-ts="${latest.ts}"]`);
    if (node && node.offsetHeight > element.clientHeight * 0.8) {
      const top = node.getBoundingClientRect().top - element.getBoundingClientRect().top + element.scrollTop;
      element.scrollTop = Math.max(0, top - 8);
      follow.current = false;
    } else {
      follow.current = true;
      element.scrollTop = element.scrollHeight;
    }
    syncScroll();
  }, [latest?.ts, latest?.role]);

  useLayoutEffect(() => {
    if (follow.current && hasHistory.current) viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [engine.error, engine.info, engine.loading]);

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

  const skills = skillsFor(subject);
  const status = String(engine.statusLabel || "Thinking").replace(/\.{3}$/, "");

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
                  canRegenerate={item === latest && canRegenerate}
                />
              ))}
            </ol>
          ) : (
            <div className="mentor-empty">
              <strong>What are you working on?</strong>
              <p>Type, talk, or attach a photo, screenshot or file.</p>
            </div>
          )}

          {!access.disabled && !history.length && !engine.loading && (
            <>
              {suggestions.length > 0 && <div className="mentor-suggestions" aria-label="Suggested prompts">{suggestions.slice(0, 3).map(shortcut)}</div>}
              <section aria-label="What Mentor can do" className="mentor-skillbox">
                <h3>What I can do</h3>
                <ul className="mentor-skill-grid">
                  {skills.slice(0, 8).map((skill) => {
                    const Icon = skill.icon;
                    return (
                      <li key={skill.id}>
                        <button type="button" onClick={() => {
                          follow.current = true;
                          window.dispatchEvent(new CustomEvent("mentor:use-skill", { detail: { id: skill.id } }));
                        }}>
                          <Icon size={18} aria-hidden="true" />
                          <span><b>{skill.title}</b><small>{skill.hint}</small></span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="mentor-skill-tip">Type <kbd>/</kbd> in the box to see all skills.</p>
              </section>
            </>
          )}

          <div role="status" aria-atomic="true">
            {engine.loading && (
              <p className="mentor-loading">
                <span className="mentor-dots" aria-hidden="true"><i /><i /><i /></span>
                {status}{seconds >= 8 ? ` · ${seconds}s` : ""}
                {seconds >= 25 && <span className="mentor-loading-hint"> Taking longer than usual. You can stop and try again.</span>}
              </p>
            )}
            {!engine.loading && engine.info && <p className="mentor-info">{engine.info}</p>}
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
