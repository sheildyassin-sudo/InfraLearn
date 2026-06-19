export type { Profile, Database, Json } from './database';
export type {
  UserRole,
  DifficultyLevel,
  CourseStatus,
  ContentType,
  Course,
  CourseModule,
  Lesson,
  Enrollment,
  LessonProgress,
  CourseWithModules,
  UserCourseProgress,
} from './lms';
export type { AuthState } from '@/lib/actions/auth';
export type { ProfileState } from '@/lib/actions/profile';

export type ActionState<T = unknown> = {
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: T;
  redirectTo?: string;
};
