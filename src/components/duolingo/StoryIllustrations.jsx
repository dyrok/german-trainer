import React from "react";

/**
 * Editorial, non-technical real-life story illustrations for every AlgoLingo lesson.
 * Drawn in the Tactile Drafting Studio palette (ink lines, warm paper, Signal Vermilion,
 * soft sage, warm ochre, and slate blue) so stories feel visual and memorable instead of technical.
 */

const C = {
  ink: "var(--story-ink, #191816)",
  muted: "var(--story-muted, #6E6A63)",
  line: "var(--story-line, #D6D1C7)",
  paper: "var(--story-paper, #FFFFFF)",
  fill: "var(--story-fill, #F2EFE9)",
  accent: "var(--accent-primary, #C84317)",
  accentSoft: "var(--accent-primary-soft, rgba(200,67,23,0.12))",
  green: "#2B8A5E",
  greenSoft: "rgba(43,138,94,0.14)",
  amber: "#C9821E",
  amberSoft: "rgba(201,130,30,0.16)",
  blue: "#3B7DD8",
  blueSoft: "rgba(59,125,216,0.14)",
};

const FONT = "'Bricolage Grotesque', system-ui, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";

function SvgFrame({ children, label }) {
  return (
    <svg
      viewBox="0 0 440 196"
      role="img"
      aria-label={label}
      className="w-full h-auto block select-none"
      style={{ maxHeight: 220 }}
    >
      {children}
    </svg>
  );
}

/* ────────────────── INDIVIDUAL STORY SCENES ────────────────── */

function SceneGymLockers() {
  const lockers = [
    { x: 34, num: "#0", val: "4", active: true },
    { x: 108, num: "#1", val: "7", active: true },
    { x: 182, num: "#2", val: "2", active: false },
  ];
  return (
    <SvgFrame label="Numbered gym lockers starting at 0 next to a Mason jar collecting numbers">
      {/* Floor line */}
      <line x1="20" y1="166" x2="420" y2="166" stroke={C.line} strokeWidth="2" strokeLinecap="round" />
      {/* Gym Lockers */}
      {lockers.map((l) => (
        <g key={l.num}>
          <rect
            x={l.x}
            y="34"
            width="64"
            height="132"
            rx="6"
            fill={l.active ? C.paper : C.fill}
            stroke={l.active ? C.accent : C.ink}
            strokeWidth="1.8"
          />
          {/* Locker vents */}
          <line x1={l.x + 14} y1="48" x2={l.x + 50} y2="48" stroke={C.line} strokeWidth="2" strokeLinecap="round" />
          <line x1={l.x + 14} y1="54" x2={l.x + 50} y2="54" stroke={C.line} strokeWidth="2" strokeLinecap="round" />
          {/* Locker number plate */}
          <rect x={l.x + 18} y="64" width="28" height="18" rx="4" fill={l.active ? C.accentSoft : C.fill} stroke={l.active ? C.accent : C.line} strokeWidth="1.2" />
          <text x={l.x + 32} y="77" textAnchor="middle" fill={l.active ? C.accent : C.muted} fontSize="10" fontFamily={MONO} fontWeight="600">
            {l.num}
          </text>
          {/* Number badge inside */}
          <circle cx={l.x + 32} cy="116" r="16" fill={l.active ? C.accentSoft : C.paper} stroke={l.active ? C.accent : C.line} strokeWidth="1.5" />
          <text x={l.x + 32} y="121" textAnchor="middle" fill={C.ink} fontSize="14" fontFamily={MONO} fontWeight="600">
            {l.val}
          </text>
          {/* Handle */}
          <line x1={l.x + 54} y1="108" x2={l.x + 54} y2="122" stroke={C.muted} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}

      {/* Curved dotted arrow into jar */}
      <path d="M 152 30 Q 255 6 322 44" fill="none" stroke={C.accent} strokeWidth="1.8" strokeDasharray="4 4" />
      <polygon points="326,47 316,45 322,38" fill={C.accent} />
      <text x="242" y="18" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="500">
        drop into jar
      </text>

      {/* Mason Jar ("Sum Jar") */}
      <g transform="translate(302, 54)">
        {/* Lid */}
        <rect x="16" y="0" width="60" height="12" rx="4" fill={C.amberSoft} stroke={C.amber} strokeWidth="1.8" />
        {/* Glass body */}
        <rect x="8" y="12" width="76" height="100" rx="14" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
        {/* Coins / numbers inside */}
        <circle cx="32" cy="88" r="13" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
        <text x="32" y="92" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={MONO} fontWeight="600">4</text>
        <circle cx="60" cy="84" r="13" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.5" />
        <text x="60" y="88" textAnchor="middle" fill={C.accent} fontSize="11" fontFamily={MONO} fontWeight="600">7</text>
        {/* Label */}
        <rect x="18" y="34" width="56" height="24" rx="4" fill={C.fill} stroke={C.line} strokeWidth="1.2" />
        <text x="46" y="50" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">
          Sum: 11
        </text>
      </g>

      <text x="66" y="184" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="500">
        starts at 0
      </text>
    </SvgFrame>
  );
}

function SceneGoogleDocVsCopier() {
  return (
    <SvgFrame label="Shared live document versus an overflowing office photocopier">
      {/* Left: Shared Live Doc */}
      <g transform="translate(26, 22)">
        <rect x="0" y="0" width="174" height="148" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
        <rect x="14" y="14" width="68" height="18" rx="5" fill={C.greenSoft} />
        <text x="48" y="27" textAnchor="middle" fill={C.green} fontSize="10" fontFamily={FONT} fontWeight="600">
          Live Doc (&amp;)
        </text>
        {/* Doc lines */}
        <line x1="16" y1="50" x2="150" y2="50" stroke={C.line} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="16" y1="64" x2="128" y2="64" stroke={C.line} strokeWidth="2.5" strokeLinecap="round" />
        {/* Fixed typo highlight */}
        <rect x="16" y="76" width="96" height="20" rx="4" fill={C.greenSoft} stroke={C.green} strokeWidth="1.2" />
        <text x="64" y="90" textAnchor="middle" fill={C.green} fontSize="10" fontFamily={FONT} fontWeight="600">
          1 typo fixed live
        </text>
        <line x1="16" y1="112" x2="142" y2="112" stroke={C.line} strokeWidth="2.5" strokeLinecap="round" />
        <text x="87" y="136" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
          Zero paper wasted
        </text>
      </g>

      <text x="220" y="98" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT} fontWeight="600">
        vs
      </text>

      {/* Right: Jammed Photocopier */}
      <g transform="translate(240, 22)">
        <rect x="0" y="0" width="174" height="148" rx="12" fill={C.fill} stroke={C.line} strokeWidth="1.6" />
        <text x="87" y="24" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT} fontWeight="600">
          Photocopying 400 pages
        </text>
        {/* Copier body */}
        <rect x="26" y="54" width="84" height="58" rx="6" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
        <line x1="26" y1="68" x2="110" y2="68" stroke={C.ink} strokeWidth="1.5" />
        <circle cx="96" cy="61" r="3" fill={C.accent} />
        <rect x="40" y="78" width="44" height="22" rx="3" fill={C.fill} stroke={C.line} strokeWidth="1.2" />
        {/* Flying paper stack */}
        <rect x="116" y="74" width="38" height="8" rx="2" fill={C.paper} stroke={C.ink} strokeWidth="1.3" transform="rotate(-8 135 78)" />
        <rect x="118" y="86" width="38" height="8" rx="2" fill={C.paper} stroke={C.ink} strokeWidth="1.3" transform="rotate(6 135 90)" />
        <rect x="116" y="98" width="38" height="14" rx="2" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.4" />
        {/* Little puff clouds */}
        <circle cx="60" cy="42" r="6" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.3" />
        <circle cx="72" cy="37" r="8" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.3" />
        <text x="87" y="136" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="500">
          Slow, heavy, then trashed
        </text>
      </g>
    </SvgFrame>
  );
}

function ScenePizzaMenu() {
  return (
    <SvgFrame label="Diner menu showing your eyes jumping straight to Pizza, Price, and Order">
      {/* Menu Card */}
      <rect x="92" y="16" width="256" height="164" rx="12" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
      <text x="220" y="38" textAnchor="middle" fill={C.ink} fontSize="12" fontFamily={FONT} fontWeight="600">
        TONY'S DINER MENU
      </text>
      <line x1="112" y1="46" x2="328" y2="46" stroke={C.line} strokeWidth="1.2" />

      {/* Skipped fluff lines */}
      <line x1="116" y1="60" x2="260" y2="60" stroke={C.line} strokeWidth="2" strokeLinecap="round" />
      <line x1="116" y1="70" x2="230" y2="70" stroke={C.line} strokeWidth="2" strokeLinecap="round" />

      {/* Highlighted Pizza Row (Jump 1, 2, 3) */}
      <rect x="108" y="82" width="224" height="36" rx="8" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.8" />
      {/* Mini Pizza Slice icon */}
      <polygon points="122,108 130,90 140,106" fill={C.amberSoft} stroke={C.accent} strokeWidth="1.5" strokeLinejoin="round" />
      <text x="150" y="104" fill={C.ink} fontSize="12" fontFamily={FONT} fontWeight="600">
        Margherita Pizza
      </text>
      <text x="316" y="104" textAnchor="end" fill={C.accent} fontSize="12" fontFamily={MONO} fontWeight="600">
        $12
      </text>

      {/* More skipped fluff */}
      <line x1="116" y1="134" x2="290" y2="134" stroke={C.line} strokeWidth="2" strokeLinecap="round" />
      <line x1="116" y1="146" x2="245" y2="146" stroke={C.line} strokeWidth="2" strokeLinecap="round" />
      <text x="220" y="168" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        Skip the fine print — jump straight to the good part
      </text>

      {/* Left Callout Arrows */}
      <g>
        <rect x="12" y="88" width="70" height="24" rx="6" fill={C.fill} stroke={C.accent} strokeWidth="1.4" />
        <text x="47" y="104" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="600">
          5-sec scan
        </text>
        <line x1="82" y1="100" x2="104" y2="100" stroke={C.accent} strokeWidth="1.6" />
      </g>
    </SvgFrame>
  );
}

