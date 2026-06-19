/**
 * Course Traversal Engine
 * 
 * Provides deterministic global ordering of lessons across all modules.
 * Used for:
 * - Sequential unlocking
 * - Next/Previous navigation
 * - Progress calculation
 * - Course completion detection
 * 
 * Architecture:
 * - Modules are ordered by their `order` field
 * - Lessons within modules are ordered by their `order` field
 * - Global lesson index is computed by flattening all lessons in module order
 */

import type { CourseModule, Lesson } from '@/types/lms';

/**
 * Represents a lesson with its global position in the course
 */
export interface GlobalLesson {
  lesson: Lesson;
  moduleId: string;
  moduleName: string;
  globalIndex: number;
  moduleIndex: number;
  lessonIndexInModule: number;
}

/**
 * Flattens course structure into a globally ordered list of lessons
 * 
 * @param modules - Array of modules with their lessons, ordered by module.order
 * @returns Array of lessons with their global position metadata
 */
export function getGlobalLessonOrder(
  modules: (CourseModule & { lessons: Lesson[] })[]
): GlobalLesson[] {
  // Sort modules by order
  const sortedModules = [...modules].sort((a, b) => a.order - b.order);
  
  const globalLessons: GlobalLesson[] = [];
  let globalIndex = 0;

  sortedModules.forEach((module, moduleIndex) => {
    // Sort lessons by order
    const sortedLessons = [...module.lessons].sort((a, b) => a.order - b.order);
    
    sortedLessons.forEach((lesson, lessonIndexInModule) => {
      globalLessons.push({
        lesson,
        moduleId: module.id,
        moduleName: module.title,
        globalIndex,
        moduleIndex,
        lessonIndexInModule,
      });
      globalIndex++;
    });
  });

  return globalLessons;
}

/**
 * Gets the first incomplete lesson in the course
 * Used for "continue learning" functionality
 * 
 * @param globalLessons - Global lesson order
 * @param completedLessonIds - Set of completed lesson IDs
 * @returns First incomplete lesson or null if all completed
 */
export function getFirstIncompleteLesson(
  globalLessons: GlobalLesson[],
  completedLessonIds: Set<string>
): GlobalLesson | null {
  for (const globalLesson of globalLessons) {
    if (!completedLessonIds.has(globalLesson.lesson.id)) {
      return globalLesson;
    }
  }
  return null;
}


