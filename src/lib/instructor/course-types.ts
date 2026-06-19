/**
 * Course Management Types
 * 
 * Type definitions for course creation and management.
 */

import type { DifficultyLevel, CourseStatus, ContentType } from '@/types/lms';

/**
 * Input for creating a new course
 */
export interface CourseCreateInput {
  title: string;
  description: string;
  long_description?: string;
  slug?: string;
  difficulty: DifficultyLevel;
  category_id?: string;
  estimated_duration_minutes?: number;
  thumbnail_url?: string;
  seo_title?: string;
  seo_description?: string;
}

/**
 * Input for updating a course
 */
export interface CourseUpdateInput extends Partial<CourseCreateInput> {
  status?: CourseStatus;
  published_at?: string;
}

/**
 * Input for creating a module
 */
export interface ModuleCreateInput {
  course_id: string;
  title: string;
  description?: string;
  order?: number;
}

/**
 * Input for creating a lesson
 */
export interface LessonCreateInput {
  module_id: string;
  title: string;
  description?: string;
  content?: string;
  video_url?: string;
  content_type: ContentType;
  duration_seconds?: number;
  order?: number;
  is_preview?: boolean;
}

/**
 * Lesson content types for extensible renderer
 */
export type LessonContentType = 
  | 'video'
  | 'markdown'
  | 'code'
  | 'quiz'
  | 'attachment'
  | 'image';

/**
 * Base lesson content block
 */
export interface LessonContentBlock {
  type: LessonContentType;
  order: number;
}

/**
 * Video content block
 */
export interface VideoContentBlock extends LessonContentBlock {
  type: 'video';
  video_url: string;
  duration_seconds?: number;
}

/**
 * Markdown content block
 */
export interface MarkdownContentBlock extends LessonContentBlock {
  type: 'markdown';
  content: string;
}

/**
 * Code block
 */
export interface CodeContentBlock extends LessonContentBlock {
  type: 'code';
  code: string;
  language: string;
}

/**
 * Quiz content block
 */
export interface QuizContentBlock extends LessonContentBlock {
  type: 'quiz';
  questions: QuizQuestion[];
}

/**
 * Quiz question
 */
export interface QuizQuestion {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  question: string;
  options?: string[];
  correct_answer?: string;
  explanation?: string;
}

/**
 * Attachment content block
 */
export interface AttachmentContentBlock extends LessonContentBlock {
  type: 'attachment';
  file_url: string;
  file_name: string;
  file_size?: number;
}

/**
 * Image content block
 */
export interface ImageContentBlock extends LessonContentBlock {
  type: 'image';
  image_url: string;
  alt_text?: string;
  caption?: string;
}

/**
 * Union type for all content blocks
 */
export type ContentBlock = 
  | VideoContentBlock
  | MarkdownContentBlock
  | CodeContentBlock
  | QuizContentBlock
  | AttachmentContentBlock
  | ImageContentBlock;
