"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { z } from "zod";

export async function addStudent(
  previousState: string | null,
  formData: FormData
) {
  const supabase = await createClient();

  const name = formData.get("name") as string;
  const age = Number(formData.get("age"));
  const department = formData.get("department") as string;

  if (!name.trim()) {
    return "Name is required.";
  }

  if (age <= 0) {
    return "Age must be greater than 0.";
  }

  if (!department.trim()) {
    return "Department is required.";
  }

  const StudentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.number().positive("Age must be greater than 0"),
  department: z.string().min(1, "Department is required"),
  });

  const { error } = await supabase
    .from("students")
    .insert([
      {
        name,
        age,
        department,
      },
    ]);

  if (error) {
    console.error(error);
    return "Something went wrong while saving the student.";
  }

  redirect("/students");
}