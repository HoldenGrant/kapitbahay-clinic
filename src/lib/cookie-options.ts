// No browser code talks to Supabase, so scripts never need to read the session cookie.
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};
