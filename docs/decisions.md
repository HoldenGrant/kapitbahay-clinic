# Decision log

Short entries. Each says what was decided and why.

## Demo first

**Decision:** build a demo with fake data before anything real.
**Why:** the owner can see and judge it. Mistakes cost nothing. Real patient data needs legal and security work that is not done. See [status-and-roadmap.md](status-and-roadmap.md).

## Next.js and Supabase

**Decision:** Next.js (server-rendered pages, server actions) with Supabase for database, login and files.
**Why:** one small codebase, no custom server, and the database can enforce access rules itself. Supabase has a free plan that is enough for a demo.

## No public sign-up. Staff register patients.

**Decision:** patients cannot create accounts. Staff create them in person and hand over a temporary password. The first login forces a new password.
**Why:** a clinic should know who each patient is. It also removes spam accounts. Supabase sign-ups and anonymous sign-ins are switched off in [setup.md](setup.md).

## Rules enforced by the database, not only the screens

**Decision:** row level security, column grants and triggers in `0001_init.sql` decide who can read and write. The pages check roles as well.
**Why:** a bug in a page then cannot leak or change records. The rules are tested against the real SQL (see [database-and-security.md](database-and-security.md)).

## The service key stays on the server

**Decision:** the secret (service-role) key is used in two actions and the seed script only, always after a role check. It is never sent to the browser.
**Why:** it skips all row rules. Limiting where it appears limits the damage of a mistake. If it ever leaks or is printed somewhere, rotate it. See [architecture.md](architecture.md).

## Role comes from the database

**Decision:** the role is read from `profiles`, not from the login token.
**Why:** token metadata can be edited by the user. The profile table cannot be edited by users.

## Olive and cream replaced teal and mango

**Decision:** the earlier teal and mango look was replaced by an olive and cream look with Instrument Serif and Inter, in the style of hevahealth.com (original work only).
**Why:** the owner asked for that reference, and it suits a calm clinic. One look is now used on public and signed-in pages. See [design.md](design.md).

_Update (2026-12-18): headings and the wordmark later changed from Instrument Serif to Fraunces; Inter stays for body text._


## No stock photos for named doctors

**Decision:** doctors are shown as labelled illustrations, not stock photos.
**Why:** a stranger's face under a made-up name would be misleading. Stock photos are used only for rooms and general scenes, with credits.

## Impeccable design-hook findings

The design review hook (Impeccable) raised two points.

- **Header active-page indicator:** judged a **false positive**. The header already marks the current page with `aria-current="page"` and a sage background (`SiteHeader.tsx`). No change.
- **Emergency notes:** changed to **full borders**. Today the emergency boxes on the Patient guide and Contact pages use a full clay border on an apricot fill, with clay text (the Privacy draft warning uses the same style). The footer emergency line is clay text. The code shows the result, not the tool's exact wording.

## Corrections not built yet

**Decision:** records cannot be edited or deleted in the app for now.
**Why:** medical records need a careful, auditable way to correct mistakes. That was left for a later, deliberate design. It is on the "before real patients" list.
