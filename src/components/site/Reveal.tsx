"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Lets content in as it scrolls into view. It rests visible (server render, no JS,
 * reduced motion); only items still below the fold are hidden after hydration.
 * `from` picks the direction, `delay` is in seconds.
 */
export function Reveal({ children, className = "", from = "up", delay = 0, distance = 40 }: {
  children: ReactNode;
  className?: string;
  from?: "up" | "left" | "right";
  delay?: number;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.dataset.reveal = "hidden";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.reveal = "shown";
        io.disconnect();
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style = {
    "--d": `${delay}s`,
    "--dx": from === "left" ? `-${distance}px` : from === "right" ? `${distance}px` : "0px",
    "--dy": from === "up" ? `${distance}px` : "0px",
  } as CSSProperties;

  return (
    <div ref={ref} data-reveal="shown" style={style} className={className}>
      {children}
    </div>
  );
}
