// The failed-attempt limiters, with a fake clock.
import assert from "node:assert/strict";
import { test } from "node:test";
import { clientIp, createGuard, createLimiter, isServiceError } from "../src/lib/rate-limit.ts";

test("blocks after max failures, then frees after the window", () => {
  let t = 0;
  const l = createLimiter({ max: 3, windowMs: 1000, now: () => t });
  for (let i = 0; i < 2; i++) l.fail("a");
  assert.equal(l.blocked("a"), false);
  l.fail("a");
  assert.equal(l.blocked("a"), true);
  assert.equal(l.blocked("b"), false, "other keys are unaffected");
  t = 1001;
  assert.equal(l.blocked("a"), false);
});

test("reset clears a key", () => {
  const l = createLimiter({ max: 1 });
  l.fail("a");
  assert.equal(l.blocked("a"), true);
  l.reset("a");
  assert.equal(l.blocked("a"), false);
});

test("expired keys are pruned, but only once per interval", () => {
  let t = 0;
  const l = createLimiter({ max: 5, windowMs: 1000, pruneEveryMs: 10_000, now: () => t });
  for (let i = 0; i < 50; i++) l.fail(`k${i}`);
  t = 5000; // expired, but the prune interval has not passed: no scan
  l.blocked("x");
  assert.equal(l.size(), 50);
  t = 10_001;
  l.blocked("x");
  assert.equal(l.size(), 0);
});

test("the map has a hard size cap that forgets the oldest keys", () => {
  const l = createLimiter({ max: 5, maxKeys: 100 });
  for (let i = 0; i < 1000; i++) l.fail(`k${i}`);
  assert.equal(l.size(), 100);
  for (let i = 0; i < 3; i++) l.fail("k999");
  assert.equal(l.size(), 100);
});

test("failing against someone's email from one address does not lock them out elsewhere", () => {
  const g = createGuard();
  for (let i = 0; i < 10; i++) g.tryReserve("victim@x.com", "6.6.6.6");
  assert.equal(g.blocked("victim@x.com", "6.6.6.6"), true, "the attacker is blocked");
  assert.equal(g.blocked("victim@x.com", "1.1.1.1"), false, "the owner is not");
  g.succeed("victim@x.com", "6.6.6.6");
  assert.equal(g.blocked("victim@x.com", "6.6.6.6"), false);
});

test("spraying one account from many addresses is still bounded", () => {
  const g = createGuard();
  for (let i = 0; i < 50; i++) g.tryReserve("victim@x.com", `10.0.0.${i}`);
  assert.equal(g.blocked("victim@x.com", "1.1.1.1"), true);
  assert.equal(g.blocked("other@x.com", "1.1.1.1"), false);
});

test("one address trying many emails hits the per-address ceiling", () => {
  const g = createGuard();
  for (let i = 0; i < 30; i++) g.tryReserve(`u${i}@x.com`, "6.6.6.6");
  assert.equal(g.blocked("fresh@x.com", "6.6.6.6"), true);
  assert.equal(g.blocked("fresh@x.com", "1.1.1.1"), false);
});

test("an unknown address uses no address-based key", () => {
  const g = createGuard();
  for (let i = 0; i < 40; i++) g.tryReserve(`u${i}@x.com`, null);
  assert.equal(g.blocked("fresh@x.com", null), false, "one anonymous visitor cannot block everyone");
  assert.equal(g.blocked("fresh@x.com", "1.1.1.1"), false);
  for (let i = 0; i < 50; i++) g.tryReserve("victim@x.com", null);
  assert.equal(g.blocked("victim@x.com", null), true, "the per-email ceiling still applies");
});

test("service errors are not wrong passwords", () => {
  assert.equal(isServiceError({ status: 500 }), true);
  assert.equal(isServiceError({}), true);
  assert.equal(isServiceError({ status: 400 }), false);
});

test("client address: trusted header, rightmost in production, first in development", () => {
  const h = (o) => ({ get: (n) => o[n] ?? null });
  const xff = h({ "x-forwarded-for": "9.9.9.9, 1.2.3.4, 5.6.7.8" });
  assert.equal(clientIp(xff, { production: true }), "5.6.7.8");
  assert.equal(clientIp(xff, { production: false }), "9.9.9.9");
  assert.equal(clientIp(h({ "cf-connecting-ip": "7.7.7.7", "x-forwarded-for": "9.9.9.9" }), { trustedHeader: "CF-Connecting-IP", production: true }), "7.7.7.7");
  assert.equal(clientIp(h({ "x-forwarded-for": "9.9.9.9" }), { trustedHeader: "cf-connecting-ip", production: true }), null, "a trusted header that is missing is not replaced by a spoofable one");
  assert.equal(clientIp(h({}), { production: true }), null);
  assert.equal(clientIp(h({ "x-real-ip": "9.9.9.9" }), { production: true }), null);
});

test("parallel attempts are reserved before awaiting: the 11th and later are blocked", async () => {
  const g = createGuard();
  let calls = 0;
  const attempt = async () => {
    if (!g.tryReserve("a@x.com", "6.6.6.6")) return "blocked";
    calls++;
    await new Promise((r) => setTimeout(r, 5)); // the slow Supabase call
    return "tried";
  };
  const results = await Promise.all(Array.from({ length: 20 }, attempt));
  assert.equal(results.filter((r) => r === "tried").length, 10);
  assert.equal(results.filter((r) => r === "blocked").length, 10);
  assert.equal(calls, 10);
});

test("a success or a service error gives the attempt back", () => {
  const g = createGuard();
  for (let i = 0; i < 9; i++) assert.ok(g.tryReserve("a@x.com", "1.1.1.1"));
  assert.ok(g.tryReserve("a@x.com", "1.1.1.1")); // the 10th
  assert.equal(g.tryReserve("a@x.com", "1.1.1.1"), false);
  g.succeed("a@x.com", "1.1.1.1"); // pair cleared
  assert.equal(g.tryReserve("a@x.com", "1.1.1.1"), true);

  const h = createGuard();
  for (let i = 0; i < 60; i++) {
    assert.ok(h.tryReserve("b@x.com", "2.2.2.2"), `attempt ${i}`);
    h.serviceError("b@x.com", "2.2.2.2"); // 5xx: never counts
  }
  const s = createGuard();
  for (let i = 0; i < 60; i++) {
    assert.ok(s.tryReserve("c@x.com", "3.3.3.3"), `attempt ${i}`);
    s.succeed("c@x.com", "3.3.3.3");
  }
});

test("refund never goes below zero", () => {
  const l = createLimiter({ max: 2 });
  l.refund("nope");
  l.fail("k");
  l.refund("k");
  l.refund("k");
  assert.equal(l.size(), 0);
});