function SceneWeddingHandshakes() {
  // 8 wedding guests in a circle with tangled handshake web
  const cx = 326;
  const cy = 94;
  const r = 38;
  const guests = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI * 2) / 8 - Math.PI / 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
  const edges = [];
  for (let i = 0; i < guests.length; i++) {
    for (let j = i + 1; j < guests.length; j++) {
      edges.push([guests[i], guests[j]]);
    }
  }

  return (
    <SvgFrame label="One person opening a single gym locker versus a wedding crowd tangled in handshakes">
      {/* Left Panel: 1 Locker Check */}
      <rect x="20" y="16" width="174" height="164" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
      <text x="107" y="36" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={FONT} fontWeight="600">
        Open your locker
      </text>
      {/* Drawn locker */}
      <rect x="78" y="48" width="58" height="86" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.8" />
      <line x1="90" y1="60" x2="124" y2="60" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="90" y1="66" x2="124" y2="66" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" />
      <text x="107" y="96" textAnchor="middle" fill={C.ink} fontSize="14" fontFamily={MONO} fontWeight="600">#5</text>
      <circle cx="124" cy="96" r="3" fill={C.green} />
      <text x="107" y="154" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">
        1 second · done
      </text>
      <text x="107" y="168" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>
        Even in a 10,000-locker gym
      </text>

      {/* Center VS */}
      <text x="213" y="100" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT} fontWeight="600">vs</text>

      {/* Right Panel: 500 Wedding Handshakes */}
      <rect x="232" y="16" width="188" height="164" rx="12" fill={C.paper} stroke={C.accent} strokeWidth="1.8" />
      <text x="326" y="36" textAnchor="middle" fill={C.accent} fontSize="11" fontFamily={FONT} fontWeight="600">
        Shake every guest's hand
      </text>
      {/* Chaotic handshake web */}
      {edges.map(([a, b], idx) => (
        <line key={idx} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.accent} strokeOpacity="0.32" strokeWidth="1.2" />
      ))}
      {/* Guests around the circle */}
      {guests.map((g, i) => (
        <g key={i}>
          <circle cx={g.x} cy={g.y} r="7.5" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
          <circle cx={g.x - 2} cy={g.y - 1} r="1" fill={C.ink} />
          <circle cx={g.x + 2} cy={g.y - 1} r="1" fill={C.ink} />
        </g>
      ))}
      <text x="326" y="156" textAnchor="middle" fill={C.accent} fontSize="11" fontFamily={FONT} fontWeight="600">
        250,000 handshakes
      </text>
      <text x="326" y="170" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>
        Weekend completely ruined
      </text>
    </SvgFrame>
  );
}

function SceneStickyNotes() {
  const notes = [
    { x: 146, y: 120, rot: -2, label: "Task 0 — Done", fill: C.greenSoft, stroke: C.green },
    { x: 150, y: 92, rot: 2.5, label: "Task 1 (waiting...)", fill: C.amberSoft, stroke: C.amber },
    { x: 144, y: 64, rot: -3, label: "Task 2 (waiting...)", fill: C.amberSoft, stroke: C.amber },
    { x: 152, y: 36, rot: 2, label: "Task 3 (top note)", fill: C.accentSoft, stroke: C.accent },
  ];
  return (
    <SvgFrame label="Desk with a wobbling tower of waiting sticky notes">
      {/* Desk surface */}
      <rect x="44" y="152" width="352" height="14" rx="4" fill={C.fill} stroke={C.ink} strokeWidth="1.8" />
      <line x1="72" y1="166" x2="72" y2="184" stroke={C.ink} strokeWidth="2" />
      <line x1="368" y1="166" x2="368" y2="184" stroke={C.ink} strokeWidth="2" />
      {/* Little coffee mug on desk */}
      <rect x="68" y="122" width="26" height="30" rx="4" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
      <path d="M 94 128 Q 104 128 104 136 Q 104 144 94 144" fill="none" stroke={C.ink} strokeWidth="1.6" />

      {/* Stacked sticky notes */}
      {notes.map((n, i) => (
        <g key={i} transform={`rotate(${n.rot} ${n.x + 74} ${n.y + 15})`}>
          <rect x={n.x} y={n.y} width="148" height="30" rx="5" fill={n.fill} stroke={n.stroke} strokeWidth="1.8" />
          <text x={n.x + 74} y={n.y + 19} textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">
            {n.label}
          </text>
        </g>
      ))}

      {/* Side callout */}
      <path d="M 314 54 L 332 54 L 332 134 L 314 134" fill="none" stroke={C.muted} strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="342" y="92" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Real desk</text>
      <text x="342" y="106" fill={C.muted} fontSize="10" fontFamily={FONT}>space used</text>
    </SvgFrame>
  );
}

function SceneRipDictionary() {
  return (
    <SvgFrame label="Thick dictionary ripped in half, throwing away A through M to find Zebra">
      {/* Left torn-off half (tossed) */}
      <g transform="translate(36, 46) rotate(-9 80 60)" opacity="0.58">
        <path d="M 0 10 Q 75 0 144 10 L 138 118 Q 70 108 0 118 Z" fill={C.fill} stroke={C.muted} strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="72" y="54" textAnchor="middle" fill={C.muted} fontSize="15" fontFamily={FONT} fontWeight="600">A – M</text>
        <line x1="26" y1="36" x2="118" y2="96" stroke={C.accent} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="118" y1="36" x2="26" y2="96" stroke={C.accent} strokeWidth="2.4" strokeLinecap="round" />
        <text x="72" y="104" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="600">Tossed out</text>
      </g>

      {/* Rip zig-zag line in middle */}
      <polyline points="212,26 204,48 218,70 206,94 218,118 208,144 214,166" fill="none" stroke={C.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Right kept half */}
      <g transform="translate(234, 34) rotate(3 84 62)">
        <path d="M 8 10 Q 84 0 162 12 L 162 122 Q 84 112 4 122 Z" fill={C.paper} stroke={C.green} strokeWidth="2" />
        <text x="84" y="46" textAnchor="middle" fill={C.green} fontSize="15" fontFamily={FONT} fontWeight="600">N – Z</text>
        <rect x="34" y="62" width="102" height="28" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
        <text x="85" y="80" textAnchor="middle" fill={C.ink} fontSize="12" fontFamily={FONT} fontWeight="600">
          "Zebra" is here
        </text>
        <text x="85" y="108" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>
          500 pages skipped in 1 peek
        </text>
      </g>
    </SvgFrame>
  );
}

function ScenePlayingCards() {
  const topCards = [
    { x: 64, v: "7" },
    { x: 112, v: "2" },
    { x: 274, v: "9" },
    { x: 322, v: "4" },
  ];
  const sorted = ["2", "4", "7", "9"];
  return (
    <SvgFrame label="Playing cards splitting into tidy pairs and zipping cleanly into sorted order">
      <text x="220" y="24" textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT} fontWeight="500">
        Split into tiny piles, then zip cleanly together
      </text>
      {/* Top split cards */}
      {topCards.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y="36" width="40" height="52" rx="6" fill={C.paper} stroke={i < 2 ? C.blue : C.amber} strokeWidth="1.8" />
          <text x={c.x + 20} y="67" textAnchor="middle" fill={C.ink} fontSize="15" fontFamily={MONO} fontWeight="600">{c.v}</text>
        </g>
      ))}
      {/* Zip arrows down */}
      <path d="M 108 94 Q 146 112 178 122" fill="none" stroke={C.blue} strokeWidth="1.8" strokeDasharray="3 3" />
      <path d="M 318 94 Q 280 112 248 122" fill="none" stroke={C.amber} strokeWidth="1.8" strokeDasharray="3 3" />
      <text x="220" y="114" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="600">zip</text>

      {/* Bottom zipped sorted row */}
      {sorted.map((v, i) => (
        <g key={v}>
          <rect x={126 + i * 48} y="126" width="40" height="52" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.8" />
          <text x={146 + i * 48} y="157" textAnchor="middle" fill={C.ink} fontSize="15" fontFamily={MONO} fontWeight="600">{v}</text>
        </g>
      ))}
    </SvgFrame>
  );
}

function ScenePlatesVsCoffee() {
  return (
    <SvgFrame label="Cafeteria stack of plates on the left versus a morning coffee line on the right">
      {/* Left: Plate Stack */}
      <rect x="18" y="16" width="186" height="164" rx="12" fill={C.paper} stroke={C.accent} strokeWidth="1.8" />
      <text x="111" y="36" textAnchor="middle" fill={C.accent} fontSize="11" fontFamily={FONT} fontWeight="600">
        Cafeteria Plate Stack
      </text>
      {/* 4 stacked plates */}
      <ellipse cx="111" cy="134" rx="46" ry="9" fill={C.fill} stroke={C.ink} strokeWidth="1.6" />
      <ellipse cx="111" cy="120" rx="46" ry="9" fill={C.fill} stroke={C.ink} strokeWidth="1.6" />
      <ellipse cx="111" cy="106" rx="46" ry="9" fill={C.fill} stroke={C.ink} strokeWidth="1.6" />
      {/* Top lifted plate */}
      <ellipse cx="111" cy="80" rx="46" ry="9" fill={C.accentSoft} stroke={C.accent} strokeWidth="2" />
      <path d="M 111 66 L 111 48" stroke={C.accent} strokeWidth="2" strokeLinecap="round" />
      <polygon points="111,44 106,52 116,52" fill={C.accent} />
      <text x="111" y="162" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        Top plate always grabbed first
      </text>

      {/* Right: Coffee Line */}
      <rect x="220" y="16" width="202" height="164" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
      <text x="321" y="36" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={FONT} fontWeight="600">
        Morning Coffee Line
      </text>
      {/* Coffee counter & steaming mug */}
      <rect x="234" y="88" width="46" height="46" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.8" />
      <rect x="247" y="68" width="20" height="20" rx="3" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
      <path d="M 252 62 Q 254 56 257 62" fill="none" stroke={C.green} strokeWidth="1.5" />
      <path d="M 260 62 Q 262 56 265 62" fill="none" stroke={C.green} strokeWidth="1.5" />
      <text x="257" y="114" textAnchor="middle" fill={C.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">Cafe</text>
      {/* 3 people waiting in order */}
      {[
        { x: 306, lbl: "1st", col: C.green },
        { x: 344, lbl: "2nd", col: C.ink },
        { x: 382, lbl: "3rd", col: C.muted },
      ].map((p) => (
        <g key={p.lbl}>
          <circle cx={p.x} cy="86" r="9" fill={C.paper} stroke={p.col} strokeWidth="1.7" />
          <circle cx={p.x - 2.5} cy="85" r="1.1" fill={p.col} />
          <circle cx={p.x + 2.5} cy="85" r="1.1" fill={p.col} />
          <path d={`M ${p.x - 10} 118 Q ${p.x} 99 ${p.x + 10} 118`} fill={C.fill} stroke={p.col} strokeWidth="1.7" />
          <text x={p.x} y="134" textAnchor="middle" fill={p.col} fontSize="9.5" fontFamily={MONO} fontWeight="600">{p.lbl}</text>
        </g>
      ))}
      <text x="321" y="162" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        First in line gets served first
      </text>
    </SvgFrame>
  );
}

function SceneScavengerHunt() {
  const stops = [
    { x: 32, y: 62, title: "Pillow", sub: "Clue #1", col: C.accent },
    { x: 136, y: 36, title: "Toaster", sub: "Clue #2", col: C.blue },
    { x: 244, y: 88, title: "Couch", sub: "Clue #3", col: C.amber },
    { x: 346, y: 50, title: "Prize", sub: "Done", col: C.green },
  ];
  return (
    <SvgFrame label="Birthday scavenger hunt linking clues from Pillow to Toaster to Couch to Prize">
      {/* Dotted treasure trail */}
      <path d="M 96 82 Q 116 58 136 58" fill="none" stroke={C.accent} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M 206 60 Q 226 98 244 106" fill="none" stroke={C.blue} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M 314 104 Q 332 76 346 72" fill="none" stroke={C.amber} strokeWidth="2" strokeDasharray="4 4" />
      {/* Stops */}
      {stops.map((s) => (
        <g key={s.title}>
          <rect x={s.x} y={s.y} width="72" height="52" rx="10" fill={C.paper} stroke={s.col} strokeWidth="1.8" />
          <text x={s.x + 36} y={s.y + 23} textAnchor="middle" fill={C.ink} fontSize="12" fontFamily={FONT} fontWeight="600">{s.title}</text>
          <text x={s.x + 36} y={s.y + 40} textAnchor="middle" fill={s.col} fontSize="10" fontFamily={MONO}>{s.sub}</text>
        </g>
      ))}
      <text x="220" y="172" textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT}>
        Scattered around the house — each note reveals the next hiding spot
      </text>
    </SvgFrame>
  );
}

