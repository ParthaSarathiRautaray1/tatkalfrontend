import Link from "next/link";
import Card from "./Card";

// Shown instead of a page when nobody is logged in.
export default function LoginRequired() {
  return (
    <Card title="Please log in">
      <p className="mb-4 text-slate-600">You need to be logged in to see this page.</p>
      <div className="flex gap-3">
        <Link href="/login" className="rounded bg-orange-600 px-4 py-2 font-medium text-white hover:bg-orange-700">
          Login
        </Link>
        <Link href="/register" className="rounded border border-slate-300 px-4 py-2 font-medium hover:bg-slate-50">
          Create an account
        </Link>
      </div>
    </Card>
  );
}