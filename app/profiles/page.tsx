import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const avatarUrl = profile?.avatar_url
    ? supabase.storage
        .from("avatars")
        .getPublicUrl(profile.avatar_url).data.publicUrl
    : null;

  return (
    <main>
      <h1>Edit Profile</h1>

      <ProfileForm
        profile={profile}
        avatarUrl={avatarUrl}
      />
    </main>
  );
}