import { createClient } from '@/lib/supabase/server';
import { getCourseWithModules } from '@/lib/actions/courses';
import { EnrollForm } from './enroll-form';
import { CourseSidebar } from '@/components/courses/course-sidebar';
import { ProgressBar } from '@/components/courses/progress-bar';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/components/ui/alert';
import { Markdown } from '@/components/ui/markdown';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle2, PlayCircle } from 'lucide-react';
import { formatDuration } from '@/lib/utils/format';
import { getGlobalLessonOrder, getFirstIncompleteLesson } from '@/lib/course-traversal';
import Link from 'next/link';
import type { Metadata } from 'next';
import { PageFadeIn } from '@/motion/wrappers';

interface CourseDetailPageProps {
  params: Promise<{ courseId: string }>;
}

export async function generateMetadata({
  params,
}: CourseDetailPageProps): Promise<Metadata> {
  const { courseId } = await params;
  const course = await getCourseWithModules(courseId);

  if (!course) {
    return { title: 'Course Not Found' };
  }

  return {
    title: `${course.title} - InfraLearn`,
    description: course.description,
  };
}

export default async function CourseDetailPage({
  params,
}: CourseDetailPageProps) {
  const { courseId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const course = await getCourseWithModules(courseId);

  if (!course) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Alert variant="error">Course not found</Alert>
      </div>
    );
  }

  let enrollment;
  let completedLessonIds: string[] = [];

  if (user) {
    const { data: enrollmentData } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .single();

    enrollment = enrollmentData;

    if (enrollment) {
      const { data: progressData } = await supabase
        .from('lesson_progress')
        .select('lesson_id, status')
        .eq('enrollment_id', enrollment.id);

      completedLessonIds =
        progressData?.filter((p) => p.status === 'completed').map((p) => p.lesson_id) || [];
    }
  }

  const isEnrolled = !!enrollment;
  const globalLessons = getGlobalLessonOrder(course.modules);
  const totalLessons = globalLessons.length;
  const completedCount = [...completedLessonIds].filter((id) =>
    globalLessons.some((g) => g.lesson.id === id)
  ).length;

  const firstIncomplete = getFirstIncompleteLesson(
    globalLessons,
    new Set(completedLessonIds)
  );

  return (
    <PageFadeIn className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={course.difficulty as 'success' | 'warning' | 'error'}>
              {course.difficulty}
            </Badge>
            {course.estimated_duration_minutes && (
              <div className="flex items-center gap-1 text-xs text-muted">
                <Clock className="h-3 w-3" />
                <span>{formatDuration(course.estimated_duration_minutes)}</span>
              </div>
            )}
            <span className="text-xs text-muted">
              {totalLessons} lesson{totalLessons !== 1 ? 's' : ''}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {course.title}
          </h1>
          <p className="mt-2 text-sm text-muted">{course.description}</p>
          {course.long_description && (
            <div className="mt-6 space-y-3">
              <h2 className="text-lg font-semibold text-foreground">About this course</h2>
              <Markdown content={course.long_description} />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {isEnrolled ? (
            <>
              <div className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" />
                <span>Enrolled</span>
              </div>
              {firstIncomplete && (
                <Link href={`/courses/${courseId}/lessons/${firstIncomplete.lesson.id}`}>
                  <Button size="sm" icon={<PlayCircle className="h-4 w-4" />}>
                    Continue Learning
                  </Button>
                </Link>
              )}
              {!firstIncomplete && totalLessons > 0 && (
                <div className="flex items-center gap-1.5 text-sm text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Course completed!</span>
                </div>
              )}
            </>
          ) : (
            <EnrollForm courseId={courseId} />
          )}
        </div>
      </div>

      {/* Course Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Course Sidebar (Lesson List) */}
        <div className="lg:col-span-2">
          <CourseSidebar
            modules={course.modules}
            completedLessonIds={completedLessonIds}
            enrollmentId={enrollment?.id || null}
            courseId={courseId}
          />
        </div>

        {/* Progress Sidebar */}
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-background p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Course Progress
            </h3>
            {isEnrolled ? (
              <ProgressBar
                completed={completedCount}
                total={totalLessons}
                showLabel
              />
            ) : (
              <p className="text-sm text-muted">
                Enroll to start tracking your progress
              </p>
            )}
          </div>

          <div className="rounded-lg border border-border bg-background p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Course Structure
            </h3>
            <div className="space-y-2 text-sm text-muted">
              <p>{course.modules.length} module{course.modules.length !== 1 ? 's' : ''}</p>
              <p>{totalLessons} lesson{totalLessons !== 1 ? 's' : ''}</p>
              {course.estimated_duration_minutes && (
                <p>{formatDuration(course.estimated_duration_minutes)} total</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageFadeIn>
  );
}
