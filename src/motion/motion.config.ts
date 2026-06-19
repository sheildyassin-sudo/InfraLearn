export const motionConfig = {
  duration: {
    instant: 0.1,
    fast: 0.2,
    normal: 0.3,
    slow: 0.5,
    slower: 0.7,
    cinematic: 1.0,
  },
  easing: {
    default: [0.25, 0.1, 0.25, 1] as const,
    entrance: [0, 0, 0.2, 1] as const,
    exit: [0.4, 0, 1, 1] as const,
    spring: [0.34, 1.56, 0.64, 1] as const,
    bounce: [0.68, -0.6, 0.32, 1.6] as const,
    smooth: [0.4, 0, 0.2, 1] as const,
  },
  stagger: {
    fast: 0.03,
    normal: 0.05,
    slow: 0.08,
    cinematic: 0.12,
  },
  distance: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 40,
  },
} as const;

export type MotionConfig = typeof motionConfig;
export type MotionDuration = keyof typeof motionConfig.duration;
export type MotionEasing = keyof typeof motionConfig.easing;
export type MotionStagger = keyof typeof motionConfig.stagger;
