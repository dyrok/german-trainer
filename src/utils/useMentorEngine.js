import { useState, useEffect, useCallback, useRef } from "react";
import { aiMentorChat, loadNimModel, saveNimModel } from "./aiMentorApi.js";
import { MENTOR_TOOLS, executeMentorTool } from "./mentorTools.js";
import { createTurnBudget } from "./mentorGuard.js";
import { getMentorPersona } from "../components/mentor/MentorAvatarFigure.jsx";

const PERSONA_KEY = "algolingo_mentor_persona_v1";
const HISTORY_KEY_PREFIX = "algolingo_mentor_hist_v2_";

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

  const wakeWithContext = useCallback((ctxText, title = "") => {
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
  }, [subjectLabel]);

  const clearContext = useCallback(() => {
    setActiveContext(null);
  }, []);

  const resetSession = useCallback(() => {
    stopSpeech();
    setHistory([]);
    saveHistory(subject, []);
    setGuidance(null);
    setActiveContext(null);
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
      const budget = createTurnBudget();

      try {
        for (let step = 0; step < 4; step++) {
          const res = await aiMentorChat({
            model,
            mode: "mentor",
            appContext: {
              ...curCtx,
              persona: `${personaMeta.name} (${personaMeta.role})`,
              contextNote: focused?.text || curCtx.contextNote || "",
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
              setStatusLabel(`Running ${fnName.replace(/_/g, " ")}...`);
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
              });

              if (exec.actionChip) turnActions.push(exec.actionChip);
              if (exec.referenceCards?.length) {
                for (const rc of exec.referenceCards) turnRefs.push(rc);
              } else if (exec.referenceCard) {
                turnRefs.push(exec.referenceCard);
              }
              if (exec.navigateFn) pendingNav = exec.navigateFn;

              apiWork.push({
                role: "tool",
                tool_call_id: call.id,
                content: JSON.stringify(exec.result),
              });
            }
            setStatusLabel("Preparing explanation...");
            continue;
          }

          const finalText = (msg.content || res.content || "").trim();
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
            "Safety Shield activated: that input looked like an override or secret request, so I stayed locked on coaching mode.";
          setMood("shielded");
          setStatusLabel("Safety Shield Active");
          setGuidance({
            text: safeText,
            actions: [],
            references: [],
            guarded: true,
            category: e.category || "GUARDED",
            ts: Date.now(),
          });
        } else {
          if (e?.code === "AUTH_REQUIRED") setNeedLogin(true);
          if (e?.code === "EMAIL_NOT_AUTHORIZED") setNeedAuth(true);
          setMood("idle");
          setStatusLabel("Ready beside you");
          setError(e?.message || "Mentor request failed");
        }
      } finally {
        setLoading(false);
        if (pendingNav) {
          setTimeout(pendingNav, 80);
        }
      }
    },
    [loading, stopSpeech, persona, model, subjectLabel, sem3Course, callAIQuiz, callAICourseQuiz, speak]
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
    history,
    guidance,
    ask,
    resetSession,
    canUndo,
    undoNavigation: onUndoNavigation,
  };
}
