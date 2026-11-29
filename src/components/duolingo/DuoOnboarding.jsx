import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronLeft, Flame, Check, Bell } from "lucide-react";
import { AlgoMascot, DuoBtn, DuoProgressBar } from "./Mascot.jsx";
import { VIEW_VARIANTS } from "../../utils/appleMotion.js";

const GOALS = [
  { xp: 20, label: "Light", time: "5 min / day", tag: "One coffee-break story" },
  { xp: 50, label: "Steady", time: "10 min / day", tag: "Best way to build the habit", recommended: true },
  { xp: 100, label: "Ambitious", time: "20 min / day", tag: "Exam and interview warm-up" },
  { xp: 150, label: "All in", time: "30+ min / day", tag: "Full study sprint" },
];

const GUIDE_NOTES = {
  0: "Relax. We explain scary tech ideas with coffee lines, gym lockers, and bad wedding seating charts before showing a single line of code.",
  1: "Never coded before, or totally rusty? Start at 00 — it takes 10 minutes and translates strange symbols into plain English.",
  2: "Five calm minutes with morning coffee beats a panicked 2 AM cram session every single time.",
  3: "Save your progress online across devices, or skip straight in as a guest with zero sign-up fuss.",
};

export function DuoOnboarding({ initialProfile, onComplete, playSfx }) {
  const [step, setStep] = useState(0);
  const [dsaSection, setDsaSection] = useState("basics");
  const [dailyGoalXp, setDailyGoalXp] = useState(50);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [name, setName] = useState(initialProfile?.name || "");
  const [email, setEmail] = useState(initialProfile?.email || "");

  const emailOk = !email.trim() || /\S+@\S+\.\S+/.test(email.trim());
  const canSubmitProfile = name.trim().length > 0 && /\S+@\S+\.\S+/.test(email.trim());

  const goStep = (n) => {
    playSfx && playSfx("whoosh");
    setStep(n);
  };

  async function finish(asGuest = false) {
    playSfx && playSfx("unlock");
    if (reminderEnabled && typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {}
    }
    const cleanName = asGuest ? name.trim() || "Student" : name.trim() || "Student";
    const cleanEmail = asGuest ? "" : email.trim().toLowerCase();
    onComplete({
      dsaSection,
      dailyGoalXp,
      reminderEnabled,
      name: cleanName,
      email: cleanEmail,
    });
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-main)] flex flex-col">
      <header className="sticky top-0 z-20 bg-[var(--bg-surface)] border-b border-[var(--border-soft)] h-14 flex items-center">
        <div className="mx-auto w-full max-w-xl px-4 flex items-center gap-4">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => goStep(Math.max(0, step - 1))}
              aria-label="Back to previous step"
              className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors shrink-0"
            >
              <ChevronLeft size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-md" />
              <span className="text-sm font-medium text-[var(--text-main)]">AlgoLingo</span>
            </div>
          )}
          <DuoProgressBar value={step + 1} max={4} color="green" className="flex-1" />
          <span className="studio-keycap h-6 px-2 text-[11px] font-medium shrink-0">
            {step + 1}/4
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          key={step}
          variants={VIEW_VARIANTS}
          initial="initial"
          animate="animate"
          className="w-full max-w-lg space-y-4"
        >
          {/* Studio Companion Note */}
          <div className="flex items-center gap-4">
            <AlgoMascot
              character={step === 1 ? "nova" : step === 2 ? "rex" : "byte"}
              mood={step === 0 ? "happy" : "think"}
              size={56}
              className="shrink-0"
            />
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] flex-1 px-4 py-3 text-sm text-[var(--text-secondary)] leading-relaxed">
              {GUIDE_NOTES[step]}
            </div>
          </div>

          {/* Step 0: Overview */}
          {step === 0 && (
            <div className="studio-card p-6 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-mono text-[var(--accent-primary-ink)]">
                  Zero jargon · Visual study studio
                </div>
                <h1 className="font-studio text-3xl font-medium text-[var(--text-main)] leading-tight">
                  Tech concepts, explained like you are talking to a friend
                </h1>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  No intimidating textbook walls. Every lesson starts with a funny real-life story, turns into a moving picture you can poke, and wraps up with a quick brain check.
                </p>
              </div>

              <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl bg-[var(--bg-canvas)] text-sm">
                {[
                  ["01", "The real-life story", "Grasp the big idea through coffee lines, gym lockers, and phonebooks first"],
                  ["02", "Watch it move", "Step through the visual slowly until the light bulb clicks on"],
                  ["03", "Quick brain check", "Lock it in with short, zero-stress puzzles"],
                ].map(([num, title, desc]) => (
                  <div key={num} className="flex items-start gap-3 px-4 py-3">
                    <span className="studio-keycap studio-keycap-accent w-7 h-6 text-[11px] font-medium shrink-0 mt-0.5">
                      {num}
                    </span>
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--text-main)]">{title}</div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                <DuoBtn variant="primary" size="lg" full onClick={() => goStep(1)}>
                  Let's begin <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </DuoBtn>
                <DuoBtn variant="ghost" size="lg" full onClick={() => goStep(3)}>
                  Sign in
                </DuoBtn>
              </div>
            </div>
          )}

          {/* Step 1: Starting track */}
          {step === 1 && (
            <div className="studio-card p-6 space-y-4">
              <h1 className="font-studio text-2xl font-medium text-[var(--text-main)]">
                Where should we start
              </h1>
              <div className="space-y-2">
                {[
                  {
                    id: "basics",
                    keycap: "00",
                    meta: "Total beginner · 10 min",
                    title: "Start from zero",
                    desc: "Translate strange coding symbols into lockers, nicknames, and street signs first",
                  },
                  {
                    id: "dsa1",
                    keycap: "01",
                    meta: "Part 1 · Core ideas",
                    title: "Searching, sorting, and waiting lines",
                    desc: "Why ripping a phonebook in half beats reading every page, plus stacks and chains",
                  },
                  {
                    id: "dsa2",
                    keycap: "02",
                    meta: "Part 2 · Level up",
                    title: "Clever shortcuts, trees, and maps",
                    desc: "How GPS apps pick fast routes and computers organize massive piles of data",
                  },
                ].map((opt) => {
                  const active = dsaSection === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playSfx && playSfx("tap");
                        setDsaSection(opt.id);
                      }}
                      className={`w-full text-left rounded-xl border p-4 transition-colors flex items-start gap-3 ${
                        active
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
                          : "border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span className={`studio-keycap w-7 h-7 text-[11px] font-medium shrink-0 mt-0.5 ${active ? "studio-keycap-accent" : ""}`}>
                        {opt.keycap}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono text-[var(--text-muted)]">{opt.meta}</span>
                          {active && <Check size={16} strokeWidth={1.5} className="text-[var(--accent-primary-ink)]" aria-hidden="true" />}
                        </div>
                        <div className="text-sm font-medium text-[var(--text-main)] mt-1">{opt.title}</div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <DuoBtn variant="primary" size="lg" full onClick={() => goStep(2)}>
                Continue <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </DuoBtn>
            </div>
          )}

          {/* Step 2: Daily goal */}
          {step === 2 && (
            <div className="studio-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="font-studio text-2xl font-medium text-[var(--text-main)]">
                  Pick a comfortable daily pace
                </h1>
                <Flame size={18} strokeWidth={1.5} aria-hidden="true" className="text-[var(--accent-primary-ink)]" />
              </div>

              <div className="space-y-2">
                {GOALS.map((g) => {
                  const active = dailyGoalXp === g.xp;
                  return (
                    <button
                      key={g.xp}
                      type="button"
                      onClick={() => {
                        playSfx && playSfx("tap");
                        setDailyGoalXp(g.xp);
                      }}
                      className={`w-full rounded-xl border px-4 py-3 flex items-center justify-between transition-colors ${
                        active
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
                          : "border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[var(--text-main)]">{g.label}</span>
                          {g.recommended && (
                            <span className="rounded-md bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-mono text-[var(--accent-primary-ink)]">
                              Recommended
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">{g.tag}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-mono font-medium text-[var(--text-main)] tabular-nums">{g.xp} XP</div>
                        <div className="text-xs text-[var(--text-muted)]">{g.time}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  playSfx && playSfx("tap");
                  setReminderEnabled((r) => !r);
                }}
                className={`w-full rounded-xl border px-4 py-3 flex items-center justify-between text-xs font-medium transition-colors ${
                  reminderEnabled
                    ? "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                    : "border-[var(--border-soft)] text-[var(--text-muted)]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Bell size={16} strokeWidth={1.5} aria-hidden="true" /> Daily 7:00 PM reminder
                </span>
                <span className="font-mono">{reminderEnabled ? "On" : "Off"}</span>
              </button>

              <DuoBtn variant="primary" size="lg" full onClick={() => goStep(3)}>
                Continue <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </DuoBtn>
            </div>
          )}

          {/* Step 3: Profile or guest */}
          {step === 3 && (
            <div className="studio-card p-6 space-y-4">
              <div className="space-y-1">
                <h1 className="font-studio text-2xl font-medium text-[var(--text-main)]">
                  Keep your progress safe
                </h1>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Sync your streaks across devices, or skip the form and keep everything on this browser.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="onb-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Name
                  </label>
                  <input
                    id="onb-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ada Lovelace"
                    autoComplete="name"
                    autoFocus
                    className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-main)]"
                  />
                </div>
                <div>
                  <label htmlFor="onb-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Email address
                  </label>
                  <input
                    id="onb-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    placeholder="you@university.edu"
                    autoComplete="email"
                    aria-invalid={!emailOk}
                    aria-describedby={!emailOk ? "onb-email-err" : undefined}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && canSubmitProfile) finish(false);
                    }}
                    className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-main)]"
                  />
                  {!emailOk && (
                    <p id="onb-email-err" className="mt-1 text-xs font-medium text-[var(--sem-negative)]">
                      Enter a valid email address for cloud sync
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <DuoBtn variant="primary" size="lg" full disabled={!canSubmitProfile} onClick={() => finish(false)}>
                  Create profile and start <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </DuoBtn>
                <DuoBtn variant="ghost" size="md" full onClick={() => finish(true)}>
                  Continue as guest (local only)
                </DuoBtn>
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
