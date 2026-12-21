// Security headers: what next.config.ts and the CSP builder promise.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

globalThis.__dirname = dirname(fileURLToPath(import.meta.url)); // next.config.ts uses it
const header = (list, key) => list.find((h) => h.key === key)?.value;

async function load(env) {
  const before = process.env.NODE_ENV;
  process.env.NODE_ENV = env;
  try {
    const mod = await import(`../next.config.ts?env=${env}`);
    return { config: mod.default, entries: await mod.default.headers() };
  } finally {
    process.env.NODE_ENV = before;
  }
}
const all = (entries) => entries.flatMap((e) => e.headers);

test("production headers", async () => {
  const { config, entries } = await load("production");
  assert.equal(config.poweredByHeader, false);
  const h = all(entries);
  const csp = header(h, "Content-Security-Policy");
  assert.ok(csp.includes("frame-ancestors 'none'"));
  assert.ok(csp.includes("object-src 'none'"));
  assert.ok(csp.includes("base-uri 'self'"));
  assert.ok(csp.includes("form-action 'self'"));
  assert.ok(csp.includes("upgrade-insecure-requests"));
  assert.ok(!csp.includes("unsafe-eval"));
  assert.match(header(h, "Strict-Transport-Security"), /max-age=63072000; includeSubDomains/);
  assert.equal(header(h, "X-Frame-Options"), "DENY");
  assert.equal(header(h, "X-Content-Type-Options"), "nosniff");
  assert.equal(header(h, "Referrer-Policy"), "strict-origin-when-cross-origin");
  const pp = header(h, "Permissions-Policy");
  for (const f of ["camera=()", "microphone=()", "geolocation=()", "payment=()"]) assert.ok(pp.includes(f), f);
});

test("every path gets exactly one of the static CSPs or the proxy's nonce CSP", async () => {
  const { entries } = await load("production");
  const { AUTHENTICATED_PREFIXES } = await import("../src/lib/csp.mjs");
  const cspEntries = entries.filter((e) => e.headers.some((x) => x.key === "Content-Security-Policy"));
  assert.equal(cspEntries.length, 2); // public, and login with Turnstile
  const rules = cspEntries.map((e) => ({
    re: new RegExp(`^${e.source}$`, "i"), // Next matches sources case-insensitively
    csp: header(e.headers, "Content-Security-Policy"),
  }));
  // src/proxy.ts hands the nonce policy to a path when its first segment is a signed-in prefix.
  const nonce = (path) => AUTHENTICATED_PREFIXES.includes(path.split("/")[1].toLowerCase());
  const expected = {
    "/": "static", "/about": "static", "/photo-credits": "static", "/services": "static", "/login": "static", "/nope": "static",
    "/Login": "static", "/login/x": "static", "/loginx": "static",
    "/portalx": "static", "/staffing": "static", "/accounts": "static", "/filesystem": "static",
    "/portal": "nonce", "/Portal": "nonce", "/PORTAL/x": "nonce", "/ACCOUNT/password": "nonce", "/Files/lab/1": "nonce", "/Portalx": "static", "/portal/x": "nonce", "/staff": "nonce", "/prescriptions/1": "nonce",
    "/account/password": "nonce", "/files/lab/1": "nonce", "/change-password": "nonce",
  };
  for (const [path, want] of Object.entries(expected)) {
    const hits = rules.filter((r) => r.re.test(path));
    const applies = [...hits.map(() => "static"), nonce(path) && "nonce"].filter(Boolean);
    assert.deepEqual(applies, [want], path);
    // Cloudflare is allowed on the login page only.
    const turnstile = hits.some((r) => r.csp.includes("challenges.cloudflare.com"));
    assert.equal(turnstile, ["/login", "/Login", "/login/x"].includes(path), path);
  }
});

test("Turnstile is allowed only where it is needed", async () => {
  const { buildCsp, TURNSTILE_AUTHENTICATED_PATH } = await import("../src/lib/csp.mjs");
  const dir = (csp, name) => csp.split("; ").find((d) => d.startsWith(name));
  const login = buildCsp({ isDev: false, turnstile: true });
  for (const d of ["script-src", "frame-src", "connect-src"]) assert.ok(dir(login, d).includes("https://challenges.cloudflare.com"), d);
  const plain = buildCsp({ isDev: false });
  assert.ok(!plain.includes("challenges.cloudflare.com") && !plain.includes("frame-src"));
  const signed = buildCsp({ isDev: false, nonce: "abc", turnstile: true });
  assert.ok(dir(signed, "frame-src").includes("challenges.cloudflare.com") && dir(signed, "connect-src").includes("challenges.cloudflare.com"));
  assert.ok(!dir(signed, "script-src").includes("unsafe-inline"));
  assert.ok(!buildCsp({ isDev: false, nonce: "abc" }).includes("challenges.cloudflare.com"));
  assert.equal(TURNSTILE_AUTHENTICATED_PATH, "/account/password");
  // The proxy turns it on for that one path only.
  const code = (await import("node:fs")).readFileSync(new URL("../src/proxy.ts", import.meta.url), "utf8");
  assert.ok(/turnstile,\s*nonce/.test(code) && code.includes("=== TURNSTILE_AUTHENTICATED_PATH"));
});

test("development allows eval, has no HSTS", async () => {
  const { entries } = await load("development");
  const h = all(entries);
  assert.ok(header(h, "Content-Security-Policy").includes("'unsafe-eval'"));
  assert.equal(header(h, "Strict-Transport-Security"), undefined);
});

test("nonce CSP has no unsafe-inline for scripts and no eval in production", async () => {
  const { buildCsp } = await import("../src/lib/csp.mjs");
  const csp = buildCsp({ isDev: false, nonce: "abc" });
  const script = csp.split("; ").find((d) => d.startsWith("script-src"));
  assert.ok(script.includes("'nonce-abc'") && script.includes("'strict-dynamic'"));
  assert.ok(!script.includes("unsafe-inline") && !script.includes("unsafe-eval"));
  assert.ok(csp.includes("frame-ancestors 'none'") && csp.includes("object-src 'none'"));
});

test("the proxy matcher covers every signed-in prefix in any letter case", async () => {
  const { AUTHENTICATED_PREFIXES } = await import("../src/lib/csp.mjs");
  const code = (await import("node:fs")).readFileSync(new URL("../src/proxy.ts", import.meta.url), "utf8");
  const literals = [...code.matchAll(/^\s+"(\/[^"]*)",?$/gm)].map((m) => m[1].replace(/\\\\/g, "\\"));
  const matcher = literals.find((l) => l.startsWith("/(("));
  assert.ok(matcher, "matcher literal not found");
  const re = new RegExp(`^${matcher}$`);
  for (const prefix of AUTHENTICATED_PREFIXES) {
    for (const path of [`/${prefix}`, `/${prefix.toUpperCase()}`, `/${prefix[0].toUpperCase()}${prefix.slice(1)}/x/y`])
      assert.ok(re.test(path), path);
  }
  for (const path of ["/", "/about", "/portalx", "/Staffing", "/accounts"]) assert.ok(!re.test(path), path);
});
