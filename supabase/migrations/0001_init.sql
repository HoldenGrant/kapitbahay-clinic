-- Kapitbahay Clinic schema. Run once in the Supabase SQL editor.
-- Rule of thumb: nothing is allowed unless a grant AND a row policy below allow it.

create schema private; -- helper functions; not exposed through the API

---------------------------------------------------------------- tables
create table public.profiles (
  id uuid primary key references auth.users (id) on delete restrict,
  role text not null check (role in ('patient', 'staff', 'doctor')),
  full_name text not null check (length(btrim(full_name)) between 2 and 120),
  must_change_password boolean not null default false,
  created_at timestamptz not null default now()
);

create sequence public.patient_no_seq;

create table public.patients (
  id uuid primary key references public.profiles (id) on delete restrict,
  patient_no text not null unique
    default ('P-' || lpad(nextval('public.patient_no_seq')::text, 5, '0')),
  email text not null check (length(email) <= 254),
  date_of_birth date not null check (date_of_birth > date '1900-01-01'),
  sex text not null check (sex in ('female', 'male')),
  phone text check (length(phone) <= 30),
  address text check (length(address) <= 300),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id),
  requested_at timestamptz not null,
  reason text not null check (length(btrim(reason)) between 3 and 500),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'declined', 'completed', 'cancelled')),
  staff_note text check (length(staff_note) <= 500),
  created_at timestamptz not null default now()
);

create table public.visits (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id),
  doctor_id uuid not null default auth.uid() references public.profiles (id),
  visit_date date not null default ((now() at time zone 'Asia/Manila')::date),
  complaint text not null check (length(btrim(complaint)) between 2 and 1000),
  diagnosis text not null check (length(btrim(diagnosis)) between 2 and 1000),
  notes text check (length(notes) <= 4000),
  created_at timestamptz not null default now()
);

create table public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id),
  doctor_id uuid not null default auth.uid() references public.profiles (id),
  medication text not null check (length(btrim(medication)) between 2 and 200),
  dosage text not null check (length(btrim(dosage)) between 1 and 200),
  instructions text not null check (length(btrim(instructions)) between 2 and 1000),
  created_at timestamptz not null default now()
);

create table public.lab_results (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id),
  title text not null check (length(btrim(title)) between 2 and 200),
  file_path text not null unique,
  mime_type text not null check (mime_type in ('application/pdf', 'image/png', 'image/jpeg')),
  size_bytes integer not null check (size_bytes between 1 and 4194304),
  uploaded_by uuid default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  -- a file must live in its own patient's folder
  check (starts_with(file_path, patient_id::text || '/'))
);

create table public.bills (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id),
  description text not null check (length(btrim(description)) between 2 and 300),
  amount numeric(12, 2) not null check (amount > 0),
  paid_at timestamptz,
  created_by uuid default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now()
);

-- Who changed what, and when. Holds ids only, never medical content.
create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid, -- null = seed script or SQL editor
  action text not null,
  table_name text not null,
  row_id uuid not null
);

create index on public.appointments (patient_id);
create index on public.visits (patient_id);
create index on public.prescriptions (patient_id);
create index on public.lab_results (patient_id);
create index on public.bills (patient_id);

---------------------------------------------------------------- helpers
-- The signed-in user's role, read from the database (never from the login token's
-- user-editable metadata). NULL while a temporary password is still unchanged,
-- so such an account can see nothing but its own profile row.
create function private.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.profiles
  where id = auth.uid() and not must_change_password
$$;

create function private.is_clinic() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_role() in ('staff', 'doctor'), false)
$$;

create function private.guard_appointment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if; -- server key / SQL editor
  if new.status = old.status then
    if not private.is_clinic() then
      raise exception 'Only cancelling a pending appointment is allowed';
    end if;
  elsif private.is_clinic() then
    if not ((old.status = 'pending' and new.status in ('approved', 'declined'))
         or (old.status = 'approved' and new.status in ('completed', 'declined'))) then
      raise exception 'Cannot change appointment from % to %', old.status, new.status;
    end if;
  elsif not (old.status = 'pending' and new.status = 'cancelled'
             and new.staff_note is not distinct from old.staff_note) then
    raise exception 'Only cancelling a pending appointment is allowed';
  end if;
  return new;
end $$;

create trigger guard_appointment before update on public.appointments
  for each row execute function private.guard_appointment();

-- A bill can only go from unpaid to paid, stamped with the server's time.
create function private.guard_bill() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  if old.paid_at is not null or new.paid_at is null then
    raise exception 'A bill can only be marked paid once';
  end if;
  new.paid_at := now();
  return new;
end $$;

create trigger guard_bill before update on public.bills
  for each row execute function private.guard_bill();

