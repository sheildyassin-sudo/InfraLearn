'use client';

import { cn } from '@/lib/utils/cn';
import type { HTMLAttributes, ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type AlertVariant = 'error' | 'success' | 'info' | 'warning';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  icon?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
}

const icons: Record<AlertVariant, ReactNode> = {
  error: <AlertCircle className="h-4 w-4 shrink-0" />,
  success: <CheckCircle2 className="h-4 w-4 shrink-0" />,
  info: <Info className="h-4 w-4 shrink-0" />,
  warning: <AlertCircle className="h-4 w-4 shrink-0" />,
};

export function Alert({
  variant = 'info',
  icon,
  dismissible,
  onDismiss,
  className,
  children,
  ...props
}: AlertProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
        {
          'border-error/20 bg-error/5 text-error dark:border-error/30 dark:bg-error/10':
            variant === 'error',
          'border-success/20 bg-success/5 text-success dark:border-success/30 dark:bg-success/10':
            variant === 'success',
          'border-foreground/10 bg-surface text-foreground':
            variant === 'info',
          'border-warning/20 bg-warning/5 text-warning dark:border-warning/30 dark:bg-warning/10':
            variant === 'warning',
        },
        className
      )}
      role="alert"
      {...props}
    >
      <span className="mt-0.5">{icon ?? icons[variant]}</span>
      <div className="flex-1">{children}</div>
      {dismissible && (
        <button
          onClick={onDismiss}
          className="shrink-0 rounded-md p-0.5 opacity-60 hover:opacity-100 transition-opacity"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
