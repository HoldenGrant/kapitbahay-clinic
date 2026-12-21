import Link from "next/link";

/** `onDark` uses the reversed colours (paper door, paper text) for a dark bar. */
export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link href="/" className={`flex min-h-11 items-center gap-2.5 font-display text-xl leading-none sm:text-2xl no-underline ${onDark ? "text-[#f7f8f2]" : ""}`}>
      {/* Two Doors: a tall forest door with a shorter apricot door in front */}
      <svg viewBox="52 32 152 184" className="h-8 w-auto shrink-0" aria-hidden="true">
        <path d="M52 216V80a48 48 0 0 1 96 0v136z" fill={onDark ? "#f7f8f2" : "#333e26"} />
        <path d="M124 216V140a40 40 0 0 1 80 0v76z" fill="#e9a15a" />
      </svg>
      Kapitbahay Clinic
    </Link>
  );
}
