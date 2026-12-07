import React, { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, MousePointerClick, X } from "lucide-react";
import { MentorAvatarFigure, getMentorPersona } from "./MentorAvatarFigure.jsx";
import { APPLE_SPRING_SNAPPY } from "../../utils/appleMotion.js";

/**
 * Live Viewport-Clamped Spotlight Pointer & Mentor Callout Overlay.
 * Locks onto any allowlisted `[data-mentor-target="..."]` element on screen
 * so Byte can point directly to diagrams, Play/Pause controls, or next steps.
 */
export const MentorPointerOverlay = React.memo(function MentorPointerOverlay({
  spotlight,
  onDismiss,
  persona = "byte",
  mood = "acting",
}) {
  const [rect, setRect] = useState(null);
  const [vp, setVp] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  const targetId = spotlight?.target || "";

  const measure = useCallback(() => {
    if (!targetId || typeof document === "undefined") {
      setRect(null);
      return;
    }
    const el = document.querySelector(`[data-mentor-target="${targetId}"]`);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) {
      setRect(null);
      return;
    }
    setVp({ w: window.innerWidth, h: window.innerHeight });
    setRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom,
    });
  }, [targetId]);

  useEffect(() => {
    if (!targetId || typeof document === "undefined") {
      setRect(null);
      return;
    }
    const el = document.querySelector(`[data-mentor-target="${targetId}"]`);
    if (el) {
      try {
        const r = el.getBoundingClientRect();
        const off = r.top < 72 || r.bottom > window.innerHeight - 84;
        if (off) {
          el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        }
      } catch {}
    }

    let rafId = 0;
    const scheduleMeasure = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };

    measure();
    const ro = typeof ResizeObserver !== "undefined" && el ? new ResizeObserver(scheduleMeasure) : null;
    if (ro && el) ro.observe(el);

    window.addEventListener("scroll", scheduleMeasure, true);
    window.addEventListener("resize", scheduleMeasure);
    const t = setTimeout(measure, 360);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t);
      if (ro) ro.disconnect();
      window.removeEventListener("scroll", scheduleMeasure, true);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [targetId, spotlight?.ts, measure]);

  useEffect(() => {
    if (!spotlight) return;
    const onKey = (e) => {
      if (e.key === "Escape") onDismiss && onDismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spotlight, onDismiss]);

  useEffect(() => {
    if (!spotlight || spotlight.kind !== "click") return;
    const t = setTimeout(() => {
      onDismiss && onDismiss();
    }, 2800);
    return () => clearTimeout(t);
  }, [spotlight, onDismiss]);

  if (!spotlight || !rect) return null;

  const meta = getMentorPersona(persona);
  const pad = 6;
  const ringTop = Math.max(4, rect.top - pad);
  const ringLeft = Math.max(4, rect.left - pad);
  const ringWidth = Math.min(vp.w - ringLeft - 4, rect.width + pad * 2);
  const ringHeight = Math.min(vp.h - ringTop - 4, rect.height + pad * 2);

  const cardWidth = Math.min(312, Math.max(220, vp.w - 24));
  const targetCenterX = rect.left + rect.width / 2;
  const cardLeft = Math.max(12, Math.min(vp.w - cardWidth - 12, targetCenterX - cardWidth / 2));

  const approxCardH = 122;
  const fitsBelow = rect.bottom + pad + 14 + approxCardH <= vp.h - 16;
  const fitsAbove = rect.top - pad - 14 - approxCardH >= 12;
  const placement = fitsBelow ? "below" : fitsAbove ? "above" : "overlay";
  const cardTop =
    placement === "below"
      ? rect.bottom + pad + 10
      : placement === "above"
      ? Math.max(12, rect.top - pad - approxCardH - 10)
      : Math.max(16, Math.min(vp.h - approxCardH - 20, vp.h - approxCardH - 24));

  const isClickPulse = spotlight.kind === "click";

  return (
    <AnimatePresence>
      <div
        data-testid="mentor-pointer-overlay"
        className="fixed inset-0 pointer-events-none z-50"
        aria-live="polite"
      >
        {/* Spotlight Focus Ring */}
        <motion.div
          key={`ring-${spotlight.target}-${spotlight.ts}`}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1, transition: APPLE_SPRING_SNAPPY }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
          style={{
            position: "fixed",
            top: ringTop,
            left: ringLeft,
            width: Math.max(24, ringWidth),
            height: Math.max(24, ringHeight),
            boxShadow: "0 0 0 4px var(--accent-primary-soft), 0 10px 28px rgba(200, 67, 23, 0.18)",
          }}
          className="rounded-xl border-2 border-[var(--accent-primary)] transition-[top,left,width,height] duration-150"
        >
          {/* Floating directional click/beacon badge on top-right of highlighted box */}
          <span
            className="absolute -top-3 -right-2 inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)] text-white px-2 py-0.5 text-[10px] font-mono font-medium shadow-sm"
          >
            {isClickPulse ? (
              <>
                <MousePointerClick size={11} strokeWidth={2} /> Clicked
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                {meta.name}
              </>
            )}
          </span>
        </motion.div>

        {/* Viewport-Clamped Mentor Callout Card */}
        <motion.div
          key={`card-${spotlight.target}-${spotlight.ts}`}
          initial={{ opacity: 0, y: placement === "above" ? 8 : -8 }}
          animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
          style={{
            position: "fixed",
            top: cardTop,
            left: cardLeft,
            width: cardWidth,
          }}
          className="pointer-events-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_14px_36px_rgba(25,24,22,0.2)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.65)] p-3 flex items-start gap-2.5"
        >
          <MentorAvatarFigure character={persona} mood={mood} size={36} />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-[var(--accent-primary-ink)]">
                {placement === "below" ? (
                  <ArrowUp size={12} strokeWidth={2} />
                ) : (
                  <ArrowDown size={12} strokeWidth={2} />
                )}
                {meta.name} points here
              </span>
              <button
                type="button"
                aria-label="Dismiss spotlight"
                onClick={() => onDismiss && onDismiss()}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-soft)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] shrink-0"
              >
                Got it <X size={11} />
              </button>
            </div>
            <p className="text-xs text-[var(--text-main)] leading-snug break-words">
              {spotlight.callout}
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
});
