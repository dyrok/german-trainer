import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useId,
} from "react";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { registerAnimationController } from "../../utils/animationBus.js";

export const STORY_EASE = [0.22, 1, 0.36, 1];
export const STORY_TRANS = { duration: 0.48, ease: STORY_EASE };

export const SC = {
  ink: "var(--story-ink, #191816)",
  muted: "var(--story-muted, #6E6A63)",
  line: "var(--story-line, #D6D1C7)",
  paper: "var(--story-paper, #FFFFFF)",
  fill: "var(--story-fill, #F2EFE9)",
  accent: "var(--accent-primary, #C84317)",
  accentSoft: "var(--accent-primary-soft, rgba(200,67,23,0.12))",
  green: "#2B8A5E",
  greenSoft: "rgba(43,138,94,0.15)",
  amber: "#C9821E",
  amberSoft: "rgba(201,130,30,0.16)",
  blue: "#3B7DD8",
  blueSoft: "rgba(59,125,216,0.15)",
};

export const FONT = "'Bricolage Grotesque', system-ui, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, monospace";

/**
 * Provided by StoryIllustration via IntersectionObserver so off-screen animations
 * pause completely with zero main-thread timer or Framer Motion ticks.
 */
export const AnimVisibilityContext = createContext(true);

export const StoryPlaybackContext = createContext(null);

export function StoryPlaybackProvider({ isVisible = true, priority = 10, children }) {
  const busId = useId();
  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  const [meta, setMeta] = useState({ total: 4, ms: 1350, reducedStep: 3 });
  const [step, setStep] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(
    () => !(typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const registerPhase = useCallback((totalSteps, ms, reducedStep) => {
    const safeTotal = Math.max(1, Number(totalSteps) || 4);
    const safeMs = Math.max(250, Number(ms) || 1350);
    const parsedReduced = Number(reducedStep);
    const safeReduced = Math.max(
      0,
      Math.min(safeTotal - 1, Number.isFinite(parsedReduced) ? parsedReduced : safeTotal - 1)
    );
    setMeta((prev) => {
      if (prev.total === safeTotal && prev.ms === safeMs && prev.reducedStep === safeReduced) {
        return prev;
      }
      return { total: safeTotal, ms: safeMs, reducedStep: safeReduced };
    });
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setStep(meta.reducedStep);
      setPlaying(false);
    }
  }, [meta.reducedStep]);

  useEffect(() => {
    if (!playing || !isVisible || !tabVisible || meta.total <= 1) return;
    const delay = Math.max(220, Math.round((meta.ms || 1350) / (speed || 1)));
    const id = setInterval(() => {
      setStep((s) => (s + 1) % meta.total);
    }, delay);
    return () => clearInterval(id);
  }, [playing, isVisible, tabVisible, meta.total, meta.ms, speed]);

  const togglePlay = useCallback(() => setPlaying((p) => !p), []);
  const stepNext = useCallback(() => {
    setPlaying(false);
    setStep((s) => (s + 1) % meta.total);
  }, [meta.total]);
  const stepPrev = useCallback(() => {
    setPlaying(false);
    setStep((s) => (s - 1 + meta.total) % meta.total);
  }, [meta.total]);
  const seek = useCallback(
    (idx) => {
      setPlaying(false);
      setStep(Math.max(0, Math.min(meta.total - 1, Number(idx) || 0)));
    },
    [meta.total]
  );
  const reset = useCallback(() => {
    setPlaying(false);
    setStep(0);
  }, []);

  const stateRef = useRef({ playing, step, total: meta.total, speed });
  stateRef.current = { playing, step, total: meta.total, speed };

  useEffect(() => {
    return registerAnimationController(`story:${busId}`, {
      kind: "story",
      priority,
      isVisible: () => Boolean(isVisibleRef.current),
      getState: () => ({
        kind: "story",
        playing: stateRef.current.playing,
        step: stateRef.current.step,
        total: stateRef.current.total,
        speed: stateRef.current.speed,
      }),
      control: ({ action, step: targetStep, speed: nextSpeed } = {}) => {
        const cur = stateRef.current;
        const total = Math.max(1, cur.total || 1);
        let outPlaying = cur.playing;
        let outStep = cur.step;
        let outSpeed = cur.speed;

        if (nextSpeed === 0.5 || nextSpeed === 1 || nextSpeed === 2) {
          outSpeed = nextSpeed;
          setSpeed(nextSpeed);
        }

        switch (action) {
          case "play":
            outPlaying = true;
            setPlaying(true);
            break;
          case "pause":
            outPlaying = false;
            setPlaying(false);
            break;
          case "toggle":
            outPlaying = !cur.playing;
            setPlaying(outPlaying);
            break;
          case "step_next":
            outPlaying = false;
            outStep = (cur.step + 1) % total;
            setPlaying(false);
            setStep(outStep);
            break;
          case "step_prev":
            outPlaying = false;
            outStep = (cur.step - 1 + total) % total;
            setPlaying(false);
            setStep(outStep);
            break;
          case "reset":
            outPlaying = false;
            outStep = 0;
            setPlaying(false);
            setStep(0);
            break;
          case "seek":
            outPlaying = false;
            outStep = Math.max(0, Math.min(total - 1, Number(targetStep) || 0));
            setPlaying(false);
            setStep(outStep);
            break;
          default:
            return { ok: false, error: "Unsupported animation action." };
        }
        return {
          ok: true,
          kind: "story",
          playing: outPlaying,
          step: outStep,
          total,
          speed: outSpeed,
        };
      },
    });
  }, [busId, priority]);

  const value = useMemo(
    () => ({
      playing,
      step,
      total: meta.total,
      speed,
      setPlaying,
      setSpeed,
      togglePlay,
      stepNext,
      stepPrev,
      seek,
      reset,
      registerPhase,
    }),
    [playing, step, meta.total, speed, togglePlay, stepNext, stepPrev, seek, reset, registerPhase]
  );

  return <StoryPlaybackContext.Provider value={value}>{children}</StoryPlaybackContext.Provider>;
}

/**
 * Clean, deterministic looping phase clock for story animations.
 * Syncs with StoryPlaybackProvider when present (for Play/Pause/Step + Mentor control)
 * and automatically pauses when off-screen, tab hidden, or prefers-reduced-motion.
 */
export function useStoryPhase(totalSteps = 4, ms = 1350, reducedStep = totalSteps - 1) {
  const isInView = useContext(AnimVisibilityContext);
  const playback = useContext(StoryPlaybackContext);
  const registerPhase = playback?.registerPhase;
  const [localStep, setLocalStep] = useState(0);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden
  );

  useEffect(() => {
    if (registerPhase) {
      registerPhase(totalSteps, ms, reducedStep);
    }
  }, [registerPhase, totalSteps, ms, reducedStep]);

  useEffect(() => {
    if (registerPhase || typeof document === "undefined") return;
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [registerPhase]);

  useEffect(() => {
    if (registerPhase) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setLocalStep(reducedStep);
      return;
    }
    if (!isInView || !tabVisible) return;
    const id = setInterval(() => {
      setLocalStep((s) => (s + 1) % totalSteps);
    }, ms);
    return () => clearInterval(id);
  }, [registerPhase, totalSteps, ms, reducedStep, isInView, tabVisible]);

  if (playback) {
    return playback.step % Math.max(1, totalSteps);
  }
  return localStep;
}

