import { useState, useEffect, useCallback, useRef } from "react";
import { aiMentorChat, NIM_MODELS } from "./aiMentorApi.js";
import { MENTOR_TOOLS, executeMentorTool } from "./mentorTools.js";
import {
  ALLOWED_UI_TARGETS,
  ALLOWED_CLICK_TARGETS,
  createTurnBudget,
  sanitizeText,
} from "./mentorGuard.js";
import { getActiveAnimationState, getVisibleMentorTargets } from "./animationBus.js";
import { getMentorPersona } from "../components/mentor/MentorAvatarFigure.jsx";

const PERSONA_KEY = "algolingo_mentor_persona_v1";
const HISTORY_KEY_PREFIX = "algolingo_mentor_hist_v3_";
const QUESTION_NOTES_PREFIX = "algolingo_mentor_question_notes_v1_";
const EMPTY_DRAFT = { text: "", image: null };
const IMAGE_PROMPT = "Help me understand this image.";
const ALLOWED_UI_SET = new Set(ALLOWED_UI_TARGETS);
const ALLOWED_CLICK_SET = new Set(ALLOWED_CLICK_TARGETS);

const FRIENDLY_TOOL_STATUS = {
  navigate_tab: "Switching workspace...",
  switch_subject: "Switching course...",
  open_visualizer: "Opening visual lab...",
  open_lesson: "Opening lesson...",
  open_unit_guidebook: "Opening unit notes...",
  open_code100_problem: "Opening practice problem...",
  open_cpp_sandbox: "Opening C++ sandbox...",
  set_ui_preferences: "Updating view settings...",
  point_to_element: "Pointing on screen...",
  control_animation: "Adjusting playback...",
  click_ui_control: "Updating control...",
  lookup_reference: "Checking study notes...",
  recommend_next_step: "Finding your next best step...",
  list_catalog: "Checking course topics...",
  get_stats: "Checking progress...",
  list_cards: "Searching flashcards...",
  add_flashcards: "Saving flashcards...",
  start_study: "Starting review session...",
  create_quiz: "Building practice quiz...",
};

function loadPersona() {
  try {
    const p = window.localStorage.getItem(PERSONA_KEY);
    if (p === "byte" || p === "nova" || p === "rex") return p;
  } catch {}
  return "byte";
}

function loadHistory(sessionKey) {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY_PREFIX + sessionKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.slice(-24).map((item) => item?.role === "assistant"
          ? { ...item, content: cleanDisplayText(item.content) }
          : item
        ).filter((item) => item && (item.content || item.actions?.length || item.references?.length));
      }
    }
  } catch {}
  return [];
}

function saveHistory(sessionKey, history) {
  try {
    window.localStorage.setItem(
      HISTORY_KEY_PREFIX + sessionKey,
      JSON.stringify((history || []).slice(-24))
    );
  } catch {}
}

function loadQuestionNotesPreference(accountKey) {
  try { return window.localStorage.getItem(QUESTION_NOTES_PREFIX + accountKey) === "yes"; } catch { return false; }
}

