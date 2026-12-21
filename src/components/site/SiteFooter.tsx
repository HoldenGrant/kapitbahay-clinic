import Link from "next/link";
import { Logo } from "@/components/Logo";
import { CONTACT, CONTACT_NOTE, HOURS, PAGES } from "@/lib/clinic";

const Go = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 10h11M11 5l5 5-5 5" />
  </svg>
);

const LISTS: [string, readonly (readonly [string, string])[]][] = [
  ["Clinic", PAGES.slice(0, 4)],
  ["Patients", [...PAGES.slice(4), ["/login", "Patient login"], ["/privacy", "Privacy notice"]]],
];

/** Sage footer: contact and hours, link rows, a giant wordmark and oversized cropped doors. */
export function SiteFooter() {
  return (
    <footer className="s-footer no-print" data-foot="">
      <div className="s-foot-top wrap grid gap-12 pb-10 pt-14 text-[0.9375rem] sm:pt-20 lg:grid-cols-[1.2fr_0.9fr_0.9fr_1.1fr]">
        <div className="space-y-5">
          <Logo />
          <address className="space-y-1 not-italic">
            <p>{CONTACT.address}</p>
            <p>{CONTACT.phone}</p>
            <p>{CONTACT.email}</p>
            <p className="pt-1 text-sm text-[var(--s-muted)]">{CONTACT_NOTE}</p>
          </address>
          <p className="max-w-xs font-semibold text-[#7a3715]">In an emergency, go to the nearest hospital or call 911.</p>
        </div>
        {LISTS.map(([title, links]) => (
          <nav key={title} aria-label={`Footer: ${title}`}>
            <h2 className="mb-3 !text-xl">{title}</h2>
            <ul>
              {links.map(([href, label], i) => (
                <li key={href}><Link href={href} className="s-flink" style={{ "--i": i } as React.CSSProperties}><span className="s-flabel">{label}</span><Go /></Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="mb-3 !text-xl">Clinic hours</h2>
          <dl>
            {HOURS.map(([days, time]) => (
              <div key={days} className="border-t border-[var(--s-ink)] py-3 last:border-b">
                <dt className="text-[var(--s-muted)]">{days}</dt>
                <dd className="font-semibold">{time}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="pb-4 pt-6 sm:pt-10">
        {/* the Two Doors sit above the wordmark, at the right, so they never overprint it */}
        <div className="wrap flex justify-end !pb-0">
          <svg viewBox="52 32 152 184" aria-hidden="true" className="s-footer-doors">
            <path d="M52 216V80a48 48 0 0 1 96 0v136z" fill="#eb6424" />
            <path d="M124 216V140a40 40 0 0 1 80 0v76z" fill="#524935" />
          </svg>
        </div>
        <p className="s-wordmark wrap" aria-hidden="true">
          {["Kapitbahay", "Clinic"].map((word, i) => (
            <span key={word}>
              <span className="s-wm-mask"><span className="s-wm-in" style={{ "--i": i } as React.CSSProperties}>{word}</span></span>
              {i === 0 ? " " : null}
            </span>
          ))}
        </p>
      </div>
      <div className="wrap border-t border-[var(--s-ink)] py-5 text-sm text-[var(--s-muted)]">
        <p className="max-w-3xl text-sm">Demo site. The clinic, people, hours and contact details are samples, not a real medical service. The photos are stock images used as placeholders until the clinic has its own.</p>
        <Link href="/photo-credits" className="mt-1 inline-flex min-h-11 items-center underline">Photo credits</Link>
      </div>
    </footer>
  );
}
