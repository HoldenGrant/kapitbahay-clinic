import type { Metadata } from "next";
import Link from "next/link";
import { DoorsMark } from "@/components/site/art";
import { siteFontClass } from "@/components/site/fonts";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className={`site ${siteFontClass} flex flex-1 flex-col`}>
      <SiteHeader />
      <main id="main" className="wrap grid flex-1 items-center gap-10 py-14 sm:py-24 md:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-6">
          <h1 className="s-h-orange">This door is shut.</h1>
          <p className="s-lead">We could not find that page. The address may be wrong, or the page may have moved.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="s-pill s-pill--solid">Go to the home page</Link>
            <Link href="/contact" className="s-pill s-pill--ghost">Contact the clinic</Link>
          </div>
        </div>
        <DoorsMark className="mx-auto h-56 w-auto sm:h-72" />
      </main>
      <SiteFooter />
    </div>
  );
}
