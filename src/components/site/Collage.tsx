"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

// Desktop with motion allowed: the scene is pinned and scroll-linked. Everywhere else (phones, reduced motion, no JS) it is a plain block.
const QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
// Travel windows (fractions of the scene scroll) for the left, middle and right panels: they overlap a little, so the rise reads as one continuous, one-by-one motion.
const WINDOWS = [[0, 0.4], [0.25, 0.65], [0.5, 0.9]] as const;
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/**
 * A tall scroll scene. A sticky full-viewport stage holds a darkened grayscale stethoscope photo and a staggered headline;
 * three tall photo panels start below the stage edge and slide up one by one (left, then centre, then right) into one row.
 * Progress is scroll-linked: one passive, rAF-throttled listener writes --e1..3 (each panel's travel) and --c1..3
 * (grey to colour, finishing as that panel docks), all 0 to 1 and eased, on the section; the panels only transform and filter. The section rests docked (--e: 1), so it is complete without JS or with reduced motion.
 */
export function PinnedScene({ backdrop, head, foot, children, label }: { backdrop?: ReactNode; head: ReactNode; foot: ReactNode; children: ReactNode; label: string }) {
  const ref = useRef<HTMLElement>(null);
  const pinned = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !pinned) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / span));
      const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
      WINDOWS.forEach(([a, b], i) => {
        const t = (p - a) / (b - a); // each panel rises in its own window of the travel
        el.style.setProperty(`--e${i + 1}`, String(ease(t)));
        el.style.setProperty(`--c${i + 1}`, String(ease(t))); // grey to colour finishes as the panel docks
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      for (let i = 1; i <= 3; i++) { el.style.removeProperty(`--e${i}`); el.style.removeProperty(`--c${i}`); }
    };
  }, [pinned]);

  return (
    <section ref={ref} className="s-scene" data-pinned={pinned ? "" : undefined} aria-label={label}>
      <div className="s-stage">
        <div className="s-stage-bg" aria-hidden="true">{backdrop}</div>
        <div className="s-stage-text">
          {head}
          <div className="s-stage-foot">{foot}</div>
        </div>
        <ul className="s-panels3">{children}</ul>
      </div>
    </section>
  );
}
