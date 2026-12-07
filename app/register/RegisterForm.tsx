"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import { callApi, saveSession } from "@/lib/api";
import { AuthResponse } from "@/lib/types";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    // POST /api/v1/register  ->  { user: {...}, token: "1|abc..." }
    const res = await callApi<AuthResponse>("POST", "/api/v1/register", {
      name: name,
      email: email,
      password: password,
      password_confirmation: passwordConfirmation, // Laravel's "confirmed" rule checks this
    });

    if (res.ok) {
      saveSession(res.data.user, res.data.token);
      router.push("/dashboard");
    } else {
      setError(res.error);
      setLoading(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name" value={name} onChange={setName} />
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        <Field label="Password (min 8 characters)" type="password" value={password} onChange={setPassword} />
        <Field label="Confirm password" type="password" value={passwordConfirmation} onChange={setPasswordConfirmation} />

        <ErrorBox message={error} />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-orange-600 py-2 font-semibold text-white hover:bg-orange-700 disabled:bg-slate-400"
        >
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="text-orange-600 underline">
          Log in
        </Link>
      </p>
    </Card>
  );
}

// One label + input. Used 4 times above.
function Field(props: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{props.label}</label>
      <input
        type={props.type || "text"}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        required
        className="w-full rounded border border-slate-300 px-3 py-2"
      />
    </div>
  );
}
