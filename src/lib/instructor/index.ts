export {
  isInstructor,
  canEditCourse,
  getInstructorCourses,
  type AuthResult,
} from './authorization';

export {
  validateCourseForPublishing,
  type CourseValidationResult,
  type CourseValidationError,
} from './course-validation';

export {
  createCourse,
  updateCourse,
  publishCourse,
  unpublishCourse,
  deleteCourse,
} from './course-actions';

export type {
  CourseCreateInput,
  CourseUpdateInput,
  ModuleCreateInput,
  LessonCreateInput,
} from './course-types';
