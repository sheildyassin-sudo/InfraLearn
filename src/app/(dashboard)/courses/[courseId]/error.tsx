'use client';

import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function CourseError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-error/10">
          <AlertCircle className="h-7 w-7 text-error" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Failed to load course</h2>
          <p className="mt-1 text-sm text-muted">An error occurred while loading this course. Please try again.</p>
        </div>
        <Button onClick={reset} variant="outline" size="sm">
          Try again
        </Button>
      </div>
    </div>
  );
}
