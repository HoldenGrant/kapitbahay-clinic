// Applies the real migration to an in-process Postgres (PGlite) with small stand-ins
// for the parts Supabase provides, then attacks it as each kind of user.
import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { before, test } from "node:test";

const SUPABASE_STUBS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  -- Supabase's permissive defaults, which the migration must undo
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(),
    bucket_id text references storage.buckets, name text);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select (string_to_array(name, '/'))[1:cardinality(string_to_array(name, '/')) - 1] $$;
  grant usage on schema storage to anon, authenticated, service_role;
  grant all on storage.objects, storage.buckets to anon, authenticated, service_role;
`;

const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const A = id(1), B = id(2), STAFF = id(3), DOCTOR = id(4), TEMP = id(5), STRANGER = id(6);
const DATA_TABLES = ["appointments", "visits", "prescriptions", "lab_results", "bills"];
const db = new PGlite();

/** Run SQL as a signed-in user (or "anon"), the way Supabase's API would. */
async function as(user, sql, params) {
  await db.exec(`set role ${user === "anon" ? "anon" : "authenticated"}`);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user === "anon" ? "" : user]);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}
const rows = async (user, sql, params) => (await as(user, sql, params)).rows;
const denied = (user, sql, params) =>
  assert.rejects(as(user, sql, params), /permission denied|row-level security|only cancelling|cannot change|only be marked/i, sql);
const changesNothing = async (user, sql) => assert.equal((await as(user, sql)).affectedRows, 0, sql);

before(async () => {
  await db.exec(SUPABASE_STUBS);
  for (const f of readdirSync("supabase/migrations").sort())
    await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"));

  for (const [uid, role, name, temp] of [
    [A, "patient", "Patient A", false], [B, "patient", "Patient B", false],
    [STAFF, "staff", "Front Desk", false], [DOCTOR, "doctor", "Dr Demo", false],
    [TEMP, "patient", "Temp Password", true],
  ]) {
    await db.query("insert into auth.users values ($1)", [uid]);
    await db.query("insert into profiles (id, role, full_name, must_change_password) values ($1,$2,$3,$4)", [uid, role, name, temp]);
  }
  await db.query("insert into auth.users values ($1)", [STRANGER]); // signed up, no profile
  for (const p of [A, B, TEMP]) {
    await db.query("insert into patients (id, email, date_of_birth, sex) values ($1,'x@example.com','1990-01-01','female')", [p]);
    await db.query("insert into appointments (patient_id, requested_at, reason) values ($1, now() + interval '1 day', 'Check-up')", [p]);
    await db.query("insert into visits (patient_id, doctor_id, complaint, diagnosis) values ($1,$2,'Cough','Cold')", [p, DOCTOR]);
    await db.query("insert into prescriptions (patient_id, doctor_id, medication, dosage, instructions) values ($1,$2,'Demo med','1 tab','After meals')", [p, DOCTOR]);
    await db.query("insert into lab_results (patient_id, title, file_path, mime_type, size_bytes) values ($1,'CBC',$2,'application/pdf',10)", [p, `${p}/cbc.pdf`]);
    await db.query("insert into bills (patient_id, description, amount) values ($1,'Consultation',500)", [p]);
    await db.query("insert into storage.objects (bucket_id, name) values ('lab-results', $1)", [`${p}/cbc.pdf`]);
  }
});

test("every public table has row level security and at least one policy", async () => {
  const bad = await db.query(`select relname from pg_class c join pg_namespace n on n.oid = relnamespace
    where nspname = 'public' and relkind = 'r' and (not relrowsecurity
      or not exists (select 1 from pg_policy where polrelid = c.oid))`);
  assert.deepEqual(bad.rows, []);
});

test("lab bucket is private with type and size limits", async () => {
  const [bucket] = (await db.query("select * from storage.buckets")).rows;
  assert.equal(bucket.public, false);
  assert.equal(Number(bucket.file_size_limit), 4 * 1024 * 1024);
  assert.deepEqual(bucket.allowed_mime_types, ["application/pdf", "image/png", "image/jpeg"]);
});

test("patient A sees only their own rows in every table and in storage", async () => {
  for (const t of DATA_TABLES) {
    const seen = await rows(A, `select patient_id from ${t}`);
    assert.deepEqual(seen.map((r) => r.patient_id), [A], t);
  }
  assert.deepEqual((await rows(A, "select id from patients")).map((r) => r.id), [A]);
  const profiles = (await rows(A, "select id from profiles")).map((r) => r.id).sort();
  assert.deepEqual(profiles, [A, DOCTOR], "own profile and doctors only");
  assert.deepEqual((await rows(A, "select name from storage.objects")).map((r) => r.name), [`${A}/cbc.pdf`]);
  await denied(A, "select * from audit_log");
});

test("anon sees nothing", async () => {
  for (const t of ["profiles", "patients", "audit_log", ...DATA_TABLES]) await denied("anon", `select * from ${t}`);
  assert.deepEqual(await rows("anon", "select * from storage.objects"), []);
});

test("an account without a profile, or with an unchanged temporary password, sees no records", async () => {
  for (const user of [STRANGER, TEMP]) {
    for (const t of ["patients", ...DATA_TABLES]) assert.deepEqual(await rows(user, `select * from ${t}`), [], t);
    assert.deepEqual(await rows(user, "select * from storage.objects"), []);
  }
  assert.equal((await rows(TEMP, "select * from profiles")).length, 1);
  await denied(TEMP, "update profiles set must_change_password = false");
});

test("patient cannot write records, bills, prescriptions, files or their role", async () => {
  await denied(A, "insert into visits (patient_id, complaint, diagnosis) values ($1,'xx','yy')", [A]);
  await denied(A, "insert into prescriptions (patient_id, medication, dosage, instructions) values ($1,'xx','1','yy')", [A]);
  await denied(A, "insert into lab_results (patient_id, title, file_path, mime_type, size_bytes) values ($1,'xx',$2,'application/pdf',1)", [A, `${A}/x.pdf`]);
  await denied(A, "insert into bills (patient_id, description, amount) values ($1,'xx',1)", [A]);
  await denied(A, "insert into storage.objects (bucket_id, name) values ('lab-results', $1)", [`${A}/x.pdf`]);
  await changesNothing(A, "update bills set paid_at = now()");
  await changesNothing(A, "delete from storage.objects");
  for (const t of DATA_TABLES) await denied(A, `delete from ${t}`);
  await denied(A, "update visits set diagnosis = 'x'");
  await denied(A, "update prescriptions set dosage = 'x'");
  await denied(A, "update bills set amount = 1");
  await denied(A, "update patients set phone = 'x'");
  await denied(A, "update profiles set role = 'doctor' where id = $1", [A]);
  await denied(A, "insert into profiles (id, role, full_name) values ($1,'doctor','Me')", [STRANGER]);
  await denied(STRANGER, "insert into profiles (id, role, full_name) values ($1,'staff','Me')", [STRANGER]);
});

test("patient can request and cancel, but cannot self-approve or touch B's appointments", async () => {
  const request = "insert into appointments (patient_id, requested_at, reason) values ($1, now() + interval '2 days', 'Follow-up') returning id, status";
  const [mine] = await rows(A, request, [A]);
  assert.equal(mine.status, "pending");
  await denied(A, request, [B]);
  await denied(A, "insert into appointments (patient_id, requested_at, reason, status) values ($1, now() + interval '1 day', 'xxx', 'approved')", [A]);
  await denied(A, "insert into appointments (patient_id, requested_at, reason) values ($1, now() - interval '1 day', 'past')", [A]);
  await denied(A, "update appointments set status = 'approved' where id = $1", [mine.id]);
  await denied(A, "update appointments set staff_note = 'ok' where id = $1", [mine.id]);
  await denied(A, "update appointments set status = 'cancelled', staff_note = 'x' where id = $1", [mine.id]);
  await denied(A, "update appointments set requested_at = now() where id = $1", [mine.id]);
  assert.equal((await as(A, `update appointments set status = 'cancelled' where patient_id = '${B}'`)).affectedRows, 0);
  assert.equal((await as(A, `update appointments set status = 'cancelled' where id = '${mine.id}'`)).affectedRows, 1);
  await changesNothing(A, `update appointments set status = 'cancelled' where id = '${mine.id}'`);
});

test("staff manage appointments, bills and lab files but cannot write visits or prescriptions", async () => {
  assert.equal((await rows(STAFF, "select * from patients")).length, 3);
  await denied(STAFF, "insert into visits (patient_id, complaint, diagnosis) values ($1,'xx','yy')", [A]);
  await denied(STAFF, "insert into prescriptions (patient_id, medication, dosage, instructions) values ($1,'xx','1','yy')", [A]);
  await denied(STAFF, "update profiles set role = 'doctor' where id = $1", [STAFF]);

  await as(STAFF, `update appointments set status = 'approved' where patient_id = '${B}'`);
  await as(STAFF, `update appointments set status = 'completed' where patient_id = '${B}'`);
  await denied(STAFF, "update appointments set status = 'pending' where patient_id = $1", [B]);

  await as(STAFF, "insert into bills (patient_id, description, amount) values ($1,'Lab fee',250)", [A]);
  await as(STAFF, `update bills set paid_at = '2000-01-01' where patient_id = '${B}'`);
  const [bill] = (await db.query("select paid_at from bills where patient_id = $1", [B])).rows;
  assert.ok(bill.paid_at.getFullYear() > 2000, "server time is used");
  await denied(STAFF, "update bills set paid_at = null where patient_id = $1", [B]);

  const path = `${A}/new.pdf`;
  await as(STAFF, "insert into storage.objects (bucket_id, name) values ('lab-results', $1)", [path]);
  await as(STAFF, "insert into lab_results (patient_id, title, file_path, mime_type, size_bytes) values ($1,'X-ray',$2,'application/pdf',5)", [A, path]);
  await changesNothing(STAFF, `delete from storage.objects where name = '${path}'`);
  await denied(STAFF, "insert into storage.objects (bucket_id, name) values ('lab-results', 'nobody/x.pdf')");
  await assert.rejects(as(STAFF, "insert into lab_results (patient_id, title, file_path, mime_type, size_bytes) values ($1,'Wrong',$2,'application/pdf',5)", [A, `${B}/y.pdf`]), /check constraint/);
});

test("doctor can add visits and prescriptions, under their own name only", async () => {
  await as(DOCTOR, "insert into visits (patient_id, complaint, diagnosis) values ($1,'Fever','Flu')", [A]);
  await as(DOCTOR, "insert into prescriptions (patient_id, medication, dosage, instructions) values ($1,'Demo med','1 tab','Nightly')", [A]);
  await denied(DOCTOR, "insert into visits (patient_id, doctor_id, complaint, diagnosis) values ($1,$2,'xx','yy')", [A, STAFF]);
  assert.equal((await rows(A, "select * from visits")).length, 2);
});

test("writes are recorded in the audit log", async () => {
  const log = await db.query("select * from audit_log where actor = $1 and table_name = 'visits' and action = 'INSERT'", [DOCTOR]);
  assert.equal(log.rows.length, 1);
});

test("the server key can create accounts but cannot alter the audit log", async () => {
  const asServer = async (sql) => {
    await db.exec("set role service_role");
    try {
      return await db.query(sql);
    } finally {
      await db.exec("reset role");
    }
  };
  await db.query("insert into auth.users values ($1)", [id(7)]);
  await asServer(`insert into profiles (id, role, full_name, must_change_password) values ('${id(7)}','patient','New Person',true)`);
  await asServer(`insert into patients (id, email, date_of_birth, sex) values ('${id(7)}','n@example.com','2000-01-01','male')`);
  await assert.rejects(asServer("delete from audit_log"), /permission denied/);
  await assert.rejects(asServer("update audit_log set actor = null"), /permission denied/);
});

test("a disabled doctor's name stays visible only to the patients they treated", async () => {
  const OTHER = id(8); // a patient with no records from this doctor
  await db.query("insert into auth.users values ($1)", [OTHER]);
  await db.query("insert into profiles (id, role, full_name) values ($1,'patient','Other')", [OTHER]);
  await db.query("update profiles set role = 'patient' where id = $1", [DOCTOR]); // README disable step
  const name = (user) => rows(user, "select full_name from profiles where id = $1", [DOCTOR]);
  try {
    for (const patient of [A, B]) assert.deepEqual(await name(patient), [{ full_name: "Dr Demo" }]);
    for (const user of [OTHER, TEMP, STRANGER]) assert.deepEqual(await name(user), []);
    assert.deepEqual(await rows(DOCTOR, "select * from visits"), [], "disabled doctor sees no records");
    await denied(DOCTOR, "insert into visits (patient_id, complaint, diagnosis) values ($1,'xx','yy')", [A]);
  } finally {
    await db.query("update profiles set role = 'doctor' where id = $1", [DOCTOR]);
  }
});

test("the audit log names the staff member behind server-key writes, and users cannot spoof it", async () => {
  const header = (actor) => db.query("select set_config('request.headers', $1, false)",
    [actor ? JSON.stringify({ "x-actor-id": actor }) : ""]);
  const lastActor = async () => (await db.query("select actor from audit_log order by id desc limit 1")).rows[0].actor;
  const serverWrite = async () => {
    await db.exec("set role service_role");
    try {
      await db.query("update profiles set full_name = full_name where id = $1", [A]);
    } finally {
      await db.exec("reset role");
    }
  };
  try {
    await header(STAFF);
    await serverWrite();
    assert.equal(await lastActor(), STAFF);
    await header(DOCTOR); // a signed-in user sending the header is still logged as themselves
    await as(STAFF, "insert into bills (patient_id, description, amount) values ($1,'Spoof try',1)", [A]);
    assert.equal(await lastActor(), STAFF);
    await header("");
    await serverWrite();
    assert.equal(await lastActor(), null);
    await header(STAFF);
    await denied("anon", "insert into bills (patient_id, description, amount) values ($1,'xx',1)", [A]);
  } finally {
    await header("");
  }
});
