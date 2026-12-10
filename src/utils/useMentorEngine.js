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
const EMPTY_DRAFT = { text: "", attachments: [] };
const DEFAULT_PROMPTS = {
  image: "Help me understand this image.",
  images: "Help me understand these images.",
  file: "Help me with the attached file.",
  mixed: "Help me with the attached images and files.",
};
const MAX_TURNS = 24;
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
  mock_viva: "Picking a viva question...",
  trace_edit_distance: "Filling the table...",
  make_study_plan: "Planning your time...",
  open_prep_notes: "Opening prep notes...",
  open_project_workspace: "Opening the project...",
};

const VIVA_STOP = /^\s*(stop|end|quit|exit|cancel)(\s+(the\s+)?(mock\s+)?viva)?\s*[.!]?\s*$/i;
const VIVA_SKIP = /^\s*(skip|pass|next(\s+question)?|i\s+don'?t\s+know|dunno)\s*[.!]?\s*$/i;

function shortAnswer(text, max = 260) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  return `${stop > 80 ? cut.slice(0, stop + 1) : cut.replace(/\s+\S*$/, "")}...`;
}

export const isEmptyDraft = (draft) => !draft || (!draft.text?.trim() && !(draft.attachments?.length));

function localTimeLabel() {
  try {
    const now = new Date();
    const offset = -now.getTimezoneOffset();
    const sign = offset >= 0 ? "+" : "-";
    const hh = String(Math.floor(Math.abs(offset) / 60)).padStart(2, "0");
    const mm = String(Math.abs(offset) % 60).padStart(2, "0");
    const text = now.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
    return `${text} (UTC${sign}${hh}:${mm})`;
  } catch {
    return "";
  }
}

function safeImageName(name) {
  return String(name || "image").replace(/[^\w .()\-]/g, "_").slice(0, 40);
}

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
        return parsed.slice(-MAX_TURNS).map((item) => item?.role === "assistant"
          ? { ...item, content: cleanDisplayText(item.content) }
          : item
        ).filter((item) => item && (item.content || item.actions?.length || item.references?.length || item.blocks?.length));
      }
    }
  } catch {}
  return [];
}

