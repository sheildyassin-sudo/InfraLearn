'use client';

import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { motionConfig } from '@/motion/motion.config';
import type { FC, ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export const PageTransition: FC<PageTransitionProps> = ({ children, className }) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: motionConfig.distance.xs }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -motionConfig.distance.xs }}
      transition={{
        duration: motionConfig.duration.normal,
        ease: motionConfig.easing.entrance,
      }}
    >
      {children}
    </motion.div>
  );
};

interface ModalTransitionProps {
  children: ReactNode;
  isOpen: boolean;
  className?: string;
}

const modalOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: motionConfig.duration.fast } },
  exit: { opacity: 0, transition: { duration: motionConfig.duration.fast } },
};

const modalContentVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: motionConfig.distance.xs },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: motionConfig.duration.normal,
      ease: motionConfig.easing.entrance,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: motionConfig.distance.xs,
    transition: { duration: motionConfig.duration.fast, ease: motionConfig.easing.exit },
  },
};

export const ModalTransition: FC<ModalTransitionProps> = ({ children, isOpen, className }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm"
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          />
          <motion.div
            className={className}
            variants={modalContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

interface ToastTransitionProps {
  children: ReactNode;
  isVisible: boolean;
  className?: string;
}

export const ToastTransition: FC<ToastTransitionProps> = ({ children, isVisible, className }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={className}
          initial={{ opacity: 0, y: -12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.95 }}
          transition={{
            duration: motionConfig.duration.normal,
            ease: motionConfig.easing.entrance,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface CardHoverProps {
  children: ReactNode;
  className?: string;
  lift?: number;
}

export const CardHover: FC<CardHoverProps> = ({
  children,
  className,
  lift = 2,
}) => {
  return (
    <motion.div
      className={className}
      whileHover={{
        y: -lift,
        transition: { duration: motionConfig.duration.fast, ease: motionConfig.easing.smooth },
      }}
      whileTap={{
        y: 0,
        transition: { duration: motionConfig.duration.instant },
      }}
    >
      {children}
    </motion.div>
  );
};

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export const RevealOnScroll: FC<RevealOnScrollProps> = ({ children, className, delay = 0 }) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: motionConfig.distance.md }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: {
          duration: motionConfig.duration.slow,
          delay,
          ease: motionConfig.easing.entrance,
        },
      }}
      viewport={{ once: true, margin: '-40px' }}
    >
      {children}
    </motion.div>
  );
};