export const AnimStage = React.memo(function AnimStage({ label, step, total, beatText, children }) {
  const playback = useContext(StoryPlaybackContext);
  const playing = playback ? playback.playing : true;

  return (
    <div className="space-y-2 story-stage-contain">
      <svg
        viewBox="0 0 440 196"
        role="img"
        aria-label={label}
        className="w-full h-auto block select-none"
        style={{ maxHeight: 224 }}
      >
        {children}
      </svg>
      {(beatText || total > 1) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-0.5">
          <span
            key={beatText}
            className="text-[11px] font-mono text-[var(--text-secondary)] leading-snug line-clamp-2 flex-1 min-w-[140px] animate-duo-pop"
          >
            {beatText || ""}
          </span>

          {total > 1 && (
            <div className="flex items-center gap-1.5 shrink-0">
              {playback && (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    data-mentor-target="story-step-prev"
                    onClick={playback.stepPrev}
                    aria-label="Previous animation step"
                    title="Previous step"
                    className="w-6 h-6 rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center justify-center transition-colors"
                  >
                    <SkipBack size={11} strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    data-mentor-target="story-play-pause"
                    onClick={playback.togglePlay}
                    aria-pressed={!playing}
                    aria-label={playing ? "Pause animation" : "Play animation"}
                    title={playing ? "Pause" : "Play"}
                    className={`h-6 px-2 rounded-md border text-[10px] font-mono font-medium inline-flex items-center gap-1 transition-colors ${
                      playing
                        ? "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)]"
                        : "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                    }`}
                  >
                    {playing ? <Pause size={10} strokeWidth={2} /> : <Play size={10} strokeWidth={2} />}
                    <span>{playing ? "Pause" : "Play"}</span>
                  </button>
                  <button
                    type="button"
                    data-mentor-target="story-step-next"
                    onClick={playback.stepNext}
                    aria-label="Next animation step"
                    title="Next step"
                    className="w-6 h-6 rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center justify-center transition-colors"
                  >
                    <SkipForward size={11} strokeWidth={1.8} />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-1 shrink-0" role="group" aria-label="Animation steps">
                {Array.from({ length: total }).map((_, i) =>
                  playback ? (
                    <button
                      key={i}
                      type="button"
                      onClick={() => playback.seek(i)}
                      aria-label={`Jump to step ${i + 1}`}
                      className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                        i === step
                          ? "w-4 bg-[var(--accent-primary)]"
                          : "w-1.5 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]"
                      }`}
                    />
                  ) : (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                        i === step
                          ? "w-4 bg-[var(--accent-primary)]"
                          : "w-1.5 bg-[var(--border-strong)]"
                      }`}
                    />
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});
