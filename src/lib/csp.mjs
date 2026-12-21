// Security headers shared by next.config.ts (static pages) and src/proxy.ts
// (signed-in pages). Plain .mjs so Node's test runner can import it too.

/** Routes that render per request, behind sign-in. They get a per-request nonce policy. */
export const AUTHENTICATED_PREFIXES = ["portal", "staff", "prescriptions", "change-password", "files", "account"];

/** next.config `source` for the pages that keep the static CSP: everything except the signed-in routes (whole segments only). */
export const PUBLIC_SOURCE = `/((?!(?:${[...AUTHENTICATED_PREFIXES, "login"].join("|")})(?:/|$)).*)`;

/** next.config `source` for the login page, the only static page that loads Cloudflare Turnstile (own policy, so one header only). */
export const LOGIN_SOURCE = "/(login(?:/.*)?)";

/** The one signed-in page that loads Turnstile (the password change asks for the current password again). */
export const TURNSTILE_AUTHENTICATED_PATH = "/account/password";

const TURNSTILE = "https://challenges.cloudflare.com";

/**
 * @param {{ isDev: boolean, nonce?: string, turnstile?: boolean }} options
 * turnstile: also allow Cloudflare's challenge (script, frame, connect) for the pages that show it.
 * With a nonce: no 'unsafe-inline' for scripts (the nonce plus 'strict-dynamic' decide what runs).
 * Without: the static public pages, which cannot carry a nonce, keep 'unsafe-inline'.
 */
export function buildCsp({ isDev, nonce, turnstile = false }) {
  const script = nonce
    ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'` // host sources are ignored here; the script is added by trusted code
    : `script-src 'self' 'unsafe-inline'${turnstile ? ` ${TURNSTILE}` : ""}`;
  return [
    "default-src 'self'",
    script + (isDev ? " 'unsafe-eval'" : ""), // React's dev tooling only; never in production
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    turnstile ? `connect-src 'self' ${TURNSTILE}` : "connect-src 'self'",
    ...(turnstile ? [`frame-src ${TURNSTILE}`] : []),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

/** Headers for every response except the CSP, which differs between public and signed-in pages. */
export function baseHeaders({ isProduction }) {
  return [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()",
    },
    ...(isProduction
      ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]
      : []),
  ];
}
