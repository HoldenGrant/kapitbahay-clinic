---
version: 2
slug: "src-app-site-page-tsx"
primary_target: "src/app/(site)/page.tsx"
related_targets: ["src/app/(site)/about/page.tsx","src/app/(site)/services/page.tsx","src/app/(site)/doctors/page.tsx","src/app/(site)/patients/page.tsx","src/app/(site)/contact/page.tsx","src/app/(site)/privacy/page.tsx","src/app/(site)/login/page.tsx","src/app/not-found.tsx"]
---

## Scope and visitor mode
Public site of Kapitbahay Clinic (route group src/app/(site), plus not-found). Visitor mode: Persuade. Portal and staff screens are out of scope and must look exactly as before. Date of this direction: 2026-12-18.

## Audience, job, action, proof, constraints
- Audience: Cebu City families (often on a phone, often older relatives) and prospective clinic owners viewing a demo.
- Job: understand in moments that this is a calm neighbourly clinic, learn the hours, know the next step.
- Action: the hero has one solid button, "How to become a patient" (/patients, front-desk steps), plus a quiet text link "Already registered? Log in" (/login); the lede says to register at the front desk for a temporary password and that there is no online sign-up (said once here and in the FAQ); the header Patient login is an outlined pill (orange on hover) and is also in the mobile menu. The hero hours line shows on mobile only. Log in (registered patients) or visit the front desk (new patients). Never say "book"; existing patients "request a visit in the portal". No public sign-up, no online booking outside the portal, no online payment.
- Proof: the real hours, the four services, three sample doctors shown with stock-photo placeholder portraits in arches (user decision 2026-12-18), captioned "Sample photo"; a sample portal preview marked as not a real record; stock photos used as placeholders with no per-photo tags, disclosed in the footer with the credits link.
- Constraints: same-origin CSP, fonts through next/font only, logo and name fixed, placeholders stay marked, no invented testimonials, prices, counts or awards, WCAG 2.2 AA, 44px targets, reduced motion and no-JS work.

## Chosen direction and memorable moment
Warm, photo-led, human; layout modelled on a full-width clinic site (original content and assets). Memorable moment: a huge headline over a close-up photo, then three arched panels, already partly in view, that slide up as you scroll and turn from grey to full colour as they dock.

## Direction contract
THESIS: A full-width, photographic site where large full-colour photos, very large wide-grotesque headlines and dark bands carry the page, with serif body text and round, pill-shaped controls.

PALETTE (medgenius-derived, olive-brown): off-white #f7f8f2 ground with soft gradients; sage fills #e9eadb and #d0d3b4; olive neutrals #babd8d, #a09b60, #8d8452 (portraits only); ink and dark bands/nav #2d261b (nav bar gradient to #524935); muted text #62573e; the ONLY accent is orange #eb6424 (primary pill fill with ink text, brush circle, small marks), with #c94a0c for orange headings on light grounds (>= 3.86:1) and #a8400c for small orange text. Normal-size text on the orange band is ink; off-white on orange only for headings >= 32px. Tab pill outlines #8d8452. Target AA 4.5:1 for normal text. Yellow and maroon are not used. Shadows are soft: hsl(91deg 11% 70% / .26). The logo keeps its own colours.

TYPE: Bricolage Grotesque (--font-head) for headings, very large; Fraunces for body and lead text; Inter for UI, nav and pills (uppercase, tracked).

LAYOUT: Every section is full-bleed (backgrounds and photos run to the viewport edge, side padding clamp(1.125rem, 5vw, 5.5rem)); text keeps a readable measure. Dark band between light sections, full-width forest-free brown footer. Rhythm differs per page (arched photo on About, big typographic rows and a sticky step list on Services, alternating circular portraits on Doctors, pill-tab timeline on Patients, split login with a full-height photo).

CEBU CHARACTER: "Maayong adlaw" (good day in Cebuano) with its English meaning, kapitbahay = neighbour copy, and one decorative lane of arched doors under flags on the home intro. No invented facts. The tilted records card and tile/arrow-circle motif were removed; the portal preview is a flat ruled list; services on home are ruled rows. The orange closing band (with the two doors, no photo) is on home and patients only; about and services close with a sage PageEnd. Footer doors sit above-right of the wordmark, never over it.

PHOTOS: full colour with no overlay (the pinned home scene starts grey with a sage tone and eases to full colour as you scroll), full-bleed hero with deliberate close-up crop, tall 2:3 collage panels with different vertical offsets and small gaps, arched full-colour placeholder portraits (stock models, captioned "Sample photo"), small round photos in pill tabs. Three stock photos reused with different object-position.

MOTION: staggered fade-up on the hero, a pinned scroll-linked scene on home (sticky stage over a darkened grayscale stethoscope close-up with a staggered off-white headline beside three ruled 19px foot lines; three arched panels start below the stage edge and slide up one by one, left first (windows 0-40%, 25-65%, 50-90% of about 150vh of scroll, section 250vh), each easing from grey to full colour as it docks, with dark stage beneath; ink pill captions; plain block on phones, reduced motion and without JS), footer entrance (wordmark words rise from a mask, doors slide in, link hairlines draw in, arrows nudge and labels wipe an underline on hover/focus), clip-path wipe plus zoom-out reveal on photos below the fold (scale/fade on portraits), reveal on scroll, zoom-out photo reveal, pill fill sweep with arrow slide-in, nav underline, portrait scale on hover, cross-fading visit tabs, page fade/slide through the view transition. All transform/opacity, disabled under reduced motion, content visible without JS.

BANS (craft floor): no eyebrow labels, no section numbers, no rows of equal icon cards, no coloured left-border accents, no hard offset shadows, no glass or gradient text, no emoji icons, no italic heading gimmicks. No yellow stamp, no hand font, no sticky-note framing.
