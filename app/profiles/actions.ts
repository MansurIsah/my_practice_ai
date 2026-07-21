"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export type ProfileState = {
  success: boolean;
  message: string;
};

export async function updateProfile(
  prevState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const full_name = formData.get("full_name") as string;
  const username = formData.get("username") as string;
  const bio = formData.get("bio") as string;
  const avatar = formData.get("avatar") as File;

  const extension = avatar.name.split(".").pop();

  const filePath = `${user.id}/avatar-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
  .from("avatars")
  .upload(filePath, avatar);

  if (uploadError) {
    return {
      success: false,
      message: uploadError.message,
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name,
      username,
      bio,
      avatar_url: filePath
    })
    .eq("id", user.id);

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: true,
    message: "Profile updated successfully!",
  };
}