# Changelog

All notable changes to the UKM DAKAURI Website documentation and application are recorded here.

## [Unreleased]

### Visi and misi on ARAE (2026-12-24)

- The profile now carries the vision and the three mission points supplied by the site owner. They replace the earlier draft in the seed and on Tentang kami.
- Both texts are centred and use the same type size. The vision card is narrower, so neither card keeps a large empty area.
- Existing databases keep their text. Update it in the CMS profile form.

### Divisi dan pengurus with team photos on ARAE (2026-12-24)

- Officers now stand in the DAKAURI landscape, cut out of their photo background. They replace the five 3D objects and glass bands in this section.
- BPH is one wide stage with a sun for each position. KWU, Sosmas, PSDM and Kominfo each have a poster with a giant name behind the team.
- Numbered positions, such as Sekretaris 1 and 2, share one photo and list both names. A photo for one number gives that officer an own place.
- Member portraits appear once they are uploaded. Phones show three first, then a button for the rest. Until then a closed list holds the names.
- Officers add these photos in the CMS under "Foto Tim", with a live preview of size and position.
- Added the `team_photo` table. Run `npm run db:migrate` before deploying this version.
- A team photo stays private until its consent box is checked. Revoking the media asset hides it everywhere.
- The sample PSDM division now reads "Pengembangan Sumber Daya Manusia", as on the DAKAURI Instagram account. Officers still need to confirm it.
- The repository holds no officer photos or real names. The [plan](documents/plans/divisi-dan-pengurus.md) explains where the previews are.

### Chatbot Tanya Daka on ARAE (2026-12-24)

- Every public page now has a chat button with the DAKAURI logo at the bottom right. It stays in place while the page scrolls. The CMS does not have it.
- The panel opens with one large question and a list of five. They leave when the visitor presses one or sends a message.
- Answers appear after a three-dot typing animation. Steps, dates, figures, contacts and programs each have their own layout.
- Answers come from published CMS content and are matched in the browser. Messages are not sent or stored, and no paid AI is used.
- Questions outside DAKAURI get a polite refusal and three topics to choose from.
- Added `GET /api/v1/public/assistant`. It leaves out drafts, officer names, sample text and form links.
- The Home hero buttons move left on laptops so the chat button does not cover them.
- This is new scope outside the SRS (FR-12). Officers and BKAL UPJ still need to approve it. The [plan](documents/plans/chatbot.md) keeps the previews.

### Navbar without a background on ARYA (2026-12-24)

- The public navbar no longer gets a white or dark green background. It stays at the top of every page and no longer returns in the middle on upward scroll, where it would cover page text.

### Tentang kami rebuilt with the Home cards on ARYA (2026-12-24)

- Tentang kami now uses the glass cards, tilted frames and dark stage from Home. Text sizes follow one scale instead of jumping from very large to small.
- History shows up to three featured programs by year. Each frame opens its program.
- Officers appear inside their own division, with a portrait or a silhouette when consent is missing.
- The sample divisions are now BPH, KWU, Sosmas, PSDM and Kominfo. The old education division became PSDM, and its program moved to Sosmas.
- Existing databases keep their old division names. Rename them in the CMS and put the short name in brackets.
- Added two 3D objects, a donation box for Sosmas and a potted plant for PSDM, and smaller object images for phones.
- Sample officer portraits are now neutral silhouettes.
- The note about portrait consent under the divisions is gone. The consent rule itself is unchanged.
- The stakeholder chose this version on 2026-12-24. The [plan](documents/plans/tentang-kami.md) keeps the previews.

### Footer contacts on ARYA (2026-12-24)

- Instagram and LinkedIn show only their logo in the footer and on Partnership. Screen readers still hear the platform and account name.
- The "(Contoh)" label is gone from both links, and Instagram opens the official account. The LinkedIn address still needs confirmation.
- The WhatsApp button is gone from the footer. Partnership still offers WhatsApp, as FR-07 requires.
- The "Panel Pengurus" link is gone from the footer. Officers open `/admin/login` directly.
- The official email is now `ukm.dakauri@upj.ac.id`.
- Existing databases keep their old values. Update them under site settings in the CMS.

### Footer returns to the village on ARYA (2026-12-24)

- Every public page now ends at the 3D village from the Home opening, beside the slogan. Rice terrace curves replace the roof tile pattern.
- The footer menu lists all eight destinations and marks the current page. Beranda and Kemitraan were missing.
- Footer links are at least 44 px high, up from 32 px.
- Without any contact channel in the settings, the footer links to the partnership form.
- The stakeholder chose this version on 2026-12-24. The [plan](documents/plans/footer.md) keeps the previews and the other option.

