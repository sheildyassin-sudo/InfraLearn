/**
 * Course Validation Engine
 * 
 * Validates course structure before publishing.
 * Prevents broken courses from being published.
 * 
 * Rules:
 * - Minimum 1 module
 * - Minimum 1 lesson
 * - Title required (min 10 chars)
 * - Description required (min 20 chars)
 * - Thumbnail recommended
 * - All lessons must have content or video
 */

export interface CourseValidationResult {
  valid: boolean;
  errors: CourseValidationError[];
  warnings: CourseValidationError[];
}

export interface CourseValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

/**
 * Validates course structure before publishing
 */
export function validateCourseForPublishing(course: {
  title: string;
  description: string;
  thumbnail_url: string | null;
  modules?: Array<{
    title: string;
    lessons: Array<{
      title: string;
      content: string | null;
      video_url: string | null;
    }>;
  }>;
}): CourseValidationResult {
  const errors: CourseValidationError[] = [];
  const warnings: CourseValidationError[] = [];

  // Validate title
  if (!course.title || course.title.trim().length < 10) {
    errors.push({
      field: 'title',
      message: 'Title must be at least 10 characters',
      severity: 'error',
    });
  }

  // Validate description
  if (!course.description || course.description.trim().length < 20) {
    errors.push({
      field: 'description',
      message: 'Description must be at least 20 characters',
      severity: 'error',
    });
  }

  // Validate thumbnail (warning only)
  if (!course.thumbnail_url) {
    warnings.push({
      field: 'thumbnail_url',
      message: 'Course has no thumbnail. Recommended for better engagement.',
      severity: 'warning',
    });
  }

  // Validate modules
  if (!course.modules || course.modules.length === 0) {
    errors.push({
      field: 'modules',
      message: 'Course must have at least 1 module',
      severity: 'error',
    });
    return { valid: false, errors, warnings };
  }

  // Validate lessons in each module
  let totalLessons = 0;
  course.modules.forEach((module, moduleIndex) => {
    if (!module.title || module.title.trim().length === 0) {
      errors.push({
        field: `modules[${moduleIndex}].title`,
        message: `Module ${moduleIndex + 1} has no title`,
        severity: 'error',
      });
    }

    if (!module.lessons || module.lessons.length === 0) {
      errors.push({
        field: `modules[${moduleIndex}].lessons`,
        message: `Module "${module.title || moduleIndex + 1}" has no lessons`,
        severity: 'error',
      });
      return;
    }

    module.lessons.forEach((lesson, lessonIndex) => {
      totalLessons++;

      if (!lesson.title || lesson.title.trim().length === 0) {
        errors.push({
          field: `modules[${moduleIndex}].lessons[${lessonIndex}].title`,
          message: `Lesson ${lessonIndex + 1} in module ${moduleIndex + 1} has no title`,
          severity: 'error',
        });
      }

      // Lesson must have content or video
      const hasContent = lesson.content && lesson.content.trim().length > 0;
      const hasVideo = lesson.video_url && lesson.video_url.trim().length > 0;

      if (!hasContent && !hasVideo) {
        errors.push({
          field: `modules[${moduleIndex}].lessons[${lessonIndex}].content`,
          message: `Lesson "${lesson.title || lessonIndex + 1}" has no content or video`,
          severity: 'error',
        });
      }
    });
  });

  // Validate total lessons
  if (totalLessons === 0) {
    errors.push({
      field: 'lessons',
      message: 'Course must have at least 1 lesson',
      severity: 'error',
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
