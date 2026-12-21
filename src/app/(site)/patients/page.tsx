import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, CtaBand, FaqList, PageHead, Photo, PillRail } from "@/components/site/blocks";
import { PortalPreview } from "@/components/site/PortalPreview";
import { Reveal } from "@/components/site/Reveal";

export const metadata: Metadata = {
  title: "Patient guide",
  description: "How to register, request an appointment, prepare for a visit and use the patient portal.",
};

const JUMPS = [
  ["#register", "Registering", "/photos/stock/waiting-area.jpg", "30% 60%"],
  ["#prepare", "Preparing", "/photos/stock/elderly-patient-family-doctor.jpg", "50% 40%"],
  ["#portal", "The portal", "/photos/stock/smiling-patient-closeup.jpg", "50% 30%"],
  ["#faq", "Questions", "/photos/stock/grandmother-grandchild-philippines.jpg", "50% 15%"],
] as const;
const STEPS = [
  ["Register at the front desk", "New patients register in person and get a temporary password. There is no online sign-up."],
  ["Make the account yours", "Log in with the temporary password, then choose your own."],
  ["Request your visit", "Open Appointments, choose a date and time, and say why you are coming. It stays pending until the clinic approves or declines it, and you can cancel while it is pending."],
];
const PREPARE = [
  "A valid ID.",
  "Your medicines, or a list of them with the amounts you take.",
  "Earlier lab results, records or referral letters.",
  "A few notes on what you feel and when it started.",
  "For a child, a parent or guardian and any vaccination record.",
];
const PORTAL = [
  ["Profile", "Your details as the clinic has them."],
  ["Appointments", "Request a visit and follow its status."],
  ["Visits", "Past visits with the complaint, diagnosis and notes."],
  ["Lab results", "Files the clinic has uploaded, ready to download."],
  ["Prescriptions", "Each one has a printable copy."],
  ["Bills", "What is unpaid and what has been paid. Payment is not taken online."],
];

export default function Patients() {
  return (
    <>
      <PageHead title="Before, during and after your visit.">Registering, getting ready for a visit, and finding your records afterwards.</PageHead>

      <div className="wrap"><PillRail label="On this page" items={JUMPS} /></div>

      <section id="register" className="wrap grid scroll-mt-6 gap-10 py-16 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20" aria-labelledby="register-title">
        <h2 id="register-title" className="s-h-orange lg:sticky lg:top-8 lg:self-start">New here? Three steps.</h2>
        <ol className="s-steps gap-10">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="s-step">
              <span className="s-dot" aria-hidden="true">{i + 1}</span>
              <Reveal delay={0.05}>
                <h3 className="pt-1.5">{title}</h3>
                <p className="mt-2 max-w-xl text-[var(--s-muted)]">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section id="prepare" className="s-tint scroll-mt-6" aria-labelledby="prepare-title">
        <div className="wrap grid gap-10 py-16 sm:py-28 lg:grid-cols-2 lg:gap-20">
          <Reveal className="space-y-6">
            <h2 id="prepare-title">Preparing for a visit.</h2>
            <p className="s-lead">If you were asked to fast or prepare for a test, follow the instructions the clinic gave you.</p>
            <p className="rounded-[1.5rem] bg-[var(--s-paper)] p-5 font-semibold text-[#7a3715]">In an emergency, do not wait for an appointment. Go to the nearest hospital or call 911.</p>
            <Photo src="/photos/stock/pharmacist.jpg" alt="A pharmacist reads a medicine bottle in front of shelves" sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] rounded-[1.5rem]" style={{ objectPosition: "50% 40%" }} />
          </Reveal>
          <Reveal delay={0.1}>
            <ul>
              {PREPARE.map((item) => (
                <li key={item} className="flex gap-4 border-b border-[#d0d3b4] py-4 first:pt-0 last:border-b-0">
                  <svg viewBox="0 0 24 24" className="mt-0.5 size-6 shrink-0 text-[var(--s-forest)]" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" strokeWidth="1.5" /><path d="M7.5 12.5l3 3 6-7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="portal" className="s-dark scroll-mt-6" aria-labelledby="portal-title">
        <div className="wrap py-16 sm:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal from="left" className="space-y-5">
              <h2 id="portal-title">Using the portal.</h2>
              <p className="s-lead">After you log in, you will find these sections.</p>
              <p><Link href="/login" className="s-pill s-pill--accent">Patient login <Arrow /></Link></p>
            </Reveal>
            <Reveal from="right"><PortalPreview className="mx-auto w-full max-w-sm" /></Reveal>
          </div>
          <dl className="mt-16 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {PORTAL.map(([name, text]) => (
              <div key={name} className="border-t border-[rgb(247_248_242/0.3)] py-6">
                <dt className="font-[family-name:var(--font-head)] text-2xl font-semibold tracking-tight">{name}</dt>
                <dd className="s-soft mt-2">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="faq" className="wrap grid scroll-mt-6 gap-10 py-16 sm:py-28 lg:grid-cols-[0.8fr_1.4fr] lg:gap-20" aria-labelledby="faq-title">
        <h2 id="faq-title" className="lg:sticky lg:top-8 lg:self-start">Common questions.</h2>
        <FaqList />
      </section>
      <CtaBand />
    </>
  );
}
