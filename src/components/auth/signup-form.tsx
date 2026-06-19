'use client';

import { useActionState } from 'react';
import { signup } from '@/lib/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import Link from 'next/link';

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);

  if (state?.success) {
    return (
      <div className="space-y-4" role="status" aria-live="polite">
        <Alert variant="success">{state.message}</Alert>
        <p className="text-center text-sm text-muted">
          Didn&apos;t receive the email? Check your spam folder.
        </p>
        <div className="text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-foreground hover:underline"
          >
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" aria-label="Signup form">
      {state?.message && !state.errors && (
        <Alert variant="error" role="alert">
          {state.message}
        </Alert>
      )}
      <Input
        id="email"
        name="email"
        type="email"
        label="Email"
        placeholder="you@example.com"
        autoComplete="email"
        required
        error={state?.errors?.email?.[0]}
      />
      <Input
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder="Min. 6 characters"
        autoComplete="new-password"
        required
        error={state?.errors?.password?.[0]}
      />
      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending ? (
          <>
            <Spinner className="h-4 w-4" aria-label="Creating account" />
            <span>Creating account...</span>
          </>
        ) : (
          'Create account'
        )}
      </Button>
      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-foreground hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
