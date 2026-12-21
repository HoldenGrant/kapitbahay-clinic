"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** The signed-in navigation; the page you are on is marked with aria-current. */
export function AppNav({ links }: { links: string[][] }) {
  const path = usePathname();
  // The longest link that matches the path wins, so a patient record counts as "Patients".
  const current = links
    .map(([href]) => href)
    .filter((href) => path === href || path.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
  return (
    <nav aria-label="Main" className="wrap flex flex-wrap gap-x-1 gap-y-0.5 pb-3">
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={href === current ? "page" : undefined} className="a-nav-link">
          {label}
        </Link>
      ))}
    </nav>
  );
}
