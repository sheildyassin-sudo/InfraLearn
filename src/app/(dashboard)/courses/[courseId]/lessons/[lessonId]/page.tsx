import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { LessonExperience } from './lesson-experience';
import { getGlobalLessonOrder } from '@/lib/course-traversal';
import type { Metadata } from 'next';
import type { CourseModule, Lesson } from '@/types/lms';

interface LessonPageProps {
  params: Promise<{
    courseId: string;
    lessonId: string;
  }>;
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { lessonId } = await params;
  const supabase = await createClient();
  const { data: lesson } = await supabase
    .from('lessons')
    .select('title')
    .eq('id', lessonId)
    .single();

  return {
    title: lesson?.title ? `${lesson.title} - InfraLearn` : 'Lesson',
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { courseId, lessonId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: course } = await supabase
    .from('courses')
    .select('id, title')
    .eq('id', courseId)
    .single();

  if (!course) {
    notFound();
  }

  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('id')
    .eq('user_id', user.id)
    .eq('course_id', courseId)
    .single();

  const isEnrolled = !!enrollment;

  const { data: modules } = await supabase
    .from('course_modules')
    .select('*')
    .eq('course_id', courseId)
    .order('order', { ascending: true });

  if (!modules || modules.length === 0) {
    notFound();
  }

  const moduleIds = modules.map((m) => m.id);

  const { data: allLessons } = await supabase
    .from('lessons')
    .select('*')
    .in('module_id', moduleIds)
    .order('order', { ascending: true });

  const lessonsByModule = new Map<string, Lesson[]>();
  for (const lesson of allLessons || []) {
    const existing = lessonsByModule.get(lesson.module_id) || [];
    existing.push(lesson);
    lessonsByModule.set(lesson.module_id, existing);
  }

  const typedModules: (CourseModule & { lessons: Lesson[] })[] = modules.map((m) => ({
    ...m,
    lessons: lessonsByModule.get(m.id) || [],
  }));

  const globalLessons = getGlobalLessonOrder(typedModules);

  const currentGlobal = globalLessons.find((g) => g.lesson.id === lessonId);

  if (!currentGlobal) {
    notFound();
  }

  const currentLesson = currentGlobal.lesson;

  if (!currentLesson.is_preview && !isEnrolled) {
    redirect(`/courses/${courseId}`);
  }

  let completedLessonIds: Set<string> = new Set();
  let lessonStatus: 'not_started' | 'in_progress' | 'completed' = 'not_started';

  if (enrollment) {
    const { data: progressData } = await supabase
      .from('lesson_progress')
      .select('lesson_id, status')
      .eq('enrollment_id', enrollment.id);

    for (const p of progressData || []) {
      if (p.status === 'completed' || p.status === 'in_progress') {
        completedLessonIds.add(p.lesson_id);
      }
      if (p.lesson_id === lessonId) {
        lessonStatus = p.status as 'not_started' | 'in_progress' | 'completed';
      }
    }

    const completedOnly = new Set(
      (progressData || []).filter((p) => p.status === 'completed').map((p) => p.lesson_id)
    );

    const currentGlobalIndex = globalLessons.findIndex((g) => g.lesson.id === lessonId);

    if (currentGlobalIndex > 0) {
      for (let i = 0; i < currentGlobalIndex; i++) {
        const prevLesson = globalLessons[i].lesson;
        if (!prevLesson.is_preview && !completedOnly.has(prevLesson.id)) {
          redirect(`/courses/${courseId}/lessons/${prevLesson.id}`);
        }
      }
    }

    completedLessonIds = completedOnly;
  }

  if (lessonStatus === 'not_started' && isEnrolled && enrollment) {
    const supabase2 = await createClient();
    const { error: initError } = await supabase2
      .from('lesson_progress')
      .upsert({
        enrollment_id: enrollment.id,
        lesson_id: lessonId,
        status: 'in_progress',
        progress_percentage: 0,
      }, { onConflict: 'enrollment_id, lesson_id', ignoreDuplicates: false });
    if (initError) {
      console.error('Failed to initialize lesson progress:', initError);
    } else {
      lessonStatus = 'in_progress';
    }
  }

  const totalLessons = globalLessons.length;
  const completedCount = [...completedLessonIds].filter((id) =>
    globalLessons.some((g) => g.lesson.id === id)
  ).length;
  const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <LessonExperience
      courseTitle={course.title}
      courseId={courseId}
      currentLesson={currentLesson}
      modules={typedModules}
      globalLessons={globalLessons}
      completedLessonIds={[...completedLessonIds]}
      enrollmentId={enrollment?.id || null}
      isEnrolled={isEnrolled}
      lessonStatus={lessonStatus}
      progressPercentage={progressPercentage}
      completedCount={completedCount}
      totalLessons={totalLessons}
    />
  );
}