function SceneFamilyTree() {
  return (
    <SvgFrame label="Family seating chart where smaller numbers always sit left and bigger sit right">
      {/* Branch lines */}
      <line x1="220" y1="54" x2="122" y2="126" stroke={C.blue} strokeWidth="2" />
      <line x1="220" y1="54" x2="318" y2="126" stroke={C.accent} strokeWidth="2" />

      {/* Parent seat */}
      <rect x="172" y="24" width="96" height="44" rx="10" fill={C.paper} stroke={C.ink} strokeWidth="2" />
      <text x="220" y="45" textAnchor="middle" fill={C.ink} fontSize="13" fontFamily={FONT} fontWeight="600">Grandma 50</text>
      <text x="220" y="59" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Head of table</text>

      {/* Left smaller seat */}
      <rect x="66" y="112" width="112" height="48" rx="10" fill={C.blueSoft} stroke={C.blue} strokeWidth="1.8" />
      <text x="122" y="134" textAnchor="middle" fill={C.ink} fontSize="12" fontFamily={FONT} fontWeight="600">Smaller: 30</text>
      <text x="122" y="150" textAnchor="middle" fill={C.blue} fontSize="9.5" fontFamily={FONT}>Always sits left</text>

      {/* Right bigger seat */}
      <rect x="262" y="112" width="112" height="48" rx="10" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.8" />
      <text x="318" y="134" textAnchor="middle" fill={C.ink} fontSize="12" fontFamily={FONT} fontWeight="600">Bigger: 70</text>
      <text x="318" y="150" textAnchor="middle" fill={C.accent} fontSize="9.5" fontFamily={FONT}>Always sits right</text>

      {/* Helper sign */}
      <text x="150" y="88" textAnchor="middle" fill={C.blue} fontSize="11" fontFamily={MONO} fontWeight="600">&lt; 50</text>
      <text x="290" y="88" textAnchor="middle" fill={C.accent} fontSize="11" fontFamily={MONO} fontWeight="600">&gt; 50</text>
    </SvgFrame>
  );
}

function SceneThriftRack() {
  const shirts = [
    { x: 90, price: "$2", hl: true },
    { x: 164, price: "$7", hl: true },
    { x: 238, price: "$11", hl: false },
    { x: 312, price: "$15", hl: false },
  ];
  return (
    <SvgFrame label="Sorted thrift store clothing rack with two friends stepping inward to hit a 9 dollar budget">
      {/* Clothing rail bar */}
      <line x1="54" y1="36" x2="386" y2="36" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <line x1="60" y1="36" x2="60" y2="156" stroke={C.line} strokeWidth="2.5" />
      <line x1="380" y1="36" x2="380" y2="156" stroke={C.line} strokeWidth="2.5" />

      {/* Hanging shirts */}
      {shirts.map((s) => (
        <g key={s.price}>
          {/* Hanger hook */}
          <path d={`M ${s.x + 20} 36 L ${s.x + 20} 46 L ${s.x + 4} 58 L ${s.x + 36} 58 Z`} fill="none" stroke={C.muted} strokeWidth="1.5" />
          {/* Shirt body */}
          <path
            d={`M ${s.x + 2} 58 L ${s.x + 38} 58 L ${s.x + 46} 72 L ${s.x + 36} 76 L ${s.x + 36} 112 L ${s.x + 4} 112 L ${s.x + 4} 76 L ${s.x - 6} 72 Z`}
            fill={s.hl ? C.accentSoft : C.paper}
            stroke={s.hl ? C.accent : C.ink}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <text x={s.x + 20} y="92" textAnchor="middle" fill={s.hl ? C.accent : C.ink} fontSize="12" fontFamily={MONO} fontWeight="600">
            {s.price}
          </text>
        </g>
      ))}

      {/* Two friends closing in */}
      <text x="110" y="140" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">Friend L →</text>
      <text x="330" y="140" textAnchor="middle" fill={C.accent} fontSize="10.5" fontFamily={FONT} fontWeight="600">← Friend R</text>
      <rect x="148" y="156" width="144" height="24" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.3" />
      <text x="220" y="172" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        $2 + $7 = $9 budget hit
      </text>
    </SvgFrame>
  );
}

function SceneHouseFrame() {
  const houses = [
    { x: 34, val: "-1", inFrame: false },
    { x: 112, val: "5", inFrame: true },
    { x: 190, val: "2", inFrame: true },
    { x: 268, val: "8", inFrame: true },
    { x: 346, val: "1", inFrame: false },
  ];
  return (
    <SvgFrame label="A cardboard picture frame sliding across a row of little houses">
      {/* Ground */}
      <line x1="20" y1="146" x2="420" y2="146" stroke={C.line} strokeWidth="2" />
      {/* Houses */}
      {houses.map((h, i) => (
        <g key={i} opacity={h.inFrame ? 1 : 0.45}>
          <polygon points={`${h.x + 28},56 ${h.x + 2},82 ${h.x + 54},82`} fill={h.inFrame ? C.amberSoft : C.fill} stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x={h.x + 8} y="82" width="40" height="64" rx="3" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
          <text x={h.x + 28} y="118" textAnchor="middle" fill={C.ink} fontSize="13" fontFamily={MONO} fontWeight="600">{h.val}</text>
        </g>
      ))}
      {/* Sliding Cardboard Picture Frame */}
      <rect x="104" y="42" width="228" height="114" rx="10" fill="none" stroke={C.accent} strokeWidth="2.8" strokeDasharray="7 4" />
      <rect x="166" y="18" width="104" height="20" rx="5" fill={C.accent} />
      <text x="218" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily={FONT} fontWeight="600">
        Sliding Frame →
      </text>
      <text x="62" y="172" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>drop left (-1)</text>
      <text x="296" y="172" textAnchor="middle" fill={C.green} fontSize="10" fontFamily={FONT} fontWeight="600">add right (+8)</text>
    </SvgFrame>
  );
}

