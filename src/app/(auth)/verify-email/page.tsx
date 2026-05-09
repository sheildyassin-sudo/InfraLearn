import { Alert } from "@/components/ui/alert";
import Link from "next/link";

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-sm space-y-4 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Verify your email
        </h1>
        <Alert variant="info">
          You need to verify your email address before accessing the platform.
          Check your inbox for the verification link.
        </Alert>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Already verified?{" "}
          <Link
            href="/login"
            className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
          >
            Try logging in
          </Link>
        </p>
      </div>
    </div>
  );
}
