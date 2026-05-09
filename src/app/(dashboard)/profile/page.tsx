import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/profile-form";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, username, bio, country, gender, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <ProfileForm
      userId={user.id}
      email={user.email ?? ""}
      initialFullName={profile?.full_name ?? ""}
      initialUsername={profile?.username ?? ""}
      initialBio={profile?.bio ?? ""}
      initialCountry={profile?.country ?? ""}
      initialGender={profile?.gender ?? ""}
      avatarUrl={profile?.avatar_url ?? null}
      verified={!!user.email_confirmed_at}
      createdAt={user.created_at ?? ""}
      lastSignIn={user.last_sign_in_at ?? null}
    />
  );
}
