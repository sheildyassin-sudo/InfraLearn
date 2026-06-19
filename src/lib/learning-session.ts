/**
 * Learning Session Engine
 * 
 * Tracks active learning sessions for analytics and resume functionality.
 * 
 * Architecture:
 * - Session starts when lesson is first accessed
 * - Heartbeat updates last_active_at
 * - Session ends when user navigates away or completes lesson
 * 
 * Future extensions:
 * - Video progress tracking
 * - Dwell time analytics
 * - Auto-resume from last position
 * - Inactivity detection
 */

import type { Lesson } from '@/types/lms';

/**
 * Learning session data structure
 */
export interface LearningSession {
  lessonId: string;
  courseId: string;
  startedAt: string; // ISO timestamp
  lastActiveAt: string; // ISO timestamp
  isActive: boolean;
  // Future fields (prepared but not yet implemented):
  // videoProgressSeconds?: number;
  // dwellTimeSeconds?: number;
  // completionPercentage?: number;
}

/**
 * Session storage key prefix
 */
const SESSION_STORAGE_PREFIX = 'learning_session_';

/**
 * Gets session storage key
 */
function getSessionKey(courseId: string): string {
  return `${SESSION_STORAGE_PREFIX}${courseId}`;
}

/**
 * Starts a new learning session
 * 
 * @param courseId - Course ID
 * @param lessonId - Lesson ID
 * @returns New learning session
 */
export function startSession(courseId: string, lessonId: string): LearningSession {
  const now = new Date().toISOString();
  
  const session: LearningSession = {
    lessonId,
    courseId,
    startedAt: now,
    lastActiveAt: now,
    isActive: true,
  };
  
  // Store in localStorage for persistence across page reloads
  if (typeof window !== 'undefined') {
    localStorage.setItem(getSessionKey(courseId), JSON.stringify(session));
  }
  
  return session;
}

/**
 * Updates the last active timestamp for a session
 * 
 * @param courseId - Course ID
 * @returns Updated session or null if no session exists
 */
export function updateSessionHeartbeat(courseId: string): LearningSession | null {
  if (typeof window === 'undefined') {
    return null;
  }
  
  const sessionKey = getSessionKey(courseId);
  const sessionJson = localStorage.getItem(sessionKey);
  
  if (!sessionJson) {
    return null;
  }
  
  try {
    const session: LearningSession = JSON.parse(sessionJson);
    session.lastActiveAt = new Date().toISOString();
    session.isActive = true;
    localStorage.setItem(sessionKey, JSON.stringify(session));
    return session;
  } catch (error) {
    console.error('Failed to update session heartbeat:', error);
    return null;
  }
}

/**
 * Gets the current active session for a course
 */
export function getActiveSession(courseId: string): LearningSession | null {
  if (typeof window === 'undefined') {
    return null;
  }
  
  const sessionJson = localStorage.getItem(getSessionKey(courseId));
  
  if (!sessionJson) {
    return null;
  }
  
  try {
    return JSON.parse(sessionJson) as LearningSession;
  } catch (error) {
    console.error('Failed to parse session:', error);
    return null;
  }
}

/**
 * Ends the current session
 */
export function endSession(courseId: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  
  const sessionKey = getSessionKey(courseId);
  const sessionJson = localStorage.getItem(sessionKey);
  
  if (sessionJson) {
    try {
      const session: LearningSession = JSON.parse(sessionJson);
      session.isActive = false;
      localStorage.setItem(sessionKey, JSON.stringify(session));
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  }
}

/**
 * Gets the last active lesson for a course (for resume functionality)
 */
export function getLastActiveLesson(courseId: string): string | null {
  const session = getActiveSession(courseId);
  return session?.lessonId || null;
}

/**
 * Learning event types for future analytics
 */
export type LearningEventType =
  | 'lesson_started'
  | 'lesson_completed'
  | 'lesson_resumed'
  | 'video_progress'
  | 'quiz_completed'
  | 'course_completed';

/**
 * Learning event interface for analytics architecture
 */
export interface LearningEvent {
  type: LearningEventType;
  timestamp: string;
  courseId: string;
  lessonId?: string;
  userId: string;
  // Future metadata:
  // videoProgress?: { current: number; total: number };
  // quizScore?: { correct: number; total: number };
  // dwellTimeSeconds?: number;
}

/**
 * Emits a learning event (prepared for analytics integration)
 * 
 * @param event - Learning event data
 * 
 * Note: Currently logs to console. Future: send to analytics service.
 */
export function emitLearningEvent(event: LearningEvent): void {
  // Future: Send to analytics service
  // For now, log for debugging
  console.log('[Learning Event]', event);
  
  // Future implementation:
  // - Send to Supabase analytics table
  // - Send to external analytics service (Mixpanel, Amplitude, etc.)
  // - Track in user's learning history
}
