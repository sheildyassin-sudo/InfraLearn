import { useState, useCallback } from 'react';

interface UseLoadingOptions {
  initial?: boolean;
  delay?: number;
}

export function useLoading(options: UseLoadingOptions = {}) {
  const { initial = false, delay = 0 } = options;
  const [isLoading, setIsLoading] = useState(initial);

  const startLoading = useCallback(() => {
    if (delay) {
      const timeoutId = setTimeout(() => setIsLoading(true), delay);
      return () => clearTimeout(timeoutId);
    }
    setIsLoading(true);
    return () => setIsLoading(false);
  }, [delay]);

  const stopLoading = useCallback(() => setIsLoading(false), []);

  const withLoading = useCallback(async <T>(fn: () => Promise<T>): Promise<T> => {
    setIsLoading(true);
    try {
      return await fn();
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { isLoading, startLoading, stopLoading, withLoading };
}
