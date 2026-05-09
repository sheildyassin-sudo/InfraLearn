import { createClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Clock,
  ArrowRight,
  GraduationCap,
  Network,
  Shield,
  Sparkles,
} from "lucide-react";

const quickActions = [
  {
    label: "Networking 101",
    description: "Start with the fundamentals",
    href: "/courses",
    icon: Network,
  },
  {
    label: "Cloud Essentials",
    description: "Learn cloud infrastructure",
    href: "/courses",
    icon: GraduationCap,
  },
  {
    label: "Security Basics",
    description: "Protect your systems",
    href: "/courses",
    icon: Shield,
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const firstName = user?.email?.split("@")[0] ?? "there";

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Welcome back, {firstName}
        </h1>
        <p className="text-sm text-muted">
          Here&apos;s an overview of your learning progress
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted uppercase tracking-wider">
                  Enrolled
                </p>
                <p className="text-2xl font-bold text-foreground tabular-nums">
                  0
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-subtle">
                <BookOpen className="h-5 w-5 text-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted uppercase tracking-wider">
                  Completed
                </p>
                <p className="text-2xl font-bold text-foreground tabular-nums">
                  0
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted uppercase tracking-wider">
                  Streak
                </p>
                <p className="text-2xl font-bold text-foreground tabular-nums">
                  0
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <Flame className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted uppercase tracking-wider">
                  Time Learned
                </p>
                <p className="text-2xl font-bold text-foreground tabular-nums">
                  0h
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-subtle">
                <Clock className="h-5 w-5 text-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <SectionHeader
            title="Getting Started"
            description="Kick off your learning journey"
          />

          <Card className="border-dashed border-2 border-border">
            <CardContent className="flex flex-col items-center py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface mb-4">
                <Sparkles className="h-7 w-7 text-muted" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                You haven&apos;t enrolled in any courses yet
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Explore our catalog to find courses on networking, cloud
                infrastructure, security, and more.
              </p>
              <Link href="/courses">
                <Button
                  className="mt-5"
                  icon={<ArrowRight className="h-4 w-4" />}
                >
                  Browse courses
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <SectionHeader
            title="Quick Actions"
            description="Jump right in"
          />

          <div className="space-y-3">
            {quickActions.map((action) => (
              <Link key={action.label} href={action.href}>
                <Card className="transition-all duration-150 hover:border-border hover:shadow-md cursor-pointer group">
                  <CardContent className="flex items-center gap-3 py-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface">
                      <action.icon className="h-4 w-4 text-muted group-hover:text-foreground transition-colors" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">
                        {action.label}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {action.description}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-medium text-muted uppercase tracking-wider">
              Overall Progress
            </h3>
            <Card>
              <CardContent className="space-y-4 pt-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Courses completed</span>
                    <span className="font-medium text-foreground tabular-nums">
                      0 / 0
                    </span>
                  </div>
                  <Progress value={0} size="md" variant="accent" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Lessons completed</span>
                    <span className="font-medium text-foreground tabular-nums">
                      0 / 0
                    </span>
                  </div>
                  <Progress value={0} size="md" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
