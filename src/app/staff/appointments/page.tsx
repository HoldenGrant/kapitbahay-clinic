import type { Metadata } from "next";
import Link from "next/link";
import { setAppointmentStatus } from "@/app/actions/staff";
import { ActionForm } from "@/components/ActionForm";
import { Shell } from "@/components/Shell";
import { Badge, List, statusTone } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { must } from "@/lib/db";
import { dayTime } from "@/lib/format";

export const metadata: Metadata = { title: "Appointments" };

const PAGE = 100;

type Row = {
  id: string; patient_id: string; requested_at: string; reason: string; status: string; staff_note: string | null;
  patient: { profile: { full_name: string } };
};

export default async function Appointments() {
  const viewer = await requireRole("staff", "doctor");
  // One extra row tells us the list was cut off.
  const load = async (statuses: string[], ascending: boolean) =>
    must(
      await viewer.supabase.from("appointments")
        .select("id, patient_id, requested_at, reason, status, staff_note, patient:patients!patient_id(profile:profiles!patients_id_fkey(full_name))")
        .in("status", statuses)
        .order("requested_at", { ascending })
        .limit(PAGE + 1),
    ) as unknown as Row[];
  const pending = await load(["pending"], true);
  const approved = await load(["approved"], true);
  const closed = await load(["completed", "declined", "cancelled"], false);

  const card = (a: Row) => (
    <>
      <h3>{dayTime(a.requested_at)}</h3>
      <p className="flex flex-wrap items-center gap-x-3">
        <Link className="link" href={`/staff/patients/${a.patient_id}`}>{a.patient.profile.full_name}</Link>
        <Badge tone={statusTone(a.status)}>{a.status}</Badge>
      </p>
      <p>{a.reason}</p>
      {a.staff_note && <p className="mt-1"><strong>Clinic note:</strong> {a.staff_note}</p>}
      {(a.status === "pending" || a.status === "approved") && (
        <ActionForm action={setAppointmentStatus.bind(null, a.id)} className="mt-3 space-y-3 sm:max-w-xl">
          {/* The first submit button is what Enter triggers; a disabled one makes Enter do nothing. */}
          <button type="submit" disabled hidden />
          <label className="field">
            Note to patient (optional)
            <input className="input" name="staff_note" maxLength={500} />
          </label>
          <div className="flex flex-wrap gap-2">
            {a.status === "pending" && <button className="btn" name="status" value="approved">Approve</button>}
            {a.status === "approved" && <button className="btn" name="status" value="completed">Mark completed</button>}
            <button className="btn btn-quiet" name="status" value="declined">Decline</button>
          </div>
        </ActionForm>
      )}
    </>
  );

  return (
    <Shell viewer={viewer} title="Appointments">
      {([
        ["New requests", pending, "Nothing waiting."],
        ["Approved", approved, "No approved appointments."],
        ["Past", closed, "No past appointments."],
      ] as const).map(([heading, rows, empty]) => (
        <section key={heading} className="space-y-3">
          <h2>{heading}</h2>
          {rows.length > PAGE && (
            <p role="status" className="notice">Showing the first {PAGE}. There are more that are not listed.</p>
          )}
          <List items={rows.slice(0, PAGE)} empty={empty}>{card}</List>
        </section>
      ))}
    </Shell>
  );
}
