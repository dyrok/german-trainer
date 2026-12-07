import React, { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail, User, AlertCircle, X, ShieldCheck } from "lucide-react";
import { authLogin, authRegister } from "../../utils/authApi.js";

/**
 * Reusable password-backed Sign In / Create Account form.
 * Used both inside Onboarding Step 3 and in the standalone AuthModal dialog.
 */
export function AuthForm({
  initialMode = "login",
  initialEmail = "",
  initialName = "",
  submitLabelLogin = "Sign in",
  submitLabelRegister = "Create account",
  onSuccess,
  footer = null,
}) {
  const [mode, setMode] = useState(initialMode === "register" ? "register" : "login");
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const isRegister = mode === "register";
  const emailValid = /\S+@\S+\.\S+/.test(email.trim());
  const pwValid = password.length >= 8;
  const canSubmit = !loading && emailValid && pwValid && (!isRegister || name.trim().length >= 1);

  async function handleSubmit(e) {
    e?.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setErr("");
    try {
      const res = isRegister
        ? await authRegister({ name: name.trim(), email: email.trim(), password })
        : await authLogin({ email: email.trim(), password });
      onSuccess && onSuccess(res.user, res);
    } catch (error) {
      setErr(error?.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-1 gap-1">
        <button
          type="button"
          onClick={() => { setMode("login"); setErr(""); }}
          className={`h-8 rounded-lg text-xs font-medium transition-colors ${
            mode === "login"
              ? "bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm border border-[var(--border-soft)]"
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => { setMode("register"); setErr(""); }}
          className={`h-8 rounded-lg text-xs font-medium transition-colors ${
            mode === "register"
              ? "bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm border border-[var(--border-soft)]"
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          Create account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {isRegister && (
          <div>
            <label htmlFor="auth-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Full name
            </label>
            <div className="relative">
              <User size={15} className="absolute left-3 top-2.5 text-[var(--text-muted)]" aria-hidden="true" />
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Lovelace"
                autoComplete="name"
                className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] pl-9 pr-3 text-sm"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Email address
          </label>
          <div className="relative">
            <Mail size={15} className="absolute left-3 top-2.5 text-[var(--text-muted)]" aria-hidden="true" />
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              autoComplete="email"
              className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] pl-9 pr-3 text-sm"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="auth-password" className="block text-xs font-medium text-[var(--text-secondary)]">
              Password
            </label>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              {isRegister ? "Min 8 characters" : ""}
            </span>
          </div>
          <div className="relative">
            <Lock size={15} className="absolute left-3 top-2.5 text-[var(--text-muted)]" aria-hidden="true" />
            <input
              id="auth-password"
              type={showPw ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password (min 8 chars)"
              autoComplete={isRegister ? "new-password" : "current-password"}
              className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] pl-9 pr-10 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-2 top-1.5 w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {isRegister && password.length > 0 && password.length < 8 && (
            <p className="mt-1 text-[11px] text-[var(--sem-warn)]">
              Add {8 - password.length} more character{8 - password.length === 1 ? "" : "s"}.
            </p>
          )}
        </div>

        {err && (
          <div className="rounded-lg border border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] px-3 py-2 text-xs text-[var(--sem-negative)] flex items-start gap-2">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{err}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="duo-btn w-full h-10 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-40 transition-colors"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} strokeWidth={1.6} />}
          {loading ? (isRegister ? "Creating account..." : "Signing in...") : (isRegister ? submitLabelRegister : submitLabelLogin)}
        </button>
      </form>

      {footer}
    </div>
  );
}

export function AuthModal({ open, initialMode = "login", onClose, onSuccess }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[0_12px_36px_rgba(25,24,22,0.16)] dark:shadow-none space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono text-[var(--accent-primary-ink)]">Argon2id · Verified Session</div>
            <h2 id="auth-modal-title" className="font-studio text-xl font-medium text-[var(--text-main)] mt-0.5">
              AlgoLingo Account
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Sync your XP, leaderboard rank, and authorized NVIDIA NIM AI Mentor access across devices.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <X size={16} />
          </button>
        </div>

        <AuthForm
          initialMode={initialMode}
          onSuccess={(user, raw) => {
            onSuccess && onSuccess(user, raw);
            onClose && onClose();
          }}
        />
      </div>
    </div>
  );
}
