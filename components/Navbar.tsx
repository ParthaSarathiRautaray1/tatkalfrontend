import Link from "next/link";
import { Suspense } from "react";
import NavUser from "./NavUser";

// File-based routing: each link points to a folder inside app/
//   /dashboard -> app/dashboard/page.tsx
//   /rush      -> app/rush/page.tsx
export default function Navbar() {
  return (
    <header className="bg-slate-900 text-white">
      <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-6 px-4 py-4">
        <Link href="/" className="text-xl font-bold text-orange-400">
          TatkalSim
        </Link>
        <Link href="/dashboard" className="text-sm text-slate-300 hover:text-white">
          Dashboard
        </Link>
        <Link href="/my-bookings" className="text-sm text-slate-300 hover:text-white">
          My bookings
        </Link>
        <Link href="/rush" className="text-sm text-slate-300 hover:text-white">
          Mini Rush
        </Link>
        <Link href="/audit" className="text-sm text-slate-300 hover:text-white">
          Audit
        </Link>

        {/* The right side needs localStorage, so it only renders in the browser */}
        <div className="ml-auto">
          <Suspense fallback={null}>
            <NavUser />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}
