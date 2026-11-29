/**
 * Duolingo-style Web Audio Synthesizer for AlgoLingo C++.
 * Warm layered marimba/bell synthesis with global mute state and gentle haptics.
 */

let _ctx = null;
let _master = null;
let _soundEnabled = true;

export function setSoundEnabled(enabled) {
  _soundEnabled = Boolean(enabled);
}

export function isSoundEnabled() {
  return _soundEnabled;
}

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!_ctx) {
    _ctx = new AudioCtx();
    _master = _ctx.createGain();
    _master.gain.value = 0.85;
    _master.connect(_ctx.destination);
  }
  if (_ctx.state === "suspended" && typeof _ctx.resume === "function") {
    _ctx.resume().catch(() => {});
  }
  return _ctx;
}

function scheduleTone(ctx, dest, { f, d = 0.12, t = 0, g = 0.14, w = "sine", slideTo = null, overtone = 0 }) {
  const t0 = ctx.currentTime + t;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = w;
  osc.frequency.setValueAtTime(Math.max(40, f), t0);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + d * 0.85);
  }

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(w === "triangle" ? 2600 : 4200, t0);

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, g), t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(t0);
  osc.stop(t0 + d + 0.025);

  if (overtone > 0) {
    const ov = ctx.createOscillator();
    const ovGain = ctx.createGain();
    ov.type = "sine";
    ov.frequency.setValueAtTime(f * 2, t0);
    ovGain.gain.setValueAtTime(0.0001, t0);
    ovGain.gain.exponentialRampToValueAtTime(Math.max(0.001, g * overtone), t0 + 0.01);
    ovGain.gain.exponentialRampToValueAtTime(0.0001, t0 + d * 0.65);
    ov.connect(ovGain);
    ovGain.connect(dest);
    ov.start(t0);
    ov.stop(t0 + d * 0.7 + 0.02);
  }
}

function playWhooshNoise(ctx, dest, dur = 0.09) {
  try {
    const sampleRate = ctx.sampleRate || 44100;
    const len = Math.max(1, Math.floor(sampleRate * dur));
    const buf = ctx.createBuffer(1, len, sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(600, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + dur);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + dur * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();
  } catch {}
}

export function playDuoSfx(type, opts = {}) {
  if (!_soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx || !_master) return;

    if (type === "whoosh") {
      playWhooshNoise(ctx, _master, 0.095);
      scheduleTone(ctx, _master, { f: 340, slideTo: 520, d: 0.085, t: 0, g: 0.045, w: "sine" });
      return;
    }

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    let notes = null;

    if (type === "combo") {
      const c = Math.max(2, Number(opts.combo || 2));
      const base = pentatonic[Math.min(pentatonic.length - 2, c - 2)];
      const top = pentatonic[Math.min(pentatonic.length - 1, c - 1)];
      notes = [
        { f: base, d: 0.08, t: 0, g: 0.13, w: "triangle", overtone: 0.35 },
        { f: top, d: 0.11, t: 0.06, g: 0.14, w: "sine", overtone: 0.4 },
        { f: top * 1.25, d: 0.22, t: 0.12, g: 0.16, w: "sine", overtone: 0.45 },
      ];
    } else {
      const map = {
        tap: [{ f: 460, slideTo: 540, d: 0.045, t: 0, g: 0.065, w: "triangle" }],
        step: [{ f: 620, slideTo: 690, d: 0.036, t: 0, g: 0.05, w: "sine" }],
        correct: [
          { f: 987.77, d: 0.09, t: 0, g: 0.14, w: "sine", overtone: 0.45 },
          { f: 1318.51, d: 0.24, t: 0.075, g: 0.17, w: "sine", overtone: 0.5 },
        ],
        wrong: [
          { f: 293.66, d: 0.11, t: 0, g: 0.14, w: "triangle" },
          { f: 246.94, d: 0.22, t: 0.095, g: 0.13, w: "sine" },
        ],
        match: [
          { f: 783.99, d: 0.075, t: 0, g: 0.11, w: "sine", overtone: 0.35 },
          { f: 1046.5, d: 0.14, t: 0.055, g: 0.13, w: "sine", overtone: 0.4 },
        ],
        hint: [
          { f: 659.25, d: 0.09, t: 0, g: 0.09, w: "sine", overtone: 0.4 },
          { f: 987.77, d: 0.16, t: 0.065, g: 0.1, w: "sine", overtone: 0.4 },
        ],
        locked: [
          { f: 190, d: 0.06, t: 0, g: 0.12, w: "triangle" },
          { f: 155, d: 0.09, t: 0.075, g: 0.11, w: "triangle" },
        ],
        heartLost: [{ f: 520, slideTo: 340, d: 0.14, t: 0, g: 0.11, w: "sine" }],
        chest: [
          { f: 783.99, d: 0.085, t: 0, g: 0.13, w: "triangle", overtone: 0.35 },
          { f: 987.77, d: 0.085, t: 0.07, g: 0.13, w: "triangle", overtone: 0.35 },
          { f: 1174.66, d: 0.095, t: 0.14, g: 0.14, w: "sine", overtone: 0.4 },
          { f: 1567.98, d: 0.26, t: 0.21, g: 0.17, w: "sine", overtone: 0.5 },
          { f: 2093.0, d: 0.16, t: 0.29, g: 0.09, w: "sine" },
        ],
        unlock: [
          { f: 783.99, d: 0.1, t: 0, g: 0.13, w: "sine", overtone: 0.35 },
          { f: 987.77, d: 0.1, t: 0.08, g: 0.14, w: "sine", overtone: 0.4 },
          { f: 1174.66, d: 0.24, t: 0.16, g: 0.16, w: "sine", overtone: 0.45 },
        ],
        lessonComplete: [
          { f: 523.25, d: 0.09, t: 0, g: 0.13, w: "triangle", overtone: 0.35 },
          { f: 659.25, d: 0.09, t: 0.075, g: 0.13, w: "triangle", overtone: 0.35 },
          { f: 783.99, d: 0.09, t: 0.15, g: 0.14, w: "sine", overtone: 0.4 },
          { f: 1046.5, d: 0.28, t: 0.225, g: 0.16, w: "sine", overtone: 0.45 },
          { f: 1318.51, d: 0.28, t: 0.23, g: 0.11, w: "sine" },
          { f: 1567.98, d: 0.3, t: 0.235, g: 0.1, w: "sine" },
        ],
      };
      map.levelup = map.lessonComplete;
      notes = map[type] || [{ f: 659.25, d: 0.14, t: 0, g: 0.12, w: "sine" }];
    }

    notes.forEach((n) => scheduleTone(ctx, _master, n));

    if (typeof navigator !== "undefined" && navigator.vibrate) {
      if (type === "lessonComplete" || type === "levelup" || type === "chest") {
        navigator.vibrate([20, 35, 30]);
      } else if (type === "combo" || type === "unlock") {
        navigator.vibrate(25);
      }
    }
  } catch {}
}
