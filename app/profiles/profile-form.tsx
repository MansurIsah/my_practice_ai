"use client";

import { useActionState } from "react";
import { updateProfile, type ProfileState } from "./actions";

const initialState: ProfileState = {
  success: false,
  message: "",
};

export default function ProfileForm({
  profile,
  avatarUrl,
}: {
  profile: {
    full_name: string | null;
    username: string | null;
    bio: string | null;
  };
  avatarUrl: string | null;
}) {
  const [state, formAction, isPending] = useActionState(
    updateProfile,
    initialState
  );

  return (
    <form
      action={formAction}
      encType="multipart/form-data"
    >
      <div>
        <label>Profile Picture</label>
        <br />

        {avatarUrl && (
          <>
            <img
              src={avatarUrl}
              alt="Profile Avatar"
              width={120}
              height={120}
              style={{
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
            <br />
            <br />
          </>
        )}

        <input
          name="avatar"
          type="file"
          accept="image/*"
        />
      </div>

      <br />

      <div>
        <label>Full Name</label>
        <br />
        <input
          name="full_name"
          defaultValue={profile.full_name ?? ""}
        />
      </div>

      <br />

      <div>
        <label>Username</label>
        <br />
        <input
          name="username"
          defaultValue={profile.username ?? ""}
        />
      </div>

      <br />

      <div>
        <label>Bio</label>
        <br />
        <textarea
          name="bio"
          defaultValue={profile.bio ?? ""}
        />
      </div>

      <br />

      <button
        type="submit"
        disabled={isPending}
      >
        {isPending ? "Saving..." : "Save Profile"}
      </button>

      <br />
      <br />

      {state.message && (
        <p
          style={{
            color: state.success ? "green" : "red",
            fontWeight: "bold",
          }}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}