function SceneCarOdometer() {
  const stops = [
    { x: 54, name: "Home", mi: "0 mi", hl: false },
    { x: 158, name: "Taco Stand", mi: "3 mi", hl: true },
    { x: 266, name: "Bridge", mi: "9 mi", hl: false },
    { x: 374, name: "Beach", mi: "11 mi", hl: true },
  ];
  return (
    <SvgFrame label="Road trip map with car odometer subtracting Beach 11 miles minus Taco Stand 3 miles">
      {/* Highway line */}
      <line x1="36" y1="84" x2="404" y2="84" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <line x1="36" y1="84" x2="404" y2="84" stroke={C.paper} strokeWidth="1.4" strokeDasharray="8 6" />
      {/* Highlighted stretch */}
      <line x1="158" y1="84" x2="374" y2="84" stroke={C.accent} strokeWidth="4.5" />

      {/* Stops */}
      {stops.map((s) => (
        <g key={s.name}>
          <circle cx={s.x} cy="84" r="8" fill={s.hl ? C.accent : C.paper} stroke={s.hl ? C.accent : C.ink} strokeWidth="2" />
          <text x={s.x} y="64" textAnchor="middle" fill={s.hl ? C.accent : C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">{s.name}</text>
          <text x={s.x} y="108" textAnchor="middle" fill={s.hl ? C.accent : C.muted} fontSize="10" fontFamily={MONO}>{s.mi}</text>
        </g>
      ))}

      {/* Retro Dashboard Odometer Box */}
      <rect x="114" y="128" width="212" height="44" rx="10" fill="#141415" stroke={C.line} strokeWidth="1.5" />
      <text x="220" y="147" textAnchor="middle" fill="#A1A1A6" fontSize="9.5" fontFamily={MONO}>CAR ODOMETER SHORTCUT</text>
      <text x="220" y="164" textAnchor="middle" fill="#EDEDED" fontSize="12" fontFamily={MONO} fontWeight="600">
        11 mi − 3 mi = 8 mi
      </text>
    </SvgFrame>
  );
}

function SceneBoardwalkBaggage() {
  return (
    <SvgFrame label="Boardwalk path showing negative debt left behind at the curb before a lucky coin streak">
      {/* Boardwalk plank line */}
      <line x1="26" y1="138" x2="414" y2="138" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
      {/* Left: Ditched heavy debt backpack */}
      <g transform="translate(46, 56)">
        <rect x="0" y="18" width="66" height="60" rx="12" fill={C.fill} stroke={C.muted} strokeWidth="1.8" strokeDasharray="4 3" />
        <path d="M 18 18 Q 33 2 48 18" fill="none" stroke={C.muted} strokeWidth="2" />
        <text x="33" y="48" textAnchor="middle" fill={C.accent} fontSize="13" fontFamily={MONO} fontWeight="600">-$4</text>
        <text x="33" y="64" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>left behind</text>
      </g>
      {/* Arrow stepping fresh */}
      <path d="M 124 98 Q 162 68 198 92" fill="none" stroke={C.green} strokeWidth="2" />
      <polygon points="203,95 193,96 198,87" fill={C.green} />
      <text x="160" y="66" textAnchor="middle" fill={C.green} fontSize="10" fontFamily={FONT} fontWeight="600">fresh start</text>

      {/* Right: Sunny coin booths */}
      {[
        { x: 214, v: "+$4", col: C.green },
        { x: 274, v: "-$1", col: C.amber },
        { x: 334, v: "+$3", col: C.green },
      ].map((c, i) => (
        <g key={i}>
          <circle cx={c.x + 20} cy="98" r="22" fill={c.col === C.green ? C.greenSoft : C.amberSoft} stroke={c.col} strokeWidth="1.8" />
          <text x={c.x + 20} y="103" textAnchor="middle" fill={C.ink} fontSize="12" fontFamily={MONO} fontWeight="600">{c.v}</text>
        </g>
      ))}
      <text x="294" y="164" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={FONT} fontWeight="600">
        Winning streak: +$6 (no dead weight)
      </text>
    </SvgFrame>
  );
}

function SceneSchoolPhotoLines() {
  return (
    <SvgFrame label="Two sorted school lines merging shortest-first in front of a camera">
      {/* Line 1 */}
      <text x="72" y="28" textAnchor="middle" fill={C.blue} fontSize="10.5" fontFamily={FONT} fontWeight="600">Class A</text>
      {[
        { x: 50, h: 24, n: "1" },
        { x: 88, h: 34, n: "4" },
      ].map((k) => (
        <g key={k.n}>
          <circle cx={k.x} cy={88 - k.h} r="8" fill={C.blueSoft} stroke={C.blue} strokeWidth="1.7" />
          <rect x={k.x - 8} y={97 - k.h} width="16" height={k.h} rx="5" fill={C.paper} stroke={C.blue} strokeWidth="1.7" />
        </g>
      ))}

      {/* Line 2 */}
      <text x="72" y="128" textAnchor="middle" fill={C.amber} fontSize="10.5" fontFamily={FONT} fontWeight="600">Class B</text>
      {[
        { x: 50, h: 28, n: "2" },
        { x: 88, h: 38, n: "5" },
      ].map((k) => (
        <g key={k.n}>
          <circle cx={k.x} cy={176 - k.h} r="8" fill={C.amberSoft} stroke={C.amber} strokeWidth="1.7" />
          <rect x={k.x - 8} y={185 - k.h} width="16" height={k.h} rx="5" fill={C.paper} stroke={C.amber} strokeWidth="1.7" />
        </g>
      ))}

      {/* Merge arrows */}
      <path d="M 116 74 Q 154 74 182 96" fill="none" stroke={C.blue} strokeWidth="1.8" strokeDasharray="3 3" />
      <path d="M 116 154 Q 154 154 182 114" fill="none" stroke={C.amber} strokeWidth="1.8" strokeDasharray="3 3" />

      {/* Merged Photo Line */}
      <rect x="192" y="52" width="150" height="96" rx="12" fill={C.greenSoft} stroke={C.green} strokeWidth="1.8" />
      <text x="267" y="72" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">One neat photo line</text>
      {[20, 26, 32, 38].map((h, i) => (
        <g key={h}>
          <circle cx={216 + i * 34} cy={136 - h} r="7" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
          <rect x={209 + i * 34} y={144 - h} width="14" height={h - 6} rx="4" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
        </g>
      ))}

      {/* Camera */}
      <g transform="translate(362, 78)">
        <rect x="0" y="10" width="52" height="34" rx="7" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
        <rect x="14" y="4" width="18" height="7" rx="2" fill={C.fill} stroke={C.ink} strokeWidth="1.5" />
        <circle cx="26" cy="27" r="9" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.8" />
      </g>
    </SvgFrame>
  );
}

function SceneCongaLine() {
  const dancers = [
    { x: 74, name: "Alice", role: "behind", col: C.green },
    { x: 186, name: "Bob", role: "turning", col: C.accent },
    { x: 304, name: "Cara", role: "bookmarked", col: C.blue },
  ];
  return (
    <SvgFrame label="Wedding conga line dancers bookmarking the next person before turning around">
      {/* Turnaround arrow from Bob back to Alice */}
      <path d="M 168 92 L 106 92" stroke={C.accent} strokeWidth="2.4" />
      <polygon points="100,92 110,87 110,97" fill={C.accent} />
      <text x="136" y="82" textAnchor="middle" fill={C.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">grab back</text>

      {/* Saved bookmark ribbon to Cara */}
      <path d="M 206 92 L 280 92" stroke={C.blue} strokeWidth="1.8" strokeDasharray="4 4" />
      <rect x="216" y="66" width="56" height="18" rx="5" fill={C.blueSoft} stroke={C.blue} strokeWidth="1.2" />
      <text x="244" y="78" textAnchor="middle" fill={C.blue} fontSize="9.5" fontFamily={FONT} fontWeight="600">saved nxt</text>

      {dancers.map((d) => (
        <g key={d.name}>
          <circle cx={d.x} cy="72" r="14" fill={C.paper} stroke={d.col} strokeWidth="2" />
          <path d={`M ${d.x - 16} 122 Q ${d.x} 90 ${d.x + 16} 122`} fill={C.fill} stroke={d.col} strokeWidth="2" />
          <text x={d.x} y="142" textAnchor="middle" fill={C.ink} fontSize="11.5" fontFamily={FONT} fontWeight="600">{d.name}</text>
          <text x={d.x} y="157" textAnchor="middle" fill={d.col} fontSize="9.5" fontFamily={FONT}>{d.role}</text>
        </g>
      ))}
    </SvgFrame>
  );
}

function SceneRunningTrack() {
  return (
    <SvgFrame label="Overhead view of an oval running track where a fast sprinter laps a slow jogger">
      {/* Oval Athletics Track */}
      <rect x="78" y="34" width="284" height="120" rx="60" fill={C.accentSoft} stroke={C.accent} strokeWidth="2" />
      <rect x="108" y="58" width="224" height="72" rx="36" fill={C.greenSoft} stroke={C.green} strokeWidth="1.6" />
      {/* Center lane dash */}
      <rect x="93" y="46" width="254" height="96" rx="48" fill="none" stroke={C.paper} strokeWidth="1.4" strokeDasharray="6 6" />

      {/* Jogger (+1) */}
      <g transform="translate(278, 46)">
        <circle cx="0" cy="0" r="11" fill={C.paper} stroke={C.blue} strokeWidth="2" />
        <text x="0" y="4" textAnchor="middle" fill={C.blue} fontSize="9.5" fontFamily={MONO} fontWeight="600">1x</text>
      </g>
      <text x="278" y="24" textAnchor="middle" fill={C.blue} fontSize="10" fontFamily={FONT} fontWeight="600">Jogger</text>

      {/* Sprinter (+2) catching up */}
      <g transform="translate(198, 46)">
        <circle cx="0" cy="0" r="11" fill={C.accent} stroke={C.ink} strokeWidth="1.6" />
        <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily={MONO} fontWeight="600">2x</text>
      </g>
      <path d="M 164 46 L 180 46" stroke={C.accent} strokeWidth="2" strokeLinecap="round" />
      <text x="198" y="24" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="600">Sprinter (lapping)</text>

      <text x="220" y="98" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">
        On any loop, 2x always taps 1x
      </text>
      <text x="220" y="178" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        On a straight road, the sprinter simply reaches the exit
      </text>
    </SvgFrame>
  );
}

function SceneTrainTapeMeasure() {
  const cars = [
    { x: 48, lbl: "1", col: C.ink },
    { x: 118, lbl: "2 (you)", col: C.blue },
    { x: 188, lbl: "3 (drop)", col: C.accent },
    { x: 258, lbl: "4", col: C.ink },
  ];
  return (
    <SvgFrame label="Train cars with a stretched measuring tape between a front scout and a follower">
      {/* Tracks */}
      <line x1="20" y1="142" x2="420" y2="142" stroke={C.line} strokeWidth="2.5" />
      {/* Measuring tape stretched across 3 cars */}
      <line x1="148" y1="42" x2="352" y2="42" stroke={C.amber} strokeWidth="4" strokeLinecap="round" />
      <line x1="148" y1="36" x2="148" y2="72" stroke={C.blue} strokeWidth="1.6" strokeDasharray="3 3" />
      <line x1="352" y1="36" x2="352" y2="96" stroke={C.green} strokeWidth="1.6" strokeDasharray="3 3" />
      <rect x="200" y="22" width="104" height="20" rx="5" fill={C.amberSoft} stroke={C.amber} strokeWidth="1.4" />
      <text x="252" y="36" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT} fontWeight="600">
        Fixed 3-car gap
      </text>

      {/* Train cars */}
      {cars.map((c, i) => (
        <g key={c.lbl}>
          <rect x={c.x} y="82" width="58" height="44" rx="7" fill={i === 2 ? C.accentSoft : i === 1 ? C.blueSoft : C.paper} stroke={c.col} strokeWidth="1.8" />
          <text x={c.x + 29} y="108" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT} fontWeight="600">{c.lbl}</text>
          <circle cx={c.x + 14} cy="134" r="6" fill={C.fill} stroke={C.ink} strokeWidth="1.6" />
          <circle cx={c.x + 44} cy="134" r="6" fill={C.fill} stroke={C.ink} strokeWidth="1.6" />
          {i < cars.length - 1 && <line x1={c.x + 58} y1="106" x2={c.x + 70} y2="106" stroke={C.ink} strokeWidth="2" />}
        </g>
      ))}
      {/* Front Scout at End */}
      <circle cx="352" cy="112" r="12" fill={C.greenSoft} stroke={C.green} strokeWidth="1.8" />
      <text x="352" y="116" textAnchor="middle" fill={C.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">End</text>
      <text x="220" y="172" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        When the scout hits the end, you stand right in front of Car 3
      </text>
    </SvgFrame>
  );
}

function SceneTreehouseVillage() {
  return (
    <SvgFrame label="Wooden treehouses linked by rope bridges showing clipboard check moments">
      {/* Rope bridges */}
      <path d="M 192 66 Q 150 96 122 112" fill="none" stroke={C.amber} strokeWidth="2.2" strokeDasharray="4 3" />
      <path d="M 248 66 Q 290 96 318 112" fill="none" stroke={C.amber} strokeWidth="2.2" strokeDasharray="4 3" />

      {/* Top main treehouse */}
      <g transform="translate(182, 22)">
        <polygon points="38,0 4,24 72,24" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="12" y="24" width="52" height="34" rx="4" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
        <text x="38" y="45" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Main Hub</text>
      </g>

      {/* Left treehouse */}
      <g transform="translate(76, 102)">
        <polygon points="38,0 6,22 70,22" fill={C.greenSoft} stroke={C.green} strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="14" y="22" width="48" height="32" rx="4" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
        <text x="38" y="42" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Left Hut</text>
      </g>

      {/* Right treehouse */}
      <g transform="translate(288, 102)">
        <polygon points="38,0 6,22 70,22" fill={C.blueSoft} stroke={C.blue} strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="14" y="22" width="48" height="32" rx="4" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
        <text x="38" y="42" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Right Hut</text>
      </g>

      <text x="220" y="178" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        Check clipboard on arrival (Pre), between bridges (In), or before leaving (Post)
      </text>
    </SvgFrame>
  );
}

function SceneOfficePromotion() {
  return (
    <SvgFrame label="Office hierarchy chart promoting the closest replacement from the right team">
      <line x1="220" y1="62" x2="124" y2="112" stroke={C.line} strokeWidth="1.8" />
      <line x1="220" y1="62" x2="316" y2="112" stroke={C.line} strokeWidth="1.8" />
      <line x1="316" y1="138" x2="264" y2="156" stroke={C.green} strokeWidth="1.8" />

      {/* Departing Manager Chair */}
      <rect x="166" y="22" width="108" height="40" rx="8" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.8" strokeDasharray="4 3" />
      <text x="220" y="40" textAnchor="middle" fill={C.accent} fontSize="10.5" fontFamily={FONT} fontWeight="600">Open Chair (50)</text>
      <text x="220" y="54" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT}>Manager retired</text>

      {/* Left Team */}
      <rect x="82" y="106" width="84" height="34" rx="8" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
      <text x="124" y="127" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT}>Left Team (30)</text>

      {/* Right Team */}
      <rect x="274" y="106" width="84" height="34" rx="8" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
      <text x="316" y="127" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT}>Right Team (70)</text>

      {/* Next-bigger replacement */}
      <rect x="210" y="150" width="108" height="32" rx="8" fill={C.greenSoft} stroke={C.green} strokeWidth="2" />
      <text x="264" y="170" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">Promote: 55</text>

      {/* Promotion Arc */}
      <path d="M 210 162 Q 168 112 184 66" fill="none" stroke={C.green} strokeWidth="2" strokeDasharray="4 3" />
      <polygon points="186,62 179,70 189,71" fill={C.green} />
    </SvgFrame>
  );
}

