import type { Metadata } from "next";
import Link from "next/link";
import { LocationSketch } from "@/components/site/art";
import { Arrow, HoursList, PageHead, Photo } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";
import { CONTACT, CONTACT_NOTE } from "@/lib/clinic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Clinic hours and sample contact details for Kapitbahay Clinic.",
};

export default function Contact() {
  return (
    <>
      <PageHead title="Find us and our hours.">{CONTACT_NOTE}</PageHead>

      <div className="wrap grid gap-12 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:pb-24">
        <Reveal>
          <dl className="grid gap-3">
            {[["Address", CONTACT.address], ["Phone", CONTACT.phone], ["Email", CONTACT.email]].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-[var(--s-cream)] p-6 sm:p-8">
                <dt className="s-ui text-sm font-semibold text-[var(--s-muted)]">{label}</dt>
                <dd className="mt-2 break-words font-[family-name:var(--font-head)] text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)] font-medium leading-tight tracking-tight">{value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Reveal delay={0.1}><LocationSketch /></Reveal>
      </div>

      <div className="wrap pb-16 lg:pb-24">
        <Photo src="/photos/stock/smiling-patient-2.jpg" alt="A smiling woman in a beige shirt in soft daylight" sizes="100vw" className="aspect-[4/3] rounded-[1.5rem] sm:aspect-[21/8]" style={{ objectPosition: "50% 30%" }} />
      </div>

      <section className="s-orange" aria-labelledby="hours">
        <div className="wrap grid gap-10 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <h2 id="hours">Clinic hours.</h2>
          <div>
            <HoursList className="s-hours--big" />
            <p className="s-ui mt-4 text-sm font-medium">Philippine time.</p>
            <p className="mt-8 max-w-lg rounded-lg bg-[var(--s-paper)] p-5 font-semibold text-[#7a3715]">In an emergency, go to the nearest hospital or call 911.</p>
          </div>
        </div>
      </section>

      <section className="wrap py-16 sm:py-24" aria-labelledby="visit">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="visit" className="s-h-orange max-w-3xl">Already registered? Request your visit in the portal.</h2>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/login" className="s-pill s-pill--solid">Patient login <Arrow /></Link>
            <Link href="/patients" className="s-pill s-pill--ghost">Read the patient guide</Link>
          </div>
        </div>
      </section>
    </>
  );
}
