import { createClient } from '@/lib/supabase/server';
import { SectionHeader } from '@/components/ui/section-header';
import { EmptyState } from '@/components/ui/empty-state';
import { CourseCardLink } from '@/components/courses/course-card-link';
import { PageFadeIn, PageStagger, StaggerItem } from '@/motion/wrappers';

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimated_duration_minutes: number | null;
  thumbnail_url: string | null;
}

export default async function CoursesPage() {
  const supabase = await createClient();

  // Fetch published courses
  const { data: courses, error } = await supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Error fetching courses:', error?.message, error?.details, error?.hint, error?.code, error);
  }

  const courseList: Course[] = courses || [];

  return (
    <PageFadeIn className="space-y-8">
      <SectionHeader
        title="Courses"
        description="Explore and enroll in infrastructure courses"
      />

      {courseList.length === 0 ? (
        <EmptyState
          title="No courses available"
          description="Check back later for new courses"
        />
      ) : (
        <PageStagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
          {courseList.map((course) => (
            <StaggerItem key={course.id}>
              <CourseCardLink
                id={course.id}
                title={course.title}
                description={course.description}
                difficulty={course.difficulty}
                estimated_duration_minutes={course.estimated_duration_minutes}
                thumbnail_url={course.thumbnail_url}
              />
            </StaggerItem>
          ))}
        </PageStagger>
      )}
    </PageFadeIn>
  );
}
