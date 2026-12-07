import React, { useState } from "react";
import {
  UserPlus,
  Trash2,
  PauseCircle,
  PlayCircle,
  Download,
  Search,
  Loader2,
  KeyRound,
  UserCheck,
  UserX,
} from "lucide-react";

const PLANS = [
  { id: "free-pilot", label: "Free Pilot" },
  { id: "student", label: "Student" },
  { id: "pro", label: "Pro (Future Billing)" },
  { id: "beta", label: "Beta Cohort" },
  { id: "admin", label: "Admin" },
];

export const AdminUsersPanel = React.memo(function AdminUsersPanel({
  adminEmail,
  authUser,
  users,
  accounts,
  players,
  nimConfigured,
  loadingUsers,
  onAddUser,
  onToggleActive,
  onChangePlan,
  onRemoveUser,
  onQuickGrantPlayer,
  onToggleAccountActive,
  onResetAccountPassword,
  onExportCsv,
}) {
  const [subTab, setSubTab] = useState("allowlist"); // allowlist | accounts | learners
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPlan, setNewPlan] = useState("free-pilot");
  const [newNote, setNewNote] = useState("");
  const [savingUser, setSavingUser] = useState(false);

  const [searchAllow, setSearchAllow] = useState("");
  const [searchAccounts, setSearchAccounts] = useState("");
  const [searchPlayers, setSearchPlayers] = useState("");
  const [resetTargetId, setResetTargetId] = useState(null);
  const [resetPwVal, setResetPwVal] = useState("");
  const [resettingPw, setResettingPw] = useState(false);

  async function submitNewUser(e) {
    e?.preventDefault();
    if (!newEmail.trim() || savingUser) return;
    setSavingUser(true);
    try {
      const ok = await onAddUser({
        email: newEmail.trim(),
        name: newName.trim(),
        plan: newPlan,
        note: newNote.trim(),
      });
      if (ok) {
        setNewEmail("");
        setNewName("");
        setNewNote("");
      }
    } finally {
      setSavingUser(false);
    }
  }

  async function submitResetPw(accId) {
    if (resetPwVal.length < 8 || resettingPw) return;
    setResettingPw(true);
    try {
      const ok = await onResetAccountPassword(accId, resetPwVal);
      if (ok) {
        setResetTargetId(null);
        setResetPwVal("");
      }
    } finally {
      setResettingPw(false);
    }
  }

  const shownAllow = users.filter(
    (u) => !searchAllow || (u.email + " " + u.name + " " + u.plan).toLowerCase().includes(searchAllow.toLowerCase())
  );
  const shownAccounts = accounts.filter(
    (a) => !searchAccounts || (a.email + " " + a.name + " " + a.role).toLowerCase().includes(searchAccounts.toLowerCase())
  );
  const shownPlayers = (players || [])
    .filter((r) => !searchPlayers || ((r.name || "") + " " + (r.email || "")).toLowerCase().includes(searchPlayers.toLowerCase()))
    .sort((a, b) => (b.xp || 0) - (a.xp || 0));

  return (
    <div className="space-y-4">
      {/* Sub-navigation bar inside Users & AI Access */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-1 text-xs">
          {[
            { id: "allowlist", label: `AI Allowlist (${users.length})` },
            { id: "accounts", label: `Accounts (${accounts.length})` },
            { id: "learners", label: `Firestore Learners (${(players || []).length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`h-8 px-3 rounded-lg font-medium transition-colors ${
                subTab === t.id
                  ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-mono ${
            nimConfigured
              ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
              : "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]"
          }`}
        >
          {nimConfigured ? "NVIDIA NIM Key Loaded" : "NIM Key Missing"}
        </span>
      </div>

      {/* Subtab 1: AI Allowlist */}
      {subTab === "allowlist" && (
        <section className="studio-card p-5 space-y-4">
          <form onSubmit={submitNewUser} className="grid sm:grid-cols-12 gap-2.5 bg-[var(--bg-subtle)] p-3.5 rounded-xl border border-[var(--border-soft)]">
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="student@email.com"
              className="sm:col-span-4 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 text-xs font-mono"
            />
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name (optional)"
              className="sm:col-span-3 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 text-xs"
            />
            <select
              value={newPlan}
              onChange={(e) => setNewPlan(e.target.value)}
              className="sm:col-span-2 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-2 text-xs"
            >
              {PLANS.filter((p) => p.id !== "admin").map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!newEmail.trim() || savingUser}
              className="sm:col-span-3 h-9 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              {savingUser ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} strokeWidth={1.6} />}
              Authorize Email
            </button>
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Optional note (e.g. Cohort A, Paid UPI ref, trial week)"
              className="sm:col-span-12 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] px-3 text-xs"
            />
          </form>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchAllow}
              onChange={(e) => setSearchAllow(e.target.value)}
              placeholder="Filter authorized emails..."
              className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] pl-8 pr-3 text-xs"
            />
          </div>

          {loadingUsers ? (
            <div className="py-6 text-center text-xs text-[var(--text-muted)]">
              <Loader2 size={16} className="animate-spin inline mr-1.5" /> Loading allowlist...
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl overflow-hidden max-h-96 overflow-y-auto">
              {shownAllow.map((u) => {
                const isPrimaryAdmin = u.email === adminEmail.toLowerCase();
                return (
                  <div key={u.email} className="px-4 py-3 bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-medium text-[var(--text-main)] break-all">{u.email}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-mono border ${
                            u.active
                              ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                              : "border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                          }`}
                        >
                          {u.active ? "Active" : "Paused"}
                        </span>
                        <span className="rounded bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]">
                          {u.plan}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {u.name ? `${u.name} · ` : ""}
                        {u.requestsCount || 0} AI calls
                        {u.note ? ` · ${u.note}` : ""}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <select
                        aria-label={`Plan for ${u.email}`}
                        value={u.plan}
                        onChange={(e) => onChangePlan(u, e.target.value)}
                        className="h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-2 text-[11px]"
                      >
                        {PLANS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onToggleActive(u)}
                        className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-main)] inline-flex items-center gap-1"
                      >
                        {u.active ? <PauseCircle size={13} /> : <PlayCircle size={13} />}
                        {u.active ? "Pause" : "Resume"}
                      </button>
                      {!isPrimaryAdmin && (
                        <button
                          type="button"
                          onClick={() => onRemoveUser(u.email)}
                          title="Remove from allowlist"
                          className="w-8 h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--sem-negative)] text-[var(--text-muted)] hover:text-[var(--sem-negative)] inline-flex items-center justify-center"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {shownAllow.length === 0 && (
                <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">No matching authorized users.</div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Subtab 2: Registered Accounts */}
      {subTab === "accounts" && (
        <section className="studio-card p-5 space-y-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchAccounts}
              onChange={(e) => setSearchAccounts(e.target.value)}
              placeholder="Filter registered accounts by name, email, or role..."
              className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] pl-8 pr-3 text-xs"
            />
          </div>
          <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl overflow-hidden max-h-96 overflow-y-auto">
            {shownAccounts.map((acc) => {
              const isSelfAdmin = acc.email === (authUser?.email || adminEmail || "").toLowerCase();
              return (
                <div key={acc.id} className="px-4 py-3 bg-[var(--bg-surface)] space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-[var(--text-main)]">{acc.name || "Learner"}</span>
                        <span className="font-mono text-[var(--text-secondary)] break-all">{acc.email}</span>
                        <span className="rounded bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]">
                          {acc.role}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-mono border ${
                            acc.active
                              ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                              : "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
                          }`}
                        >
                          {acc.active ? "Enabled" : "Disabled"}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {!isSelfAdmin && (
                        <button
                          type="button"
                          onClick={() => onQuickGrantPlayer({ email: acc.email, name: acc.name })}
                          className={`h-8 px-2.5 rounded-lg text-[11px] font-medium border transition-colors ${
                            acc.aiAuthorized
                              ? "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
                              : "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                          }`}
                        >
                          {acc.aiAuthorized ? "Revoke AI" : "Grant AI"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setResetTargetId(resetTargetId === acc.id ? null : acc.id);
                          setResetPwVal("");
                        }}
                        className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-main)] inline-flex items-center gap-1"
                      >
                        <KeyRound size={12} /> Reset PW
                      </button>
                      {!isSelfAdmin && (
                        <button
                          type="button"
                          onClick={() => onToggleAccountActive(acc)}
                          className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-main)] inline-flex items-center gap-1"
                        >
                          {acc.active ? <UserX size={12} /> : <UserCheck size={12} />}
                          {acc.active ? "Disable" : "Enable"}
                        </button>
                      )}
                    </div>
                  </div>
                  {resetTargetId === acc.id && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="password"
                        value={resetPwVal}
                        onChange={(e) => setResetPwVal(e.target.value)}
                        placeholder="New temporary password (min 8 chars)"
                        className="flex-1 min-w-[200px] h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={resetPwVal.length < 8 || resettingPw}
                        onClick={() => submitResetPw(acc.id)}
                        className="h-8 px-3 rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] text-xs font-medium disabled:opacity-40"
                      >
                        {resettingPw ? "Saving..." : "Save New Password"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {shownAccounts.length === 0 && (
              <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">No matching registered accounts.</div>
            )}
          </div>
        </section>
      )}

      {/* Subtab 3: Firestore Learners */}
      {subTab === "learners" && (
        <section className="studio-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              value={searchPlayers}
              onChange={(e) => setSearchPlayers(e.target.value)}
              placeholder="Search registered learners by name or email..."
              className="flex-1 min-w-[220px] h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-xs"
            />
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)]"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
          {players === null ? (
            <div className="text-xs text-[var(--text-muted)] py-4 text-center">
              <Loader2 size={14} className="animate-spin inline mr-1.5" /> Loading learners...
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-auto">
              {shownPlayers.map((r) => {
                const em = String(r.email || "").trim().toLowerCase();
                const isAllowed = em && users.some((u) => u.email === em && u.active);
                return (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--text-main)]">{r.name || "Anonymous"}</div>
                      <div className="text-[var(--text-muted)] break-all font-mono tabular-nums mt-0.5">
                        {r.email || "No email"} · Lv {r.level || 1} · {r.xp || 0} XP · {r.streak || 0}d
                      </div>
                    </div>
                    {em && em !== adminEmail.toLowerCase() && (
                      <button
                        type="button"
                        onClick={() => onQuickGrantPlayer(r)}
                        className={`h-8 px-3 rounded-lg text-[11px] font-medium border transition-colors ${
                          isAllowed
                            ? "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
                            : "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                        }`}
                      >
                        {isAllowed ? "Revoke AI" : "+ Grant AI"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
});
