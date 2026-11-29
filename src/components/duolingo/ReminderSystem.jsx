import React, { useEffect, useRef } from "react";
import { Bell, BellRing, CheckCircle2, Clock, Flame, Send, X } from "lucide-react";
import { DuoBtn } from "./Mascot.jsx";
import { AppleSheetModal } from "./ApplePrimitives.jsx";
import { playDuoSfx } from "../../utils/duoAudio.js";

const REMINDER_KEY = "algolingo_reminders_v1";

export function loadReminders() {
  try {
    const raw = window.localStorage.getItem(REMINDER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    enabled: false,
    time: "19:00",
    lastSentDay: null,
    dismissedNudgeDay: null,
  };
}

export function saveReminders(next) {
  try {
    window.localStorage.setItem(REMINDER_KEY, JSON.stringify(next));
  } catch {}
}

export function getNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function fireBrowserReminder(title, body) {
  const canNotify = typeof window !== "undefined" && "Notification" in window;
  if (canNotify && Notification.permission === "granted") {
    try {
      new Notification(title, {
        body,
        icon: "/icon-192.png",
        badge: "/favicon-32.png",
        tag: "algolingo-daily-nudge",
      });
      return { delivered: "os" };
    } catch {}
  }
  return { delivered: "toast" };
}

export function useReminderScheduler({ reminders, studiedToday, onSaveReminders, onInAppNudge }) {
  const cbRef = useRef({ onSaveReminders, onInAppNudge, reminders });
  cbRef.current = { onSaveReminders, onInAppNudge, reminders };
  const firingRef = useRef(false);

  useEffect(() => {
    if (!reminders?.enabled || studiedToday) return;
    const tick = async () => {
      if (typeof document !== "undefined" && document.hidden) return;
      if (firingRef.current) return;
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      // Read the persisted record too, so a stale in-memory copy can never re-fire today's reminder
      const persisted = loadReminders();
      if (reminders.lastSentDay === today || persisted.lastSentDay === today) return;
      const [hh, mm] = String(reminders.time || "19:00").split(":").map((x) => parseInt(x, 10) || 0);
      const curMin = now.getHours() * 60 + now.getMinutes();
      const targetMin = hh * 60 + mm;
      if (curMin >= targetMin) {
        firingRef.current = true;
        // Persist FIRST so it fires at most once per day, even across tabs/reloads
        const next = { ...cbRef.current.reminders, lastSentDay: today };
        saveReminders(next);
        cbRef.current.onSaveReminders && cbRef.current.onSaveReminders(next);
        playDuoSfx("hint");
        const res = await fireBrowserReminder(
          "AlgoLingo study reminder",
          "Finish one short lesson today to keep your streak active"
        );
        if (cbRef.current.onInAppNudge) {
          cbRef.current.onInAppNudge(
            res.delivered === "os"
              ? "Study notification sent"
              : "Daily reminder: finish one short lesson today"
          );
        }
      }
    };
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [reminders?.enabled, reminders?.time, reminders?.lastSentDay, studiedToday]);
}

/**
 * Quiet single-row study check-in bar.
 */
export function StreakNudgeBanner({ streakCount, subjectName = "C++", onStartQuickLesson, onOpenReminders, onDismiss }) {
  return (
    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 flex flex-wrap items-center gap-3">
      <span className="w-8 h-8 rounded-lg bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)] flex items-center justify-center shrink-0">
        <Flame size={16} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <div className="flex-1 min-w-[200px]">
        <div className="text-xs font-mono text-[var(--text-muted)]">
          Daily {subjectName} check-in
        </div>
        <div className="text-sm font-medium text-[var(--text-main)]">
          {streakCount > 0
            ? `Keep your ${streakCount}-day streak with one 2-minute session`
            : `Start a ${subjectName} streak with one 2-minute session`}
        </div>
      </div>
      <div className="flex items-center gap-2 ml-auto">
        <button
          type="button"
          onClick={onOpenReminders}
          aria-label="Notification reminders"
          className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
        >
          <Bell size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <DuoBtn variant="ghost" size="sm" onClick={onStartQuickLesson}>
          Quick lesson
        </DuoBtn>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss check-in today"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)] transition-colors"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

const TIME_PRESETS = [
  ["09:00", "9:00 AM"],
  ["18:00", "6:00 PM"],
  ["19:00", "7:00 PM"],
  ["21:00", "9:00 PM"],
];

export function ReminderModal({ isOpen = true, reminders, onChange, onTestToast, onClose }) {
  const perm = getNotificationPermission();

  async function toggleEnabled() {
    const nextEnabled = !reminders.enabled;
    if (nextEnabled && typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {}
    }
    onChange({ ...reminders, enabled: nextEnabled });
  }

  async function sendTest() {
    playDuoSfx("hint");
    const res = await fireBrowserReminder(
      "AlgoLingo study reminder",
      "Time for a 2-minute study session to keep your streak intact"
    );
    onTestToast &&
      onTestToast(
        res.delivered === "os"
          ? "Test OS notification sent"
          : "Reminder preview triggered"
      );
  }

  return (
    <AppleSheetModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-md"
      ariaLabel="Daily study reminders"
    >
      <div className="bg-[var(--bg-subtle)] border-b border-[var(--border-soft)] px-6 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BellRing size={18} strokeWidth={1.5} aria-hidden="true" className="text-[var(--accent-primary-ink)]" />
          <div>
            <div className="text-xs font-mono text-[var(--text-muted)]">Schedule</div>
            <h2 className="font-studio text-lg font-medium text-[var(--text-main)] leading-tight">
              Daily study reminders
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close reminders dialog"
          className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] shrink-0 transition-colors"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div className="p-6 space-y-4 overflow-y-auto">
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Short daily sessions build lasting retention. Reminders only fire if you have not completed a session yet today.
        </p>

        <button
          type="button"
          onClick={toggleEnabled}
          className={`w-full rounded-xl border p-4 flex items-center justify-between transition-colors ${
            reminders.enabled
              ? "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)]"
              : "border-[var(--border-soft)] bg-[var(--bg-surface)]"
          }`}
        >
          <div className="text-left">
            <div className="text-sm font-medium text-[var(--text-main)]">Daily reminder alert</div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              {reminders.enabled ? "Scheduled daily with browser alerts" : "Enable gentle daily reminders"}
            </div>
          </div>
          <span
            className={`studio-keycap h-7 px-2 text-xs font-medium ${
              reminders.enabled ? "studio-keycap-accent" : ""
            }`}
          >
            {reminders.enabled ? "On" : "Off"}
          </span>
        </button>

        <div className="space-y-2">
          <label htmlFor="custom-reminder-time" className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-2">
            <Clock size={16} strokeWidth={1.5} aria-hidden="true" /> Preferred reminder hour
          </label>
          <div className="grid grid-cols-4 gap-2">
            {TIME_PRESETS.map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => onChange({ ...reminders, time: val })}
                className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                  reminders.time === val
                    ? "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                    : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            id="custom-reminder-time"
            type="time"
            value={reminders.time || "19:00"}
            onChange={(e) => onChange({ ...reminders, time: e.target.value })}
            className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-sm font-mono text-[var(--text-main)]"
          />
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-4 py-3 flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)]">Browser notifications</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-main)]">
            {perm === "granted" ? (
              <>
                <CheckCircle2 size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--sem-positive)]" /> Allowed
              </>
            ) : perm === "denied" ? (
              "Blocked (in-app active)"
            ) : (
              "Prompt on enable"
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <DuoBtn variant="ghost" size="sm" onClick={sendTest}>
            <Send size={16} strokeWidth={1.5} aria-hidden="true" /> Test alert
          </DuoBtn>
          <DuoBtn variant="primary" size="sm" onClick={onClose}>
            Save and close
          </DuoBtn>
        </div>
      </div>
    </AppleSheetModal>
  );
}
