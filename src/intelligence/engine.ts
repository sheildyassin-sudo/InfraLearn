export type LearningEventType =
  | 'lesson_start'
  | 'lesson_complete'
  | 'lesson_progress'
  | 'quiz_attempt'
  | 'quiz_complete'
  | 'session_start'
  | 'session_end'
  | 'dwell_time'
  | 'video_progress'
  | 'navigation';

export interface LearningEvent {
  type: LearningEventType;
  userId: string;
  courseId: string;
  lessonId?: string;
  timestamp: number;
  metadata: Record<string, unknown>;
}

export interface LearnerProfile {
  userId: string;
  learningStyle: 'visual' | 'reading' | 'interactive' | null;
  pacePreference: 'self-paced' | 'structured' | null;
  averageSessionDuration: number;
  completionRate: number;
  strengths: string[];
  weaknesses: string[];
  lastActiveAt: number;
}

export interface AdaptationRule {
  id: string;
  condition: (profile: LearnerProfile, event: LearningEvent) => boolean;
  action: 'recommend_review' | 'advance_topic' | 'suggest_alternative' | 'adjust_pace';
  priority: number;
}

export interface AdaptationResult {
  action: AdaptationRule['action'];
  reason: string;
  confidence: number;
  targetLessonId?: string;
}

export class IntelligenceEngine {
  private rules: AdaptationRule[] = [];

  registerRule(rule: AdaptationRule): void {
    this.rules.push(rule);
    this.rules.sort((a, b) => b.priority - a.priority);
  }

  evaluate(profile: LearnerProfile, event: LearningEvent): AdaptationResult | null {
    for (const rule of this.rules) {
      if (rule.condition(profile, event)) {
        return {
          action: rule.action,
          reason: `Rule ${rule.id} triggered`,
          confidence: 0.7,
        };
      }
    }
    return null;
  }
}

export const intelligenceEngine = new IntelligenceEngine();
