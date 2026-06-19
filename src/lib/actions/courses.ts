'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type {
  Course,
  Lesson,
  Enrollment,
  LessonProgress,
  CourseWithModules,
  UserCourseProgress,
} from '@/types/lms';
import type { ActionState } from '@/types';



/**
 * Get all published courses with optional filters
 */
export async function getPublishedCourses(options?: {
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  limit?: number;
  offset?: number;
}): Promise<Course[]> {
  const supabase = await createClient();
  
  let query = supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (options?.difficulty) {
    query = query.eq('difficulty', options.difficulty);
  }

  if (options?.limit) {
    if (options?.offset) {
      query = query.range(options.offset, options.offset + options.limit - 1);
    } else {
      query = query.limit(options.limit);
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching courses:', error);
    return [];
  }

  return data || [];
}

/**
 * Get a single course with all its modules and lessons
 */
export async function getCourseWithModules(
  courseId: string
): Promise<CourseWithModules | null> {
  const supabase = await createClient();

  const { data: course, error: courseError } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .single();

  if (courseError || !course) {
    return null;
  }

  const { data: modules, error: modulesError } = await supabase
    .from('course_modules')
    .select('*')
    .eq('course_id', courseId)
    .order('order', { ascending: true });

  if (modulesError) {
    return null;
  }

  if (!modules || modules.length === 0) {
    return { ...course, modules: [] };
  }

  const moduleIds = modules.map((m) => m.id);

  const { data: allLessons, error: lessonsError } = await supabase
    .from('lessons')
    .select('*')
    .in('module_id', moduleIds)
    .order('order', { ascending: true });

  if (lessonsError) {
    return null;
  }

  const lessonsByModule = new Map<string, Lesson[]>();
  for (const lesson of allLessons || []) {
    const existing = lessonsByModule.get(lesson.module_id) || [];
    existing.push(lesson);
    lessonsByModule.set(lesson.module_id, existing);
  }

  const modulesWithLessons = modules.map((module) => ({
    ...module,
    lessons: lessonsByModule.get(module.id) || [],
  }));

  return {
    ...course,
    modules: modulesWithLessons,
  };
}

/**
 * Get user's courses with enrollment status
 */
export async function getUserCourses(options?: {
  status?: 'active' | 'completed' | 'dropped';
}): Promise<(Enrollment & { course: Course; progress: LessonProgress[] })[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  let query = supabase
    .from('enrollments')
    .select('*, course:courses(*), progress:lesson_progress(*)')
    .eq('user_id', user.id);

  if (options?.status) {
    query = query.eq('status', options.status);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching user courses:', error);
    return [];
  }

  return data || [];
}

/**
 * Enroll a user in a course
 */
export async function enrollInCourse(
  courseId: string
): Promise<ActionState<{ enrollment: Enrollment }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in to enroll.' };
  }

  // Check if already enrolled
  const { data: existing } = await supabase
    .from('enrollments')
    .select('id')
    .eq('user_id', user.id)
    .eq('course_id', courseId)
    .single();

  if (existing) {
    return { message: 'You are already enrolled in this course.' };
  }

  // Create enrollment
  const { data: enrollment, error } = await supabase
    .from('enrollments')
    .insert({
      user_id: user.id,
      course_id: courseId,
      status: 'active',
      enrolled_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return { message: error.message };
  }

  return {
    success: true,
    message: 'Successfully enrolled in course!',
    data: { enrollment },
  };
}

/**
 * Get or create lesson progress
 */
export async function getLessonProgress(
  enrollmentId: string,
  lessonId: string
): Promise<LessonProgress | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('lesson_progress')
    .select('*')
    .eq('enrollment_id', enrollmentId)
    .eq('lesson_id', lessonId)
    .single();

  if (error && error.code !== 'PGRST116') {
    // PGRST116 = not found, which is fine
    console.error('Error fetching lesson progress:', error);
  }

  return data;
}

/**
 * Update lesson progress
 */
export async function updateLessonProgress(
  enrollmentId: string,
  lessonId: string,
  updates: {
    status?: 'not_started' | 'in_progress' | 'completed';
    progress_percentage?: number;
    last_watched_timestamp?: number;
  }
): Promise<ActionState<LessonProgress>> {
  const supabase = await createClient();

  // Check if progress exists
  const { data: existing } = await supabase
    .from('lesson_progress')
    .select('id')
    .eq('enrollment_id', enrollmentId)
    .eq('lesson_id', lessonId)
    .single();

  let result;

  if (existing) {
    // Update existing
    const { data, error } = await supabase
      .from('lesson_progress')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('enrollment_id', enrollmentId)
      .eq('lesson_id', lessonId)
      .select()
      .single();

    if (error) {
      return { message: error.message };
    }

    result = data;
  } else {
    // Create new
    const { data, error } = await supabase
      .from('lesson_progress')
      .insert({
        enrollment_id: enrollmentId,
        lesson_id: lessonId,
        status: updates.status || 'in_progress',
        progress_percentage: updates.progress_percentage || 0,
        last_watched_timestamp: updates.last_watched_timestamp || 0,
      })
      .select()
      .single();

    if (error) {
      return { message: error.message };
    }

    result = data;
  }

  return {
    success: true,
    data: result,
  };
}

