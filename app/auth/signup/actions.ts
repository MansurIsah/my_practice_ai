"use server";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

export type SignupState = {
  success: boolean;
  message: string;
};

export async function signup(
  prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

    const { data, error } = await supabase.auth.signUp({
    email,
    password,
   });

    if (!data.user) {
    return {
      success: false,
      message: "Failed to create user.",
    };
   }
  
    const { error: profileError } = await supabase
  .from("profiles")
  .insert({
    id: data.user.id,
    full_name: "",
    username: "",
    avatar_url: "",
    bio: "",
  });

  
  if (profileError) {
    return {
      success: false,
      message: profileError.message,
    };
  }

  redirect("/auth/login");
}