'use client';

import { useActionState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { login } from '@/lib/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import Link from 'next/link';

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, action, pending] = useActionState(login, undefined);
  const redirectUrl = searchParams.get('redirect');

  useEffect(() => {
    if (state?.redirectTo) {
      router.push(state.redirectTo);
    }
  }, [state, router]);

  return (
    <form action={action} className="space-y-4" aria-label="Login form">
      {state?.message && !state.errors && !state.success && (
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
        placeholder="Enter your password"
        autoComplete="current-password"
        required
        error={state?.errors?.password?.[0]}
      />
      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending ? (
          <>
            <Spinner className="h-4 w-4" aria-label="Logging in" />
            <span>Logging in...</span>
          </>
        ) : (
          'Log in'
        )}
      </Button>
      <p className="text-center text-sm text-muted">
        Don&apos;t have an account?{' '}
        <Link
          href="/signup"
          className="font-medium text-foreground hover:underline"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={<div className="h-40" />}>
      <LoginFormInner />
    </Suspense>
  );
}
