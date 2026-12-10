import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ImagePlus, Mic, Send, Square, X } from "lucide-react";

const MAX_IMAGE_BYTES = 600 * 1024;
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const ALLOWED_IMAGES = /\.(png|jpe?g|webp|gif|heic|heif|avif|bmp)$/i;
const buttonClass = "inline-grid h-11 min-w-11 place-items-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)] disabled:opacity-50";

async function prepareImage(file) {
  if (!/^image\/(png|jpeg|webp|gif|heic|heif|avif|bmp)$/i.test(file.type) && (file.type || !ALLOWED_IMAGES.test(file.name))) {
    throw new Error("Choose a photo or screenshot, such as a JPEG, PNG, or WebP.");
  }
  if (file.size > MAX_SOURCE_BYTES) throw new Error("Choose an image smaller than 20 MB.");

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    const maxSide = Math.max(image.naturalWidth, image.naturalHeight);
    if (!maxSide) throw new Error("This image is empty.");

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("This browser couldn't prepare the image.");

    for (const side of [1600, 1200, 900, 640]) {
      const scale = Math.min(1, side / maxSide);
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const formats = file.type === "image/png" && side === 1600 ? ["image/png", "image/jpeg"] : ["image/jpeg"];
      for (const format of formats) {
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, format, 0.86));
        if (!blob?.size || blob.size > MAX_IMAGE_BYTES) continue;
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        return { name: file.name || "Pasted image", dataUrl };
      }
    }
    throw new Error("This image is too large. Try a smaller photo or screenshot.");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

const voiceErrors = {
  "not-allowed": "Microphone access was denied. Allow it in your browser settings or type your message.",
  "service-not-allowed": "Dictation is unavailable here. Use your keyboard’s microphone or type your message.",
  "no-speech": "No speech detected. Tap the microphone to try again.",
  "audio-capture": "No microphone was available. Check your microphone or type your message.",
  network: "Dictation couldn't connect. Try again or type your message.",
};

function abortRecognition(active) {
  if (!active) return;
  active.onresult = active.onerror = active.onend = null;
  try { active.abort(); } catch {}
}

