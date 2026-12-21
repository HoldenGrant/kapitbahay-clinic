"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Footer entrance: the footer uses the same check (data-foot).
 * Photo reveal: a photo still below the fold when the page loads is hidden after hydration, then wiped in
 * from the bottom (clip-path) with a slow zoom-out once about 20% of it is in view. Photos rest fully visible
 * with no JS or with reduced motion. The wipe itself lives in globals.css, under no-preference.
 * A scroll check is used instead of IntersectionObserver because a fully clipped element never reports as visible.
 */
export function ImageReveals() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pending: HTMLElement[] = [];
    const key = (el: HTMLElement) => ("foot" in el.dataset ? "foot" : "imgreveal");
    let frame = 0;
    const check = () => {
      frame = 0;
      const h = window.innerHeight;
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < h - Math.min(r.height * 0.2, h * 0.3)) {
          el.dataset[key(el)] = "shown";
          return false;
        }
        return true;
      });
      if (!pending.length) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    const start = requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>("[data-imgreveal], [data-foot]").forEach((el) => {
        if (el.dataset.foot === "shown") return; // footer entrance plays once per page load
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        el.dataset[key(el)] = "hidden";
        pending.push(el);
      });
      if (pending.length) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
      }
    });
    return () => {
      cancelAnimationFrame(start);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      // leave nothing hidden when the page changes
      pending.forEach((el) => { el.dataset[key(el)] = "shown"; });
    };
  }, [path]);
  return null;
}
