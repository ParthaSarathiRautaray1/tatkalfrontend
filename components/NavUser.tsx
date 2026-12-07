"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { callApi, clearSession, getUser } from "@/lib/api";

// Right side of the navbar: "Login / Register" or "Hi Asha · Logout".
export default function NavUser() {
  use(browser()); // render only in the browser, because we read localStorage below

  // usePathname() makes this component render again every time the URL changes,
  // so after login sends you to /dashboard, getUser() below sees the new user.
  usePathname();
  const router = useRouter();
  const [loggedOut, setLoggedOut] = useState(false);

  const user = loggedOut ? null : getUser();

  async function handleLogout() {
    await callApi("POST", "/api/v1/logout"); // backend deletes this token
    clearSession(); // browser forgets the token
    setLoggedOut(true); // re-render the navbar now
    router.push("/login");
  }

  if (!user) {
    return (
      <div className="flex gap-4 text-sm">
        <Link href="/login" className="text-slate-300 hover:text-white">
          Login
        </Link>
        <Link href="/register" className="rounded bg-orange-600 px-3 py-1 font-medium hover:bg-orange-700">
          Register
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <span className="text-slate-300">Hi, {user.name}</span>
      <button onClick={handleLogout} className="rounded border border-slate-600 px-3 py-1 hover:bg-slate-800">
        Logout
      </button>
    </div>
  );
}
