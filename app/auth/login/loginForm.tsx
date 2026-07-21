"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {
  success: false,
  message: "",
};

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    login,
    initialState
  );

  return (
    <form action={formAction}>
      <div>
        <label>Email</label>
        <br />
        <input
          type="email"
          name="email"
          required
        />
      </div>

      <br />

      <div>
        <label>Password</label>
        <br />
        <input
          type="password"
          name="password"
          required
        />
      </div>

      <br />

      <button
        type="submit"
        disabled={isPending}
      >
        {isPending ? "Logging in..." : "Login"}
      </button>

      <br />
      <br />

      {state.message && (
        <p>{state.message}</p>
      )}
    </form>
  );
}