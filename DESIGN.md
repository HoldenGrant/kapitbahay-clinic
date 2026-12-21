---
name: Kapitbahay Clinic
description: "One warm neighbourhood-clinic family in two modes, a photo-led public site that persuades and calm signed-in screens that operate, both holding the door open with round pills, arches and orange used only as a big fill."
colors:
  cebu-marigold: "#eb6424"
  marigold-heading: "#c94a0c"
  marigold-text: "#a8400c"
  emergency-rust: "#7a3715"
  off-white: "#f7f8f2"
  sage: "#e9eadb"
  sage-deep: "#d0d3b4"
  ink: "#2d261b"
  ink-deep: "#1f1a12"
  muted-olive: "#62573e"
  pill-outline: "#8d8452"
  panel: "#fcfdf8"
  bar-deep: "#231d14"
  bar-light: "#524935"
  alert: "#9b2c10"
  alert-wash: "#fbe9e2"
  wait-wash: "#fbe2d0"
  logo-forest: "#333e26"
  logo-apricot: "#e9a15a"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(2.75rem, 1.2rem + 6vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(2rem, 1.2rem + 3vw, 3.75rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.028em"
  title:
    fontFamily: "Bricolage Grotesque, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(1.25rem, 1.1rem + 0.6vw, 1.625rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Fraunces, Iowan Old Style, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  lead:
    fontFamily: "Fraunces, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.1875rem, 1.05rem + 0.5vw, 1.4375rem)"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.06em"
  app-title:
    fontFamily: "Bricolage Grotesque, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(2rem, 1.4rem + 2.2vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  app-body:
    fontFamily: "Inter, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  app-value:
    fontFamily: "Fraunces, Iowan Old Style, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  badge:
    fontFamily: "Inter, Segoe UI, Roboto, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.5rem
rounded:
  pill: "9999px"
  card: "1.75rem"
  panel: "1.5rem"
  arch-foot: "1rem"
  focus: "6px"
  app-panel: "1.25rem"
  field: "0.875rem"
  sheet: "0.75rem"
spacing:
  gutter: "clamp(1.125rem, 5vw, 5.5rem)"
  collage-gap: "0.75rem"
  pill-x: "1.75rem"
  row-y: "1.5rem"
  app-row-x: "1.25rem"
  app-row-y: "1rem"
components:
  button-solid:
    backgroundColor: "{colors.cebu-marigold}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.625rem 1.75rem"
    height: "2.75rem"
  button-solid-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.off-white}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.625rem 1.75rem"
    height: "2.75rem"
  button-ghost-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.off-white}"
  tab-pill:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.625rem 1.1rem"
    height: "2.75rem"
  tab-pill-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.off-white}"
  nav-link:
    textColor: "{colors.off-white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "2.75rem"
  nav-link-current:
    backgroundColor: "{colors.off-white}"
    textColor: "{colors.ink}"
  portrait-arch:
    backgroundColor: "{colors.sage-deep}"
    rounded: "{rounded.arch-foot}"
  portal-card:
    backgroundColor: "{colors.off-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  orange-band:
    backgroundColor: "{colors.cebu-marigold}"
    textColor: "{colors.ink}"
  app-bar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.off-white}"
  app-nav-link:
    textColor: "{colors.off-white}"
    typography: "{typography.app-body}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "2.75rem"
  app-nav-link-current:
    backgroundColor: "{colors.off-white}"
    textColor: "{colors.ink}"
  app-title-band:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.ink}"
    typography: "{typography.app-title}"
  app-button:
    backgroundColor: "{colors.cebu-marigold}"
    textColor: "{colors.ink}"
    typography: "{typography.app-body}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 1.5rem"
    height: "2.75rem"
  app-button-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.off-white}"
  app-button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 1.5rem"
    height: "2.75rem"
  app-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.app-panel}"
  app-card:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.ink}"
    rounded: "{rounded.app-panel}"
    padding: "1.25rem"
  app-input:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    typography: "{typography.app-body}"
    rounded: "{rounded.field}"
    padding: "0.5rem 1rem"
    height: "2.75rem"
  badge-ok:
    backgroundColor: "{colors.sage-deep}"
    textColor: "{colors.ink}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: "0.125rem 0.75rem"
  badge-wait:
    backgroundColor: "{colors.wait-wash}"
    textColor: "{colors.ink}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: "0.125rem 0.75rem"
  badge-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.badge}"
    rounded: "{rounded.pill}"
    padding: "0.125rem 0.75rem"
  app-note-error:
    backgroundColor: "{colors.alert-wash}"
    textColor: "{colors.alert}"
    rounded: "{rounded.field}"
    padding: "0.5rem 1rem"
