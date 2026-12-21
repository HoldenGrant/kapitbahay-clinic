import type { Metadata } from "next";
import { VisitList } from "@/components/records";
import { Shell } from "@/components/Shell";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Visits" };

export default async function Page() {
  const viewer = await requireRole("patient");
  return (
    <Shell viewer={viewer} title="Visits">
      <VisitList db={viewer.supabase} patientId={viewer.id} />
    </Shell>
  );
}
