import Link from "next/link";

// File-based routing: each link points to a folder inside app/
//   /       -> app/page.tsx
//   /login  -> app/login/page.tsx
//   /book   -> app/book/page.tsx
//   /rush   -> app/rush/page.tsx
const links = [
  { href: "/", label: "Progress" },
  { href: "/login", label: "Login" },
  { href: "/book", label: "Book Tatkal" },
  { href: "/rush", label: "Mini Rush" },
];

export default function Navbar() {
  return (
    <header className="bg-slate-900 text-white">
      <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-6 px-4 py-4">
        <Link href="/" className="text-xl font-bold text-orange-400">
          TatkalSim
        </Link>
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="text-sm text-slate-300 hover:text-white">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
