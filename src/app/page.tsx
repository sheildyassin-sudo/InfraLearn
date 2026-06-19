import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/branding/infralearn-icon.png"
            alt="InfraLearn"
            width={36}
            height={36}
            className="h-9 w-9"
            priority
          />
          <span className="text-xl font-bold tracking-tight text-foreground">
            InfraLearn
          </span>
        </Link>
        <nav className="flex gap-3">
          <Link
            href="/login"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
          >
            Sign up
          </Link>
        </nav>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Learn Digital Infrastructure
        </h1>
        <p className="max-w-lg text-lg text-muted">
          Master computer networking, cloud infrastructure, and digital systems
          through interactive courses, quizzes, and flashcards.
        </p>
        <div className="flex gap-4">
          <Link
            href="/signup"
            className="rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
          >
            Get started free
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-surface"
          >
            Log in
          </Link>
        </div>
      </main>
    </div>
  );
}
