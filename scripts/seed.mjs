// Creates DEMO accounts and records with fake data.
// Usage: npm run seed -- --confirm-demo-data
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!process.argv.includes("--confirm-demo-data"))
  stop("Nothing done. This writes DEMO accounts into your Supabase project. To continue:\n  npm run seed -- --confirm-demo-data");

const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, SEED_PASSWORD: shared } = process.env;
if (!url || !key) stop("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
if (shared && shared.length < 12) stop("SEED_PASSWORD must be at least 12 characters (or leave it blank).");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const check = ({ data, error }, what) => (error ? stop(`Failed at ${what}: ${error.message}`) : data);

const { count, error: countError } = await db.from("profiles").select("id", { count: "exact", head: true });
if (countError) stop(`Cannot read the database. Did you run the SQL migration? ${countError.message}`);
if (count) stop("Nothing done: this project already has accounts. Seed only a new, empty project.");

const logins = [];
async function account(email, role, fullName, mustChange = false) {
  const password = shared || `Demo-${randomBytes(9).toString("base64url")}-7a`;
  const { user } = check(await db.auth.admin.createUser({ email, password, email_confirm: true }), email);
  check(await db.from("profiles").insert({ id: user.id, role, full_name: fullName, must_change_password: mustChange }), email);
  logins.push({ role, email, password, "must change at first login": mustChange });
  return user.id;
}

// Same names as the doctors on the homepage.
const ana = await account("doctor@example.com", "doctor", "Dr. Ana Sample");
const ben = await account("doctor2@example.com", "doctor", "Dr. Ben Placeholder");
const carla = await account("doctor3@example.com", "doctor", "Dr. Carla Example");
const staff = await account("staff@example.com", "staff", "Demo Front Desk");

// Dates are relative to today: negative is the past. Times are around clinic hours in Manila.
const at = (days, hour = 10) => {
  const d = new Date(Date.now() + days * 86_400_000);
  d.setUTCHours(hour - 8, 0, 0, 0);
  return d.toISOString();
};
const dateOf = (days) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date(at(days)));

