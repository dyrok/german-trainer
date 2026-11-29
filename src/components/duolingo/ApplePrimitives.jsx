import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Check } from "lucide-react";
import { APPLE_SPRING_GENTLE, APPLE_SPRING_SNAPPY, STUDIO_EASE } from "../../utils/appleMotion.js";

/**
 * Clean structural wrapper for interactive diagram items.
 */
export function AppleDraggableCard({ children, className = "", onClick, ...rest }) {
  return (
    <div onClick={onClick} className={className} {...rest}>
      {children}
    </div>
  );
}

/**
 * Opaque studio dialog sheet with focus trap, Escape unwind, and mobile drag handle.
 */
export function AppleSheetModal({
  isOpen,
  onClose,
  maxWidth = "max-w-md",
  ariaLabel = "Dialog",
  zClass = "z-50",
  children,
}) {
  const dragControls = useDragControls();
  const sheetRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    prevFocusRef.current = document.activeElement;
    const focusTimer = setTimeout(() => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      const firstFocusable = sheet.querySelector(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (firstFocusable instanceof HTMLElement) {
        firstFocusable.focus();
      } else {
        sheet.focus();
      }
    }, 30);

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        onClose && onClose();
        return;
      }
      if (e.key === "Tab" && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey, true);
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === "function") {
        prevFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          className={`fixed inset-0 ${zClass} flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.16, ease: STUDIO_EASE } }}
          exit={{ opacity: 0, transition: { duration: 0.12, ease: STUDIO_EASE } }}
          onClick={onClose}
        >
          <motion.div
            ref={sheetRef}
            tabIndex={-1}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 320 }}
            dragElastic={{ top: 0.04, bottom: 0.35 }}
            dragSnapToOrigin
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 380) {
                onClose && onClose();
              }
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_GENTLE }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.14, ease: STUDIO_EASE } }}
            onClick={(e) => e.stopPropagation()}
            style={{ overscrollBehavior: "contain", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
            className={`w-full ${maxWidth} rounded-t-2xl sm:rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_8px_24px_rgba(25,24,22,0.08)] dark:shadow-none overflow-hidden flex flex-col max-h-[90dvh] focus:outline-none`}
          >
            {/* Mobile drawer grab handle */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              style={{ touchAction: "none" }}
              className="w-full py-2 flex items-center justify-center cursor-grab active:cursor-grabbing shrink-0 bg-[var(--bg-subtle)] border-b border-[var(--border-soft)] sm:hidden"
              title="Drag down to close"
            >
              <div className="w-8 h-1 rounded-full bg-[var(--border-strong)]" />
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Single-line segmented control with exact nested radii (12px outer - 4px padding = 8px thumb).
 * Scrolls cleanly on narrow mobile screens without wrapping items onto ragged rows.
 */
export function AppleSegmentedControl({
  items = [],
  value,
  onChange,
  layoutId = "apple-seg",
  size = "sm",
  fullWidthMobile = false,
  className = "",
}) {
  return (
    <div
      className={`no-scrollbar ${
        fullWidthMobile
          ? "flex w-full sm:w-auto sm:inline-flex"
          : "inline-flex max-w-full"
      } overflow-x-auto flex-nowrap items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--border-soft)] ${className}`}
    >
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange && onChange(item.id)}
            className={`relative whitespace-nowrap rounded-lg font-medium transition-all duration-150 active:scale-[0.97] ${
              fullWidthMobile ? "flex-1 sm:flex-initial justify-center" : "shrink-0"
            } ${
              size === "md" ? "h-10 sm:h-9 px-3 text-sm" : "h-9 sm:h-8 px-2.5 sm:px-3 text-xs"
            } inline-flex items-center ${
              active
                ? "text-[var(--text-main)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={APPLE_SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-soft)] shadow-[0_1px_2px_rgba(25,24,22,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
              <span>{item.shortLabel ? <><span className="sm:hidden">{item.shortLabel}</span><span className="hidden sm:inline">{item.label}</span></> : item.label}</span>
              {item.badge != null && (
                <span className="text-[10.5px] sm:text-[11px] font-mono text-[var(--text-muted)] tabular-nums">{item.badge}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Quiet studio toast banner with polite live region and iOS Dynamic Island safe-area clearance.
 */
export function AppleToast({ message, onDismiss }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{ top: "calc(0.75rem + env(safe-area-inset-top, 0px))" }}
      className="fixed left-1/2 -translate-x-1/2 z-[65] pointer-events-none px-4 w-full max-w-md flex justify-center"
    >
      <AnimatePresence>
        {message && (
          <motion.button
            type="button"
            key={message}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12, ease: STUDIO_EASE } }}
            onClick={onDismiss}
            className="pointer-events-auto rounded-xl bg-[#191816] text-[#F7F5F0] dark:bg-[#EDEDED] dark:text-[#141415] border border-[var(--border-strong)] px-4 py-2 flex items-center gap-2 text-xs sm:text-sm font-medium shadow-[0_8px_24px_rgba(25,24,22,0.12)] dark:shadow-none max-w-full"
          >
            <Check size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--accent-primary)] shrink-0" />
            <span className="truncate">{message}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Kept as a no-op export for backwards compatibility.
 */
export function AppleFloatingCompanion() {
  return null;
}
