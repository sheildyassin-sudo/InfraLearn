'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/courses/progress-bar';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Lock,
  PlayCircle,
  Video,
  FileText,
  HelpCircle,
  ClipboardList,
  Clock,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import { completeLesson as completeLessonAction } from '@/lib/actions/courses';
import type { Lesson, CourseModule } from '@/types/lms';
import type { GlobalLesson } from '@/lib/course-traversal';
import { LessonContent } from '@/components/courses/lesson-content';

interface LessonExperienceProps {
  courseTitle: string;
  courseId: string;
  currentLesson: Lesson;
  modules: (CourseModule & { lessons: Lesson[] })[];
  globalLessons: GlobalLesson[];
  completedLessonIds: string[];
  enrollmentId: string | null;
  isEnrolled: boolean;
  lessonStatus: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  completedCount: number;
  totalLessons: number;
}

const contentTypeConfig: Record<string, { icon: typeof Video; label: string; color: string }> = {
  video: { icon: Video, label: 'Video', color: 'text-foreground' },
  text: { icon: FileText, label: 'Text', color: 'text-foreground' },
  quiz: { icon: HelpCircle, label: 'Quiz', color: 'text-warning' },
  assignment: { icon: ClipboardList, label: 'Assignment', color: 'text-accent' },
};

