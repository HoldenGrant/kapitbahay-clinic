import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { addBill, addPrescription, addVisit, uploadLabResult } from "@/app/actions/staff";
import { ActionForm } from "@/components/ActionForm";
import { BillList, LabList, PrescriptionList, VisitList } from "@/components/records";
import { Shell } from "@/components/Shell";
import { Area, Field } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { must } from "@/lib/db";
import { day, today } from "@/lib/format";
import { isUuid } from "@/lib/validate";

export const metadata: Metadata = { title: "Patient record" };

function Add({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="card a-add">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold">
        {label}
        <svg viewBox="0 0 20 20" className="a-chev size-5 shrink-0" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 8l5 5 5-5" />
        </svg>
      </summary>
      <div className="mt-3 max-w-2xl">{children}</div>
    </details>
  );
}

export default async function Patient({ params }: PageProps<"/staff/patients/[id]">) {
  const viewer = await requireRole("staff", "doctor");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const p = must(
    await viewer.supabase.from("patients")
      .select("patient_no, email, date_of_birth, sex, phone, address, profile:profiles!patients_id_fkey(full_name)")
      .eq("id", id)
      .maybeSingle(),
  ) as unknown as null | {
    patient_no: string; email: string; date_of_birth: string; sex: string;
    phone: string | null; address: string | null; profile: { full_name: string };
  };
  if (!p) notFound();
  const db = viewer.supabase;
  const doctor = viewer.role === "doctor";

  return (
    <Shell viewer={viewer} title={p.profile.full_name}>
      <p className="panel px-5 py-4 sm:px-6">
        <span className="font-semibold">{p.patient_no} · born {day(p.date_of_birth)} · {p.sex}</span>
        <br />
        {p.email} · {p.phone ?? "no phone"} · {p.address ?? "no address"}
      </p>
      <nav aria-label="Record sections" className="flex flex-wrap gap-2">
        {[["visits", "Visits"], ["prescriptions", "Prescriptions"], ["labs", "Lab results"], ["bills", "Bills"]].map(([anchor, label]) => (
          <a key={anchor} href={`#${anchor}`} className="btn btn-quiet">{label}</a>
        ))}
      </nav>

      <section id="visits" className="scroll-mt-4 space-y-3">
        <h2>Visits</h2>
        {doctor && (
          <Add label="Add visit">
            <ActionForm action={addVisit.bind(null, id)}>
              <Field label="Visit date" name="visit_date" type="date" defaultValue={today()} max={today()} />
              <Area label="Complaint" name="complaint" maxLength={1000} />
              <Area label="Diagnosis" name="diagnosis" maxLength={1000} />
              <Area label="Notes (the patient can read these)" name="notes" required={false} maxLength={4000} />
              <button className="btn">Save visit</button>
            </ActionForm>
          </Add>
        )}
        <VisitList db={db} patientId={id} />
      </section>

      <section id="prescriptions" className="scroll-mt-4 space-y-3">
        <h2>Prescriptions</h2>
        {doctor && (
          <Add label="Add prescription">
            <ActionForm action={addPrescription.bind(null, id)}>
              <Field label="Medication" name="medication" maxLength={200} />
              <Field label="Dosage" name="dosage" maxLength={200} />
              <Area label="Instructions" name="instructions" maxLength={1000} />
              <button className="btn">Save prescription</button>
            </ActionForm>
          </Add>
        )}
        <PrescriptionList db={db} patientId={id} />
      </section>

      <section id="labs" className="scroll-mt-4 space-y-3">
        <h2>Lab results</h2>
        <Add label="Upload lab result">
          <ActionForm action={uploadLabResult.bind(null, id)}>
            <Field label="Title" name="title" minLength={2} maxLength={200} />
            <Field label="File (PDF, PNG or JPEG, up to 4 MB)" name="file" type="file" accept="application/pdf,image/png,image/jpeg" />
            <button className="btn">Upload</button>
          </ActionForm>
        </Add>
        <LabList db={db} patientId={id} />
      </section>

      <section id="bills" className="scroll-mt-4 space-y-3">
        <h2>Bills</h2>
        <Add label="Add bill">
          <ActionForm action={addBill.bind(null, id)}>
            <Field label="Description" name="description" minLength={2} maxLength={300} />
            <Field label="Amount in pesos" name="amount" type="number" min="0.01" max="9999999" step="0.01" inputMode="decimal" />
            <button className="btn">Add bill</button>
          </ActionForm>
        </Add>
        <BillList db={db} patientId={id} canMarkPaid />
      </section>
    </Shell>
  );
}