/** A one-page PDF of plain ASCII lines (no parentheses or backslashes), with a correct xref table. */
function samplePdf(title, lines) {
  const text = (size, y, value) => `BT /F1 ${size} Tf 56 ${y} Td (${value}) Tj ET\n`;
  const body =
    text(28, 780, "SAMPLE - NOT A REAL RESULT") +
    text(16, 744, "Kapitbahay Clinic demonstration laboratory") +
    text(14, 704, title) +
    lines.map((line, i) => text(12, 672 - i * 22, line)).join("") +
    text(11, 80, "All names and values are invented. Not for medical use.");
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>",
    "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>",
    `<</Length ${body.length}>>\nstream\n${body}endstream`,
  ];
  let out = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const offset = out.length;
    out += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return String(offset).padStart(10, "0");
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${o} 00000 n \n`).join("")}`;
  out += `trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "ascii");
}

const LABS = {
  cbc: ["Complete blood count", ["Hemoglobin: 140 g/L   sample range 120-160", "White cells: 6.8 x10^9/L   sample range 4.5-11.0", "Platelets: 250 x10^9/L   sample range 150-400"]],
  sugar: ["Fasting blood sugar", ["Glucose: 5.2 mmol/L   sample range 3.9-5.6"]],
  lipid: ["Lipid profile", ["Total cholesterol: 4.8 mmol/L   sample range below 5.2", "HDL: 1.3 mmol/L   sample range above 1.0", "LDL: 2.9 mmol/L   sample range below 3.4"]],
  urine: ["Urinalysis", ["Colour: yellow, clear", "Protein: negative", "Glucose: negative"]],
};

// visits: [days, doctor, complaint, diagnosis, notes]  prescriptions: [days, doctor, medication, dosage, instructions]
// labs: [days, key]  bills: [days, description, amount, paid days or null]  appointments: [days, hour, status, reason, note]
const patients = [
  {
    email: "patient1@example.com", name: "Juan Demo", dob: "1988-04-12", sex: "male", mustChange: false,
    visits: [
      [-190, ben, "Annual check-up", "Borderline blood pressure", "Reduce salt and recheck in three months."],
      [-95, ben, "Blood pressure follow-up", "Mild hypertension", "Started a sample medicine. Keep a home reading diary."],
      [-9, ana, "Cough for three days", "Common cold", "Rest and fluids."],
    ],
    prescriptions: [
      [-95, ben, "Sample tablet A 5 mg", "1 tablet", "Once every morning. Fake example, not medical advice."],
      [-9, ana, "Sample syrup B", "10 mL", "Three times a day for five days. Fake example, not medical advice."],
    ],
    labs: [[-188, "lipid"], [-94, "sugar"], [-8, "cbc"]],
    bills: [[-190, "Annual check-up", 800, -190], [-188, "Lipid profile", 650, -188], [-95, "Follow-up consultation", 500, -95], [-9, "Consultation", 500, null], [-8, "Complete blood count", 350, null]],
    appointments: [
      [-95, 9, "completed", "Blood pressure follow-up", null],
      [-20, 15, "declined", "Medical certificate on a holiday", "The clinic is closed that day. Please pick another."],
      [5, 9, "approved", "Blood pressure recheck", "Please bring your home readings."],
      [12, 14, "pending", "Review of laboratory results", null],
    ],
  },
  {
    email: "patient2@example.com", name: "Maria Example", dob: "1995-09-30", sex: "female", mustChange: true,
    visits: [
      [-120, ana, "Recurring headaches", "Tension headache", "Sleep and screen breaks advised."],
      [-30, ana, "Pre-employment medical", "Fit to work", null],
    ],
    prescriptions: [[-120, ana, "Sample tablet C 500 mg", "1 tablet", "Only when needed, at most three a day. Fake example, not medical advice."]],
    labs: [[-29, "urine"], [-29, "cbc"]],
    bills: [[-120, "Consultation", 500, -120], [-30, "Medical certificate", 250, -30], [-29, "Pre-employment laboratory package", 900, null]],
    appointments: [
      [-30, 10, "completed", "Pre-employment medical", null],
      [7, 11, "pending", "Headaches have come back", null],
    ],
  },
  {
    email: "patient3@example.com", name: "Pedro Placeholder", dob: "1957-01-23", sex: "male", mustChange: false,
    visits: [
      [-75, ben, "Blood sugar follow-up", "Type 2 diabetes, stable", "Continue the current plan."],
      [-14, ben, "Numb feet at night", "For monitoring", "Foot care advice given."],
    ],
    prescriptions: [[-75, ben, "Sample tablet D 500 mg", "1 tablet", "Twice a day with meals. Fake example, not medical advice."]],
    labs: [[-74, "sugar"]],
    bills: [[-75, "Follow-up consultation", 500, -74], [-14, "Follow-up consultation", 500, null]],
    appointments: [[2, 8, "approved", "Diabetes follow-up", null]],
  },
  {
    email: "patient4@example.com", name: "Liza Sample", dob: "2018-06-05", sex: "female", mustChange: false,
    visits: [[-45, carla, "Fever and sore throat", "Viral pharyngitis", "Return if the fever lasts more than three days."]],
    prescriptions: [[-45, carla, "Sample syrup E", "5 mL", "Every six hours if feverish. Fake example, not medical advice."]],
    labs: [],
    bills: [[-45, "Pediatric consultation", 600, -45]],
    appointments: [[9, 10, "pending", "School medical certificate", null]],
  },
  {
    email: "patient5@example.com", name: "Ramon Fictional", dob: "1974-11-18", sex: "male", mustChange: false,
    visits: [[-3, ana, "Lower back pain", "Muscle strain", "Gentle stretching. Avoid heavy lifting for a week."]],
    prescriptions: [],
    labs: [],
    bills: [[-3, "Consultation", 500, null]],
    appointments: [[-10, 16, "declined", "Same-day certificate", "No slot left that day."]],
  },
];

for (const p of patients) {
  const id = await account(p.email, "patient", p.name, p.mustChange);
  const insert = async (table, rows) => rows.length && check(await db.from(table).insert(rows), table);
  const first = Math.min(...p.visits.map((v) => v[0]));
  await insert("patients", [{ id, email: p.email, date_of_birth: p.dob, sex: p.sex, phone: "0900 000 0000", address: "Sample Street, Cebu City", created_by: staff, created_at: at(first) }]);
  await insert("visits", p.visits.map(([days, doctor_id, complaint, diagnosis, notes]) =>
    ({ patient_id: id, doctor_id, visit_date: dateOf(days), complaint, diagnosis, notes, created_at: at(days) })));
  await insert("prescriptions", p.prescriptions.map(([days, doctor_id, medication, dosage, instructions]) =>
    ({ patient_id: id, doctor_id, medication, dosage, instructions, created_at: at(days, 11) })));
  await insert("bills", p.bills.map(([days, description, amount, paid]) =>
    ({ patient_id: id, description, amount, paid_at: paid === null ? null : at(paid, 12), created_by: staff, created_at: at(days, 11) })));
  await insert("appointments", p.appointments.map(([days, hour, status, reason, staff_note]) =>
    ({ patient_id: id, requested_at: at(days, hour), status, reason, staff_note, created_at: at(Math.min(days - 5, -1)) })));
  for (const [i, [days, key]] of p.labs.entries()) {
    const [title, lines] = LABS[key];
    const pdf = samplePdf(title, [`Patient: ${p.name} - sample`, `Date: ${dateOf(days)}`, "", ...lines]);
    const path = `${id}/demo-${i + 1}-${key}.pdf`;
    check(await db.storage.from("lab-results").upload(path, pdf, { contentType: "application/pdf" }), "file upload");
    await insert("lab_results", [{ patient_id: id, title, file_path: path, mime_type: "application/pdf", size_bytes: pdf.length, uploaded_by: staff, created_at: at(days, 13) }]);
  }
}

console.log("\nDemo accounts created. Save these now; passwords are not stored anywhere else.\n");
console.table(logins);
