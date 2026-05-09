"use client";

import { useActionState } from "react";
import { signup } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);

  if (state?.success) {
    return (
      <div className="space-y-4">
        <Alert variant="success">
          {state.message}
        </Alert>
        <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
          Didn&apos;t receive the email? Check your spam folder.
        </p>
        <div className="text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-100"
          >
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {state?.message && !state.errors && (
        <Alert variant="error">{state.message}</Alert>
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
        {pending ? <Spinner className="mx-auto h-4 w-4" /> : "Create account"}
      </Button>
      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
