/**
 * Speech-to-text for the Mentor composer, built on the Web Speech API (webkitSpeechRecognition on Safari).
 * - start() must run inside the tap handler (iOS Safari requires a user gesture).
 * - Interim text is streamed while you speak, and recognition restarts after a pause until you stop it.
 * - Stops by itself after repeated silence so the phone does not chime forever.
 */

const PREFS_KEY = "algolingo_mentor_voice_v1";

export const VOICE_LANGS = [
  { id: "en-IN", label: "English (India)", short: "EN-IN" },
  { id: "en-US", label: "English (US)", short: "EN-US" },
  { id: "hi-IN", label: "Hindi", short: "HI" },
  { id: "de-DE", label: "German", short: "DE" },
];

export function loadVoicePrefs() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PREFS_KEY) || "{}");
    return {
      lang: VOICE_LANGS.some((item) => item.id === saved.lang) ? saved.lang : "en-IN",
      autoSend: saved.autoSend === true,
    };
  } catch {
    return { lang: "en-IN", autoSend: false };
  }
}

export function saveVoicePrefs(prefs) {
  try { window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
}

export function speechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export const isIOS = () => typeof navigator !== "undefined"
  && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

export function voiceErrorMessage(code, langLabel = "this language") {
  switch (code) {
    case "not-allowed":
      return "Microphone is blocked for this site. Allow it in your browser settings, then tap the microphone again.";
    case "service-not-allowed":
      return isIOS()
        ? "Dictation is off. Turn on Dictation in Settings, General, Keyboard, or use the microphone key on your keyboard."
        : "Dictation isn't allowed here. Use your keyboard's microphone key or type your message.";
    case "no-speech":
      return "I didn't hear anything. Tap the microphone and speak.";
    case "audio-capture":
      return "No microphone was found. Check that one is connected and not in use by another app.";
    case "network":
      return "Dictation needs an internet connection. Check your connection and try again.";
    case "language-not-supported":
      return `This browser can't dictate in ${langLabel}. Pick another language.`;
    case "unsupported":
      return "Dictation isn't supported in this browser. Use Safari or Chrome, or your keyboard's microphone key.";
    default:
      return "Dictation stopped. Tap the microphone to try again.";
  }
}

/**
 * Creates a controller. Callbacks:
 *   onState(state)  "starting" | "listening" | "hearing" | "stopping" | "idle"
 *   onText({ committed, interim })  full dictated text so far (final + interim, trimmed)
 *   onError(code)
 *   onDone({ text, cancelled, error })  fired once when recognition has fully ended
 */
export function createDictation({ lang, onState, onText, onError, onDone }) {
  const Ctor = speechRecognitionCtor();
  if (!Ctor) return null;

  let recognition = null;
  let wantMore = true; // restart on end while the learner has not stopped it
  let cancelled = false;
  let finished = false;
  let committed = ""; // finals from earlier recognition sessions
  let sessionFinal = "";
  let interim = "";
  let sawSpeechThisSession = false;
  let silentSessions = 0;
  let lastError = "";
  let hearingTimer = 0;
  let startedAt = 0;
  let quickRestarts = 0;

  const join = (...parts) => parts.map((part) => part.trim()).filter(Boolean).join(" ");
  const fullText = () => join(committed, sessionFinal, interim);
  const emit = () => onText?.({ text: fullText(), final: join(committed, sessionFinal), interim: interim.trim() });

  function finish() {
    if (finished) return;
    finished = true;
    window.clearTimeout(hearingTimer);
    onState?.("idle");
    onDone?.({ text: cancelled ? "" : join(committed, sessionFinal, interim), cancelled, error: lastError });
  }

  function begin() {
    recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    sessionFinal = "";
    interim = "";
    sawSpeechThisSession = false;
    startedAt = Date.now();
    const current = recognition;

    current.onaudiostart = () => { if (recognition === current) onState?.("listening"); };
    const hear = () => {
      if (recognition !== current) return;
      sawSpeechThisSession = true;
      onState?.("hearing");
      window.clearTimeout(hearingTimer);
      hearingTimer = window.setTimeout(() => { if (recognition === current && wantMore) onState?.("listening"); }, 1100);
    };
    current.onspeechstart = hear;
    current.onresult = (event) => {
      if (recognition !== current) return;
      let nextFinal = "";
      let nextInterim = "";
      // Rebuild from the whole result list each time. Some browsers repeat earlier results otherwise.
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript || "";
        if (result.isFinal) nextFinal += `${text} `; else nextInterim += `${text} `;
      }
      sessionFinal = nextFinal;
      interim = nextInterim;
      hear();
      emit();
    };
    current.onerror = (event) => {
      if (recognition !== current) return;
      const code = event.error || "unknown";
      if (code === "aborted") return;
      if (code === "no-speech") { lastError = lastError || ""; return; } // handled in onend
      lastError = code;
      wantMore = false;
      onError?.(code);
    };
    current.onend = () => {
      if (recognition !== current) return;
      window.clearTimeout(hearingTimer);
      // Move whatever this session heard into the committed text.
      committed = join(committed, sessionFinal, interim);
      sessionFinal = "";
      interim = "";
      emit();
      if (!wantMore || cancelled) { recognition = null; finish(); return; }
      silentSessions = sawSpeechThisSession ? 0 : silentSessions + 1;
      quickRestarts = Date.now() - startedAt < 1500 ? quickRestarts + 1 : 0;
      if (silentSessions >= 2 || quickRestarts >= 3) {
        recognition = null;
        if (!committed) { lastError = "no-speech"; onError?.("no-speech"); }
        finish();
        return;
      }
      try {
        begin();
        recognition.start();
        onState?.("starting");
      } catch {
        recognition = null;
        finish();
      }
    };
    return current;
  }

  return {
    start() {
      begin();
      onState?.("starting");
      recognition.start(); // throws if the browser refuses; the caller reports it
    },
    /** Finish: wait for the last result, then onDone with the text. */
    stop() {
      wantMore = false;
      onState?.("stopping");
      if (!recognition) { finish(); return; }
      try { recognition.stop(); } catch { finish(); }
    },
    /** Throw the dictated text away. */
    cancel() {
      cancelled = true;
      wantMore = false;
      const active = recognition;
      recognition = null;
      if (active) {
        active.onresult = active.onerror = active.onend = active.onaudiostart = active.onspeechstart = null;
        try { active.abort(); } catch {}
      }
      finish();
    },
  };
}
