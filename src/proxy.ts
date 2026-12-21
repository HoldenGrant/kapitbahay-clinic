// Keeps the login session fresh and gives signed-in pages a per-request CSP
// nonce. It is NOT the access check: every page and action checks for itself,
// and the database enforces row security.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions } from "@/lib/cookie-options";
import { AUTHENTICATED_PREFIXES, buildCsp, TURNSTILE_AUTHENTICATED_PATH } from "@/lib/csp.mjs";

export async function proxy(request: NextRequest) {
  // Signed-in routes get a nonce. /login only has its session refreshed; it keeps the static CSP from
  // next.config.ts on purpose (it is a public page, even though it renders per request).
  const first = request.nextUrl.pathname.split("/")[1];
  const wantsNonce = AUTHENTICATED_PREFIXES.includes(first.toLowerCase());
  const turnstile = request.nextUrl.pathname.toLowerCase().replace(/\/+$/, "") === TURNSTILE_AUTHENTICATED_PATH;
  const csp = wantsNonce
    ? buildCsp({ isDev: process.env.NODE_ENV === "development", turnstile, nonce: Buffer.from(crypto.randomUUID()).toString("base64") })
    : null;

  const requestHeaders = new Headers(request.headers);
  if (csp) {
    // Next reads the nonce from the request's CSP header when it renders.
    requestHeaders.set("Content-Security-Policy", csp);
    requestHeaders.set("x-nonce", /'nonce-([^']+)'/.exec(csp)![1]);
  }
  const next = () => {
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    if (csp) res.headers.set("Content-Security-Policy", csp);
    // Signed-in files and pages must never sit in a shared cache, redirects to /login included.
    if (first.toLowerCase() === "files") res.headers.set("Cache-Control", "private, no-store");
    return res;
  };

  let response = next();
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const { name, value } of list) request.cookies.set(name, value);
        requestHeaders.set("cookie", request.cookies.toString());
        response = next();
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers ?? {})) response.headers.set(name, value);
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

// The matcher must be a literal (Next reads it statically), so it is written out here. Next matches
// the headers() source case-insensitively but this matcher case-sensitively, hence the [pP] classes:
// without them /Portal would match neither the static CSP nor this proxy and get no CSP at all.
// tests/headers.test.mjs checks this literal against AUTHENTICATED_PREFIXES.
export const config = {
  matcher: [
    "/login",
    "/((?:[pP][oO][rR][tT][aA][lL]|[sS][tT][aA][fF][fF]|[pP][rR][eE][sS][cC][rR][iI][pP][tT][iI][oO][nN][sS]|[cC][hH][aA][nN][gG][eE]-[pP][aA][sS][sS][wW][oO][rR][dD]|[fF][iI][lL][eE][sS]|[aA][cC][cC][oO][uU][nN][tT])(?:/.*)?)",
  ],
};
