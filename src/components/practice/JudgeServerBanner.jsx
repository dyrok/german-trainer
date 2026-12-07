import React, { useState, useEffect, useCallback } from "react";
import { Server, RefreshCw, CheckCircle2, AlertTriangle, Settings2 } from "lucide-react";
import {
  checkCppLabHealth,
  getCppLabBaseUrl,
  setCppLabBaseUrl,
} from "../../utils/cppLabApi.js";

/**
 * Compact Rust C++17 Judge connection indicator with expandable Custom Domain URL settings.
 */
export const JudgeServerBanner = React.memo(function JudgeServerBanner({ onStatusChange }) {
  const [status, setStatus] = useState({ checked: false, ok: false, compiler: "", error: "" });
  const [testing, setTesting] = useState(false);
  const [openConfig, setOpenConfig] = useState(false);
  const [urlInput, setUrlInput] = useState(() => getCppLabBaseUrl());

  const probe = useCallback(async () => {
    setTesting(true);
    const res = await checkCppLabHealth();
    const next = {
      checked: true,
      ok: !!res.ok,
      compiler: res.compiler || "",
      version: res.compilerVersion || "",
      error: res.error || "",
    };
    setStatus(next);
    setTesting(false);
    onStatusChange && onStatusChange(next);
  }, [onStatusChange]);

  useEffect(() => {
    probe();
  }, [probe]);

  const handleSave = async (e) => {
    e.preventDefault();
    setCppLabBaseUrl(urlInput);
    await probe();
  };

  const handleReset = async () => {
    setUrlInput("");
    setCppLabBaseUrl("");
    await probe();
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {status.ok ? (
            <CheckCircle2 size={14} strokeWidth={1.75} className="text-[var(--sem-positive)] shrink-0" />
          ) : (
            <AlertTriangle size={14} strokeWidth={1.75} className="text-[var(--sem-warn)] shrink-0" />
          )}
          <span className="font-medium text-[var(--text-main)] truncate">
            {!status.checked
              ? "Checking Rust C++17 Judge…"
              : status.ok
              ? `Rust C++17 Judge connected (${status.compiler || "g++"})`
              : "Rust Judge offline · drafts saved locally"}
          </span>
          {status.ok && getCppLabBaseUrl() && (
            <span className="hidden sm:inline font-mono text-[11px] text-[var(--text-muted)] truncate max-w-[220px]">
              {getCppLabBaseUrl()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={probe}
            disabled={testing}
            aria-label="Re-check Rust Judge connection"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] h-7 px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] disabled:opacity-50"
          >
            <RefreshCw size={12} strokeWidth={1.5} className={testing ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Test</span>
          </button>
          <button
            type="button"
            onClick={() => setOpenConfig((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] h-7 px-2.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)]"
          >
            <Settings2 size={12} strokeWidth={1.5} />
            <span>{openConfig ? "Close" : "Server URL"}</span>
          </button>
        </div>
      </div>

      {openConfig && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5 text-xs"
        >
          <div className="flex items-center gap-1.5 font-medium text-[var(--text-main)]">
            <Server size={14} strokeWidth={1.5} className="text-[var(--accent-primary-ink)]" />
            Rust Judge Backend URL (leave blank for local `/api/cpp` proxy)
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://cpp-judge.yourdomain.com"
              className="flex-1 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-mono text-[var(--text-main)]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={testing}
                className="duo-btn rounded-lg bg-[var(--cta-bg)] text-[var(--cta-text)] h-9 px-3 text-xs font-medium"
              >
                Save &amp; Test
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] h-9 px-3 text-xs font-medium text-[var(--text-secondary)]"
              >
                Default
              </button>
            </div>
          </div>
          <div className="text-[11px] text-[var(--text-muted)] font-mono">
            Local dev: <code>cd server/cpp-lab-rs &amp;&amp; cargo run --release</code> (listens on port 8787)
          </div>
        </form>
      )}
    </div>
  );
});

export default JudgeServerBanner;
