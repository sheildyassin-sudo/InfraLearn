'use client';

import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LessonError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-error/10">
          <AlertCircle className="h-7 w-7 text-error" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Failed to load lesson</h2>
          <p className="mt-1 text-sm text-muted">An error occurred while loading this lesson. Please try again.</p>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Button onClick={reset} variant="outline" size="sm">
            Try again
          </Button>
          <Button onClick={() => router.back()} variant="ghost" size="sm" icon={<ArrowLeft className="h-3.5 w-3.5" />}>
            Go back
          </Button>
        </div>
      </div>
    </div>
  );
}
