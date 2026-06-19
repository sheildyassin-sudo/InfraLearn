import { cn } from '@/lib/utils/cn';
import type { HTMLAttributes } from 'react';
import Image from 'next/image';
import { User } from 'lucide-react';

export interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  alt?: string;
}

const sizeMap = {
  sm: 28,
  md: 36,
  lg: 48,
  xl: 80,
} as const;

export function Avatar({
  src,
  name,
  size = 'md',
  className,
  alt,
}: AvatarProps) {
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : null;

  const px = sizeMap[size];

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-subtle text-foreground font-medium',
        {
          'h-7 w-7 text-xs': size === 'sm',
          'h-9 w-9 text-sm': size === 'md',
          'h-12 w-12 text-base': size === 'lg',
          'h-20 w-20 text-2xl': size === 'xl',
        },
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt ?? name ?? 'Avatar'}
          width={px}
          height={px}
          className="h-full w-full object-cover"
          unoptimized
        />
      ) : initials ? (
        <span>{initials}</span>
      ) : (
        <User
          className={cn({
            'h-3.5 w-3.5': size === 'sm',
            'h-4 w-4': size === 'md',
            'h-5 w-5': size === 'lg',
            'h-8 w-8': size === 'xl',
          })}
        />
      )}
    </div>
  );
}

export interface AvatarUploadProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  name?: string | null;
  uploading?: boolean;
}

export function AvatarUpload({
  src,
  name,
  uploading,
  className,
  ...props
}: AvatarUploadProps) {
  return (
    <div className={cn('group relative', className)} {...props}>
      <Avatar src={src} name={name} size="xl" />
      <div className="absolute inset-0 flex items-center justify-center rounded-full bg-foreground/60 opacity-0 transition-opacity group-hover:opacity-100">
        <span className="text-xs font-medium text-background">
          {uploading ? '...' : 'Change'}
        </span>
      </div>
    </div>
  );
}
