/**
 * Instructor Authorization Engine
 * 
 * Centralized authorization logic for instructor operations.
 * 
 * Architecture:
 * - Course ownership validation
 * - Role-based access control (RBAC)
 * - Future admin override support
 * - Scalable permission structure
 * 
 * Rules:
 * - Only course owner can edit/delete
 * - Instructors can manage their own courses
 * - Admins can manage all courses (future)
 * - Students cannot access instructor routes
 */

import { createClient } from '@/lib/supabase/server';
import type { UserRole } from '@/types/lms';

/**
 * Authorization result
 */
export interface AuthResult {
  authorized: boolean;
  reason?: string;
  role?: UserRole;
}

/**
 * Validates if user can access instructor features
 */
export async function isInstructor(userId: string): Promise<AuthResult> {
  const supabase = await createClient();
  
  // Get user profile with role
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .single();

  const userRole: UserRole = (profile?.role as UserRole) || 'student';

  // Admin can do anything
  if (userRole === 'admin') {
    return { authorized: true, role: 'admin' };
  }

  // Instructor can manage courses
  if (userRole === 'instructor') {
    return { authorized: true, role: 'instructor' };
  }

  // Student cannot access instructor features
  return { 
    authorized: false, 
    reason: 'User does not have instructor privileges',
    role: 'student'
  };
}

/**
 * Validates if user owns a specific course
 */
export async function canEditCourse(
  userId: string,
  courseId: string
): Promise<AuthResult> {
  const supabase = await createClient();

  // Check if user is admin (can edit anything)
  const adminCheck = await isInstructor(userId);
  if (adminCheck.authorized && adminCheck.role === 'admin') {
    return { authorized: true, role: 'admin' };
  }

  // Check course ownership
  const { data: course } = await supabase
    .from('courses')
    .select('instructor_id')
    .eq('id', courseId)
    .single();

  if (!course) {
    return { authorized: false, reason: 'Course not found' };
  }

  if (course.instructor_id !== userId) {
    return { 
      authorized: false, 
      reason: 'User does not own this course' 
    };
  }

  // User is instructor and owns the course
  return { authorized: true, role: 'instructor' };
}

/**
 * Gets all courses for an instructor
 */
export async function getInstructorCourses(userId: string) {
  const supabase = await createClient();

  const { data: courses } = await supabase
    .from('courses')
    .select('*')
    .eq('instructor_id', userId)
    .order('created_at', { ascending: false });

  return courses || [];
}
