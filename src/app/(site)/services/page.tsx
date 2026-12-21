import type { Metadata } from "next";
import { Arrow, PageEnd, PageHead, Photo } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";
import { SERVICES } from "@/lib/clinic";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Services",
  description: "Consultations, laboratory requests, chronic care and medical certificates, and what to expect from each.",
};

const STEP = ["First", "Then", "Finally"];

// Placeholder stock photos for the sections that have no picture of their own (the first has the banner above).
const PHOTOS: Record<string, { src: string; alt: string; pos: string } | undefined> = {
  laboratory: { src: "/photos/stock/pharmacist.jpg", alt: "A pharmacist reads a medicine bottle in front of shelves", pos: "50% 40%" },
  "chronic-care": { src: "/photos/stock/nurse-blood-pressure.jpg", alt: "A nurse takes an older man's blood pressure as he looks on", pos: "50% 40%" },
  certificates: { src: "/photos/stock/stethoscope-closeup.jpg", alt: "Hands holding a stethoscope against a white coat", pos: "50% 50%" },
};

export default function Services() {
  return (
    <>
      <PageHead title="What each visit usually involves.">Ask the front desk about fees before your visit.</PageHead>
      <div>
        <Reveal>
        <Photo
          src="/photos/stock/doctor-with-family.jpg"
          alt="A doctor consulting a mother and her child at a desk"
          sizes="(min-width: 1152px) 1104px, 100vw"
          loading="eager"
          className="s-zoom aspect-[4/3] sm:aspect-[21/8]"
          style={{ objectPosition: "50% 40%" }}
        />
        </Reveal>
        <nav aria-label="Services on this page" className="wrap mt-8 flex flex-wrap gap-3">
          {SERVICES.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="s-pill s-pill--tab">{s.name}</a>
          ))}
        </nav>
      </div>

      <div className="wrap mt-16 sm:mt-24">
        {SERVICES.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="grid scroll-mt-6 gap-8 border-t-[1.5px] border-[var(--s-ink)] py-12 sm:py-16 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
            <Reveal className="lg:sticky lg:top-8 lg:self-start">
              <h2 id={`${s.id}-title`}>{s.name}</h2>
              <p className="s-lead mt-5">{s.summary}</p>
              {PHOTOS[s.id] && (
                <Photo src={PHOTOS[s.id]!.src} alt={PHOTOS[s.id]!.alt} sizes="(min-width: 1024px) 40vw, 100vw" className="mt-8 aspect-[4/3] max-w-xl rounded-[1.5rem]" style={{ objectPosition: PHOTOS[s.id]!.pos }} />
              )}
            </Reveal>
            <Reveal delay={0.08} className="space-y-6">
              <ol className="s-steps s-steps--words">
                {s.expect.map((step, i) => (
                  <li key={step} className="s-step">
                    <span className="s-dot">{STEP[i]}</span>
                    <p className="pt-1.5">{step}</p>
                  </li>
                ))}
              </ol>
              <p className="rounded-[1.5rem] bg-[var(--s-sage)] p-5"><strong className="s-ui font-semibold">Bring:</strong> {s.bring}</p>
            </Reveal>
          </section>
        ))}
        <div className="border-t-[1.5px] border-[var(--s-ink)]" />
      </div>

      <div className="mt-16 sm:mt-24" />
      <PageEnd title="Already a patient? Request your visit in the portal.">
        <Link href="/login" className="s-pill s-pill--solid">Patient login <Arrow /></Link>
        <Link href="/patients" className="s-pill s-pill--ghost">New here? Read the guide</Link>
      </PageEnd>
    </>
  );
}