---

# Design System: Kapitbahay Clinic

Scope: the whole app. The public site under `src/app/(site)` and the not-found page are themed by `.site` and `s-` classes; the signed-in screens (portal, staff, change-password, prescription, error) are themed by `.app` and `a-` classes plus the shared `.btn`, `.panel`, `.input` and `.badge` classes. Both read one palette and one set of faces.

## Overview

**Creative North Star: "The Open Door"**

The logo is two arched doors, and the site behaves like one: a first step across a threshold. Large close-up photos, a very big headline and round, friendly controls say "come in" before any copy is read. Arches echo the doors in photo frames and the footer, and every pill points forward with an arrow that slides in on hover.

The mood is warm, confident and plain-spoken. It speaks like a neighbour, not a hospital and not a software product. Surfaces are flat: sage panels on off-white, a dark ink band for the header and key sections, and one large field of orange for the closing invitation. There is no decoration for its own sake; photography, type scale and shape carry the personality.

The system runs in two modes. **Persuade** is the public site: photo-led, huge type, scroll motion, one big orange field. **Operate** is every signed-in screen: the same family turned down for work, so it is calmer and denser, with no photos and no scroll motion. What is shared: the olive-brown palette, off-white ground and sage tonal layers, orange as the only accent, Bricolage headings over Inter controls, full pills with a fill sweep, a 3px focus ring, the Two Doors mark and the arch. What Operate drops: photography, scroll reveals, the orange band, uppercase tracked labels and arrow slide-ins. Brand lives in the details, not in the scenery.

**Key Characteristics:**
- Full-bleed sections with a fluid side gutter; text keeps a readable measure.
- Huge wide-grotesque headlines over full-colour photography (the pinned home scene starts grey with a sage tone and eases to full colour as you scroll).
- Round, tactile controls: full pills, arches, round portraits.
- Orange is rare and large; small text never sits on it in off-white.
- Depth through tonal layers and thin rules, never shadows.
- Motion is generous but optional; the page is complete without it.
- Signed-in screens: a dark olive bar, a sage title band, one ruled panel per list, 44px controls, no photos.

## Colors

A warm olive-brown neutral family on an off-white ground, with one vivid orange. The logo keeps its own forest and apricot, which appear nowhere else.