export function LessonExperience({
  courseTitle,
  courseId,
  currentLesson,
  modules,
  globalLessons,
  completedLessonIds,
  enrollmentId,
  isEnrolled,
  lessonStatus: _lessonStatus,
  progressPercentage: _progressPercentage,
  completedCount,
  totalLessons,
}: LessonExperienceProps) {
  const router = useRouter();
  const [isCompleting, setIsCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentGlobal = globalLessons.find((g) => g.lesson.id === currentLesson.id);
  const currentIndex = currentGlobal?.globalIndex ?? -1;
  const prevGlobal = currentIndex > 0 ? globalLessons[currentIndex - 1] : null;
  const nextGlobal = currentIndex >= 0 && currentIndex < globalLessons.length - 1 ? globalLessons[currentIndex + 1] : null;

  const isCompleted = completedLessonIds.includes(currentLesson.id);
  const completedSet = new Set(completedLessonIds);

  const isLessonUnlocked = (gLesson: GlobalLesson): boolean => {
    if (!isEnrolled && !gLesson.lesson.is_preview) return false;
    if (gLesson.globalIndex === 0) return true;
    const prevLesson = globalLessons[gLesson.globalIndex - 1];
    return completedSet.has(prevLesson.lesson.id) || prevLesson.lesson.is_preview;
  };

  const handleComplete = useCallback(async () => {
    if (!enrollmentId) return;
    setCompleteError(null);
    setIsCompleting(true);
    try {
      const result = await completeLessonAction(enrollmentId, currentLesson.id);
      if (result.success) {
        router.refresh();
      } else {
        setCompleteError(result.message || 'Failed to update lesson progress');
      }
    } catch (error) {
      console.error('Failed to complete lesson:', error);
      setCompleteError('An unexpected error occurred');
    } finally {
      setIsCompleting(false);
    }
  }, [enrollmentId, currentLesson.id, router]);

  const handleNavigate = useCallback(
    (lessonId: string) => {
      router.push(`/courses/${courseId}/lessons/${lessonId}`);
    },
    [router, courseId]
  );

  const canAccess = currentLesson.is_preview || isEnrolled;
  const contentConfig = contentTypeConfig[currentLesson.content_type] || contentTypeConfig.text;
  const ContentIcon = contentConfig.icon;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden -m-4 lg:-m-6">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-[300px] border-r border-border bg-background flex flex-col transition-transform duration-200 lg:relative lg:translate-x-0 lg:z-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3 shrink-0">
          <div className="min-w-0 flex-1">
            <button
              onClick={() => router.push(`/courses/${courseId}`)}
              className="flex items-center gap-1.5 text-xs text-muted hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to course
            </button>
            <h2 className="mt-1 text-sm font-semibold text-foreground truncate">
              {courseTitle}
            </h2>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-hover lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress */}
        <div className="border-b border-border px-4 py-3 shrink-0">
          <ProgressBar
            completed={completedCount}
            total={totalLessons}
            size="sm"
            showLabel
          />
        </div>

        {/* Module/Lesson Tree */}
        <nav className="flex-1 overflow-y-auto min-h-0" aria-label="Course content">
          {modules.map((module, moduleIdx) => {
            const moduleLessons = module.lessons.sort((a, b) => a.order - b.order);
            const moduleCompleted = moduleLessons.filter((l) => completedSet.has(l.id)).length;
            const isCurrentModule = moduleLessons.some((l) => l.id === currentLesson.id);

            return (
              <div key={module.id} className="border-b border-border last:border-b-0">
                {/* Module Header */}
                <div
                  className={cn(
                    'flex items-center justify-between px-4 py-3',
                    isCurrentModule && 'bg-surface'
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                      Module {moduleIdx + 1}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground truncate">
                      {module.title}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted tabular-nums">
                    {moduleCompleted}/{moduleLessons.length}
                  </span>
                </div>

                {/* Lessons */}
                <div className="pb-1">
                  {moduleLessons.map((lesson) => {
                    const gLesson = globalLessons.find((g) => g.lesson.id === lesson.id);
                    const unlocked = gLesson ? isLessonUnlocked(gLesson) : false;
                    const locked = !unlocked;
                    const isCurrent = lesson.id === currentLesson.id;
                    const lessonCompleted = completedSet.has(lesson.id);

                    const lessonContentType = contentTypeConfig[lesson.content_type];
                    const LessonIcon = lessonContentType?.icon || FileText;

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => {
                          if (locked) return;
                          handleNavigate(lesson.id);
                          setSidebarOpen(false);
                        }}
                        disabled={locked}
                        className={cn(
                          'flex w-full items-center gap-2.5 px-4 py-2 text-left transition-colors',
                          locked && 'cursor-not-allowed opacity-40',
                          !locked && 'hover:bg-surface-hover cursor-pointer',
                          isCurrent && !locked && 'bg-surface'
                        )}
                      >
                        {/* Status indicator */}
                        <div className="shrink-0">
                          {locked ? (
                            <Lock className="h-3.5 w-3.5 text-muted" />
                          ) : lessonCompleted ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                          ) : isCurrent ? (
                            <PlayCircle className="h-3.5 w-3.5 text-foreground" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 text-muted" />
                          )}
                        </div>

                        {/* Content type icon */}
                        <LessonIcon
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            locked ? 'text-muted' : lessonContentType?.color
                          )}
                        />

                        {/* Title */}
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              'text-xs font-medium truncate',
                              locked
                                ? 'text-muted'
                                : lessonCompleted
                                  ? 'text-success'
                                  : isCurrent
                                    ? 'text-foreground'
                                    : 'text-foreground/80'
                            )}
                          >
                            {lesson.title}
                          </p>
                        </div>

                        {/* Duration */}
                        {lesson.duration_seconds && (
                          <span className="shrink-0 text-[11px] text-muted tabular-nums">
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
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center gap-3 border-b border-border bg-background px-4 py-2.5 lg:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-foreground lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>{currentGlobal?.moduleName}</span>
              <span>/</span>
              <span>Lesson {currentIndex + 1}</span>
            </div>
            <h1 className="truncate text-sm font-semibold text-foreground lg:text-base">
              {currentLesson.title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="accent">
              <ContentIcon className="mr-1 h-3 w-3" />
              {contentConfig.label}
            </Badge>
            {currentLesson.duration_seconds && (
              <span className="flex items-center gap-1 text-xs text-muted">
                <Clock className="h-3 w-3" />
                {Math.round(currentLesson.duration_seconds / 60)} min
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8 lg:py-8">
            {/* Content Renderer */}
            {canAccess ? (
              <div className="space-y-6">
                {/* Video Content */}
                {currentLesson.content_type === 'video' && currentLesson.video_url && (
                  <div className="aspect-video w-full overflow-hidden rounded-xl border border-border bg-black">
                    <video
                      key={currentLesson.id}
                      src={currentLesson.video_url}
                      controls
                      className="h-full w-full"
                    />
                  </div>
                )}

                {/* Text Content */}
                {currentLesson.content_type === 'text' && (
                  <div className="rounded-xl border border-border bg-background p-6 lg:p-8">
                    <LessonContent content={currentLesson.content || ''} />
                  </div>
                )}

                {/* Video with text content */}
                {currentLesson.content_type === 'video' && currentLesson.content && (
                  <div className="rounded-xl border border-border bg-background p-6 lg:p-8">
                    <h3 className="text-sm font-semibold text-foreground mb-3">
                      Lesson Notes
                    </h3>
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none text-foreground text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: currentLesson.content }}
                    />
                  </div>
                )}

                {/* Quiz Content */}
                {currentLesson.content_type === 'quiz' && (
                  <div className="rounded-xl border border-border bg-background p-6 lg:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                        <HelpCircle className="h-5 w-5 text-warning" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          Quiz Lesson
                        </h3>
                        <p className="text-xs text-muted">
                          Complete the quiz to mark this lesson as done
                        </p>
                      </div>
                    </div>
                    {currentLesson.content && (
                      <div
                        className="text-foreground text-sm leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: currentLesson.content }}
                      />
                    )}
                    {!currentLesson.content && (
                      <p className="text-muted text-sm">
                        Quiz content will be available soon.
                      </p>
                    )}
                  </div>
                )}

                {/* Assignment Content */}
                {currentLesson.content_type === 'assignment' && (
                  <div className="rounded-xl border border-border bg-background p-6 lg:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-subtle">
                        <ClipboardList className="h-5 w-5 text-foreground" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          Assignment
                        </h3>
                        <p className="text-xs text-muted">
                          Complete the assignment to proceed
                        </p>
                      </div>
                    </div>
                    {currentLesson.description && (
                      <p className="text-sm text-muted mb-4 leading-relaxed">
                        {currentLesson.description}
                      </p>
                    )}
                    {currentLesson.content && (
                      <div
                        className="text-foreground text-sm leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: currentLesson.content }}
                      />
                    )}
                    {!currentLesson.content && (
                      <p className="text-muted text-sm">
                        Assignment details will be available soon.
                      </p>
                    )}
                  </div>
                )}

                {/* Description only (fallback for any content type) */}
                {!currentLesson.video_url &&
                  !currentLesson.content &&
                  currentLesson.description &&
                  currentLesson.content_type !== 'quiz' &&
                  currentLesson.content_type !== 'assignment' && (
                    <div className="rounded-xl border border-border bg-background p-6 lg:p-8">
                      <p className="text-sm text-muted leading-relaxed">
                        {currentLesson.description}
                      </p>
                    </div>
                  )}
              </div>
            ) : (
              <div className="flex min-h-[300px] items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface">
                    <Lock className="h-7 w-7 text-muted" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Enroll to access this lesson
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      You need to be enrolled in this course to view lesson content.
                    </p>
                  </div>
                  <Button
                    onClick={() => router.push(`/courses/${courseId}`)}
                    variant="primary"
                    size="sm"
                  >
                    Go to Course
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="border-t border-border bg-background px-4 py-3 lg:px-6">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            {/* Previous */}
            <div className="flex-1">
              {prevGlobal && isLessonUnlocked(prevGlobal) ? (
                <button
                  onClick={() => handleNavigate(prevGlobal.lesson.id)}
                  className="group flex items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-surface-hover -ml-3"
                >
                  <ChevronLeft className="h-4 w-4 text-muted group-hover:text-foreground transition-colors" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted">Previous</p>
                    <p className="text-xs font-medium text-foreground truncate max-w-[200px] lg:max-w-[300px]">
                      {prevGlobal.lesson.title}
                    </p>
                  </div>
                </button>
              ) : (
                <div />
              )}
            </div>

            {/* Complete / Status */}
            <div className="shrink-0">
              {isEnrolled && canAccess && (
                <div className="flex flex-col items-end gap-1">
                  <Button
                    variant={isCompleted ? 'secondary' : 'primary'}
                    onClick={handleComplete}
                    loading={isCompleting}
                    icon={
                      <CheckCircle2 className="h-4 w-4" />
                    }
                    size="sm"
                  >
                    {isCompleted ? 'Completed' : 'Mark Complete'}
                  </Button>
                  {completeError && (
                    <p className="text-xs text-error">{completeError}</p>
                  )}
                </div>
              )}
            </div>

            {/* Next */}
            <div className="flex-1 flex justify-end">
              {nextGlobal ? (
                <button
                  onClick={() => {
                    if (isLessonUnlocked(nextGlobal)) {
                      handleNavigate(nextGlobal.lesson.id);
                    }
                  }}
                  disabled={!isLessonUnlocked(nextGlobal)}
                  className={cn(
                    'group flex items-center gap-2 rounded-lg px-3 py-2 text-right transition-colors -mr-3',
                    isLessonUnlocked(nextGlobal)
                      ? 'hover:bg-surface-hover cursor-pointer'
                      : 'opacity-40 cursor-not-allowed'
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted">Next</p>
                    <p className="text-xs font-medium text-foreground truncate max-w-[200px] lg:max-w-[300px]">
                      {nextGlobal.lesson.title}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted group-hover:text-foreground transition-colors shrink-0" />
                </button>
              ) : (
                <div />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
