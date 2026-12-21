import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { DoorsMark } from "@/components/site/art";
import { requireRole } from "@/lib/auth";
import { must } from "@/lib/db";
import { day } from "@/lib/format";

export const metadata: Metadata = { title: "My profile" };

export default async function Profile() {
  const viewer = await requireRole("patient");
  const p = must(
    await viewer.supabase.from("patients")
      .select("patient_no, email, date_of_birth, sex, phone, address")
      .eq("id", viewer.id)
      .single(),
  ) as { patient_no: string; email: string; date_of_birth: string; sex: string; phone: string | null; address: string | null };
  const rows = [
    ["Name", viewer.name],
    ["Patient number", p.patient_no],
    ["Date of birth", day(p.date_of_birth)],
    ["Sex", p.sex],
    ["Email", p.email],
    ["Phone", p.phone ?? "Not recorded"],
    ["Address", p.address ?? "Not recorded"],
  ];
  return (
    <Shell viewer={viewer} title="My profile">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <dl className="panel divide-y divide-tan">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 px-5 py-3 sm:grid-cols-[12rem_1fr] sm:px-6">
              <dt className="text-muted">{label}</dt>
              <dd className="break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <aside className="a-arch flex flex-col items-center gap-4 bg-sage px-6 pb-8 pt-10 text-center">
          <DoorsMark className="h-24 w-auto" />
          <p className="text-muted">Something wrong? Ask the front desk to correct it.</p>
        </aside>
      </div>
    </Shell>
  );
}
