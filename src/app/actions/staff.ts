"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { FAILED, run, type ActionState } from "@/lib/action";
import { requireRole } from "@/lib/auth";
import { today } from "@/lib/format";
import { adminClient } from "@/lib/supabase";
import { amount, date, email, InputError, isUuid, MAX_UPLOAD_BYTES, optionalText, sniffFile, text } from "@/lib/validate";

// Every action checks the role first, even though the database checks it again.

const patientPath = (patientId: string) => `/staff/patients/${patientId}`;

function checkId(value: string) {
  if (!isUuid(value)) throw new InputError("Unknown record.");
  return value;
}

/** Saved through the signed-in user's own access, so row security applies. */
function saved(patientId: string, error: unknown, message: string): ActionState {
  if (error) return FAILED;
  revalidatePath(patientPath(patientId));
  return { ok: message };
}

export async function createPatient(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireRole("staff", "doctor"); // must pass before the server key is used
  return run(async () => {
    const address = email(form);
    const fullName = text(form, "full_name", "Full name", 2, 120);
    const sex = String(form.get("sex"));
    if (sex !== "female" && sex !== "male") throw new InputError("Choose the sex on record.");
    const record = {
      email: address,
      date_of_birth: date(form, "date_of_birth", "Date of birth", today()),
      sex,
      phone: optionalText(form, "phone", "Phone", 30),
      address: optionalText(form, "address", "Address", 300),
      created_by: viewer.id,
    };

    const admin = adminClient(viewer.id);
    const password = `Cebu-${randomBytes(9).toString("base64url")}-7a`;
    const created = await admin.auth.admin.createUser({ email: address, password, email_confirm: true });
    if (created.error || !created.data.user) throw new InputError("Could not create the account. Is this email already registered?");
    const id = created.data.user.id;

    let failed = (await admin.from("profiles").insert({ id, role: "patient", full_name: fullName, must_change_password: true })).error;
    failed ??= (await admin.from("patients").insert({ id, ...record })).error;
    if (failed) {
      await admin.from("profiles").delete().eq("id", id);
      await admin.auth.admin.deleteUser(id);
      throw new Error(failed.message);
    }
    revalidatePath("/staff");
    return { ok: `Account created for ${fullName}.`, secret: { email: address, password } };
  });
}

export async function addVisit(patientId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireRole("doctor");
  return run(async () => {
    const { error } = await supabase.from("visits").insert({
      patient_id: checkId(patientId),
      visit_date: date(form, "visit_date", "Visit date", today()),
      complaint: text(form, "complaint", "Complaint", 2, 1000),
      diagnosis: text(form, "diagnosis", "Diagnosis", 2, 1000),
      notes: optionalText(form, "notes", "Notes", 4000),
    });
    return saved(patientId, error, "Visit saved.");
  });
}

export async function addPrescription(patientId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireRole("doctor");
  return run(async () => {
    const { error } = await supabase.from("prescriptions").insert({
      patient_id: checkId(patientId),
      medication: text(form, "medication", "Medication", 2, 200),
      dosage: text(form, "dosage", "Dosage", 1, 200),
      instructions: text(form, "instructions", "Instructions", 2, 1000),
    });
    return saved(patientId, error, "Prescription saved.");
  });
}

export async function uploadLabResult(patientId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireRole("staff", "doctor");
  return run(async () => {
    checkId(patientId);
    const title = text(form, "title", "Title", 2, 200);
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new InputError("Choose a file.");
    if (file.size > MAX_UPLOAD_BYTES) throw new InputError("The file must be 4 MB or smaller.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = sniffFile(bytes);
    if (!type) throw new InputError("Only PDF, PNG or JPEG files are accepted.");

    const path = `${patientId}/${randomUUID()}.${type.ext}`;
    const bucket = supabase.storage.from("lab-results");
    const upload = await bucket.upload(path, bytes, { contentType: type.mime });
    if (upload.error) return FAILED;
    const { error } = await supabase.from("lab_results").insert({
      patient_id: patientId,
      title,
      file_path: path,
      mime_type: type.mime,
      size_bytes: file.size,
    });
    if (error) await bucket.remove([path]);
    return saved(patientId, error, "Lab result uploaded.");
  });
}

export async function addBill(patientId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireRole("staff", "doctor");
  return run(async () => {
    const { error } = await supabase.from("bills").insert({
      patient_id: checkId(patientId),
      description: text(form, "description", "Description", 2, 300),
      amount: amount(form),
    });
    return saved(patientId, error, "Bill added.");
  });
}

export async function markPaid(patientId: string, billId: string): Promise<ActionState> {
  const { supabase } = await requireRole("staff", "doctor");
  return run(async () => {
    const { data, error } = await supabase
      .from("bills")
      .update({ paid_at: new Date().toISOString() }) // the database replaces this with its own time
      .eq("id", checkId(billId))
      .is("paid_at", null)
      .select("id");
    return saved(checkId(patientId), error || !data?.length, "Marked as paid.");
  });
}

export async function setAppointmentStatus(appointmentId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireRole("staff", "doctor");
  return run(async () => {
    const status = String(form.get("status"));
    if (!["approved", "declined", "completed"].includes(status)) return FAILED;
    const note = optionalText(form, "staff_note", "Note", 500);
    const { data, error } = await supabase
      .from("appointments")
      .update(note ? { status, staff_note: note } : { status })
      .eq("id", checkId(appointmentId))
      .select("id");
    if (error || !data?.length) return { error: "That change is not allowed. Refresh and try again." };
    revalidatePath("/staff/appointments");
    return { ok: `Appointment ${status}.` };
  });
}
