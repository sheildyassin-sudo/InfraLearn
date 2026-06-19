'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { ReactNode } from 'react';

interface SectionLayoutProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  children: ReactNode;
  rank?: string;
  className?: string;
}

export function SectionLayout({
  title,
  subtitle,
  icon: Icon,
  children,
  rank,
  className,
}: SectionLayoutProps) {
  const router = useRouter();

  return (
    <div
      className={cn(
        'relative h-screen overflow-y-auto overflow-x-hidden',
        'scrollbar-thin',
        className
      )}
    >
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(201, 166, 107, 0.02) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-8 lg:px-10">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="mb-8"
        >
          <button
            onClick={() => router.push('/')}
            className={cn(
              'group inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm',
              'border-[#1A1A1A] bg-[#111111]/80 text-[#BFC7D5]',
              'backdrop-blur-sm transition-all duration-200',
              'hover:border-[#C9A66B]/30 hover:text-[#C9A66B] hover:bg-[#C9A66B]/5'
            )}
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            Back
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          className="mb-10"
        >
          <div className="flex items-center gap-4">
            {Icon && (
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C9A66B]/20 bg-[#C9A66B]/5">
                <Icon className="h-6 w-6 text-[#C9A66B]" />
              </div>
            )}
            <div>
              <h1
                className="text-3xl font-bold tracking-wide text-[#C9A66B] lg:text-4xl"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                {title}
              </h1>
              {subtitle && (
                <p
                  className="mt-1 text-base text-[#BFC7D5]/70"
                  style={{ fontFamily: "'Cormorant', serif" }}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {rank && (
            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#C9A66B]/50">
              {rank}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
