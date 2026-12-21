import Image from "next/image";
import Link from "next/link";
import { Neighbourhood } from "@/components/site/art";
import { Arrow, Brushed, CtaBand, FaqList, HoursList, Photo, PortraitPhoto } from "@/components/site/blocks";
import { PinnedScene } from "@/components/site/Collage";
import { PortalPreview } from "@/components/site/PortalPreview";
import { Reveal } from "@/components/site/Reveal";
import { VisitTabs } from "@/components/site/VisitTabs";
import { DOCTORS, FAQ, HOURS_SHORT, REASONS, SERVICES } from "@/lib/clinic";

// Placeholder portraits: stock photos of models (not these doctors), each captioned "Sample photo".
const PORTRAITS = [
  { src: "/photos/stock/doctor-portrait-3.jpg", alt: "A smiling young doctor in a white coat holding a folder (stock photo model)", tone: "#d0d3b4" },
  { src: "/photos/stock/doctor-portrait-2.jpg", alt: "A doctor with arms crossed and a stethoscope around his neck (stock photo model)", tone: "#babd8d" },
  { src: "/photos/stock/doctor-portrait-1.jpg", alt: "An older doctor in a white coat with a stethoscope (stock photo model)", tone: "#d0d3b4" },
] as const;

const PANELS = [
  { src: "/photos/stock/nurse-blood-pressure.jpg", alt: "A nurse takes an older man's blood pressure as he looks on", pos: "50% 40%", cap: "Care that comes to you" },
  { src: "/photos/stock/pediatric-checkup.jpg", alt: "A doctor in gloves checks a girl's arm in a bright room", pos: "45% 50%", cap: "Gentle with every age" },
  { src: "/photos/stock/grandmother-grandchild-philippines.jpg", alt: "A smiling grandmother in a blue polka-dot top carries her laughing toddler grandchild outdoors", pos: "50% 30%", cap: "Close to home" },
];

