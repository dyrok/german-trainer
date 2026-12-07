import React from "react";
import { ShieldCheck } from "lucide-react";

export const MENTOR_PERSONAS = [
  {
    id: "byte",
    name: "Byte",
    role: "C++ & Systems Mentor",
    stamp: "C++",
    accent: "#C84317",
    softBg: "rgba(200, 67, 23, 0.12)",
  },
  {
    id: "nova",
    name: "Nova",
    role: "Patterns & LeetCode Coach",
    stamp: "&p",
    accent: "#1D56D8",
    softBg: "rgba(29, 86, 216, 0.12)",
  },
  {
    id: "rex",
    name: "Rex",
    role: "CS Theory & Speed Guide",
    stamp: "O(1)",
    accent: "#15803D",
    softBg: "rgba(21, 128, 61, 0.12)",
  },
];

export function getMentorPersona(id) {
  return MENTOR_PERSONAS.find((p) => p.id === id) || MENTOR_PERSONAS[0];
}

/**
 * Embodied Keycap-Studio Mentor Figure (Braun / Teenage Engineering family).
 * Supports moods: idle | listening | thinking | acting | explaining | celebrating | shielded
 */
export const MentorAvatarFigure = React.memo(function MentorAvatarFigure({
  character = "byte",
  mood = "idle",
  size = 64,
  speaking = false,
  className = "",
}) {
  const persona = getMentorPersona(character);
  const isThinking = mood === "thinking";
  const isActing = mood === "acting";
  const isExplaining = mood === "explaining" || speaking;
  const isCelebrating = mood === "celebrating";
  const isShielded = mood === "shielded";
  const isListening = mood === "listening";

  const ledColor = isShielded
    ? "#B45309"
    : isThinking
    ? "#D97706"
    : isActing
    ? "#1D56D8"
    : persona.accent;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Subtle outer pulse ring when acting or thinking */}
      {(isActing || isThinking) && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl border-2 motion-safe:animate-ping opacity-30"
          style={{ borderColor: ledColor }}
        />
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 112 112"
        role="img"
        aria-label={`${persona.name} mentor avatar (${mood})`}
        className="overflow-visible"
      >
        {/* Top studio sensor antenna */}
        <line
          x1="56"
          y1="8"
          x2="56"
          y2="18"
          stroke="#57534D"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle
          cx="56"
          cy="7"
          r={isActing || isListening ? "5" : "4"}
          fill={ledColor}
        />

        {/* Side ear dials (TE hardware silhouette) */}
        <rect x="6" y="42" width="8" height="24" rx="4" fill="#57534D" />
        <rect x="98" y="42" width="8" height="24" rx="4" fill="#57534D" />

        {/* Tactile 3D outer keycap plinth */}
        <rect x="13" y="18" width="86" height="84" rx="20" fill="#191816" />
        {/* Warm recessed chalk faceplate */}
        <rect x="19" y="21" width="74" height="72" rx="15" fill="#F7F5F0" />

        {/* Subtle faceplate bezel sheen */}
        <path
          d="M27 25 H85"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Status beacon top-right of faceplate */}
        <circle
          cx="81"
          cy="32"
          r="4.2"
          fill={ledColor}
        />

        {/* Shielded protective safety visor overlay */}
        {isShielded && (
          <g>
            <rect
              x="25"
              y="37"
              width="62"
              height="24"
              rx="8"
              fill="rgba(180, 83, 9, 0.16)"
              stroke="#B45309"
              strokeWidth="2.2"
            />
            <line
              x1="31"
              y1="43"
              x2="45"
              y2="43"
              stroke="#B45309"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        )}

        {/* Eyes */}
        {isCelebrating ? (
          <>
            <path
              d="M34 51 Q40 43 46 51"
              fill="none"
              stroke="#191816"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M66 51 Q72 43 78 51"
              fill="none"
              stroke="#191816"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </>
        ) : isShielded ? (
          <>
            <line x1="35" y1="49" x2="46" y2="49" stroke="#191816" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="66" y1="49" x2="77" y2="49" stroke="#191816" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : isActing ? (
          <>
            <rect x="35" y="42" width="9" height="13" rx="4.5" fill="#191816" />
            <path
              d="M66 50 Q72 44 78 50"
              fill="none"
              stroke={persona.accent}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <rect
              x={isThinking ? "38" : "35"}
              y="42"
              width="9"
              height={isListening ? "15" : "13"}
              rx="4.5"
              fill="#191816"
            />
            <circle cx={isThinking ? "41.5" : "38.5"} cy="46" r="1.8" fill="#FFFFFF" />
            <rect
              x={isThinking ? "69" : "66"}
              y="42"
              width="9"
              height={isListening ? "15" : "13"}
              rx="4.5"
              fill="#191816"
            />
            <circle cx={isThinking ? "72.5" : "69.5"} cy="46" r="1.8" fill="#FFFFFF" />
          </>
        )}

        {/* Expressive voice equalizer / mouth */}
        {isExplaining ? (
          <g fill={persona.accent}>
            <rect x="44" y="63" width="3.5" height="6" rx="1.75" className="motion-safe:animate-pulse" />
            <rect x="50" y="60" width="3.5" height="11" rx="1.75" />
            <rect x="56" y="62" width="3.5" height="8" rx="1.75" className="motion-safe:animate-pulse" />
            <rect x="62" y="61" width="3.5" height="9" rx="1.75" />
          </g>
        ) : isCelebrating ? (
          <path
            d="M46 63 Q56 71 66 63"
            fill="none"
            stroke={persona.accent}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : isListening ? (
          <rect x="49" y="63" width="14" height="5" rx="2.5" fill={persona.accent} opacity="0.85" />
        ) : isThinking ? (
          <g fill="#757068">
            <circle cx="48" cy="65" r="2.2" />
            <circle cx="56" cy="65" r="2.2" />
            <circle cx="64" cy="65" r="2.2" />
          </g>
        ) : (
          <line
            x1="48"
            y1="65"
            x2="64"
            y2="65"
            stroke="#191816"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.45"
          />
        )}

        {/* Modular bottom badge strip */}
        <rect x="30" y="76" width="52" height="19" rx="5" fill={isShielded ? "#B45309" : persona.accent} />
        <text
          x="56"
          y="89"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fill="#FFFFFF"
        >
          {isShielded ? "SAFE" : persona.stamp}
        </text>

        {/* Action sparkle bracket when celebrating or acting */}
        {(isCelebrating || isActing) && (
          <path
            d="M95 13 L101 19 L95 25"
            fill="none"
            stroke={ledColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>

      {isShielded && (
        <span
          title="Prompt Injection Safety Shield Active"
          className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#B45309] text-white border-2 border-[var(--bg-surface)] flex items-center justify-center shadow-sm"
        >
          <ShieldCheck size={12} strokeWidth={2.2} />
        </span>
      )}
    </div>
  );
});
