import type { Metadata } from "next";
import Link from "next/link";
import { DoorsMark } from "@/components/site/art";
import { Arrow, PageEnd, Photo } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";

export const metadata: Metadata = {
  title: "About",
  description: "What Kapitbahay Clinic, a sample family clinic in Cebu City, is about.",
};

const VALUES = [
  ["Time to explain", "Bring your questions. A visit should leave you knowing what happens next."],
  ["The whole family", "Children, adults and seniors are welcome at the same clinic."],
  ["Your record, open to you", "What the clinic writes down about your visits is there for you to read in the portal."],
  ["Plain dealing", "Bills are listed in your account, so you can see what has been paid and what has not."],
];

export default function About() {
  return (
    <>
      <header className="wrap grid items-center gap-10 pb-14 pt-12 sm:pt-20 lg:grid-cols-[1.4fr_0.6fr] lg:gap-14 lg:pb-24">
        <div>
          <h1 className="s-h-orange !text-[clamp(2.5rem,1rem+5vw,5.25rem)]">A neighbourhood clinic for the whole family.</h1>
          <p className="s-lead mt-8">Kapitbahay Clinic offers consultations, laboratory requests, follow-up care and medical certificates in Cebu City.</p>
        </div>
        <Photo
          src="/photos/waiting.jpg"
          alt="Two olive green armchairs, a side table and a potted plant in a softly lit waiting area"
          sizes="(min-width: 1024px) 40vw, 100vw"
          loading="eager"
          className="mx-auto aspect-[3/4] w-full max-w-md rounded-t-[999px] rounded-b-[2rem] lg:max-w-none"
          style={{ objectPosition: "42% 60%" }}
        />
      </header>

      <section className="s-tint" aria-labelledby="doors">
        <div className="wrap grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[0.6fr_1.4fr] lg:gap-20">
          <Reveal from="left"><DoorsMark className="mx-auto h-64 w-auto sm:h-80" /></Reveal>
          <Reveal className="space-y-5 text-xl leading-relaxed">
            <h2 id="doors">Two doors, always open.</h2>
            <p>Our sign is two arched doors: a tall one in forest green and a shorter one in apricot, standing side by side. One is for the clinic, one is for you.</p>
            <p>It is how we want a visit to feel: you walk in, someone has time for you, and the door is still open when you leave with questions.</p>
            <p className="text-sm text-[var(--s-muted)]">This is a demonstration clinic. The story and the people on this site are samples.</p>
          </Reveal>
        </div>
      </section>

      <section className="s-dark" aria-labelledby="values">
        <div className="wrap grid gap-12 py-16 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="space-y-8">
            <h2 id="values">What we aim for.</h2>
            <Photo
              src="/photos/stock/family-walking-sunset.jpg"
              alt="A family walking together along a sunlit path"
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="hidden aspect-[4/3] lg:block"
              style={{ objectPosition: "60% 50%" }}
            />
          </div>
          <ul className="s-rows self-start">
            {VALUES.map(([title, text], i) => (
              <li key={title} className="!border-[rgb(247_248_242/0.3)] py-8 first:pt-8">
                <Reveal delay={i * 0.06}>
                  <h3 className="!text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)]">{title}</h3>
                  <p className="s-soft mt-3 max-w-xl">{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <PageEnd title="Come and meet the doctors, or see how a visit goes.">
        <Link href="/doctors" className="s-pill s-pill--solid">Our doctors <Arrow /></Link>
        <Link href="/services" className="s-pill s-pill--ghost">Our services</Link>
      </PageEnd>
    </>
  );
}
