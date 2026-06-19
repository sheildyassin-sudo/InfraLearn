'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { AppConfig } from '@/core/config/app.config';
import { appConfig } from '@/core/config/app.config';

interface AppContextValue {
  config: AppConfig;
  isFeatureEnabled: (feature: keyof AppConfig['features']) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

interface AppProviderProps {
  children: ReactNode;
  config?: AppConfig;
}

export function AppProvider({ children, config = appConfig }: AppProviderProps) {
  const isFeatureEnabled = (feature: keyof AppConfig['features']): boolean => {
    return config.features[feature];
  };

  return (
    <AppContext.Provider value={{ config, isFeatureEnabled }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
