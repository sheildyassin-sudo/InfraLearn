export { CourseCard } from '@/components/courses/course-card';
export { CourseCardLink } from '@/components/courses/course-card-link';
export { CourseGrid } from '@/components/courses/course-grid';
export { CourseSidebar } from '@/components/courses/course-sidebar';
export { ModuleList } from '@/components/courses/module-list';
export { LessonViewer } from '@/components/courses/lesson-viewer';
export { ProgressBar } from '@/components/courses/progress-bar';
export {
  getPublishedCourses,
  getCourseWithModules,
  getUserCourses,
  enrollInCourse,
  enrollInCourseAction,
  getLessonProgress,
  updateLessonProgress,
  completeLesson,
  getUserCourseProgress,
} from '@/lib/actions/courses';
export {
  createCourse,
  updateCourse,
  publishCourse,
  unpublishCourse,
  deleteCourse,
  validateCourseForPublishing,
  isInstructor,
  canEditCourse,
  getInstructorCourses,
} from '@/lib/instructor';
export {
  getGlobalLessonOrder,
  getFirstIncompleteLesson,
} from '@/lib/course-traversal';
export type { CourseValidationResult, CourseValidationError, CourseCreateInput, CourseUpdateInput } from '@/lib/instructor';
