// Record lists shared by the patient portal and the staff patient page.
import Link from "next/link";
import { markPaid } from "@/app/actions/staff";
import { day, peso } from "@/lib/format";
import { must } from "@/lib/db";
import type { getViewer } from "@/lib/auth";
import { ActionForm } from "./ActionForm";
import { Badge, List } from "./ui";

type Db = NonNullable<Awaited<ReturnType<typeof getViewer>>>["supabase"];
type Doctor = { full_name: string } | null;

export async function VisitList({ db, patientId }: { db: Db; patientId: string }) {
  const visits = must(
    await db.from("visits")
      .select("id, visit_date, complaint, diagnosis, notes, doctor:profiles!doctor_id(full_name)")
      .eq("patient_id", patientId)
      .order("visit_date", { ascending: false }),
  ) as unknown as { id: string; visit_date: string; complaint: string; diagnosis: string; notes: string | null; doctor: Doctor }[];
  return (
    <List items={visits} empty="No visits recorded yet.">
      {(v) => (
        <>
          <h3>{day(v.visit_date)}</h3>
          <p className="mb-3 text-muted">{v.doctor?.full_name}</p>
          <dl className="a-facts">
            <dt>Complaint</dt>
            <dd>{v.complaint}</dd>
            <dt>Diagnosis</dt>
            <dd>{v.diagnosis}</dd>
            {v.notes && (
              <>
                <dt>Notes</dt>
                <dd className="whitespace-pre-wrap">{v.notes}</dd>
              </>
            )}
          </dl>
        </>
      )}
    </List>
  );
}

export async function PrescriptionList({ db, patientId }: { db: Db; patientId: string }) {
  const items = must(
    await db.from("prescriptions")
      .select("id, medication, dosage, instructions, created_at")
      .eq("patient_id", patientId)
      .order("created_at", { ascending: false }),
  ) as { id: string; medication: string; dosage: string; instructions: string; created_at: string }[];
  return (
    <List items={items} empty="No prescriptions yet.">
      {(p) => (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="min-w-0 flex-1 basis-72">
              <h3>{p.medication}</h3>
              <p>{p.dosage}. {p.instructions}</p>
              <p className="text-muted">{day(p.created_at)}</p>
            </div>
            <Link className="btn btn-quiet" href={`/prescriptions/${p.id}`}>Open printable copy</Link>
          </div>
        </>
      )}
    </List>
  );
}

export async function LabList({ db, patientId }: { db: Db; patientId: string }) {
  const items = must(
    await db.from("lab_results")
      .select("id, title, size_bytes, created_at")
      .eq("patient_id", patientId)
      .order("created_at", { ascending: false }),
  ) as { id: string; title: string; size_bytes: number; created_at: string }[];
  return (
    <List items={items} empty="No lab results yet.">
      {(l) => (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="min-w-0 flex-1 basis-72">
              <h3>{l.title}</h3>
              <p className="text-muted">{day(l.created_at)} · {Math.max(1, Math.round(l.size_bytes / 1024))} KB</p>
            </div>
            {/* a plain link: this is a file download, not a page */}
            <a className="btn btn-quiet" href={`/files/lab/${l.id}`}>Download</a>
          </div>
        </>
      )}
    </List>
  );
}

export async function BillList({ db, patientId, canMarkPaid = false }: { db: Db; patientId: string; canMarkPaid?: boolean }) {
  const bills = must(
    await db.from("bills")
      .select("id, description, amount, paid_at, created_at")
      .eq("patient_id", patientId)
      .order("created_at", { ascending: false }),
  ) as { id: string; description: string; amount: number; paid_at: string | null; created_at: string }[];
  const due = bills.filter((b) => !b.paid_at).reduce((sum, b) => sum + Number(b.amount), 0);
  return (
    <>
      <p className="a-amount text-lg font-semibold">Unpaid total: {peso(due)}</p>
      <List items={bills} empty="No bills yet.">
        {(b) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="a-amount">{peso(b.amount)}</h3>
              <p>{b.description}</p>
              <p className="text-muted">{day(b.created_at)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone={b.paid_at ? "ok" : "wait"}>{b.paid_at ? `Paid ${day(b.paid_at)}` : "Unpaid"}</Badge>
              {canMarkPaid && !b.paid_at && (
                <ActionForm action={markPaid.bind(null, patientId, b.id)}>
                  <button className="btn btn-quiet">Mark paid</button>
                </ActionForm>
              )}
            </div>
          </div>
        )}
      </List>
    </>
  );
}
