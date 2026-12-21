# Design

## Direction

The look follows the style of [hevahealth.com](https://www.hevahealth.com/): calm, rounded and spacious. It has since moved to sage and off-white grounds, olive-brown ink, one orange accent, Bricolage Grotesque headings, Fraunces body text and Inter for UI (see the sections below). **Only the general style was used as a reference. All art, text and layout here are original work.**

Research on [awwwards.com](https://www.awwwards.com/) looked at HEVA Health (Site of the Day) and at Rejuvenation Health and Elevate Medical (honourable mentions). Only the text of those pages could be read. No screenshots or visual details were observed. So the "reference" is a mood and a set of ideas, not a copy.

The signed-in pages were restyled to match the public site on 2026-12-18 (see below). The earlier teal and mango design was replaced. See [decisions.md](decisions.md).

## Public site (updated 2026-12-18)

The public pages (`src/app/(site)`, `not-found`) use their own theme, scoped under `.site` in `globals.css` (`@layer components`); the signed-in screens share its palette (see "Signed-in screens"). Full contract: `.impeccable/surfaces/src-app-site-page-tsx.md`.

- **Palette:** off-white `#f7f8f2`, sage `#e9eadb` and `#d0d3b4`, olive-brown ink and dark bands `#2d261b`, muted text `#62573e`, one accent orange `#eb6424` for fills and graphics only. Orange headings on light grounds use `#c94a0c` (4.40:1 on `#f7f8f2`, 3.86:1 on `#e9eadb`); small orange text uses `#a8400c`; normal-size text on the orange band is ink (4.54:1), off-white only for headings of 32px and up (3.08:1, large text). Pill outlines are `#8d8452` (3.5:1). Target: WCAG AA, 4.5:1 for normal text. The logo keeps its forest and apricot colours.
- **Type:** Bricolage Grotesque for headings (`--font-head`, `components/site/fonts.ts`), Fraunces for body, Inter for UI and pills.
- **Character:** a Cebuano greeting ("Maayong adlaw", good day) and a decorative lane of arched doors under small flags (`Neighbourhood` in `art.tsx`, home page only). Copy leans on "kapitbahay = neighbour" and invents no facts. The orange closing band (`CtaBand`, with the two doors) is used only on home and the patient guide; other pages close with `PageEnd` (sage) or their own block.
- **Layout and motion:** full-width sections, full-colour photos with no overlay (the pinned home scene starts grey with a sage tone and eases to full colour as you scroll), pill buttons with a fill sweep, scroll-linked photo collage; motion is off under reduced motion.

## Signed-in screens (updated 2026-12-18)

The portal, staff screens, change-password, printable prescription and the error page now match the public site (user decision 2026-12-18). Brief: `.impeccable/surfaces/src-app-portal.md`. They are an operate surface: scanability and consistency first, brand in the details.

- **Tokens** (`@theme inline` in `globals.css`, shared with the public site): `ink` `#2d261b`, `muted` `#62573e`, `paper` `#f7f8f2`, `panel` `#fcfdf8`, `sage` `#e9eadb`, `tan` `#d0d3b4`, `edge` `#8d8452` (control outlines), `orange` `#eb6424` (fills only), `rust` `#a8400c` (small orange text), `alert` `#9b2c10`. The old cream/olive tokens (`olive`, `forest`, `cream`, `line`, `clay`, `apricot`, `accent`) were removed.
- **Frame:** `AppFrame` wraps each signed-in layout (`.app` plus the Bricolage font variable); dark olive bar (`.a-bar`) with the Logo on dark, pill nav (`AppNav`, `aria-current` marks the page), sage title band with the `h1`.
- **Type:** Bricolage Grotesque headings (`font-heading`), Inter for UI, Fraunces only for record text (`.a-facts dd`). Body 16px or more; status badges 14px.
- **Controls:** full-pill `.btn` (orange fill, ink text, fill-sweep hover and matching `:focus-visible`), `.btn-quiet` (outline), `.input` with a 1.5px `edge` border, 44px minimum height. 3px ink focus ring (`.on-dark` switches it to tan).
- **Surfaces:** flat and tonal, no shadows. `.card` is a sage form panel, `.panel` is an off-white framed panel, record lists are one panel with thin rules (`.a-list`). Status uses `Badge` (words always shown; tone `ok`, `wait`, `quiet`). Empty states carry the Two Doors mark; the profile has one arched sage aside.
- **Print:** `@media print` forces black on white with no fills; the bar and buttons are `no-print`; the prescription is a plain sheet (`.a-sheet`).

## Logo

The mark is called "Two Doors": a tall forest-green (`#333e26`) arched door with a shorter, narrower apricot (`#e9a15a`) arched door overlapping it. It stands for a neighbourly clinic with an open door. The header uses the symbol inline (`src/components/Logo.tsx`) next to the live text "Kapitbahay Clinic" (Fraunces); the files in `brand/` use the same wordmark as outlines. The browser icons in `src/app/` (`icon.svg`, `favicon.ico`, `apple-icon.png`) are the symbol, reversed, on a forest tile.

The full kit is in `brand/`: `svg/` (symbol, horizontal and stacked lockups in colour, reversed, black and white), `icons/` (favicons, app icons, maskable, web manifest), `slides/` and `presentation.html`. Rules for clear space, minimum size, colour and misuse are in `brand/GUIDELINES.md`.

## Components

Classes in `globals.css`: signed-in screens use `btn`, `btn-quiet`, `card`, `panel`, `field`, `input`, `badge` (`badge--wait`, `badge--quiet`), `link`, `notice`, and the `a-*` helpers (`a-bar`, `a-nav-link`, `a-title`, `a-list`, `a-facts`, `a-add`, `a-sheet`, `a-note`). The public site uses `.site` and the `s-*` classes.

React parts:
- `src/components/ui.tsx`: `Field`, `Area`, `List`, `Badge`, `statusTone`.
- `src/components/ActionForm.tsx`: form that shows saving, errors, success and the one-time password box.
- `src/components/Shell.tsx`: `Shell` (dark bar, nav, title band) and `BareHeader` (bar only, used by change-password, the prescription and the error page). `AppFrame.tsx` scopes the app theme and font; `AppNav.tsx` is the nav with `aria-current`.
- `src/components/site/`: `SiteHeader`, `SiteFooter`, `blocks.tsx` (`PageHead`, `Photo`, `Brushed`, `PillRail`, `HoursList`, `FaqList`, `CtaBand`), `Reveal.tsx`, `Collage.tsx`, `VisitTabs.tsx`, `art.tsx`, `PortalPreview.tsx`.

Header: a floating pill with the logo and links. The page you are on is shown with `aria-current="page"` and a sage background. On small screens the links sit behind a **Menu** button that closes on Escape or when you navigate.

## Motion rules

1. Motion is decoration. Content never depends on it.
2. Everything rests in its final state. Without JavaScript, or with reduced motion, nothing is hidden or moved.
3. All animation lives inside `@media (prefers-reduced-motion: no-preference)`. Under `reduce`, transitions are turned off and page cross-fades are disabled.
4. Scroll reveals (`Reveal.tsx`) hide only elements that are still below the screen, and only through script. They fade in once. With reduced motion the script does nothing.
5. The home hero fades up once on load. Below it, `PinnedScene` (`Collage.tsx`) is a scroll-linked pinned scene on desktop with motion allowed: a sticky stage (the darkened grayscale stethoscope close-up under an ink scrim, staggered off-white headline; ink pill captions on the panels; three 19px foot lines ruled with 1px hairlines, the first an underlined link with an arrow, the other two plain text) and three arched panels (round top, 1rem foot, gutters) that start fully below the stage edge and slide up one by one, left first (windows of 0 to 40%, 25 to 65% and 50 to 90% of the travel, each eased out), over about 150vh of scroll (section 250vh), with dark stage under them. One passive rAF-throttled scroll listener writes `--e1..3` (each panel's travel, eased 0 to 1) and `--c1..3` (colour, finishing as that panel docks); panels transform, and `--c` drives the photos' grayscale and the sage multiply layer (`.s-mono`), so they ease from grey to full colour and end with no overlay. The hero has one solid pill (How to become a patient) with a quiet text link, Already registered? Log in; the header Patient login is an outlined pill that fills orange on hover. The hero hours line is mobile only (the utility bar shows the hours on desktop); times say 12 noon, not NN. Phones, reduced motion and no JS get a plain block with the panels stacked or in a row.
5c. Footer entrance (`SiteFooter.tsx`, `.s-footer` CSS, triggered by `ImageReveals.tsx` via `data-foot`, once): wordmark words rise from a clipped mask (120ms stagger, 0.9s), the doors slide in with scale 0.45s later, link hairlines are `::before` pseudo-elements that scale from the left (70ms per row), the link block fades up. Hover and focus-visible: arrow translateX 4px, label underline wipe. Rests visible with no JS or reduced motion.
5b. Photo reveal (`ImageReveals.tsx`): photos below the fold at load are hidden after hydration and wiped in with a `clip-path` inset from the bottom (0.9s) while the image settles from 1.12 to 1 (1.4s); portraits scale and fade. A scroll check is used rather than IntersectionObserver because a fully clipped element is never reported visible. The header does not shrink on scroll: it is not sticky.
6. Page changes cross-fade (`ViewTransition` in `(site)/template.tsx`) under a header that stays put.
7. Hover lift and arrow nudge only on devices that really hover.
8. Print hides motion and shows everything.

## Photos

Three stock photos are used. Details, sources and licences are in [`docs/photo-credits.md`](photo-credits.md) and the public /photo-credits page. Summary, retrieved 2026-12-18:

| File | Used on | Photographer | Licence |
| --- | --- | --- | --- |
| `stock/doctor-hero-unsplash-portrait.jpg` | Home hero | Fotos (Unsplash) | Unsplash License |
| `stock/doctor-portrait-4-davao.jpg` | Not used | Justyn Abacajan (Pexels) | Pexels License |
| `reception.jpg` | Not used (replaced 2026-12-20 by `stock/waiting-area.jpg`: the people wore face masks) | Kaboompics (Karola G) (Pexels) | Pexels License |
| `waiting.jpg` | About page banner | The Grid Rooms (Unsplash) | Unsplash License |

Both licences allow free use without attribution. We give credit anyway. There are no per-photo tags; the footer says the photos are stock placeholders and links the credits. The people shown are not staff or patients. **Replace these with the clinic's own photos before launch.**

### Real photos versus placeholders

| Place | What it is |
| --- | --- |
| Hero, collage, tabs, services, patients, contact, about, login | Stock photos (`Photo`), full colour with no overlay, used as placeholders |
| Doctors page and home "Three doctors" | Stock photos of models in an arched frame (`PortraitPhoto`), captioned "Sample photo" (on the Doctors page: stock model, not a real doctor of this clinic) |
| Capiz window, location sketch, service icons, 404 art | Original drawings (SVG) |
| "Your records" list on home and patient guide | A plain list, captioned as a sample, not a real record |

Decision 2026-12-18 (the user): stock photos may stand in for the sample doctors and for scenes, as placeholders to replace with the clinic's own photos. The doctors keep a visible "Sample photo" caption.

### The doctor portraits

`PortraitPhoto` in `blocks.tsx` shows `doctor-portrait-1..3.jpg` from `public/photos/stock/` in full colour in an arch on a sage tone (only the pinned home scene is toned, and only until it has docked). They are models, not the sample doctors. When real portraits exist, swap the images.

## Sample copy that needs the owner's confirmation

All of this was written for the demo. None of it is real. It lives mostly in `src/lib/clinic.ts`.

- Clinic name "Kapitbahay Clinic" and the tagline ("Unhurried care, close to home").
- Address, phone and email (obviously fake values, with one note beside them: "Sample details, not the real clinic address.", `CONTACT_NOTE` in `src/lib/clinic.ts`).
- Opening hours (Mon to Fri 8 to 5, Sat 8 to 12 noon, Sunday and holidays closed).
- Doctor names, specialties, descriptions and "Come in for" lists.
- The four services, what to expect, and what to bring (including medical certificate wording).
- FAQ answers (for example "no online payment", "ask the front desk" to reset a password).
- The old capiz-window story was replaced by the Two Doors story; keep the "What we aim for" values on the About page.
- Patient guide text and the "What to prepare" list.
- Emergency line in the footer ("go to the nearest hospital or call 911").
- Privacy notice (a draft with bracketed gaps; needs a lawyer).
- Prescription print header (placeholder address and phone).

## Not yet checked

- Colour contrast was not measured with a tool for this documentation.
- Real-device behaviour. See [testing.md](testing.md).
