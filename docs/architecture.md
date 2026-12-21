# Architecture

For developers. Plain summary: a Next.js app talks to Supabase from the server only. The browser never talks to Supabase directly.

## Stack

| Part | What |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router, server actions), React 19 |
| Styling | Tailwind CSS 4 (`@tailwindcss/turbopack`), no component library |
| Fonts | Fraunces (headings, variable with optical size) and Inter, from `next/font/google` (self-hosted at build time) |
| Backend | Supabase: Postgres, Auth (email and password), Storage |
| Libraries | `@supabase/ssr`, `@supabase/supabase-js`, `server-only` |
| Tests | Node's built-in test runner, `@electric-sql/pglite` (Postgres in memory) |
| Node | 22 or newer |

Next.js 16 differs from older versions. `AGENTS.md` tells you to read `node_modules/next/dist/docs/` before changing framework code. One example is that the request guard file is `src/proxy.ts`, not `middleware.ts`.

## Folder map

```
src/
  proxy.ts                  keeps the login session fresh (not an access check)
  app/
    layout.tsx              fonts, skip link
    globals.css             tokens, components, motion (see design.md)
    error.tsx, not-found.tsx
    (site)/                 public pages; layout adds header and footer
      page.tsx, about, services, doctors, patients, contact, privacy, login
      template.tsx          page cross-fade and scroll reveals
    change-password/        forced password change
    portal/                 patient pages
    staff/                  staff and doctor pages
    prescriptions/[id]/     printable prescription
    files/lab/[id]/route.ts lab file download (redirect)
    actions/
      auth.ts               signIn, signOut, changePassword
      portal.ts             requestAppointment, cancelAppointment
      staff.ts              createPatient, addVisit, addPrescription,
                            uploadLabResult, addBill, markPaid, setAppointmentStatus
  components/               AppFrame and AppNav (signed-in theme wrapper and nav), Shell (signed-in frame, plus a layout.tsx in portal, staff, change-password and prescriptions), ActionForm, records lists,
                            ui (Field, Area, List), site/ (public-page parts, art)
  lib/
    auth.ts                 getViewer, requireRole, homeFor
    supabase.ts             userClient, adminClient, isConfigured
    validate.ts             input checks, file type sniffing
    action.ts               run() wrapper and result type
    clinic.ts               all sample public-site content in one place
    format.ts               dates (Manila time) and pesos
    db.ts                   must(): fail loudly on a query error
    cookie-options.ts       session cookie settings
supabase/migrations/0001_init.sql   the whole database
scripts/seed.mjs                    demo data
tests/                              rls.test.mjs, validate.test.mjs
brand/                              logo kit: svg, icons, slides, GUIDELINES.md
public/photos/                      stock photos (credits live in docs/photo-credits.md)
next.config.ts                      security headers, 5 MB action body limit
```

## Environment variables

Names only. Never put values in docs, chat or git.

| Name | Used by | Notes |
| --- | --- | --- |
| `SUPABASE_URL` | app, seed | `https://<ref>.supabase.co`, no `/rest/v1/` |
| `SUPABASE_ANON_KEY` | app | publishable key. Acts as the signed-in user |
| `SUPABASE_SERVICE_ROLE_KEY` | app (two places), seed | secret key. Server only |
| `SEED_PASSWORD` | seed | optional shared demo password, 12+ characters |
| `TRUSTED_IP_HEADER` | app | optional, production: header your host sets with the real client address (see Rate limiting) |

| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | browser | Cloudflare Turnstile site key (public by design, not a secret). Unset means no check is shown |

Everything except `NEXT_PUBLIC_TURNSTILE_SITE_KEY` stays on the server. `.env.local` is git-ignored. On Netlify set `TRUSTED_IP_HEADER` to `x-nf-client-connection-ip`.

### CAPTCHA

Supabase has "Enable Captcha protection" on (Authentication > Attack Protection, provider Cloudflare Turnstile; the secret key lives only in Supabase). It then refuses every `signInWithPassword` without a valid `captchaToken`. The widget (`src/components/Turnstile.tsx`) appears only on `/login` and `/account/password`, the two places that check a password; the server actions `signIn` and `changeOwnPassword` pass the `cf-turnstile-response` field on as `captchaToken`. A missing token is refused before the rate limit is charged. A token works once, so the widget resets after every server answer. The Turnstile widget must list the hostnames of the site (the Netlify domain) and `localhost`. Add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Netlify too: it is inlined at build time, so redeploy after changing it. The CSP allows `challenges.cloudflare.com` only on those two pages.

## Request flow

1. The browser asks for a page. For `/login`, `/change-password`, `/portal/*`, `/staff/*`, `/prescriptions/*` and `/files/*`, `src/proxy.ts` runs first. It asks Supabase to refresh the session cookie if needed. It does **not** block anyone.
2. The page (a server component) calls `requireRole(...)` from `src/lib/auth.ts`. This is the real gate:
   - not signed in: redirect to `/login`
   - temporary password not changed: redirect to `/change-password`
   - wrong role: redirect to that role's home (`/portal` or `/staff`)
3. The page queries Supabase with the signed-in user's own client. Database row rules then filter what comes back.
4. The page renders HTML. Pages that use `requireRole` are rendered per request (`connection()` stops build-time rendering).

