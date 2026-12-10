import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  Lock,
  LogOut,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  Activity,
  Flame,
  Users,
  Cpu,
} from "lucide-react";
import {
  DEFAULT_NIM_MODEL,
  getAdminToken,
  clearAdminToken,
  adminLogin,
  adminListUsers,
  adminAddUser,
  adminUpdateUser,
  adminRemoveUser,
} from "../../utils/aiMentorApi.js";
import {
  adminListAccounts,
  adminUpdateAccount,
  adminResetAccountPassword,
} from "../../utils/authApi.js";
import { adminFetchAnalytics, adminClearAnalytics } from "../../utils/analyticsApi.js";
import { cloudAllPlayers, ADMIN_EMAIL } from "../../firebase.js";
import { UxHeatmapCanvas } from "./UxHeatmapCanvas.jsx";
import { AdminUxOverview } from "./AdminUxOverview.jsx";
import { AdminQuestionsPanel } from "./AdminQuestionsPanel.jsx";
import { AdminUsersPanel } from "./AdminUsersPanel.jsx";
import { AdminSystemPanel } from "./AdminSystemPanel.jsx";

const ADMIN_TABS = [
  { id: "overview", label: "Overview & UX", icon: Activity },
  { id: "heatmaps", label: "Cursor Heatmaps", icon: Flame },
  { id: "users", label: "Users & AI Access", icon: Users },
  { id: "system", label: "System & Health", icon: Cpu },
];

