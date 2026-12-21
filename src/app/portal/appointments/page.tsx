import type { Metadata } from "next";
import { cancelAppointment, requestAppointment } from "@/app/actions/portal";
import { ActionForm } from "@/components/ActionForm";
import { Shell } from "@/components/Shell";
import { Area, Badge, Field, List, statusTone } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { must } from "@/lib/db";
import { dayTime } from "@/lib/format";

export const metadata: Metadata = { title: "Appointments" };

export default async function Appointments() {
  const viewer = await requireRole("patient");
  const items = must(
    await viewer.supabase.from("appointments")
      .select("id, requested_at, reason, status, staff_note")
      .eq("patient_id", viewer.id)
      .order("requested_at", { ascending: false }),
  ) as { id: string; requested_at: string; reason: string; status: string; staff_note: string | null }[];
  return (
    <Shell viewer={viewer} title="Appointments">
      <section className="card max-w-2xl space-y-4">
        <h2>Request an appointment</h2>
        <ActionForm action={requestAppointment} className="space-y-4">
          <Field label="Preferred date and time (Philippine time)" name="requested_at" type="datetime-local" />
          <Area label="Reason for visit" name="reason" minLength={3} maxLength={500} />
          <button className="btn">Send request</button>
        </ActionForm>
      </section>
      <List items={items} empty="No appointments yet.">
        {(a) => (
          <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h3>{dayTime(a.requested_at)}</h3>
              <Badge tone={statusTone(a.status)}>{a.status}</Badge>
            </div>
            <p className="mt-1">{a.reason}</p>
            {a.staff_note && <p className="mt-1"><strong>Clinic note:</strong> {a.staff_note}</p>}
            {a.status === "pending" && (
              <ActionForm action={cancelAppointment.bind(null, a.id)} className="mt-3">
                <button className="btn btn-quiet">Cancel request</button>
              </ActionForm>
            )}
          </>
        )}
      </List>
    </Shell>
  );
}
