import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import { FAQ, HOURS } from "@/lib/clinic";
import { Reveal } from "./Reveal";

export const Arrow = ({ className = "s-arrow" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10h13M11 5l5 5-5 5" />
  </svg>
);

/** A hand-brushed apricot circle drawn once around a word. Use at most once or twice. */
export function Brushed({ children }: { children: React.ReactNode }) {
  return (
    <span className="s-brush">
      {children}
      <svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M24 46C8 26 50 7 108 7c56 0 90 14 86 36-5 24-54 31-108 29C40 70 6 58 12 34c3-13 22-22 48-26" />
      </svg>
    </span>
  );
}

/**
 * A licensed stock photo (sources in docs/photo-credits.md, public list at /photo-credits) in full colour with no overlay, used as a placeholder.
 * The caller sizes it (aspect ratio or absolute fill) in `className`. The footer says the photos are stock.
 */
export function Photo({ className = "", alt, reveal = true, ...image }: Omit<ImageProps, "fill"> & { className?: string; reveal?: boolean }) {
  return (
    <div className={`s-duo ${className}`} data-imgreveal={reveal ? "" : undefined}>
      <Image fill alt={alt} {...image} style={{ objectFit: "cover", ...image.style }} />
    </div>
  );
}

/**
 * A placeholder portrait for a sample doctor: a licensed stock photo (a model, not the doctor) in an arched frame,
 * in full colour on a sage tone (the tone shows if the photo has transparent or off-white edges). The caption stays visible.
 */
export function PortraitPhoto({ src, alt, tone = "#d0d3b4", className = "", caption = "Sample photo" }: { src: string; alt: string; tone?: string; className?: string; caption?: string }) {
  return (
    <figure className={`text-center ${className}`}>
      <div className="s-portrait relative mx-auto aspect-[3/4] w-full overflow-hidden rounded-t-[999px] rounded-b-2xl border-4" style={{ background: tone, borderColor: tone }} data-imgreveal="" data-kind="scale">
        <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 352px, 240px" className="object-cover object-top" />
      </div>
      <figcaption className="s-ui mx-auto mt-3 max-w-xs text-balance !text-[0.9375rem] text-[var(--s-muted)]">{caption}</figcaption>
    </figure>
  );
}

/** Heading block that opens most inner pages: a very large title, then a plain line. */
export function PageHead({ title, children, className = "" }: { title: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <header className={`wrap pb-10 pt-12 sm:pb-14 sm:pt-20 ${className}`}>
      <h1 className="s-h-orange max-w-5xl">{title}</h1>
      {children && <p className="s-lead mt-6 sm:mt-8">{children}</p>}
    </header>
  );
}

/** Opening hours as a ruled list. */
export function HoursList({ className = "" }: { className?: string }) {
  return (
    <dl className={`s-hours ${className}`}>
      {HOURS.map(([days, time]) => (
        <div key={days}>
          <dt>{days}</dt>
          <dd>{time}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FaqList({ items = FAQ }: { items?: readonly (readonly [string, string])[] }) {
  return (
    <div className="s-faq">
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 py-4">
            <h3 className="!text-[1.1875rem] !font-medium sm:!text-[1.375rem]">{question}</h3>
            <span className="grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-current">
              <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
                <path d="M4 10h12" />
                <path className="s-plus-v" d="M10 4v12" />
              </svg>
            </span>
          </summary>
          <p className="max-w-prose pb-6 pr-14 text-[var(--s-muted)]">{answer}</p>
        </details>
      ))}
    </div>
  );
}

/** The close of the home and patient guide pages: a full-width orange panel, one big line, two pills, and the two doors. */
export function CtaBand() {
  return (
    <section className="s-orange" aria-labelledby="cta">
      <div className="wrap grid items-center gap-10 !py-16 sm:!py-24 lg:grid-cols-[1.5fr_0.5fr]">
        <Reveal className="flex flex-col gap-8">
          <h2 id="cta" className="max-w-3xl">New patient? Visit the front desk and we will set up your account.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="s-pill s-pill--solid">Hours and address <Arrow /></Link>
            <Link href="/login" className="s-pill s-pill--ghost">Patient login</Link>
          </div>
        </Reveal>
        <svg viewBox="52 32 152 184" aria-hidden="true" className="mx-auto hidden h-56 w-auto lg:block">
          <path d="M52 216V80a48 48 0 0 1 96 0v136z" fill="#2d261b" />
          <path d="M124 216V140a40 40 0 0 1 80 0v76z" fill="#f7f8f2" />
        </svg>
      </div>
    </section>
  );
}

/** A quieter close for pages that do not need the orange band: a heading and a couple of pills on sage. */
export function PageEnd({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="s-tint" aria-labelledby="page-end">
      <div className="wrap flex flex-col gap-8 py-14 sm:py-20 lg:flex-row lg:items-center lg:justify-between">
        <h2 id="page-end" className="max-w-2xl !text-[clamp(1.75rem,1.2rem+2vw,3rem)]">{title}</h2>
        <div className="flex shrink-0 flex-wrap gap-3">{children}</div>
      </div>
    </section>
  );
}

/** A timeline of pill tabs, each with a small round photo, joined by a line on wide screens. */
export function PillRail({ items, label }: { items: readonly (readonly [string, string, string, string])[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className="s-rail">
        {items.map(([href, text, src, pos]) => (
          <li key={href + text} className="max-lg:flex-none lg:flex lg:flex-1">
            <a href={href} className="s-pill s-pill--tab w-full justify-start lg:justify-center">
              <span className="s-thumb s-duo" aria-hidden="true">
                <Image src={src} alt="" fill sizes="36px" style={{ objectFit: "cover", objectPosition: pos }} />
              </span>
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