function SceneHangingMobile() {
  return (
    <SvgFrame label="Tilted leaning mobile versus a balanced self-leveling hanging mobile">
      {/* Left: Tilted stick */}
      <rect x="20" y="16" width="180" height="164" rx="12" fill={C.fill} stroke={C.line} strokeWidth="1.6" />
      <text x="110" y="34" textAnchor="middle" fill={C.accent} fontSize="10.5" fontFamily={FONT} fontWeight="600">Tipping over</text>
      <line x1="82" y1="42" x2="82" y2="58" stroke={C.ink} strokeWidth="1.6" />
      <line x1="82" y1="58" x2="112" y2="92" stroke={C.accent} strokeWidth="2" />
      <line x1="112" y1="92" x2="144" y2="128" stroke={C.accent} strokeWidth="2" />
      <circle cx="82" cy="58" r="12" fill={C.paper} stroke={C.ink} strokeWidth="1.7" />
      <text x="82" y="62" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={MONO}>10</text>
      <circle cx="112" cy="92" r="12" fill={C.paper} stroke={C.ink} strokeWidth="1.7" />
      <text x="112" y="96" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={MONO}>20</text>
      <circle cx="144" cy="128" r="12" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.8" />
      <text x="144" y="132" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={MONO}>30</text>
      <text x="110" y="166" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Leans into a slow stick</text>

      {/* Swing arrow */}
      <path d="M 206 96 L 234 96" stroke={C.green} strokeWidth="2.2" />
      <polygon points="238,96 230,91 230,101" fill={C.green} />

      {/* Right: Level Hanging Mobile */}
      <rect x="242" y="16" width="178" height="164" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
      <text x="331" y="34" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">Swung level</text>
      <line x1="331" y1="42" x2="331" y2="62" stroke={C.ink} strokeWidth="1.6" />
      <line x1="286" y1="90" x2="376" y2="90" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
      <line x1="331" y1="74" x2="331" y2="90" stroke={C.ink} strokeWidth="1.6" />
      <line x1="286" y1="90" x2="286" y2="114" stroke={C.green} strokeWidth="1.8" />
      <line x1="376" y1="90" x2="376" y2="114" stroke={C.green} strokeWidth="1.8" />
      <circle cx="331" cy="66" r="13" fill={C.greenSoft} stroke={C.green} strokeWidth="2" />
      <text x="331" y="70" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={MONO} fontWeight="600">20</text>
      <circle cx="286" cy="124" r="12" fill={C.paper} stroke={C.ink} strokeWidth="1.7" />
      <text x="286" y="128" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={MONO}>10</text>
      <circle cx="376" cy="124" r="12" fill={C.paper} stroke={C.ink} strokeWidth="1.7" />
      <text x="376" y="128" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={MONO}>30</text>
      <text x="331" y="166" textAnchor="middle" fill={C.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">Short, balanced, fast</text>
    </SvgFrame>
  );
}

function SceneErTriage() {
  return (
    <SvgFrame label="Hospital ER triage clipboard keeping the top urgency pinned right on top">
      {/* Clipboard frame */}
      <rect x="96" y="20" width="248" height="160" rx="14" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
      <rect x="176" y="10" width="88" height="18" rx="6" fill={C.fill} stroke={C.ink} strokeWidth="1.8" />

      {/* Top Urgent Card */}
      <rect x="116" y="42" width="208" height="44" rx="9" fill={C.accentSoft} stroke={C.accent} strokeWidth="2" />
      <circle cx="138" cy="64" r="10" fill={C.accent} />
      <text x="138" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily={MONO} fontWeight="600">1</text>
      <text x="158" y="61" fill={C.ink} fontSize="12" fontFamily={FONT} fontWeight="600">Top Priority (Score 90)</text>
      <text x="158" y="76" fill={C.accent} fontSize="9.5" fontFamily={FONT}>Always grabbed immediately</text>

      {/* Two calmer waiting cards below */}
      <rect x="116" y="98" width="98" height="44" rx="8" fill={C.fill} stroke={C.line} strokeWidth="1.5" />
      <text x="165" y="118" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">Sprain (70)</text>
      <text x="165" y="133" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Waiting</text>

      <rect x="226" y="98" width="98" height="44" rx="8" fill={C.fill} stroke={C.line} strokeWidth="1.5" />
      <text x="275" y="118" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">Fever (80)</text>
      <text x="275" y="133" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Waiting</text>

      <text x="220" y="166" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        No need to sort the whole room — just keep #1 on top
      </text>
    </SvgFrame>
  );
}

function SceneCoatCheck() {
  const hooks = [
    { x: 58, num: "#0", busy: true, col: C.blue, lbl: "Coat A" },
    { x: 150, num: "#1", busy: false, col: C.line, lbl: "open" },
    { x: 242, num: "#2", busy: true, col: C.accent, lbl: "Taken" },
    { x: 334, num: "#3", busy: true, col: C.green, lbl: "Slid +1" },
  ];
  return (
    <SvgFrame label="Coat check rack showing numbered wall hooks and a jacket sliding past a busy hook">
      {/* Wooden coat rail */}
      <rect x="28" y="42" width="384" height="16" rx="5" fill={C.amberSoft} stroke={C.amber} strokeWidth="1.6" />
      {/* Hop arc from #2 to #3 */}
      <path d="M 270 38 Q 316 8 360 36" fill="none" stroke={C.green} strokeWidth="2" strokeDasharray="4 3" />
      <polygon points="364,39 354,37 360,30" fill={C.green} />
      <text x="316" y="18" textAnchor="middle" fill={C.green} fontSize="10" fontFamily={FONT} fontWeight="600">check next hook</text>

      {hooks.map((h) => (
        <g key={h.num}>
          {/* Hook pin */}
          <circle cx={h.x + 28} cy="50" r="4" fill={C.ink} />
          <text x={h.x + 28} y="74" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={MONO} fontWeight="600">{h.num}</text>
          {h.busy ? (
            <g>
              {/* Drawn jacket shape */}
              <path
                d={`M ${h.x + 12} 84 L ${h.x + 44} 84 L ${h.x + 54} 112 L ${h.x + 44} 116 L ${h.x + 44} 146 L ${h.x + 12} 146 L ${h.x + 12} 116 L ${h.x + 2} 112 Z`}
                fill={h.col === C.accent ? C.accentSoft : h.col === C.green ? C.greenSoft : C.blueSoft}
                stroke={h.col}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <text x={h.x + 28} y="122" textAnchor="middle" fill={C.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">{h.lbl}</text>
            </g>
          ) : (
            <rect x={h.x + 8} y="88" width="40" height="54" rx="8" fill="none" stroke={C.line} strokeWidth="1.6" strokeDasharray="4 4" />
          )}
        </g>
      ))}
      <text x="220" y="176" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        Hook #2 taken? Slide one door over to #3 (or hang a shared basket)
      </text>
    </SvgFrame>
  );
}

function SceneAirlineGridVsCard() {
  return (
    <SvgFrame label="Giant mostly-empty wall spreadsheet versus a compact pocket card of real flights">
      {/* Left: Giant Wall Grid */}
      <rect x="22" y="18" width="176" height="160" rx="12" fill={C.fill} stroke={C.line} strokeWidth="1.6" />
      <text x="110" y="38" textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT} fontWeight="600">Giant Wall Chart</text>
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 5 }).map((__, c) => {
          const lit = (r === 0 && c === 2) || (r === 2 && c === 4) || (r === 3 && c === 1);
          return (
            <rect
              key={`${r}-${c}`}
              x={52 + c * 24}
              y={50 + r * 20}
              width="18"
              height="14"
              rx="3"
              fill={lit ? C.accent : C.paper}
              stroke={lit ? C.accent : C.line}
              strokeWidth="1"
            />
          );
        })
      )}
      <text x="110" y="166" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Mostly blank "no flight" boxes</text>

      <text x="218" y="102" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT} fontWeight="600">vs</text>

      {/* Right: Pocket Index Card */}
      <rect x="238" y="18" width="180" height="160" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
      <text x="328" y="38" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">Pocket Neighbor Card</text>
      {[
        ["Austin →", "Dallas, Denver"],
        ["Dallas →", "Austin, Miami"],
        ["Miami →", "Dallas"],
      ].map(([city, dest], idx) => (
        <g key={city}>
          <rect x="252" y={52 + idx * 32} width="152" height="24" rx="6" fill={C.greenSoft} />
          <text x="262" y={68 + idx * 32} fill={C.green} fontSize="10" fontFamily={MONO} fontWeight="600">{city}</text>
          <text x="396" y={68 + idx * 32} textAnchor="end" fill={C.ink} fontSize="10" fontFamily={FONT}>{dest}</text>
        </g>
      ))}
      <text x="328" y="166" textAnchor="middle" fill={C.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">Only stores real routes</text>
    </SvgFrame>
  );
}

