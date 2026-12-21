# Database and security

Everything is in one file: `supabase/migrations/0001_init.sql`. It is meant to be run once, in a new Supabase project. It is not safe to run twice.

The rule of thumb at the top of the file: **nothing is allowed unless a grant AND a row policy both allow it.**

## Tables

All tables are in the `public` schema. Helper functions live in a `private` schema that the API does not expose.

### `profiles`

One row per login. Created by the server (or SQL Editor), never by the user.

| Column | Purpose |
| --- | --- |
| `id` | Same as the Supabase login user id. Cannot be deleted while referenced |
| `role` | `patient`, `staff` or `doctor` |
| `full_name` | 2 to 120 characters |
| `must_change_password` | True for new accounts until the first password change |
| `created_at` | When it was made |

### `patients`

One row per patient (same `id` as their profile).

| Column | Purpose |
| --- | --- |
| `id` | Same as the profile id |
| `patient_no` | Automatic, like `P-00001`. Unique |
| `email` | Up to 254 characters |
| `date_of_birth` | After 1900-01-01 |
| `sex` | `female` or `male` |
| `phone`, `address` | Optional. Up to 30 and 300 characters |
| `created_by` | The staff user who registered them |
| `created_at` | When |

### `appointments`

| Column | Purpose |
| --- | --- |
| `id`, `patient_id` | Key and owner |
| `requested_at` | Time the patient wants |
| `reason` | 3 to 500 characters |
| `status` | `pending` (default), `approved`, `declined`, `completed`, `cancelled` |
| `staff_note` | Optional note to the patient, up to 500 characters |
| `created_at` | When |

### `visits`

| Column | Purpose |
| --- | --- |
| `patient_id` | Whose visit |
| `doctor_id` | Filled in automatically with the signed-in doctor. Cannot be set by the user |
| `visit_date` | Defaults to today in Manila |
| `complaint`, `diagnosis` | Required, up to 1000 characters |
| `notes` | Optional, up to 4000. The patient can read them |

### `prescriptions`

`patient_id`, `doctor_id` (automatic, as above), `medication` (up to 200), `dosage` (up to 200), `instructions` (up to 1000), `created_at`.

### `lab_results`

| Column | Purpose |
| --- | --- |
| `patient_id`, `title` | Owner and a 2 to 200 character title |
| `file_path` | Unique. Must start with `<patient_id>/`, so a file lives in its own patient's folder |
| `mime_type` | Only PDF, PNG or JPEG |
| `size_bytes` | 1 byte to 4 MB |
| `uploaded_by` | Filled in automatically. Must be the signed-in clinic user |

### `bills`

`patient_id`, `description` (2 to 300), `amount` (more than 0, two decimals), `paid_at` (empty means unpaid), `created_by` (automatic), `created_at`.

### `audit_log`

`id`, `at`, `actor` (user id, or empty), `action` (INSERT, UPDATE or DELETE), `table_name`, `row_id`. It stores ids only, never medical content.

## Who can see and change what (row rules)

Row level security is on for all eight tables. Plain-language version:

**Anyone not signed in (`anon`)**: nothing. They have no grants on any table.

**A signed-in account with no profile, or with an unchanged temporary password**: the database treats their role as empty. They see only their own profile row. They see no patient data and no files.

**Patient**
- Sees only rows where `patient_id` is their own: patient record, appointments, visits, prescriptions, labs, bills.
- Sees their own profile, all doctors' names, and the name of anyone who wrote their own visits or prescriptions (even if that person was later disabled).
- Can insert an appointment for themselves. It must be `pending` and in the future.
- Can cancel their own `pending` appointment. They cannot change the note, the time or anything else.
- Cannot write anything else, and cannot delete anything.

**Staff**
- Sees every profile, patient, appointment, visit, prescription, lab result and bill.
- Can change appointment status and note, within the allowed moves.
- Can add lab results (file and record) and bills, and mark bills paid.
- Cannot write visits or prescriptions. Cannot change roles.

**Doctor**
- Everything staff can do.
- Can also add visits and prescriptions, always under their own name.

**Nobody through the API** can edit or delete visits, prescriptions, patients, labs or bills (apart from the one-time "mark paid" and the appointment status rules). There are no such grants. This is why corrections are not possible yet. See [status-and-roadmap.md](status-and-roadmap.md).

**Audit log**: no access for `anon` or signed-in users. The server key can only read it.

## Grants

Supabase normally gives its `anon` and `authenticated` roles access to everything. The migration first takes all of that back. It then adds back only what is needed, often down to single columns:

