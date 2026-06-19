export type AppEnvironment = 'development' | 'staging' | 'production';

export interface AppConfig {
  env: AppEnvironment;
  version: string;
  name: string;
  url: string;
  features: {
    aiCourseGeneration: boolean;
    adaptiveLearning: boolean;
    analytics: boolean;
    organizations: boolean;
    realtime: boolean;
    streaming: boolean;
  };
  limits: {
    maxUploadSizeMb: number;
    maxCoursesPerPage: number;
    sessionTimeoutMinutes: number;
  };
}

export const appConfig: AppConfig = {
  env: (process.env.NODE_ENV as AppEnvironment) ?? 'development',
  version: '0.1.0',
  name: 'InfraLearn',
  url: process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000',
  features: {
    aiCourseGeneration: true,
    adaptiveLearning: false,
    analytics: false,
    organizations: false,
    realtime: false,
    streaming: false,
  },
  limits: {
    maxUploadSizeMb: 5,
    maxCoursesPerPage: 20,
    sessionTimeoutMinutes: 30,
  },
};
