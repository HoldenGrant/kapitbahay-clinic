# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two audiences, confirmed by the owner. (1) Local patients: Cebu City families, parents and older relatives looking for an approachable family clinic, often on a phone, who need to learn what the clinic offers, when it is open, and how to get started. (2) Prospective clinic owners who will be shown this site as a demo of what their own clinic's site and patient portal could be. Signed-in patients, front-desk staff and doctors use the portal, whose screens were restyled to match the public site on 2026-12-18.

## Product Purpose
Kapitbahay Clinic is a demo family clinic site in Cebu City with a public site and a private portal. The public site tells people what the clinic is, what each visit involves, who the doctors are, how to get ready, and how to reach the clinic, and it leads registered patients to log in. The portal lets patients see visits, lab results, prescriptions and bills and request or cancel appointments; staff and doctors manage records. Success: a local family understands within moments that this is a calm, neighbourly clinic and knows what to do next; a clinic owner sees a credible, well-made starting point.

## Positioning
Neighbourly, unhurried care ("Kapitbahay" is Filipino for neighbour; tagline "Unhurried care, close to home"), backed by a practical proof: one private place online for visits, lab results, prescriptions and bills. Both ideas carry the position together.

## Operating Context
Registration is done in person at the front desk, which issues a temporary password. There is no public sign-up, no online booking beyond appointment requests inside the portal, no online payment, no email or SMS. Appointments are requested in the portal and stay pending until the clinic approves or declines. Hours: Monday to Friday 8 AM to 5 PM, Saturday 8 AM to 12 noon, closed Sundays and holidays (sample values). Times are Philippine time (Asia/Manila). Demo only: never to be used with real patients.

## Capabilities and Constraints
- Next.js 16 App Router, Tailwind 4, Supabase; the public pages under src/app/(site) are static and read no cookies or env vars; content lives mostly in src/lib/clinic.ts.
- A strict Content-Security-Policy is in place (same-origin only, unsafe-inline for scripts and styles); no external scripts, fonts, images or embeds may be added without revisiting it. Fonts must be self-hosted through next/font.
- Fixed product facts that must not change: no online payment, no public sign-up, no online booking outside the portal; the four services (family consultation, laboratory requests, chronic care, medical certificates), the hours, the FAQ facts and the three doctors' names and specialties stay as written. Wording may be rewritten and pages restructured as long as these facts are unchanged and nothing new is claimed.
- Signed-in screens (/portal, /staff, /prescriptions, /change-password, error page) are now restyled to match the public site (user decision 2026-12-18); behaviour and access control are unchanged. /files is a download route with no UI.
- Terminology: patients, front desk, portal, temporary password.

## Brand Commitments
- Name: Kapitbahay Clinic.
- Logo: the "Two Doors" mark (tall forest-green arched door, shorter apricot arched door) with the Fraunces wordmark. Files and rules in brand/ and brand/GUIDELINES.md. Preserve the logo and name.
- Palette and fonts are open to change for the redesign.

## Evidence on Hand
Real assets: licensed stock photos in public/photos and public/photos/stock (sources and licences in docs/photo-credits.md and docs/photos-manifest.md; public list at /photo-credits), the brand kit in brand/, original SVG illustrations in src/components/site/art.tsx. Sample content marked as such: address, phone and email are placeholders; doctor names are placeholders and their portraits are stock photos of models; the privacy notice is a draft needing legal review. Absent and must not be fabricated: real testimonials, patient stories, real doctor photos, real address, prices, awards, accreditation, patient counts, review ratings. Decision by the user, 2026-12-18: stock photos are allowed as clearly marked placeholders for scenes and for the sample doctors, to be replaced with the clinic's own photos later. There are no per-photo tags; the footer says the photos are stock placeholders and links the credits, and the doctors' portraits carry a readable "Sample photo" caption (on the Doctors page: stock model, not a real doctor of this clinic).

## Product Principles
1. Neighbourly before clinical: warmth, plain words and an unhurried pace, without sacrificing trust.
2. Honest about being a sample: placeholders stay labelled; nothing is invented to look real.
3. Make the next step obvious: log in, visit the front desk, or find the hours, with no dead ends.
4. The portal is the practical proof: show what patients get without implying features that do not exist.
5. Privacy and care for health information come first in every decision.

## Accessibility & Inclusion
Aim for WCAG 2.2 AA. Readable at phone sizes and for older readers (comfortable text size and contrast, 44 px touch targets), keyboard and screen-reader friendly, motion optional (everything must work with reduced motion or no JavaScript). English copy with a few Filipino and Cebuano touches only where they help (for example the name); do not require them to understand a page.
