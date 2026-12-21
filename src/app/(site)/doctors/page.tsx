import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, PageHead, PortraitPhoto } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";
import { DOCTORS } from "@/lib/clinic";

// Placeholder portraits: stock photos of models, not these (sample) doctors. Captions say so.
const PORTRAITS = [
  { src: "/photos/stock/doctor-portrait-3.jpg", alt: "A smiling young doctor in a white coat holding a folder (stock photo model)", tone: "#d0d3b4" },
  { src: "/photos/stock/doctor-portrait-2.jpg", alt: "A doctor with arms crossed and a stethoscope around his neck (stock photo model)", tone: "#babd8d" },
  { src: "/photos/stock/doctor-portrait-1.jpg", alt: "An older doctor in a white coat with a stethoscope (stock photo model)", tone: "#d0d3b4" },
] as const;

export const metadata: Metadata = {
  title: "Doctors",
  description: "The sample doctors of Kapitbahay Clinic: family medicine, internal medicine and pediatrics.",
};

export default function Doctors() {
  return (
    <>
      <PageHead title="Who you will sit down with.">
        Family medicine, internal medicine and pediatrics. These are sample names for demonstration, not real doctors.
      </PageHead>

      <ul className="wrap">
        {DOCTORS.map((d, i) => (
          <li key={d.name} className="border-t-[1.5px] border-[var(--s-ink)] py-12 sm:py-16">
            <Reveal className={`grid items-center gap-8 md:gap-14 lg:gap-20 ${i % 2 ? "md:grid-cols-[1fr_17rem] lg:grid-cols-[1fr_22rem] md:[&>figure]:order-2" : "md:grid-cols-[17rem_1fr] lg:grid-cols-[22rem_1fr]"}`}>
              <PortraitPhoto {...PORTRAITS[i]} caption="Sample photo (stock model, not a real doctor of this clinic)" className="mx-auto w-48 md:w-full md:max-w-xs" />
              <div>
                <h2 className="!text-[clamp(2rem,1.2rem+3vw,3.75rem)]">{d.name}</h2>
                <p className="s-ui mt-2 text-lg font-semibold text-[var(--s-forest)]">{d.field}</p>
                <p className="mt-5 max-w-xl text-xl leading-relaxed">{d.about}</p>
                <h3 className="s-ui !font-[family-name:var(--font-inter)] mt-8 !text-base !font-semibold">Come in for</h3>
                <ul className="mt-3 flex flex-wrap gap-2.5">
                  {d.seeFor.map((item) => <li key={item} className="s-ui rounded-full bg-[var(--s-sage)] px-4 py-2 text-[0.9375rem]">{item}</li>)}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>

      <section className="s-dark mt-8" aria-labelledby="pick">
        <div className="wrap flex flex-col gap-8 py-16 sm:py-24 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="pick">Want a particular doctor?</h2>
            <p className="s-lead mt-5">Write their name in the reason for your appointment request. The clinic will confirm what is possible.</p>
          </div>
          <Link href="/login" className="s-pill s-pill--accent shrink-0">Patient login <Arrow /></Link>
        </div>
      </section>
    </>
  );
}
