import { useState, useEffect, useCallback, useRef } from "react";
import { aiMentorChat, loadNimModel, saveNimModel } from "./aiMentorApi.js";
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
const HISTORY_KEY_PREFIX = "algolingo_mentor_hist_v2_";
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

function loadHistory(subject) {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY_PREFIX + (subject || "dsa"));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.slice(-24);
    }
  } catch {}
  return [];
}

function saveHistory(subject, history) {
  try {
    window.localStorage.setItem(
      HISTORY_KEY_PREFIX + (subject || "dsa"),
      JSON.stringify((history || []).slice(-24))
    );
  } catch {}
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
  let s = String(raw || "");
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
  const [model, setModelState] = useState(loadNimModel);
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
  const [history, setHistory] = useState(() => loadHistory(subject));
  const [guidance, setGuidance] = useState(null);

  const actionsRef = useRef(actions);
  actionsRef.current = actions;
  const contextRef = useRef(appContext);
  contextRef.current = appContext;
  const activeCtxRef = useRef(activeContext);
  activeCtxRef.current = activeContext;
  const historyRef = useRef(history);
  historyRef.current = history;

  useEffect(() => {
    setHistory(loadHistory(subject));
    setGuidance(null);
    setSpotlight(null);
    setMood("idle");
    setStatusLabel("Ready beside you");
  }, [subject]);

  useEffect(() => {
    saveHistory(subject, history);
  }, [subject, history]);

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
    setModelState(nextModel);
    saveNimModel(nextModel);
  }, []);

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) stopSpeech();
      return next;
    });
  }, [stopSpeech]);

  const wakeWithContext = useCallback(
    (ctxText, title = "") => {
      setActiveContext(
        ctxText
          ? {
              text: String(ctxText),
              title: title || subjectLabel,
            }
          : null
      );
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
    stopSpeech();
    setHistory([]);
    saveHistory(subject, []);
    setGuidance(null);
    setActiveContext(null);
    setSpotlight(null);
    setError("");
    setMood("idle");
    setStatusLabel("Fresh session ready");
  }, [subject, stopSpeech]);

  const ask = useCallback(
    async (rawText) => {
      const q = String(rawText || "").trim();
      if (!q || loading) return;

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

      const userTurn = { role: "user", content: q, ts: Date.now() };
      const prevHist = historyRef.current || [];
      const nextHistBase = [...prevHist, userTurn].slice(-24);
      setHistory(nextHistBase);

      // Build clean LLM history (last 10 visible turns)
      const apiWork = nextHistBase.slice(-10).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));

      const turnActions = [];
      const turnRefs = [];
      let pendingNav = null;
      const postNavActions = [];
      const budget = createTurnBudget();

      try {
        for (let step = 0; step < 4; step++) {
          const liveTargets = getVisibleMentorTargets();
          const liveAnim = getActiveAnimationState();

          const res = await aiMentorChat({
            model,
            mode: "mentor",
            appContext: {
              ...curCtx,
              persona: `${personaMeta.name} (${personaMeta.role})`,
              contextNote: focused?.text || curCtx.contextNote || "",
              visibleTargets: liveTargets,
              ...(liveAnim ? { activeAnimation: liveAnim } : {}),
            },
            messages: apiWork,
            tools: MENTOR_TOOLS,
            temperature: 0.35,
            maxTokens: 1200,
          });

          const msg = res.message || { role: "assistant", content: res.content || "" };
          apiWork.push(msg);

          if (msg.tool_calls?.length) {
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

              if (exec.actionChip) turnActions.push(exec.actionChip);
              if (exec.referenceCards?.length) {
                for (const rc of exec.referenceCards) turnRefs.push(rc);
              } else if (exec.referenceCard) {
                turnRefs.push(exec.referenceCard);
              }
              if (exec.navigateFn) pendingNav = exec.navigateFn;
              if (exec.postNavAction) postNavActions.push(exec.postNavAction);

              apiWork.push({
                role: "tool",
                tool_call_id: call.id,
                content: JSON.stringify(exec.result),
              });
            }
            setStatusLabel("Preparing explanation...");
            continue;
          }

          const finalText = cleanDisplayText(msg.content || res.content || "");
          const finalEntry = {
            role: "assistant",
            content: finalText,
            actions: turnActions,
            references: turnRefs.slice(0, 4),
            ts: Date.now(),
          };
          setHistory([...nextHistBase, finalEntry].slice(-24));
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
          break;
        }
      } catch (e) {
        if (e?.code === "PROMPT_INJECTION_BLOCKED" || e?.guarded) {
          const safeText =
            e.safeReply ||
            "I stayed focused on your study session — ask me to open a visual lab, pause an animation, or explain any concept!";
          setMood("shielded");
          setStatusLabel("Focused on your studies");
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
          setError(e?.message || "Could not reach your mentor right now.");
        }
      } finally {
        setLoading(false);
        if (pendingNav) {
          setTimeout(() => {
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
        } else if (postNavActions.length) {
          setTimeout(() => {
            for (const fn of postNavActions) {
              try {
                fn();
              } catch {}
            }
          }, 50);
        }
      }
    },
    [
      loading,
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
    history,
    guidance,
    ask,
    resetSession,
    canUndo,
    undoNavigation: onUndoNavigation,
  };
}
