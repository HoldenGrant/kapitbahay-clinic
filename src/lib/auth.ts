import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { isConfigured, userClient } from "./supabase";

export type Role = "patient" | "staff" | "doctor";

export const homeFor = (role: Role) => (role === "patient" ? "/portal" : "/staff");

/** Who is signed in. The role comes from the database, never from the login token. */
export const getViewer = cache(async () => {
  await connection(); // always decide per request, never at build time
  if (!isConfigured()) return null;
  const supabase = await userClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, must_change_password")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile) return null;
  return {
    supabase,
    id: data.user.id,
    email: data.user.email ?? "",
    role: profile.role as Role,
    name: profile.full_name as string,
    mustChangePassword: profile.must_change_password as boolean,
  };
});

/** Call at the top of every protected page and server action. */
export async function requireRole(...roles: Role[]) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.mustChangePassword) redirect("/change-password");
  if (!roles.includes(viewer.role)) redirect(homeFor(viewer.role));
  return viewer;
}