### News and agenda share one board on ARYA (2026-12-24)

- Kabar dari lapangan and Agenda terdekat are now one white board. A large date shows the next activity beside the news, with "Hari ini", "Besok" or the number of days left in WIB.
- The megaphone panel is gone. It took 28% of the width for a title and a button, and the agenda section left its right half empty.
- Rice terrace curves replace the straight colour cuts before and after the board.
- The public menu gets a white or dark green background after scrolling, on every public page. Its links used to overlap page text on upward scroll. It stays clear at the top.
- The stakeholder chose this version on 2026-12-24. The [plan](documents/plans/kabar-dan-agenda.md) keeps the previews and the other option.

### Dampak program and Kabar dari lapangan redesigned on ARYA (2026-12-24)

- Dampak program shows one glass band per featured program with its 3D object and three figures. All nine figures fit about one laptop screen, and PHP2D 2020 appears again. The roof tile count is gone because it compared unlike units.
- Kabar dari lapangan pairs a title panel and megaphone with one lead story and two more. Every story now shows its picture, category and date.
- Program unggulan, the gallery and Dampak program now share one green backdrop that stays in view while they scroll. Each had its own background, which left a line and dark breaks between them.
- The 3D objects, names and figures in the impact bands now scale with the card on phones and tablets. The objects were a small fixed size and left the right side empty.
- The stakeholder chose the dark glass version on 2026-12-24. The [plan](documents/plans/dampak-dan-kabar.md) keeps the previews and rejected options.

### One heading font and one body font on ARYA (2026-12-23)

- Every public heading, big figure and the wordmark now uses narrow Bricolage Grotesque. Every description, label, menu and button uses Plus Jakarta Sans. Program unggulan, Cerita dari desa binaan, card titles and the 404 page used other styles before.
- Added three fixed heading sizes for inner pages, so card titles stay smaller than section titles.

### Program art cut off on phones, fixed on ARYA (2026-12-23)

- The swipe row on Home clipped the top of the 3D art when a card was tilted or lifted. The row now has spare room above and below, and the lift is gentler on phones.

### DAKAURI emblem across the site on ARYA (2026-12-23)

- Redrew the stakeholder's 204 x 192 px emblem as a sharp vector without a background, traced from the original edges and colours.
- Added it to the navbar, footer, 404 page, CMS sidebar and CMS sign-in pages through `BrandLogo.tsx`, replacing the temporary mark.
- Added a version with lighter blues and greens for dark surfaces, where the original navy would disappear.
- Replaced the browser tab icon with the transparent emblem in SVG and ICO. The iOS home screen icon keeps a white ground because iOS fills transparent icons with black.
- Added a 1487 x 2048 px transparent PNG in `public/brand` for documents and social media.

### Restored Home stages and responsive layouts on ARYA (2026-12-23)

- Restored the glass program cards and the diagonal gallery on Home after stakeholder feedback, replacing the flat poster versions. Both now fit one screen.
- Added layouts for four screen shapes: wide landscape, upright tablet, phone, and phone on its side. Phones get a swipe row, tablets get stacked wide cards.
- Kept the hero headline and buttons on the first screen for small phones and phones held sideways.
- Fixed horizontal overflow on `/about` at 320 px and cut-off officer names. Enlarged footer links and the consent checkbox, and gave the tablet footer two columns.
- Results are in [Architecture 04](documents/architecture/04-test-plan.md).

### Village print poster redesign on ARYA (2026-12-23)

- Rebuilt the public look as flat printed posters: narrow Bricolage Grotesque headlines, solid rice terraces, and roof tile, woven bamboo, paddy and kawung patterns. Removed glass orbs, glass cards, gradients, card shadows and arrow icons on ordinary links.
- Impact figures on Home now draw one roof tile per recorded unit. Programs are three edge to edge posters, news has one lead story, and agendas use a tear-off calendar date.
- The frameless navbar moves away while scrolling down so it no longer covers page text.
- Phones load the 3D engine only after the visitor touches the model. Home mobile Lighthouse performance rose from 78 to 99 in single local runs.
- Fixed horizontal overflow on `/partnership` at 360 px and in the footer at 768 px. Kept the Home headline on a dark ground at every tested size.
- Added `.claude/launch.json` for a local preview on port 3100. Results are in [Architecture 04](documents/architecture/04-test-plan.md).

### Release safety fixes (2026-12-23)

