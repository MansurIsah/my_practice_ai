import Link from "next/link";
import LoginForm from "./loginForm";

export default function LoginPage() {
  return (
    <main>
      <h1>Login</h1>

      <LoginForm />

      <br />

      <p>
        Don't have an account?{" "}
        <Link href="/auth/signup">
          Sign up
        </Link>
      </p>
    </main>
  );
}