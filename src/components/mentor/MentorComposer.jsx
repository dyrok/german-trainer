import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Camera, FileText, ImagePlus, Languages, Loader2, Mic, Paperclip, Send, Sparkles, Square, X,
} from "lucide-react";
import {
  FILE_ACCEPT, classifyFile, formatBytes, mediaLimits, prepareImage, preparePdf, prepareTextFile,
} from "../../utils/mentorMedia.js";
import {
  VOICE_LANGS, createDictation, loadVoicePrefs, saveVoicePrefs, speechRecognitionCtor, voiceErrorMessage,
} from "../../utils/mentorVoice.js";
import { MENTOR_SKILLS, matchSkills } from "./mentorSkills.js";

const MAX_TEXT = 8000;
const iconButton = "mentor-tool";
const isTouchDevice = () => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
let attachmentCounter = 0;

function Meter({ state }) {
  return (
    <span className="mentor-meter" data-state={state} aria-hidden="true">
      <i /><i /><i /><i /><i />
    </span>
  );
}

function AttachmentChip({ item, onRemove, disabled }) {
  const preparing = item.status === "preparing";
  const detail = preparing
    ? item.progress != null ? `Reading page ${item.progress.done + 1} of ${item.progress.total}…` : "Preparing…"
    : item.kind === "image" ? formatBytes(item.bytes || 0)
      : item.truncated ? `Trimmed to ${item.chars.toLocaleString()} chars` : `${item.chars.toLocaleString()} chars`;
  return (
    <li className="mentor-chip-attachment" data-status={item.status}>
      {item.kind === "image" && item.thumb
        ? <img src={item.thumb} alt="" className="mentor-thumb" />
        : <span className="mentor-thumb mentor-thumb-file" aria-hidden="true">{preparing ? <Loader2 size={18} className="mentor-spin" /> : <FileText size={18} />}</span>}
      {preparing && item.kind === "image" && <Loader2 size={16} className="mentor-spin mentor-thumb-spinner" aria-hidden="true" />}
      <span className="mentor-chip-text">
        <span className="mentor-chip-name" title={item.name}>{item.name}</span>
        <span className="mentor-chip-detail">{detail}</span>
      </span>
      <button type="button" className="mentor-chip-remove" aria-label={`Remove ${item.name}`} disabled={disabled} onClick={() => onRemove(item.id)}>
        <X size={16} aria-hidden="true" />
      </button>
    </li>
  );
}

