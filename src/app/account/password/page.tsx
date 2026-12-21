import type { Metadata } from "next";
import { changeOwnPassword } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { Shell } from "@/components/Shell";
import { Turnstile } from "@/components/Turnstile";
import { Field } from "@/components/ui";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Change password" };

export default async function AccountPassword() {
  const viewer = await requireRole("patient", "staff", "doctor");
  return (
    <Shell viewer={viewer} title="Change password">
      <ActionForm action={changeOwnPassword} className="card max-w-xl space-y-4">
        <Field label="Current password" name="current" type="password" maxLength={256} autoComplete="current-password" />
        <Field label="New password (12 to 72 characters)" name="password" type="password" minLength={12} maxLength={72} autoComplete="new-password" />
        <Field label="Type the new password again" name="confirm" type="password" minLength={12} maxLength={72} autoComplete="new-password" />
        <Turnstile />
        <button className="btn w-full">Change password</button>
        <p>Changing your password signs you out of other devices.</p>
      </ActionForm>
    </Shell>
  );
}
