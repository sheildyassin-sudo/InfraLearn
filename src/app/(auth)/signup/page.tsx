import Image from "next/image";
import { SignupForm } from "@/components/auth/signup-form";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export default function SignupPage() {
  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex flex-col items-center gap-3">
          <Image
            src="/branding/infralearn-icon.png"
            alt="InfraLearn"
            width={64}
            height={64}
            className="h-16 w-16"
            priority
          />
          <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            InfraLearn
          </span>
        </Link>
        <h1 className="mt-4 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Start learning digital infrastructure today
        </p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <SignupForm />
        </CardContent>
      </Card>
    </div>
  );
}
