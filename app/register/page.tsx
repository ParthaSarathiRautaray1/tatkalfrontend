import RegisterForm from "./RegisterForm";

// /register
export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-bold">Create an account</h1>
      <RegisterForm />
    </div>
  );
}
