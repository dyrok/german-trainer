import React, { createContext, useContext, useState, useEffect } from "react";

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

/**
 * Clean, deterministic looping phase clock for story animations.
 * Automatically pauses when off-screen (IntersectionObserver), when the browser
 * tab is hidden (visibilitychange), or when prefers-reduced-motion is enabled.
 */
export function useStoryPhase(totalSteps = 4, ms = 1350, reducedStep = totalSteps - 1) {
  const isInView = useContext(AnimVisibilityContext);
  const [step, setStep] = useState(0);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setStep(reducedStep);
      return;
    }
    if (!isInView || !tabVisible) return;
    const id = setInterval(() => {
      setStep((s) => (s + 1) % totalSteps);
    }, ms);
    return () => clearInterval(id);
  }, [totalSteps, ms, reducedStep, isInView, tabVisible]);

  return step;
}

export const AnimStage = React.memo(function AnimStage({ label, step, total, beatText, children }) {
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
        <div className="flex items-center justify-between gap-2.5 px-1 pt-0.5">
          <span
            key={beatText}
            className="text-[11px] font-mono text-[var(--text-secondary)] leading-snug line-clamp-2 animate-duo-pop"
          >
            {beatText || ""}
          </span>
          {total > 1 && (
            <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
              {Array.from({ length: total }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                    i === step
                      ? "w-4 bg-[var(--accent-primary)]"
                      : "w-1.5 bg-[var(--border-strong)]"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