function stripForSpeech(text) {
  return String(text || "")
    .replace(/```[\s\S]*?```/g, "code block")
    .replace(/\$[^$]+\$/g, "formula")
    .replace(/[*_`#>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 360);
}

export function cleanDisplayText(raw) {
  const source = String(raw || "");
  // Models echo the wrapper with underscores, and Markdown can turn them into *, ** or \_ (e.g. [tool*data* ...]).
  const tags = /\\?(?:<|\[|&lt;)\s*(\/?)\s*(tool[\s_*\\-]*data|student[\s_*\\-]*message|app[\s_*\\-]*context|tool[\s_*\\-]*call)\b[^\r\n]*?(?:>|\]|&gt;)/gi;
  const blocks = [];
  let cursor = 0;
  let s = "";
  for (const tag of source.matchAll(tags)) {
    if (!blocks.length) s += source.slice(cursor, tag.index);
    const name = tag[2].toLowerCase().replace(/[\s_*\\-]/g, "");
    const open = blocks.lastIndexOf(name);
    if (!tag[1]) blocks.push(name);
    else if (open !== -1) blocks.length = open;
    cursor = tag.index + tag[0].length;
  }
  if (!blocks.length) s += source.slice(cursor);
  s = s.replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, "");
  s = s.replace(/<tool_call>[\s\S]*?(?:<\/tool_call>|$)/gi, "");
  s = s.replace(/<\|channel>thought[\s\S]*?(?:<\|message>|<\|end\|>|<\|call>|$)/gi, "");
  s = s.replace(/<\|call>[\s\S]*?(?:<\|end\|>|$)/gi, "");
  s = s.replace(/<\|(?:message|end|start|channel)\|?>/gi, "");
  return s.trim();
}

export function useMentorEngine({
  subject,
  subjectLabel,
  sem3Course,
  appContext,
  actions,
  callAIQuiz,
  callAICourseQuiz,
  authUser,
  aiAccess,
  canUndo,
  onUndoNavigation,
}) {
  const [persona, setPersonaState] = useState(loadPersona);
  const [model, setModelState] = useState("auto");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [mood, setMood] = useState("idle"); // idle | listening | thinking | acting | explaining | celebrating | shielded
  const [statusLabel, setStatusLabel] = useState("Ready beside you");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needLogin, setNeedLogin] = useState(false);
  const [needAuth, setNeedAuth] = useState(false);
  const [activeContext, setActiveContext] = useState(null); // { text, title }
  const [spotlight, setSpotlight] = useState(null); // { target, callout, kind, ts }
  const accountKey = authUser?.id || authUser?.email || "guest";
  const sessionKey = JSON.stringify([accountKey, subject]);
  const [savedThread, setSavedThread] = useState(() => ({ key: sessionKey, turns: loadHistory(sessionKey) }));
  const [pendingTurn, setPendingTurn] = useState(null);
  const [failedDraft, setFailedDraft] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [notesPreference, setNotesPreference] = useState(null);
  const shareQuestionNotes = accountKey !== "guest" && (notesPreference?.account === accountKey
    ? notesPreference.enabled
    : loadQuestionNotesPreference(accountKey));
  const draft = drafts[sessionKey] || EMPTY_DRAFT;
  const history = savedThread.key === sessionKey ? savedThread.turns : [];
  const [guidance, setGuidance] = useState(null);
  const requestRef = useRef(null);
  const toolContinuation = useRef(null);
  const auditSubmission = useRef(null);
  const sessionRef = useRef(sessionKey);
  sessionRef.current = sessionKey;

  const actionsRef = useRef(actions);
  actionsRef.current = actions;
  const contextRef = useRef(appContext);
  contextRef.current = appContext;
  const activeCtxRef = useRef(activeContext);
  activeCtxRef.current = activeContext;
  const historyRef = useRef(history);
  historyRef.current = history;

  useEffect(() => {
    toolContinuation.current = null;
    auditSubmission.current = null;
    setSavedThread({ key: sessionKey, turns: loadHistory(sessionKey) });
    setPendingTurn(null);
    setFailedDraft(null);
    setGuidance(null);
    setSpotlight(null);
    setActiveContext(null);
    setLoading(false);
    setError("");
    setMood("idle");
    setStatusLabel("Ready beside you");
    return () => requestRef.current?.abort();
  }, [sessionKey]);

  useEffect(() => {
    setDrafts({});
    setModelState("auto");
  }, [accountKey]);

  const setDraft = useCallback((update) => {
    if (sessionRef.current !== sessionKey) return;
    setDrafts((current) => ({
      ...current,
      [sessionKey]: typeof update === "function" ? update(current[sessionKey] || EMPTY_DRAFT) : update,
    }));
  }, [sessionKey]);

  function setShareQuestionNotes(enabled) {
    if (accountKey === "guest") return;
    setNotesPreference({ account: accountKey, enabled });
    try {
      if (enabled) window.localStorage.setItem(QUESTION_NOTES_PREFIX + accountKey, "yes");
      else window.localStorage.removeItem(QUESTION_NOTES_PREFIX + accountKey);
    } catch {}
  }

  const commitHistory = useCallback((turns) => {
    historyRef.current = turns;
    setSavedThread({ key: sessionKey, turns });
    if (accountKey !== "guest") saveHistory(sessionKey, turns);
  }, [sessionKey, accountKey]);

  useEffect(() => {
    if (authUser) setNeedLogin(false);
    if (aiAccess?.authorized) setNeedAuth(false);
  }, [authUser, aiAccess]);

  useEffect(() => {
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {}
    };
  }, []);

  const stopSpeech = useCallback(() => {
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    setSpeaking(false);
  }, []);

  const clearSpotlight = useCallback(() => {
    setSpotlight(null);
  }, []);

  const pointToElement = useCallback((target, callout, kind = "point") => {
    if (!ALLOWED_UI_SET.has(target)) return false;
    setSpotlight({
      target,
      callout: sanitizeText(callout || "Look right here on your screen.", 140),
      kind,
      ts: Date.now(),
    });
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setDockOpen(false);
    }
    return true;
  }, []);

  const clickUiControl = useCallback((target, note = "") => {
    if (!ALLOWED_CLICK_SET.has(target) || typeof document === "undefined") return false;
    const el = document.querySelector(`[data-mentor-target="${target}"]`);
    if (!el || el.disabled) return false;
    try {
      el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      el.click();
    } catch {
      return false;
    }
    setSpotlight({
      target,
      callout: sanitizeText(note || "Updated right here for you.", 110),
      kind: "click",
      ts: Date.now(),
    });
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setDockOpen(false);
    }
    return true;
  }, []);

  const speak = useCallback(
    (text) => {
      if (!voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) return;
      const clean = stripForSpeech(text);
      if (!clean) return;
      try {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(clean);
        utt.rate = 1.03;
        utt.pitch = 1.0;
        utt.onstart = () => setSpeaking(true);
        utt.onend = () => setSpeaking(false);
        utt.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utt);
      } catch {
        setSpeaking(false);
      }
    },
    [voiceEnabled]
  );

  const setPersona = useCallback((nextId) => {
    if (nextId !== "byte" && nextId !== "nova" && nextId !== "rex") return;
    setPersonaState(nextId);
    try {
      window.localStorage.setItem(PERSONA_KEY, nextId);
    } catch {}
  }, []);

  const setModel = useCallback((nextModel) => {
    if (authUser?.role === "admin" && (nextModel === "auto" || NIM_MODELS.some((item) => item.id === nextModel))) {
      setModelState(nextModel);
    }
  }, [authUser?.role]);

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) stopSpeech();
      return next;
    });
  }, [stopSpeech]);

  const wakeWithContext = useCallback(
    (ctxText, title = "") => {
      const next = ctxText ? { text: String(ctxText), title: title || subjectLabel } : null;
      activeCtxRef.current = next;
      setActiveContext(next);
      setMood("listening");
      setStatusLabel("Listening to your current step");
      setError("");
      setDockOpen(true);
    },
    [subjectLabel]
  );

  const clearContext = useCallback(() => {
    setActiveContext(null);
  }, []);

  const resetSession = useCallback(() => {
    requestRef.current?.abort();
    toolContinuation.current = null;
    auditSubmission.current = null;
    stopSpeech();
    commitHistory([]);
    setPendingTurn(null);
    setFailedDraft(null);
    setDraft(EMPTY_DRAFT);
    setGuidance(null);
    setActiveContext(null);
    setSpotlight(null);
    setError("");
    setMood("idle");
    setStatusLabel("Fresh session ready");
  }, [commitHistory, setDraft, stopSpeech]);

  const ask = useCallback(
    async (rawText, image, auditId) => {
      const q = String(rawText || "").trim() || (image ? IMAGE_PROMPT : "");
      if (!q || requestRef.current || sessionRef.current !== sessionKey) return false;

      const controller = new AbortController();
      requestRef.current = controller;
      const isCurrent = () => !controller.signal.aborted && sessionRef.current === sessionKey;

      stopSpeech();
      setError("");
      setNeedAuth(false);
      setSpotlight(null);
      setLoading(true);
      setMood("thinking");
      setStatusLabel("Thinking...");

      const personaMeta = getMentorPersona(persona);
      const curCtx = contextRef.current || {};
      const focused = activeCtxRef.current;

      const userTurn = { role: "user", content: q, imageName: image?.name, ts: Date.now() };
      const prevHist = historyRef.current || [];
      const nextHistBase = [...prevHist, userTurn].slice(-24);
      setPendingTurn({ key: sessionKey, turn: userTurn });

      const previous = toolContinuation.current;
      const retry = !image && previous?.prompt === q && previous.history === prevHist ? previous : null;
      toolContinuation.current = retry;
      // Build clean LLM history (last 10 visible turns)
      const apiWork = retry?.messages.slice() || nextHistBase.filter((m) => !m.guarded).slice(-10).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));
      if (image) {
        apiWork[apiWork.length - 1].content = [
          { type: "text", text: q },
          { type: "image_url", image_url: { url: image.dataUrl } },
        ];
      }

      const turnActions = retry?.actions || [];
      const turnRefs = retry?.references || [];
      let pendingNav = retry?.navigate || null;
      let completed = false;
      const postNavActions = retry?.afterNavigation || [];
      const budget = retry?.budget || createTurnBudget();

      try {
        for (let step = 0; step < 4; step++) {
          const liveTargets = getVisibleMentorTargets();
          const liveAnim = getActiveAnimationState();

          const res = await aiMentorChat({
            model: authUser?.role === "admin" ? model : "auto",
            mode: "mentor",
            appContext: {
              ...curCtx,
              persona: `${personaMeta.name} (${personaMeta.role})`,
              contextNote: focused?.text || curCtx.contextNote || "",
              visibleTargets: liveTargets,
              ...(auditId && step === 0 && !retry ? { studyAudit: { id: auditId } } : {}),
              ...(liveAnim ? { activeAnimation: liveAnim } : {}),
            },
            messages: apiWork,
            tools: image ? undefined : MENTOR_TOOLS,
            temperature: 0.35,
            maxTokens: 1200,
            signal: controller.signal,
          });
          if (!isCurrent()) return false;

          const msg = res.message || { role: "assistant", content: res.content || "" };
          apiWork.push(msg);

          if (!image && msg.tool_calls?.length) {
            setMood("acting");
            for (const call of msg.tool_calls) {
              const fnName = call?.function?.name || "";
              setStatusLabel(FRIENDLY_TOOL_STATUS[fnName] || "Working with you...");
              let parsed = {};
              try {
                parsed = JSON.parse(call?.function?.arguments || "{}");
              } catch {}

              const exec = await executeMentorTool(fnName, parsed, {
                actions: actionsRef.current,
                budget,
                subjectLabel,
                sem3Course,
                callAIQuiz,
                callAICourseQuiz,
                pointToElement,
                clickUiControl,
                hasPendingNavigation: Boolean(pendingNav),
              });
              if (sessionRef.current !== sessionKey) return false;

              if (exec.actionChip) turnActions.push(exec.actionChip);
              if (exec.referenceCards?.length) {
                for (const rc of exec.referenceCards) turnRefs.push(rc);
              } else if (exec.referenceCard) {
                turnRefs.push(exec.referenceCard);
              }
              if (isCurrent() && exec.navigateFn) pendingNav = exec.navigateFn;
              if (isCurrent() && exec.postNavAction) postNavActions.push(exec.postNavAction);

              apiWork.push({
                role: "tool",
                tool_call_id: call.id,
                content: JSON.stringify(exec.result),
              });
              if (!isCurrent()) return false;
            }
            // A failed provider continuation can resume after the tool results without repeating the actions.
            toolContinuation.current = {
              prompt: q, history: prevHist, messages: apiWork.slice(), actions: turnActions,
              references: turnRefs, navigate: pendingNav, afterNavigation: postNavActions, budget,
            };
            setStatusLabel("Preparing explanation...");
            continue;
          }

          const finalText = cleanDisplayText(msg.content || res.content || "");
          if (!finalText && !turnActions.length && !turnRefs.length) {
            throw new Error("Mentor returned an empty reply. Try sending again.");
          }
          const finalEntry = {
            role: "assistant",
            content: finalText,
            actions: turnActions,
            references: turnRefs.slice(0, 4),
            model: res.model,
            ts: Date.now(),
          };
          commitHistory([...nextHistBase, finalEntry].slice(-24));
          setGuidance({
            text: finalText,
            actions: turnActions,
            references: turnRefs.slice(0, 4),
            guarded: false,
            category: "",
            ts: Date.now(),
          });
          const celebratory = turnActions.some((a) => a.kind === "quiz" || a.kind === "lesson");
          setMood(celebratory ? "celebrating" : "explaining");
          setStatusLabel(
            turnActions.length ? turnActions[turnActions.length - 1].label : "Guiding you"
          );
          if (finalText) speak(finalText);
          toolContinuation.current = null;
          completed = true;
          break;
        }
        if (!completed) throw new Error("Mentor couldn't finish this request. Try again with a shorter question.");
      } catch (e) {
        if (!isCurrent()) return false;
        if (e?.code === "PROMPT_INJECTION_BLOCKED" || e?.guarded) {
          toolContinuation.current = null;
          const safeText =
            e.safeReply ||
            "I stayed focused on your study session — ask me to open a visual lab, pause an animation, or explain any concept!";
          setMood("shielded");
          setStatusLabel("Focused on your studies");
          commitHistory([
            ...prevHist,
            { ...userTurn, guarded: true },
            { role: "assistant", content: safeText, guarded: true, ts: Date.now() },
          ].slice(-24));
          setGuidance({
            text: safeText,
            actions: [],
            references: [],
            guarded: true,
            category: "",
            ts: Date.now(),
          });
        } else {
          if (e?.code === "AUTH_REQUIRED") setNeedLogin(true);
          if (e?.code === "EMAIL_NOT_AUTHORIZED") setNeedAuth(true);
          setMood("idle");
          setStatusLabel("Ready beside you");
          setError(e instanceof TypeError ? "Couldn't connect to Mentor. Try sending again." : e?.message || "Could not reach your mentor right now.");
        }
      } finally {
        if (requestRef.current === controller) requestRef.current = null;
        if (sessionRef.current === sessionKey) {
          setLoading(false);
          setPendingTurn(null);
          if (controller.signal.aborted) {
            setMood("idle");
            setStatusLabel("Ready beside you");
          }
        }
        if (completed && pendingNav) {
          setTimeout(() => {
            if (!isCurrent()) return;
            try {
              pendingNav();
            } catch {}
            if (postNavActions.length) {
              setTimeout(() => {
                for (const fn of postNavActions) {
                  try {
                    fn();
                  } catch {}
                }
              }, 320);
            }
          }, 70);
        } else if (completed && postNavActions.length) {
          setTimeout(() => {
            if (!isCurrent()) return;
            for (const fn of postNavActions) {
              try {
                fn();
              } catch {}
            }
          }, 50);
        }
      }
      return completed;
    },
    [
      authUser?.role,
      sessionKey,
      commitHistory,
      stopSpeech,
      persona,
      model,
      subjectLabel,
      sem3Course,
      callAIQuiz,
      callAICourseQuiz,
      speak,
      pointToElement,
      clickUiControl,
    ]
  );

  const cancelResponse = useCallback(() => requestRef.current?.abort(), []);

  async function submitDraft() {
    if (requestRef.current) return;
    setFailedDraft(null);
    let auditId;
    if (shareQuestionNotes && !draft.skipQuestionNote && draft.text.trim()) {
      if (auditSubmission.current?.draft !== draft) {
        auditSubmission.current = { draft, id: globalThis.crypto?.randomUUID?.() };
      }
      auditId = auditSubmission.current.id;
    }
    const sent = await ask(draft.text, draft.image, auditId);
    if (sessionRef.current !== sessionKey) return;
    if (sent) {
      auditSubmission.current = null;
      setDraft((current) => current === draft ? EMPTY_DRAFT : current);
    }
    else setFailedDraft(draft);
  }

  return {
    persona,
    setPersona,
    model,
    setModel,
    voiceEnabled,
    toggleVoice,
    speaking,
    stopSpeech,
    dockOpen,
    setDockOpen,
    mood,
    statusLabel,
    loading,
    error,
    needLogin,
    needAuth,
    activeContext,
    clearContext,
    wakeWithContext,
    spotlight,
    setSpotlight,
    clearSpotlight,
    pointToElement,
    history: pendingTurn?.key === sessionKey ? [...history, pendingTurn.turn] : history,
    imageInputEnabled: aiAccess?.capabilities?.imageInput === true,
    guidance,
    ask,
    draft,
    shareQuestionNotes,
    setShareQuestionNotes,
    retryDraft: !!error && failedDraft === draft,
    setDraft,
    submitDraft,
    cancelResponse,
    composerKey: sessionKey,
    resetSession,
    canUndo,
    undoNavigation: onUndoNavigation,
  };
}
