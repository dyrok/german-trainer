import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Flame,
  MousePointer,
  MousePointerClick,
  AlertTriangle,
  Download,
  Trash2,
  Layers,
  Monitor,
  Smartphone,
  Crosshair,
} from "lucide-react";

const LAYER_MODES = [
  { id: "combined", label: "Combined" },
  { id: "clicks", label: "Clicks" },
  { id: "moves", label: "Cursor Attention" },
  { id: "rage", label: "Rage & Dead" },
];

// Scientific 6-stop thermal ramp: transparent -> indigo -> cyan -> emerald -> amber -> vermilion -> gold-white
function buildThermalLut() {
  const stops = [
    [0.0, [0, 0, 0, 0]],
    [0.14, [30, 58, 138, 125]],
    [0.34, [6, 182, 212, 165]],
    [0.54, [34, 197, 94, 190]],
    [0.74, [245, 158, 11, 220]],
    [0.9, [239, 68, 68, 240]],
    [1.0, [254, 240, 138, 255]],
  ];
  const lut = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let s0 = stops[0];
    let s1 = stops[stops.length - 1];
    for (let j = 0; j < stops.length - 1; j++) {
      if (t >= stops[j][0] && t <= stops[j + 1][0]) {
        s0 = stops[j];
        s1 = stops[j + 1];
        break;
      }
    }
    const span = Math.max(0.0001, s1[0] - s0[0]);
    const k = Math.max(0, Math.min(1, (t - s0[0]) / span));
    const idx = i * 4;
    lut[idx] = Math.round(s0[1][0] + (s1[1][0] - s0[1][0]) * k);
    lut[idx + 1] = Math.round(s0[1][1] + (s1[1][1] - s0[1][1]) * k);
    lut[idx + 2] = Math.round(s0[1][2] + (s1[1][2] - s0[1][2]) * k);
    lut[idx + 3] = Math.round(s0[1][3] + (s1[1][3] - s0[1][3]) * k);
  }
  return lut;
}

const THERMAL_LUT = buildThermalLut();

function drawWireframe(ctx, w, h, screenId, isMobile) {
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillStyle = "rgba(255, 255, 255, 0.02)";
  ctx.lineWidth = 1;

  // Grid ticks
  ctx.beginPath();
  for (let gx = 1; gx < 6; gx++) {
    const x = Math.round((w * gx) / 6);
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let gy = 1; gy < 4; gy++) {
    const y = Math.round((h * gy) / 4);
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
  const box = (x, y, bw, bh, r = 6) => {
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, r);
    ctx.fill();
    ctx.stroke();
  };

  if (isMobile) {
    // Mobile shell wireframe: top bar + hero card + stacked modules + bottom dock
    box(w * 0.05, h * 0.025, w * 0.9, h * 0.065, 6);
    box(w * 0.05, h * 0.115, w * 0.9, h * 0.3, 10);
    box(w * 0.05, h * 0.44, w * 0.9, h * 0.18, 10);
    box(w * 0.05, h * 0.645, w * 0.9, h * 0.18, 10);
    box(w * 0.04, h * 0.895, w * 0.92, h * 0.08, 10);
  } else {
    // Desktop shell wireframe: left sidebar (18%), top HUD, center stage (58%), right rail (20%)
    const sideW = w * 0.185;
    box(8, 8, sideW - 12, h - 16, 10);
    box(sideW + 8, 8, w - sideW - 16, h * 0.09, 8);

    const isVizOrLab = String(screenId || "").startsWith("viz:") || String(screenId || "").includes("cpplab");
    if (isVizOrLab) {
      const cw = (w - sideW - 36) / 2;
      box(sideW + 8, h * 0.14, cw, h * 0.56, 10);
      box(sideW + 20 + cw, h * 0.14, cw, h * 0.56, 10);
      box(sideW + 8, h * 0.74, w - sideW - 16, h * 0.18, 10);
    } else {
      const mainW = w * 0.55;
      const railX = sideW + mainW + 20;
      box(sideW + 8, h * 0.14, mainW, h * 0.37, 10);
      box(sideW + 8, h * 0.54, mainW, h * 0.36, 10);
      if (w - railX > 60) {
        box(railX, h * 0.14, w - railX - 12, h * 0.33, 10);
        box(railX, h * 0.5, w - railX - 12, h * 0.22, 10);
      }
    }
  }

  ctx.restore();
}

