import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { logout } from "@/app/dashboard/actions";

export default async function Navbar() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();


  let profile = null;

if (user) {
  const { data } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  profile = data;
}


  return (
    <nav>

          {profile && (
      <p>
        Welcome, {profile.full_name}! 👋
      </p>
    )}
      <Link href="/">Home</Link>{" | "}

      <Link href="/dashboard">Dashboard</Link>{" | "}

      <Link href="/students">Students</Link>{" | "}

      <Link href="/profiles">Profile</Link>

      {profile?.role === "admin" && (
        <>
          {" | "}
          <Link href="/admin">
            Admin
          </Link>
        </>
      )}

      {user && (
        <>
          {" | "}

          <form
            action={logout}
            style={{ display: "inline" }}
          >
            <button type="submit">
              Logout
            </button>
          </form>
        </>
      )}
    </nav>
  );
}