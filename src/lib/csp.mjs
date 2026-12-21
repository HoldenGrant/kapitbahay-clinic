// Security headers shared by next.config.ts (static pages) and src/proxy.ts
// (signed-in pages). Plain .mjs so Node's test runner can import it too.

/** Routes that render per request, behind sign-in. They get a per-request nonce policy. */
export const AUTHENTICATED_PREFIXES = ["portal", "staff", "prescriptions", "change-password", "files", "account"];

/** next.config `source` for the pages that keep the static CSP: everything except the signed-in routes (whole segments only). */
export const PUBLIC_SOURCE = `/((?!(?:${AUTHENTICATED_PREFIXES.join("|")})(?:/|$)).*)`;

/**
 * @param {{ isDev: boolean, nonce?: string }} options
 * With a nonce: no 'unsafe-inline' for scripts (the nonce plus 'strict-dynamic' decide what runs).
 * Without: the static public pages, which cannot carry a nonce, keep 'unsafe-inline'.
 */
export function buildCsp({ isDev, nonce }) {
  const script = nonce
    ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`
    : "script-src 'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    script + (isDev ? " 'unsafe-eval'" : ""), // React's dev tooling only; never in production
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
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
