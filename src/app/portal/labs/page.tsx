import type { Metadata } from "next";
import { LabList } from "@/components/records";
import { Shell } from "@/components/Shell";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Lab results" };

export default async function Page() {
  const viewer = await requireRole("patient");
  return (
    <Shell viewer={viewer} title="Lab results">
      <LabList db={viewer.supabase} patientId={viewer.id} />
    </Shell>
  );
}
