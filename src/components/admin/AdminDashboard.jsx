import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck, UserPlus, Trash2, PauseCircle, PlayCircle, Download,
  Search, Loader2, Sparkles, Lock, LogOut, CheckCircle2, AlertCircle, RefreshCw, KeyRound, UserCheck, UserX,
} from "lucide-react";
import {
  NIM_MODELS,
  DEFAULT_NIM_MODEL,
  getAdminToken,
  clearAdminToken,
  adminLogin,
  adminListUsers,
  adminAddUser,
  adminUpdateUser,
  adminRemoveUser,
  adminTestNim,
} from "../../utils/aiMentorApi.js";
import {
  adminListAccounts,
  adminUpdateAccount,
  adminResetAccountPassword,
} from "../../utils/authApi.js";
import { cloudAllPlayers, ADMIN_EMAIL } from "../../firebase.js";

const PLANS = [
  { id: "free-pilot", label: "Free Pilot" },
  { id: "student", label: "Student" },
  { id: "pro", label: "Pro (Future Billing)" },
  { id: "beta", label: "Beta Cohort" },
  { id: "admin", label: "Admin" },
];

export function AdminDashboard({ adminEmail = ADMIN_EMAIL, authUser = null, onAccessChanged }) {
  const isVerifiedAdmin = authUser?.role === "admin";
  const [unlocked, setUnlocked] = useState(() => isVerifiedAdmin || !!getAdminToken());
  const [passcode, setPasscode] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginErr, setLoginErr] = useState("");

  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [searchAccounts, setSearchAccounts] = useState("");
  const [resetTargetId, setResetTargetId] = useState(null);
  const [resetPwVal, setResetPwVal] = useState("");
  const [resettingPw, setResettingPw] = useState(false);
  const [nimConfigured, setNimConfigured] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");

  // Add user form
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPlan, setNewPlan] = useState("free-pilot");
  const [newNote, setNewNote] = useState("");
  const [savingUser, setSavingUser] = useState(false);
  const [searchAllow, setSearchAllow] = useState("");

  // NIM Live Test
  const [testModel, setTestModel] = useState(DEFAULT_NIM_MODEL);
  const [testingNim, setTestingNim] = useState(false);
  const [nimResult, setNimResult] = useState(null);

  // Firestore Learners
  const [players, setPlayers] = useState(null);
  const [searchPlayers, setSearchPlayers] = useState("");

  const loadAllowlist = useCallback(async () => {
    setLoadingUsers(true);
    setErrMsg("");
    try {
      const [allowData, accData] = await Promise.all([
        adminListUsers(),
        adminListAccounts().catch(() => ({ accounts: [] })),
      ]);
      setUsers(allowData.users || []);
      setAccounts(accData.accounts || []);
      setNimConfigured(!!allowData.nimConfigured);
      if (allowData.defaultModel) setTestModel(allowData.defaultModel);
    } catch (e) {
      if (!isVerifiedAdmin && !getAdminToken()) setUnlocked(false);
      setErrMsg(e?.message || "Could not load authorized users.");
    } finally {
      setLoadingUsers(false);
    }
  }, [isVerifiedAdmin]);

  useEffect(() => {
    if (isVerifiedAdmin && !unlocked) setUnlocked(true);
  }, [isVerifiedAdmin, unlocked]);

  useEffect(() => {
    if (!unlocked) return;
    loadAllowlist();
    cloudAllPlayers().then(setPlayers);
  }, [unlocked, loadAllowlist]);

  async function handleUnlock(e) {
    e?.preventDefault();
    if (!passcode.trim()) return;
    setLoginLoading(true);
    setLoginErr("");
    try {
      await adminLogin(adminEmail, passcode.trim());
      setUnlocked(true);
      setPasscode("");
    } catch (err) {
      setLoginErr(err?.message || "Invalid admin passcode.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleAddUser(e) {
    e?.preventDefault();
    if (!newEmail.trim() || savingUser) return;
    setSavingUser(true);
    setErrMsg("");
    setStatusMsg("");
    try {
      const res = await adminAddUser({
        email: newEmail.trim(),
        name: newName.trim(),
        plan: newPlan,
        note: newNote.trim(),
        active: true,
      });
      setUsers(res.users || []);
      setStatusMsg(`Authorized ${newEmail.trim().toLowerCase()} for NVIDIA NIM access.`);
      setNewEmail("");
      setNewName("");
      setNewNote("");
      loadAllowlist();
      onAccessChanged && onAccessChanged();
    } catch (err) {
      setErrMsg(err?.message || "Failed to add user.");
    } finally {
      setSavingUser(false);
    }
  }

  async function handleToggleAccountActive(acc) {
    setErrMsg("");
    setStatusMsg("");
    try {
      const res = await adminUpdateAccount(acc.id, { active: !acc.active });
      setAccounts(res.accounts || []);
      setStatusMsg(`${!acc.active ? "Enabled" : "Disabled"} account for ${acc.email}.`);
    } catch (err) {
      setErrMsg(err?.message || "Failed to update account.");
    }
  }

  async function handleResetAccountPassword(accId) {
    if (resetPwVal.length < 8 || resettingPw) return;
    setResettingPw(true);
    setErrMsg("");
    setStatusMsg("");
    try {
      const res = await adminResetAccountPassword(accId, resetPwVal);
      setStatusMsg(res.message || "Password reset and active sessions cleared.");
      setResetTargetId(null);
      setResetPwVal("");
    } catch (err) {
      setErrMsg(err?.message || "Failed to reset password.");
    } finally {
      setResettingPw(false);
    }
  }

  async function handleToggleActive(u) {
    setErrMsg("");
    setStatusMsg("");
    try {
      const res = await adminUpdateUser(u.email, { active: !u.active });
      setUsers(res.users || []);
      setStatusMsg(`${!u.active ? "Resumed" : "Paused"} AI access for ${u.email}.`);
      onAccessChanged && onAccessChanged();
    } catch (err) {
      setErrMsg(err?.message || "Failed to update user.");
    }
  }

  async function handleChangePlan(u, plan) {
    setErrMsg("");
    try {
      const res = await adminUpdateUser(u.email, { plan });
      setUsers(res.users || []);
      setStatusMsg(`Updated ${u.email} to plan "${plan}".`);
    } catch (err) {
      setErrMsg(err?.message || "Failed to update plan.");
    }
  }

  async function handleRemoveUser(email) {
    setErrMsg("");
    setStatusMsg("");
    try {
      const res = await adminRemoveUser(email);
      setUsers(res.users || []);
      setStatusMsg(`Removed ${email} from AI allowlist.`);
      onAccessChanged && onAccessChanged();
    } catch (err) {
      setErrMsg(err?.message || "Failed to remove user.");
    }
  }

  async function handleQuickGrantPlayer(player) {
    const email = String(player?.email || "").trim().toLowerCase();
    if (!email) return;
    setErrMsg("");
    setStatusMsg("");
    try {
      const existing = users.find((u) => u.email === email);
      if (existing && existing.active) {
        const res = await adminRemoveUser(email);
        setUsers(res.users || []);
        setStatusMsg(`Revoked AI access from ${email}.`);
      } else {
        const res = await adminAddUser({
          email,
          name: player.name || "",
          plan: "student",
          note: "Granted from registered learners",
          active: true,
        });
        setUsers(res.users || []);
        setStatusMsg(`Authorized ${email} for NVIDIA NIM access.`);
      }
      onAccessChanged && onAccessChanged();
    } catch (err) {
      setErrMsg(err?.message || "Action failed.");
    }
  }

  async function handleTestNim() {
    setTestingNim(true);
    setNimResult(null);
    setErrMsg("");
    try {
      const res = await adminTestNim(testModel);
      setNimResult(res);
    } catch (err) {
      setNimResult({ ok: false, error: err?.message || "Test failed" });
    } finally {
      setTestingNim(false);
    }
  }

  function exportCsv() {
    const rows = players || [];
    const data = [["name", "email", "ai_authorized", "xp", "level", "streak"], ...rows.map((r) => {
      const em = String(r.email || "").trim().toLowerCase();
      const allowed = users.some((u) => u.email === em && u.active) ? "yes" : "no";
      return [r.name, r.email, allowed, r.xp, r.level, r.streak];
    })]
      .map((a) => a.map((x) => `"${(x ?? "").toString().replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "algolingo_users.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 800);
  }

  if (!unlocked) {
    return (
      <div className="space-y-6">
        <div>
          <div className="text-xs font-mono text-[var(--sem-negative)]">Admin Control</div>
          <h1 className="font-studio text-3xl font-medium mt-1">Admin Dashboard</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Control which learner emails can access the NVIDIA NIM AI Mentor (billing-ready access list).
          </p>
        </div>

        <form onSubmit={handleUnlock} className="studio-card p-6 max-w-md space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)]">
            <Lock size={16} strokeWidth={1.5} className="text-[var(--accent-primary-ink)]" />
            Unlock Admin Session ({adminEmail})
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Enter your server <code className="font-mono text-[var(--text-main)]">ADMIN_PASSCODE</code> to add or remove authorized emails and test NVIDIA NIM models.
          </p>
          <div>
            <label htmlFor="admin-passcode-input" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Admin passcode
            </label>
            <input
              id="admin-passcode-input"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter admin passcode"
              className="w-full h-10 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-sm font-mono"
            />
          </div>
          {loginErr && (
            <div className="text-xs text-[var(--sem-negative)] flex items-center gap-1.5">
              <AlertCircle size={14} strokeWidth={1.5} /> {loginErr}
            </div>
          )}
          <button
            type="submit"
            disabled={!passcode.trim() || loginLoading}
            className="duo-btn w-full h-10 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {loginLoading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} strokeWidth={1.5} />}
            {loginLoading ? "Unlocking..." : "Unlock Admin Dashboard"}
          </button>
        </form>
      </div>
    );
  }

  const shownAccounts = accounts.filter(
    (a) => !searchAccounts || (a.email + " " + a.name + " " + a.role).toLowerCase().includes(searchAccounts.toLowerCase())
  );

  const shownAllow = users.filter(
    (u) => !searchAllow || (u.email + " " + u.name + " " + u.plan).toLowerCase().includes(searchAllow.toLowerCase())
  );

  const shownPlayers = (players || [])
    .filter((r) => !searchPlayers || ((r.name || "") + " " + (r.email || "")).toLowerCase().includes(searchPlayers.toLowerCase()))
    .sort((a, b) => (b.xp || 0) - (a.xp || 0));

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-mono text-[var(--accent-primary-ink)]">Admin Control · Ready for Payment Gate</div>
          <h1 className="font-studio text-3xl font-medium mt-1">Admin Dashboard</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Only active emails listed below can invoke your server-side NVIDIA NIM AI key.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isVerifiedAdmin && (
            <span className="rounded-full border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-2.5 py-1 text-[11px] font-mono text-[var(--sem-positive)]">
              Verified Session
            </span>
          )}
          <button
            type="button"
            onClick={loadAllowlist}
            className="duo-btn inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-main)]"
          >
            <RefreshCw size={14} strokeWidth={1.5} /> Refresh
          </button>
          {!isVerifiedAdmin && (
            <button
              type="button"
              onClick={() => { clearAdminToken(); setUnlocked(false); }}
              className="duo-btn inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--sem-negative)]"
            >
              <LogOut size={14} strokeWidth={1.5} /> Lock
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-4 py-2.5 text-xs font-medium text-[var(--sem-positive)] flex items-center gap-2">
          <CheckCircle2 size={15} strokeWidth={1.75} /> {statusMsg}
        </div>
      )}
      {errMsg && (
        <div className="rounded-xl border border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] px-4 py-2.5 text-xs font-medium text-[var(--sem-negative)] flex items-center gap-2">
          <AlertCircle size={15} strokeWidth={1.75} /> {errMsg}
        </div>
      )}

      {/* Card 1: Authorize Email + Active Allowlist */}
      <section className="studio-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">
              Authorized AI Emails ({users.length})
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Add a student email to grant immediate AI Mentor access, pause them, or remove them.
            </p>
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

        <form onSubmit={handleAddUser} className="grid sm:grid-cols-12 gap-2.5 bg-[var(--bg-subtle)] p-3.5 rounded-xl border border-[var(--border-soft)]">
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
              <option key={p.id} value={p.id}>{p.label}</option>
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
          <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl overflow-hidden max-h-80 overflow-y-auto">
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
                      {u.name ? `${u.name} · ` : ""}{u.requestsCount || 0} AI calls
                      {u.note ? ` · ${u.note}` : ""}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      aria-label={`Plan for ${u.email}`}
                      value={u.plan}
                      onChange={(e) => handleChangePlan(u, e.target.value)}
                      className="h-8 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-2 text-[11px]"
                    >
                      {PLANS.map((p) => (
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(u)}
                      title={u.active ? "Pause AI access" : "Resume AI access"}
                      className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-main)] inline-flex items-center gap-1"
                    >
                      {u.active ? <PauseCircle size={13} /> : <PlayCircle size={13} />}
                      {u.active ? "Pause" : "Resume"}
                    </button>
                    {!isPrimaryAdmin && (
                      <button
                        type="button"
                        onClick={() => handleRemoveUser(u.email)}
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

      {/* Card 2: NVIDIA NIM Health Check */}
      <section className="studio-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-[var(--accent-primary-ink)]" />
          <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">NVIDIA NIM Model Connection</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={testModel}
            onChange={(e) => setTestModel(e.target.value)}
            className="flex-1 min-w-[220px] h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-xs font-mono"
          >
            {NIM_MODELS.map((m) => (
              <option key={m.id} value={m.id}>{m.label} ({m.id})</option>
            ))}
          </select>
          <button
            type="button"
            disabled={testingNim}
            onClick={handleTestNim}
            className="h-9 px-4 rounded-lg bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] text-xs font-medium inline-flex items-center gap-2 disabled:opacity-40"
          >
            {testingNim ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {testingNim ? "Testing..." : "Run Live NIM Test"}
          </button>
        </div>
        {nimResult && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs ${
              nimResult.ok
                ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--text-main)]"
                : "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
            }`}
          >
            {nimResult.ok ? (
              <div className="space-y-1">
                <div className="font-mono text-[var(--sem-positive)]">
                  Connected · {nimResult.model} · {nimResult.latencyMs} ms
                </div>
                <div>{nimResult.reply}</div>
              </div>
            ) : (
              <div>{nimResult.error}</div>
            )}
          </div>
        )}
      </section>

      {/* Card 3: Registered Accounts (Argon2id Auth Management) */}
      <section className="studio-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">
              Registered Accounts ({accounts.length})
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Manage real password-authenticated accounts: grant AI access, disable accounts, or issue temporary passwords.
            </p>
          </div>
        </div>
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
        <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl overflow-hidden max-h-80 overflow-y-auto">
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
                        onClick={() => handleQuickGrantPlayer({ email: acc.email, name: acc.name })}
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
                      onClick={() => { setResetTargetId(resetTargetId === acc.id ? null : acc.id); setResetPwVal(""); }}
                      className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-main)] inline-flex items-center gap-1"
                    >
                      <KeyRound size={12} /> Reset PW
                    </button>
                    {!isSelfAdmin && (
                      <button
                        type="button"
                        onClick={() => handleToggleAccountActive(acc)}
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
                      onClick={() => handleResetAccountPassword(acc.id)}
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

      {/* Card 4: Firestore Learners */}
      <section className="studio-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">
              Registered Learners ({(players || []).length})
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Grant or revoke NVIDIA NIM access directly for signed-in learners.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)]"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
        <input
          value={searchPlayers}
          onChange={(e) => setSearchPlayers(e.target.value)}
          placeholder="Search registered learners by name or email..."
          className="w-full h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-xs"
        />
        {players === null ? (
          <div className="text-xs text-[var(--text-muted)] py-4 text-center">
            <Loader2 size={14} className="animate-spin inline mr-1.5" /> Loading learners...
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-auto">
            {shownPlayers.map((r) => {
              const em = String(r.email || "").trim().toLowerCase();
              const isAllowed = em && users.some((u) => u.email === em && u.active);
              return (
                <div key={r.id} className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--text-main)]">{r.name || "Anonymous"}</div>
                    <div className="text-[var(--text-muted)] break-all font-mono tabular-nums mt-0.5">
                      {r.email || "No email"} · Lv {r.level || 1} · {r.xp || 0} XP · {r.streak || 0}d
                    </div>
                  </div>
                  {em && em !== adminEmail.toLowerCase() && (
                    <button
                      type="button"
                      onClick={() => handleQuickGrantPlayer(r)}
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
    </div>
  );
}