- Read (select) on the seven data tables for `authenticated`.
- Insert only on named columns, for example appointments get `patient_id`, `requested_at`, `reason`. A user cannot set `status`, `doctor_id` or `uploaded_by` themselves.
- Update only on `status` and `staff_note` of appointments and `paid_at` of bills.
- The `service_role` (server key) gets full access to the seven data tables, but **only select** on `audit_log`.

## Triggers

**`guard_appointment`** (before update). When a signed-in user changes an appointment:
- Patients: only `pending` to `cancelled`, and the staff note must stay as it was.
- Staff and doctors: `pending` to `approved` or `declined`; `approved` to `completed` or `declined`. Anything else (for example going back to `pending`) fails. They may change the note without changing status.

**`guard_bill`** (before update). A bill can go from unpaid to paid once. The database replaces the time with its own `now()`. A paid bill cannot be changed or unpaid.

Both triggers skip the check when there is no signed-in user (server key or SQL Editor).

**`audit`** (after insert, update, delete) on `profiles`, `patients`, `appointments`, `visits`, `prescriptions`, `lab_results` and `bills`. It writes who, what, which table and which row.

### How the audit actor is found

- If a signed-in user made the change, the actor is that user (`auth.uid()`).
- Server-key writes have no signed-in user. So the app sends a header, `x-actor-id`, holding the id of the staff member it already checked (`adminClient(actorId)` in `src/lib/supabase.ts`). The trigger reads it from Postgres's `request.headers` setting.
- A signed-in user's own id always wins. Visitors who are not signed in cannot write at all. So the header cannot be used to fake someone else.
- Seed script and SQL Editor changes have no header. The actor is empty.

To check it works on the real project, see [testing.md](testing.md).

## Storage

Bucket `lab-results`:
- Private (no public links).
- Max file size 4 MB. Allowed types: PDF, PNG, JPEG.
- Files are named `<patient id>/<random name>`.

Rules on stored files:
- **Read:** clinic users, or a patient for files in their own folder.
- **Upload:** clinic users only, and only into the folder of a patient that exists.
- **Delete:** clinic users only, and only for a file that has no `lab_results` row. This is only for cleaning up an upload whose record failed to save.
- No rule for editing or replacing files.

Downloads use signed links that last 60 seconds. See [architecture.md](architecture.md).

## Disabling a departing staff member or doctor

1. Ban the user in Supabase **Authentication > Users**.
2. Remove their clinic access at once in the SQL Editor:

```sql
update public.profiles set role = 'patient' where id = 'PASTE-USER-ID';
```

Their name stays on the visits and prescriptions they wrote, and patients they treated can still see it. The tests cover this. A disabled doctor sees no records.

## How the PGlite tests prove it

`tests/rls.test.mjs` starts an in-memory Postgres (PGlite). It adds small stand-ins for Supabase's `auth` and `storage` parts. Then it runs the **real** migration file and acts as each kind of user. What it checks:

1. Every public table has row security on and at least one policy.
2. The lab bucket is private, with the type and size limits.
3. Patient A sees only their own rows in every table and in storage, and cannot read the audit log.
4. `anon` is denied everywhere.
5. An account with no profile, or an unchanged temporary password, sees no records and cannot clear its own flag.
6. A patient cannot write records, bills, prescriptions, files or change a role.
7. A patient can request and cancel, but cannot self-approve, backdate, or touch another patient's appointments.
8. Staff can manage appointments, bills and lab files, but cannot write visits or prescriptions, and the bill time is the server's.
9. A doctor can add visits and prescriptions under their own name only.
10. Writes appear in the audit log.
11. The server key can create accounts but cannot change or delete the audit log.
12. A disabled doctor's name stays visible only to patients they treated.
13. The audit log names the actor behind server-key writes, and a user cannot spoof it.

Run with `npm test`. More in [testing.md](testing.md).

## Honest limits

- **Tests use stand-ins.** They prove the SQL rules, not Supabase itself. Real Auth, Storage and the API layer were not tested by these tests.
- **The header route is unverified on the hosted project.** It depends on Supabase passing request headers into Postgres.
- **Staff and doctors can see every patient.** There is no "my patients only".
- **No record of who viewed anything.** The audit log covers changes only.
- **The audit log is not a full history.** It shows who changed which row, not what changed. File uploads to Storage are not logged on their own (the lab record is).
- **The server key has wide power.** It can change any of the seven data tables. It is held by the server only. Treat it as a master key.
- **Some limits are only in the app**, for example a visit date in the future, and appointments more than a year away. The database does not stop them.
- **No corrections.** A wrong record cannot be edited or removed from the app.
- **Disabled-user step is manual** (two steps above).
- **Passwords:** minimum length 12 depends on the Supabase setting. The app also checks 12 to 72 when users change it.
- **No independent security review**, no rate limiting of our own, no malware scan on uploads, no multi-factor sign-in.
