import Image from 'next/image';
import { CourseCard } from './course-card';
import { EmptyState } from '@/components/ui/empty-state';
import type { Course, UserCourseProgress } from '@/types/lms';

interface CourseGridProps {
  courses: (Course & { progress?: UserCourseProgress })[];
  emptyMessage?: string;
  className?: string;
}

export function CourseGrid({
  courses,
  emptyMessage = "You haven't enrolled in any courses yet",
  className,
}: CourseGridProps) {
  if (courses.length === 0) {
    return (
      <EmptyState
        icon={<Image src="/branding/infralearn-icon.png" alt="" width={24} height={24} className="h-6 w-6 opacity-40" />}
        title="No courses found"
        description={emptyMessage}
      />
    );
  }

  return (
    <div
      className={cn(
        'grid gap-5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3',
        className
      )}
    >
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          course={course}
          progress={course.progress}
        />
      ))}
    </div>
  );
}

import { cn } from '@/lib/utils/cn';