- Added SMTP delivery through `nodemailer`. Unknown providers, and console mode in production, now fail instead of reporting a message as sent. Console mode prints the invite or reset link locally.
- Production refuses to serve pages with missing, sample or short secrets. Removed the fallback values that were readable in the source.
- Stopped signed-out requests to `/admin` from receiving dashboard figures alongside the redirect.
- Visitors no longer share one five-message limit when `TRUST_PROXY` is off. Behind a proxy the app uses the address the proxy wrote, set by `TRUST_PROXY_HOPS`, and ignores typed ones.
- Sample accounts get random or environment passwords. The seed refuses production and remote databases. Tests no longer contain a password.
- Duplicate names, records in use, missing references and impossible dates now return clear 400 or 409 messages instead of 500. Simultaneous copies of one form submission all receive the same receipt.
- Migrate, seed, bootstrap and test commands read `.env.local`. Removed the personal database fallback.
- Replaced the removed `next lint` with ESLint 9. Deleted `ImpactPrismShell`, `ImpactPrismCanvas` and four unused motion components.
- Ran `npm run typecheck`, `npm run lint` (0 errors), `npm run test` (15 passed, 8 new) and `npm run build` on Linux with a temporary database. The build used system fonts because Google Fonts was unreachable there. Browser checks were not repeated.

### Adaptive frameless navbar and architectural button system on ARYA (2026-12-23)

- Fixed vertical top clipping and section seam on the Home diagonal showcase filmstrip (`.program-section`, `.showcase`, `.film-stage`) so rotated cards stay fully visible without hard horizontal cutoff across wide viewports.
- Removed floating 3D control bars (`Jeda 3D`, `<-`, `->`, reset) from `HeroVillageShell` and `Section3DShell` per stakeholder request so 3D objects float cleanly without overlay buttons, remaining directly rotatable by drag or focused keyboard arrows/`R` with automatic offscreen/tab suspension and static `prefers-reduced-motion` fallback. Updated `AGENTS.md`, PRD-01, TRD-01, Architecture 02 and Architecture 04 in sync.
- Replaced glossy glass-bubble buttons (`.bubble`, `*-glass`) across all public routes, 3D control toolbars and footer links with a modern 10 px architectural button system (`.btn-primary`, `.btn-light`, `.btn-outline`, `.btn-dark`, `.btn-subtle`, `.jump-cue`) and matte 12 px 3D control bars (`.view`, `.stage-view`).
- Redesigned `SiteHeader` as a fixed, transparent, background-less navbar with no navigation rectangle on desktop and an icon-only two-bar `=` dropdown trigger (no visible "Menu" text) on compact viewports (`<= 1050 px`). Added passive `[data-nav-tone]` surface probing so the navbar automatically renders in green over light bands and white over dark bands.
- Verified with `npm run typecheck`, `npm run test` (7/7 Vitest passing), `npm run build` and isolated Chrome REA CLI captures on desktop (`1440 x 813`) and mobile (`360 x 800`), confirming `/admin/login` isolation. Recorded evidence IDs in [Architecture 04](documents/architecture/04-test-plan.md).

### Interactive HD 3D on all public routes and smooth transitions on ARYA (2026-12-23)

- Expanded `documents/architecture/3d/sections.py` in Blender 5.2.3 to build 360-degree studio sculptures, 1440 x 1240 HD WebP posters, multi-angle Home card frames and compact `.glb` models (`108` to `366 KB`) for `kamera`, `agenda`, `kabar`, `relawan`, `mitra`, `air`, `usaha` and `buku`. Upgraded synthetic dev seed covers in `src/db/seed.ts` to 1920 x 1280 WebP.
- Added `Section3DShell`, `Section3DCanvas` and zero-network procedural `StudioEnvironment` PMREM lighting (`ACESFilmicToneMapping`, DPR up to 2 on standard screens) so every inner public page has an interactive 360-degree rotatable 3D object with keyboard and glass pill controls matching Beranda.
- Upgraded Beranda `HeroVillageShell` and `HeroVillageCanvas` to free 360-degree orbit, vertical tilt, reset control and studio lighting. Refined Lenis + scrubbed GSAP parallax choreography and added public-only client route transitions (`app/(public)/template.tsx` and `NavigationProgressBar`) while keeping SSR first paint immediate, reduced motion static with zero `.glb` downloads and `/admin` CMS styling separate.
- Verified with `npm run typecheck`, `npm run test` (7/7 Vitest passing), `npm run build` and isolated Chrome REA CLI captures against `https://peachweb.io/` and the local production server across desktop (`1440 x 813`), mobile (`360 x 800`) and `prefers-reduced-motion: reduce`. Recorded evidence IDs and pending checks in [Architecture 04](documents/architecture/04-test-plan.md).

