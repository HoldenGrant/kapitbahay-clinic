import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { BareHeader } from "@/components/Shell";
import { requireRole } from "@/lib/auth";
import { CONTACT, CONTACT_NOTE } from "@/lib/clinic";
import { must } from "@/lib/db";
import { day } from "@/lib/format";
import { isUuid } from "@/lib/validate";

export const metadata: Metadata = { title: "Prescription" };

export default async function Prescription({ params }: PageProps<"/prescriptions/[id]">) {
  const viewer = await requireRole("patient", "staff", "doctor");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  // Row security returns nothing for someone else's prescription.
  const p = must(
    await viewer.supabase.from("prescriptions")
      .select("patient_id, medication, dosage, instructions, created_at, doctor:profiles!doctor_id(full_name), patient:patients!patient_id(patient_no, date_of_birth, profile:profiles!patients_id_fkey(full_name))")
      .eq("id", id)
      .maybeSingle(),
  ) as unknown as null | {
    patient_id: string; medication: string; dosage: string; instructions: string; created_at: string;
    doctor: { full_name: string } | null;
    patient: { patient_no: string; date_of_birth: string; profile: { full_name: string } };
  };
  if (!p) notFound();
  return (
    <>
    <BareHeader />
    <main id="main" className="wrap max-w-2xl flex-1 space-y-4 py-8">
      <div className="no-print flex justify-between gap-3">
        <Link className="btn btn-quiet" href={viewer.role === "patient" ? "/portal/prescriptions" : `/staff/patients/${p.patient_id}`}>Back</Link>
        <PrintButton />
      </div>
      <article className="a-sheet space-y-4">
        <header className="border-b-2 border-ink pb-3">
          <h1>Kapitbahay Clinic</h1>
          <p>{CONTACT.address} · {CONTACT.phone}</p>
          <p className="text-xs">{CONTACT_NOTE}</p>
        </header>
        <p>
          <strong>Patient:</strong> {p.patient.profile.full_name} ({p.patient.patient_no}), born {day(p.patient.date_of_birth)}
          <br />
          <strong>Date:</strong> {day(p.created_at)}
        </p>
        <h2>Rx: {p.medication}</h2>
        <p><strong>Dosage:</strong> {p.dosage}</p>
        <p className="whitespace-pre-wrap"><strong>Instructions:</strong> {p.instructions}</p>
        <p className="pt-10">{p.doctor?.full_name ?? "Prescribing doctor: name unavailable"}<br />Signature and license number: ______________________</p>
      </article>
    </main>
    </>
  );
}
