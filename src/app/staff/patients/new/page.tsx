import type { Metadata } from "next";
import { createPatient } from "@/app/actions/staff";
import { ActionForm } from "@/components/ActionForm";
import { Shell } from "@/components/Shell";
import { Field } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { today } from "@/lib/format";

export const metadata: Metadata = { title: "New patient" };

export default async function NewPatient() {
  const viewer = await requireRole("staff", "doctor");
  return (
    <Shell viewer={viewer} title="New patient">
      <p className="max-w-2xl">Check the patient&apos;s identity in person. This creates their login with a temporary password.</p>
      <ActionForm action={createPatient} className="card grid max-w-3xl gap-4 sm:grid-cols-2">
        <Field label="Full name" name="full_name" minLength={2} maxLength={120} autoComplete="off" />
        <Field label="Email" name="email" type="email" maxLength={254} autoComplete="off" />
        <Field label="Date of birth" name="date_of_birth" type="date" min="1900-01-02" max={today()} />
        <label className="field">
          Sex
          <select className="input" name="sex" required defaultValue="">
            <option value="" disabled>Choose</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </label>
        <Field label="Phone (optional)" name="phone" type="tel" required={false} maxLength={30} />
        <Field label="Address (optional)" name="address" required={false} maxLength={300} />
        <button className="btn sm:col-span-2 sm:justify-self-start">Create patient account</button>
      </ActionForm>
    </Shell>
  );
}