create function private.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Writes made with the server key have no signed-in user; the app names the person in
  -- an x-actor-id request header. It is ignored whenever there is a signed-in user, and
  -- visitors who are not signed in cannot write at all, so it cannot be used to spoof.
  insert into public.audit_log (actor, action, table_name, row_id)
  values (coalesce(auth.uid(),
            (nullif(current_setting('request.headers', true), '')::json ->> 'x-actor-id')::uuid),
          tg_op, tg_table_name,
          case when tg_op = 'DELETE' then old.id else new.id end);
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles', 'patients', 'appointments', 'visits',
                           'prescriptions', 'lab_results', 'bills'] loop
    execute format('create trigger audit after insert or update or delete on public.%I
                    for each row execute function private.audit()', t);
  end loop;
end $$;

---------------------------------------------------------------- grants
-- Supabase grants everything to anon/authenticated by default. Take it all back.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema private from public;

grant usage on schema private to authenticated, service_role;
grant execute on function private.my_role(), private.is_clinic() to authenticated, service_role;

grant select on public.profiles, public.patients, public.appointments, public.visits,
  public.prescriptions, public.lab_results, public.bills to authenticated;
grant insert (patient_id, requested_at, reason) on public.appointments to authenticated;
grant update (status, staff_note) on public.appointments to authenticated;
grant insert (patient_id, visit_date, complaint, diagnosis, notes) on public.visits to authenticated;
grant insert (patient_id, medication, dosage, instructions) on public.prescriptions to authenticated;
grant insert (patient_id, title, file_path, mime_type, size_bytes) on public.lab_results to authenticated;
grant insert (patient_id, description, amount) on public.bills to authenticated;
grant update (paid_at) on public.bills to authenticated;

-- The server key (account creation and seeding only).
grant all on public.profiles, public.patients, public.appointments, public.visits,
  public.prescriptions, public.lab_results, public.bills to service_role;
grant usage on sequence public.patient_no_seq to service_role;
revoke all on public.audit_log from service_role;
grant select on public.audit_log to service_role;

---------------------------------------------------------------- row level security
alter table public.profiles enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.visits enable row level security;
alter table public.prescriptions enable row level security;
alter table public.lab_results enable row level security;
alter table public.bills enable row level security;
alter table public.audit_log enable row level security;

-- profiles: yourself; clinic sees all; signed-in users see doctors' names; patients also
-- see whoever wrote their own visits and prescriptions, even after that person's role
-- changes (for example when a departing doctor is disabled). No writes.
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or private.is_clinic()
         or (role = 'doctor' and private.my_role() is not null)
         or (private.my_role() = 'patient' and (
               exists (select 1 from public.visits v
                       where v.doctor_id = profiles.id and v.patient_id = auth.uid())
               or exists (select 1 from public.prescriptions r
                          where r.doctor_id = profiles.id and r.patient_id = auth.uid()))));

create policy patients_read on public.patients for select to authenticated
  using (private.is_clinic() or (id = auth.uid() and private.my_role() = 'patient'));

create policy appointments_read on public.appointments for select to authenticated
  using (private.is_clinic() or (patient_id = auth.uid() and private.my_role() = 'patient'));
create policy appointments_request on public.appointments for insert to authenticated
  with check (patient_id = auth.uid() and private.my_role() = 'patient'
              and status = 'pending' and requested_at > now());
create policy appointments_cancel_own on public.appointments for update to authenticated
  using (patient_id = auth.uid() and private.my_role() = 'patient' and status = 'pending')
  with check (patient_id = auth.uid() and status = 'cancelled');
create policy appointments_manage on public.appointments for update to authenticated
  using (private.is_clinic()) with check (private.is_clinic());

create policy visits_read on public.visits for select to authenticated
  using (private.is_clinic() or (patient_id = auth.uid() and private.my_role() = 'patient'));
create policy visits_doctor_add on public.visits for insert to authenticated
  with check (private.my_role() = 'doctor' and doctor_id = auth.uid());

create policy prescriptions_read on public.prescriptions for select to authenticated
  using (private.is_clinic() or (patient_id = auth.uid() and private.my_role() = 'patient'));
create policy prescriptions_doctor_add on public.prescriptions for insert to authenticated
  with check (private.my_role() = 'doctor' and doctor_id = auth.uid());

create policy lab_results_read on public.lab_results for select to authenticated
  using (private.is_clinic() or (patient_id = auth.uid() and private.my_role() = 'patient'));
create policy lab_results_add on public.lab_results for insert to authenticated
  with check (private.is_clinic() and uploaded_by = auth.uid());

create policy bills_read on public.bills for select to authenticated
  using (private.is_clinic() or (patient_id = auth.uid() and private.my_role() = 'patient'));
create policy bills_add on public.bills for insert to authenticated
  with check (private.is_clinic() and paid_at is null);
create policy bills_mark_paid on public.bills for update to authenticated
  using (private.is_clinic()) with check (private.is_clinic());

create policy audit_log_no_access on public.audit_log for all to anon, authenticated
  using (false) with check (false);

---------------------------------------------------------------- lab file storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lab-results', 'lab-results', false, 4194304,
        array['application/pdf', 'image/png', 'image/jpeg']);

-- Files are stored as <patient id>/<random name>.
create policy lab_files_read on storage.objects for select to authenticated
  using (bucket_id = 'lab-results'
         and (private.is_clinic()
              or (private.my_role() = 'patient'
                  and (storage.foldername(name))[1] = auth.uid()::text)));
create policy lab_files_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'lab-results' and private.is_clinic()
              and exists (select 1 from public.patients p
                          where p.id::text = (storage.foldername(name))[1]));
-- Only to clean up an upload whose record failed to save.
create policy lab_files_delete_orphan on storage.objects for delete to authenticated
  using (bucket_id = 'lab-results' and private.is_clinic()
         and not exists (select 1 from public.lab_results r where r.file_path = objects.name));
