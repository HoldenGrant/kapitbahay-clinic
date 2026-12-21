// Sample content for the public pages. Replace before real use (see README).
export const PAGES = [
  ["/", "Home"],
  ["/about", "About"],
  ["/services", "Services"],
  ["/doctors", "Doctors"],
  ["/patients", "Patient guide"],
  ["/contact", "Contact"],
] as const;

export const CONTACT = {
  address: "000 Sample Street, Cebu City, Cebu",
  phone: "(032) 000 0000",
  email: "hello@example.com",
};

export const CONTACT_NOTE = "Sample details, not the real clinic address.";

export const HOURS = [
  ["Monday to Friday", "8:00 AM to 5:00 PM"],
  ["Saturday", "8:00 AM to 12:00 noon"],
  ["Sunday and holidays", "Closed"],
] as const;

export const HOURS_SHORT = "Mon to Fri 8 AM to 5 PM, Sat 8 AM to 12 noon";

// "What brings you in?" on the home page.
export const REASONS = [
  { label: "A check-up or follow-up", href: "/services", goes: "Family consultation and chronic care", icon: "stethoscope" },
  { label: "Feeling unwell", href: "/contact", goes: "Hours and contact", icon: "thermometer" },
  { label: "Lab results", href: "/login", goes: "Log in to view", icon: "flask" },
  { label: "A certificate", href: "/services#certificates", goes: "Medical certificates", icon: "certificate" },
] as const;

export const SERVICES = [
  {
    id: "consultation",
    icon: "stethoscope",
    name: "Family consultation",
    summary: "Check-ups and everyday illness for children, adults and seniors.",
    expect: [
      "Tell the front desk why you came in.",
      "The doctor asks about your symptoms and history, and examines you.",
      "You talk through next steps. Any prescription or visit note is added to your record.",
    ],
    bring: "A list of medicines you take, and any earlier results or records.",
  },
  {
    id: "laboratory",
    icon: "flask",
    name: "Laboratory requests",
    summary: "Routine tests, with your results available to download in the portal.",
    expect: [
      "A doctor decides which tests you need and explains the request.",
      "The clinic tells you how to prepare, and when and where the sample is taken.",
      "When the clinic uploads your result, you can download it from the portal.",
    ],
    bring: "The laboratory request, if you were given one on an earlier visit.",
  },
  {
    id: "chronic-care",
    icon: "pulse",
    name: "Chronic care",
    summary: "Follow-up for blood pressure, blood sugar and asthma.",
    expect: [
      "The doctor reviews how you have been since your last visit.",
      "Readings and medicines are checked, and your plan is adjusted if needed.",
      "You agree on when to come back.",
    ],
    bring: "Your medicines or inhaler, and any readings you have written down at home.",
  },
  {
    id: "certificates",
    icon: "certificate",
    name: "Medical certificates",
    summary: "Fit-to-work and school certificates after a consultation.",
    expect: [
      "Say which certificate you need and who is asking for it.",
      "The doctor examines you first. A certificate follows the findings and is not guaranteed.",
      "Ask the front desk when and how you will receive it.",
    ],
    bring: "A valid ID and any form your school or employer wants filled in.",
  },
] as const;

export const DOCTORS = [
  {
    name: "Dr. Ana Sample",
    field: "Family medicine",
    initials: "AS",
    about: "Looks after whole households, from routine check-ups to everyday illness.",
    seeFor: ["General check-ups", "Coughs, colds and fevers", "Medical certificates"],
  },
  {
    name: "Dr. Ben Placeholder",
    field: "Internal medicine",
    initials: "BP",
    about: "Sees adults and seniors, including ongoing follow-up of long-term conditions.",
    seeFor: ["Blood pressure follow-up", "Blood sugar follow-up", "Adult consultations"],
  },
  {
    name: "Dr. Carla Example",
    field: "Pediatrics",
    initials: "CE",
    about: "Sees babies, children and teenagers, together with their parent or guardian.",
    seeFor: ["Child check-ups", "Childhood illness", "School certificates"],
  },
] as const;

export const FAQ = [
  ["How do I get an account?", "Visit the front desk. Staff register you and give you a temporary password, which you change the first time you log in. There is no online sign-up."],
  ["How do I request an appointment?", "Log in, open Appointments, choose a preferred date and time and give a reason. It is a request: wait until its status shows approved before you come."],
  ["Can I cancel a request?", "You can cancel a request in the portal while it is still pending. For an approved appointment, contact the clinic."],
  ["Where are my lab results?", "Open Lab results in the portal. Results appear there after the clinic uploads them, and you can download them."],
  ["I forgot my password.", "Ask at the front desk."],
  ["Something in my record is wrong.", "Tell the front desk so it can be corrected."],
  ["Can I pay online?", "No. You can see your bills in the portal, and you settle them with the clinic."],
] as const;
