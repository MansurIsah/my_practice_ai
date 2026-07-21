import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

async function updateStudent(id: string, formData: FormData) {
  "use server";

  const supabase = await createClient();

  const name = formData.get("name") as string;
  const age = Number(formData.get("age"));
  const department = formData.get("department") as string;

  const { error } = await supabase
    .from("students")
    .update({
      name,
      age,
      department,
    })
    .eq("id", id);

  if (error) {
    console.error("Update Error:", error);
    return;
  }

  redirect("/students");
}

export default async function EditStudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Next.js 15: params is asynchronous
  const { id } = await params;

  const supabase = await createClient();

  const { data: student, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !student) {
    return <p>Student not found.</p>;
  }

  return (
    <main style={{ padding: "20px" }}>
      <h1>Edit Student</h1>

      <form action={updateStudent.bind(null, id)}>
        <div style={{ marginBottom: "15px" }}>
          <label>Name</label>
          <br />
          <input
            type="text"
            name="name"
            defaultValue={student.name}
            required
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Age</label>
          <br />
          <input
            type="number"
            name="age"
            defaultValue={student.age}
            required
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Department</label>
          <br />
          <input
            type="text"
            name="department"
            defaultValue={student.department}
            required
          />
        </div>

        <button type="submit">Update Student</button>
      </form>
    </main>
  );
}