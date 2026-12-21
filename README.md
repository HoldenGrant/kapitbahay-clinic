# Kapitbahay Clinic

A demo website for a family clinic in Cebu City. It has a public site and a private portal for patients, front-desk staff and doctors.

## Status

- This is a **demo**. All names, doctors, hours, contact details and records are fake.
- **Never run it with real patients.** It has not had an independent security review, and several safety features are not built yet. See [docs/status-and-roadmap.md](docs/status-and-roadmap.md).
- Nothing is deployed. It runs on your own computer, with your own Supabase project.

## What it does

- **Public site:** home, about, services, doctors, patient guide, contact, privacy notice (draft) and login.
- **Patients** log in to see their profile, visits, lab results, prescriptions and bills. They can request and cancel appointments.
- **Front-desk staff** register patients, upload lab files, add bills, mark bills paid and approve or decline appointments.
- **Doctors** do everything staff do. They also write visit notes and prescriptions.
- There is no public sign-up, online payment, email or SMS.

More detail: [docs/overview.md](docs/overview.md).

## Quick start

You need [Node.js](https://nodejs.org) 22 or newer and a new, empty [Supabase](https://supabase.com) project.

```bash
npm install
cp .env.example .env.local   # then fill in the three values; see docs/setup.md
npm run seed -- --confirm-demo-data
npm run dev
```

Open <http://localhost:3000>. The seed prints the demo logins once. Save them.

Before the seed will work you must run the SQL file `supabase/migrations/0001_init.sql` in your Supabase project and change a few Supabase settings. The full steps are in [docs/setup.md](docs/setup.md). Please follow them in order.

To only look at the public pages, `npm install` then `npm run dev` is enough. The login page will say sign-in is not configured.

## Checks

```bash
npm test            # database rules and input checks (no Supabase needed)
npm run typecheck
npm run lint
npm run build
```

What each one covers: [docs/testing.md](docs/testing.md).

## Documentation

Start with the index: [docs/README.md](docs/README.md).

| If you want to... | Read |
| --- | --- |
| Understand what the site does | [docs/overview.md](docs/overview.md) |
| Set it up from nothing | [docs/setup.md](docs/setup.md) |
| Use it day to day | [docs/user-guides.md](docs/user-guides.md) |
| Understand the code | [docs/architecture.md](docs/architecture.md) |
| Understand the database and security | [docs/database-and-security.md](docs/database-and-security.md) |
| See the look and the photo credits | [docs/design.md](docs/design.md) |
| See what was tested (and what was not) | [docs/testing.md](docs/testing.md) |
| See what is left to do | [docs/status-and-roadmap.md](docs/status-and-roadmap.md) |
| See why things were built this way | [docs/decisions.md](docs/decisions.md) |

Stock photo credits are also in [docs/photo-credits.md](docs/photo-credits.md) (public page: /photo-credits).
