import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import type { Role } from "@/lib/auth";
import { AppNav } from "./AppNav";
import { Logo } from "./Logo";

const LINKS = {
  patient: [
    ["/portal", "Profile"],
    ["/portal/appointments", "Appointments"],
    ["/portal/visits", "Visits"],
    ["/portal/labs", "Lab results"],
    ["/portal/prescriptions", "Prescriptions"],
    ["/portal/bills", "Bills"],
  ],
  clinic: [
    ["/staff", "Patients"],
    ["/staff/appointments", "Appointments"],
  ],
};

/** The dark bar with the logo, shared by every signed-in screen. Hidden when printing. */
export function BareHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="a-bar on-dark no-print">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
        <Logo onDark />
        {children}
      </div>
    </header>
  );
}

/** Header and navigation for signed-in pages. */
export function Shell({ viewer, title, children }: {
  viewer: { name: string; role: Role };
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="a-bar on-dark no-print">
        <header>
          <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
            <Logo onDark />
            <form action={signOut} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>
                {viewer.name} <span className="badge">{viewer.role}</span>
              </span>
              <Link href="/account/password" className="btn btn-quiet">Change password</Link>
              <button className="btn btn-quiet">Sign out</button>
            </form>
          </div>
        </header>
        <AppNav links={LINKS[viewer.role === "patient" ? "patient" : "clinic"]} />
      </div>
      <main id="main" className="flex-1">
        <div className="a-title">
          <div className="wrap py-6 sm:py-8">
            <h1>{title}</h1>
          </div>
        </div>
        <div className="wrap space-y-6 py-8">{children}</div>
      </main>
    </>
  );
}
