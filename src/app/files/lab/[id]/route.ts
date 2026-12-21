import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { isUuid } from "@/lib/validate";

const NO_STORE = { "Cache-Control": "private, no-store" };
// The sign-in redirect thrown by requireRole is covered by src/proxy.ts, which also sets no-store on /files.
const missing = () => new NextResponse("Not found", { status: 404, headers: NO_STORE });

export async function GET(_: Request, { params }: RouteContext<"/files/lab/[id]">) {
  const { supabase } = await requireRole("patient", "staff", "doctor");
  const { id } = await params;
  if (!isUuid(id)) return missing();
  // Row security returns nothing for someone else's file.
  const { data: lab } = await supabase.from("lab_results").select("title, file_path").eq("id", id).maybeSingle();
  if (!lab) return missing();
  const name = `${lab.title.replace(/[^\w -]+/g, "").trim() || "lab-result"}.${lab.file_path.split(".").pop()}`;
  const { data } = await supabase.storage.from("lab-results").createSignedUrl(lab.file_path, 60, { download: name });
  if (!data) return missing();
  return NextResponse.redirect(data.signedUrl, { headers: NO_STORE });
}