function saveHistory(sessionKey, history) {
  try {
    const light = (history || []).slice(-MAX_TURNS).map((turn) => (
      turn?.attachments?.some((item) => item.thumb)
        ? { ...turn, attachments: turn.attachments.map(({ thumb, ...rest }) => rest) }
        : turn
    ));
    window.localStorage.setItem(HISTORY_KEY_PREFIX + sessionKey, JSON.stringify(light));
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
  const tags = /\\?(?:<|\[|&lt;)\s*(\/?)\s*(tool[\s_*\\-]*data|student[\s_*\\-]*message|app[\s_*\\-]*context|tool[\s_*\\-]*call|attached[\s_*\\-]*file)\b[^\r\n]*?(?:>|\]|&gt;)/gi;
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
  const [info, setInfo] = useState("");
  const [viva, setVivaState] = useState(null); // { number, of, label } while a mock viva is running
  const vivaRef = useRef(null);
  const [drafts, setDrafts] = useState({});
  const [notesPreference, setNotesPreference] = useState(null);
  const shareQuestionNotes = accountKey !== "guest" && (notesPreference?.account === accountKey
    ? notesPreference.enabled
    : loadQuestionNotesPreference(accountKey));
  const draft = drafts[sessionKey] || EMPTY_DRAFT;
  const history = savedThread.key === sessionKey ? savedThread.turns : [];
  const [guidance, setGuidance] = useState(null);
  const requestRef = useRef(null);
  const vivaAccess = useRef({
    get: () => vivaRef.current,
    set: (next) => {
      vivaRef.current = next;
      setVivaState(next ? { number: next.index + 1, of: next.items.length, label: next.label } : null);
    },
  });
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
    vivaAccess.current.set(null);
    setInfo("");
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
    vivaAccess.current.set(null);
    setInfo("");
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
    async (rawText, attachmentList, auditId) => {
      const ready = (Array.isArray(attachmentList) ? attachmentList : []).filter((item) => item?.status === "ready" || item?.status === undefined);
      const images = ready.filter((item) => item.kind === "image" && item.dataUrl);
      const files = ready.filter((item) => item.kind === "text" && typeof item.text === "string");
      const image = images.length > 0;
      const fallbackPrompt = images.length && files.length ? DEFAULT_PROMPTS.mixed
        : images.length > 1 ? DEFAULT_PROMPTS.images
        : images.length ? DEFAULT_PROMPTS.image
        : files.length ? DEFAULT_PROMPTS.file : "";
      const q = String(rawText || "").trim() || fallbackPrompt;
      if (!q || requestRef.current || sessionRef.current !== sessionKey) return false;

      // During a mock viva, "stop" and "skip" are handled here; they do not need the model.
      if (vivaRef.current && !ready.length && (VIVA_STOP.test(q) || VIVA_SKIP.test(q))) {
        stopSpeech();
        setError("");
        setInfo("");
        const current = vivaRef.current;
        const turn = { role: "user", content: q, ts: Date.now() };
        let text = "";
        let actions = [];
        let blocks = [];
        if (VIVA_STOP.test(q)) {
          vivaAccess.current.set(null);
          text = "Viva ended. Ask for a study plan to practise what you missed.";
          actions = [{ id: `viva-stop-${Date.now()}`, label: "Ended the mock viva", kind: "viva" }];
        } else {
          text = `Skipped. Short answer: ${shortAnswer(current.items[current.index].a)}`;
          const exec = await executeMentorTool("mock_viva", { action: "next" }, {
            actions: actionsRef.current, budget: createTurnBudget(), subject, subjectLabel, viva: vivaAccess.current, userText: q,
          });
          if (sessionRef.current !== sessionKey) return false;
          if (exec.block) blocks = [exec.block];
          if (exec.actionChip) actions = [exec.actionChip];
          if (exec.result?.finished) text += " That was the last question.";
        }
        const entry = { role: "assistant", content: text, actions, references: [], blocks, ts: Date.now() };
        commitHistory([...(historyRef.current || []), turn, entry].slice(-MAX_TURNS));
        setGuidance({ text, actions, references: [], blocks, guarded: false, category: "", ts: Date.now() });
        setMood("explaining");
        setStatusLabel(actions.length ? actions[actions.length - 1].label : "Guiding you");
        return true;
      }

      const controller = new AbortController();
      requestRef.current = controller;
      const isCurrent = () => !controller.signal.aborted && sessionRef.current === sessionKey;

      stopSpeech();
      setError("");
      setInfo("");
      setNeedAuth(false);
      setSpotlight(null);
      setLoading(true);
      setMood("thinking");
      setStatusLabel("Thinking...");

      const personaMeta = getMentorPersona(persona);
      const curCtx = contextRef.current || {};
      const focused = activeCtxRef.current;

      const userTurn = {
        role: "user",
        content: q,
        attachments: ready.map((item) => ({ kind: item.kind, name: item.name, thumb: item.thumb, chars: item.chars })),
        ts: Date.now(),
      };
      const prevHist = historyRef.current || [];
      const nextHistBase = [...prevHist, userTurn].slice(-24);
      setPendingTurn({ key: sessionKey, turn: userTurn });

      const previous = toolContinuation.current;
      const retry = !ready.length && previous?.prompt === q && previous.history === prevHist ? previous : null;
      toolContinuation.current = retry;
      // Build clean LLM history (last 10 visible turns)
      const apiWork = retry?.messages.slice() || nextHistBase.filter((m) => !m.guarded).slice(-10).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));
      if (image) {
        const labels = images.map((item, i) => `${i + 1}) ${safeImageName(item.name)}`).join(" ");
        apiWork[apiWork.length - 1].content = [
          { type: "text", text: `${q}\n\n[Attached images, in order: ${labels}]` },
          ...images.map((item) => ({ type: "image_url", image_url: { url: item.dataUrl } })),
        ];
      }
      const fileParts = files.length ? files.map((item) => ({ name: item.name, text: item.text })) : undefined;

      const turnActions = retry?.actions || [];
      const turnRefs = retry?.references || [];
      const turnBlocks = retry?.blocks || [];
      let pendingNav = retry?.navigate || null;
      let carryTo = retry?.carryTo || null;
      let completed = false;
      const postNavActions = retry?.afterNavigation || [];
      const budget = retry?.budget || createTurnBudget();
      // The viva question the learner is answering stays fixed for the whole turn, even after the viva action
      // moves on, so Mentor grades the answer against the right reference.
      const vivaSnapshot = retry ? retry.viva || null : vivaRef.current;
      // A viva answer is graded by the model without tools; the app then moves to the next question itself.
      const vivaAnswer = Boolean(vivaSnapshot) && !image && !retry;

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
              localTime: localTimeLabel(),
              ...(vivaSnapshot ? {
                activeViva: {
                  question: vivaSnapshot.items[vivaSnapshot.index].q,
                  reference: vivaSnapshot.items[vivaSnapshot.index].a,
                  index: vivaSnapshot.index + 1,
                  total: vivaSnapshot.items.length,
                },
              } : {}),
            },
            messages: apiWork,
            attachments: fileParts,
            tools: image || vivaAnswer ? undefined : MENTOR_TOOLS,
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
                subject,
                viva: vivaAccess.current,
                userText: q,
              });
              if (sessionRef.current !== sessionKey) return false;

              if (exec.actionChip) turnActions.push(exec.actionChip);
              if (exec.block) turnBlocks.push(exec.block);
              if (exec.referenceCards?.length) {
                for (const rc of exec.referenceCards) turnRefs.push(rc);
              } else if (exec.referenceCard) {
                turnRefs.push(exec.referenceCard);
              }
              if (isCurrent() && exec.navigateFn) pendingNav = exec.navigateFn;
              if (exec.carryTo) carryTo = exec.carryTo;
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
              references: turnRefs, blocks: turnBlocks, navigate: pendingNav, afterNavigation: postNavActions, budget, carryTo, viva: vivaSnapshot,
            };
            setStatusLabel("Preparing explanation...");
            continue;
          }

          let finalText = cleanDisplayText(msg.content || res.content || "");
          if (!finalText && !turnActions.length && !turnRefs.length && !turnBlocks.length) {
            throw new Error("Mentor returned an empty reply. Try sending again.");
          }
          if (vivaAnswer && vivaRef.current === vivaSnapshot) {
            const exec = await executeMentorTool("mock_viva", { action: "next" }, {
              actions: actionsRef.current, budget, subject, subjectLabel, viva: vivaAccess.current, userText: q,
            });
            if (!isCurrent()) return false;
            if (exec.block) turnBlocks.push(exec.block);
            if (exec.actionChip) turnActions.push(exec.actionChip);
            if (exec.result?.finished) finalText = `${finalText}\n\nThat was the last question. Ask for a study plan to practise what you missed.`.trim();
          }
          const finalEntry = {
            role: "assistant",
            content: finalText,
            actions: turnActions,
            references: turnRefs.slice(0, 4),
            blocks: turnBlocks.slice(0, 3),
            model: res.model,
            ts: Date.now(),
          };
          commitHistory([...nextHistBase, finalEntry].slice(-MAX_TURNS));
          // Opening something in another course switches the chat to that course. Copy this exchange there
          // so the learner still sees what they asked and what Mentor did.
          if (carryTo && carryTo !== subject && accountKey !== "guest") {
            const targetKey = JSON.stringify([accountKey, carryTo]);
            saveHistory(targetKey, [...loadHistory(targetKey), userTurn, finalEntry].slice(-MAX_TURNS));
          }
          setGuidance({
            text: finalText,
            actions: turnActions,
            references: turnRefs.slice(0, 4),
            blocks: turnBlocks.slice(0, 3),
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
            if (!completed) setInfo("Stopped.");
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
      subject,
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
    const sending = draft;
    if (isEmptyDraft(sending)) return;
    if ((sending.attachments || []).some((item) => item.status === "preparing")) return;
    setFailedDraft(null);
    let auditId;
    if (shareQuestionNotes && !sending.skipQuestionNote && sending.text.trim()) {
      if (auditSubmission.current?.draft !== sending) {
        auditSubmission.current = { draft: sending, id: globalThis.crypto?.randomUUID?.() };
      }
      auditId = auditSubmission.current.id;
    }
    // Clear the box right away so the message is not shown twice; it comes back if sending fails.
    setDraft(EMPTY_DRAFT);
    const sent = await ask(sending.text, sending.attachments, auditId);
    if (sessionRef.current !== sessionKey) return;
    if (sent) {
      auditSubmission.current = null;
      return;
    }
    setDraft((current) => {
      if (isEmptyDraft(current)) return sending;
      // The learner already started typing something new. Keep both so nothing is lost.
      const text = [sending.text, current.text].filter((part) => part && part.trim()).join("\n\n");
      return { ...current, text: text.slice(0, 8000), attachments: [...(sending.attachments || []), ...(current.attachments || [])].slice(0, 8) };
    });
    setFailedDraft(sending);
  }

  const regenerate = useCallback(async () => {
    if (requestRef.current) return false;
    const before = historyRef.current || [];
    const at = before.map((turn) => turn.role).lastIndexOf("user");
    if (at < 0 || before[at].guarded || before[at].attachments?.length) return false;
    const trimmed = before.slice(0, at);
    commitHistory(trimmed);
    setGuidance(null);
    const ok = await ask(before[at].content, []);
    if (!ok && historyRef.current === trimmed) commitHistory(before);
    return ok;
  }, [ask, commitHistory]);

  const endViva = useCallback(() => vivaAccess.current.set(null), []);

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
    capabilities: aiAccess?.capabilities || {},
    info,
    viva,
    endViva,
    regenerate,
    guidance,
    ask,
    draft,
    shareQuestionNotes,
    setShareQuestionNotes,
    retryDraft: !!error && failedDraft === draft && !isEmptyDraft(draft),
    setDraft,
    submitDraft,
    cancelResponse,
    composerKey: sessionKey,
    resetSession,
    canUndo,
    undoNavigation: onUndoNavigation,
  };
}
