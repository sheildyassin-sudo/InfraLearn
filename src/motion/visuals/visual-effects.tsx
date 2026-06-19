'use client';

import { motion } from 'framer-motion';
import { motionConfig } from '@/motion/motion.config';
import type { FC } from 'react';

interface ProgressGlowProps {
  value: number;
  className?: string;
}

export const ProgressGlow: FC<ProgressGlowProps> = ({ value, className }) => {
  return (
    <motion.div
      className={`relative h-2 w-full overflow-hidden rounded-full bg-surface ${className ?? ''}`}
    >
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full bg-foreground shadow-[0_0_12px_rgba(15,23,42,0.3)] dark:shadow-[0_0_12px_rgba(250,250,250,0.2)]"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{
          duration: motionConfig.duration.slow,
          ease: motionConfig.easing.smooth,
        }}
      />
    </motion.div>
  );
};

interface SkeletonPulseProps {
  className?: string;
}

export const SkeletonPulse: FC<SkeletonPulseProps> = ({ className }) => {
  return (
    <motion.div
      className={`rounded-md bg-surface ${className ?? ''}`}
      animate={{
        opacity: [0.5, 1, 0.5],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
};

interface CountUpProps {
  value: number;
  className?: string;
}

export const CountUp: FC<CountUpProps> = ({ value, className }) => {
  return (
    <motion.span
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      key={value}
    >
      {value}
    </motion.span>
  );
};
