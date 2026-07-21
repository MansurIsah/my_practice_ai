"use client";

import { useActionState } from "react";
import { signup, type SignupState } from "./actions";

const initialState: SignupState = {
  success: false,
  message: "",
};

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(
    signup,
    initialState
  );

  return (
    <main>
      <h1>Create Account</h1>

      <form action={formAction}>
        <div>
          <label htmlFor="email">Email</label>
          <br />
          <input
            id="email"
            name="email"
            type="email"
            required
          />
        </div>

        <br />

        <div>
          <label htmlFor="password">Password</label>
          <br />
          <input
            id="password"
            name="password"
            type="password"
            required
          />
        </div>

        <br />

        <button
          type="submit"
          disabled={isPending}
        >
          {isPending ? "Creating..." : "Sign Up"}
        </button>

        <br />
        <br />

        {state.message && (
          <p>{state.message}</p>
        )}
      </form>
    </main>
  );
}