function SceneCoffeeVsMaze() {
  return (
    <SvgFrame label="Spilled coffee spreading in rings versus a maze runner heading down one deep hallway">
      {/* Left: Spilled Coffee Ripples (BFS) */}
      <rect x="20" y="16" width="188" height="164" rx="12" fill={C.paper} stroke={C.blue} strokeWidth="1.8" />
      <text x="114" y="36" textAnchor="middle" fill={C.blue} fontSize="11" fontFamily={FONT} fontWeight="600">Spilled Coffee (BFS)</text>
      <circle cx="114" cy="100" r="46" fill="none" stroke={C.blue} strokeOpacity="0.3" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="114" cy="100" r="30" fill="none" stroke={C.blue} strokeOpacity="0.55" strokeWidth="2" />
      <circle cx="114" cy="100" r="15" fill={C.blueSoft} stroke={C.blue} strokeWidth="2" />
      <text x="114" y="104" textAnchor="middle" fill={C.blue} fontSize="10" fontFamily={MONO} fontWeight="600">0</text>
      <text x="114" y="166" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Spreads out ring by ring</text>

      {/* Right: Corn Maze Sprinter (DFS) */}
      <rect x="228" y="16" width="192" height="164" rx="12" fill={C.paper} stroke={C.accent} strokeWidth="1.8" />
      <text x="324" y="36" textAnchor="middle" fill={C.accent} fontSize="11" fontFamily={FONT} fontWeight="600">Corn Maze Sprinter (DFS)</text>
      {/* Hedge maze box */}
      <rect x="262" y="50" width="124" height="92" rx="8" fill={C.fill} stroke={C.green} strokeWidth="1.8" />
      <line x1="296" y1="50" x2="296" y2="112" stroke={C.green} strokeWidth="2" />
      <line x1="336" y1="78" x2="336" y2="142" stroke={C.green} strokeWidth="2" />
      {/* Deep winding path */}
      <polyline points="278,56 278,128 318,128 318,66 364,66 364,122" fill="none" stroke={C.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="364" cy="122" r="4.5" fill={C.accent} />
      <text x="324" y="166" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Runs deep until hitting a wall</text>
    </SvgFrame>
  );
}

function SceneGpsTolls() {
  return (
    <SvgFrame label="Road map showing fast highway tolls versus a sneaky cashback detour road">
      {/* Roads */}
      <path d="M 66 94 Q 146 38 226 62" fill="none" stroke={C.green} strokeWidth="2.6" />
      <path d="M 226 62 Q 306 54 372 94" fill="none" stroke={C.green} strokeWidth="2.6" />
      <path d="M 66 94 Q 176 154 372 94" fill="none" stroke={C.accent} strokeWidth="2.2" strokeDasharray="5 4" />

      {/* Town nodes */}
      {[
        { x: 66, y: 94, lbl: "Home" },
        { x: 226, y: 62, lbl: "Midtown" },
        { x: 372, y: 94, lbl: "Beach" },
      ].map((t) => (
        <g key={t.lbl}>
          <circle cx={t.x} cy={t.y} r="18" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
          <text x={t.x} y={t.y + 4} textAnchor="middle" fill={C.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">{t.lbl}</text>
        </g>
      ))}

      {/* Toll badges */}
      <rect x="114" y="34" width="52" height="20" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.3" />
      <text x="140" y="48" textAnchor="middle" fill={C.green} fontSize="9.5" fontFamily={MONO} fontWeight="600">3 min</text>

      <rect x="282" y="40" width="52" height="20" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.3" />
      <text x="308" y="54" textAnchor="middle" fill={C.green} fontSize="9.5" fontFamily={MONO} fontWeight="600">4 min</text>

      <rect x="150" y="132" width="136" height="22" rx="6" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.5" />
      <text x="218" y="147" textAnchor="middle" fill={C.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">
        Shady -$5 cashback road
      </text>
    </SvgFrame>
  );
}

function SceneMountainCabins() {
  const cabins = [
    { x: 58, y: 84, n: "A" },
    { x: 158, y: 38, n: "B" },
    { x: 266, y: 44, n: "C" },
    { x: 186, y: 128, n: "D" },
    { x: 358, y: 110, n: "E" },
  ];
  const cables = [
    [0, 1, "$2"],
    [1, 2, "$3"],
    [1, 3, "$2"],
    [2, 4, "$4"],
  ];
  return (
    <SvgFrame label="Five mountain A-frame cabins wired with the cheapest cables and no wasted loops">
      {/* Skipped expensive loop cable */}
      <line x1="204" y1="142" x2="358" y2="124" stroke={C.line} strokeWidth="1.8" strokeDasharray="4 4" />
      <text x="290" y="148" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>$9 skipped (loop)</text>

      {/* Chosen cheap fiber cables */}
      {cables.map(([i, j, cost], idx) => {
        const a = cabins[i];
        const b = cabins[j];
        const mx = (a.x + b.x) / 2 + 16;
        const my = (a.y + b.y) / 2 + 12;
        return (
          <g key={idx}>
            <line x1={a.x + 18} y1={a.y + 18} x2={b.x + 18} y2={b.y + 18} stroke={C.accent} strokeWidth="2.4" />
            <rect x={mx - 14} y={my - 10} width="28" height="16" rx="4" fill={C.paper} stroke={C.accent} strokeWidth="1.2" />
            <text x={mx} y={my + 2} textAnchor="middle" fill={C.accent} fontSize="9.5" fontFamily={MONO} fontWeight="600">{cost}</text>
          </g>
        );
      })}

      {/* A-Frame Cabins */}
      {cabins.map((c) => (
        <g key={c.n} transform={`translate(${c.x}, ${c.y})`}>
          <polygon points="18,0 0,28 36,28" fill={C.paper} stroke={C.ink} strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="13" y="16" width="10" height="12" fill={C.amberSoft} stroke={C.ink} strokeWidth="1.2" />
        </g>
      ))}
      <text x="220" y="182" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        5 cabins connected with only 4 cheap cables — zero wasted loops
      </text>
    </SvgFrame>
  );
}

/* ── Sem 3 Story Illustrations ── */

function SceneAiRecipeGate() {
  return (
    <SvgFrame label="Clear chef recipe card passing through a bouncer safety check before serving">
      <rect x="24" y="44" width="114" height="98" rx="10" fill={C.paper} stroke={C.blue} strokeWidth="1.8" />
      <text x="81" y="66" textAnchor="middle" fill={C.blue} fontSize="10.5" fontFamily={FONT} fontWeight="600">Clear Recipe</text>
      <text x="81" y="88" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT}>Role + Rules</text>
      <text x="81" y="106" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>No cold hot dogs</text>

      <line x1="142" y1="92" x2="168" y2="92" stroke={C.ink} strokeWidth="1.8" />
      <polygon points="172,92 164,87 164,97" fill={C.ink} />

      <rect x="174" y="44" width="108" height="98" rx="10" fill={C.accentSoft} stroke={C.accent} strokeWidth="2" />
      <text x="228" y="68" textAnchor="middle" fill={C.accent} fontSize="10.5" fontFamily={FONT} fontWeight="600">Safety Gate</text>
      <text x="228" y="92" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT}>Bouncer checks</text>
      <text x="228" y="108" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT}>before sending</text>

      <line x1="286" y1="92" x2="312" y2="92" stroke={C.green} strokeWidth="1.8" />
      <polygon points="316,92 308,87 308,97" fill={C.green} />

      <rect x="318" y="44" width="98" height="98" rx="10" fill={C.greenSoft} stroke={C.green} strokeWidth="1.8" />
      <text x="367" y="88" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={FONT} fontWeight="600">Safe Send</text>
      <text x="367" y="106" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Zero surprises</text>
    </SvgFrame>
  );
}

function SceneDinnerOven() {
  return (
    <SvgFrame label="Kitchen timeline showing the 60-minute oven roast setting dinner time even if onions chop fast">
      {/* Side task: Chopping onions */}
      <rect x="28" y="34" width="152" height="44" rx="9" fill={C.fill} stroke={C.line} strokeWidth="1.6" />
      <text x="104" y="54" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">Chop onions · 10 min</text>
      <text x="104" y="69" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Plenty of spare time</text>

      {/* Critical task: Roast in oven */}
      <rect x="28" y="96" width="286" height="52" rx="10" fill={C.accentSoft} stroke={C.accent} strokeWidth="2" />
      <text x="171" y="119" textAnchor="middle" fill={C.accent} fontSize="12" fontFamily={FONT} fontWeight="600">Roast in oven · 60 min (Bottleneck)</text>
      <text x="171" y="136" textAnchor="middle" fill={C.ink} fontSize="9.5" fontFamily={FONT}>Any delay here pushes dinner back</text>

      {/* Dinner plate */}
      <circle cx="372" cy="118" r="28" fill={C.greenSoft} stroke={C.green} strokeWidth="2" />
      <text x="372" y="122" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={FONT} fontWeight="600">Dinner</text>
    </SvgFrame>
  );
}

function SceneStudyVsCram() {
  return (
    <SvgFrame label="Smooth real trend curve versus an erratic jagged line memorizing noise">
      {/* Left: Real Pattern */}
      <rect x="20" y="16" width="186" height="164" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
      <text x="113" y="36" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={FONT} fontWeight="600">Learns the pattern</text>
      <path d="M 46 130 Q 112 62 180 76" fill="none" stroke={C.green} strokeWidth="2.5" />
      {[[54,120],[86,92],[118,86],[150,74],[174,80]].map(([x,y],i)=>(
        <circle key={i} cx={x} cy={y} r="4.5" fill={C.ink} />
      ))}
      <text x="113" y="162" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Aces brand-new questions</text>

      {/* Right: Overfit Crammer */}
      <rect x="230" y="16" width="190" height="164" rx="12" fill={C.paper} stroke={C.accent} strokeWidth="1.8" />
      <text x="325" y="36" textAnchor="middle" fill={C.accent} fontSize="11" fontFamily={FONT} fontWeight="600">Memorized answer key</text>
      <polyline points="256,120 278,66 300,126 326,64 352,118 384,72" fill="none" stroke={C.accent} strokeWidth="2.3" strokeLinejoin="round" />
      {[[256,120],[278,66],[300,126],[326,64],[352,118],[384,72]].map(([x,y],i)=>(
        <circle key={i} cx={x} cy={y} r="4.5" fill={C.ink} />
      ))}
      <text x="325" y="162" textAnchor="middle" fill={C.accent} fontSize="9.5" fontFamily={FONT}>Panics on test day</text>
    </SvgFrame>
  );
}

/* ── PlacePredict Mini-Project Story Illustrations (10 lessons) ── */

function ScenePpCrystalBall() {
  return (
    <SvgFrame label="Student report card folder feeding into an estimated placement dial, not a psychic crystal ball">
      {/* Left: Student Report Card Folder */}
      <g transform="translate(26, 28)">
        <path d="M 0 12 L 46 12 L 56 0 L 146 0 L 146 132 L 0 132 Z" fill={C.paper} stroke={C.ink} strokeWidth="1.8" strokeLinejoin="round" />
        <text x="73" y="34" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">Student Folder</text>
        <text x="73" y="54" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={MONO}>10th: 80% · 12th: 80%</text>
        <text x="73" y="72" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={MONO}>Degree: 75% · Test: 85%</text>
        <rect x="20" y="88" width="106" height="24" rx="6" fill={C.blueSoft} stroke={C.blue} strokeWidth="1.3" />
        <text x="73" y="104" textAnchor="middle" fill={C.blue} fontSize="9.5" fontFamily={FONT} fontWeight="600">12 honest clues</text>
      </g>

      {/* Arrow */}
      <path d="M 182 96 L 222 96" stroke={C.accent} strokeWidth="2.2" />
      <polygon points="228,96 218,90 218,102" fill={C.accent} />

      {/* Right: Studio Probability Dial */}
      <g transform="translate(238, 22)">
        <rect x="0" y="0" width="176" height="148" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
        <text x="88" y="24" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">PlacePredict Gauge</text>
        {/* Semi-circle gauge */}
        <path d="M 38 98 A 50 50 0 0 1 138 98" fill="none" stroke={C.line} strokeWidth="10" strokeLinecap="round" />
        <path d="M 38 98 A 50 50 0 0 1 124 62" fill="none" stroke={C.green} strokeWidth="10" strokeLinecap="round" />
        <text x="88" y="96" textAnchor="middle" fill={C.ink} fontSize="17" fontFamily={MONO} fontWeight="600">87%</text>
        <text x="88" y="122" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT} fontWeight="600">Likely Placed</text>
        <text x="88" y="137" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT}>Estimate, not destiny</text>
      </g>
    </SvgFrame>
  );
}

