'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { formatDuration } from '@/lib/utils/format';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Clock, Play } from 'lucide-react';
import type { Course, UserCourseProgress } from '@/types/lms';
import type { DifficultyLevel } from '@/types/lms';
import { CardHover } from '@/motion/cinematic/cinematic-transitions';

interface CourseCardProps {
  course: Course;
  progress?: UserCourseProgress;
  className?: string;
}

const difficultyColors: Record<DifficultyLevel, 'success' | 'warning' | 'error'> = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'error',
};

export function CourseCard({ course, progress, className }: CourseCardProps) {
  const [imageError, setImageError] = useState(false);
  const showFallback = !course.thumbnail_url || imageError;

  return (
    <CardHover>
      <Link
        href={`/courses/${course.id}`}
        className={cn(
          'group block h-full rounded-xl border border-border bg-background p-4 transition-colors duration-150 hover:shadow-md hover:border-border',
          className
        )}
      >
      <div className="flex flex-col gap-3">
        {/* Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-surface">
          {!showFallback ? (
            <Image
              src={course.thumbnail_url!}
              alt={course.title}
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
          {progress && progress.progressPercentage > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-surface">
              <div
                className="h-full bg-foreground transition-all duration-300"
                style={{ width: `${progress.progressPercentage}%` }}
              />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="space-y-2">
          {/* Badge */}
          <div className="flex items-center justify-between">
            <Badge variant={difficultyColors[course.difficulty]}>
              {course.difficulty}
            </Badge>
            {course.estimated_duration_minutes && (
              <div className="flex items-center gap-1 text-xs text-muted">
                <Clock className="h-3 w-3" />
                <span>{formatDuration(course.estimated_duration_minutes)}</span>
              </div>
            )}
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-foreground line-clamp-2 group-hover:text-foreground/90">
            {course.title}
          </h3>

          {/* Description */}
          <p className="text-xs text-muted line-clamp-2">{course.description}</p>

          {/* Progress */}
          {progress ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted">
                  {progress.completedLessons}/{progress.totalLessons} lessons
                </span>
                <span className="font-medium text-foreground">
                  {progress.progressPercentage}%
                </span>
              </div>
              <Progress
                value={progress.progressPercentage}
                size="sm"
                variant="accent"
              />
            </div>
          ) : (
            <div className="flex items-center gap-1 text-xs text-muted">
              <Play className="h-3 w-3" />
              <span>Start learning</span>
            </div>
          )}
        </div>
      </div>
    </Link>
    </CardHover>
  );
}