function renderHeatLayer(ctx, w, h, points, maxWeight, radiusPx, opacityFactor) {
  if (!points.length || maxWeight <= 0) return;

  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d");
  if (!octx) return;

  for (const pt of points) {
    const intensity = Math.max(0.18, Math.min(1, Math.sqrt(pt.weight / maxWeight)));
    const grad = octx.createRadialGradient(pt.px, pt.py, 0, pt.px, pt.py, radiusPx);
    grad.addColorStop(0, `rgba(0, 0, 0, ${intensity * 0.88})`);
    grad.addColorStop(0.45, `rgba(0, 0, 0, ${intensity * 0.42})`);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    octx.fillStyle = grad;
    octx.beginPath();
    octx.arc(pt.px, pt.py, radiusPx, 0, Math.PI * 2);
    octx.fill();
  }

  const img = octx.getImageData(0, 0, w, h);
  const px = img.data;
  for (let i = 0; i < px.length; i += 4) {
    const alpha = px[i + 3];
    if (alpha < 4) {
      px[i + 3] = 0;
      continue;
    }
    const lutIdx = alpha * 4;
    px[i] = THERMAL_LUT[lutIdx];
    px[i + 1] = THERMAL_LUT[lutIdx + 1];
    px[i + 2] = THERMAL_LUT[lutIdx + 2];
    px[i + 3] = Math.round(THERMAL_LUT[lutIdx + 3] * opacityFactor);
  }
  octx.putImageData(img, 0, 0);
  ctx.drawImage(off, 0, 0);
}

