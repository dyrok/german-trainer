import React, { useState } from "react";
import { Sparkles, Loader2, ShieldCheck, Database, Trash2 } from "lucide-react";
import { NIM_MODELS, DEFAULT_NIM_MODEL, adminTestNim } from "../../utils/aiMentorApi.js";

function formatBytes(b) {
  const n = Number(b) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export const AdminSystemPanel = React.memo(function AdminSystemPanel({
  defaultModel = DEFAULT_NIM_MODEL,
  nimConfigured,
  analyticsSummary,
  onClearAnalytics,
  clearingAnalytics = false,
}) {
  const [testModel, setTestModel] = useState(defaultModel);
  const [testingNim, setTestingNim] = useState(false);
  const [nimResult, setNimResult] = useState(null);
  const [confirmPurge, setConfirmPurge] = useState(false);

  async function handleTestNim() {
    setTestingNim(true);
    setNimResult(null);
    try {
      const res = await adminTestNim(testModel);
      setNimResult(res);
    } catch (err) {
      setNimResult({ ok: false, error: err?.message || "Test failed" });
    } finally {
      setTestingNim(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Live NIM Connection Diagnostic */}
      <section className="lg:col-span-7 studio-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[var(--accent-primary-ink)]" />
            <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">NVIDIA NIM Model Connection</h2>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-mono ${
              nimConfigured
                ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                : "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]"
            }`}
          >
            {nimConfigured ? "Key Loaded" : "Key Missing"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={testModel}
            onChange={(e) => setTestModel(e.target.value)}
            className="flex-1 min-w-[220px] h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-xs font-mono"
          >
            {NIM_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} ({m.id})
              </option>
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

      {/* Telemetry Storage & Security Posture */}
      <section className="lg:col-span-5 studio-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-[var(--sem-positive)]" />
          <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">Telemetry &amp; Security</h2>
        </div>
        <div className="space-y-2 text-xs">
          <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 py-2 flex justify-between">
            <span className="text-[var(--text-secondary)]">PII &amp; Keystroke Redaction</span>
            <span className="font-mono text-[var(--sem-positive)]">Enforced</span>
          </div>
          <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 py-2 flex justify-between">
            <span className="text-[var(--text-secondary)]">Admin Screen Exclusion</span>
            <span className="font-mono text-[var(--sem-positive)]">Active</span>
          </div>
          <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 py-2 flex justify-between">
            <span className="text-[var(--text-secondary)] inline-flex items-center gap-1.5">
              <Database size={12} /> Heatmap Store Size
            </span>
            <span className="font-mono text-[var(--text-main)] tabular-nums">
              {formatBytes(analyticsSummary?.storeBytes)}
            </span>
          </div>
        </div>

        <div className="pt-1 flex items-center justify-between gap-2">
          {!confirmPurge ? (
            <button
              type="button"
              onClick={() => setConfirmPurge(true)}
              className="h-8 px-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--sem-negative)] inline-flex items-center gap-1.5"
            >
              <Trash2 size={13} /> Reset UX Telemetry Store
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={clearingAnalytics}
                onClick={async () => {
                  await onClearAnalytics();
                  setConfirmPurge(false);
                }}
                className="h-8 px-3 rounded-lg bg-[var(--sem-negative)] text-white text-xs font-medium disabled:opacity-50"
              >
                {clearingAnalytics ? "Purging..." : "Confirm Purge All Telemetry"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmPurge(false)}
                className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] text-xs text-[var(--text-muted)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
});