export default function Home() {
  return (
    <>
      <section className="s-orange s-dots relative isolate overflow-hidden" aria-labelledby="hero">
        <div className="wrap grid items-end gap-10 pt-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-6 lg:pt-10">
          <div className="pb-4 lg:pb-14">
            <h1 id="hero" className="s-rise max-w-[14ch]" style={{ fontSize: "clamp(3.25rem, 0.8rem + 8vw, min(7rem, 13svh))" }}>
              Unhurried care, close to <Brushed>home</Brushed>.
            </h1>
            <div className="s-rise mt-6 flex max-w-xl flex-col gap-5 sm:mt-8" style={{ "--d": "0.25s" } as React.CSSProperties}>
              <p className="s-lead !text-[var(--s-ink)]">Register at the front desk for a temporary password. Your visits, lab results, prescriptions and bills are then in one private place. There is no online sign-up.</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                <Link href="/patients" className="s-pill s-pill--solid">How to become a patient <Arrow /></Link>
                <Link href="/login" className="s-ui inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-4">Already registered? Log in</Link>
              </div>
              <p className="s-ui text-sm font-medium lg:hidden">Open {HOURS_SHORT}. Philippine time.</p>
            </div>
          </div>
          <Photo
            src="/photos/stock/doctor-hero-unsplash-portrait.jpg"
            alt="A doctor in a white coat with a stethoscope, wearing a face mask, arms crossed in front of a red wall"
            sizes="(min-width: 1024px) 34rem, 82vw"
            loading="eager"
            fetchPriority="high"
            className="s-hero-zoom s-rise mx-auto aspect-[3/4] w-[min(82%,30rem)] rounded-t-[999px] [--z:1.4] lg:mr-[2vw] lg:w-full lg:max-w-[min(34rem,calc((100svh-11rem)*0.73))] lg:aspect-[3/4.1]"
            style={{ objectPosition: "50% 30%", "--d": "0.15s" } as React.CSSProperties}
          />
        </div>
      </section>

      <section className="wrap py-14 sm:py-24" aria-labelledby="intro">
        <Reveal>
          <h2 id="intro" className="max-w-5xl !text-[clamp(2rem,1rem+3.6vw,4.25rem)] !leading-[1.08]">
            Kapitbahay means neighbour. We are a family clinic in Cebu City where nobody is rushed out of the room.
          </h2>
        </Reveal>
        <div className="mt-10 grid items-end gap-10 sm:mt-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <p className="s-h-orange font-[family-name:var(--font-head)] whitespace-nowrap !text-[clamp(2.25rem,1.4rem+2.6vw,3.75rem)] font-semibold leading-none tracking-tight">Maayong adlaw.</p>
            <p className="s-ui mt-2 text-base text-[var(--s-muted)]">That is &ldquo;good day&rdquo; in Cebuano.</p>
            <p className="mt-6 max-w-md text-[var(--s-muted)]">A kapitbahay is the one next door, who knows your name and asks after your mother. We would like the clinic to feel like that door down the lane.</p>
          </Reveal>
          <Reveal delay={0.1}><Neighbourhood className="s-street" /></Reveal>
        </div>
        <div className="mt-12 sm:mt-16">
          <h3 className="s-ui !font-[family-name:var(--font-inter)] !text-base !font-semibold">What brings you in?</h3>
          <ul className="mt-4 flex flex-wrap gap-3">
            {REASONS.map((r) => (
              <li key={r.label}><Link href={r.href} className="s-pill s-pill--tab">{r.label}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      <PinnedScene
        label="Inside the clinic"
        backdrop={<Image src="/photos/stock/stethoscope-closeup.jpg" alt="" fill sizes="(max-width: 1023px) 1800px, 100vw" />}
        head={
          <h2 className="s-stage-title">
            <span>Care that takes</span>
            <span>its time.</span>
          </h2>
        }
        foot={
          <>
            <Link href="/patients">Register at the front desk <Arrow /></Link>
            <p>Seen by a doctor</p>
            <p>Records in your portal after your visit</p>
          </>
        }
      >
        {PANELS.map((p) => (
          <li key={p.src}>
            <Photo src={p.src} alt={p.alt} sizes="(min-width: 1024px) 34vw, 100vw" reveal={false} className="s-mono absolute inset-0" style={{ objectPosition: p.pos }} />
            <p className="s-cap">{p.cap}</p>
          </li>
        ))}
      </PinnedScene>

      <section className="wrap py-16 sm:py-28" aria-labelledby="visit">
        <h2 id="visit" className="mb-8 max-w-3xl">Your visit, step by step.</h2>
        <VisitTabs />
      </section>

      <section className="py-16 sm:py-28" aria-labelledby="services">
        <div className="wrap">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="services" className="max-w-2xl">Four things we do well.</h2>
              <Link href="/services" className="s-pill s-pill--ghost">All services <Arrow /></Link>
            </div>
          </Reveal>
          <ul className="s-rows mt-10 sm:mt-14">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <Link href={`/services#${s.id}`} className="s-row">
                  <span className="grid gap-3 md:grid-cols-[1.1fr_1fr] md:items-baseline md:gap-10">
                    <span className="s-row-name">{s.name}</span>
                    <span className="max-w-md text-lg text-[var(--s-muted)]">{s.summary}</span>
                  </span>
                  <span className="s-row-go" aria-hidden="true"><Arrow className="size-7" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="s-dark" aria-labelledby="portal">
        <div className="wrap grid items-center gap-12 py-16 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <Reveal from="left">
            <h2 id="portal">One private place for your records.</h2>
            <p className="s-lead mt-6">After you register at the front desk, you can see your visits, lab results, prescriptions and bills, and request an appointment, from your phone.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="s-pill s-pill--accent">Patient login <Arrow /></Link>
              <Link href="/patients" className="s-pill s-pill--ghost">How the portal works</Link>
            </div>
          </Reveal>
          <Reveal from="right" delay={0.1}><PortalPreview className="mx-auto w-full max-w-md" /></Reveal>
        </div>
      </section>

      <section className="wrap py-16 sm:py-28" aria-labelledby="doctors">
        <Reveal>
          <h2 id="doctors" className="s-h-orange max-w-2xl">Three doctors, one front desk.</h2>
        </Reveal>
        <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4 lg:gap-8">
          {DOCTORS.map((d, i) => (
            <li key={d.name} className="text-center">
              <Reveal delay={i * 0.12}>
                <PortraitPhoto {...PORTRAITS[i]} className="mx-auto max-w-56" />
                <h3 className="mt-4">{d.name}</h3>
                <p className="s-ui mt-1 text-[var(--s-muted)]">{d.field}</p>
              </Reveal>
            </li>
          ))}
          <li className="mx-auto flex w-full max-w-56 items-start">
            <Link href="/doctors" className="s-circle-link s-portrait w-full">See all our doctors</Link>
          </li>
        </ul>
        <p className="mt-10 text-center text-[var(--s-muted)]">Sample names and stock photos of models, as placeholders until the clinic has its own photos.</p>
      </section>

      <section className="s-tint py-16 sm:py-28" aria-labelledby="faq">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.4fr] lg:gap-20">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <h2 id="faq">What people ask first.</h2>
            <p className="mt-6"><Link href="/patients#faq" className="s-pill s-pill--ghost">All questions <Arrow /></Link></p>
          </div>
          <FaqList items={FAQ.slice(0, 4)} />
        </div>
      </section>

      <section className="s-dark" aria-labelledby="hours">
        <div className="wrap grid gap-8 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <h2 id="hours">When we are here.</h2>
          <div>
            <HoursList className="s-hours--big" />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