### Primary
- **Cebu Marigold Orange** (#eb6424): large fills and graphics only: the pill fill, the closing band, the brush circle under a headline word, active step dots on dark bands, the nav underline. Never small text.
- **Marigold Heading** (#c94a0c): headings on light grounds (large text only, 3:1 or better).
- **Marigold Text** (#a8400c): the rare small orange text on light grounds (4.5:1 or better).

### Neutral
- **Off-White Paper** (#f7f8f2): page ground, cards, light pill fills, text on dark bands.
- **Sage** (#e9eadb): panels, tints, footer ground, hover sweeps on light pills.
- **Deep Sage** (#d0d3b4): thin rules, step lines, portrait tone, text on dark bands.
- **Door Ink** (#2d261b): body text, the header and dark bands, text on orange, hover sweeps.
- **Night Ink** (#1f1a12): the slim top bar above the header.
- **Muted Olive** (#62573e): secondary and lead text (6.5:1 on off-white, 5.6:1 on sage).
- **Pill Outline Olive** (#8d8452): outlines of tab pills, quiet buttons, inputs and notices (3.5:1).
- **Emergency Rust** (#7a3715): the emergency notice and error borders.
- **Panel Cream** (#fcfdf8): signed-in panels and tab pills, a half-step lighter than the page.
- **Olive Bar Ramp** (#231d14 to #2d261b to #524935): the signed-in bar and public header run left to right across this three-stop ramp (Night Olive, Door Ink, Warm Olive). It is the one gradient on a bar; it only ever sits behind off-white text.
- **Alert Brick** (#9b2c10) on **Alert Wash** (#fbe9e2): error messages on signed-in forms (7.0:1 on off-white). **Wait Wash** (#fbe2d0, with a Marigold Text #a8400c border): the pending and unpaid badge.
- **Logo Forest** (#333e26) and **Logo Apricot** (#e9a15a): the Two Doors mark only.

### Named Rules
**The Big Fill Rule.** Cebu Marigold Orange (#eb6424) is for large fills and graphics. Small text on orange is Door Ink; off-white on orange is allowed only for bold headings of 32px or more. Orange headings on light grounds use Marigold Heading, small orange text uses Marigold Text.

**The One Accent Rule.** Orange is the only accent. No yellow, no maroon, no second hue. Status tints (Wait Wash, Alert Wash) are pale washes of the same warm family, always paired with a word.

**The Quiet Operate Rule.** On signed-in screens orange is a button fill and nothing larger: no orange bands, panels or brush circles, and no photographs or scroll motion. A signed-in screen has to stay legible on a front-desk monitor at the end of a long day.

## Typography

**Display Font:** Bricolage Grotesque (with Segoe UI, Arial)
**Body Font:** Fraunces (with Iowan Old Style, Georgia)
**Label Font:** Inter (with Segoe UI, Roboto, Arial)

**Character:** A wide, friendly grotesque at very large sizes gives the voice; a soft serif keeps paragraphs human and unhurried; Inter does the practical work of buttons, nav and form fields.

### Hierarchy
- **Display** (600, clamp 2.75rem to 6rem, 0.98): page and hero headlines, tracked tight (-0.035em). The home h1 uses a larger fluid size, clamp(3.25rem, 0.8rem + 8vw, min(7rem, 13svh)), capped by viewport height so the hero buttons stay above the fold on short laptop windows.
- **Headline** (600, clamp 2rem to 3.75rem, 1.04): section headings; balanced wrapping.
- **Title** (600, clamp 1.25rem to 1.625rem, 1.15): card, FAQ and list titles. Services rows scale up to 4.25rem as big typographic names.
- **Body** (Fraunces 400, 1.0625rem, 1.65): paragraphs; keep to about 65ch (`max-w-prose`).
- **Lead** (Fraunces, clamp 1.1875rem to 1.4375rem, 1.5, muted, max 38rem): the sentence under a page title.
- **Label** (Inter 600, 0.9375rem, 0.06em, uppercase): pills; nav links are 0.8125rem; tab pills are sentence case, no tracking.

- **App title** (Bricolage 600, clamp 2rem to 3rem, 1.1, -0.025em): the one h1 in the sage title band. Signed-in h2 is clamp 1.5rem to 2rem and h3 is 1.25rem.
- **App body** (Inter 400, 1rem, 1.6): all signed-in text, including secondary text in Muted Olive. Nothing signed-in is set below 16px except badges.
- **App value** (Fraunces 400, 1.0625rem): the values in record fact lists (complaint, diagnosis); labels beside them are Inter 600 in Muted Olive.
- **Badge** (Inter 600, 0.875rem, capitalised): status words only.

### Named Rules
**The Plain Heading Rule.** Headings sit directly on their content with no label, kicker or number above them.

**The Sixteen Rule.** Signed-in body, labels, inputs and buttons are at least 16px; the only 14px text is a status badge. Amounts use tabular numerals.

## Layout

Every section is full-bleed; backgrounds and photos reach the viewport edge while content uses a fluid gutter of clamp(1.125rem, 5vw, 5.5rem). Rhythm differs per page rather than repeating one template: a pinned scroll scene on home (a dark stage over a darkened grayscale stethoscope close-up, with a two-line staggered off-white headline and three ruled foot lines, then three arched photo panels that slide up one by one, left first, and dock in one row with a gutter and dark stage below, each with an ink pill caption), an arched photo on About, big ruled typographic rows with a sticky step list on Services, alternating round portraits on Doctors, a pill-tab timeline on Patients, a split with a full-height photo on Login. Dark bands alternate with off-white and sage sections; the orange band closes Home and Patients, a sage end-strip closes the other pages. The header is a dark bar that collapses to a Menu pill below 1024px; mobile nav rows are 48px tall. Vertical rhythm is generous (sections about 56 to 96px, rows 24px). Controls are at least 44px (2.75rem).

Signed-in screens use one centred container (max 72rem, 1rem to 1.5rem side padding) and a single column. The stack is: dark olive bar with the Logo on dark and the sign-out controls, a second row of pill nav links inside the bar, a full-width sage title band holding the h1, then content with 2rem top and bottom padding and 1.5rem between blocks. A list is one panel of rows divided by 1px tan rules (rows 1rem by 1.25rem, 1.25rem by 1.5rem from 640px). Record facts are a two-column definition list (9rem label, then value) from 640px and stack below it. The profile pairs its fact list with a 16rem arch aside from 1024px. The nav links wrap onto a second row on narrow phones (the nav is a wrapping flex row; two rows at 390px per the surface brief) and the page never scrolls sideways. The prescription page and password page are narrow single sheets (max 42rem and 36rem).

## Elevation & Depth

Flat, tonal layering. Depth comes from sage panels on off-white, dark ink bands, natural-colour photos and thin rules (1.5px ink rows, 1px or 2px sage lines). Shadows are not part of the system, on the public site or the signed-in screens: panels are Panel Cream with a 1px tan border on off-white, cards are sage, and the sheet is white with a 1px tan border. State change is a fill sweep (a pill's fill slides in from the left), an underline or a slight image scale, never a shadow.

### Named Rules
**The Flat Rule.** No box-shadows on any surface, public or signed-in, and never a hard offset shadow. If something must stand out, change its fill or add a rule.

## Shapes

Round and arched. Buttons, nav links, tabs, step dots and thumbnails are full pills (9999px). Cards and panels use large soft corners (1.5 to 1.75rem). The signature silhouette is the arch: portraits and photo frames have a fully round top (999px) and a small foot radius (1rem or 0.75rem), echoing the two doors in the logo. Portraits and thumbnails are circles. Rules are thin straight lines; borders on pills are 2px. Signed-in panels and cards use 1.25rem corners, inputs and notices 0.875rem, the printable sheet 0.75rem. The one arch on signed-in screens is the profile aside and the Two Doors mark in empty states.

## Components

### Buttons (pills)
- **Shape:** full pill (9999px), 44px minimum height, 2px border, Inter 600 uppercase with 0.06em tracking, padding 0.625rem 1.75rem.
- **Solid:** Cebu Marigold fill with Door Ink text. On hover or focus an ink fill sweeps in from the left (0.4s), the text turns off-white and an arrow slides in beside the label.
- **Ghost:** transparent with a current-colour outline; the sweep is ink on light grounds and off-white on dark bands.
- **Light:** off-white fill with a sage sweep, for dark bands.
- **On orange:** solid pills invert to ink fill with off-white text and an off-white sweep.

### Tab pills
- Off-white fill, olive outline (#8d8452), sentence case, small round photo thumbnails at the left. Selected: ink fill with off-white text. They connect along a 2px rail on wide screens.

### Navigation
- Dark ink bar with a slim night-ink top strip for hours. Links are 0.8125rem uppercase pills; hover adds a translucent off-white wash and an orange underline that draws in; the current page is a solid off-white pill. Patient login is a quiet outlined off-white pill at the right that fills orange on hover or focus; orange is kept for the page's one solid call to action (the hero's How to become a patient is the only solid pill above the fold).

### Photographs
- Full colour with no overlay (the pinned home scene starts grey with a sage tone and eases to full colour as you scroll, so every panel ends in colour); stock placeholders disclosed once in the footer, never tagged per photo. Doctors' portraits are full colour in sage-framed arches with a readable 15px "Sample photo" caption. On scroll, photos zoom out into place.

### Ruled rows and lists
- Services and FAQ are lists divided by 1.5px ink rules; row names are big headings that gain a 3px orange underline on hover or focus. Hours use a two-column definition grid with sage dividers. Steps use ink dots (orange on dark bands) on a 2px line.

### Closing bands and the portal preview
- The orange band holds a large heading in off-white (bold, 32px or more), ink lead text and the two doors. The portal preview is a flat off-white card (1.75rem radius) containing a ruled list, marked as a sample.

### Motion
- Staggered fade-up on the hero; on home, a pinned scroll scene (sticky full-viewport stage, three arched photo panels (round top, 1rem foot, 1rem gutters inside the page gutter) that start fully below the stage edge and slide up one by one, left first (left over 0 to 40% of the travel, centre 25 to 65%, right 50 to 90%, each eased out), docked in one row by 90%; the section is 250vh, about 150vh of scroll travel; each photo eases from grey to full colour as its own panel docks; the stage is the darkened grayscale stethoscope close-up (photo under an ink scrim of 0.62 to 0.8 over #2d261b), so the headline and foot lines are off-white (4.3:1 or better for the headline, 5.6:1 for the foot lines, worst-case pixel), with a strip of dark stage under the docked panels; panel captions are 14px ink pills with off-white text; the three foot lines are 19px, ruled with 1px off-white hairlines, the first a bold underlined link with an arrow, the other two plain; scroll-linked, transform and filter only, desktop 1024px and up); a footer entrance (the giant wordmark's words rise out of a clipped line 120ms apart, the two doors slide in from the right and below about 0.45s later, link-row hairlines draw in left to right 70ms apart, the link block fades up; link arrows nudge 4px and labels get an underline wipe on hover or focus; triggered once by the same scroll check, no curtain or sticky footer); a clip-path photo reveal on every other photo (wipe up from the bottom over about 0.9s while the photo settles from 1.12 to 1 over 1.4s, once, only for photos still below the fold at load; portraits scale and fade instead); scroll reveals (content is visible without JavaScript), a page cross-fade under a persistent header, a drawn brush circle, and a portrait scale on hover. All of it is disabled under prefers-reduced-motion: the scene becomes a plain block (also on phones and without JavaScript) and photos rest fully visible.

### Signed-in bar and navigation
- A dark olive bar (the Olive Bar Ramp) holds the Logo on dark, the signed-in name with a role badge and a quiet Sign out pill. Nav links sit below as 44px pills in Inter 600 at 16px, sentence case; hover adds a translucent off-white wash and the current page is a solid off-white pill with ink text (`aria-current="page"`; the longest matching path wins, so a patient record keeps Patients current). On dark the focus ring is Deep Sage. The bar is hidden when printing.

### Sage title band
- A full-width Sage strip with a 1px Deep Sage rule beneath it, holding only the h1.

### Panels, cards and ruled lists
- A panel is Panel Cream with a 1px Deep Sage border and 1.25rem corners. A list is a single panel whose rows are separated by 1px Deep Sage rules; a row with a stretched link turns Sage on hover or focus within. A card is a Sage 1.25rem block used for forms. Empty states are a panel with the Two Doors mark at left and one muted sentence.

### Signed-in buttons
- Same pill and fill sweep as the public pills but quieter: Inter 600 16px, sentence case, 0.5rem by 1.5rem padding, 2px border, no arrow. The default is the Cebu Marigold fill with Door Ink text and an ink sweep on hover or focus-visible (text turns off-white). The quiet variant is transparent with an olive outline (#8d8452); on the dark bar it is off-white with an off-white sweep. A disabled button is 60% opaque with a wait cursor; pressing scales to 0.97.

### Inputs and form fields
- A field is a 16px 600 label above the control with 0.375rem between. Inputs are 44px tall, white, with a 1.5px Pill Outline Olive border, 0.875rem corners, 16px text and Muted Olive placeholder. Focus turns the border to Door Ink and adds the 3px ring offset 2px. Form messages are 0.875rem-cornered notes: error is Alert Brick on Alert Wash with an Alert Brick border, success is Panel Cream with an olive border. Forms show "Saving..." while pending and keep typed values after an error.

### Status badges
- Pill, 14px, capitalised, 1.5px border, always carrying the status word. Three tones: ok (Deep Sage fill, used for approved, completed, paid and role labels), wait (Wait Wash fill with Marigold Text border, used for pending and unpaid) and quiet (transparent with an olive outline, used for declined and cancelled). Colour never carries meaning alone.

### Print view
- The prescription page prints as plain black on white: every fill, bar and button is removed (`.no-print` hides the bar, Back and Print), the sheet loses its border and padding, the page margin is 18mm, and all text is black.

### Focus
- A 3px outline, 3px offset, in the ink or olive focus colour (sage on dark bands, ink on orange), with a 6px radius.

## Do's and Don'ts

### Do:
- **Do** use Cebu Marigold Orange (#eb6424) only for large fills and graphics, with Door Ink text on it.
- **Do** keep orange headings on light grounds at Marigold Heading (#c94a0c).
- **Do** build controls as full pills at least 44px tall with a fill sweep and an arrow slide-in.
- **Do** frame photos as arches or circles and keep them in full colour with no overlay (the pinned home scene starts grey with a sage tone and eases to full colour as you scroll, so every panel ends in colour).
- **Do** create depth with tonal layers (sage on off-white, ink bands) and thin rules.
- **Do** keep body and secondary text at 4.5:1 or better and show a visible 3px focus ring on every control.
- **Do** write headings that open the content directly, in plain, neighbourly words.
- **Do** build signed-in screens from the olive bar, sage title band, one ruled panel per list, and 44px pills; keep text at 16px or more and badges at 14px with a word.
- **Do** keep the prescription print view plain black on white with no bar, fills or buttons.
- **Do** use the Two Doors mark or the one profile arch as the only illustration on signed-in screens.

### Don't:
- **Don't** place photographs, scroll reveals, orange bands or brush circles on signed-in screens.
- **Don't** place a label, kicker or number above a heading.
- **Don't** use box-shadows, and never a hard offset shadow.
- **Don't** use a coloured border-left or border-right stripe as an accent.
- **Don't** use gradient text.
- **Don't** put a "Stock photo" tag on individual photos; the footer carries the disclosure.
- **Don't** use booking wording; patients "request a visit in the portal" or visit the front desk.
- **Don't** set off-white text smaller than 32px on orange, and don't use vivid orange for small text.
- **Don't** convey status by colour alone; a badge always shows its word.
- **Don't** use shadows or the dark-bar gradient behind anything but off-white text.
- **Don't** reuse the logo's forest green or apricot as UI colours.
