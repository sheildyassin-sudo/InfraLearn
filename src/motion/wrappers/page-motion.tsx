'use client';

import type { ReactNode } from 'react';
import { FadeIn } from '@/motion/primitives/motion-primitives';
import { StaggerContainer } from '@/motion/primitives/motion-primitives';
import { CardHover } from '@/motion/cinematic/cinematic-transitions';
import { motion } from 'framer-motion';
import { staggerItemVariants } from '@/motion/primitives/motion-primitives';

interface PageFadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function PageFadeIn({ children, className, delay = 0 }: PageFadeInProps) {
  return (
    <FadeIn direction="up" delay={delay} className={className}>
      {children}
    </FadeIn>
  );
}

interface PageStaggerProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
}

export function PageStagger({ children, className, stagger }: PageStaggerProps) {
  return (
    <StaggerContainer stagger={stagger} className={className}>
      {children}
    </StaggerContainer>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}

interface PageCardHoverProps {
  children: ReactNode;
  className?: string;
  lift?: number;
}

export function PageCardHover({ children, className, lift }: PageCardHoverProps) {
  return (
    <CardHover className={className} lift={lift}>
      {children}
    </CardHover>
  );
}
