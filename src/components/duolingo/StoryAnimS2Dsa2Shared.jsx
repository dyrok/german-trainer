import React from "react";
import { STORY_EASE, SC, FONT, MONO } from "./storyAnimBase.jsx";

/* Small SVG helpers shared by the S2 DSA II (Python) story scenes in
   StoryAnimS2Dsa2.jsx and StoryAnimS2Dsa2Part2.jsx. */

export const SNAP = { duration: 0 };
export const SLIDE = { duration: 0.7, ease: STORY_EASE };

export function Tick({ x, y, color = SC.green }) {
  return (
    <polyline
      points={`${x - 5},${y} ${x - 1.5},${y + 4} ${x + 5.5},${y - 5}`}
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export function Cross({ x, y, color = SC.accent }) {
  return (
    <g stroke={color} strokeWidth="2" strokeLinecap="round">
      <line x1={x - 4.5} y1={y - 4.5} x2={x + 4.5} y2={y + 4.5} />
      <line x1={x + 4.5} y1={y - 4.5} x2={x - 4.5} y2={y + 4.5} />
    </g>
  );
}

export const TONE = {
  ink: { f: SC.paper, s: SC.ink, t: SC.ink },
  muted: { f: SC.fill, s: SC.line, t: SC.muted },
  green: { f: SC.greenSoft, s: SC.green, t: SC.green },
  accent: { f: SC.accentSoft, s: SC.accent, t: SC.accent },
  amber: { f: SC.amberSoft, s: SC.amber, t: SC.amber },
  blue: { f: SC.blueSoft, s: SC.blue, t: SC.blue },
};

/* A stick figure. (x, y) is the centre of the head; the feet end at y + 44. */
export function Person({ x, y, color = SC.ink }) {
  return (
    <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
      <circle cx={x} cy={y} r="7" fill={SC.paper} />
      <line x1={x} y1={y + 7} x2={x} y2={y + 30} />
      <line x1={x - 10} y1={y + 16} x2={x + 10} y2={y + 16} />
      <line x1={x} y1={y + 30} x2={x - 7} y2={y + 44} />
      <line x1={x} y1={y + 30} x2={x + 7} y2={y + 44} />
    </g>
  );
}

export function Pill({ x, y, w, h = 20, text, tone = "ink", size = 10, mono = false }) {
  const c = TONE[tone];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={c.f} stroke={c.s} strokeWidth="1.3" />
      <text x={x + w / 2} y={y + h / 2 + size * 0.36} textAnchor="middle" fill={c.t} fontSize={size} fontFamily={mono ? MONO : FONT} fontWeight="600">
        {text}
      </text>
    </g>
  );
}