function ScenePpSalaryTrap() {
  return (
    <SvgFrame label="Paycheck slip stamped dropped as cheating beside a clean pre-interview folder">
      {/* Left: Paycheck Trap */}
      <rect x="20" y="20" width="184" height="156" rx="12" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.8" strokeDasharray="5 3" />
      <text x="112" y="42" textAnchor="middle" fill={C.accent} fontSize="11" fontFamily={FONT} fontWeight="600">The Salary Trap</text>
      <rect x="40" y="54" width="144" height="58" rx="8" fill={C.paper} stroke={C.accent} strokeWidth="1.5" />
      <text x="112" y="76" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={MONO} fontWeight="600">Paycheck: ₹3,00,000</text>
      <text x="112" y="94" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>67 blanks = 100% Not Placed</text>
      <rect x="64" y="124" width="96" height="24" rx="6" fill={C.accent} />
      <text x="112" y="140" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily={FONT} fontWeight="600">DROPPED</text>
      <text x="112" y="166" textAnchor="middle" fill={C.accent} fontSize="9.5" fontFamily={FONT}>Peeking at the future</text>

      <text x="220" y="102" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT} fontWeight="600">vs</text>

      {/* Right: Clean Clues */}
      <rect x="236" y="20" width="184" height="156" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
      <text x="328" y="42" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={FONT} fontWeight="600">Honest Clues Only</text>
      {["Marks (10th, 12th, Deg)", "Test & MBA Scores", "Work Exp & Stream"].map((t, i) => (
        <g key={t}>
          <rect x="252" y={56 + i * 30} width="152" height="23" rx="6" fill={C.greenSoft} />
          <text x="328" y={71 + i * 30} textAnchor="middle" fill={C.ink} fontSize="9.8" fontFamily={FONT} fontWeight="500">{t}</text>
        </g>
      ))}
      <text x="328" y="164" textAnchor="middle" fill={C.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">Zero leakage · 0 blanks</text>
    </SvgFrame>
  );
}

function ScenePpDetectiveEda() {
  return (
    <SvgFrame label="Detective comparison showing Placed students averaging 72 percent in 10th vs 58 percent Not Placed">
      {/* Left: Marks gap */}
      <rect x="20" y="18" width="192" height="160" rx="12" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
      <text x="116" y="38" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Average 10th Marks</text>
      {/* Two bars */}
      <rect x="52" y="96" width="46" height="52" rx="6" fill={C.fill} stroke={C.muted} strokeWidth="1.6" />
      <text x="75" y="90" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={MONO} fontWeight="600">58%</text>
      <text x="75" y="164" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Not Placed</text>

      <rect x="130" y="64" width="46" height="84" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.8" />
      <text x="153" y="58" textAnchor="middle" fill={C.green} fontSize="11" fontFamily={MONO} fontWeight="600">72%</text>
      <text x="153" y="164" textAnchor="middle" fill={C.green} fontSize="9.5" fontFamily={FONT} fontWeight="600">Placed (+14)</text>

      {/* Right: Specialisation doors */}
      <rect x="228" y="18" width="192" height="160" rx="12" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
      <text x="324" y="38" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Placement by Track</text>
      <rect x="252" y="58" width="144" height="38" rx="8" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.6" />
      <text x="266" y="81" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Mkt&amp;Fin</text>
      <text x="384" y="81" textAnchor="end" fill={C.accent} fontSize="11" fontFamily={MONO} fontWeight="600">79.2%</text>

      <rect x="252" y="108" width="144" height="38" rx="8" fill={C.fill} stroke={C.line} strokeWidth="1.5" />
      <text x="266" y="131" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Mkt&amp;HR</text>
      <text x="384" y="131" textAnchor="end" fill={C.muted} fontSize="11" fontFamily={MONO} fontWeight="600">55.8%</text>
      <text x="324" y="166" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT}>Association, not causation</text>
    </SvgFrame>
  );
}

function ScenePpSortingRoom() {
  return (
    <SvgFrame label="Leak-proof sorting room with a balance scale for numbers, light switches for text, and a curtain hiding 43 test students">
      {/* Train Side (172) */}
      <rect x="18" y="20" width="276" height="156" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
      <text x="156" y="40" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        172 Training Students (Fit Here Only)
      </text>
      {/* Balance Scale box */}
      <rect x="32" y="54" width="116" height="84" rx="9" fill={C.blueSoft} stroke={C.blue} strokeWidth="1.5" />
      <text x="90" y="76" textAnchor="middle" fill={C.blue} fontSize="10" fontFamily={FONT} fontWeight="600">Balance Scale</text>
      <text x="90" y="96" textAnchor="middle" fill={C.ink} fontSize="9.5" fontFamily={MONO}>5 percentages</text>
      <text x="90" y="114" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT}>StandardScaler</text>
      {/* Light Switches box */}
      <rect x="162" y="54" width="118" height="84" rx="9" fill={C.amberSoft} stroke={C.amber} strokeWidth="1.5" />
      <text x="221" y="76" textAnchor="middle" fill={C.amber} fontSize="10" fontFamily={FONT} fontWeight="600">0/1 Switches</text>
      <text x="221" y="96" textAnchor="middle" fill={C.ink} fontSize="9.5" fontFamily={MONO}>7 text labels</text>
      <text x="221" y="114" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT}>OneHotEncoder</text>
      <text x="156" y="160" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Sealed inside one Scikit-Learn Pipeline</text>

      {/* Blackout Curtain + 43 Test Students */}
      <line x1="306" y1="16" x2="306" y2="180" stroke={C.accent} strokeWidth="2.4" strokeDasharray="5 4" />
      <rect x="318" y="20" width="104" height="156" rx="12" fill={C.fill} stroke={C.accent} strokeWidth="1.8" />
      <text x="370" y="52" textAnchor="middle" fill={C.accent} fontSize="10.5" fontFamily={FONT} fontWeight="600">Sealed Vault</text>
      <text x="370" y="92" textAnchor="middle" fill={C.ink} fontSize="22" fontFamily={MONO} fontWeight="600">43</text>
      <text x="370" y="112" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>test students</text>
      <text x="370" y="148" textAnchor="middle" fill={C.accent} fontSize="9.5" fontFamily={FONT} fontWeight="600">No peeking</text>
    </SvgFrame>
  );
}

function ScenePpThreeJudges() {
  const judges = [
    { x: 20, title: "Scorekeeper", sub: "Logistic Reg", score: "89.3% F1", note: "93.8% AUC", col: C.blue, win: false },
    { x: 158, title: "1 Flowchart", sub: "Decision Tree", score: "79.2% F1", note: "Depth 4", col: C.muted, win: false },
    { x: 296, title: "100 Voters", sub: "Random Forest", score: "91.8% F1", note: "Winner", col: C.accent, win: true },
  ];
  return (
    <SvgFrame label="Three judging desks comparing Logistic Regression, Decision Tree, and winning 100-tree Random Forest">
      {judges.map((j) => (
        <g key={j.title}>
          <rect
            x={j.x}
            y={j.win ? 18 : 30}
            width="124"
            height={j.win ? 158 : 146}
            rx="12"
            fill={j.win ? C.accentSoft : C.paper}
            stroke={j.col}
            strokeWidth={j.win ? 2.2 : 1.6}
          />
          {j.win && (
            <>
              <rect x={j.x + 28} y="8" width="68" height="20" rx="5" fill={C.accent} />
              <text x={j.x + 62} y="21" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily={FONT} fontWeight="600">Best F1</text>
            </>
          )}
          <text x={j.x + 62} y="56" textAnchor="middle" fill={C.ink} fontSize="11.5" fontFamily={FONT} fontWeight="600">{j.title}</text>
          <text x={j.x + 62} y="73" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>{j.sub}</text>
          <text x={j.x + 62} y="114" textAnchor="middle" fill={j.win ? C.accent : C.ink} fontSize="16" fontFamily={MONO} fontWeight="600">{j.score}</text>
          <text x={j.x + 62} y="152" textAnchor="middle" fill={j.win ? C.accent : C.muted} fontSize="10" fontFamily={FONT} fontWeight="600">{j.note}</text>
        </g>
      ))}
    </SvgFrame>
  );
}

function ScenePpScorecardCv() {
  return (
    <SvgFrame label="Holdout scorecard showing 38 right and 5 wrong next to 5 shuffled cross-validation exams">
      {/* Left: 4-Room Scorecard */}
      <rect x="20" y="18" width="194" height="160" rx="12" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
      <text x="117" y="38" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">43 Test Students (38 Right)</text>
      <rect x="34" y="50" width="76" height="52" rx="8" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
      <text x="72" y="75" textAnchor="middle" fill={C.green} fontSize="16" fontFamily={MONO} fontWeight="600">10</text>
      <text x="72" y="92" textAnchor="middle" fill={C.ink} fontSize="8.8" fontFamily={FONT}>Not Pl. right</text>

      <rect x="122" y="50" width="76" height="52" rx="8" fill={C.amberSoft} stroke={C.amber} strokeWidth="1.5" />
      <text x="160" y="75" textAnchor="middle" fill={C.amber} fontSize="16" fontFamily={MONO} fontWeight="600">3</text>
      <text x="160" y="92" textAnchor="middle" fill={C.ink} fontSize="8.8" fontFamily={FONT}>False hope</text>

      <rect x="34" y="112" width="76" height="52" rx="8" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.5" />
      <text x="72" y="137" textAnchor="middle" fill={C.accent} fontSize="16" fontFamily={MONO} fontWeight="600">2</text>
      <text x="72" y="154" textAnchor="middle" fill={C.ink} fontSize="8.8" fontFamily={FONT}>Missed</text>

      <rect x="122" y="112" width="76" height="52" rx="8" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
      <text x="160" y="137" textAnchor="middle" fill={C.green} fontSize="16" fontFamily={MONO} fontWeight="600">28</text>
      <text x="160" y="154" textAnchor="middle" fill={C.ink} fontSize="8.8" fontFamily={FONT}>Placed right</text>

      {/* Right: 5 Surprise Exams */}
      <rect x="230" y="18" width="190" height="160" rx="12" fill={C.paper} stroke={C.green} strokeWidth="1.8" />
      <text x="325" y="38" textAnchor="middle" fill={C.green} fontSize="10.5" fontFamily={FONT} fontWeight="600">5 Surprise Exams (CV)</text>
      {["F1: 93.8%", "F2: 90.9%", "F3: 92.1%", "F4: 87.1%", "F5: 92.1%"].map((txt, i) => (
        <g key={txt}>
          <rect x="248" y={48 + i * 21} width="154" height="16" rx="4" fill={C.fill} />
          <rect x="248" y={48 + i * 21} width={[142, 134, 138, 124, 138][i]} height="16" rx="4" fill={C.greenSoft} stroke={C.green} strokeWidth="1" />
          <text x="325" y={60 + i * 21} textAnchor="middle" fill={C.ink} fontSize="9.2" fontFamily={MONO}>{txt}</text>
        </g>
      ))}
      <text x="325" y="168" textAnchor="middle" fill={C.green} fontSize="9.8" fontFamily={FONT} fontWeight="600">Steady 91.2% ± 2.2% F1</text>
    </SvgFrame>
  );
}

