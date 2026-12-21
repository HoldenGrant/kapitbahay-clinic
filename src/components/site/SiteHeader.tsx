"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { HOURS_SHORT, PAGES } from "@/lib/clinic";

/** A deep forest bar: the logo, the pages as pills, and the patient login. */
export function SiteHeader() {
  const path = usePathname();
  // Remember which page the menu was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const close = () => setOpenOn(null);

  return (
    <header
      className="site-header s-dark s-bar no-print relative z-30"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        close();
        document.getElementById("menu-button")?.focus();
      }}
    >
      <div className="s-bar-top max-lg:hidden">
        <div className="wrap flex items-center justify-between gap-4 py-0.5">
          <p className="!text-[0.8125rem] text-[#d0d3b4]">Open {HOURS_SHORT}. Philippine time.</p>
          <div className="flex items-center gap-1">
            <Link href="/contact" className="s-nav-link !text-[0.8125rem]">Contact the clinic</Link>
            <Link href="/privacy" className="s-nav-link !text-[0.8125rem]">Privacy</Link>
          </div>
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center gap-x-2 py-2.5">
        <Logo onDark />
        <button
          id="menu-button"
          type="button"
          className="s-pill s-pill--ghost ml-auto cursor-pointer !border-[rgb(247_248_242/0.5)] lg:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpenOn(open ? null : path)}
        >
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={open ? "M5 5l10 10M15 5L5 15" : "M3 6h14M3 10h14M3 14h14"} />
          </svg>
          Menu
        </button>
        <nav
          id="site-menu"
          aria-label="Main"
          className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 pb-4 pt-3 lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:gap-0.5 lg:p-0 lg:pl-4`}
        >
          {PAGES.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              aria-current={path === href ? "page" : undefined}
              className={`s-nav-link max-lg:min-h-12 max-lg:text-lg ${href === "/" ? "lg:hidden" : ""}`}
            >
              {label}
            </Link>
          ))}
          <Link href="/login" onClick={close} aria-current={path === "/login" ? "page" : undefined} className="s-pill s-pill--login max-lg:mt-3 lg:ml-auto">
            Patient login
          </Link>
        </nav>
      </div>
    </header>
  );
}