### Public route design on ARYA (2026-12-23)

- Extended the green and white landscape, glass controls and reversible scroll motion across seven public sections and three detail views. Updated the public footer and 404. Added five Blender illustrations and their editable source.
- Kept program filters and agenda switches in place during navigation. Added a static GET path for program filters and a modal photo viewer with keyboard navigation. Retained consent filters, public data routes, analytics and CMS styling.
- See [local browser evidence](documents/architecture/04-test-plan.md) for coverage and pending checks.

### Public Home on ARYA (2026-12-23)

- Replaced the split layout with a green and white landscape, an interactive village loaded after first paint, glass capsule controls and grouped public navigation. Preserved the poster, manual angles, pause, reduced motion and static links.
- Bound three perspective cards and their matching markers to featured programs. Added a reversible diagonal strip using eligible album covers and decorative art. Extended the page with sourced figures, recent stories, the next event and recruitment and partnership actions.
- Scoped smooth scrolling to public routes. Kept the CMS, database, public endpoints, publication checks and visit counting intact. See [local verification](documents/architecture/04-test-plan.md) for measurements and pending release evidence.

### Interactive 3D design study (2026-12-23)

- Added an [offline prototype](documents/architecture/dakauri-3d.html) with a rotating village, three perspective cards, Blender renders and accessible story dialogs. Refreshed palette previews. The earlier SVG remains a historical study.
- Added the [DAKAURI creative skill](.agents/skills/dakauri-creative-3d/SKILL.md) and REA comparison guidance. Updated the Home and Program requirements, technical designs, ADR-008 and test plan. Production code, schema and dependencies remain unchanged.

### Green and white public palette (2026-12-23)

- Revised the [Home study](documents/architecture/dakauri-home.svg) and documented six gradients, contrasting states, solid fallbacks and public theme boundaries.
- Added an [interactive local guide](documents/architecture/dakauri-colors.html) with desktop and phone previews, nine color swatches and copyable CSS. Updated PRD-01, TRD-01, ADR-008 and the visual checks. The application and CMS remain unchanged.

### Public design proposal and documentation (2026-12-23)

- Recorded the PeachWeb reference review and original desktop and phone compositions in [Architecture 02](documents/architecture/02-design-system-motion-3d.md). Confirmed the slogan against SRS section 1.1.
- Mapped the public navigation, village scene, impact evidence, page layouts, static states and motion controls to the current components. Added ADR-008 and browser scenarios. Linked the guide from repository instructions and the five PRD/TRD pairs.
- Documented the existing `featuredPrograms[]` field on Home. Application, API behavior, schema, CMS workflows and dependencies are unchanged. Implementation and visual acceptance remain pending.

### Application scaffold & MVP implementation on branch `ARYA` (2026-12-22)

- Initialized full-stack Next.js `16.5.3` (App Router, React `19.3.1`), Tailwind CSS `v4.3.5` (`@theme` Architectural Civic Craft tokens), PostgreSQL + Drizzle ORM `0.45.4`, Motion `15.0.3`, GSAP `3.15.1` + `@gsap/react`, Lenis `1.3.32`, and React Three Fiber `9.8.2` + Drei `10.7.9` + Three `0.188.0`.
- Implemented all 23 PostgreSQL tables (`drizzle/0000_broad_lake.sql`), idempotent synthetic dev seed (`src/db/seed.ts`), and one-time SuperAdmin bootstrap (`src/scripts/bootstrapAdmin.ts`).
- Implemented all Public REST API routes (`/api/v1/public/*`, `/api/v1/health`), Auth routes (`/api/v1/auth/*` with 5-attempt 15-min lockout, 2-hour sliding stateful sessions, CSRF/Origin validation, 60-min single-use Invite/Reset tokens), Admin CMS CRUD/publish/withdraw/preview/media-consent/inbox/accounts routes (`/api/v1/admin/*`), and secret-guarded `/api/v1/cron/maintenance` 12-month anonymization job.
- Built all Indonesian public pages (`/`, `/about`, `/programs`, `/programs/[slug]`, `/documentation`, `/documentation/[id]`, `/news`, `/news/[slug]`, `/agendas`, `/join`, `/partnership`), progressive procedural 3D scenes (`HeroVillageShell`/`HeroVillageCanvas` with Pause/Play toggle & keyboard pins, `ImpactPrismShell`), accessible lightbox, `sitemap.ts`, `robots.ts`, and built-in no-code CMS (`/admin`).
- Verified (`ran 2026-12-22`): `npm run typecheck` (0 errors), `npm run test` (Vitest 7/7 passing covering `TC-01`–`TC-10`), `npm run build` (clean production build), and 17/17 live HTTP/SSR smoke checks on `http://localhost:3000`. Browser visual/Lighthouse/SUS QA remain pending.

