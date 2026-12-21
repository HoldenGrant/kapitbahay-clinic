import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signIn } from "@/app/actions/auth";
import { ActionForm } from "@/components/ActionForm";
import { Photo } from "@/components/site/blocks";
import { Turnstile } from "@/components/Turnstile";
import { Field } from "@/components/ui";
import { getViewer, homeFor } from "@/lib/auth";
import { isConfigured } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Log in",
  description: "Patient and staff login for Kapitbahay Clinic.",
};

export default async function Login() {
  const viewer = await getViewer();
  if (viewer) redirect(viewer.mustChangePassword ? "/change-password" : homeFor(viewer.role));
  return (
    <div className="grid items-stretch lg:grid-cols-2">
      <Photo
        src="/photos/stock/waiting-area.jpg"
        alt="A bright clinic waiting room with the front desk counter on the left and blue chairs on the right"
        sizes="(min-width: 1024px) 50vw, 100vw"
        loading="eager"
        className="order-2 min-h-72 lg:order-1 lg:min-h-[38rem]"
        style={{ objectPosition: "30% 60%" }}
      />
      <div className="wrap order-1 flex flex-col justify-center space-y-6 !py-12 sm:!py-20 lg:order-2">
        <h1 className="s-h-orange !text-[clamp(3rem,1.5rem+5vw,5.5rem)]">Log in.</h1>
        <p className="s-lead">For registered patients and clinic staff.</p>
        {isConfigured() ? (
          <ActionForm action={signIn} className="flex max-w-md flex-col gap-4 border-y-[1.5px] border-[var(--s-ink)] py-6">
            <Field label="Email" name="email" type="email" autoComplete="username" />
            <Field label="Password" name="password" type="password" autoComplete="current-password" />
            <Turnstile />
            <button className="s-pill s-pill--solid w-full">Log in</button>
          </ActionForm>
        ) : (
          <p className="max-w-md rounded-[1.5rem] border-2 border-[#7a3715] p-5">Sign-in is not configured yet. The site owner needs to follow the setup steps in the README.</p>
        )}
        <p className="max-w-md text-sm text-[var(--s-muted)]">No account or forgot your password? Ask at the front desk. There is no online sign-up.</p>
      </div>
    </div>
  );
}
