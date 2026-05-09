import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Network,
  GraduationCap,
  Shield,
  Server,
  type LucideIcon,
} from "lucide-react";

interface Course {
  id: string;
  title: string;
  description: string;
  lessons: number;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  tags: string[];
  icon: LucideIcon;
  progress: number;
}

const placeholderCourses: Course[] = [
  {
    id: "1",
    title: "Computer Networking Fundamentals",
    description:
      "Master the basics of TCP/IP, DNS, HTTP, and modern network architecture from the ground up.",
    lessons: 12,
    duration: "6h 30m",
    level: "Beginner",
    tags: ["TCP/IP", "DNS", "HTTP"],
    icon: Network,
    progress: 0,
  },
  {
    id: "2",
    title: "Cloud Infrastructure Essentials",
    description:
      "Understand cloud computing models, virtualization, containerization, and modern deployment strategies.",
    lessons: 10,
    duration: "5h 15m",
    level: "Intermediate",
    tags: ["AWS", "Docker", "Kubernetes"],
    icon: Server,
    progress: 0,
  },
  {
    id: "3",
    title: "Security & Encryption",
    description:
      "Explore TLS, public key cryptography, and secure communication protocols used in production systems.",
    lessons: 8,
    duration: "4h 00m",
    level: "Intermediate",
    tags: ["TLS", "PKI", "Encryption"],
    icon: Shield,
    progress: 0,
  },
  {
    id: "4",
    title: "Advanced Network Design",
    description:
      "Design scalable, resilient networks with BGP, OSPF, Anycast routing, and load balancing strategies.",
    lessons: 14,
    duration: "8h 00m",
    level: "Advanced",
    tags: ["BGP", "OSPF", "Load Balancing"],
    icon: GraduationCap,
    progress: 0,
  },
];

const levelVariant = {
  Beginner: "success" as const,
  Intermediate: "warning" as const,
  Advanced: "error" as const,
};

export default function CoursesPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <SectionHeader
        title="Courses"
        description="Explore and enroll in infrastructure courses"
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {placeholderCourses.map((course) => (
          <Link key={course.id} href={`/courses/${course.id}`} className="group">
            <Card className="h-full transition-all duration-150 hover:shadow-md hover:border-border group-hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between w-full">
                  <Badge variant={levelVariant[course.level]}>
                    {course.level}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted">
                    <Clock className="h-3 w-3" />
                    {course.duration}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface">
                    <course.icon className="h-5 w-5 text-muted" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-foreground leading-snug">
                      {course.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-muted leading-relaxed line-clamp-2">
                      {course.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {course.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-md bg-surface px-1.5 py-0.5 text-[11px] font-medium text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <BookOpen className="h-3 w-3" />
                  <span>
                    {course.lessons} lesson{course.lessons !== 1 ? "s" : ""}
                  </span>
                </div>
              </CardContent>

              <CardFooter className="justify-between">
                {course.progress > 0 ? (
                  <div className="w-full space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">Progress</span>
                      <span className="font-medium text-foreground tabular-nums">
                        {course.progress}%
                      </span>
                    </div>
                    <Progress
                      value={course.progress}
                      size="sm"
                      variant="accent"
                    />
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted group-hover:text-foreground transition-colors">
                    View course
                    <ArrowRight className="h-3 w-3" />
                  </span>
                )}
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
