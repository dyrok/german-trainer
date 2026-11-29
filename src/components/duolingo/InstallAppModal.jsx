import React from "react";
import { X, Download, Smartphone, Laptop, Share, PlusSquare, CheckCircle2, WifiOff } from "lucide-react";
import { AlgoMascot, DuoBtn } from "./Mascot.jsx";
import { AppleSheetModal } from "./ApplePrimitives.jsx";

export function isStandaloneMode() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator?.standalone === true
  );
}

export function detectInstallPlatform() {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) return "ios";
  const isMac = /Macintosh|Mac OS X/.test(ua);
  const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua);
  if (isMac && isSafari) return "macos-safari";
  if (/Chrome|Edg|OPR|Android/.test(ua)) return "chromium";
  return "other";
}

export function InstallAppModal({ isOpen = true, installPrompt, onInstallSuccess, onClose }) {
  const platform = detectInstallPlatform();
  const standalone = isStandaloneMode();

  async function triggerNativeInstall() {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        onInstallSuccess && onInstallSuccess();
        onClose();
      }
    } catch {}
  }

  return (
    <AppleSheetModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-md"
      ariaLabel="Install AlgoLingo"
    >
      <div className="bg-[var(--bg-subtle)] border-b border-[var(--border-soft)] px-6 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="AlgoLingo" className="w-9 h-9 rounded-lg border border-[var(--border-soft)]" />
          <div>
            <div className="text-xs font-mono text-[var(--text-muted)]">Desktop and mobile app</div>
            <h2 className="font-studio text-lg font-medium leading-tight text-[var(--text-main)]">Install AlgoLingo</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close install dialog"
          className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center justify-center shrink-0 transition-colors"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>

      <div className="p-6 space-y-4 overflow-y-auto">
        <div className="flex items-center gap-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] p-4">
          <AlgoMascot mood="cheer" size={48} className="shrink-0" />
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Launch directly from your Dock, Home Screen, or App Launcher in standalone mode with offline access.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3 flex items-center gap-2 font-medium text-[var(--text-main)]">
            <WifiOff size={16} strokeWidth={1.5} className="text-[var(--text-muted)] shrink-0" /> Offline labs and Code 100
          </div>
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3 flex items-center gap-2 font-medium text-[var(--text-main)]">
            <CheckCircle2 size={16} strokeWidth={1.5} className="text-[var(--text-muted)] shrink-0" /> Standalone window
          </div>
        </div>

        {standalone ? (
          <div className="rounded-xl border border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] p-4 text-center space-y-1">
            <div className="text-sm font-medium text-[var(--sem-positive)]">Installed and running standalone</div>
            <p className="text-xs text-[var(--text-secondary)]">AlgoLingo is active in standalone mode</p>
          </div>
        ) : installPrompt ? (
          <div className="space-y-2">
            <DuoBtn variant="primary" size="lg" full onClick={triggerNativeInstall}>
              <Download size={16} strokeWidth={1.5} /> Install app
            </DuoBtn>
            <p className="text-xs text-center text-[var(--text-muted)]">
              Adds AlgoLingo directly to your OS apps via native browser install
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              {platform === "ios" ? <Smartphone size={16} strokeWidth={1.5} /> : <Laptop size={16} strokeWidth={1.5} />}
              {platform === "ios"
                ? "iPhone / iPad (Safari)"
                : platform === "macos-safari"
                ? "macOS Safari to Dock"
                : "Chrome / Edge / Brave"}
            </div>
            {platform === "ios" ? (
              <ol className="text-xs space-y-2 text-[var(--text-secondary)] list-decimal pl-4">
                <li>
                  Tap the <span className="inline-flex items-center gap-1 font-medium text-[var(--text-main)]"><Share size={14} strokeWidth={1.5} /> Share</span> button in Safari&apos;s toolbar
                </li>
                <li>
                  Scroll and tap <span className="inline-flex items-center gap-1 font-medium text-[var(--text-main)]"><PlusSquare size={14} strokeWidth={1.5} /> Add to Home Screen</span>, then tap Add
                </li>
              </ol>
            ) : platform === "macos-safari" ? (
              <ol className="text-xs space-y-2 text-[var(--text-secondary)] list-decimal pl-4">
                <li>Open the File menu in macOS Safari</li>
                <li>Click Add to Dock to pin AlgoLingo as a standalone application</li>
              </ol>
            ) : (
              <ol className="text-xs space-y-2 text-[var(--text-secondary)] list-decimal pl-4">
                <li>Click the install icon on the right of the address bar, or open Menu → Save and share → Install AlgoLingo</li>
                <li>Confirm Install to launch AlgoLingo in its own window</li>
              </ol>
            )}
          </div>
        )}

        <DuoBtn variant="ghost" size="sm" full onClick={onClose}>
          Done
        </DuoBtn>
      </div>
    </AppleSheetModal>
  );
}
