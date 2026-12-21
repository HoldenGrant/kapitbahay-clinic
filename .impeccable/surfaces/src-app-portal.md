---
version: 2
slug: "src-app-portal"
primary_target: "src/app/portal/page.tsx"
related_targets: ["src/app/portal/**","src/app/staff/**","src/app/change-password/page.tsx","src/app/prescriptions/[id]/page.tsx","src/app/error.tsx","src/components/Shell.tsx","src/components/ui.tsx","src/components/records.tsx"]
---

## Scope and mode
Signed-in screens of Kapitbahay Clinic. Mode: Operate (task completion for patients checking records and requesting visits, and for staff and doctors entering data). Date: 2026-12-18. Behaviour, copy facts, routes, forms and access control are unchanged; this is a visual restyle.

## Direction contract
THESIS: the public site's family, turned down for work: same palette, pill controls and heading face, but flat, dense and calm, with no photos or scroll motion.
PALETTE: off-white #f7f8f2 page, panel #fcfdf8, sage #e9eadb and tan #d0d3b4 tonal panels and rules, ink #2d261b, muted #62573e, outlines #8d8452, orange #eb6424 only as button fill (ink text), #a8400c small orange text, dark olive bar gradient #231d14 to #524935.
TYPE: Bricolage Grotesque headings, Inter UI at 16px or more, Fraunces only for record values.
SHAPE AND DEPTH: full pills, 20px panels, no shadows; hover sweeps a fill in, :focus-visible matches.
BRAND DETAILS: dark header with the Logo on dark, pill nav with aria-current, sage title band, Two Doors mark in empty states, one arch aside on the profile.
OPERATE RULES: lists are one panel with thin rules; actions are 44px pills; status badges always carry a word; layouts stack at 390px without page-level horizontal scroll.
PRINT: prescription is plain black on white, no bar, no fills.
BANS: no eyebrows, no section numbers, no equal icon cards, no coloured side borders, no shadows, no gradient text, no emoji icons, no stock photos.