### Documentation review on 2026-12-22

Reviewed the supplied SRS v2.0, all five PRD/TRD pairs, the architecture and templates. Added repository rules, an implementation index, seven proposed ADRs and an Indonesian handover guide. No application, schema migration or deployment has shipped.

The functional baseline retains FR-01 through FR-10, all seven NFRs and TC-01 through TC-10. FR-11 and TC-11 cover the additional motion and 3D brief. Existing requirement IDs stay unchanged. The entries below record specification changes only.

| Audit | Change | Main reference |
| --- | --- | --- |
| 01 | Separate the three-story release minimum from the zero-to-three Home response. Document the short-schedule decision. | [Scope](documents/README.md), PRD-01 and PRD-03 |
| 02 | Restore partner demonstrations, chair approval, required content and launch evidence. | [Release register](documents/architecture/04-test-plan.md) |
| 03 | Restore Indonesian UI and two stable browser versions. | PRD-01, TRD-01, NFR-04 |
| 04 | Correct INT-04 social links and INT-05 anonymous visits and uptime. Include sanitized logs. | PRD-04, PRD-05, TRD-04, TRD-05 |
| 05 | Specify first administrator setup, invitations and recovery. | [Operations](documents/architecture/06-operations.md), TRD-05 |
| 06 | Serialize role changes and preserve the last active SuperAdmin. | [Data rules](documents/architecture/01-system-and-database.md), TC-10 |
| 07 | Provide two upload paths and exact file limits. | TRD-03 to TRD-05, TC-04 and TC-07 |
| 08 | Apply consent to all image uses, including direct URLs and withdrawal. | TRD-01 to TRD-03, ADR-005 and ADR-007 |
| 09 | Bound retention, attribute system events and protect restored data. | PRD-04 Q3, TRD-04, ADR-006 |
| 10 | Define review, draft, publish, withdrawal, versioning and deletion for 14 CMS types. | [HTTP and role contracts](documents/architecture/05-http-and-access.md) |
| 11 | Derive agenda archive at read time and align album publication states. | TRD-03, TC-05 |
| 12 | Recheck featured content after edits and media changes. | PRD-02, TRD-02, TC-03 |
| 13 | Distinguish historical PostgreSQL client from the supported version proposal. | [Stack](documents/architecture/README.md) |
| 14 | Replace the DDL claim with a catalog, ERD and transaction rules. Separate 19 core and three support tables. | Architecture 01, TRD index |
| 15 | Specify submission retries, message transitions, notes and counts. | TRD-04, TC-07 and TC-09 |
| 16 | Define scope for CSRF protection, session expiry, counters and restricted maintenance. | Architecture 05 and 06 |
| 17 | Require freshness on the first visit after five minutes and immediate withdrawal. | TRD-05 and TC-08 |
| 18 | Add color-pair constraints, Indonesian screen map, keyboard and motion rules. | [Design](documents/architecture/02-design-system-motion-3d.md) |
| 19 | Expand the 11 cases, NFR evidence and boundary checks. | Architecture 04 |
| 20 | Correct survey attribution using SRS tables 3.4 to 3.6. | PRD sections 2 |
| 21 | Restore the eight-week schedule, public route group and original source mapping. | Documentation index, PRD-05, TRD headers |
| 22 | Align section counts, statuses, evidence, owners, review dates and paired links. | [Templates](documents/templates/README.md), AGENTS.md |
| 23 | Add setup responsibilities, recovery and practical handover tasks. | [README](README.md), [admin guide](documents/admin-guide.md) |

### Review evidence

On 2026-12-22 the documentation checks compared IDs and priorities with the SRS tables, checked section counts, catalog names, internal links, JSON examples and prose rules, and parsed the Markdown tables and Mermaid diagrams. No application acceptance case was executed.

## [0.1.0] - 2026-12-22

### Added
- Initial PRD (`01`–`05`), TRD (`01`–`05`), and templates derived from UKM DAKAURI Website SRS v2.0 (commit `1f458f2`).
