import LoginForm from "./LoginForm";

// /login
export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-bold">Log in</h1>
      <LoginForm />
    </div>
  );
}
