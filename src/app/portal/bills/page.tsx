import type { Metadata } from "next";
import { BillList } from "@/components/records";
import { Shell } from "@/components/Shell";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Bills" };

export default async function Page() {
  const viewer = await requireRole("patient");
  return (
    <Shell viewer={viewer} title="Bills">
      <BillList db={viewer.supabase} patientId={viewer.id} />
    </Shell>
  );
}