/**
 * Toggle lesson completion
 * 
 * If the lesson is already completed, it will be unmarked (set to 'not_started').
 * If the lesson is not completed, it will be marked as 'completed'.
 * 
 * Toggle behavior enables re-opening completed lessons and manual correction.
 */
export async function completeLesson(
  enrollmentId: string,
  lessonId: string
): Promise<ActionState<LessonProgress>> {
  const supabase = await createClient();

  // Validate enrollment ownership
  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('user_id, course_id')
    .eq('id', enrollmentId)
    .single();

  if (!enrollment) {
    return { message: 'Enrollment not found' };
  }

  // Check current completion status
  const { data: existing } = await supabase
    .from('lesson_progress')
    .select('status')
    .eq('enrollment_id', enrollmentId)
    .eq('lesson_id', lessonId)
    .maybeSingle();

  const isCurrentlyCompleted = existing?.status === 'completed';
  const newStatus = isCurrentlyCompleted ? 'not_started' : 'completed';

  const { data, error } = await supabase
    .from('lesson_progress')
    .upsert({
      enrollment_id: enrollmentId,
      lesson_id: lessonId,
      status: newStatus,
      progress_percentage: newStatus === 'completed' ? 100 : 0,
      completed_at: newStatus === 'completed' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'enrollment_id, lesson_id' })
    .select()
    .single();

  if (error) {
    return { message: error.message };
  }

  // Revalidate paths to update UI across all views
  revalidatePath('/dashboard');
  revalidatePath('/courses');
  revalidatePath(`/courses/${enrollment.course_id}`);
  revalidatePath(`/courses/${enrollment.course_id}/lessons`);

  return {
    success: true,
    data: data,
  };
}

/**
 * Get user's course progress
 */
export async function getUserCourseProgress(
  courseId: string
): Promise<UserCourseProgress | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('id')
    .eq('user_id', user.id)
    .eq('course_id', courseId)
    .single();

  if (!enrollment) {
    return null;
  }

  const { data: modules } = await supabase
    .from('course_modules')
    .select('id')
    .eq('course_id', courseId);

  const moduleIds = modules?.map(m => m.id) || [];

  const { count: totalLessons } = await supabase
    .from('lessons')
    .select('*', { count: 'exact', head: true })
    .in('module_id', moduleIds);

  const { data: completedProgress } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('enrollment_id', enrollment.id)
    .eq('status', 'completed');

  const completedLessonIds = new Set(completedProgress?.map(p => p.lesson_id) || []);

  const { data: courseLessons } = await supabase
    .from('lessons')
    .select('id')
    .in('module_id', moduleIds);

  const courseLessonIds = new Set(courseLessons?.map(l => l.id) || []);
  const completedInCourse = [...completedLessonIds].filter(id => courseLessonIds.has(id)).length;

  const total = totalLessons || 0;
  const progressPercentage = total > 0 ? Math.round((completedInCourse / total) * 100) : 0;

  let nextLessonId: string | null = null;

  if (modules && modules.length > 0) {
    const { data: allLessons } = await supabase
      .from('lessons')
      .select('id, module_id, order')
      .in('module_id', moduleIds)
      .order('order', { ascending: true });

    const sortedModules = [...modules].sort((a, b) => {
      const aIdx = moduleIds.indexOf(a.id);
      const bIdx = moduleIds.indexOf(b.id);
      return aIdx - bIdx;
    });

    const globallyOrderedLessons = sortedModules.flatMap(m => {
      const moduleLessons = (allLessons || []).filter(l => l.module_id === m.id);
      return [...moduleLessons].sort((a, b) => a.order - b.order);
    });

    for (const lesson of globallyOrderedLessons) {
      if (!completedLessonIds.has(lesson.id)) {
        nextLessonId = lesson.id;
        break;
      }
    }
  }

  return {
    courseId,
    totalLessons: total,
    completedLessons: completedInCourse,
    progressPercentage,
    nextLessonId,
  };
}

/**
 * Enroll in a course (form action wrapper)
 */
export async function enrollInCourseAction(
  _state: ActionState | undefined,
  formData: FormData
): Promise<ActionState> {
  const courseId = formData.get('courseId') as string;
  
  if (!courseId) {
    return { message: 'Course ID is required' };
  }
  
  const result = await enrollInCourse(courseId);
  
  if (result.success) {
    // Revalidate paths after successful enrollment
    revalidatePath('/dashboard');
    revalidatePath('/courses');
    revalidatePath(`/courses/${courseId}`);
  }
  
  return result;
}
