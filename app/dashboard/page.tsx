import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { logout } from "./actions";


export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <main>
      <h1>Dashboard</h1>

      <p>Welcome!</p>

      <p>Email: {user.email}</p>

      <p>User ID: {user.id}</p>

      <br />

      <form action={logout}>
        <button type="submit">
          Logout
        </button>
      </form>
    </main>
  );
}
