# Overview

Kapitbahay Clinic is a demo clinic website. It has a public site that anyone can read. It also has a private area where patients, front-desk staff and doctors log in. The name Kapitbahay is Filipino for "neighbour".

Everything shown is sample data. See [status-and-roadmap.md](status-and-roadmap.md) before thinking about real use.

## Who can do what

| Task | Patient | Staff | Doctor |
| --- | :-: | :-: | :-: |
| Read the public site | yes | yes | yes |
| See their own profile, visits, labs, prescriptions, bills | yes | n/a | n/a |
| See any patient's record | no | yes | yes |
| Request an appointment | yes | no | no |
| Cancel their own pending request | yes | no | no |
| Approve, decline or complete appointments | no | yes | yes |
| Register a new patient | no | yes | yes |
| Upload a lab result (PDF, PNG, JPEG, up to 4 MB) | no | yes | yes |
| Download a lab result | own only | any | any |
| Add a bill and mark it paid | no | yes | yes |
| Write a visit note | no | no | yes |
| Write a prescription | no | no | yes |
| Open and print a prescription | own only | any | any |

The database enforces this, not only the pages. See [database-and-security.md](database-and-security.md).

Not built: public sign-up, password reset, editing or deleting records, online payment, email, SMS, multi-factor login. Patients cannot edit their own details.

## Page map

### Public pages (no login)

| Route | What it is |
| --- | --- |
| `/` | Home: hero, "What brings you in?", three steps, doctors strip, services, hours, FAQ |
| `/about` | The clinic story, waiting-room photo, values |
| `/services` | Four services with what to expect and what to bring. Anchors: `#consultation`, `#laboratory`, `#chronic-care`, `#certificates` |
| `/doctors` | Three sample doctors |
| `/patients` | Patient guide: registering, preparing, using the portal, FAQ. Anchors: `#register`, `#prepare`, `#portal`, `#faq` |
| `/contact` | Address, phone, email, hours, location sketch |
| `/privacy` | Privacy notice. It is a **draft** with bracketed gaps |
| `/login` | Log in. If Supabase is not configured it says so |
| any bad address | A "page not found" screen |

### Signed-in pages

If you are not signed in, these send you to `/login`. If you are signed in with the wrong role, they send you to your own home.

| Route | Who | What it is |
| --- | --- | --- |
| `/change-password` | anyone with a temporary password | Forced first step. Nothing else works until done |
| `/portal` | patient | Profile |
| `/portal/appointments` | patient | Request form, list, cancel pending |
| `/portal/visits` | patient | Visit history |
| `/portal/labs` | patient | Lab files to download |
| `/portal/prescriptions` | patient | Prescriptions with printable copy |
| `/portal/bills` | patient | Paid and unpaid bills |
| `/prescriptions/[id]` | patient (own), staff, doctor | Printable prescription |
| `/files/lab/[id]` | patient (own), staff, doctor | Not a page. Sends the browser to a download link that lasts 60 seconds |
| `/staff` | staff, doctor | Patient list and search (first 50 shown) |
| `/staff/patients/new` | staff, doctor | Register a patient |
| `/staff/patients/[id]` | staff, doctor | One patient: visits, prescriptions, labs, bills. Doctors also get "Add visit" and "Add prescription" |
| `/staff/appointments` | staff, doctor | New requests, approved, past (first 100 of each shown) |

## Main flows

**A new patient joins**

1. The patient visits the front desk with ID.
2. Staff open **Patients > New patient** and fill the form.
3. The screen shows the email and a temporary password once. Staff give it to the patient.
4. The patient logs in and must choose their own password (12 to 72 characters).
5. They land on their profile.

**An appointment**

1. The patient requests a date, time and reason. It must be in the future and within a year. Time is read as Philippine time.
2. The status is `pending`. The patient can cancel while it is pending.
3. Staff or a doctor approve or decline it, with an optional note. An approved one can later be marked completed or declined.
4. The patient sees the status and the clinic note.

Allowed status changes: pending to approved or declined; approved to completed or declined. Patients can only go from pending to cancelled.

**A lab result**

1. Staff open the patient and upload a file with a title.
2. The server checks the real file type (not the file name) and the size.
3. The patient opens **Lab results** and downloads it.

**A prescription**

1. A doctor adds it on the patient page.
2. The patient or clinic opens the printable copy and prints it from the browser.

**A bill**

1. Staff add a description and an amount in pesos.
2. Staff press **Mark paid** when the clinic is paid. This can happen once and cannot be undone. The database stamps the time.

Step-by-step versions for each person are in [user-guides.md](user-guides.md).
