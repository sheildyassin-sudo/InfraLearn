'use client';

import { useActionState } from 'react';
import { enrollInCourseAction } from '@/lib/actions/courses';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';

export function EnrollForm({ courseId }: { courseId: string }) {
  const [state, action, pending] = useActionState(enrollInCourseAction, undefined);

  return (
    <form action={action}>
      <input type="hidden" name="courseId" value={courseId} />
      {state?.message && !state.success && (
        <Alert variant="error" className="mb-2">
          {state.message}
        </Alert>
      )}
      <Button type="submit" disabled={pending} size="lg">
        {pending ? 'Enrolling...' : 'Enroll Now'}
      </Button>
    </form>
  );
}
