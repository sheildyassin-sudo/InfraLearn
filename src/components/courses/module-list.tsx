'use client';

import { cn } from '@/lib/utils/cn';
import { CheckCircle2, Circle, Lock, PlayCircle } from 'lucide-react';
import type { CourseModule, Lesson } from '@/types/lms';

interface ModuleListProps {
  modules: (CourseModule & { lessons: Lesson[] })[];
  completedLessonIds?: string[];
  currentLessonId?: string;
  onLessonSelect?: (lessonId: string) => void;
  isEnrolled?: boolean;
}

export function ModuleList({
  modules,
  completedLessonIds = [],
  currentLessonId,
  onLessonSelect,
  isEnrolled = false,
}: ModuleListProps) {
  if (modules.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {modules.map((module) => (
        <div
          key={module.id}
          className="rounded-lg border border-border bg-background"
        >
          {/* Module Header */}
          <div className="border-b border-border px-4 py-3">
            <h3 className="text-sm font-semibold text-foreground">
              {module.title}
            </h3>
            {module.description && (
              <p className="mt-1 text-xs text-muted">{module.description}</p>
            )}
          </div>

          {/* Lessons */}
          <div className="divide-y divide-border">
            {module.lessons.map((lesson, index) => {
              const isCompleted = completedLessonIds.includes(lesson.id);
              const isCurrent = currentLessonId === lesson.id;
              const isLocked = !isEnrolled && !lesson.is_preview;
              const lessonIndex = module.lessons.reduce(
                (acc, l, idx) => (l.id === lesson.id ? idx + 1 : acc),
                0
              );

              return (
                <button
                  key={lesson.id}
                  disabled={isLocked}
                  onClick={() => onLessonSelect?.(lesson.id)}
                  className={cn(
                    'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors',
                    isLocked
                      ? 'cursor-not-allowed opacity-50'
                      : 'hover:bg-surface',
                    isCurrent && 'bg-surface'
                  )}
                >
                  {/* Status Icon */}
                  <div className="shrink-0">
                    {isLocked ? (
                      <Lock className="h-4 w-4 text-muted" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    ) : isCurrent ? (
                      <PlayCircle className="h-4 w-4 text-foreground" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-muted">
                        {lessonIndex}.
                      </span>
                      <p
                        className={cn(
                          'text-sm font-medium truncate',
                          isLocked
                            ? 'text-muted'
                            : isCompleted
                            ? 'text-success'
                            : 'text-foreground'
                        )}
                      >
                        {lesson.title}
                      </p>
                    </div>
                    {lesson.description && (
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {lesson.description}
                      </p>
                    )}
                  </div>

                  {/* Duration */}
                  {lesson.duration_seconds && (
                    <span className="shrink-0 text-xs text-muted">
                      {Math.round(lesson.duration_seconds / 60)}m
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
