"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Card from "@/components/Card";
import ErrorBox from "@/components/ErrorBox";
import { callApi, saveSession } from "@/lib/api";
import { AuthResponse } from "@/lib/types";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    // POST /api/v1/login  ->  { user: {...}, token: "1|abc..." }
    const res = await callApi<AuthResponse>("POST", "/api/v1/login", { email: email, password: password });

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
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </div>

        <ErrorBox message={error} />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-orange-600 py-2 font-semibold text-white hover:bg-orange-700 disabled:bg-slate-400"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        New here?{" "}
        <Link href="/register" className="text-orange-600 underline">
          Create an account
        </Link>
      </p>
      <p className="mt-2 text-center text-xs text-slate-500">
        Seeded test users also work: user1@tatkal.test / password
      </p>
    </Card>
  );
}