The public `(site)` pages read no cookies and no env vars, so they stay static.

## Login and roles

- Login is email and password through Supabase Auth, done in the `signIn` server action.
- The session lives in an HTTP-only, same-site cookie (`secure` in production). No browser script reads it. See `src/lib/cookie-options.ts`.
- **The role comes from the `profiles` table, never from the login token.** `getViewer()` reads it for every request. Token metadata can be edited by the user, so it is not trusted.
- A user whose profile says `must_change_password` is treated by the database as having no role (`private.my_role()` returns null). They can read only their own profile row until they change the password.
- Failed login gives one generic message, so it does not reveal whether an email exists.
- If a person can sign in but has no profile, `signIn` signs them out and says the account is not set up.

## Server actions

Every action starts with `requireRole(...)`, even though the database checks again. Actions return a small state object (`error`, `ok`, and for patient creation a one-time `secret`). The `run()` wrapper turns input mistakes into form messages and hides all other errors behind "That could not be saved."

Almost every write uses the **signed-in user's client**, so row rules apply. Examples: requesting and cancelling appointments, visits, prescriptions, lab records, bills, appointment status.

## Where the service-role key is allowed

`adminClient(actorId)` in `src/lib/supabase.ts` uses the secret key. It skips row rules. It is used in exactly two places in the app, and each runs only after `requireRole` has passed:

1. `createPatient` (`src/app/actions/staff.ts`): create the login user, then the profile and patient rows. If a step fails it deletes what it made. Only staff and doctors reach it.
2. `changePassword` (`src/app/actions/auth.ts`): clear `must_change_password` for the signed-in user. Users cannot edit their own profile, so the server does it after the password really changed.

It is also used by `scripts/seed.mjs`, which is a command-line tool, not part of the web app.

`src/lib/supabase.ts` imports `server-only`, so building a browser bundle that imports it fails. Keep it that way.

`adminClient` sets an `x-actor-id` header with the checked user's id. The audit trigger reads it to name who acted. See [database-and-security.md](database-and-security.md).

## Data flow

Write: form in the browser, server action, validation in `src/lib/validate.ts`, insert through the user's client, database column limits and row rules, audit trigger, `revalidatePath` to refresh the page.

Read: server component, user's client, rows the database allows, HTML.

Validation is done twice on purpose: the server checks first for friendly messages, and the database has its own limits and checks.

Times are handled as Philippine time (`Asia/Manila`). Appointment times from the form are read as +08:00.

## File upload and download

Upload (`uploadLabResult`):

1. Role must be staff or doctor.
2. File must exist and be 4 MB or smaller. The browser form also checks this before sending. `next.config.ts` allows a 5 MB body so the form text fits too.
3. The server reads the first bytes and decides the type: PDF, PNG or JPEG. The file name and the browser's claim are ignored.
4. It stores the file in the private `lab-results` bucket at `<patient id>/<random uuid>.<ext>`.
5. It inserts the `lab_results` row. If that fails, it removes the stored file.

Download (`/files/lab/[id]`):

1. Role must be patient, staff or doctor.
2. It reads the `lab_results` row with the user's client. Row rules return nothing for someone else's file, which becomes a 404.
3. It asks Storage for a signed link valid for 60 seconds, with a clean download name.
4. It redirects the browser to that link, with `Cache-Control: private, no-store`.

The signed link is made with the user's own session, so storage rules apply as well.

## Security headers

`next.config.ts` (with `src/lib/csp.mjs`) sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, a strict `Referrer-Policy`, a `Permissions-Policy` that turns off camera, microphone, geolocation, payment and USB, and in production `Strict-Transport-Security`. `poweredByHeader` is off.

Two Content-Security-Policies exist:

- Public pages (static, so no nonce is possible) keep `unsafe-inline` for scripts. The static policy applies to every path except the signed-in prefixes (matched as whole segments, so `/portalx` is public).
- Signed-in routes (`/portal`, `/staff`, `/prescriptions`, `/change-password`, `/files`, `/account`) get a per-request nonce from `src/proxy.ts`: `script-src 'self' 'nonce-...' 'strict-dynamic'`, no `unsafe-inline`. `style-src` still allows `unsafe-inline`.

`unsafe-eval` is added in development only. `/files` responses also get `Cache-Control: private, no-store`.

## Rate limiting

`src/lib/rate-limit.ts` limits failed sign-ins and password checks: 10 failures per 10 minutes per email plus address (the hard block, so one address cannot lock the real owner out elsewhere), 50 per hour per email, and 30 per 10 minutes per address. The counts are in memory, so a deployment with several instances needs a shared store (Redis or a Supabase table).

The client address comes from the header named in `TRUSTED_IP_HEADER` if set (use one your host sets itself, such as `x-vercel-forwarded-for` or `cf-connecting-ip`). Otherwise, in production, the rightmost `x-forwarded-for` entry is used, which is correct only behind exactly one proxy that appends to it; in development the first entry is used. If no address is known, only the per-email ceiling applies. Never rely on the first `x-forwarded-for` entry in production: the client writes it.

## Public site pieces

`src/lib/clinic.ts` holds all sample public content (pages, hours, contact, services, doctors, FAQ). Editing that file changes the whole public site. Art and blocks are in `src/components/site/`. Look and motion are explained in [design.md](design.md).
