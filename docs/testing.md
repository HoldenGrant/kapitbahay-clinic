# Testing

Read this to know how much trust the demo has earned. Short version: the database rules are well tested, the public pages were checked, and a lot of the signed-in experience was **never tested in a browser**.

## Automated

Commands (all exist in `package.json`):

```bash
npm test
npm run typecheck   # next typegen, then tsc --noEmit
npm run lint        # eslint
npm run build       # production build
```

| Check | What it covers |
| --- | --- |
| `npm test` | Runs `tests/*.test.mjs` with Node's test runner. No Supabase needed |
| `tests/rls.test.mjs` | The real SQL migration in an in-memory Postgres (PGlite), attacked as patient, staff, doctor, anonymous visitor, temp-password account and no-profile account. 13 tests. Listed in [database-and-security.md](database-and-security.md) |
| `tests/validate.test.mjs` | File type is read from file bytes, not the name. Amounts, dates and appointment times are validated. 2 tests |
| `npm run typecheck` | Types across the app |
| `npm run lint` | Code style and Next.js lint rules |
| `npm run build` | The app compiles and pages build |

The PGlite tests use stand-ins for Supabase's `auth` and `storage` parts. They prove the SQL rules. They do not prove real Supabase behaviour.

## Checked by hand

On a local run, on the public site:

- All public pages return 200.
- Logged-out visits to portal, staff, prescription and file routes redirect to login.
- Screenshots with Playwright at desktop width and at 375 px wide (phone width).
- Reduced motion: content shows and nothing animates.
- With JavaScript off: all content is visible.

## Never tested

Be honest with yourself about these before trusting the demo.

- **Signed-in portal and staff pages in a browser.** Not clicked through.
- **Forced password change** in a real browser.
- **Patient creation** through the staff form.
- **Lab upload and download** with a real Storage bucket.
- **Printing** a prescription.
- **A real phone.** Only a narrow desktop window was used.
- **Safari and Firefox.**
- **Screen readers.**
- **Hosted Supabase passing the `x-actor-id` header** into the audit log. To verify: do any change as a signed-in staff member through the app that uses the server key (for example create a patient), then in the SQL Editor read the newest `audit_log` rows and check that `actor` is that staff member's id, not empty.
- **The enriched seed script on the real project.** `scripts/seed.mjs` (3 doctors, 5 patients) has not been run on the kept project, and it refuses to there. See [status-and-roadmap.md](status-and-roadmap.md).
- Load, slow networks, concurrent users.
- An independent security review.

## Problems found in review and fixed

A review pass found these. The code now contains each fix.

1. **Enter key approved an appointment.** In the staff note box, pressing Enter submitted the first button, which was **Approve**. Fix: a hidden, disabled submit button comes first, so Enter does nothing.
2. **A disabled doctor crashed the prescription page.** The doctor's profile can be unreadable after being disabled. Fix: the page now prints "Prescribing doctor: name unavailable".
3. **Appointment list had a hard 100 cap with no warning.** Fix: lists load one extra row, show 100, and show a notice when more exist.
4. **Error retry.** The error page's "Try again" now uses the `retry` function that Next.js 16.5 provides (checked against the installed docs).
5. **Password error messages.** Supabase error codes (same password, weak password, re-sign-in needed) now map to clear messages, and other failures to a generic one.
6. **Audit actor missing for server-key writes.** The app now sends `x-actor-id` and the database trigger reads it, with spoof protection. This is tested in PGlite, not yet on the hosted project.

## When to re-run

Run `npm test` after any change to `supabase/migrations/0001_init.sql`. Run lint, typecheck and build before any release.
