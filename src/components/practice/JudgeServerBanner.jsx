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

  if (!status.checked || status.ok) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-3.5 py-2 text-xs">
      <div className="flex items-center gap-2 min-w-0">
        <AlertTriangle size={14} strokeWidth={1.75} className="text-[var(--sem-warn)] shrink-0" />
        <span className="font-medium text-[var(--text-main)] truncate">
          Reconnecting to C++ runner…
        </span>
      </div>
      <button
        type="button"
        onClick={probe}
        disabled={testing}
        aria-label="Retry C++ runner connection"
        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] h-7 px-2.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] disabled:opacity-50 shrink-0"
      >
        <RefreshCw size={12} strokeWidth={1.5} className={testing ? "animate-spin" : ""} />
        Retry
      </button>
    </div>
  );
});

export default JudgeServerBanner;
