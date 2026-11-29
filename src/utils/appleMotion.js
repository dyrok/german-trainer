/**
 * Single studio easing curve (`cubic-bezier(0.22, 1, 0.36, 1)`) and crisp durations.
 * Zero bouncy overshoot or looping decorative motion.
 */
export const STUDIO_EASE = [0.22, 1, 0.36, 1];

export const APPLE_SPRING = {
  duration: 0.32,
  ease: STUDIO_EASE,
};

export const APPLE_SPRING_SNAPPY = {
  duration: 0.16,
  ease: STUDIO_EASE,
};

export const APPLE_SPRING_GENTLE = {
  duration: 0.32,
  ease: STUDIO_EASE,
};

export const APPLE_SPRING_BOUNCY = {
  duration: 0.18,
  ease: STUDIO_EASE,
};

export const APPLE_DRAG_SPRING = {
  bounceStiffness: 520,
  bounceDamping: 46,
};

export const VIEW_VARIANTS = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: STUDIO_EASE },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.14, ease: STUDIO_EASE },
  },
};