function formatDwellCompact(ms) {
  const secs = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  if (secs < 60) return `${secs}s`;
  return `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
}

export function AdminDashboard({ adminEmail = ADMIN_EMAIL, authUser = null, onAccessChanged }) {
  const isVerifiedAdmin = authUser?.role === "admin";
  const [unlocked, setUnlocked] = useState(() => isVerifiedAdmin || !!getAdminToken());
  const [passcode, setPasscode] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginErr, setLoginErr] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const [overviewTab, setOverviewTab] = useState("activity");
  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [players, setPlayers] = useState(null);
  const [nimConfigured, setNimConfigured] = useState(false);
  const [defaultModel, setDefaultModel] = useState(DEFAULT_NIM_MODEL);

  const [analytics, setAnalytics] = useState(null);
  const [screenFilter, setScreenFilter] = useState("all");
  const [deviceFilter, setDeviceFilter] = useState("all");
  const [loadingAll, setLoadingAll] = useState(false);
  const [clearingAnalytics, setClearingAnalytics] = useState(false);

  const [statusMsg, setStatusMsg] = useState("");
  const [errMsg, setErrMsg] = useState("");

  const loadAnalytics = useCallback(async (scr = screenFilter, dev = deviceFilter) => {
    try {
      const data = await adminFetchAnalytics({ screen: scr, device: dev });
      setAnalytics(data);
    } catch (e) {
      setErrMsg((prev) => prev || e?.message || "Could not load UX telemetry.");
    }
  }, [screenFilter, deviceFilter]);

  const loadDashboard = useCallback(async () => {
    setLoadingAll(true);
    setErrMsg("");
    try {
      const [allowData, accData, uxData] = await Promise.all([
        adminListUsers(),
        adminListAccounts().catch(() => ({ accounts: [] })),
        adminFetchAnalytics({ screen: screenFilter, device: deviceFilter }).catch(() => null),
      ]);
      setUsers(allowData.users || []);
      setAccounts(accData.accounts || []);
      setNimConfigured(!!allowData.nimConfigured);
      if (allowData.defaultModel) setDefaultModel(allowData.defaultModel);
      if (uxData) setAnalytics(uxData);
    } catch (e) {
      if (!isVerifiedAdmin && !getAdminToken()) setUnlocked(false);
      setErrMsg(e?.message || "Could not load admin telemetry.");
    } finally {
      setLoadingAll(false);
    }
  }, [isVerifiedAdmin, screenFilter, deviceFilter]);

  useEffect(() => {
    if (isVerifiedAdmin && !unlocked) setUnlocked(true);
  }, [isVerifiedAdmin, unlocked]);

  useEffect(() => {
    if (!unlocked) return;
    loadDashboard();
    cloudAllPlayers().then(setPlayers).catch(() => setPlayers([]));
  }, [unlocked, loadDashboard]);

  // Re-fetch filtered heatmap when user changes screen or device selector
  useEffect(() => {
    if (!unlocked) return;
    loadAnalytics(screenFilter, deviceFilter);
  }, [unlocked, screenFilter, deviceFilter, loadAnalytics]);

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

  async function handleAddUser({ email, name, plan, note }) {
    setErrMsg("");
    setStatusMsg("");
    try {
      const res = await adminAddUser({ email, name, plan, note, active: true });
      setUsers(res.users || []);
      setStatusMsg(`Authorized ${email.toLowerCase()} for Mentor access.`);
      loadDashboard();
      onAccessChanged && onAccessChanged();
      return true;
    } catch (err) {
      setErrMsg(err?.message || "Failed to add user.");
      return false;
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
      setStatusMsg(`Updated ${u.email} to "${plan}".`);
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
        setStatusMsg(`Authorized ${email} for Mentor access.`);
      }
      loadDashboard();
      onAccessChanged && onAccessChanged();
    } catch (err) {
      setErrMsg(err?.message || "Action failed.");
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

  async function handleResetAccountPassword(accId, pw) {
    setErrMsg("");
    setStatusMsg("");
    try {
      const res = await adminResetAccountPassword(accId, pw);
      setStatusMsg(res.message || "Password reset and active sessions cleared.");
      return true;
    } catch (err) {
      setErrMsg(err?.message || "Failed to reset password.");
      return false;
    }
  }

  async function handleClearAnalytics() {
    setClearingAnalytics(true);
    setErrMsg("");
    setStatusMsg("");
    try {
      await adminClearAnalytics();
      setScreenFilter("all");
      await loadAnalytics("all", deviceFilter);
      setStatusMsg("Cleared UX heatmap and telemetry history.");
    } catch (err) {
      setErrMsg(err?.message || "Failed to purge telemetry.");
    } finally {
      setClearingAnalytics(false);
    }
  }

  function exportCsv() {
    const rows = players || [];
    const data = [
      ["name", "email", "ai_authorized", "xp", "level", "streak"],
      ...rows.map((r) => {
        const em = String(r.email || "").trim().toLowerCase();
        const allowed = users.some((u) => u.email === em && u.active) ? "yes" : "no";
        return [r.name, r.email, allowed, r.xp, r.level, r.streak];
      }),
    ]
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
          <div className="text-xs font-mono text-[var(--sem-negative)]">Admin Studio</div>
          <h1 className="font-studio text-3xl font-medium mt-1">Admin &amp; UX Telemetry</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Inspect cursor heatmaps, UX friction, learner accounts, and AI Mentor access controls.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="studio-card p-6 max-w-md space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-main)]">
            <Lock size={16} strokeWidth={1.5} className="text-[var(--accent-primary-ink)]" />
            Unlock Admin Studio ({adminEmail})
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Enter your server <code className="font-mono text-[var(--text-main)]">ADMIN_PASSCODE</code> or sign in with an Admin account.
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
            {loginLoading ? "Unlocking..." : "Unlock Admin Studio"}
          </button>
        </form>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const activeAllowCount = users.filter((u) => u.active).length;
  const totalFriction = (summary.totalRageClicks || 0) + (summary.totalDeadClicks || 0);
  const totalInteractions = (summary.totalClicks || 0) + (summary.totalMoves || 0);
  const viewingQuestions = activeTab === "overview" && overviewTab === "questions";

  return (
    <div data-testid="admin-studio-console" className="space-y-5 pb-10">
      {/* Studio Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-mono text-[var(--accent-primary-ink)]">
            Admin Instrument Console · Zero-PII UX Telemetry
          </div>
          <h1 className="font-studio text-3xl font-medium mt-1">Admin &amp; UX Telemetry</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Cursor heatmaps, UX friction radar, account security, and AI Mentor allowlist
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isVerifiedAdmin && (
            <span className="rounded-full border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] px-2.5 py-1 text-[11px] font-mono text-[var(--sem-positive)]">
              Verified Admin
            </span>
          )}
          {!viewingQuestions && (
            <button
              type="button"
              onClick={loadDashboard}
              disabled={loadingAll}
              className="duo-btn inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-main)] disabled:opacity-50"
            >
              <RefreshCw size={14} strokeWidth={1.5} className={loadingAll ? "animate-spin" : ""} /> Refresh
            </button>
          )}
          {!isVerifiedAdmin && (
            <button
              type="button"
              onClick={() => {
                clearAdminToken();
                setUnlocked(false);
              }}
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

      {/* 6-Metric Instrument KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="studio-card p-3.5">
          <div className="text-[11px] font-mono text-[var(--text-muted)]">Sessions</div>
          <div className="text-2xl font-mono font-medium text-[var(--text-main)] tabular-nums mt-1">
            {(summary.totalSessions || 0).toLocaleString()}
          </div>
          <div className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5 truncate">
            {summary.desktopSessions || 0} desk · {summary.mobileSessions || 0} mob
          </div>
        </div>
        <div className="studio-card p-3.5">
          <div className="text-[11px] font-mono text-[var(--text-muted)]">Spatial Events</div>
          <div className="text-2xl font-mono font-medium text-[var(--accent-primary-ink)] tabular-nums mt-1">
            {totalInteractions.toLocaleString()}
          </div>
          <div className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5 tabular-nums">
            {summary.totalClicks || 0} clicks · {summary.totalMoves || 0} cursor
          </div>
        </div>
        <div className="studio-card p-3.5">
          <div className="text-[11px] font-mono text-[var(--text-muted)]">Avg Dwell</div>
          <div className="text-2xl font-mono font-medium text-[var(--text-main)] tabular-nums mt-1">
            {formatDwellCompact(summary.avgDwellMs)}
          </div>
          <div className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5">
            Scroll avg {summary.avgScrollPct || 0}%
          </div>
        </div>
        <div className="studio-card p-3.5">
          <div className="text-[11px] font-mono text-[var(--text-muted)]">UX Friction</div>
          <div
            className={`text-2xl font-mono font-medium tabular-nums mt-1 ${
              totalFriction > 0 ? "text-[var(--sem-warn)]" : "text-[var(--sem-positive)]"
            }`}
          >
            {totalFriction}
          </div>
          <div className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5 tabular-nums">
            {summary.totalRageClicks || 0} rage · {summary.totalDeadClicks || 0} dead
          </div>
        </div>
        <div className="studio-card p-3.5">
          <div className="text-[11px] font-mono text-[var(--text-muted)]">AI Allowlist</div>
          <div className="text-2xl font-mono font-medium text-[var(--text-main)] tabular-nums mt-1">
            {activeAllowCount}
            <span className="text-xs text-[var(--text-muted)]">/{users.length}</span>
          </div>
          <div className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5">
            {accounts.length} auth accounts
          </div>
        </div>
        <div className="studio-card p-3.5">
          <div className="text-[11px] font-mono text-[var(--text-muted)]">Top Viewport</div>
          <div className="text-xl font-mono font-medium text-[var(--text-main)] tabular-nums mt-1.5 truncate">
            {summary.topViewport || "—"}
          </div>
          <div className="text-[10px] font-mono text-[var(--text-muted)] mt-1">
            NIM: {nimConfigured ? "Ready" : "Missing"}
          </div>
        </div>
      </div>

      {/* Console Workspace Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-soft)] pb-3">
        {ADMIN_TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`admin-tab-${id}`}
              onClick={() => setActiveTab(id)}
              className={`h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors ${
                active
                  ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                  : "border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:border-[var(--border-strong)]"
              }`}
            >
              <Icon size={14} strokeWidth={1.6} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <nav aria-label="Overview and UX views" className="flex flex-wrap gap-2">
          {[{ id: "activity", label: "Activity" }, { id: "questions", label: "Questions" }].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={overviewTab === id}
              data-testid={`admin-tab-${id}`}
              onClick={() => setOverviewTab(id)}
              className="min-h-11 rounded-lg border border-[var(--border-soft)] px-3 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] aria-pressed:border-[var(--accent-primary-border)] aria-pressed:bg-[var(--accent-primary-soft)] aria-pressed:text-[var(--accent-primary-ink)]"
            >
              {label}
            </button>
          ))}
        </nav>
      )}

      {viewingQuestions && <AdminQuestionsPanel />}

      {activeTab === "overview" && !viewingQuestions && (
        <AdminUxOverview
          analytics={analytics}
          onInspectScreenHeatmap={(scr) => {
            setScreenFilter(scr || "all");
            setActiveTab("heatmaps");
          }}
        />
      )}

      {activeTab === "heatmaps" && (
        <UxHeatmapCanvas
          analytics={analytics}
          screenFilter={screenFilter}
          deviceFilter={deviceFilter}
          onChangeScreen={setScreenFilter}
          onChangeDevice={setDeviceFilter}
          onClearAnalytics={handleClearAnalytics}
          clearing={clearingAnalytics}
        />
      )}

      {activeTab === "users" && (
        <AdminUsersPanel
          adminEmail={adminEmail}
          authUser={authUser}
          users={users}
          accounts={accounts}
          players={players}
          nimConfigured={nimConfigured}
          loadingUsers={loadingAll}
          onAddUser={handleAddUser}
          onToggleActive={handleToggleActive}
          onChangePlan={handleChangePlan}
          onRemoveUser={handleRemoveUser}
          onQuickGrantPlayer={handleQuickGrantPlayer}
          onToggleAccountActive={handleToggleAccountActive}
          onResetAccountPassword={handleResetAccountPassword}
          onExportCsv={exportCsv}
        />
      )}

      {activeTab === "system" && (
        <AdminSystemPanel
          defaultModel={defaultModel}
          nimConfigured={nimConfigured}
          analyticsSummary={summary}
          onClearAnalytics={handleClearAnalytics}
          clearingAnalytics={clearingAnalytics}
        />
      )}
    </div>
  );
}
