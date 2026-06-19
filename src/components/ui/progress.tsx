import { cn } from '@/lib/utils/cn';
import type { HTMLAttributes } from 'react';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: 'sm' | 'md';
  variant?: 'default' | 'accent';
}

export function Progress({
  value,
  max = 100,
  size = 'sm',
  variant = 'default',
  className,
  ...props
}: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-full bg-surface-hover',
        {
          'h-1.5': size === 'sm',
          'h-2': size === 'md',
        },
        className
      )}
      {...props}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-500', {
          'bg-foreground': variant === 'default',
          'bg-accent': variant === 'accent',
        })}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
