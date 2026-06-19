export type UserRole = 'student' | 'instructor' | 'admin';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type CourseStatus = 'draft' | 'published' | 'archived';

export type ContentType = 'video' | 'text' | 'quiz' | 'assignment';

export interface Course {
  id: string;
  title: string;
  description: string;
  long_description: string | null;
  thumbnail_url: string | null;
  instructor_id: string;
  status: CourseStatus;
  difficulty: DifficultyLevel;
  estimated_duration_minutes: number | null;
  created_at: string;
  updated_at: string | null;
  published_at: string | null;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order: number;
  created_at: string;
  updated_at: string | null;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  content: string | null;
  video_url: string | null;
  content_type: ContentType;
  duration_seconds: number | null;
  order: number;
  is_preview: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'dropped';
  enrolled_at: string;
  completed_at: string | null;
  last_accessed_at: string | null;
}

export interface LessonProgress {
  id: string;
  enrollment_id: string;
  lesson_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress_percentage: number;
  completed_at: string | null;
  last_watched_timestamp: number | null;
  created_at: string;
  updated_at: string | null;
}

export interface CourseWithModules extends Course {
  modules: (CourseModule & {
    lessons: Lesson[];
  })[];
}

export interface UserCourseProgress {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  nextLessonId: string | null;
}
