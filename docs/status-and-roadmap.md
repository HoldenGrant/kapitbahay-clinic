# Status and roadmap

## Current state

- **It is a demo.** Fake data, fake clinic details, sample doctors. Do not use it for real patients.
- All features in [overview.md](overview.md) are built. Public site, patient portal, staff and doctor tools.
- Nothing is deployed anywhere. It runs locally.
- The three stock photos are placeholders.

### The kept Supabase project

The Supabase project kept from earlier work holds an **older, smaller seed**: four accounts (a doctor, a staff member, `patient1`, `patient2`).

The current `scripts/seed.mjs` creates more: three doctors, one staff member, five patients with visits, prescriptions, labs, bills and appointments. It has **not been run** on the kept project. It refuses to run there, because that project already has accounts.

Options:
- Keep using the small seed.
- Make a new project and seed it (see [setup.md](setup.md)).
- Delete the demo data and reseed (see [setup.md](setup.md), "Reseeding").

The kept project's database should also be checked to match `0001_init.sql`. That was not compared for these docs (no database access was used).

## Open to-dos

- Click through every signed-in page in a real browser. See [testing.md](testing.md).
- Verify the audit actor on the hosted project.
- Run the enriched seed on a fresh project.
- Replace sample copy with real copy. See [design.md](design.md).
- Rotate the Supabase secret key of the kept project as a precaution. It was printed once in an agent session transcript. It costs little and removes the doubt.
- Decide whether disabling a user should be a button in the app.

## Before real patients

Do not skip any of these. The project has had no independent security review.

- [ ] A qualified person reviews the security and tests on the real project.
- [ ] Multi-factor sign-in for staff and doctors (not built), and for the Supabase and hosting accounts.
- [ ] Password reset for forgotten passwords (not built).
- [ ] Record editing and corrections (not built; records cannot be changed or removed in the app).
- [ ] A record of who **viewed** each record (the audit log only covers changes).
- [ ] Malware scanning of uploaded files.
- [ ] Rate limiting or bot protection on login. Sign-ins pass through your server, so Supabase's per-address limits see the server, not each visitor.
- [ ] A finished privacy notice, reviewed by a lawyer (`src/app/(site)/privacy/page.tsx` is a draft).
- [ ] Data Privacy Act (RA 10173) duties: appoint a Data Protection Officer, check National Privacy Commission registration, do a privacy impact assessment, write a breach response plan, set a retention period.
- [ ] Backups on a paid Supabase plan, and a practised restore.
- [ ] Choose the hosting and data region on purpose, and sign the data processing agreement.
- [ ] Staff training: ID checks, handing over temporary passwords, what to do when a patient forgets a password, how to disable a leaver.
- [ ] Delete all demo accounts and data (simplest: a new Supabase project).
- [ ] Replace stock photos with the clinic's own, and sample doctor illustrations with real portraits (with consent).
- [ ] Replace sample doctors, hours, address, phone and email with real details.
- [ ] Keep software updated (`npm audit`).
- [ ] HTTPS only. Secret key only in the host's private settings.

## Deployment notes

High level only. Nothing has been deployed.

- A natural fit is **Vercel** for the app and **Supabase** for the database, as the demo already assumes.
- Set `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` in the host's private environment settings. None of them is public.
- The app needs Node 22 or newer. Build with `npm run build`, start with `npm run start`.
- The session cookie is `secure` only in production, so serve it over HTTPS.
- Check that the hosting region and Supabase region make sense for Philippine patient data.
- **Not recommended with real data until the checklist above is done.**
