import type { Metadata } from "next";
import { PrescriptionList } from "@/components/records";
import { Shell } from "@/components/Shell";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Prescriptions" };

export default async function Page() {
  const viewer = await requireRole("patient");
  return (
    <Shell viewer={viewer} title="Prescriptions">
      <PrescriptionList db={viewer.supabase} patientId={viewer.id} />
    </Shell>
  );
}
