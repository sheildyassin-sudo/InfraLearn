'use client';

import { cn } from '@/lib/utils/cn';
import { CheckCircle2, Circle, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { CourseModule, Lesson } from '@/types/lms';

interface CourseSidebarProps {
  modules: (CourseModule & { lessons: Lesson[] })[];
  completedLessonIds: string[];
  currentLessonId?: string;
  enrollmentId: string | null;
  courseId: string;
}

export function CourseSidebar({
  modules,
  completedLessonIds,
  currentLessonId,
  enrollmentId,
  courseId,
}: CourseSidebarProps) {
  const router = useRouter();
  const isEnrolled = !!enrollmentId;

  // Flatten all lessons in sequential order across all modules
  const allLessonsInOrder: Lesson[] = [];
  modules.forEach(module => {
    module.lessons.forEach(lesson => {
      allLessonsInOrder.push(lesson);
    });
  });

  const handleNavigate = (lessonId: string, isLocked: boolean) => {
    if (isLocked) return;
    router.push(`/courses/${courseId}/lessons/${lessonId}`);
  };

  return (
    <div className="space-y-4">
      {modules.map((module, moduleIndex) => {
        // Calculate which lessons are completed before this module
        const lessonsBeforeThisModule = allLessonsInOrder.filter(lesson => {
          const lessonModuleIndex = modules.findIndex(m => 
            m.lessons.some(l => l.id === lesson.id)
          );
          return lessonModuleIndex < moduleIndex;
        });

        const allPreviousLessonsCompleted = lessonsBeforeThisModule.every(
          lesson => completedLessonIds.includes(lesson.id)
        );

        return (
          <div key={module.id} className="rounded-lg border border-border bg-background">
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
              {module.lessons.map((lesson) => {
                const isCompleted = completedLessonIds.includes(lesson.id);
                const isCurrent = currentLessonId === lesson.id;
                
                // Find this lesson's global index
                const globalLessonIndex = allLessonsInOrder.findIndex(
                  l => l.id === lesson.id
                );
                
                // Check if this is the absolute first lesson (global index 0)
                const isFirstLesson = globalLessonIndex === 0;
                
                // Check if previous lesson (globally) is completed
                const previousLesson = globalLessonIndex > 0 
                  ? allLessonsInOrder[globalLessonIndex - 1] 
                  : null;
                const prevCompleted = previousLesson 
                  ? completedLessonIds.includes(previousLesson.id)
                  : true;

                // Lesson is unlocked if:
                // 1. It's the first lesson (always accessible if enrolled/preview)
                // 2. Previous lesson (globally) is completed
                // 3. User is enrolled OR lesson is preview
                const isUnlocked = isEnrolled && (isFirstLesson || prevCompleted);
                const isLocked = !lesson.is_preview && !isUnlocked;

                return (
                  <button
                    key={lesson.id}
                    onClick={() => handleNavigate(lesson.id, isLocked)}
                    disabled={isLocked}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors',
                      isLocked
                        ? 'cursor-not-allowed opacity-50 hover:bg-transparent'
                        : 'hover:bg-surface cursor-pointer',
                      isCurrent && !isLocked && 'bg-surface'
                    )}
                  >
                    {/* Status Icon */}
                    <div className="shrink-0">
                      {isLocked ? (
                        <Lock className="h-4 w-4 text-muted" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-success" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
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
        );
      })}
    </div>
  );
}
