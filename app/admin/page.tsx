import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import StatCard from "@/app/components/statCard";
import Link from "next/link";

export default async function AdminPage() {
  const supabase = await createClient();

  // Check if user is logged in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Get the user's role
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

    const [
    { count: totalUsers },
    { count: studentCount },
    { count: adminCount },
    { data: recentStudents },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*", {
        count: "exact",
        head: true,
      }),

    supabase
      .from("students")
      .select("*", {
        count: "exact",
        head: true,
      }),

    supabase
      .from("profiles")
      .select("*", {
        count: "exact",
        head: true,
      })
      .eq("role", "admin"),

    supabase
      .from("students")
      .select("*")
      .order("created_at", {
        ascending: false,
      })
      .limit(5),
  ]);
  
  if (error || !profile) {
    redirect("/dashboard");
  }
  // Check if the user is an admin
  if (profile.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <main>
      <h1>🛡️ Admin Dashboard</h1>
      <p>Welcome, Administrator!</p>
      <StatCard title="Total Students" number={studentCount ?? 0} icon={<span>📚</span>} />
      <StatCard title="Total Admins" number={adminCount ?? 0} icon={<span>🛡️</span>} />
      <StatCard title="Total Users" number={totalUsers ?? 0} icon={<span>👥</span>} />
      <h2>Recent Students</h2>

      {recentStudents?.map((student) => (
        <div key={student.id}>
          <p>{student.name}</p>
          <p>{student.department}</p>
        </div>
      ))}

      <h2>Quick Actions</h2>

      <Link href="/students/new">
        Add Student
      </Link>

      <br />

      <Link href="/students">
        View Students
      </Link>

      <br />

      <Link href="/profiles">
        Edit Profile
      </Link>
    </main>
  );
}