export const UxHeatmapCanvas = React.memo(function UxHeatmapCanvas({
  analytics,
  screenFilter,
  deviceFilter,
  onChangeScreen,
  onChangeDevice,
  onClearAnalytics,
  clearing = false,
}) {
  const canvasRef = useRef(null);
  const [layer, setLayer] = useState("combined"); // combined | clicks | moves | rage
  const [radius, setRadius] = useState(34);
  const [opacityPct, setOpacityPct] = useState(86);
  const [showFold, setShowFold] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const [probe, setProbe] = useState(null);

  const heatmap = analytics?.heatmap || {
    cols: 48,
    rows: 32,
    clickCells: [],
    moveCells: [],
    ragePoints: [],
    scrollReach: { p25: 0, p50: 0, p75: 0, p100: 0 },
  };
  const availableScreens = analytics?.availableScreens || [];
  const topTargets = analytics?.topTargets || [];
  const isMobilePreview = deviceFilter === "mobile";

  const cellLookup = useMemo(() => {
    const clicks = new Map();
    const moves = new Map();
    for (const [c, r, w] of heatmap.clickCells || []) clicks.set(`${c},${r}`, w);
    for (const [c, r, w] of heatmap.moveCells || []) moves.set(`${c},${r}`, w);
    return { clicks, moves };
  }, [heatmap.clickCells, heatmap.moveCells]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(300, Math.round(rect.width * dpr));
    const h = Math.max(200, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1. Deep graphite thermal backdrop
    ctx.fillStyle = "#111113";
    ctx.fillRect(0, 0, w, h);

    // 2. Crisp view wireframe guides
    drawWireframe(ctx, w, h, screenFilter, isMobilePreview);

    const cols = heatmap.cols || 48;
    const rows = heatmap.rows || 32;
    const toPx = (c, r) => ({
      px: ((c + 0.5) / cols) * w,
      py: ((r + 0.5) / rows) * h,
    });

    const pts = [];
    let maxW = 0;

    if (layer === "clicks" || layer === "combined") {
      for (const [c, r, weight] of heatmap.clickCells || []) {
        const { px, py } = toPx(c, r);
        const wVal = layer === "combined" ? weight * 2.2 : weight;
        pts.push({ px, py, weight: wVal });
        if (wVal > maxW) maxW = wVal;
      }
    }

    if (layer === "moves" || layer === "combined") {
      for (const [c, r, weight] of heatmap.moveCells || []) {
        const { px, py } = toPx(c, r);
        pts.push({ px, py, weight });
        if (weight > maxW) maxW = weight;
      }
    }

    if (layer === "rage") {
      for (const rp of heatmap.ragePoints || []) {
        const px = ((rp.x || 500) / 1000) * w;
        const py = ((rp.y || 500) / 1000) * h;
        pts.push({ px, py, weight: 4 });
      }
      maxW = 4;
    }

    // 3. Gaussian Kernel Density thermal heatmap overlay
    renderHeatLayer(ctx, w, h, pts, maxW, Math.round(radius * dpr), opacityPct / 100);

    // 4. Friction / Rage & Dead Click crisp marker rings
    const ragePoints = heatmap.ragePoints || [];
    if (ragePoints.length > 0 && (layer === "rage" || layer === "combined" || layer === "clicks")) {
      const cap = layer === "rage" ? 60 : 20;
      ctx.save();
      ragePoints.slice(0, cap).forEach((rp, idx) => {
        const px = ((rp.x || 500) / 1000) * w;
        const py = ((rp.y || 500) / 1000) * h;
        const isRage = rp.kind === "rage_click";
        ctx.beginPath();
        ctx.arc(px, py, (isRage ? 9 : 6) * dpr, 0, Math.PI * 2);
        ctx.fillStyle = isRage ? "rgba(239, 68, 68, 0.25)" : "rgba(245, 158, 11, 0.2)";
        ctx.fill();
        ctx.lineWidth = 1.6 * dpr;
        ctx.strokeStyle = isRage ? "#EF4444" : "#F59E0B";
        ctx.stroke();

        if (idx < 8 && layer === "rage") {
          ctx.fillStyle = "#FFFFFF";
          ctx.font = `600 ${Math.round(9 * dpr)}px "JetBrains Mono", monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(idx + 1), px, py);
        }
      });
      ctx.restore();
    }

    // 5. Optional Scroll Depth Fold markers
    if (showFold) {
      const sr = heatmap.scrollReach || {};
      const lines = [
        { pctY: 0.25, label: `25% · ${sr.p25 ?? 0}%` },
        { pctY: 0.5, label: `50% · ${sr.p50 ?? 0}%` },
        { pctY: 0.75, label: `75% · ${sr.p75 ?? 0}%` },
      ];
      ctx.save();
      ctx.setLineDash([5 * dpr, 5 * dpr]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1 * dpr;
      ctx.font = `500 ${Math.round(10 * dpr)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      for (const ln of lines) {
        const y = Math.round(h * ln.pctY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        ctx.fillText(ln.label, 10 * dpr, y - 5 * dpr);
      }
      ctx.restore();
    }
  }, [heatmap, layer, radius, opacityPct, showFold, screenFilter, isMobilePreview]);

  function handleCanvasMove(e) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    const cols = heatmap.cols || 48;
    const rows = heatmap.rows || 32;
    const c = Math.min(cols - 1, Math.floor(nx * cols));
    const r = Math.min(rows - 1, Math.floor(ny * rows));
    const clickW = cellLookup.clicks.get(`${c},${r}`) || 0;
    const moveW = cellLookup.moves.get(`${c},${r}`) || 0;
    setProbe({
      xPct: Math.round(nx * 100),
      yPct: Math.round(ny * 100),
      clickW,
      moveW,
    });
  }

  function exportJson() {
    const payload = JSON.stringify({ screen: screenFilter, device: deviceFilter, heatmap, topTargets }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `algolingo-ux-heatmap-${screenFilter || "all"}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 800);
  }

  const totalHeatSamples =
    (heatmap.clickCells || []).reduce((s, x) => s + (x[2] || 0), 0) +
    (heatmap.moveCells || []).reduce((s, x) => s + (x[2] || 0), 0);

  return (
    <div className="space-y-4">
      {/* Control Toolbar */}
      <div className="studio-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter heatmap screen"
            value={screenFilter}
            onChange={(e) => onChangeScreen(e.target.value)}
            className="h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-main)] px-3 text-xs font-mono"
          >
            <option value="all">All screens ({availableScreens.length})</option>
            {availableScreens.map((sc) => (
              <option key={sc} value={sc}>
                {sc}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-0.5 text-xs">
            {[
              { id: "all", label: "All", icon: Layers },
              { id: "desktop", label: "Desktop", icon: Monitor },
              { id: "mobile", label: "Mobile", icon: Smartphone },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onChangeDevice(id)}
                className={`h-7 px-2.5 rounded-md inline-flex items-center gap-1.5 font-medium transition-colors ${
                  deviceFilter === id
                    ? "bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-soft)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Icon size={12} /> {label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-0.5 text-xs">
            {LAYER_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLayer(m.id)}
                className={`h-7 px-2.5 rounded-md font-medium transition-colors ${
                  layer === m.id
                    ? "bg-[var(--cta-bg)] text-[var(--cta-text)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFold((f) => !f)}
            className={`h-8 px-2.5 rounded-lg border text-xs font-mono transition-colors ${
              showFold
                ? "border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)]"
            }`}
          >
            Scroll folds
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-main)] hover:border-[var(--border-strong)] inline-flex items-center gap-1"
          >
            <Download size={13} /> Export JSON
          </button>
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="h-8 px-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--sem-negative)] inline-flex items-center gap-1"
            >
              <Trash2 size={13} /> Clear
            </button>
          ) : (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={clearing}
                onClick={async () => {
                  await onClearAnalytics();
                  setConfirmClear(false);
                }}
                className="h-8 px-2.5 rounded-lg bg-[var(--sem-negative)] text-white text-xs font-medium disabled:opacity-50"
              >
                {clearing ? "Clearing..." : "Confirm purge"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-8 px-2 rounded-lg border border-[var(--border-soft)] text-xs text-[var(--text-muted)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Thermal Canvas (8 cols) + Inspector Rail (4 cols) */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 studio-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-2 font-mono text-[var(--text-secondary)]">
              <Flame size={14} className="text-[var(--accent-primary)]" />
              <span>
                {screenFilter === "all" ? "Combined Viewports" : screenFilter} ·{" "}
                {totalHeatSamples.toLocaleString()} spatial samples
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--text-muted)]">
              <label className="inline-flex items-center gap-1.5">
                Radius
                <input
                  type="range"
                  min={18}
                  max={56}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-16 accent-[var(--accent-primary)]"
                />
              </label>
              <label className="inline-flex items-center gap-1.5">
                Gain
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={opacityPct}
                  onChange={(e) => setOpacityPct(Number(e.target.value))}
                  className="w-16 accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          </div>

          <div
            className={`relative rounded-xl border border-white/[0.12] bg-[#111113] overflow-hidden mx-auto ${
              isMobilePreview ? "w-full max-w-[330px] aspect-[9/16]" : "w-full aspect-[16/10]"
            }`}
          >
            <canvas
              ref={canvasRef}
              data-testid="ux-heatmap-canvas"
              onMouseMove={handleCanvasMove}
              onMouseLeave={() => setProbe(null)}
              className="w-full h-full block cursor-crosshair"
            />
            {probe && (
              <div className="absolute bottom-2.5 right-2.5 rounded-lg border border-white/15 bg-black/80 text-white px-2.5 py-1.5 text-[11px] font-mono tabular-nums pointer-events-none flex items-center gap-2.5">
                <Crosshair size={12} className="text-[#f06438]" />
                <span>
                  {probe.xPct}%, {probe.yPct}%
                </span>
                <span className="text-cyan-300">clicks: {probe.clickW}</span>
                <span className="text-amber-300">cursor: {probe.moveW}</span>
              </div>
            )}
            {totalHeatSamples === 0 && (heatmap.ragePoints || []).length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="rounded-xl border border-white/15 bg-black/75 px-4 py-3 text-center max-w-xs space-y-1">
                  <div className="text-xs font-medium text-white">No spatial events recorded yet</div>
                  <div className="text-[11px] text-white/70">
                    Browse lessons, visual labs, or flashcards and interactions will light up automatically within 5 seconds.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Thermal Scale Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)] pt-1">
            <div className="flex items-center gap-2">
              <span>Cool</span>
              <span
                className="w-32 h-2 rounded-full inline-block"
                style={{
                  background:
                    "linear-gradient(90deg, #1E3A8A 0%, #06B6D4 25%, #22C55E 50%, #F59E0B 72%, #EF4444 90%, #FEF08A 100%)",
                }}
              />
              <span>Hotspot</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#EF4444]" /> Rage click
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> Dead click
              </span>
            </div>
          </div>
        </div>

        {/* Right Hotspot Inspector Panel */}
        <div className="lg:col-span-4 studio-card p-4 space-y-4">
          <div>
            <h3 className="font-studio text-base font-medium text-[var(--text-main)] flex items-center gap-1.5">
              <MousePointerClick size={15} className="text-[var(--accent-primary-ink)]" />
              Top Interacted Controls
            </h3>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Highest-frequency UI anchors for this view filter
            </p>
          </div>

          {topTargets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-center text-xs text-[var(--text-muted)]">
              Click targets appear once learner sessions flush.
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {topTargets.slice(0, 12).map((t, i) => (
                <div
                  key={`${t.screen}-${t.label}-${i}`}
                  className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 py-2 text-xs flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-medium text-[var(--text-main)] truncate">{t.label}</div>
                    <div className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5">
                      {t.screen} · ({Math.round((t.avgX || 500) / 10)}%, {Math.round((t.avgY || 500) / 10)}%)
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <div className="text-xs font-semibold text-[var(--text-main)]">{t.clicks}</div>
                    {(t.rageClicks > 0 || t.deadClicks > 0) && (
                      <div className="text-[10px] text-[var(--sem-warn)]">
                        {t.rageClicks > 0 ? `${t.rageClicks} rage` : `${t.deadClicks} dead`}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Scroll Depth Mini-Funnel */}
          <div className="border-t border-[var(--border-soft)] pt-3 space-y-2">
            <div className="text-xs font-medium text-[var(--text-main)] flex items-center gap-1.5">
              <MousePointer size={13} className="text-[var(--text-muted)]" /> Scroll Depth Funnel
            </div>
            {[
              ["25% depth", heatmap.scrollReach?.p25 ?? 0],
              ["50% depth", heatmap.scrollReach?.p50 ?? 0],
              ["75% depth", heatmap.scrollReach?.p75 ?? 0],
              ["100% bottom", heatmap.scrollReach?.p100 ?? 0],
            ].map(([lbl, pct]) => (
              <div key={lbl} className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono text-[var(--text-secondary)] tabular-nums">
                  <span>{lbl}</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
