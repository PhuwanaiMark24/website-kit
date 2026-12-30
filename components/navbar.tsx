"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/brand";

const links = [
  { href: "/", n: "01", label: "Sheets" },
  { href: "/dashboard", n: "02", label: "Dashboard" },
  { href: "/tags", n: "03", label: "Tags" },
];

export function Navbar() {
  const pathname = usePathname(); 

  return (
    <header className="flex items-stretch justify-between border-b-2 border-foreground">
      <Link href="/" className="px-4 py-4 font-display text-xl font-bold md:px-12">
        {BRAND.name}
      </Link>
      <nav className="flex">
        {links.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-2 px-3 text-sm md:px-6 ${active ? "bg-signal" : ""}`}
            >
                <span className="hidden text-[11px] sm:inline">{l.n}</span>
                {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}