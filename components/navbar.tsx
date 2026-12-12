"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", n: "01", label: "Templates" },
  { href: "/dashboard", n: "02", label: "Dashboard" },
  { href: "/tags", n: "03", label: "Tags" },
];

export function Navbar() {
  const pathname = usePathname(); 

  return (
    <header className="flex items-stretch justify-between border-b-2 border-foreground">
      <Link href="/" className="px-12 py-4 font-display text-xl font-bold">
        KitHub
      </Link>
      <nav className="flex">
        {links.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-2 px-6 text-sm ${active ? "bg-signal" : ""}`}
            >
                <span className="text-[11px]">{l.n}</span>
                {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}