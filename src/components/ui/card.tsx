import { cn } from '@/lib/utils/cn';
import type { HTMLAttributes, ReactNode } from 'react';

export type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-background shadow-sm transition-shadow hover:shadow-md',
        className
      )}
      {...props}
    />
  );
}

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
}

export function CardHeader({ className, icon, ...props }: CardHeaderProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 border-b border-border px-5 py-4',
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: CardProps) {
  return (
    <h3
      className={cn('text-sm font-semibold text-foreground', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: CardProps) {
  return <p className={cn('text-xs text-muted', className)} {...props} />;
}

export function CardContent({ className, ...props }: CardProps) {
  return <div className={cn('px-5 py-4', className)} {...props} />;
}

export function CardFooter({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'flex items-center border-t border-border px-5 py-3',
        className
      )}
      {...props}
    />
  );
}
