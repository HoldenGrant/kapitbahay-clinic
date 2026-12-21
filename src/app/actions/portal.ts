"use server";

import { revalidatePath } from "next/cache";
import { FAILED, run, type ActionState } from "@/lib/action";
import { requireRole } from "@/lib/auth";
import { futureManilaTime, isUuid, text } from "@/lib/validate";

export async function requestAppointment(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, id } = await requireRole("patient");
  return run(async () => {
    const { error } = await supabase.from("appointments").insert({
      patient_id: id,
      requested_at: futureManilaTime(form, "requested_at"),
      reason: text(form, "reason", "Reason", 3, 500),
    });
    if (error) return FAILED;
    revalidatePath("/portal/appointments");
    return { ok: "Request sent. The clinic will approve or decline it here." };
  });
}

export async function cancelAppointment(appointmentId: string): Promise<ActionState> {
  const { supabase } = await requireRole("patient");
  if (!isUuid(appointmentId)) return FAILED;
  const { data, error } = await supabase
    .from("appointments")
    .update({ status: "cancelled" })
    .eq("id", appointmentId)
    .eq("status", "pending")
    .select("id");
  revalidatePath("/portal/appointments");
  return error || !data?.length ? { error: "Only pending requests can be cancelled." } : { ok: "Cancelled." };
}
