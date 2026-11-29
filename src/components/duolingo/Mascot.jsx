import React from "react";
import { motion } from "framer-motion";
import { Flame, Gem, Heart, Infinity as InfinityIcon } from "lucide-react";
import { APPLE_SPRING, APPLE_SPRING_SNAPPY } from "../../utils/appleMotion.js";

export const CHARACTERS = ["byte", "nova", "rex"];

/**
 * Minimal flat geometric studio tokens (Braun / Teenage Engineering keycap-module family).
 * Supports moods: idle | happy | cheer | think | oops
 */
export function AlgoMascot({ mood = "idle", size = 56, character = "byte", className = "" }) {
  const isHappy = mood === "happy" || mood === "cheer";
  const isCheer = mood === "cheer";
  const isThink = mood === "think";
  const isOops = mood === "oops";

  const accentMap = {
    byte: { led: "#C84317", strip: "#C84317", stamp: "C++", label: "Byte keycap token" },
    nova: { led: "#1D56D8", strip: "#1D56D8", stamp: "&p", label: "Nova pointer token" },
    rex: { led: "#15803D", strip: "#15803D", stamp: "O(1)", label: "Rex node token" },
  };
  const cfg = accentMap[character] || accentMap.byte;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label={`${cfg.label} (${mood})`}
    >
      {/* Tactile outer keycap plinth */}
      <rect x="8" y="10" width="64" height="62" rx="14" fill="#191816" />
      {/* Inner recessed chalk faceplate */}
      <rect x="12" y="12" width="56" height="52" rx="10" fill="#F7F5F0" />

      {/* Top corner studio LED dot */}
      <circle cx="58" cy="21" r="3.5" fill={isOops ? "#C81E1E" : cfg.led} />

      {/* Expressive minimal geometric eyes */}
      {isHappy ? (
        <>
          <path d="M24 36 Q29 30 34 36" fill="none" stroke="#191816" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M44 36 Q49 30 54 36" fill="none" stroke="#191816" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : isOops ? (
        <>
          <path d="M26 31 L33 38 M33 31 L26 38" stroke="#191816" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M45 31 L52 38 M52 31 L45 38" stroke="#191816" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x={isThink ? "27" : "25"} y="30" width="6" height="9" rx="3" fill="#191816" />
          <rect x={isThink ? "47" : "45"} y="30" width="6" height="9" rx="3" fill="#191816" />
        </>
      )}

      {/* Subtle status mouth / indicator line */}
      {isCheer ? (
        <path d="M32 45 Q39 50 46 45" fill="none" stroke={cfg.led} strokeWidth="2.5" strokeLinecap="round" />
      ) : isThink ? (
        <line x1="35" y1="45" x2="45" y2="45" stroke="#757068" strokeWidth="2.2" strokeLinecap="round" />
      ) : isOops ? (
        <path d="M34 47 Q39 43 44 47" fill="none" stroke="#C81E1E" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <line x1="34" y1="45" x2="44" y2="45" stroke="#191816" strokeWidth="2.2" strokeLinecap="round" opacity="0.35" />
      )}

      {/* Bottom modular stamp strip */}
      <rect x="20" y="53" width="40" height="14" rx="4" fill={cfg.strip} />
      <text
        x="40"
        y="63"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="600"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
        fill="#FFFFFF"
      >
        {cfg.stamp}
      </text>

      {/* Single crisp bracket tick on cheer (static, no loop) */}
      {isCheer && (
        <path
          d="M68 6 L72 10 L68 14"
          fill="none"
          stroke={cfg.led}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/**
 * Geometric vector avatar tokens replacing system emojis in Profile and Shop.
 * Gracefully maps legacy saved emoji values to clean studio glyphs.
 */
export function StudioAvatarToken({ value = "byte", size = 40, className = "" }) {
  const legacyMap = {
    "🦉": "byte",
    "🚀": "nova",
    "🐉": "rex",
    "👑": "crown",
  };
  const key = legacyMap[value] || value || "byte";

  if (key === "byte" || key === "nova" || key === "rex") {
    return <AlgoMascot character={key} mood="idle" size={size} className={className} />;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label="Mastery crest token"
    >
      <rect x="8" y="10" width="64" height="62" rx="14" fill="#191816" />
      <rect x="12" y="12" width="56" height="52" rx="10" fill="#F7F5F0" />
      <path
        d="M23 48 L27 28 L40 37 L53 28 L57 48 Z"
        fill="#B45309"
      />
      <rect x="23" y="52" width="34" height="5" rx="2.5" fill="#191816" />
    </svg>
  );
}

const BTN_VARIANTS = {
  green:
    "bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] border border-transparent dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]",
  primary:
    "bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] border border-transparent dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]",
  teal:
    "bg-[var(--cta-bg)] hover:bg-[var(--cta-bg-hover)] text-[var(--cta-text)] border border-transparent",
  blue:
    "bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-main)] border border-[var(--border-strong)]",
  purple:
    "bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-main)] border border-[var(--border-strong)]",
  gold:
    "bg-[var(--sem-warn)] hover:opacity-90 text-white border border-transparent",
  red:
    "bg-[var(--sem-negative)] hover:opacity-90 text-white border border-transparent",
  ghost:
    "bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-strong)]",
};

const BTN_SIZES = {
  sm: "h-9 px-3 text-xs rounded-lg",
  md: "h-10 px-4 text-sm rounded-lg",
  lg: "h-11 px-5 text-sm rounded-lg",
};

/**
 * Primary and secondary studio action button on the 4px grid with subtle 0.98 press scale.
 */
export function DuoBtn({
  variant = "green",
  size = "md",
  full = false,
  disabled = false,
  type = "button",
  className = "",
  onClick,
  title,
  children,
}) {
  return (
    <motion.button
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={APPLE_SPRING_SNAPPY}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)] disabled:opacity-60 disabled:border-[var(--border-soft)] ${
        BTN_VARIANTS[variant] || BTN_VARIANTS.green
      } ${BTN_SIZES[size] || BTN_SIZES.md} ${full ? "w-full" : ""} ${className}`}
    >
      {children}
    </motion.button>
  );
}

const BAR_COLORS = {
  green: "bg-[var(--accent-primary)]",
  positive: "bg-[var(--sem-positive)]",
  blue: "bg-[var(--text-main)]",
  gold: "bg-[var(--sem-warn)]",
  purple: "bg-[var(--accent-primary)]",
  teal: "bg-[var(--accent-primary)]",
};

/**
 * Transform-composited progress indicator (animates scaleX, never layout width).
 */
export function DuoProgressBar({ value = 0, max = 100, color = "green", height = "h-1.5", className = "" }) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const fillCls = BAR_COLORS[color] || BAR_COLORS.green;
  return (
    <div
      className={`w-full ${height} rounded-full bg-[var(--bg-subtle)] overflow-hidden ${className}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <motion.div
        initial={false}
        animate={{ scaleX: ratio }}
        transition={APPLE_SPRING}
        style={{ transformOrigin: "left center" }}
        className={`h-full w-full rounded-full ${fillCls}`}
      />
    </div>
  );
}

export function StreakPill({ count = 0, activeToday = false, onClick }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      transition={APPLE_SPRING_SNAPPY}
      onClick={onClick}
      aria-label={`Streak: ${count} days${activeToday ? ", secured today" : ""}`}
      title={activeToday ? "Streak active today" : "Complete one lesson or review today to keep your streak"}
      className={`inline-flex items-center gap-1.5 rounded-lg h-9 px-2 text-xs font-mono font-medium transition-colors shrink-0 ${
        activeToday
          ? "text-[var(--accent-primary-ink)] bg-[var(--accent-primary-soft)]"
          : "text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)]"
      }`}
    >
      <Flame size={16} strokeWidth={1.5} aria-hidden="true" />
      <span className="tabular-nums">{count}</span>
    </motion.button>
  );
}

