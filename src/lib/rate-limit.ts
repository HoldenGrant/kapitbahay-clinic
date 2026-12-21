// Failed-attempt limiters for sign-in and password checks.
//
// DEMO LIMITATION: the counts live in this server process's memory. A real
// deployment with several instances (or serverless) needs a shared store
// (Redis, or a Supabase table) or each instance keeps its own separate count.

export type Limiter = {
  /** True when this key has used up its failures and must wait. */
  blocked(key: string): boolean;
  /** Record one failed attempt. */
  fail(key: string): void;
  /** Take back one recorded failure (a reserved attempt that turned out fine). */
  refund(key: string): void;
  /** Forget a key, e.g. after a successful sign-in. */
  reset(key: string): void;
  /** Number of keys currently tracked (for tests). */
  size(): number;
};

export function createLimiter({
  max = 10,
  windowMs = 10 * 60_000,
  now = Date.now,
  maxKeys = 20_000,
  pruneEveryMs = 30_000,
}: { max?: number; windowMs?: number; now?: () => number; maxKeys?: number; pruneEveryMs?: number } = {}): Limiter {
  const hits = new Map<string, { count: number; resetAt: number }>();
  let lastPrune = now();

  // Drop expired keys, but scan at most once per pruneEveryMs so a flood of calls costs O(1) each.
  function prune(t: number) {
    if (t - lastPrune < pruneEveryMs) return;
    lastPrune = t;
    for (const [key, entry] of hits) if (entry.resetAt <= t) hits.delete(key);
  }

  return {
    blocked(key) {
      const t = now();
      prune(t);
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= t) return false;
      return entry.count >= max;
    },
    fail(key) {
      const t = now();
      prune(t);
      const entry = hits.get(key);
      if (entry && entry.resetAt > t) {
        entry.count += 1;
        return;
      }
      hits.delete(key); // re-insert at the end so insertion order stays oldest-first
      // Hard cap: forget the oldest key rather than grow without bound.
      if (hits.size >= maxKeys) hits.delete(hits.keys().next().value as string);
      hits.set(key, { count: 1, resetAt: t + windowMs });
    },
    refund(key) {
      const entry = hits.get(key);
      if (!entry) return;
      if (entry.count <= 1) hits.delete(key);
      else entry.count -= 1;
    },
    reset(key) {
      hits.delete(key);
    },
    size: () => hits.size,
  };
}

export const TOO_MANY = "Too many attempts. Try again in a few minutes.";

type Options = { now?: () => number; maxKeys?: number };

/**
 * Three limits that work together:
 * - email + address: the hard block (10 per 10 minutes). Someone failing against a victim's email
 *   only blocks their own address, never the real owner somewhere else.
 * - email alone: a high ceiling (50 per hour) so spraying one account from many addresses is still bounded.
 * - address alone: a ceiling across all emails (30 per 10 minutes), used only when the address is known.
 * When the address is unknown no address-based key is used, so one visitor cannot block everybody.
 */
export function createGuard(options: Options = {}) {
  const pair = createLimiter({ max: 10, windowMs: 10 * 60_000, ...options });
  const account = createLimiter({ max: 50, windowMs: 60 * 60_000, ...options });
  const address = createLimiter({ max: 30, windowMs: 10 * 60_000, ...options });
  return {
    /** Read-only: would an attempt be refused right now? */
    blocked(who: string, ip: string | null) {
      return account.blocked(who) || (ip !== null && (pair.blocked(`${who}|${ip}`) || address.blocked(ip)));
    },
    /**
     * Check and reserve one attempt in the same synchronous step, BEFORE awaiting Supabase, so
     * parallel requests cannot all pass the check first. Returns false when blocked.
     * Afterwards call `succeed` or `serviceError`; a wrong password just keeps the reservation.
     */
    tryReserve(who: string, ip: string | null) {
      if (this.blocked(who, ip)) return false;
      account.fail(who);
      if (ip !== null) {
        pair.fail(`${who}|${ip}`);
        address.fail(ip);
      }
      return true;
    },
    /** A correct password: the email+address pair is cleared, the other counters give the attempt back. */
    succeed(who: string, ip: string | null) {
      account.refund(who);
      if (ip !== null) {
        pair.reset(`${who}|${ip}`);
        address.refund(ip);
      }
    },
    /** The service failed (5xx, network): not the person's fault, give the attempt back everywhere. */
    serviceError(who: string, ip: string | null) {
      account.refund(who);
      if (ip !== null) {
        pair.refund(`${who}|${ip}`);
        address.refund(ip);
      }
    },
  };
}

export const loginGuard = createGuard();
export const passwordChangeGuard = createGuard();

/** A Supabase error that is the service's fault (5xx, network, timeout), not a wrong password. */
export const isServiceError = (error: { status?: number }) => !error.status || error.status >= 500;

type HeaderReader = { get(name: string): string | null };

/**
 * Best-effort client address, or null when it cannot be trusted.
 *
 * x-forwarded-for is written by the client and only appended to by proxies, so the FIRST entry is
 * spoofable. A production deployment must therefore either set TRUSTED_IP_HEADER to a header its
 * platform sets itself (e.g. x-vercel-forwarded-for, cf-connecting-ip), or sit behind exactly one
 * proxy that appends to x-forwarded-for, in which case the RIGHTMOST entry is used. In development
 * the first entry is used. Without any of these the address is null and only per-account limits apply.
 */
export function clientIp(
  headers: HeaderReader,
  env: { trustedHeader?: string; production?: boolean } = {
    trustedHeader: process.env.TRUSTED_IP_HEADER,
    production: process.env.NODE_ENV === "production",
  },
): string | null {
  const trusted = env.trustedHeader?.trim().toLowerCase();
  if (trusted) return headers.get(trusted)?.split(",")[0]?.trim() || null;
  const parts = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  if (parts.length === 0) return null;
  return env.production ? parts[parts.length - 1] : parts[0];
}
