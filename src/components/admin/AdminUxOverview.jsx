import React from "react";
import {
  Activity,
  AlertTriangle,
  Monitor,
  Smartphone,
  Clock,
  ArrowUpRight,
  Flame,
} from "lucide-react";

function formatDwell(ms) {
  const secs = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  if (secs < 60) return `${secs}s`;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

function formatHour(unixSecs) {
  try {
    const d = new Date(unixSecs * 1000);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export const AdminUxOverview = React.memo(function AdminUxOverview({
  analytics,
  onInspectScreenHeatmap,
}) {
  const hourly = analytics?.hourly || [];
  const screens = analytics?.screens || [];
  const devices = analytics?.devices || { desktop: 0, mobile: 0, viewports: [] };
  const friction = analytics?.recentFriction || [];

  const maxHourlyTotal = Math.max(
    1,
    ...hourly.map((h) => (h.views || 0) + (h.clicks || 0))
  );
  const devTotal = Math.max(1, (devices.desktop || 0) + (devices.mobile || 0));
  const desktopPct = Math.round(((devices.desktop || 0) * 100) / devTotal);
  const mobilePct = 100 - desktopPct;

  return (
    <div className="space-y-4">
      {/* Row 1: Hourly Activity Sparkline (8 cols) + Device / Viewport Mix (4 cols) */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="lg:col-span-8 studio-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-studio text-lg font-medium text-[var(--text-main)] flex items-center gap-2">
                <Activity size={16} className="text-[var(--accent-primary-ink)]" />
                Hourly Interaction Pulse
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Screen views, clicks, and UX friction alerts aggregated hourly
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-primary)]" /> Clicks
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[var(--text-main)]/40" /> Views
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[var(--sem-negative)]" /> Rage
              </span>
            </div>
          </div>

          {hourly.length === 0 ? (
            <div className="h-36 rounded-xl border border-dashed border-[var(--border-soft)] flex items-center justify-center text-xs text-[var(--text-muted)]">
              Waiting for learner activity to populate hourly bars.
            </div>
          ) : (
            <div className="space-y-1.5">
              <svg viewBox="0 0 640 140" className="w-full h-36 overflow-visible" role="img" aria-label="Hourly UX activity">
                <line x1="0" y1="120" x2="640" y2="120" stroke="var(--border-soft)" strokeWidth="1" />
                {hourly.slice(-24).map((b, i, arr) => {
                  const slotW = 640 / Math.max(1, arr.length);
                  const barW = Math.max(6, Math.min(20, slotW * 0.62));
                  const cx = i * slotW + (slotW - barW) / 2;
                  const totalH = Math.round((((b.views || 0) + (b.clicks || 0)) / maxHourlyTotal) * 102);
                  const clickH = Math.round(((b.clicks || 0) / maxHourlyTotal) * 102);
                  const viewH = Math.max(0, totalH - clickH);
                  return (
                    <g key={b.hourTs}>
                      <title>
                        {`${formatHour(b.hourTs)} · ${b.views} views, ${b.clicks} clicks, ${b.rageClicks} rage`}
                      </title>
                      {viewH > 0 && (
                        <rect
                          x={cx}
                          y={120 - totalH}
                          width={barW}
                          height={viewH}
                          rx="2"
                          fill="var(--text-muted)"
                          opacity="0.35"
                        />
                      )}
                      {clickH > 0 && (
                        <rect
                          x={cx}
                          y={120 - clickH}
                          width={barW}
                          height={clickH}
                          rx="2"
                          fill="var(--accent-primary)"
                        />
                      )}
                      {b.rageClicks > 0 && (
                        <circle
                          cx={cx + barW / 2}
                          cy={Math.max(8, 120 - totalH - 6)}
                          r="3.5"
                          fill="var(--sem-negative)"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
              <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
                <span>{hourly[0] ? formatHour(hourly.slice(-24)[0].hourTs) : ""}</span>
                <span>Latest: {hourly[hourly.length - 1] ? formatHour(hourly[hourly.length - 1].hourTs) : ""}</span>
              </div>
            </div>
          )}
        </section>

        <section className="lg:col-span-4 studio-card p-5 space-y-4">
          <div>
            <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">Device &amp; Viewports</h2>
            <p className="text-xs text-[var(--text-secondary)]">Responsive session share</p>
          </div>

          <div className="space-y-2">
            <div className="h-3 rounded-full bg-[var(--bg-subtle)] overflow-hidden flex">
              <div
                className="h-full bg-[var(--accent-primary)] transition-[width] duration-300"
                style={{ width: `${desktopPct}%` }}
              />
              <div
                className="h-full bg-[var(--sem-positive)] transition-[width] duration-300"
                style={{ width: `${mobilePct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-mono tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-main)]">
                <Monitor size={13} className="text-[var(--accent-primary-ink)]" /> Desktop {devices.desktop || 0} ({desktopPct}%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-main)]">
                <Smartphone size={13} className="text-[var(--sem-positive)]" /> Mobile {devices.mobile || 0} ({mobilePct}%)
              </span>
            </div>
          </div>

          <div className="border-t border-[var(--border-soft)] pt-3 space-y-1.5">
            <div className="text-[11px] font-mono text-[var(--text-muted)]">Top screen resolutions</div>
            {(devices.viewports || []).length === 0 ? (
              <div className="text-xs text-[var(--text-muted)]">No viewports yet</div>
            ) : (
              <div className="space-y-1.5">
                {devices.viewports.slice(0, 5).map((vp) => (
                  <div key={vp.label} className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[var(--text-main)]">{vp.label}</span>
                    <span className="studio-keycap h-5 px-2 text-[10px] tabular-nums">{vp.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Row 2: Screen Engagement Table (7 cols) + UX Friction Radar (5 cols) */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="lg:col-span-7 studio-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-studio text-lg font-medium text-[var(--text-main)]">Screen Engagement &amp; Dwell</h2>
              <p className="text-xs text-[var(--text-secondary)]">Click any screen to open its thermal cursor heatmap</p>
            </div>
          </div>

          {screens.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-6 text-center text-xs text-[var(--text-muted)]">
              No screen visits recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-xl overflow-hidden max-h-80 overflow-y-auto">
              {screens.map((s) => (
                <button
                  key={s.screen}
                  type="button"
                  onClick={() => onInspectScreenHeatmap(s.screen)}
                  className="w-full text-left px-4 py-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] transition-colors flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-medium text-[var(--text-main)] flex items-center gap-1.5">
                      <span>{s.screen}</span>
                      <ArrowUpRight size={12} className="text-[var(--text-muted)]" />
                    </div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5 tabular-nums flex items-center gap-3">
                      <span>{s.views} views</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} /> {formatDwell(s.avgDwellMs)} avg
                      </span>
                      <span>75% scroll: {s.scrollFunnel?.p75 ?? 0}%</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                    <span className="studio-keycap h-6 px-2 text-[11px]">{s.clicks} clicks</span>
                    {(s.rageClicks > 0 || s.deadClicks > 0) && (
                      <span className="rounded-md border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-2 py-0.5 text-[10px] text-[var(--sem-warn)]">
                        {s.rageClicks + s.deadClicks} friction
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 studio-card p-5 space-y-3">
          <div>
            <h2 className="font-studio text-lg font-medium text-[var(--text-main)] flex items-center gap-2">
              <AlertTriangle size={16} className="text-[var(--sem-warn)]" />
              UX Friction Radar
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Rage clicks &amp; non-responsive taps detected in the wild
            </p>
          </div>

          {friction.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-6 text-center text-xs text-[var(--text-muted)]">
              Zero rage or dead clicks logged — smooth navigation!
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {friction.slice(0, 20).map((f, idx) => {
                const isRage = f.kind === "rage_click";
                return (
                  <div
                    key={`${f.ts}-${idx}`}
                    className={`rounded-xl border px-3 py-2.5 text-xs flex items-center justify-between gap-2 ${
                      isRage
                        ? "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)]"
                        : "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <span className={isRage ? "text-[var(--sem-negative)] font-semibold" : "text-[var(--sem-warn)] font-semibold"}>
                          {isRage ? "RAGE CLICK" : "DEAD CLICK"}
                        </span>
                        <span className="text-[var(--text-muted)]">· {f.screen}</span>
                      </div>
                      <div className="text-[var(--text-main)] font-medium truncate mt-0.5">
                        {f.target}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)] tabular-nums">
                        {f.device} · ({Math.round((f.x || 500) / 10)}%, {Math.round((f.y || 500) / 10)}%)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectScreenHeatmap(f.screen)}
                      className="h-7 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--text-main)] inline-flex items-center gap-1 shrink-0 hover:border-[var(--border-strong)]"
                    >
                      <Flame size={11} className="text-[var(--accent-primary)]" /> Map
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
});
