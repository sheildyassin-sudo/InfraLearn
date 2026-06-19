'use client';

import { motion, type Variants, type Transition } from 'framer-motion';
import { motionConfig } from '@/motion/motion.config';
import type { FC, ReactNode } from 'react';

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  className?: string;
}

const directionOffset = {
  up: { y: 1 },
  down: { y: -1 },
  left: { x: 1 },
  right: { x: -1 },
  none: {},
};

export const FadeIn: FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = motionConfig.duration.normal,
  direction = 'up',
  distance = motionConfig.distance.sm,
  className,
}) => {
  const offset = directionOffset[direction];

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        ...('x' in offset ? { x: offset.x! * distance } : {}),
        ...('y' in offset ? { y: offset.y! * distance } : {}),
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
      transition={{
        duration,
        delay,
        ease: motionConfig.easing.entrance,
      }}
    >
      {children}
    </motion.div>
  );
};

interface SlideInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  from?: 'left' | 'right' | 'top' | 'bottom';
  distance?: number;
  className?: string;
}

export const SlideIn: FC<SlideInProps> = ({
  children,
  delay = 0,
  duration = motionConfig.duration.normal,
  from = 'left',
  distance = motionConfig.distance.md,
  className,
}) => {
  const offsets = {
    left: { x: -distance },
    right: { x: distance },
    top: { y: -distance },
    bottom: { y: distance },
  };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offsets[from] }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        duration,
        delay,
        ease: motionConfig.easing.smooth,
      }}
    >
      {children}
    </motion.div>
  );
};

interface ScaleInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  initialScale?: number;
  className?: string;
}

export const ScaleIn: FC<ScaleInProps> = ({
  children,
  delay = 0,
  duration = motionConfig.duration.normal,
  initialScale = 0.95,
  className,
}) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: initialScale }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration,
        delay,
        ease: motionConfig.easing.spring,
      }}
    >
      {children}
    </motion.div>
  );
};

interface StaggerContainerProps {
  children: ReactNode;
  stagger?: number;
  delay?: number;
  className?: string;
}

export const StaggerContainer: FC<StaggerContainerProps> = ({
  children,
  stagger = motionConfig.stagger.normal,
  delay = 0,
  className,
}) => {
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  );
};

export const staggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: motionConfig.distance.sm,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionConfig.duration.normal,
      ease: motionConfig.easing.entrance,
    },
  },
};

export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: motionConfig.duration.normal, ease: motionConfig.easing.entrance },
  },
  exit: {
    opacity: 0,
    transition: { duration: motionConfig.duration.fast, ease: motionConfig.easing.exit },
  },
};

export const slideVariants = (direction: 'left' | 'right' | 'up' | 'down' = 'up'): Variants => {
  const isHorizontal = direction === 'left' || direction === 'right';
  const sign = direction === 'right' || direction === 'down' ? 1 : -1;
  const offset = sign * motionConfig.distance.md;

  if (isHorizontal) {
    return {
      hidden: { opacity: 0, x: offset },
      visible: {
        opacity: 1,
        x: 0,
        transition: { duration: motionConfig.duration.normal, ease: motionConfig.easing.entrance },
      },
      exit: {
        opacity: 0,
        x: offset,
        transition: { duration: motionConfig.duration.fast, ease: motionConfig.easing.exit },
      },
    };
  }

  return {
    hidden: { opacity: 0, y: offset },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: motionConfig.duration.normal, ease: motionConfig.easing.entrance },
    },
    exit: {
      opacity: 0,
      y: offset,
      transition: { duration: motionConfig.duration.fast, ease: motionConfig.easing.exit },
    },
  };
};

export const defaultTransition: Transition = {
  duration: motionConfig.duration.normal,
  ease: [0, 0, 0.2, 1] as [number, number, number, number],
};
