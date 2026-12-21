import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { changePassword, signOut } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { BareHeader } from "@/components/Shell";
import { Field } from "@/components/ui";
import { getViewer, homeFor } from "@/lib/auth";

export const metadata: Metadata = { title: "Change password" };

export default async function ChangePassword() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.mustChangePassword) redirect(homeFor(viewer.role));
  return (
    <>
    <BareHeader />
    <main id="main" className="wrap max-w-xl flex-1 space-y-5 py-10">
      <h1>Choose your own password</h1>
      <p>Your temporary password must be changed before you can continue.</p>
      <ActionForm action={changePassword} className="card space-y-4">
        <Field label="New password (12 characters or more)" name="password" type="password" minLength={12} maxLength={72} autoComplete="new-password" />
        <Field label="Type it again" name="confirm" type="password" minLength={12} maxLength={72} autoComplete="new-password" />
        <button className="btn w-full">Save password</button>
      </ActionForm>
      <form action={signOut}><button className="link cursor-pointer">Sign out</button></form>
    </main>
    </>
  );
}
