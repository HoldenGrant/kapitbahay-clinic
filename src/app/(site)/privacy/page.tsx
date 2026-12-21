import type { Metadata } from "next";
import { PageHead } from "@/components/site/blocks";

export const metadata: Metadata = {
  title: "Privacy notice (draft)",
  description: "Draft privacy notice for Kapitbahay Clinic. Not yet legally reviewed.",
};

const SECTIONS = [
  ["Who we are", "Kapitbahay Clinic, [registered business name and address], is the personal information controller. Data Protection Officer: [name, email, phone]."],
  ["What we collect", "Your name, date of birth, sex, contact details and address; appointment requests; visit notes, diagnoses, prescriptions and laboratory results; and billing records. Health information is sensitive personal information under the law."],
  ["Why we use it", "To provide medical care, manage appointments, give you your records, bill for services and meet legal and professional record-keeping duties. Legal basis: [your consent, medical treatment, and/or legal obligation, to be confirmed by counsel]."],
  ["Who can see it", "Authorised clinic staff and doctors, on a need-to-know basis, and you. Our service providers store data for us under contract: [database and hosting providers, and the countries where data is stored]. We do not sell your information. We disclose it only with your consent or when the law requires."],
  ["How we protect it", "Individual accounts, role-based access, encrypted connections, private file storage and an audit trail of changes. No system is perfectly secure; we will notify you and the National Privacy Commission of a breach as the law requires."],
  ["How long we keep it", "[Retention period for medical and billing records, and how they are disposed of]."],
  ["Your rights", "You may be informed, object, access, correct, ask for erasure or blocking, receive a copy of your data, claim damages, and file a complaint with the National Privacy Commission (privacy.gov.ph). To exercise these rights, contact our Data Protection Officer."],
  ["Cookies", "We use only the cookie needed to keep you signed in."],
];

const slug = (title: string) => title.toLowerCase().replaceAll(" ", "-");

// A document: quiet, with a contents list that stays beside the text.
export default function Privacy() {
  return (
    <div className="pb-20 sm:pb-28">
      <PageHead title="Privacy notice.">How the clinic handles personal and health information.</PageHead>
      <div className="wrap">
        <p className="max-w-3xl rounded-[1.5rem] border-2 border-[#7a3715] bg-[var(--s-paper)] p-5 font-semibold text-[#7a3715]">
          DRAFT. Not legal advice. A qualified person must complete the bracketed parts and review this before the clinic handles real patient data.
        </p>
        <div className="mt-12 grid gap-10 lg:grid-cols-[0.7fr_2fr] lg:gap-20">
          <nav aria-label="Contents" className="lg:sticky lg:top-8 lg:self-start">
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
              {SECTIONS.map(([title]) => (
                <li key={title}><a href={`#${slug(title)}`} className="s-pill s-pill--tab">{title}</a></li>
              ))}
            </ul>
          </nav>
          <div className="max-w-2xl space-y-10">
            <p className="text-xl leading-relaxed">This notice explains how we handle your personal information under the Data Privacy Act of 2012 (Republic Act No. 10173) of the Philippines.</p>
            {SECTIONS.map(([title, body]) => (
              <section key={title} id={slug(title)} className="scroll-mt-8 border-t-[1.5px] border-[var(--s-ink)] pt-6">
                <h2 className="!text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)]">{title}</h2>
                <p className="mt-4 text-lg">{body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