export function GemsPill({ coins = 0, onClick }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      transition={APPLE_SPRING_SNAPPY}
      onClick={onClick}
      aria-label={`Gems: ${coins}`}
      title="Gems balance"
      className="inline-flex items-center gap-1.5 rounded-lg h-9 px-2 text-xs font-mono font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)] transition-colors shrink-0"
    >
      <Gem size={16} strokeWidth={1.5} aria-hidden="true" />
      <span className="tabular-nums">{coins}</span>
    </motion.button>
  );
}

export function HeartsPill({ hearts, onClick }) {
  const unlimited = !!(hearts && hearts.unlimited);
  const count = hearts ? hearts.count : 5;
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      transition={APPLE_SPRING_SNAPPY}
      onClick={onClick}
      aria-label={unlimited ? "Unlimited hearts active" : `${count} of 5 hearts remaining`}
      title={unlimited ? "Unlimited hearts (Exam mode)" : `${count} hearts remaining`}
      className={`inline-flex items-center gap-1.5 rounded-lg h-9 px-2 text-xs font-mono font-medium transition-colors shrink-0 ${
        unlimited
          ? "text-[var(--sem-positive)] bg-[var(--sem-positive-soft)]"
          : count <= 1
          ? "text-[var(--sem-negative)] bg-[var(--sem-negative-soft)]"
          : "text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)]"
      }`}
    >
      <Heart size={16} strokeWidth={1.5} aria-hidden="true" className={count <= 1 && !unlimited ? "text-[var(--sem-negative)]" : ""} />
      {unlimited ? <InfinityIcon size={16} strokeWidth={1.5} aria-hidden="true" /> : <span className="tabular-nums">{count}</span>}
    </motion.button>
  );
}
