'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Clock } from 'lucide-react';
import { CardHover } from '@/motion/cinematic/cinematic-transitions';
import { formatDuration } from '@/lib/utils/format';

interface CourseCardLinkProps {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimated_duration_minutes: number | null;
  thumbnail_url: string | null;
}

const levelVariant = {
  beginner: 'success' as const,
  intermediate: 'warning' as const,
  advanced: 'error' as const,
};

export function CourseCardLink({
  id,
  title,
  description,
  difficulty,
  estimated_duration_minutes,
  thumbnail_url,
}: CourseCardLinkProps) {
  const [imageError, setImageError] = useState(false);

  const showFallback = !thumbnail_url || imageError;

  return (
    <CardHover>
      <Link
        href={`/courses/${id}`}
        className="group"
      >
      <Card className="h-full transition-all duration-150 hover:shadow-md hover:border-border group-hover:shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between w-full">
            <Badge variant={levelVariant[difficulty]}>
              {difficulty}
            </Badge>
            {estimated_duration_minutes && (
              <div className="flex items-center gap-1 text-xs text-muted">
                <Clock className="h-3 w-3" />
                <span>{formatDuration(estimated_duration_minutes)}</span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Thumbnail with fallback */}
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-surface mb-3 relative">
            {thumbnail_url && !imageError ? (
              <Image
                src={thumbnail_url}
                alt={title}
                fill
                className="object-cover transition-transform duration-200 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Image
                  src="/branding/infralearn-icon.png"
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 opacity-30"
                />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground leading-snug truncate">
              {title}
            </h3>
            <p className="mt-1.5 text-xs text-muted leading-relaxed line-clamp-2">
              {description}
            </p>
          </div>
        </CardContent>

        <CardFooter className="justify-between">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted group-hover:text-foreground transition-colors">
            View course
            <ArrowRight className="h-3 w-3" />
          </span>
        </CardFooter>
        </Card>
    </Link>
    </CardHover>
  );
}
