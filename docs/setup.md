# Setup

From nothing to your first login. About 15 minutes. Use a **new, empty** Supabase project, with demo data only.

You need:
- [Node.js](https://nodejs.org) 22 or newer.
- A free account at [supabase.com](https://supabase.com).

Run all commands in the project folder.

## 1. Create the Supabase project

Create a new project. Wait until it is ready. The free plan is enough for a demo.

## 2. Create the database

1. In the project, open **SQL Editor**.
2. Paste the whole of `supabase/migrations/0001_init.sql`.
3. Press **Run**. Run it **once**. It should report success.

If you run it twice it fails, because the tables already exist. Do not try to repair that by hand. Make a new project instead.

## 3. Change the sign-in settings

Do this before adding any users.

1. **Authentication > Sign In / Providers**: turn **off** "Allow new users to sign up".
2. Make sure **anonymous sign-ins** are **off**.
3. Under the **Email** provider, set the **minimum password length to 12**.

Why: patients are registered by staff. Nobody should be able to create their own account.

## 4. Add your keys

Copy the example file, then edit the copy:

```bash
cp .env.example .env.local
```

Fill in:

| Name | Where to find it | Watch out |
| --- | --- | --- |
| `SUPABASE_URL` | Project Settings > Data API | Must look like `https://<ref>.supabase.co` with **no** `/rest/v1/` at the end. A URL with that suffix breaks login and seeding |
| `SUPABASE_ANON_KEY` | Project Settings > API Keys | The publishable key (or old `anon` key) |
| `SUPABASE_SERVICE_ROLE_KEY` | Same page | The secret key (or old `service_role` key) |
| `SEED_PASSWORD` | You choose | Optional. One shared demo password, 12 or more characters. Leave blank for random ones |

Key safety:
- The secret key can read and change everything. It stays on the server. Never put it in the browser, in git, in chat or in a screenshot.
- `.env.local` is already ignored by git.
- **If the secret key was ever pasted or printed anywhere** (a chat, a terminal log, a shared screen, an AI assistant session), rotate it in Supabase as a precaution, then update `.env.local`. In this project's history it was printed once in an agent session transcript, so rotating the key of that project is recommended. No values are written in these docs.

## 5. Install and add demo data

```bash
npm install
npm run seed -- --confirm-demo-data
```

The seed:
- Needs `--confirm-demo-data`. Without it, it does nothing.
- Refuses to run if the project already has any profile rows. It says "this project already has accounts".
- Refuses if it cannot read the database (for example if step 2 was skipped).
- Creates three doctors, one front-desk account and five patients, with visits, prescriptions, sample lab PDFs, bills and appointments.
- Prints every login **once**. Save the table now. Passwords are not stored anywhere else.
- Marks `patient2@example.com` as needing a password change at first login. The others can log in directly.

The logins use `example.com` addresses: `doctor@example.com`, `doctor2@example.com`, `doctor3@example.com`, `staff@example.com`, `patient1@example.com` to `patient5@example.com`.

If the seed stops half way, some accounts may exist. It will then refuse to run again. Start again with a new project.

### Reseeding

The seed will not run on a project that already has data. To reseed, the demo data must be deleted first. The simplest and safest way is a **new Supabase project**, then repeat steps 2 to 5.

Deleting by hand is possible but fiddly. Rows have to go in this order: stored lab files (use the **Storage** screen), then lab results, bills, prescriptions, visits, appointments, patients, profiles, and last the users in **Authentication > Users**. The audit log cannot be cleared through the app's server key. Only do this for demo data.

## 6. Start and log in

```bash
npm run dev
```

Open <http://localhost:3000> and press **Log in**.

- A doctor or staff login goes to `/staff`.
- A patient login goes to `/portal`.
- `patient2@example.com` is sent to `/change-password` first. Choose a new password of 12 to 72 characters, different from the temporary one.

For a production-style run:

```bash
npm run build
npm run start
```

## Adding a real staff member or doctor later

(Only once the "before real patients" list is done. See [status-and-roadmap.md](status-and-roadmap.md).)

1. Create the user in **Authentication > Users**.
2. Copy the user's ID.
3. In the SQL Editor:

```sql
insert into public.profiles (id, role, full_name, must_change_password)
values ('PASTE-USER-ID', 'staff', 'Full Name', true);  -- or 'doctor'
```

Patients are never added this way. Staff add them from **Patients > New patient** in the app.

## Things that go wrong

| What you see | Likely cause |
| --- | --- |
| Login page says "Sign-in is not configured yet" | `.env.local` missing, or `SUPABASE_URL` / `SUPABASE_ANON_KEY` empty. Restart `npm run dev` after editing |
| Seed says "Cannot read the database" | Step 2 was skipped, or the URL has `/rest/v1/` on the end |
| Seed says "already has accounts" | Working as designed. Use a new project |
| "Email or password is incorrect, or too many attempts" | Wrong password, or Supabase rate limits |
| New patient: "Could not create the account" | That email is already registered |
| Password change says it is too weak or the same | Choose a longer, different one |

Next: [user-guides.md](user-guides.md).
