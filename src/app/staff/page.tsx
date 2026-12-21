import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { List } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { must } from "@/lib/db";

export const metadata: Metadata = { title: "Patients" };

type Row = { id: string; patient_no: string; email: string; profile: { full_name: string } };

export default async function Patients({ searchParams }: PageProps<"/staff">) {
  const viewer = await requireRole("staff", "doctor");
  const raw = (await searchParams).q;
  // Characters with a meaning inside the database filter syntax are removed.
  const q = (typeof raw === "string" ? raw : "").replace(/[,()%*\\"]/g, "").trim().slice(0, 100);

  let query = viewer.supabase.from("patients")
    .select("id, patient_no, email, profile:profiles!patients_id_fkey(full_name)")
    .order("patient_no", { ascending: false })
    .limit(50);
  if (q) {
    const named = must(
      await viewer.supabase.from("profiles").select("id").eq("role", "patient").ilike("full_name", `%${q}%`).limit(50),
    ) as { id: string }[];
    const filters = [`patient_no.ilike."%${q}%"`, `email.ilike."%${q}%"`];
    if (named.length) filters.push(`id.in.(${named.map((n) => n.id).join(",")})`);
    query = query.or(filters.join(","));
  }
  const patients = must(await query) as unknown as Row[];

  return (
    <Shell viewer={viewer} title="Patients">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <form role="search" className="flex min-w-0 flex-1 basis-80 items-end gap-2">
          <label className="field min-w-0 flex-1">
            Search name, email or patient number
            <input className="input" type="search" name="q" defaultValue={q} maxLength={100} />
          </label>
          <button className="btn btn-quiet">Search</button>
        </form>
        <Link href="/staff/patients/new" className="btn">New patient</Link>
      </div>
      <List items={patients} empty="No matching patients.">
        {(p) => (
          <>
            <h3><Link className="a-stretch link" href={`/staff/patients/${p.id}`}>{p.profile.full_name}</Link></h3>
            <p className="text-muted">{p.patient_no} · {p.email}</p>
          </>
        )}
      </List>
      {patients.length === 50 && <p className="text-muted">Showing 50. Search to narrow the list.</p>}
    </Shell>
  );
}