export function MentorComposer({ engine, disabled = false }) {
  const { draft, setDraft, loading, retryDraft } = engine;
  const [dictation, setDictation] = useState("idle");
  const [preparing, setPreparing] = useState(false);
  const [notice, setNotice] = useState("");
  const fileInput = useRef(null);
  const textarea = useRef(null);
  const recognition = useRef(null);
  const finishDictation = useRef(null);
  const imageRequest = useRef(0);
  const busy = loading || preparing || dictation !== "idle";
  const canAttach = !disabled && engine.imageInputEnabled;
  const canSend = !disabled && !busy && (draft.image ? canAttach : Boolean(draft.text.trim()));

  function cancelDictation() {
    const active = recognition.current;
    if (!active) return;
    recognition.current = null;
    finishDictation.current = null;
    abortRecognition(active);
    setDictation("idle");
  }

  useEffect(() => {
    const stopInBackground = () => {
      if (document.hidden) {
        finishDictation.current?.();
        cancelDictation();
      }
    };
    document.addEventListener("visibilitychange", stopInBackground);
    return () => {
      document.removeEventListener("visibilitychange", stopInBackground);
      imageRequest.current += 1;
      const active = recognition.current;
      recognition.current = null;
      finishDictation.current?.();
      finishDictation.current = null;
      abortRecognition(active);
    };
  }, []);

  useEffect(() => {
    if (disabled || loading) cancelDictation();
  }, [disabled, loading]);

  useLayoutEffect(() => {
    const field = textarea.current;
    field.style.height = "0px";
    field.style.height = `${Math.min(field.scrollHeight, 110)}px`;
  }, [draft.text]);

  async function attach(file) {
    if (!file || !canAttach || loading) return;
    const request = ++imageRequest.current;
    setNotice("");
    setPreparing(true);
    try {
      const image = await prepareImage(file);
      if (imageRequest.current === request) setDraft((current) => ({ ...current, image }));
    } catch (err) {
      if (imageRequest.current === request) {
        setNotice(err instanceof DOMException || !(err instanceof Error)
          ? "This image couldn't be opened. Try a JPEG or PNG."
          : err.message);
      }
    } finally {
      if (imageRequest.current === request) setPreparing(false);
    }
  }

  function toggleDictation() {
    setNotice("");
    if (recognition.current) {
      if (dictation !== "stopping") {
        setDictation("stopping");
        try { recognition.current.stop(); } catch { cancelDictation(); }
      }
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setNotice("Dictation is unavailable here. Use your keyboard’s microphone or type your message.");
      return;
    }

    engine.stopSpeech();
    let active;
    try {
      active = new SpeechRecognition();
      active.lang = navigator.language || "en-US";
      active.continuous = false;
      active.interimResults = false;
      let transcript = "";
      let failed = false;
      const caret = textarea.current.selectionEnd;
      const startText = draft.text;
      recognition.current = active;
      finishDictation.current = () => {
        const words = transcript.trim();
        if (!words) return;
        transcript = "";
        setDraft((current) => {
          const offset = current.text === startText ? caret : current.text.length;
          const before = current.text.slice(0, offset);
          const after = current.text.slice(offset);
          const leftSpace = before && !/\s$/.test(before) ? " " : "";
          const rightSpace = after && !/^\s/.test(after) ? " " : "";
          return { ...current, text: `${before}${leftSpace}${words}${rightSpace}${after}`.slice(0, 8000) };
        });
      };
      active.onresult = (event) => {
        if (recognition.current !== active) return;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) transcript += ` ${event.results[i][0].transcript}`;
        }
      };
      active.onerror = (event) => {
        if (recognition.current !== active) return;
        failed = true;
        setNotice(voiceErrors[event.error] || "Dictation stopped. Tap the microphone to try again.");
      };
      active.onend = () => {
        if (recognition.current !== active) return;
        recognition.current = null;
        setDictation("idle");
        if (transcript.trim()) {
          finishDictation.current?.();
        } else if (!failed) {
          setNotice(voiceErrors["no-speech"]);
        }
        finishDictation.current = null;
      };
      active.start();
      setDictation("listening");
    } catch {
      if (recognition.current === active) recognition.current = null;
      finishDictation.current = null;
      setDictation("idle");
      setNotice("Couldn't start dictation. Try again or use your keyboard’s microphone.");
    }
  }

  function send() {
    if (!canSend) return;
    setNotice("");
    void engine.submitDraft();
  }

  return (
    <div
      className="space-y-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2 shadow-sm focus-within:border-[var(--border-strong)]"
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
      }}
      onDrop={(event) => {
        if (!event.dataTransfer.files.length) return;
        event.preventDefault();
        void attach(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/heic,image/heif,image/bmp,.heic,.heif"
        aria-label="Choose an image"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void attach(file);
        }}
      />

      {draft.image && (
        <div className="flex w-fit max-w-full items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] py-0.5 pl-1.5">
          <img src={draft.image.dataUrl} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover" />
          <span className="min-w-0 break-all text-xs text-[var(--text-main)]" title={draft.image.name}>{draft.image.name}</span>
          <button
            type="button"
            aria-label="Remove image"
            disabled={loading}
            className={`${buttonClass} shrink-0`}
            onClick={() => {
              imageRequest.current += 1;
              setPreparing(false);
              setNotice("");
              setDraft((current) => ({ ...current, image: null }));
            }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <textarea
        ref={textarea}
        aria-label="Message Mentor"
        placeholder={draft.image ? "What would you like to know about this image?" : "Message Mentor…"}
        value={draft.text}
        rows={1}
        maxLength={8000}
        readOnly={loading}
        className="block min-h-10 w-full resize-none rounded-lg bg-transparent px-2 py-2 text-base leading-6 text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)]"
        onChange={(event) => {
          const text = event.target.value;
          setDraft((current) => ({ ...current, text }));
        }}
        onPaste={(event) => {
          const image = Array.from(event.clipboardData.files).find((file) => file.type.startsWith("image/"));
          if (image) {
            event.preventDefault();
            void attach(image);
          }
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
          event.preventDefault();
          event.stopPropagation();
          send();
        }}
      />

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          className={buttonClass}
          title={draft.image ? "Replace image" : "Add image"}
          aria-label={draft.image ? "Replace image" : "Add image"}
          disabled={!canAttach || loading || preparing}
          onClick={() => fileInput.current?.click()}
        >
          <ImagePlus size={19} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${buttonClass} ${dictation !== "idle" ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]" : ""}`}
          title={dictation === "idle" ? "Dictate" : "Stop dictation"}
          aria-label={dictation === "idle" ? "Dictate" : "Stop dictation"}
          disabled={disabled || loading || dictation === "stopping"}
          onClick={toggleDictation}
        >
          {dictation === "idle" ? <Mic size={18} aria-hidden="true" /> : <Square size={15} aria-hidden="true" />}
        </button>
        {dictation !== "idle" && (
          <button type="button" onClick={cancelDictation} className="min-h-11 px-2 text-xs text-[var(--text-secondary)]">
            Cancel
          </button>
        )}
        <div className="flex-1" />
        <button
          type="button"
          aria-label={loading ? "Stop response" : retryDraft ? "Retry message" : "Send to Mentor"}
          disabled={!loading && !canSend}
          onClick={loading ? engine.cancelResponse : send}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[var(--cta-bg)] px-3 text-sm font-medium text-[var(--cta-text)] disabled:opacity-40"
        >
          {loading ? <Square size={15} aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
          {loading ? "Stop" : retryDraft ? "Retry" : "Send"}
        </button>
      </div>

      {engine.shareQuestionNotes && draft.text.trim() && (
        <label className="flex min-h-8 items-center gap-2 px-2 text-xs text-[var(--text-secondary)]">
          <input type="checkbox" checked={!!draft.skipQuestionNote} disabled={loading} onChange={(event) => {
            const skipQuestionNote = event.target.checked;
            setDraft((current) => ({ ...current, skipQuestionNote }));
          }} />
          Keep this question out of course review
        </label>
      )}

      <div role="status" className={preparing || dictation !== "idle" || notice || draft.image ? "px-2 pb-1 text-xs leading-5 text-[var(--text-secondary)]" : "sr-only"}>
        {notice || (preparing ? "Preparing image…" : dictation === "listening" ? "Listening… Your browser turns speech into text." : dictation === "stopping" ? "Finishing dictation…" : draft.image ? (canAttach ? "The image goes to Mentor’s AI provider when you send." : "Image input is unavailable. Remove the image to send a text message.") : "")}
      </div>
    </div>
  );
}
