import { createClient } from '@/lib/supabase/server';
import { SidebarWrapper } from '@/components/layout/sidebar-wrapper';
import { Navbar } from '@/components/layout/navbar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let displayName: string | null = null;
  let avatarUrl: string | null = null;
  let courses: { id: string; title: string; description: string }[] = [];

  if (user) {
    const { data: profile } = await supabase
      .from('users')
      .select('full_name, username, avatar_url')
      .eq('id', user.id)
      .maybeSingle();

    const fullName = profile?.full_name ?? null;
    avatarUrl = profile?.avatar_url ?? null;
    const userName = profile?.username ?? null;
    displayName = fullName ?? userName ?? user.email?.split('@')[0] ?? null;

    const { data: publishedCourses } = await supabase
      .from('courses')
      .select('id, title, description')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(10);

    courses = publishedCourses || [];
  }

  return (
    <div className="flex h-screen">
      <SidebarWrapper userName={displayName} userAvatar={avatarUrl} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar userName={displayName} userAvatar={avatarUrl} courses={courses} />
        <main
          className="flex-1 overflow-y-auto bg-surface p-4 lg:p-6"
          role="main"
          aria-label="Main content"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
