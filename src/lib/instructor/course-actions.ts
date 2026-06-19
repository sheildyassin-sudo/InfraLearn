'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ActionState } from '@/types';
import type { CourseCreateInput, CourseUpdateInput } from './course-types';
import { validateCourseForPublishing } from './course-validation';
import { canEditCourse, isInstructor } from './authorization';

/**
 * Create a new draft course
 */
export async function createCourse(
  input: CourseCreateInput
): Promise<ActionState<{ courseId: string }>> {
  const supabase = await createClient();
  
  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in to create a course' };
  }

  // Check if user is instructor
  const authCheck = await isInstructor(user.id);
  if (!authCheck.authorized) {
    return { message: 'Only instructors can create courses' };
  }

  // Create course in draft status
  const { data: course, error } = await supabase
    .from('courses')
    .insert({
      title: input.title,
      description: input.description,
      long_description: input.long_description ?? null,
      difficulty: input.difficulty,
      estimated_duration_minutes: input.estimated_duration_minutes,
      thumbnail_url: input.thumbnail_url,
      instructor_id: user.id,
      status: 'draft',
    })
    .select()
    .single();

  if (error) {
    return { message: error.message };
  }

  // Revalidate instructor dashboard
  revalidatePath('/instructor');
  revalidatePath(`/instructor/courses/${course.id}`);

  return {
    success: true,
    message: 'Course created as draft',
    data: { courseId: course.id },
  };
}

/**
 * Update course metadata
 */
export async function updateCourse(
  courseId: string,
  input: CourseUpdateInput
): Promise<ActionState> {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in' };
  }

  // Check ownership
  const ownership = await canEditCourse(user.id, courseId);
  if (!ownership.authorized) {
    return { message: ownership.reason || 'Unauthorized' };
  }

  const { error } = await supabase
    .from('courses')
    .update({
      title: input.title,
      description: input.description,
      long_description: input.long_description ?? null,
      difficulty: input.difficulty,
      estimated_duration_minutes: input.estimated_duration_minutes,
      thumbnail_url: input.thumbnail_url,
      updated_at: new Date().toISOString(),
    })
    .eq('id', courseId);

  if (error) {
    return { message: error.message };
  }

  revalidatePath('/instructor');
  revalidatePath(`/instructor/courses/${courseId}`);

  return {
    success: true,
    message: 'Course updated',
  };
}

/**
 * Publish a course
 */
export async function publishCourse(courseId: string): Promise<ActionState> {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in' };
  }

  // Check ownership
  const ownership = await canEditCourse(user.id, courseId);
  if (!ownership.authorized) {
    return { message: ownership.reason || 'Unauthorized' };
  }

  // Get course with modules and lessons
  const { data: course } = await supabase
    .from('courses')
    .select(`
      *,
      course_modules (
        *,
        lessons (*)
      )
    `)
    .eq('id', courseId)
    .single();

  if (!course) {
    return { message: 'Course not found' };
  }

  // Validate course structure
  const validation = validateCourseForPublishing({
    title: course.title,
    description: course.description,
    thumbnail_url: course.thumbnail_url,
    modules: course.course_modules.map((m: any) => ({
      title: m.title,
      lessons: m.lessons,
    })),
  });

  if (!validation.valid) {
    return {
      message: 'Course validation failed: ' + validation.errors.map(e => e.message).join(', '),
      errors: validation.errors.reduce((acc, e) => ({ ...acc, [e.field]: [e.message] }), {}),
    };
  }

  // Publish the course
  const { error } = await supabase
    .from('courses')
    .update({
      status: 'published',
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', courseId);

  if (error) {
    return { message: error.message };
  }

  revalidatePath('/instructor');
  revalidatePath('/courses');
  revalidatePath(`/courses/${courseId}`);

  return {
    success: true,
    message: 'Course published successfully',
  };
}

/**
 * Unpublish a course
 */
export async function unpublishCourse(courseId: string): Promise<ActionState> {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in' };
  }

  const ownership = await canEditCourse(user.id, courseId);
  if (!ownership.authorized) {
    return { message: ownership.reason || 'Unauthorized' };
  }

  const { error } = await supabase
    .from('courses')
    .update({
      status: 'draft',
      published_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', courseId);

  if (error) {
    return { message: error.message };
  }

  revalidatePath('/instructor');
  revalidatePath('/courses');

  return {
    success: true,
    message: 'Course unpublished',
  };
}

/**
 * Delete a course
 */
export async function deleteCourse(courseId: string): Promise<ActionState> {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: 'You must be logged in' };
  }

  const ownership = await canEditCourse(user.id, courseId);
  if (!ownership.authorized) {
    return { message: ownership.reason || 'Unauthorized' };
  }

  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('id', courseId);

  if (error) {
    return { message: error.message };
  }

  revalidatePath('/instructor');
  revalidatePath('/courses');

  return {
    success: true,
    message: 'Course deleted',
  };
}