function ScenePpMixingBoard() {
  const faders = [
    { x: 64, lbl: "10th %", val: "25%", knobY: 50, col: C.accent },
    { x: 140, lbl: "Degree %", val: "19%", knobY: 66, col: C.accent },
    { x: 216, lbl: "12th %", val: "15%", knobY: 78, col: C.accent },
    { x: 292, lbl: "MBA %", val: "10%", knobY: 98, col: C.blue },
    { x: 368, lbl: "WorkEx", val: "6%", knobY: 114, col: C.muted },
  ];
  return (
    <SvgFrame label="Studio mixing board showing 10th, Degree, and 12th faders turned highest">
      <rect x="22" y="18" width="396" height="160" rx="14" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
      <text x="220" y="38" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">
        Top 3 Academic Marks = 59.3% of Forest Splits
      </text>
      {faders.map((f) => (
        <g key={f.lbl}>
          <line x1={f.x} y1="50" x2={f.x} y2="132" stroke={C.line} strokeWidth="4" strokeLinecap="round" />
          <line x1={f.x} y1={f.knobY} x2={f.x} y2="132" stroke={f.col} strokeWidth="4" strokeLinecap="round" />
          <rect x={f.x - 14} y={f.knobY - 7} width="28" height="14" rx="4" fill={C.paper} stroke={f.col} strokeWidth="2" />
          <text x={f.x} y="150" textAnchor="middle" fill={C.ink} fontSize="9.5" fontFamily={FONT} fontWeight="600">{f.lbl}</text>
          <text x={f.x} y="164" textAnchor="middle" fill={f.col} fontSize="9.5" fontFamily={MONO} fontWeight="600">{f.val}</text>
        </g>
      ))}
    </SvgFrame>
  );
}

function ScenePpFairnessScales() {
  return (
    <SvgFrame label="Comparison of model with and without gender next to an educational demo only stamp">
      <rect x="22" y="22" width="180" height="152" rx="12" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
      <text x="112" y="44" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">Exploratory Check</text>
      <rect x="36" y="56" width="152" height="36" rx="8" fill={C.fill} stroke={C.line} strokeWidth="1.4" />
      <text x="112" y="72" textAnchor="middle" fill={C.ink} fontSize="10" fontFamily={FONT} fontWeight="600">With gender: 91.8% F1</text>
      <text x="112" y="85" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={MONO}>Recall 93.3% · AUC 92.6%</text>

      <rect x="36" y="102" width="152" height="36" rx="8" fill={C.blueSoft} stroke={C.blue} strokeWidth="1.4" />
      <text x="112" y="118" textAnchor="middle" fill={C.blue} fontSize="10" fontFamily={FONT} fontWeight="600">No gender: 88.9% F1</text>
      <text x="112" y="131" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={MONO}>Recall 93.3% · AUC 91.7%</text>

      <text x="112" y="160" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT}>Marks drive almost all signal</text>

      {/* Right: Responsible AI Stamp */}
      <rect x="224" y="22" width="194" height="152" rx="12" fill={C.accentSoft} stroke={C.accent} strokeWidth="1.8" />
      <circle cx="321" cy="78" r="32" fill={C.paper} stroke={C.accent} strokeWidth="2" strokeDasharray="4 3" />
      <text x="321" y="75" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="600">STUDY</text>
      <text x="321" y="89" textAnchor="middle" fill={C.accent} fontSize="10" fontFamily={FONT} fontWeight="600">DEMO</text>
      <text x="321" y="134" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">Not a fairness certificate</text>
      <text x="321" y="150" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Never use for real hiring</text>
    </SvgFrame>
  );
}

function ScenePpSuitcaseApp() {
  return (
    <SvgFrame label="A single joblib suitcase carrying preprocessing and Random Forest straight into the live Streamlit browser app">
      {/* Suitcase (.pkl) */}
      <g transform="translate(26, 36)">
        <rect x="44" y="0" width="44" height="14" rx="5" fill="none" stroke={C.ink} strokeWidth="2" />
        <rect x="0" y="14" width="132" height="114" rx="12" fill={C.amberSoft} stroke={C.amber} strokeWidth="2" />
        <text x="66" y="42" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={MONO} fontWeight="600">model.pkl</text>
        <rect x="14" y="54" width="104" height="22" rx="5" fill={C.paper} stroke={C.ink} strokeWidth="1.2" />
        <text x="66" y="69" textAnchor="middle" fill={C.ink} fontSize="9" fontFamily={FONT}>Scaler + Encoder</text>
        <rect x="14" y="84" width="104" height="22" rx="5" fill={C.paper} stroke={C.ink} strokeWidth="1.2" />
        <text x="66" y="99" textAnchor="middle" fill={C.ink} fontSize="9" fontFamily={FONT}>100-Tree Forest</text>
      </g>

      {/* Arrow */}
      <path d="M 168 96 L 210 96" stroke={C.accent} strokeWidth="2.2" />
      <polygon points="216,96 206,90 206,102" fill={C.accent} />
      <text x="190" y="84" textAnchor="middle" fill={C.accent} fontSize="9" fontFamily={MONO}>cached</text>

      {/* Streamlit Browser Window */}
      <g transform="translate(226, 24)">
        <rect x="0" y="0" width="190" height="144" rx="12" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
        <rect x="0" y="0" width="190" height="26" rx="12" fill={C.fill} stroke={C.line} strokeWidth="1" />
        <circle cx="16" cy="13" r="3.5" fill={C.accent} />
        <circle cx="28" cy="13" r="3.5" fill={C.amber} />
        <circle cx="40" cy="13" r="3.5" fill={C.green} />
        <text x="114" y="16" textAnchor="middle" fill={C.muted} fontSize="8.5" fontFamily={MONO}>placepredicter.streamlit.app</text>

        <text x="95" y="52" textAnchor="middle" fill={C.ink} fontSize="11" fontFamily={FONT} fontWeight="600">PlacePredict Live</text>
        <rect x="20" y="64" width="150" height="36" rx="8" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
        <text x="95" y="86" textAnchor="middle" fill={C.green} fontSize="13" fontFamily={MONO} fontWeight="600">94.0% Placed</text>
        <text x="95" y="122" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>Zero train/serve skew</text>
      </g>
    </SvgFrame>
  );
}

function ScenePpVivaPodium() {
  const cards = [
    { x: 24, title: "01 · No Cheating", sub: "Dropped salary", col: C.green },
    { x: 158, title: "02 · Verified", sub: "5-Fold CV 91.2% F1", col: C.blue },
    { x: 292, title: "03 · Honest", sub: "215 rows · Demo only", col: C.accent },
  ];
  return (
    <SvgFrame label="Three calm viva defense cue cards ready for examiner questions">
      <text x="220" y="34" textAnchor="middle" fill={C.ink} fontSize="12" fontFamily={FONT} fontWeight="600">
        Your 3-Card Viva Defense Kit
      </text>
      {cards.map((c) => (
        <g key={c.title}>
          <rect x={c.x} y="52" width="124" height="96" rx="12" fill={C.paper} stroke={c.col} strokeWidth="2" />
          <circle cx={c.x + 62} cy="80" r="14" fill={c.col === C.green ? C.greenSoft : c.col === C.blue ? C.blueSoft : C.accentSoft} stroke={c.col} strokeWidth="1.6" />
          <polyline points={`${c.x + 56},80 ${c.x + 60},84 ${c.x + 69},75`} fill="none" stroke={c.col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x={c.x + 62} y="114" textAnchor="middle" fill={C.ink} fontSize="10.5" fontFamily={FONT} fontWeight="600">{c.title}</text>
          <text x={c.x + 62} y="132" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT}>{c.sub}</text>
        </g>
      ))}
      <text x="220" y="174" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT}>
        Demo Strong (80/80/75) vs Weak (45/45/50) live on Streamlit
      </text>
    </SvgFrame>
  );
}

const LESSON_SCENE_MAP = {
  "u0-l1": SceneGymLockers,
  "u0-l2": SceneGoogleDocVsCopier,
  "u0-l3": ScenePizzaMenu,
  "u1-l1": SceneWeddingHandshakes,
  "u1-l2": SceneStickyNotes,
  "u2-l1": SceneRipDictionary,
  "u3-l1": ScenePlayingCards,
  "u4-l1": ScenePlatesVsCoffee,
  "u4-l2": SceneScavengerHunt,
  "u5-l1": SceneFamilyTree,
  "u6-l1": SceneThriftRack,
  "u6-l2": SceneHouseFrame,
  "u6-l3": SceneCarOdometer,
  "u6-l4": SceneBoardwalkBaggage,
  "u7-l1": SceneSchoolPhotoLines,
  "u7-l2": SceneCongaLine,
  "u7-l3": SceneRunningTrack,
  "u7-l4": SceneTrainTapeMeasure,
  "u8-l1": SceneTreehouseVillage,
  "u8-l2": SceneOfficePromotion,
  "u8-l3": SceneHangingMobile,
  "u8-l4": SceneErTriage,
  "u9-l1": SceneCoatCheck,
  "u9-l2": SceneAirlineGridVsCard,
  "u10-l1": SceneCoffeeVsMaze,
  "u10-l2": SceneGpsTolls,
  "u10-l3": SceneMountainCabins,
  "pp-u1-l1": ScenePpCrystalBall,
  "pp-u1-l2": ScenePpSalaryTrap,
  "pp-u2-l1": ScenePpDetectiveEda,
  "pp-u2-l2": ScenePpSortingRoom,
  "pp-u3-l1": ScenePpThreeJudges,
  "pp-u3-l2": ScenePpScorecardCv,
  "pp-u4-l1": ScenePpMixingBoard,
  "pp-u4-l2": ScenePpFairnessScales,
  "pp-u5-l1": ScenePpSuitcaseApp,
  "pp-u5-l2": ScenePpVivaPodium,
};

const VIZ_SCENE_FALLBACK = {
  cppglance: SceneGymLockers,
  complexity: SceneWeddingHandshakes,
  search: SceneRipDictionary,
  sorting: ScenePlayingCards,
  stackqueue: ScenePlatesVsCoffee,
  linkedlist: SceneScavengerHunt,
  twopointer: SceneThriftRack,
  slidingwindow: SceneHouseFrame,
  prefixsuffix: SceneCarOdometer,
  kadane: SceneBoardwalkBaggage,
  advll: SceneRunningTrack,
  treebst: SceneFamilyTree,
  balanced: SceneHangingMobile,
  heap: SceneErTriage,
  hashing: SceneCoatCheck,
  graphrep: SceneAirlineGridVsCard,
  graphalgo: SceneCoffeeVsMaze,
  promptlab: SceneAiRecipeGate,
  sepmlab: SceneDinnerOven,
  mllab: SceneStudyVsCram,
  placepredictlab: ScenePpCrystalBall,
};

export function hasStoryIllustration(lessonId, vizId) {
  return Boolean(LESSON_SCENE_MAP[lessonId] || VIZ_SCENE_FALLBACK[vizId]);
}

export function StoryIllustration({ lessonId, vizId, caption, compact = false }) {
  const Scene = LESSON_SCENE_MAP[lessonId] || VIZ_SCENE_FALLBACK[vizId] || SceneWeddingHandshakes;
  return (
    <div
      className={`rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] overflow-hidden ${
        compact ? "p-3" : "p-4 space-y-2.5"
      }`}
    >
      <Scene />
      {!compact && caption && (
        <div className="text-center text-xs text-[var(--text-secondary)] leading-snug pt-0.5">
          {caption}
        </div>
      )}
    </div>
  );
}
