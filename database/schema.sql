-- InfraLearn LMS Database Schema
-- Phase 2: Course Management Foundation
-- 
-- This schema supports:
-- - Course creation and management
-- - Module/Chapter organization
-- - Lesson content delivery
-- - Student enrollment tracking
-- - Progress persistence
-- - Multi-instructor support
-- - Future admin features

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE course_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE difficulty_level AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE content_type AS ENUM ('video', 'text', 'quiz', 'assignment');
CREATE TYPE enrollment_status AS ENUM ('active', 'completed', 'dropped');
CREATE TYPE lesson_progress_status AS ENUM ('not_started', 'in_progress', 'completed');
CREATE TYPE user_role AS ENUM ('student', 'instructor', 'admin');

-- ============================================
-- COURSES TABLE
-- ============================================

CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  long_description TEXT,
  thumbnail_url TEXT,
  instructor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status course_status NOT NULL DEFAULT 'draft',
  difficulty difficulty_level NOT NULL DEFAULT 'beginner',
  estimated_duration_minutes INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  
  -- Indexes for common queries
  CONSTRAINT fk_courses_instructor FOREIGN KEY (instructor_id) REFERENCES auth.users(id)
);

CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_courses_instructor ON courses(instructor_id);
CREATE INDEX idx_courses_published ON courses(published_at) WHERE status = 'published';

-- ============================================
-- COURSE MODULES (Chapters/Sections)
-- ============================================

CREATE TABLE course_modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,
  
  CONSTRAINT fk_modules_course FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE INDEX idx_modules_course ON course_modules(course_id);
CREATE INDEX idx_modules_order ON course_modules(course_id, order);

-- ============================================
-- LESSONS
-- ============================================

CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  content TEXT, -- For text-based lessons
  video_url TEXT, -- For video lessons
  content_type content_type NOT NULL DEFAULT 'video',
  duration_seconds INTEGER, -- Estimated duration
  order INTEGER NOT NULL DEFAULT 0,
  is_preview BOOLEAN NOT NULL DEFAULT FALSE, -- Free preview for non-enrolled users
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,
  
  CONSTRAINT fk_lessons_module FOREIGN KEY (module_id) REFERENCES course_modules(id)
);

CREATE INDEX idx_lessons_module ON lessons(module_id);
CREATE INDEX idx_lessons_order ON lessons(module_id, order);

-- ============================================
-- ENROLLMENTS (Student-Course relationship)
-- ============================================

CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status enrollment_status NOT NULL DEFAULT 'active',
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  last_accessed_at TIMESTAMPTZ,
  
  CONSTRAINT fk_enrollments_user FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT fk_enrollments_course FOREIGN KEY (course_id) REFERENCES courses(id),
  CONSTRAINT unique_enrollment UNIQUE(user_id, course_id)
);

CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_enrollments_status ON enrollments(status);
CREATE INDEX idx_enrollments_user_status ON enrollments(user_id, status);

-- ============================================
-- LESSON PROGRESS (Track student progress)
-- ============================================

CREATE TABLE lesson_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  status lesson_progress_status NOT NULL DEFAULT 'not_started',
  progress_percentage INTEGER NOT NULL DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  completed_at TIMESTAMPTZ,
  last_watched_timestamp INTEGER, -- Seconds watched for video lessons
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,
  
  CONSTRAINT fk_progress_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments(id),
  CONSTRAINT fk_progress_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id),
  CONSTRAINT unique_lesson_progress UNIQUE(enrollment_id, lesson_id)
);

CREATE INDEX idx_progress_enrollment ON lesson_progress(enrollment_id);
CREATE INDEX idx_progress_lesson ON lesson_progress(lesson_id);
CREATE INDEX idx_progress_status ON lesson_progress(status);

-- ============================================
-- COURSE REVIEWS (Future feature foundation)
-- ============================================

CREATE TABLE course_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,
  
  CONSTRAINT fk_reviews_course FOREIGN KEY (course_id) REFERENCES courses(id),
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT unique_user_review UNIQUE(course_id, user_id)
);

CREATE INDEX idx_reviews_course ON course_reviews(course_id);
CREATE INDEX idx_reviews_rating ON course_reviews(rating);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_courses_updated_at
  BEFORE UPDATE ON courses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_modules_updated_at
  BEFORE UPDATE ON course_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lessons_updated_at
  BEFORE UPDATE ON lessons
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Auto-set last_accessed_at on enrollment
CREATE OR REPLACE FUNCTION update_enrollment_last_accessed()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_accessed_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;

-- Courses: Published courses are visible to all
CREATE POLICY "Published courses are viewable by everyone"
  ON courses FOR SELECT
  USING (status = 'published');

-- Instructors can manage their own courses
CREATE POLICY "Instructors can manage own courses"
  ON courses FOR ALL
  USING (instructor_id = auth.uid());

-- Modules visible if course is published or user is instructor
CREATE POLICY "View modules for published courses"
  ON course_modules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM courses 
      WHERE id = course_id 
      AND (status = 'published' OR instructor_id = auth.uid())
    )
  );

-- Lessons visible if course is published or user is instructor
CREATE POLICY "View lessons for published courses"
  ON lessons FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM course_modules cm
      JOIN courses c ON c.id = cm.course_id
      WHERE cm.id = module_id 
      AND (c.status = 'published' OR c.instructor_id = auth.uid())
    )
  );

-- Users can see their own enrollments
CREATE POLICY "Users can view own enrollments"
  ON enrollments FOR SELECT
  USING (user_id = auth.uid());

-- Users can insert their own enrollments
CREATE POLICY "Users can create own enrollments"
  ON enrollments FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Lesson progress: users can manage their own progress
CREATE POLICY "Users can view own progress"
  ON lesson_progress FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM enrollments e
      WHERE e.id = enrollment_id
      AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own progress"
  ON lesson_progress FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM enrollments e
      WHERE e.id = enrollment_id
      AND e.user_id = auth.uid()
    )
  );

-- ============================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================

COMMENT ON TABLE courses IS 'Main course entity with metadata';
COMMENT ON TABLE course_modules IS 'Chapters/sections within a course';
COMMENT ON TABLE lessons IS 'Individual lesson content units';
COMMENT ON TABLE enrollments IS 'Student-course enrollment tracking';
COMMENT ON TABLE lesson_progress IS 'Per-lesson progress tracking';
COMMENT ON TABLE course_reviews IS 'Course reviews and ratings';

COMMENT ON COLUMN courses.status IS 'draft, published, or archived';
COMMENT ON COLUMN courses.difficulty IS 'beginner, intermediate, advanced';
COMMENT ON COLUMN lessons.is_preview IS 'Whether lesson is freely viewable';
COMMENT ON COLUMN enrollments.status IS 'active, completed, or dropped';
COMMENT ON COLUMN lesson_progress.status IS 'not_started, in_progress, completed';
