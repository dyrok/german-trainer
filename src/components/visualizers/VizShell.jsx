import React, { useState, useEffect, useMemo, useRef, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Lightbulb, ChevronDown, Code2 } from "lucide-react";
import { CppLine } from "../duolingo/CppCode.jsx";
import { playDuoSfx } from "../../utils/duoAudio.js";
import { AppleSegmentedControl } from "../duolingo/ApplePrimitives.jsx";
import { APPLE_SPRING_SNAPPY } from "../../utils/appleMotion.js";
import { registerAnimationController } from "../../utils/animationBus.js";
import { MentorAvatarFigure } from "../mentor/MentorAvatarFigure.jsx";

const SPEED_MS = { 0.5: 1200, 1: 650, 2: 320 };

/**
 * Deterministic frame player hook for interactive step-through visualizers.
 */
export function useFramePlayer(buildFrames, deps = []) {
  const [nonce, setNonce] = useState(0);
  const frames = useMemo(() => {
    const f = buildFrames();
    return Array.isArray(f) && f.length ? f : [{ msg: "Ready" }];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  const [prevFrames, setPrevFrames] = useState(frames);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const framesChanged = prevFrames !== frames;
  if (framesChanged) {
    setPrevFrames(frames);
    if (stepIdx !== 0) setStepIdx(0);
    if (playing) setPlaying(false);
  }
  const safeIdx = framesChanged ? 0 : Math.min(stepIdx, frames.length - 1);

  useEffect(() => {
    if (!playing || framesChanged) return;
    if (safeIdx >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const ms = SPEED_MS[speed] || 650;
    const t = setTimeout(() => {
      setStepIdx((i) => Math.min(frames.length - 1, i + 1));
    }, ms);
    return () => clearTimeout(t);
  }, [playing, framesChanged, safeIdx, frames, speed]);

  const atStart = safeIdx <= 0;
  const atEnd = safeIdx >= frames.length - 1;

  return {
    frames,
    frame: frames[safeIdx] || {},
    stepIdx: safeIdx,
    total: frames.length,
    playing,
    speed,
    setSpeed,
    atStart,
    atEnd,
    togglePlay: () => {
      if (atEnd) {
        setStepIdx(0);
        setPlaying(true);
      } else {
        setPlaying((p) => !p);
      }
    },
    play: () => {
      if (atEnd) setStepIdx(0);
      setPlaying(true);
    },
    pause: () => setPlaying(false),
    stepForward: () => {
      setPlaying(false);
      setStepIdx((i) => Math.min(frames.length - 1, i + 1));
    },
    stepBack: () => {
      setPlaying(false);
      setStepIdx((i) => Math.max(0, i - 1));
    },
    jumpTo: (idx) => {
      setPlaying(false);
      setStepIdx(Math.max(0, Math.min(frames.length - 1, idx)));
    },
    reset: () => {
      setPlaying(false);
      setStepIdx(0);
    },
    rebuild: () => {
      setPlaying(false);
      setStepIdx(0);
      setNonce((n) => n + 1);
    },
  };
}

/**
 * Shared studio workbench frame for every interactive visualizer.
 */
export function VizShell({
  title,
  subtitle,
  tabs,
  activeTab,
  onTab,
  extraToolbar,
  player,
  pseudocode,
  activeLine,
  narration,
  vars,
  facts,
  howItClicks,
  whenToUse,
  codeBadge = "C++17",
  children,
}) {
  const [openNote, setOpenNote] = useState(false);
  const [showCode, setShowCode] = useState(true);
  const busId = useId();
  const segId = `viz-tabs-${(title || "lab").replace(/[^a-zA-Z0-9]/g, "")}`;
  const hasCode = !!(pseudocode && pseudocode.length > 0);

  const playerRef = useRef(player);
  playerRef.current = player;
  const titleRef = useRef(title);
  titleRef.current = title;

  useEffect(() => {
    if (!playerRef.current) return;
    return registerAnimationController(`viz:${busId}`, {
      kind: "viz",
      priority: 30,
      isVisible: () => Boolean(playerRef.current),
      getState: () => {
        const p = playerRef.current;
        if (!p) return null;
        return {
          kind: "viz",
          label: titleRef.current || "Visual Lab",
          playing: Boolean(p.playing),
          step: p.stepIdx,
          total: p.total,
          speed: p.speed,
        };
      },
      control: ({ action, step, speed } = {}) => {
        const p = playerRef.current;
        if (!p) return { ok: false, error: "Visualizer controls are not ready." };
        let nextPlaying = Boolean(p.playing);
        let nextStep = p.stepIdx;
        let nextSpeed = p.speed;

        if (speed === 0.5 || speed === 1 || speed === 2) {
          p.setSpeed(speed);
          nextSpeed = speed;
        }

        switch (action) {
          case "play":
            if (p.play) p.play();
            else if (!p.playing) p.togglePlay();
            nextPlaying = true;
            if (p.atEnd) nextStep = 0;
            break;
          case "pause":
            if (p.pause) p.pause();
            else if (p.playing) p.togglePlay();
            nextPlaying = false;
            break;
          case "toggle":
            p.togglePlay();
            nextPlaying = !p.playing;
            break;
          case "step_next":
            p.stepForward();
            nextPlaying = false;
            nextStep = Math.min(p.total - 1, p.stepIdx + 1);
            break;
          case "step_prev":
            p.stepBack();
            nextPlaying = false;
            nextStep = Math.max(0, p.stepIdx - 1);
            break;
          case "reset":
            p.reset();
            nextPlaying = false;
            nextStep = 0;
            break;
          case "seek":
            nextStep = Math.max(0, Math.min(p.total - 1, Number(step) || 0));
            p.jumpTo(nextStep);
            nextPlaying = false;
            break;
          default:
            return { ok: false, error: "Unsupported animation action." };
        }
        return {
          ok: true,
          kind: "viz",
          label: titleRef.current || "Visual Lab",
          playing: nextPlaying,
          step: nextStep,
          total: p.total,
          speed: nextSpeed,
        };
      },
    });
  }, [busId, Boolean(player)]);

  const askMentor = (mode) => {
    if (typeof window === "undefined") return;
    if (mode === "pause-explain" && player?.playing) {
      player.pause ? player.pause() : player.togglePlay();
    }
    const stepInfo = player ? `Step ${player.stepIdx + 1} of ${player.total}` : "this visual";
    const prompt =
      mode === "pause-explain"
        ? `I paused ${title || "this visual"} at ${stepInfo}. Point to the stage and explain what happens right here in plain English.`
        : `Explain ${stepInfo} of ${title || "this visual"}${narration ? ` ("${narration}")` : ""} simply.`;
    window.dispatchEvent(
      new CustomEvent("algolingo:ask-mentor", {
        detail: {
          prompt,
          context: `${title || "Visual Lab"} · ${stepInfo}${narration ? ` — ${narration}` : ""}`,
          title: title || "Visual Lab",
        },
      })
    );
  };

  return (
    <div className="space-y-4">
      {(title || tabs || hasCode) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {title && (
            <div>
              <h3 className="font-studio text-xl font-medium text-[var(--text-main)]">{title}</h3>
              {subtitle && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {tabs && tabs.length > 0 && (
              <AppleSegmentedControl
                layoutId={segId}
                value={activeTab}
                onChange={(id) => {
                  playDuoSfx("tap");
                  onTab && onTab(id);
                }}
                items={tabs.map(([id, label]) => ({ id, label }))}
              />
            )}
            {hasCode && (
              <button
                type="button"
                data-mentor-target="viz-toggle-code"
                aria-pressed={showCode}
                onClick={() => {
                  playDuoSfx("tap");
                  setShowCode((s) => !s);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border h-9 px-3 text-xs font-medium transition-colors ${
                  showCode
                    ? "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)]"
                    : "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                }`}
              >
                <Code2 size={14} strokeWidth={1.5} />
                {showCode ? "Hide code" : "Show C++ trace"}
              </button>
            )}
          </div>
        </div>
      )}

      {extraToolbar && <div className="flex flex-wrap items-center gap-2">{extraToolbar}</div>}

      {/* Main visual stage + synced code trace */}
      <div className={`grid gap-4 ${hasCode && showCode ? "lg:grid-cols-12" : ""}`}>
        <div
          data-mentor-target="viz-stage"
          className={`studio-card p-5 flex flex-col justify-between ${
            hasCode && showCode ? "lg:col-span-7" : ""
          }`}
        >
          <div className="min-h-[176px] flex flex-col justify-center">{children}</div>

          {narration && (
            <div
              data-mentor-target="viz-narration"
              className="mt-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-4 py-3 text-xs text-[var(--text-main)] space-y-1"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-[var(--accent-primary-ink)] tabular-nums">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                  What&apos;s happening right now
                </span>
                {player && <span>Step {player.stepIdx + 1} of {player.total}</span>}
              </div>
              <div className="text-sm font-medium leading-snug text-[var(--text-main)]">{narration}</div>
            </div>
          )}

          {vars && Object.keys(vars).length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(vars).map(([k, v]) => (
                <span
                  key={k}
                  className="studio-keycap h-6 px-2 text-[11px] font-medium gap-1"
                >
                  <span className="text-[var(--text-muted)]">{k}=</span>
                  <span className="text-[var(--text-main)]">{String(v)}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Live Trace Panel */}
        {hasCode && showCode && (
          <div
            data-mentor-target="viz-code-panel"
            className="lg:col-span-5 rounded-2xl border border-white/[0.1] bg-[#141415] text-[#ededed] p-4 font-mono text-xs overflow-x-auto flex flex-col justify-center"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-sans font-medium text-[#a1a1a6]">
                Live {codeBadge} trace
              </span>
              <span className="rounded-md bg-white/[0.08] border border-white/[0.1] px-2 py-0.5 text-[11px] font-medium text-[#ededed]">
                {codeBadge}
              </span>
            </div>
            <div className="space-y-1">
              {pseudocode.map((line, idx) => {
                const isActive = activeLine === idx;
                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-2 rounded-md px-2 py-1 transition-colors ${
                      isActive
                        ? "bg-[#f06438]/15 border-l-2 border-[#f06438]"
                        : "border-l-2 border-transparent opacity-80"
                    }`}
                  >
                    <span className="text-[11px] text-[#85858b] w-4 shrink-0 select-none tabular-nums">{idx + 1}</span>
                    <CppLine code={line} className="whitespace-pre-wrap break-words leading-snug" />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Transport Controls & Scrubber */}
      {player && (
        <div className="studio-card p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              data-mentor-target="viz-play-pause"
              whileTap={{ scale: 0.98 }}
              transition={APPLE_SPRING_SNAPPY}
              onClick={() => {
                playDuoSfx("tap");
                player.togglePlay();
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] h-9 px-3 text-xs font-medium transition-colors"
            >
              {player.playing ? <Pause size={16} strokeWidth={1.5} aria-hidden="true" /> : <Play size={16} strokeWidth={1.5} aria-hidden="true" />}
              {player.playing ? "Pause" : player.atEnd ? "Replay" : "Play"}
            </motion.button>
            <button
              type="button"
              data-mentor-target="viz-step-prev"
              onClick={() => {
                playDuoSfx("step");
                player.stepBack();
              }}
              disabled={player.atStart}
              aria-label="Previous step"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] h-9 px-3 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] disabled:opacity-40 transition-colors"
            >
              <SkipBack size={16} strokeWidth={1.5} aria-hidden="true" /> Prev
            </button>
            <button
              type="button"
              data-mentor-target="viz-step-next"
              onClick={() => {
                playDuoSfx("step");
                player.stepForward();
              }}
              disabled={player.atEnd}
              aria-label="Next step"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] h-9 px-3 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-hover)] disabled:opacity-40 transition-colors"
            >
              Next <SkipForward size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-mentor-target="viz-reset"
              onClick={() => {
                playDuoSfx("whoosh");
                player.reset();
              }}
              aria-label="Reset animation"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] h-9 px-3 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" /> Reset
            </button>

            <div className="ml-auto flex items-center gap-1">
              {[0.5, 1, 2].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => player.setSpeed(sp)}
                  className={`rounded-md h-8 px-2 text-xs font-mono font-medium tabular-nums transition-colors ${
                    player.speed === sp
                      ? "bg-[var(--text-main)] text-[var(--bg-surface)]"
                      : "bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>

          {player.total > 1 && (
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={player.total - 1}
                value={player.stepIdx}
                onChange={(e) => player.jumpTo(Number(e.target.value))}
                aria-label="Animation step scrubber"
                className="flex-1 accent-[var(--accent-primary)] h-1.5 cursor-pointer"
              />
              <span className="studio-keycap h-6 px-2 text-[11px] font-medium shrink-0">
                {player.stepIdx + 1}/{player.total}
              </span>
            </div>
          )}

          {/* Inline Byte Mentor Co-Pilot Bar */}
          <div className="pt-2.5 border-t border-[var(--border-soft)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <MentorAvatarFigure character="byte" mood="idle" size={26} />
              <span className="text-xs text-[var(--text-secondary)] truncate">
                Stuck on Step {player.stepIdx + 1}/{player.total}? Ask Byte right beside the canvas.
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => askMentor("pause-explain")}
                className="h-7 px-2.5 rounded-lg border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[11px] font-medium text-[var(--accent-primary-ink)] hover:opacity-90 transition-opacity"
              >
                Pause &amp; explain step
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complexity & When-to-Use Chips */}
      {(whenToUse || (facts && facts.length > 0)) && (
        <div className="space-y-2">
          {whenToUse && (
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-main)]">When to reach for this on LeetCode:</strong> {whenToUse}
            </div>
          )}
          {facts && facts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {facts.map(([k, v], i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
                >
                  <span className="text-[var(--text-muted)]">{k}</span>
                  <span className="font-mono font-medium text-[var(--accent-primary-ink)] tabular-nums">{v}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collapsible Explanation (opacity + translateY only, zero height animation) */}
      {howItClicks && (
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenNote((o) => !o)}
            aria-expanded={openNote}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-main)]">
              <Lightbulb size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--text-muted)]" /> Why it works
            </span>
            <ChevronDown
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
              className={`text-[var(--text-muted)] transition-transform ${openNote ? "rotate-180" : ""}`}
            />
          </button>
          <AnimatePresence>
            {openNote && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
                exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                className="px-4 pb-4 pt-3 border-t border-[var(--border-soft)] text-sm text-[var(--text-secondary)] leading-relaxed space-y-2 max-w-[65ch]"
              >
                {howItClicks}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
