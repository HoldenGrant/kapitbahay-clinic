# Documentation index

All of these describe the demo as the code actually works today. Where this is not certain, the page says so.

## For the clinic owner

- [overview.md](overview.md): what the site does for each kind of user, and every page.
- [user-guides.md](user-guides.md): step-by-step tasks for patients, front desk and doctors.
- [status-and-roadmap.md](status-and-roadmap.md): where things stand, and what must happen before real patients.
- [decisions.md](decisions.md): short list of choices made, and why.

## For the person setting it up

- [setup.md](setup.md): new Supabase project to first login.
- [testing.md](testing.md): what was tested, and what was never tested.

## For developers

- [architecture.md](architecture.md): stack, folders, request flow, login and roles, file handling.
- [database-and-security.md](database-and-security.md): tables, row rules, storage rules, audit log, test proof, limits.
- [design.md](design.md): design system, motion rules, photos and credits.

## Quick facts

- Stack: Next.js 16, React 19, Tailwind 4, Supabase (Postgres, Auth, Storage).
- One SQL file builds the whole database: `supabase/migrations/0001_init.sql`.
- Commands live in `package.json`: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `seed`.
- Back to the [project README](../README.md).
