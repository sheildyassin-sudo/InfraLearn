'use client';

import { useState, useCallback, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, CheckCircle, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { Lesson, CourseModule } from '@/types/lms';
import { completeLesson as completeLessonAction } from '@/lib/actions/courses';

interface LessonViewerProps {
  lesson: Lesson;
  modules: (CourseModule & { lessons: Lesson[] })[];
  completedLessonIds: string[];
  enrollmentId: string | null;
  courseId: string;
  initialStatus?: 'not_started' | 'in_progress' | 'completed';
}

export function LessonViewer({
  lesson,
  modules,
  completedLessonIds,
  enrollmentId,
  courseId,
}: LessonViewerProps) {
  const router = useRouter();
  const [isCompleting, setIsCompleting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const allLessons = modules.flatMap((m) => m.lessons);
  const currentIndex = allLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < allLessons.length - 1
      ? allLessons[currentIndex + 1]
      : null;

  const isCompleted = completedLessonIds.includes(lesson.id);

  const handleComplete = useCallback(async () => {
    if (!enrollmentId) return;

    setIsCompleting(true);
    startTransition(async () => {
      try {
        await completeLessonAction(enrollmentId, lesson.id);
        // Use router.refresh() for proper Next.js revalidation
        router.refresh();
      } catch (error) {
        console.error('Failed to complete lesson:', error);
      } finally {
        setIsCompleting(false);
      }
    });
  }, [enrollmentId, lesson.id, router]);

  const handleNavigate = useCallback((lessonId: string) => {
    // Proper Next.js navigation without full reload
    router.push(`/courses/${courseId}/lessons/${lessonId}`);
  }, [router, courseId]);

  const canAccess = lesson.is_preview || !!enrollmentId;

  return (
    <div className="space-y-4">
      {/* Content Area */}
      <div className="aspect-video w-full rounded-lg bg-surface overflow-hidden">
        {canAccess ? (
          lesson.content_type === 'video' && lesson.video_url ? (
            <video
              key={lesson.id}
              src={lesson.video_url}
              controls
              className="h-full w-full"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-6">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <h2>{lesson.title}</h2>
                {lesson.description && (
                  <p className="text-muted">{lesson.description}</p>
                )}
                {lesson.content && (
                  <div dangerouslySetInnerHTML={{ __html: lesson.content }} />
                )}
              </div>
            </div>
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="text-center space-y-4">
              <Lock className="h-12 w-12 text-muted mx-auto" />
              <p className="text-muted">
                Enroll in the course to access this lesson
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-4">
        {/* Previous */}
        <Button
          variant="outline"
          disabled={!prevLesson}
          onClick={() => prevLesson && handleNavigate(prevLesson.id)}
          icon={<ChevronLeft className="h-4 w-4" />}
        >
          Previous
        </Button>

        {/* Complete Button */}
        {canAccess && (
          <Button
            variant={isCompleted ? 'secondary' : 'primary'}
            onClick={handleComplete}
            loading={isCompleting || isPending}
            disabled={!enrollmentId}
            icon={
              isCompleted ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )
            }
          >
            {isCompleted
              ? 'Completed'
              : enrollmentId
              ? 'Mark as Complete'
              : 'Enroll to Complete'}
          </Button>
        )}

        {/* Next */}
        <Button
          variant="outline"
          disabled={!nextLesson}
          onClick={() => nextLesson && handleNavigate(nextLesson.id)}
          icon={<ChevronRight className="h-4 w-4" />}
          className="flex-row-reverse"
        >
          Next
        </Button>
      </div>

      {/* Lesson Info */}
      <div className="rounded-lg border border-border bg-background p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="accent">{lesson.content_type}</Badge>
          {lesson.duration_seconds && (
            <span className="text-xs text-muted">
              {Math.round(lesson.duration_seconds / 60)} min
            </span>
          )}
        </div>
        <h2 className="text-lg font-semibold text-foreground">{lesson.title}</h2>
        {lesson.description && (
          <p className="mt-2 text-sm text-muted">{lesson.description}</p>
        )}
      </div>
    </div>
  );
}