export function MentorComposer({ engine, disabled = false, subject = "" }) {
  const { draft, setDraft, loading, retryDraft } = engine;
  const limits = useMemo(() => mediaLimits(engine.capabilities), [engine.capabilities]);
  const attachments = draft.attachments || [];
  const images = attachments.filter((item) => item.kind === "image");
  const files = attachments.filter((item) => item.kind === "text");
  const preparing = attachments.some((item) => item.status === "preparing");
  const ready = attachments.filter((item) => item.status === "ready");

  const [notice, setNotice] = useState("");
  const [menu, setMenu] = useState(null); // null | "attach" | "skills" | "voice"
  const [voice, setVoice] = useState(loadVoicePrefs);
  const [dictation, setDictation] = useState("idle"); // idle | starting | listening | hearing | stopping
  const [dragging, setDragging] = useState(false);
  const [autoSend, setAutoSend] = useState(false);
  const [skillIndex, setSkillIndex] = useState(0);
  const textarea = useRef(null);
  const photoInput = useRef(null);
  const cameraInput = useRef(null);
  const fileInput = useRef(null);
  const dictationRef = useRef(null);
  const dictationBase = useRef({ before: "", after: "" });
  const attachmentsRef = useRef(attachments);
  attachmentsRef.current = attachments;
  const draftRef = useRef(draft);
  draftRef.current = draft;

  const dictating = dictation !== "idle";
  const speechSupported = Boolean(speechRecognitionCtor());
  const langInfo = VOICE_LANGS.find((item) => item.id === voice.lang) || VOICE_LANGS[0];
  const canAttach = !disabled && engine.imageInputEnabled;
  const slash = /^\/(\w*)$/.exec(draft.text);
  const skillMenuOpen = !disabled && !dictating && (menu === "skills" || Boolean(slash));
  const skillList = useMemo(() => matchSkills(slash ? slash[1] : "", subject), [slash?.[1], subject]);
  const hasContent = Boolean(draft.text.trim()) || ready.length > 0;
  const slashPicking = Boolean(slash) && skillList.length > 0;
  const canSend = !disabled && !loading && !preparing && hasContent && !slashPicking;
  const touch = isTouchDevice();

  /* ───────── layout ───────── */
  useLayoutEffect(() => {
    const field = textarea.current;
    if (!field) return;
    field.style.height = "0px";
    field.style.height = `${Math.min(field.scrollHeight, 132)}px`;
  }, [draft.text]);

  useEffect(() => { setSkillIndex(0); }, [slash?.[1]]);

  /* ───────── attachments ───────── */
  function patchAttachment(id, patch) {
    setDraft((current) => ({
      ...current,
      attachments: (current.attachments || []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function dropAttachment(id) {
    setDraft((current) => ({ ...current, attachments: (current.attachments || []).filter((item) => item.id !== id) }));
  }

  function removeAttachment(id) {
    setNotice("");
    dropAttachment(id);
  }

  async function addFiles(list) {
    const incoming = Array.from(list || []);
    if (!incoming.length || disabled || loading) return;
    if (!engine.imageInputEnabled) {
      setNotice("Attachments aren't available for this account yet.");
      return;
    }
    setNotice("");
    setMenu(null);
    const problems = [];
    const current = attachmentsRef.current;
    let imageCount = current.filter((item) => item.kind === "image").length;
    let fileCount = current.filter((item) => item.kind === "text").length;
    // Characters already used by files that are ready; each new file gets what is left when its turn comes.
    let charsUsed = current.filter((item) => item.kind === "text").reduce((sum, item) => sum + (item.chars || 0), 0);
    // Every image gets an equal share so any mix of up to maxImages stays under the total.
    const perImage = Math.min(limits.imageBytes, Math.floor(limits.totalImageBytes / Math.max(1, limits.maxImages)));
    const jobs = [];

    for (const file of incoming) {
      const kind = classifyFile(file);
      const label = file.name || "Pasted image";
      if (!kind) { problems.push(`${label}: not supported. Use a photo, screenshot, PDF, or a text or code file.`); continue; }
      if (kind === "image") {
        if (imageCount >= limits.maxImages) { problems.push(`You can attach up to ${limits.maxImages} image${limits.maxImages > 1 ? "s" : ""} per message.`); continue; }
        imageCount += 1;
        jobs.push({ kind, file, id: `a${++attachmentCounter}` });
      } else {
        if (limits.maxFiles === 0) { problems.push("File attachments aren't available yet. Try again in a few minutes."); continue; }
        if (fileCount >= limits.maxFiles) { problems.push(`You can attach up to ${limits.maxFiles} files per message.`); continue; }
        fileCount += 1;
        jobs.push({ kind, file, id: `a${++attachmentCounter}` });
      }
    }
    // The same limit message once, not once per extra file.
    const unique = [...new Set(problems)];

    if (jobs.length) {
      setDraft((state) => ({
        ...state,
        attachments: [
          ...(state.attachments || []),
          ...jobs.map((job) => ({
            id: job.id, kind: job.kind === "image" ? "image" : "text", name: job.file.name || "Pasted image",
            status: "preparing", progress: null,
          })),
        ],
      }));
    }
    const failures = [...unique];

    for (const job of jobs) {
      const label = job.file.name || "Pasted image";
      try {
        let result;
        if (job.kind === "image") {
          result = await prepareImage(job.file, { maxBytes: perImage });
        } else {
          const room = Math.min(limits.fileChars, limits.totalFileChars - charsUsed);
          if (room < 300) throw new Error("There is already a lot of text attached. Remove a file first.");
          if (job.kind === "pdf") {
            result = await preparePdf(job.file, {
              maxChars: room,
              onProgress: (done, total) => patchAttachment(job.id, { progress: { done, total } }),
            });
          } else result = await prepareTextFile(job.file, { maxChars: room });
          charsUsed += result.chars || 0;
        }
        patchAttachment(job.id, { ...result, status: "ready", progress: null });
        if (result.truncated) failures.push(`${label} is long, so only the first ${result.chars.toLocaleString()} characters will be sent.`);
      } catch (err) {
        dropAttachment(job.id);
        const message = err instanceof Error && err.message ? err.message : "This file couldn't be read.";
        failures.push(`${label}: ${message}`);
      }
      setNotice(failures.join("\n"));
    }
    if (!jobs.length) setNotice(failures.join("\n"));
  }

  /* ───────── dictation ───────── */
  function insertDictated(words) {
    const { before, after } = dictationBase.current;
    const left = before && words && !/\s$/.test(before) ? " " : "";
    const right = after && words && !/^\s/.test(after) ? " " : "";
    setDraft((current) => ({ ...current, text: `${before}${left}${words}${right}${after}`.slice(0, MAX_TEXT) }));
  }

  function startDictation() {
    setNotice("");
    setMenu(null);
    if (!speechRecognitionCtor()) { setNotice(voiceErrorMessage("unsupported")); return; }
    engine.stopSpeech();
    const field = textarea.current;
    const text = draftRef.current.text;
    const caret = field && typeof field.selectionEnd === "number" ? Math.min(field.selectionEnd, text.length) : text.length;
    dictationBase.current = { before: text.slice(0, caret), after: text.slice(caret) };
    const controller = createDictation({
      lang: voice.lang,
      onState: (state) => setDictation(state),
      onText: ({ text: words }) => insertDictated(words),
      onError: (code) => setNotice(voiceErrorMessage(code, langInfo.label)),
      onDone: ({ text: words, cancelled, error }) => {
        dictationRef.current = null;
        setDictation("idle");
        if (cancelled) { insertDictated(""); return; }
        insertDictated(words);
        if (words && !error && autoSendRef.current) setAutoSend(true);
        autoSendRef.current = voiceRef.current.autoSend;
      },
    });
    if (!controller) { setNotice(voiceErrorMessage("unsupported")); return; }
    dictationRef.current = controller;
    try {
      controller.start();
    } catch {
      dictationRef.current = null;
      setDictation("idle");
      setNotice(voiceErrorMessage("service-not-allowed"));
    }
  }

  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const autoSendRef = useRef(voice.autoSend);
  useEffect(() => { autoSendRef.current = voice.autoSend; }, [voice.autoSend]);

  function toggleDictation() {
    if (dictationRef.current) {
      if (dictation !== "stopping") dictationRef.current.stop();
      return;
    }
    startDictation();
  }

  function cancelDictation() {
    autoSendRef.current = false;
    dictationRef.current?.cancel();
    autoSendRef.current = voiceRef.current.autoSend;
  }

  function updateVoice(patch) {
    const next = { ...voice, ...patch };
    setVoice(next);
    saveVoicePrefs(next);
  }

  useEffect(() => {
    const onHide = () => { if (document.hidden) dictationRef.current?.stop(); };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      autoSendRef.current = false;
      dictationRef.current?.cancel();
    };
  }, []);

  useEffect(() => {
    if (disabled || loading) { autoSendRef.current = false; dictationRef.current?.cancel(); autoSendRef.current = voiceRef.current.autoSend; }
  }, [disabled, loading]);

  // Send after dictation ends when the learner asked for that.
  useEffect(() => {
    if (!autoSend || dictation !== "idle") return;
    setAutoSend(false);
    if (canSend) send();
  }, [autoSend, dictation, canSend]);

  /* ───────── sending and skills ───────── */
  function send() {
    if (dictationRef.current) {
      // Finish dictation first, then send the finished text.
      autoSendRef.current = true;
      if (dictation !== "stopping") dictationRef.current.stop();
      return;
    }
    if (!canSend) return;
    setNotice("");
    setMenu(null);
    void engine.submitDraft();
    if (touch) textarea.current?.blur();
    else textarea.current?.focus();
  }

  function focusEnd() {
    const field = textarea.current;
    if (!field) return;
    field.focus();
    const end = field.value.length;
    try { field.setSelectionRange(end, end); } catch {}
  }

  function useSkill(skill) {
    setMenu(null);
    const clearSlash = () => setDraft((current) => (/^\/\w*$/.test(current.text) ? { ...current, text: "" } : current));
    if (skill.kind === "send") {
      clearSlash();
      void engine.ask(skill.prompt);
      return;
    }
    if (skill.kind === "dictate") { clearSlash(); startDictation(); return; }
    setDraft((current) => {
      const base = /^\/\w*$/.test(current.text) ? "" : current.text;
      return { ...current, text: (base ? `${base}\n${skill.prompt}` : skill.prompt).slice(0, MAX_TEXT) };
    });
    if (skill.kind === "image") window.setTimeout(() => photoInput.current?.click(), 0);
    else if (skill.kind === "file") window.setTimeout(() => fileInput.current?.click(), 0);
    else window.setTimeout(focusEnd, 0);
  }

  // Close pop-up panels when Mentor asks (Escape), and let the empty chat start a skill.
  const shell = useRef(null);
  const useSkillRef = useRef(useSkill);
  useSkillRef.current = useSkill;
  useEffect(() => {
    const node = shell.current;
    const close = () => setMenu(null);
    const onSkill = (event) => {
      const skill = MENTOR_SKILLS.find((item) => item.id === event.detail?.id);
      if (skill && node?.isConnected) useSkillRef.current(skill);
    };
    node?.addEventListener("mentor:close-menu", close);
    window.addEventListener("mentor:use-skill", onSkill);
    return () => {
      node?.removeEventListener("mentor:close-menu", close);
      window.removeEventListener("mentor:use-skill", onSkill);
    };
  }, []);

  const placeholder = engine.viva
    ? "Type or say your answer…"
    : images.length ? "Ask about these images…"
    : files.length ? "What should I do with this file?"
    : "Message Mentor… or type / for skills";

  const statusText = notice
    || (preparing ? "Getting your attachments ready…" : "")
    || (dictation === "starting" ? "Starting the microphone…" : "")
    || (dictation === "stopping" ? "Finishing…" : "")
    || (!speechSupported && dictating ? "" : "")
    || (ready.length ? (canAttach ? "Attachments are sent to the AI when you send." : "Attachments are unavailable. Remove them to send a text message.") : "");

  return (
    <div
      ref={shell}
      data-composer-menu={menu || skillMenuOpen ? "" : undefined}
      className="mentor-composer"
      data-dragging={dragging || undefined}
      onDragOver={(event) => {
        if (!event.dataTransfer?.types?.includes("Files")) return;
        event.preventDefault();
        if (!dragging) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={(event) => {
        setDragging(false);
        if (!event.dataTransfer?.files?.length) return;
        event.preventDefault();
        void addFiles(event.dataTransfer.files);
      }}
    >
      <input ref={photoInput} type="file" accept="image/*" multiple aria-label="Choose photos or screenshots" className="hidden"
        onChange={(event) => { const picked = event.target.files; void addFiles(picked); event.target.value = ""; }} />
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" aria-label="Take a photo" className="hidden"
        onChange={(event) => { const picked = event.target.files; void addFiles(picked); event.target.value = ""; }} />
      <input ref={fileInput} type="file" accept={FILE_ACCEPT} multiple aria-label="Choose text, code or PDF files" className="hidden"
        onChange={(event) => { const picked = event.target.files; void addFiles(picked); event.target.value = ""; }} />

      {dragging && <div className="mentor-drop" aria-hidden="true">Drop images or files to attach</div>}

      {engine.viva && (
        <div className="mentor-viva-bar">
          <span><b>Viva</b> · question {engine.viva.number} of {engine.viva.of}</span>
          <button type="button" onClick={engine.endViva}>End viva</button>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="mentor-tray">
          <ul aria-label="Attachments">
            {attachments.map((item) => <AttachmentChip key={item.id} item={item} onRemove={removeAttachment} disabled={loading} />)}
          </ul>
          <p className="mentor-tray-count">Images {images.length}/{limits.maxImages}{limits.maxFiles ? ` · Files ${files.length}/${limits.maxFiles}` : ""}</p>
        </div>
      )}

      {dictating && (
        <div className="mentor-listening" role="status">
          <Meter state={dictation === "hearing" ? "hearing" : dictation === "listening" ? "listening" : "idle"} />
          <span>
            {dictation === "hearing" ? "Hearing you" : dictation === "stopping" ? "Finishing" : dictation === "starting" ? "Starting" : "Listening"}
            <span className="mentor-listening-lang"> · {langInfo.label}</span>
          </span>
          <button type="button" onClick={cancelDictation}>Cancel</button>
        </div>
      )}

      <textarea
        ref={textarea}
        aria-label="Message Mentor"
        placeholder={dictating ? "Speak now…" : placeholder}
        value={draft.text}
        rows={1}
        maxLength={MAX_TEXT}
        readOnly={dictating}
        enterKeyHint="send"
        autoCapitalize="sentences"
        className="mentor-input"
        onFocus={() => setMenu(null)}
        onChange={(event) => {
          const text = event.target.value;
          setDraft((current) => ({ ...current, text }));
        }}
        onPaste={(event) => {
          const pasted = Array.from(event.clipboardData?.files || []);
          if (pasted.length) {
            event.preventDefault();
            void addFiles(pasted);
          }
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (skillMenuOpen && skillList.length && slash) {
            if (event.key === "ArrowDown") { event.preventDefault(); setSkillIndex((i) => (i + 1) % skillList.length); return; }
            if (event.key === "ArrowUp") { event.preventDefault(); setSkillIndex((i) => (i - 1 + skillList.length) % skillList.length); return; }
            if (event.key === "Enter" || event.key === "Tab") { event.preventDefault(); event.stopPropagation(); useSkill(skillList[skillIndex] || skillList[0]); return; }
          }
          if (event.key !== "Enter" || event.shiftKey) return;
          if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
          event.preventDefault();
          event.stopPropagation();
          send();
        }}
      />

      {draft.text.length > MAX_TEXT - 1000 && (
        <p className="mentor-counter" role="status">{draft.text.length.toLocaleString()} / {MAX_TEXT.toLocaleString()} characters</p>
      )}

      {menu === "attach" && !skillMenuOpen && (
        <div className="mentor-menu" role="group" aria-label="Attach">
          <button type="button" disabled={!canAttach || images.length >= limits.maxImages} onClick={() => photoInput.current?.click()}>
            <ImagePlus size={18} aria-hidden="true" />
            <span><b>Photos or screenshots</b><small>Up to {limits.maxImages}. Pick several at once.</small></span>
          </button>
          {touch && (
            <button type="button" disabled={!canAttach || images.length >= limits.maxImages} onClick={() => cameraInput.current?.click()}>
              <Camera size={18} aria-hidden="true" />
              <span><b>Take a photo</b><small>Use the camera for a page or board.</small></span>
            </button>
          )}
          <button type="button" disabled={!canAttach || limits.maxFiles === 0 || files.length >= limits.maxFiles} onClick={() => fileInput.current?.click()}>
            <FileText size={18} aria-hidden="true" />
            <span><b>Text, code or PDF</b><small>.txt .md .py .cpp .c .h .java .js .json .csv .pdf</small></span>
          </button>
          {!canAttach && <p className="mentor-menu-note">Attachments aren’t available for this account yet.</p>}
        </div>
      )}

      {skillMenuOpen && (
        <div className="mentor-menu mentor-skills" role="listbox" aria-label="What Mentor can do">
          {skillList.length === 0 && <p className="mentor-menu-note">No skill starts with that. Keep typing to ask normally.</p>}
          {skillList.map((skill, index) => {
            const Icon = skill.icon;
            return (
              <button
                type="button" role="option" key={skill.id}
                aria-selected={slash ? index === skillIndex : undefined}
                data-active={slash && index === skillIndex ? "" : undefined}
                onClick={() => useSkill(skill)}
              >
                <Icon size={18} aria-hidden="true" />
                <span><b>{skill.title} <small className="mentor-slash">/{skill.slash}</small></b><small>{skill.hint}</small></span>
              </button>
            );
          })}
        </div>
      )}

      {menu === "voice" && !skillMenuOpen && (
        <div className="mentor-menu" role="group" aria-label="Voice settings">
          <fieldset>
            <legend>Speak in</legend>
            {VOICE_LANGS.map((item) => (
              <label key={item.id}>
                <input type="radio" name="mentor-voice-lang" checked={voice.lang === item.id} onChange={() => updateVoice({ lang: item.id })} />
                {item.label}
              </label>
            ))}
          </fieldset>
          <label className="mentor-voice-auto">
            <input type="checkbox" checked={voice.autoSend} onChange={(event) => updateVoice({ autoSend: event.target.checked })} />
            <span>Send when I stop talking<small>Tap the microphone again to stop and send.</small></span>
          </label>
          {!speechSupported && <p className="mentor-menu-note">{voiceErrorMessage("unsupported")}</p>}
        </div>
      )}

      <div className="mentor-toolbar">
        <button
          type="button" className={iconButton} aria-label="Attach photos or files" aria-expanded={menu === "attach"}
          title="Attach photos or files" disabled={disabled || loading || dictating}
          onClick={() => { setNotice(""); setMenu((value) => (value === "attach" ? null : "attach")); }}
        >
          <Paperclip size={19} strokeWidth={1.8} aria-hidden="true" />
          {attachments.length > 0 && <span className="mentor-badge" aria-hidden="true">{attachments.length}</span>}
        </button>

        <button
          type="button" className={`${iconButton} mentor-mic`} data-on={dictating || undefined}
          aria-label={dictating ? "Stop dictation" : "Dictate"} aria-pressed={dictating}
          title={dictating ? "Stop dictation" : speechSupported ? "Dictate" : "Dictation isn't supported in this browser"}
          aria-disabled={!speechSupported || undefined} disabled={disabled || loading || dictation === "stopping"}
          onMouseDown={(event) => event.preventDefault()}
          onClick={toggleDictation}
        >
          {dictating ? <Square size={15} aria-hidden="true" /> : <Mic size={19} strokeWidth={1.8} aria-hidden="true" />}
        </button>

        <button
          type="button" className={`${iconButton} mentor-lang`} aria-label={`Voice settings, ${langInfo.label}`} aria-expanded={menu === "voice"}
          title="Voice language and auto-send" disabled={disabled || loading || dictating}
          onClick={() => { setNotice(""); setMenu((value) => (value === "voice" ? null : "voice")); }}
        >
          <Languages size={16} aria-hidden="true" /> <span>{langInfo.short}</span>
        </button>

        <button
          type="button" className={`${iconButton} mentor-skills-btn`} aria-label="What Mentor can do" aria-expanded={skillMenuOpen}
          title="What Mentor can do" disabled={disabled || loading || dictating}
          onClick={() => {
            if (slash) { setDraft((current) => ({ ...current, text: "" })); setMenu(null); return; }
            setMenu((value) => (value === "skills" ? null : "skills"));
          }}
        >
          <Sparkles size={17} aria-hidden="true" /> <span>Skills</span>
        </button>

        <div className="flex-1" />
        <button
          type="button"
          aria-label={loading ? "Stop response" : retryDraft ? "Retry message" : "Send to Mentor"}
          disabled={!loading && !canSend && !dictating}
          onMouseDown={(event) => event.preventDefault()}
          onClick={loading ? engine.cancelResponse : send}
          className="mentor-send"
        >
          {loading ? <Square size={15} aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
          {loading ? "Stop" : retryDraft ? "Retry" : dictating ? "Done" : "Send"}
        </button>
      </div>

      {engine.shareQuestionNotes && draft.text.trim() && !slashPicking && (
        <label className="mentor-note-opt">
          <input type="checkbox" checked={!!draft.skipQuestionNote} disabled={loading} onChange={(event) => {
            const skipQuestionNote = event.target.checked;
            setDraft((current) => ({ ...current, skipQuestionNote }));
          }} />
          Keep this question out of course review
        </label>
      )}

      <div role="status" className={statusText ? "mentor-status" : "sr-only"}>{statusText}</div>
    </div>
  );
}
