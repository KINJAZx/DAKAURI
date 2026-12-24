# Architecture 02. Public design, motion and 3D

Status: Public routes built on `ARYA` · Updated 2026-12-23 · Visual acceptance pending

**Current direction, 2026-12-23: village print poster.** Section 9 describes the built public pages and takes precedence over earlier notes here on gradients, glass orbs, lake reflection, heading fonts, card tilt and startup on touch screens.

Use this guide for future DAKAURI public UI work. The [SRS crosswalk](../README.md) governs content and behavior. The 2026-12-23 design request sets the visual direction. FR-11 remains a separate Should proposal. The December 22 build uses the earlier green, split layout.

## 1. Design brief

The Next.js Home now renders the village, interactive program cards and a second diagonal gallery. The screenshots below document an earlier offline study. Follow sections 3 and 4 for the live Home flow. Section 5 covers the other public routes.

REA CLI checked the supplied [PeachWeb reference](https://peachweb.io/) in Chrome on 2026-12-23 at 1440 × 813. At y 6200 the diagonal sequence crossed a dark stage with copy in front. The return from y 6540 to y 6240 restored the composition. The user screenshot also guided the angle and overlap.

| Captures, abbreviated evidence IDs | Result |
| --- | --- |
| Reference `ev_618e5c91977359ab`, `ev_589aa5aafba1c3f4`, `ev_b170bbfbe54d1345` | Scroll forward and reverse after initial loading. Only the public frames were compared. |
| Home `ev_fec18030405b1eba`, gallery `ev_045e500059598996` and reverse `ev_735a93398cc0dacf` | Local build at 1440 × 813. The row crosses behind the centered CTA at y 2050 and returns at y 2000. The green treatment and motifs belong to DAKAURI. |
| Compact `ev_910a1cadecc0e6ee` | Resized local view at 390 × 844. Also checked fresh phone loading, rotation and return in Chrome. |

### Earlier design study

[Open the interactive prototype](dakauri-3d.html) locally. Keep the `3d/` folder beside the HTML. Drag the floating village horizontally or use its arrow buttons. Scroll to the cards, move across them and open one by click, tap or Enter. Use the arrows inside the dialog to inspect another side.

![Floating landscape and village on Home](3d/desktop.webp)

![Three staggered cards for water, local businesses and education](3d/cards.webp)

[Phone view](3d/phone.webp) · [Green and white palette with copyable CSS](dakauri-colors.html) · [Project creative skill](../../.agents/skills/dakauri-creative-3d/SKILL.md)

The floating village and interactive cards supersede the [early flat study](dakauri-home.svg). Keep the green and white identity. Use dimensional terraced fields, a warm roof, suspended spheres and a reflection. Wordmark, colors and artwork await BKAL review.

**Scope.** This offline prototype demonstrates two sections. The local story dialogs, abbreviated navigation, illustrative mark and SRS examples are design fixtures. The production version must retain the full navigation, CMS content, impact evidence and detail routes specified below.

```text
Wide                                     Compact
Logo      [Navigation]      [Actions]    Logo                   Menu
           Sky and distant hills              Sky and hills
                   Pavilion   Pause           Pavilion       Pause
Slogan             Waterline             Waterline
Organization                Explore      Slogan and organization
[Programs] [Partnership]    impact       [Programs] [Partnership]
Program links, metrics and sources       Program links and metrics
```

SRS section 1.1 names “Langkah Kecil untuk Membangun Negeri” as the slogan. “Dari Kami Untuk Negeri” expands the name DAKAURI. Treat the development seed as a fixture. Core Officers verify the CMS profile against the controlled source before launch.

**Why this composition.** A shared horizon lets the village fill the screen. The previous two equal columns confined the village to a box. Repeated floating cards would bury the relationship between each program and its evidence. Use one continuous surface for the figures.

### Reference and limits

[PeachWeb homepage](https://peachweb.io/) reviewed 2026-12-23. REA CLI inspected the public page and captured the two viewports below. Browser interaction checks used the same temporary Chrome session. Observations describe those frames only. Measurements and timings below are DAKAURI proposals.

| Record | Observed in the reference | DAKAURI treatment |
| --- | --- | --- |
| REA desktop, 1440 × 813, `ev_b76dcb522bf63c67` (ID prefix) | Pearl sky, pink hills, suspended fish, reflective water, heading low left, scroll tile low right | Keep scale, reflection and asymmetry in a green and white landscape. A timber pavilion and translucent program markers tell the community story. |
| REA narrow, 390 × 844, `ev_5f41aa9c49d258f0` (ID prefix) | Large central crop with logo and menu. The initial captured frame has no headline. | Reframe the roof for portrait. Put the slogan and both links in the first document section from first paint. |
| Desktop hover and phone tap, browser check | Translucent centered navigation, large multi-column panel, phone overlay with large links and paired actions | Group publications. Keep all destinations accessible by click and keyboard. |
| Scroll, browser check | A descent through water to deep blue, a wide media frame, three-column examples and staggered blocks | Use a deep forest transition into sourced results, the featured cards, news and the next agenda. Keep reading order stable. |
| Public page text, REA inspection `ev_73f70071078f1db2` (ID prefix) and page review | Repeated actions and grouped footer | Offer program exploration, recruitment information, contact and official social links. |

Confidence is high for visible composition in the captured frames. Site internals, rendering engine, private APIs, CMS and exact animation curves are unknown. The system below belongs to DAKAURI. Exclude third-party artwork, fonts, scripts, chat, awards, pricing and account flows.

### 3D card design and REA evidence

REA CLI captures, ran 2026-12-23 in an isolated Chrome session. IDs are abbreviated. The scroll offsets describe this session and may drift as the site changes. Recheck equivalent sections before using a new reference.

| View and ID prefix | Observation | Decision |
| --- | --- | --- |
| PeachWeb 1440 × 813, y 3830, `ev_8a48de027dc370a6` and `ev_29b413c1352a27e9` | Three-column gallery with rounded media frames. Pointer movement did not establish a tilt effect. | Borrow the grouping. DAKAURI adds its own directional tilt and changing object views. |
| PeachWeb desktop, y 5000 and 5560, `ev_bd308c75be1e1bd4` and `ev_256261e6567dbe34` | Four text cards step down across a dark stage. A separate floating subject overlaps the card sequence. | Use three distinct illustrations that extend above the frame, keep copy stationary enough to scan. |
| PeachWeb 390 × 844, y 8270, `ev_07966e31ddd1e505` | A narrower step panel and grouped media follow the contact section. | Collapse DAKAURI cards to a single column and preserve normal vertical scrolling. |
| Local draft 1440 × 813, `ev_fa1e67e949318aa4` and `ev_acaf58aae1039c20` | The prototype pairs a floating village with three staggered program cards. | Compare silhouettes and spacing. Later adjustments strengthened the heading overlay. |

**Build the effect.** The prototype uses original Blender renders, nine views of the village and five per program. CSS perspective separates the backplate, label and object. Each view is a discrete camera angle. This offline demonstration contains no live WebGL renderer.

| Interaction | Proposed starting values | Fallback |
| --- | --- | --- |
| Village | Center frame plus four views either side at 7.5° steps. Drag horizontally or choose a neighboring view. Match reflection to angle. | No autoplay rotation. Keep the poster and links when 3D is unavailable. |
| Cards | Use 1050 px perspective. Backplate at -6 px, copy at 18 px, model at 42 px rising to 84 px. Offset desktop cards vertically by 0, 4 and 8 viewport-width units. | Remove offsets in one column. Keep DOM order unchanged. Avoid clipped focus rings at the edges. |
| Pointer | Use normalized position within the stationary parent. Limit rotation to 8° vertically and 12° horizontally. Pick one of five angles spaced 11.25° apart. Reset on exit or blur. | Preserve legible contrast under the text as the highlight moves. No extra renderer for each card. |
| Keyboard and touch | Focus lifts the model. The prototype opens the story in a dialog, provides manual angle buttons and returns focus on Escape. Production cards link directly to published details. | No hover prerequisite. Pause and reduced motion stop automatic movement and pointer tilt. Keep explicit view selection available. |

The illustrative water drop, storefront and books refer to PHP2D 2020, DAMBADES 2024 and DAMBADES 2025 respectively. Never assign motifs by list position. Use a verified program mapping or its permitted cover. A text-only card remains valid when no eligible visual exists.

Start with one poster per item. Load supplementary views on interaction within budget. Use the existing Next.js client boundary for the live hero. Avoid preloading the entire angle set or creating multiple active 3D canvases. Test visibility and withdrawal before exposing media.

## 2. Visual tokens and layout

### Green and white

The stakeholder chose green and white on 2026-12-23. The reference guides composition and scroll behavior. DAKAURI uses white daylight, green rice terraces and an emerald reflection. Keep the timber details local to the pavilion. The exact hues below are proposed pending BKAL UPJ review.

White gives readers a consistent background for articles and forms. Reserve stronger greens for actions, program evidence and the footer. A gradient on every card would compete with the main scene. Retain natural colors in approved documentary photographs.

Use the [interactive palette and CSS](dakauri-colors.html) for the proposed values. Scope variables to `[data-dakauri-public]` in the public layout. Retain the shared Tailwind v4 `@theme` defaults for administration. Check overlays rendered outside the wrapper, including dialogs.

| Public variable | sRGB | Intended use |
| --- | --- | --- |
| `--public-white` | `#FFFFFF` | Reading surfaces, form fields, foreground on deep green, primary button on dark |
| `--public-mist` | `#E8FAF1` | Morning sky, highlighted rows and secondary surfaces |
| `--public-leaf` | `#B9EF98` | Sunlit terrace edges, reflection highlights, focus on dark green |
| `--public-action` | `#087749` | Underlined links, selected controls and focus on white or mist |
| `--public-pine` | `#064532` | Hover on a primary action, dark panel, center of the impact section |
| `--public-ink` | `#032D22` | Headings, body text, footer and opaque backing under white copy |
| `--public-muted` | `#456457` | Supporting text, field help and dates on white or mist |
| `--public-line` | `#638775` | Meaningful input and control boundaries on white or mist |
| `--public-error` | `#AD2B20` | Exception for errors only. Pair an icon with a specific message on white. |

### Gradient recipes

Use the same palette for the server illustration, canvas and interface. Each percentage refers to its own layer. Start with a solid fallback. For a transparent overlay, keep the solid backing behind the illustration. An unavailable effect must never hide text.

| Variable | Direction and stops | Placement and fallback |
| --- | --- | --- |
| `--public-sky` | 180°, white 0%, mist 24%, `#A0E6BD` 58%, action 100% | Full scene behind the hills. Keep the upper band quiet for navigation. Fallback white. |
| `--public-water` | 180°, leaf 0%, `#31B882` 18%, action 55%, ink 100% | From the waterline to the bottom only. Add the reflected silhouette at 44% opacity before the text overlay. Fallback ink. |
| `--public-primary` | 135°, action 0%, `#04603E` 56%, pine 100% | Kemitraan, compact menu opener and desktop “Lihat dampak”. White type. Fallback pine. |
| `--public-impact` | 180°, ink 0%, pine 50%, ink 100% | One continuous band under published results with white figures and mist captions. Fallback ink. |
| `--public-shade` | Ellipse with 62% horizontal and vertical radii centered at 18% x and 84% y. Ink opacity 100%, 89%, 16%, 0% at offsets 0%, 46%, 75%, 100%. | Cover the wide composition under the slogan. Align the darkest area with its last line when text wraps. |
| `--public-fade` | 180°, ink opacity 0%, 94%, 100% at offsets 0%, 34%, 100%. | Compact portrait overlay from just below the pavilion to the bottom. In the 390 × 844 study, begin at y = 426 px. Adjust by content height. |

Layer the sky, terraces, pavilion and water first. Place a single text protection layer above that artwork, followed by heading, links and controls. Use the portrait treatment whenever the title moves below the subject. At zoom, place copy on solid ink if a light edge reaches a glyph.

Keep the artwork static with reduced motion. For the live scene, crossfade between existing layers. Do not animate gradient stops or add an always-running background loop. Match the last water color to the first impact color so no seam appears while scrolling.

### Interface states

| Component | Resting state | Interaction |
| --- | --- | --- |
| Header and menus | Ink text over white at 82% opacity in the light navigation group. Use opaque white for the open panel. | On dark scroll frames, use ink backing with white links. Underline the current page and expose its current state. |
| Primary on light | White label over primary gradient | Hover pine, press ink, focus action outline on light background. For busy state keep dimensions, show a progress label and block duplicate actions. |
| Primary on dark | Ink label on white, including “Lihat program” | Hover mist, press leaf, focus leaf outline against dark surroundings. |
| Secondary and links | Outlined ink on white or outlined white on ink. Underlined action links on white, white links on ink. | Underline on hover for buttons. Keep link underlines visible. For disabled actions use muted on mist with an explicit unavailable label. |
| Fields and filters | Ink on white with line border. Selection uses a check and action text on mist. | Use action outline on focus. Keep errors on white with error text, icon and field association. Show successful submission with a check and confirmation. |
| Program markers | White glint, leaf core and emerald rim | Use a dark outer edge and white inner ring for focus over changing colors. Maintain the matching named HTML link. |

Keep a visible 2 px focus outline with 3 px offset. Choose the outline for the immediate surface, including light controls inside a dark band. On mixed imagery use a white and ink double outline. Preserve system colors in forced color mode.

**Contrast.** Calculated on 2026-12-23 using opaque sRGB pairs. Ink on white 14.98:1, muted on white 6.53:1, action on white 5.61:1, action on mist 5.17:1, white on pine 11.02:1, leaf on pine 8.33:1, line on mist 3.69:1, error on white 6.68:1.

Leaf on white is only 1.32:1. Action on ink is 2.67:1. Avoid both for text, meaningful icons and focus. White text on the primary gradient has its weakest contrast at the action stop, 5.61:1. Test translucent and composited backgrounds separately.

Verify [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/#contrast-minimum) on the brightest and darkest frames, hover, active and focused states. Require at least 4.5:1 for regular text and 3:1 for large text and meaningful controls. Use solid backing wherever a sampled frame fails.

### Typography and spacing

| Element | Proposed type and alignment |
| --- | --- |
| Slogan, Home H1 | Plus Jakarta Sans 500, 32 to 40 px compact, 48 to 56 px tablet, 64 to 80 px wide. Line height 1.04, tracking -0.04em. Left align. Prefer a natural break after “untuk”. |
| Page H1 and chapter H2 | Plus Jakarta Sans 500, 32 to 64 px, line height 1.12, tracking -0.03em. Use sentence case. |
| Lead, body and navigation | Lead 20 to 24 px, body and controls 16 to 18 px, metadata 14 px. Body line height 1.6, 65 to 75 characters per line. Use existing font loading and fallback. |
| Results | Bricolage Grotesque 600, 36 to 64 px, tabular figures. Keep unit, year and source beside or below each value. |

| Viewport | Grid, edge and gap | Composition |
| --- | --- | --- |
| 360 to 767 px | 4 columns, 16 px edge and gap | Logo and menu, centered roof around 38% height, copy in lower flow, links wrap or stack. Replace tile with text anchor. |
| 768 to 1279 px | 8 columns, 24 px edge and gap | Compact menu, subject slightly right, two media columns. Keep compact mode for long labels. |
| 1280 to 1920 px | 12 columns, 24 px header edge, 32 px gap | Full navigation, hero copy inset 6%, focal point at 62% width and 41% height, waterline near 66%. Center editorial content within 1280 px. |

Use a minimum of one small viewport height for Home. Allow growth with text size and translation. At short heights or zoom move copy below the illustration on forest green, release sticky positioning and stack controls. Reserve space for the header and device safe areas.

Space related labels by 8 px and actions by 12 px. Use flat architectural buttons with 10 px corners and clean borders instead of glossy glass capsules. Keep forms, dropdown panels and long articles on opaque surfaces. Avoid a border or shadow around every section.

## 3. Public navigation and controls

- Keep “Lewati ke konten utama” and all eight primary destinations. The fixed public header is clear at the top of a page. After 80 px of scrolling it gets a flat white or forest background that follows `data-nav-tone`. It has no navigation rectangle.
  It pairs a linked wordmark, open typographic navigation and separate Bergabung and Kemitraan actions.
- The header detects `[data-nav-tone="light" | "dark"]` bands behind its vertical midpoint via passive scroll and resize probes. Over light bands the brand, links, actions and mobile trigger render in forest green; over dark bands they switch automatically to white.
- Publikasi groups Dokumentasi, Berita and Agenda in a solid white dropdown panel. At 1050 px and below, an icon-only two-bar `=` disclosure trigger (no visible "Menu" text, 44 x 44 px target) opens the full navigation panel. Escape restores focus to the summary.
- Replace glass-bubble capsules with crisp 10 px architectural buttons (`.btn-primary`, `.btn-light`, `.btn-outline`, `.btn-dark`, `.btn-subtle`). Keep focus visible, 44 px touch areas and solid reading surfaces.

### Chatbot Tanya Daka

- A white 64 px button (58 px on phones) with the emblem stays at the bottom right. Its name appears above it on hover or focus. It sits below the header, so an open phone menu covers it.
- The panel is 412 px wide on laptops and a sheet from the bottom on phones. Its forest head has the terrace ridge and shrinks when a chat starts.
- The first screen has one leaf-green card with the village and one white list of five questions. Each row aligns an object, a title and a note.
- An answer is one white card, read top to bottom: status, short text, its data, one button. Agenda items reuse the tear-off calendar.
- Motion answers an action only, except the three typing dots. It uses the Web Animations API and stops with reduced motion.
- Surfaces are solid. No glass is used here.

## 4. Home storyboard and data

Home reads the existing Home and album services together on the server. The original visit counter runs once. No duplicate browser request is needed.

| Chapter | Visible content and action | Fallback |
| --- | --- | --- |
| Village | Show `profile.slogan` up to 40 characters. Place longer copy at the closing invitation and retain the SRS heading. “Lihat program” targets `#program`. “Jadi mitra” opens `/partnership`. Wide layouts offer “Lihat dampak”. | Show UKM DAKAURI UPJ when the profile is missing. Manual angles can use poster frames. |
| Program unggulan | Up to three glass orbs and staggered cards share published target IDs. Focus shows the program title. Use a direct link to `/programs/[slug]`. | Omit unbound markers. List any remaining features as links. Show an empty message and keep the full catalog available. |
| Cerita dari desa binaan | Nine overlapping frames follow scroll across a dark green stage. Keep “Buka dokumentasi” and its heading in front. Up to nine approved album covers appear in service order. | Fill remaining positions with decorative artwork. The gallery stays static with reduced motion. |
| Dampak program | Show up to three featured programs with up to three verified figures each. Keep unit, year and name visible. “Sumber data” opens the source of each figure, and the program name links to its page. | Link to the program for further figures. Use the permitted cover, or no picture, without a matching 3D object. Preserve the anchor and empty message. Never add unlike measures. |
| Kabar dari lapangan | Show up to three newest published stories, date, category and permitted image. | Text links work without images. Preserve the empty state. |
| Agenda terdekat | Show upcoming title, time in WIB, venue and division. “Lihat agenda” opens `/agendas`. | Keep access to the archive without a future event. |
| Ikut ambil bagian | Show the longer slogan or vision, recruitment information and contact actions. Preserve the official footer contacts and social links. Officers open `/admin/login` directly, because the public footer has no link to it. | Omit unavailable channels. |

## 5. Page families

PublicPage renders the heading, action, reading surface and `Section3DShell` on the server. PageMotion uses the public scroll provider. Nine motifs come from `public/3d/village.glb` and the eight models exported by [sections.py](3d/sections.py).

Each visited public page keeps at most one active WebGL canvas. Every inner route starts with a 1440 x 1240 WebP poster and upgrades automatically in view to `Section3DCanvas` with 360-degree pointer drag, keyboard rotation and reset controls.

On inner pages the landscape, elliptical track, two spheres and 3D stage move at different scroll speeds. Reverse scroll restores the initial framing. The interactive 3D models on inner pages and the route transitions are DAKAURI additions.

Cards rise 34 px and settle from a 5.5 degree tilt between the bottom and 68% of the viewport. Do not animate form inputs. With reduced motion or no scripts, keep static HD posters in place and skip `.glb` downloads. Program filters keep a native GET fallback.

Selecting another public page starts at its heading. Preserve local anchors, filter state and history restoration. Switching the officer period loads the selected server page at the structure heading.

The public 404 uses a static village, status heading and return link.

The shared footer uses flat colours. It shows the email but no WhatsApp button, which stays on Partnership. Instagram and LinkedIn show only their logo, here and on Partnership, through `SocialLinks.tsx`. Retain existing destinations and analytics.

Carry the same navigation, type, color pairs, spacing and action hierarchy to all public routes. Use a shallow horizon on section openers. Remove the immersive camera on detail, form and administration screens so tasks stay in view.

| Route | Reading order and composition | Interaction and fallback |
| --- | --- | --- |
| `/about` | Dark stage with history frames, vision and mission panes and five value cards, then a white surface with one stage for the daily board and one poster per division | Keep the period picker beside its heading. Stack on narrow screens. Show a silhouette without portrait consent. Explain an absent period or an empty division. |
| `/programs` | Program, filters on white, featured work on forest green and the results list | Keep filters visible and announce no matches. Offer “Atur ulang filter”. Preserve URL selections when returning from detail. |
| `/programs/[slug]` | Wide cover, title, location, year, status, problem, activities, sourced impact, progress and permitted albums | Keep a readable text column. Show Direncanakan, Berjalan or Selesai. Omit unavailable media. Return 404 for a private or missing program. |
| `/documentation` and `/documentation/[id]` | Dark gallery, album covers, photo grid and keyboard lightbox | Show only permitted media with alt text. Suppress an album with no eligible photos. Support arrows, Escape and focus return. |
| `/news` and `/news/[slug]` | Nine items per page with clear pagination. Article on white with title, date, optional image and body | Prefer legibility over overlay text. Give empty lists a message. Draft or missing details return 404. |
| `/agendas` | Mendatang and Arsip above a dated list with WIB time and location | Mark selected tab in text and state. Announce empty tabs and keep the other tab reachable. |
| `/join` | Status first, requirements, selection flow and registration | When closed show Ditutup and omit the external form URL from both HTML and API. |
| `/partnership` | Contact channels and PDF beside the form on desktop, above it on mobile. Privacy notice before submission | Disable unavailable PDF. Use persistent labels and inline errors. Focus the first invalid field, preserve values and announce receipt. |

Keep `/admin/login`, `/admin/forgot-password`, `/admin/reset-password` and protected CMS screens on their current theme. Preserve role checks, neutral recovery messages, expiry handling, conflict and confirmation states. Only SuperAdmin manages accounts.

Inbox states remain Baru, Diproses, Selesai and Dianonimkan. Public styling adds no new fields, editing work or retention exceptions. See the [officer guide](../admin-guide.md).

## 6. Motion and rendering contract

The following numbers are starting points for a prototype (assumed). Use the distance from the hero top to the next section as the scroll range. Calculate progress from the current position, clamped to 0 through 1. Preserve native scrolling, anchor jumps and browser history.

| Progress or event | Proposed response | Guardrail |
| --- | --- | --- |
| Initial response | Deliver the complete heading, links, static village poster and final figures in server HTML. Keep the pavilion in the same bounds when live. | No loader, blank first frame, zero-value placeholders or sections waiting for an entrance script. |
| 0 to 0.35 | Move the camera gently toward the pavilion, at most 6% apparent enlargement. Reflect only the silhouette and a few water ripples. | Copy stays in document flow. Reserve high contrast behind it. Keep controls outside the canvas. |
| 0.35 to 0.75 | Raise the reflected horizon and fade in a forest green layer. Switch to the dark header treatment once the backing supports it. | Reverse cleanly on upward scroll. Use opacity layers instead of animating a full-screen blur. |
| 0.75 to 1 | Settle on the forest green impact band as the links and results enter view. Stop drawing once the scene leaves view. | No scroll lock, mandatory snapping, extra empty screens or delayed access to evidence. |
| Open menu, period change, focus or selection | Use 160 to 240 ms opacity or short movement. A focused marker outlines its corresponding program. | Never shift focus on scroll or pointer movement. Motion ends immediately on a reduced-motion change. |

- Use Lenis only on fine pointers with motion allowed. Keep one GSAP ticker for Lenis, with its independent frame loop off. Native touch, keyboard, anchors, dialogs and forms take priority. Suspend background scrolling while a modal is open.
- GSAP and `@gsap/react` own scroll progress and scrubbed parallax. Motion (`app/(public)/template.tsx`) owns client-side route transitions after initial hydration, paired with `NavigationProgressBar`. First SSR load stays immediate with no opacity gate.
- Serve a matching HD WebP poster before any renderer. Check motion preference and WebGL capability before requesting the 3D bundle. Load R3F v9 and Three from Client Components via `next/dynamic({ ssr: false })` automatically while in view (700 ms on Home, 300 ms on inner routes).
- Keep at most one live WebGL canvas per page. Home uses `public/3d/village.glb` (Meshopt); inner routes load their motif `.glb` (`108` to `366 KB`) or `village.glb`. Use `ACESFilmicToneMapping`, local procedural `StudioEnvironment` PMREM lighting and DPR up to 2 (1.5 cap on low-memory devices).
- Wrap each canvas in `ThreeErrorBoundary`. On unsupported WebGL, import failure or context loss, keep the poster, semantic links and layout. Hide unusable playback controls. Offer no repeated automatic retries.
- Live 3D scenes start automatically without floating button bars per the 2026-12-23 stakeholder decision. Visitors rotate objects directly by pointer drag or focused arrow and `R` keys. Suspend rendering offscreen or in a hidden tab, and resume automatically when visible.
- With `prefers-reduced-motion: reduce`, use native scroll, static art and zero-duration transitions, including opacity. Skip 3D downloads on initial reduced load. On a live change stop timelines and release GPU resources. Confirm WCAG 2.2.2 review during QA.

## 7. Implementation and ownership

Read the [decision](03-adrs.md), [HTTP contract](05-http-and-access.md) and [test plan](04-test-plan.md) together. Paths are relative to `src/` and were reviewed on 2026-12-23. Home and all public page families share navigation and glass actions.

| Order | Files or components | Change and checkpoint |
| --- | --- | --- |
| 1 | `app/(public)/layout.tsx`, `app/(public)/template.tsx`, `app/globals.css`, `app/layout.tsx` | Scope public tokens, fonts, browser theme color, providers and public-only route transitions. Compare CMS before and after. Preserve the skip target. |
| 2 | `components/layout/SiteHeader.tsx` and `SiteFooter.tsx` | Maintain desktop and mobile disclosures, static links and footer. Test all eight primary destinations before adding motion. |
| 3 | `app/(public)/page.tsx`, `lib/services/publicData.ts` | Maintain the layered village poster and copy. Keep server data, captions, media dimensions and semantic links. Check first paint without scripts. |
| 4 | `components/three/StudioEnvironment.tsx`, `HeroVillageShell.tsx`, `HeroVillageCanvas.tsx`, `Section3DShell.tsx`, `Section3DCanvas.tsx` | Deliver studio PMREM lighting, HD DPR and automatic interactive 360-degree 3D across Home and inner pages. Test rotation, reset, offscreen suspension, context loss and route cleanup. |
| 5 | `components/motion/SmoothScrollProvider.tsx`, `NavigationProgressBar.tsx`, `MotionPrimitives.tsx` | Connect Lenis with GSAP `ScrollTrigger.refresh()` across route changes, top progress indicator and reversible scroll progression. |
| 6 | Other `app/(public)` routes, `ProgramFilters`, `GalleryLightbox` and `PartnershipForm` | Use `components/public/PublicPage.tsx`, `PageMotion.tsx` and `sections.css`. Follow section 5 and verify the full browser matrix before approval. |

```text
CMS publish or withdraw -> PostgreSQL and guarded media
                         -> shared server visibility checks
                         -> getPublicHomeData -> Home SSR -> optional scene
                                              -> GET /api/v1/public/home
```

Keep the existing server service as the common source. Avoid a second Home fetch on hydration. Preserve one anonymous visit per existing route visit, INT-05 uptime and INT-04 social links. Scrolling, pausing or opening a menu creates no extra analytics event.

Respect server publication and consent checks in HTML, response data, media and metadata. Keep `photoConsent` and `publicationConsent` checks, EXIF stripping and withdrawal of reused assets. Avoid embedding personal images in models, reflection textures or static fallback art.

## 8. Review and acceptance

- Chair and Dev Team review the two compositions and FR-11 in [PRD-01 Q4](../prd/01-profile-and-organization.md) at prototype review. BKAL UPJ and Core Officers decide logo, palette and domain under Q2. Approval dates TBD.
- Use [TC-01 through TC-11](04-test-plan.md). Keep initial Home transfer at most 2,000,000 bytes, LCP <= 2.5 s, CLS <= 0.1, mobile Performance >= 80, Accessibility and SEO >= 90. Prefer static art if optional motion threatens a Must gate.
- Historical SVG study check, ran 2026-12-23. Rendered the 1870 × 844 SVG in Chrome. Compared each text fill with the background pixels under its bounding rectangle with glyphs hidden. The lowest sampled ratio across 20 text elements was 5.91:1.
- Palette guide check, ran 2026-12-23 in Chrome. Tested both compositions at widths 360, 390, 560, 768, 1280 and 1920 px. Checked 15 copy controls with a simulated clipboard, keyboard activation and a denied-write fallback.
- Offline prototype, ran 2026-12-23 in Chrome. Tested widths 360, 390, 768, 960, 1024, 1440 and 1920 px, manual angles, pause, reduced motion, keyboard, simulated touch, modal focus return and the static path. No production test credit.
- Heading check, ran 2026-12-23. With reduced motion and text hidden, sampled the full heading rectangle against white at seven viewport sizes, including 1920 × 740. Minimum 5.66:1. Recheck moving backgrounds separately.
- See [local Home verification](04-test-plan.md). Full browser coverage, BKAL visual approval and human acceptance remain pending.

## 9. Village print poster direction

The stakeholder asked on 2026-12-23 for a distinctive graphic design without generic generated styling. The pages keep the Blender village, green and white palette, navbar without a frame, 10 px buttons and landscape to impact order. Visual approval by BKAL UPJ remains pending.

| Element | Built rule |
| --- | --- |
| Colour | Flat fields only: leaf, mist, white, action, pine and ink. Colour changes between chapters. No gradients, glass, glow or card shadows on public pages, except the three dark Home stages and Tentang kami below. They use one backdrop, `.stage-flow` in `stage.css`: forest with a soft green glow that stays in view while they scroll over it. Keep the sections transparent, because separate backgrounds left dark breaks between them. |
| Heading type | Bricolage Grotesque 800 at 75% width through `posterFont.ts`, for every `h1` to `h4`, big figures and the wordmark. |
| Body type | Plus Jakarta Sans for descriptions, labels, navigation, buttons and forms. |
| Landscape | `Landscape.tsx` draws solid rice terraces with paddy contour lines. A dark hill in `.hero-copy` grows with the headline and keeps white text on ink. |
| Footer | `FooterView.tsx` ends every public page at the Home village. It stands in front of a `TerraceEdge` beside the slogan. Below are the secretariat, all eight destinations with the current page in leaf, and the contacts from CMS settings. Without contacts it links to `/partnership`. |
| Social links | 48 px pine squares with a white logo. The platform and account name are the accessible name and tooltip. A platform without a logo in `SocialLinks.tsx` shows its name. |
| Page endings | `--footer-edge` in `public.css` sets the height of the footer curve. `.page-content` and Home `.connect` add it to their bottom padding, so the curve covers empty space in the page colour. |
| Program unggulan | Glass perspective cards on a dark stage, restored on stakeholder request. Pointer movement tilts the card. The heading and cards fit one screen. |
| Cerita dari desa binaan | Overlapping glass frames travel diagonally behind a centred title, restored on stakeholder request. The frames fade out behind the title through a mask, so nothing dark covers the backdrop. |
| Dampak program | `ImpactBand.tsx` draws one glass band per featured program on the dark stage: 3D object, name, then three figures aligned across bands. It replaces the roof tile count, which compared unlike units. |
| Tentang kami | Repeats the Home materials on stakeholder request: tilted year frames, two centred glass panes, and five glass value cards on a stair. Shared rules live in `stage.css`, page rules in `about.css`. |
| Divisions | `Crew.tsx` shows officers cut out of their photo, standing in the hero landscape: a sun disc or giant name behind them, `TerraceEdge` ridges in front. Flat colour only, with no glass, gradients or 3D objects. |
| Division names | The giant name comes from the brackets in the division name, as in "Kewirausahaan (KWU)". "BPH" gets the wide stage with one sun per position. Heads may cover only the lower part of a name. |
| Officer photos | A photo that keeps its background fills the poster behind the ridge, and the name moves to the dark area. Without an approved photo the poster shows flat silhouettes. |
| 3D object images | `objectImage.ts` offers a 720 px file beside the full render. After a new render, resize it to 720 px wide as `<name>-720.webp`, WebP quality 82. |
| Kabar dari lapangan | One white board with the news on the left and the agenda on the right. A dark lead story with an excerpt sits above two mist cards. With one or two stories the cards widen to fill the row. |
| Agenda | On Home, `AgendaCard` is a leaf card with a large date, the days left in WIB, and icons for time, place and division. `/3d/agenda.webp` rises above its corner. `/agendas` keeps the tear-off `CalendarSheet`. The large date is hidden from assistive technology because the full date follows in text. |
| Chapter edges on Home | `TerraceEdge` draws rice terrace curves from the dark stages into the white board, and from the board into Ikut ambil bagian. |
| Navbar | No background on any public page, on stakeholder request. It stays at the top of the page and scrolls away with it, because a transparent menu over the content covers text. The footer repeats all eight links. |
| Live 3D | Mouse visitors load it as before. Coarse pointer devices keep the poster until the first touch on the model (`whenReadyFor3D.ts`). |
| Motion | Hero scroll, diagonal strip, the impact objects and agenda calendar settling onto their card, and teams rising from behind their ridge on Tentang kami. Value cards rise onto their stair. The repeated card and section entrances were removed. Reduced motion stays static. |

### Typography

`public.css` sets both families in one place. Page styles set sizes only, never another family, weight or width. Use `.poster-type` for heading text that is not a heading element.

| Level on inner pages | Class | Size |
| --- | --- | --- |
| Section | `title-section` | 38 to 76 px |
| Card | `title-card` | 26 to 38 px |
| Person or small entry | `title-item` | 21 to 28 px |

The CMS keeps its own theme with the same two families.

### Emblem

| File | Use |
| --- | --- |
| `public/brand/dakauri-logo.svg` | Light surfaces |
| `public/brand/dakauri-logo-dark.svg` | Dark surfaces, with lighter blues and greens |
| `public/brand/dakauri-logo.png` | Documents and social media, not loaded by the site |
| `src/app/icon.svg`, `favicon.ico` | Browser tab, transparent. The SVG follows the browser's light or dark theme |
| `src/app/apple-icon.png` | iOS home screen, white ground |

Place it through `BrandLogo.tsx` with the matching `surface`. Never put it in a box. The vector is a redraw of a small source image, so replace it if the organization supplies its original vector file. BKAL UPJ approval of the logo remains pending.

### Responsive layouts

Impact bands use one row from 1001 px, a picture beside stacked text from 600 px, and a compact card with the object in the corner below that.

The object, name and figures scale with the width of the band, so they keep their proportions between those sizes. On phones the object shrinks while the sources are open.

The news board uses 12 columns from 1001 px: the lead story takes 8, two stories take 4 each and the agenda card takes 4 across both rows. From 600 px the agenda moves below the news at full width. Below that everything stacks.

The footer uses three columns from 1001 px. From 600 px the secretariat takes a full row above the menu and contacts. Below that the village follows the slogan and the menu keeps two columns.

| Screen | Program unggulan | Hero |
| --- | --- | --- |
| Landscape, 600 px and wider, 560 px and taller | Three columns on a gentle stair, one screen high | Headline below the village |
| Upright, 600 px and wider | Three stacked wide cards, picture beside text | Headline below the village |
| Up to 599 px wide | Swipe row with the next card in sight, button below | Compact art on screens up to 700 px high |
| Landscape, up to 559 px high | Swipe row of wide cards | Headline on its own hill beside the village |

The swipe rows clip anything that leaves them. Keep the spare room set by `--room-top` and `--room-bottom` in `home.css`, so tilted cards and lifted art stay whole.

Keep links and buttons at least 24 px high, form text at 16 px, and names wrapped instead of cut off.

Outside the three dark Home stages, avoid arrow icons on ordinary links, numbered markers for unordered content and one card style for every section.
