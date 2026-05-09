import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let fullName: string | null = null;
  let avatarUrl: string | null = null;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, avatar_url")
      .eq("id", user.id)
      .maybeSingle();

    fullName = profile?.full_name ?? null;
    avatarUrl = profile?.avatar_url ?? null;
  }

  const displayName = fullName ?? user?.email?.split("@")[0] ?? null;

  return (
    <div className="flex h-screen">
      <Sidebar userName={displayName} userAvatar={avatarUrl} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar userName={displayName} userAvatar={avatarUrl} />
        <main className="flex-1 overflow-y-auto bg-zinc-50 p-4 dark:bg-zinc-950 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
