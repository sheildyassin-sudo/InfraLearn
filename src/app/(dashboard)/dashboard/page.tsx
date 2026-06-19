import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { CourseCard } from '@/components/courses/course-card';
import Link from 'next/link';
import {
  CheckCircle2,
  ArrowRight,
  PlayCircle,
  Trophy,
} from 'lucide-react';
import type { Course, UserCourseProgress } from '@/types/lms';
import { PageFadeIn, PageStagger, StaggerItem } from '@/motion/wrappers';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: userProfile } = await supabase
    .from('users')
    .select('full_name, username')
    .eq('id', user.id)
    .maybeSingle();

  const firstName = userProfile?.full_name ?? userProfile?.username ?? user.email?.split('@')[0] ?? 'there';

  const { data: enrollmentsData } = await supabase
    .from('enrollments')
    .select('id, course_id, status, last_accessed_at, courses (id, title, description, thumbnail_url, difficulty, estimated_duration_minutes, status, instructor_id, created_at)')
    .eq('user_id', user.id)
    .order('last_accessed_at', { ascending: false });

  const enrolledCourses: (Course & { progress?: UserCourseProgress })[] = [];
  let totalCompletedLessons = 0;
  let continueLearningData: {
    courseId: string;
    courseTitle: string;
    nextLessonId: string | null;
    nextLessonTitle: string | null;
    progressPercentage: number;
    completedLessons: number;
    totalLessons: number;
  } | null = null;

  if (enrollmentsData && enrollmentsData.length > 0) {
    for (const enrollment of enrollmentsData) {
      const course = enrollment.courses as unknown as Course;
      if (!course) continue;

      const { data: modules } = await supabase
        .from('course_modules')
        .select('id')
        .eq('course_id', course.id);

      const moduleIds = modules?.map((m) => m.id) || [];

      const { count: totalLessons } = await supabase
        .from('lessons')
        .select('*', { count: 'exact', head: true })
        .in('module_id', moduleIds);

      const { data: progressData } = await supabase
        .from('lesson_progress')
        .select('lesson_id, status')
        .eq('enrollment_id', enrollment.id);

      const completedIds = new Set(
        (progressData || [])
          .filter((p) => p.status === 'completed')
          .map((p) => p.lesson_id)
      );

      totalCompletedLessons += completedIds.size;

      const { data: courseLessons } = await supabase
        .from('lessons')
        .select('id')
        .in('module_id', moduleIds);

      const courseLessonIds = new Set(courseLessons?.map((l) => l.id) || []);
      const completedInCourse = [...completedIds].filter((id) => courseLessonIds.has(id)).length;
      const total = totalLessons || 0;
      const progressPercentage = total > 0 ? Math.round((completedInCourse / total) * 100) : 0;

      enrolledCourses.push({
        ...course,
        progress: {
          courseId: course.id,
          totalLessons: total,
          completedLessons: completedInCourse,
          progressPercentage,
          nextLessonId: null,
        },
      });

      if (!continueLearningData && enrollment.status === 'active' && completedInCourse < total) {
        const { data: allModules } = await supabase
          .from('course_modules')
          .select('id, order')
          .eq('course_id', course.id)
          .order('order', { ascending: true });

        let nextLessonId: string | null = null;
        let nextLessonTitle: string | null = null;

        if (allModules && allModules.length > 0) {
          const sortedModuleIds = allModules.map((m) => m.id);
          const { data: allCourseLessons } = await supabase
            .from('lessons')
            .select('id, title, module_id, order')
            .in('module_id', sortedModuleIds)
            .order('order', { ascending: true });

          const globallyOrdered = sortedModuleIds.flatMap((mId) => {
            const moduleLessons = (allCourseLessons || []).filter((l) => l.module_id === mId);
            return [...moduleLessons].sort((a, b) => a.order - b.order);
          });

          for (const lesson of globallyOrdered) {
            if (!completedIds.has(lesson.id)) {
              nextLessonId = lesson.id;
              nextLessonTitle = lesson.title;
              break;
            }
          }
        }

        continueLearningData = {
          courseId: course.id,
          courseTitle: course.title,
          nextLessonId,
          nextLessonTitle,
          progressPercentage,
          completedLessons: completedInCourse,
          totalLessons: total,
        };
      }
    }
  }

  const enrolledCount = enrollmentsData?.length || 0;

  return (
    <PageFadeIn className="space-y-8">
      <div className="flex items-start gap-4">
        <Image
          src="/branding/infralearn-icon.png"
          alt=""
          width={48}
          height={48}
          className="hidden h-12 w-12 sm:block"
        />
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-muted">
            Here&apos;s an overview of your learning progress
          </p>
        </div>
      </div>

      {/* Continue Learning Card */}
      {continueLearningData && (
        <Card className="border-2 border-border">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2">
                  <PlayCircle className="h-5 w-5 text-foreground" />
                  <h2 className="text-lg font-semibold text-foreground">
                    Continue Learning
                  </h2>
                </div>
                <p className="text-sm text-muted">
                  {continueLearningData.nextLessonTitle
                    ? `Resume from: ${continueLearningData.nextLessonTitle}`
                    : 'All lessons completed!'}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">{continueLearningData.courseTitle}</span>
                    <span className="font-medium text-foreground tabular-nums">
                      {continueLearningData.completedLessons}/{continueLearningData.totalLessons} lessons ({continueLearningData.progressPercentage}%)
                    </span>
                  </div>
                  <Progress value={continueLearningData.progressPercentage} size="md" variant="accent" />
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                {continueLearningData.nextLessonId ? (
                  <Link href={`/courses/${continueLearningData.courseId}/lessons/${continueLearningData.nextLessonId}`}>
                    <Button
                      size="lg"
                      icon={<PlayCircle className="h-4 w-4" />}
                    >
                      Resume
                    </Button>
                  </Link>
                ) : (
                  <Link href={`/courses/${continueLearningData.courseId}`}>
                    <Button
                      variant="secondary"
                      size="lg"
                      icon={<Trophy className="h-4 w-4" />}
                    >
                      Completed
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <PageStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
        <StaggerItem>
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted uppercase tracking-wider">
                    Enrolled
                  </p>
                  <p className="text-2xl font-bold text-foreground tabular-nums">
                    {enrolledCount}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-subtle">
                  <Image
                    src="/branding/infralearn-icon.png"
                    alt=""
                    width={22}
                    height={22}
                    className="h-5.5 w-5.5"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted uppercase tracking-wider">
                    Lessons Completed
                  </p>
                  <p className="text-2xl font-bold text-foreground tabular-nums">
                    {totalCompletedLessons}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
        </StaggerItem>
      </PageStagger>

      {/* Enrolled Courses */}
      <div className="space-y-4">
        <SectionHeader
          title="Your Courses"
          description={enrolledCount > 0 ? `${enrolledCount} course${enrolledCount !== 1 ? 's' : ''} in progress` : undefined}
          action={
            <Link href="/courses">
              <Button variant="ghost" size="sm" icon={<ArrowRight className="h-3.5 w-3.5" />}>
                Browse more
              </Button>
            </Link>
          }
        />

        {enrolledCourses.length === 0 ? (
          <Card className="border-dashed border-2 border-border">
            <CardContent className="flex flex-col items-center py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface mb-4">
                <Image
                  src="/branding/infralearn-icon.png"
                  alt=""
                  width={28}
                  height={28}
                  className="h-7 w-7 opacity-50"
                />
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                You haven&apos;t enrolled in any courses yet
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Explore our catalog to find courses on networking, cloud
                infrastructure, security, and more.
              </p>
              <Link href="/courses">
                <Button className="mt-5" icon={<ArrowRight className="h-4 w-4" />}>
                  Browse courses
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <PageStagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {enrolledCourses.map((course) => (
              <StaggerItem key={course.id}>
                <CourseCard
                  course={course}
                  progress={course.progress}
                />
              </StaggerItem>
            ))}
          </PageStagger>
        )}
      </div>
    </PageFadeIn>
  );
}
