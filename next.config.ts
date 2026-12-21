import type { NextConfig } from "next";
import { baseHeaders, buildCsp, LOGIN_SOURCE, PUBLIC_SOURCE } from "./src/lib/csp.mjs";

const isDev = process.env.NODE_ENV === "development";
const isProduction = process.env.NODE_ENV === "production";

// Public pages are statically generated, so they cannot carry a per-request
// nonce: they keep 'unsafe-inline' and are covered by the header below.
// Signed-in routes render per request; src/proxy.ts gives them a nonce policy
// without 'unsafe-inline' for scripts, so they are excluded here.

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: __dirname, // not a parent folder that happens to have a lockfile
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  experimental: {
    // Lab uploads are capped at 4 MB; leave room for the rest of the form.
    serverActions: { bodySizeLimit: "5mb" },
  },
  async headers() {
    return [
      { source: "/:path*", headers: baseHeaders({ isProduction }) },
      { source: PUBLIC_SOURCE, headers: [{ key: "Content-Security-Policy", value: buildCsp({ isDev }) }] },
      // Login alone may load Cloudflare Turnstile. It is excluded from PUBLIC_SOURCE so it gets exactly one policy.
      { source: LOGIN_SOURCE, headers: [{ key: "Content-Security-Policy", value: buildCsp({ isDev, turnstile: true }) }] },
    ];
  },
};

export default nextConfig;
