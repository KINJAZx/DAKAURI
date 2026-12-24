# Architecture 04. Acceptance tests and release decisions

Status: proposed · Last updated: 2026-12-24

Source: SRS tables 3.8 to 3.10 and 3.21 to 3.22, section 3.9, and the FR-11 proposal. See [TRD verification](../trd/README.md) for the December 22 baseline. The local Home build is documented below. Release sign-off remains pending.

For each run record ID, scenario, revision, environment, date, tester, input, expected and observed result, pass or fail, defect and sanitized evidence link. Use a controlled clock, isolated test users, fictional records and a test mailbox. No production personal data.

## 1. Functional acceptance

| ID | Requirement and method | Setup and pass criteria |
| --- | --- | --- |
| TC-01 | FR-01, integration and browser | Select 2025/2026 then an older period. Show only matching officers. Denied portraits are absent in HTML, API and media. Check profile, divisions, mission and five values. For 0, 1, 2 and 5 published stories expect 0, 1, 2 and 3 newest. Ignore drafts. Check nearest agenda and null. |
| TC-02 | FR-02, integration | Filter five programs with two In Progress. Expect two. Combine year, division and status, reload URL, verify reset, no matches and newest progress first. Draft and missing slug return 404 and stay out of sitemap. |
| TC-03 | FR-03, unit and integration | Verify three named featured portfolios. Each needs problem, activities, permitted image and three distinct metrics with name, value, unit, year and source. Reject whitespace source or two metrics with 400. Deleting the third metric while live returns 409. Check Home figures against source. |
| TC-04 | FR-04, integration and manual | Reject 7 MB with 413 and spoofed JPEG with 400. Accept a 3 MB fixture and inspect WebP, dimensions and absence of GPS and EXIF. Test exact limits below. Reject blank or whitespace alt and unapproved publication. Verify keyboard access, focus return and withdrawal. |
| TC-05 | FR-05, integration | Ten stories paginate 9 then 1 with stable ordering on equal dates. Verify detail metadata and draft 404. Yesterday is archived. Equality is upcoming. Advance the clock, reschedule and withdraw. Each visible event occurs in one tab only. |
| TC-06 | FR-06, integration | Closed hides CTA and URL in HTML and API. Open rejects missing or non-HTTPS destinations with 400. Verify a valid external form opens without collecting applicant data locally. |
| TC-07 | FR-07, integration and browser | Reject invalid email and missing consent. Retain values after 400, 429, disconnect and 5xx. Inbox shows a valid submission in under 60 seconds. Simulate failed email, retry the same key and verify one row. Verify honeypot, five accepted submissions, sixth 429, rolling expiry, WhatsApp, social links and PDF. |
| TC-08 | FR-08, browser and handover | Check each CMS type against architecture/05. Preview a draft with and without a session. Publish, wait five minutes without traffic and verify the first response. Check withdrawal, old slug, stale edits, cancel and confirm delete, actor and timestamp. A new officer publishes news in under ten minutes using the guide. |
| TC-09 | FR-09, integration | Verify New, details, filters and counts. Move to In Progress, resolve and reopen. Reject skipped transitions and stale writes. Add and redact a note. Force a failed history insert and verify rollback. Test anonymization in every state, including a 13-month record. Reopening returns 409. |
| TC-10 | FR-10, concurrent integration | Invite, resend, activate, recover and log out. Reject old, consumed, wrong-purpose and expired links at 60 minutes. Lock on failure five with 423, unlock at 15 minutes. Expire idle sessions at two hours. Editor receives 403 on accounts. Verify simultaneous account changes below. |
| TC-11 | FR-11, automated and manual | Check poster before progressive mount, automatic live 3D startup in view for mouse visitors, startup on first touch for coarse pointers, keyboard pins, offscreen and hidden-tab suspension, WebGL failure and preference changes. With reduced motion or unsupported WebGL expect static content, no 3D download and no unhandled error. |
| TC-12 | FR-12, automated and manual | Run the question bank. Ask outside topics, follow-ups and with recruitment closed. Check open, send, reset and close by keyboard, on phones and with reduced motion. Block the data request and retry. |

### Chatbot Tanya Daka, 2026-12-24

Ran on a local production build with sample data, in headless Chrome on macOS.

| Check | Result |
| --- | --- |
| Type check, ESLint errors, Vitest | 0, 0 and 41 of 41 passed, with 7 new tests in `tests/assistant.test.ts` |
| 100 new questions, first run | 90 right, 10 asked back or refused, 0 wrong. This met the target |
| 40 new questions with outside topics that use DAKAURI words, first run | 29 right and 7 wrong. The rule for unknown words was tightened after this |
| 40 further new questions, first run after that change | 37 right, 0 wrong. All 20 outside topics were caught |
| Eight sizes from 320 x 568 to 2560 x 1440 | Panel stays on screen, no horizontal overflow, each question scrolls to the top |
| axe-core on the first screen and on answers at those sizes | 0 violations |
| Keyboard | Opens with Enter, closes with Escape, and focus returns to the button |
| Opening, asking and answering at 1440 px | 60 frames per second, longest frame 17 ms |
| Page change, wheel over the panel, failed data request | Chat stays, page does not scroll, and the chat offers a retry |
| Payload at 1440 px | Home 1.97 MB of the 2 MB limit. Opening the panel adds 67 KB |
| Lighthouse mobile on Home, one run | All categories 100, LCP 1.7 s, CLS 0, 1,246 KB |

The same person wrote the vocabulary and the questions, so real visitors will score lower. Collect real questions before release.

Safari, Firefox, real phones with an open keyboard and screen readers remain pending.

### Divisi dan pengurus with team photos, 2026-12-24

Ran on a local production build in headless Chrome on macOS. The photos are temporary crops kept on one computer, not in the repository.

| Check | Result |
| --- | --- |
| Type check, ESLint errors, Vitest | 0, 0 and 44 of 44 passed. TC-04 now covers team photos |
| Consent | A photo without consent is absent from the API and its media address returns 404. Revoking the asset removes it at once |
| CMS rules | A second photo for the same place and a stale version return 409. Transparency survives the upload |
| Nine views from 320 to 2560 px, with the older period | No horizontal overflow, no console errors, 0 axe-core violations in this section |
| States | Team photo, photo with its background, silhouettes and member portraits were viewed at 390 and 1440 px |
| Member button on phones | Enter opens the full list and closes it again, and the button reports its state |
| Reduced motion and no JavaScript | Teams stay still. The server HTML holds every photo and shows all members |
| CMS form | The live preview follows the size and position sliders in a signed-in session |
| Lighthouse mobile on `/about`, two runs | All categories 100 both times. LCP 1.7 s, CLS 0, 752 KB |
| Home payload at 1440 px | 1.97 MB of the 2 MB limit, unchanged |

Safari, Firefox, real phones and screen readers remain pending. The original photos and the consent of everyone in them are also pending.

### Navbar without a background, 2026-12-24

Ran on a local production build in headless Chrome on macOS. This replaces the scroll behaviour recorded in earlier navbar checks.

| Check | Result |
| --- | --- |
| Nine public pages at 390, 820 and 1366 px, at the top and after scrolling down and up | No background, border or blur. The navbar leaves with the page and never covers content |
| Publikasi menu, phone menu, Escape | Open and close as before |
| Keyboard focus on the logo from the middle of a page | The page returns to the top, so the focused link is visible |
| Type check, ESLint errors, Vitest | 0, 0 and 34 of 34 passed |
| axe-core on 10 URLs at 360 and 1440 px | 0 violations |

### Tentang kami, 2026-12-24

Ran on a local production build with sample data, in headless Chrome on macOS.

| Check | Result |
| --- | --- |
| Type check, ESLint errors, Vitest | 0, 0 and 34 of 34 passed, with 6 new tests in `tests/about.test.ts` |
| Layout from 320 to 2560 px at 12 sizes, and the 2024/2025 period at 3 | No horizontal overflow, no text outside its card or under an object |
| Long names, 12 officers in one division, a 200-character value | Cards grow and nothing is cut off at 390, 820 and 1366 px |
| Portrait without consent | Its media address is absent from the HTML |
| Keyboard, reduced motion, no JavaScript | Frames, periods and the phone swipe row work by keyboard. All content shows in both other modes |
| Unknown and invalid period | HTTP 404 for both |
| axe-core on 10 URLs at 360 and 1440 px | 0 violations |
| Lighthouse mobile on `/about`, three runs | Performance 91, 96 and 92, other categories 100. LCP 1.8, 1.8 and 2.9 s, CLS 0, 587 KB. The median meets the 2.5 s target, the third run does not |
| Lighthouse mobile on Home, one run | All categories 100, LCP 1.7 s, CLS 0, 971 KB |
| Home, Bergabung and Dokumentasi against the previous build | Same layout. Computed styles differ only by text widths under 0.1 px |

Before the smaller object images, `/about` had an LCP of 3.4 s. Safari, Firefox, real devices and screen readers remain pending.

### Footer, 2026-12-24

| Check | Result |
| --- | --- |
| Home at 15 sizes from 320 to 2560 px | No text cut, split or under the village, no sideways scroll. Links are at least 44 px high |
| 10 other public URLs at 1366, 820 and 390 px | Same result. The curve stays 40 px or more below the page content and the menu marks the right page |
| No contacts, or five social links with long texts, at 4 sizes | No cut-off text. Checked by changing the rendered page, not CMS data |
| Height including the curve, with social logos | 0.99 screens at 1366 x 768, before 0.77. 0.65 at 820 x 1180, before 0.74. 1.38 at 390 x 844, before 1.50 |
| Social logos on Home at 11 sizes and Partnership at 3 | 48 x 48 px, named for assistive technology, and Instagram opens `https://www.instagram.com/dakauri.upj/`. axe-core and all 28 Vitest tests passed again |
| Keyboard and no JavaScript | Focus was visible on all 13 links in reading order, before the WhatsApp button and officer link were removed. All links are in the server HTML |
| Public menu after sharing its link list, 7 pages | Same behaviour as in the next table |
| Typecheck, lint, build, Vitest | Passed, 27 of 27 tests, 4 new for the footer |
| axe-core on 10 URLs at 360 and 1440 px | 0 violations |
| Lighthouse mobile | Home three runs, all categories 100, LCP 1.7 s, CLS 0, 993 KB. Berita one run, Performance 99, LCP 2.0 s, 773 KB |

Not tested: Safari, Firefox, real devices and screen readers. BKAL UPJ visual approval is pending.

### News and agenda board, 2026-12-24

This replaces the Kabar dari lapangan results in the next table.

| Check | Result |
| --- | --- |
| Height of news and agenda together, without the top curve | 1.37 screens at 1366 x 768, before 1.69. 1.11 at 820 x 1180, before 1.29. 2.08 at 390 x 844, before 2.23 |
| 14 sizes from 320 to 2560 px | No text outside its card or under the calendar, no sideways scroll |
| No news, one or two stories, no pictures, long texts and no agenda, at 1366, 820 and 390 px | No cut-off text. Checked by changing the rendered page, not CMS data |
| Menu on 7 public pages, 4 at 1366 px and 4 at 390 px | Clear at the top, hides on downward scroll, returns on a solid background. Text contrast 15.0:1 |
| Keyboard, scroll motion, no JavaScript | Focus is visible in reading order, the calendar settles from 44 px, and the stories and agenda are in the server HTML |
| Typecheck, lint, build, Vitest | Passed, 23 of 23 tests, 4 new for the agenda |
| axe-core on 10 URLs at 360 and 1440 px | 0 violations |
| Lighthouse mobile on Home, three runs | Performance 99, 97 and 98, other categories 100. LCP 1.7 to 1.8 s, CLS 0, 993 KB |

Not tested: Safari, Firefox, real devices and screen readers. BKAL UPJ visual approval is pending.

### Impact bands and news board, 2026-12-24

| Check | Result |
| --- | --- |
| Section height at 1366 x 768 | Dampak program 1.01 screens with 9 figures, before 2.59 with 6. Kabar dari lapangan 1.00, before 1.26 |
| Section height at 390 x 844 | Dampak program 1.94 screens, before 2.22. Kabar dari lapangan 1.43, before 1.24, because all stories now have a picture |
| Text and overflow, both sections at 12 sizes from 320 to 2560 px | No text outside its card or under the 3D object, no sideways scroll |
| Dampak program at 31 widths from 320 to 2560 px, sources closed and open | 3D object stays inside its card at the sides and bottom, and clear of the text |
| Shared backdrop from the hero to the end of Dampak program at 6 sizes | At most 2 of 255 colour levels between nearby rows, so no seam. It stops where Kabar dari lapangan starts |
| Text contrast behind the gallery title and Dampak program heading while scrolling, at 5 sizes | 5.69:1 or higher |
| One or two items, no pictures, long names, a 7-digit figure, at 3 sizes | No cut-off text. Checked by changing the rendered page, not CMS data |
| Text contrast, Dampak program at 5 sizes from 320 to 1366 px with sources open | 5.19:1 or higher |
| Text contrast, Kabar dari lapangan at 1366, 820 and 390 px | 5.61:1 or higher |
| Keyboard, scroll motion, reduced motion, no JavaScript | Sources open with Enter, objects settle, and all 9 figures are in the server HTML |
| Typecheck, lint, build, Vitest | Passed, 19 of 19 tests, 4 new for `ImpactBand` |
| axe-core on 10 URLs at 360 and 1440 px | 0 violations |
| Lighthouse mobile on Home, three runs | Performance 97, 96 and 96, other categories 100. LCP 1.7 to 1.8 s, CLS 0, 991 KB |

Not tested: Safari, Firefox, real devices and screen readers. BKAL UPJ visual approval is pending.

### Typography, 2026-12-23

| Check | Result |
| --- | --- |
| Font of every text on 12 public URLs at 1280 px | All headings in Bricolage Grotesque 800 at 75% width. All other text in Plus Jakarta Sans, except figures, slogans and the wordmark, which use the heading font |
| Typecheck, lint, build, Vitest | Passed, 15 of 15 tests |
| axe-core on 10 URLs, layout audit at 10 sizes | 0 violations, no overflow or cut-off text |
| Program art at 12 sizes | Not cut. Closest art is 5 px below the heading at 1366 x 768 |
| Gallery title contrast at 3 sizes | 6.40:1 or higher |
| Lighthouse mobile performance, Home, five runs | 85, 87, 83, 97 and 96. The first three ran while the computer was heavily loaded |

### Program art on phones, 2026-12-23

Headless Chrome measured the three program cards with the pointer at five positions on 12 screen sizes, from 320 x 568 to 1366 x 768.

Before the fix the roof was cut by up to 3 px at 320 x 568. After it, no art is cut and the closest art stays 23 px below the heading on phones.

axe-core found 0 violations on 10 URLs, and Vitest passed 15 of 15. Real phones remain pending.

### DAKAURI emblem, 2026-12-23

Claude Code checked a local production build on port 3200 with headless Chrome.

| Check | Result |
| --- | --- |
| Typecheck, lint, build, Vitest | Passed, 15 of 15 tests |
| Transparency | Corner alpha 0 in the PNG, no ground shape in either SVG or the tab icon |
| Placement | Viewed on Home, About, footer, 404 and CMS sign-in. The CMS sidebar was viewed as a markup copy, not in a signed-in session |
| axe-core on 10 URLs at 360 and 1440 px, layout audit at 10 sizes | 0 violations, no overflow |
| Lighthouse mobile performance, Home, four runs | 94, 97, 95 and 99. Transfer 910,524 bytes |

Safari tab icon, iOS home screen icon and BKAL UPJ logo approval remain pending.

### Responsive layouts and restored Home stages, 2026-12-23

Claude Code ran these checks on macOS against a local production build on port 3200 with headless Chrome. Device sizes were emulated.

| Check | Result |
| --- | --- |
| Typecheck, lint, build, Vitest | Passed, 0 lint errors, 15 of 15 tests |
| 10 URLs at 10 sizes from 320 x 568 to 2560 x 1440 | No overflow, cut-off text or text below 12 px. The only target below 24 px is the 20 px consent box, whose label is also clickable |
| Program unggulan at 12 sizes | Heading and visible cards fit one screen, no clipped card content |
| Hero headline and buttons | On the first screen at 7 sizes, including 844 x 390 and 568 x 320 |
| Contrast, Home headline at 11 sizes | 14.98:1 |
| Contrast, gallery title at 6 sizes and 5 scroll positions | 7.97:1 or higher |
| axe-core, WCAG 2.0 to 2.2 A and AA | 0 violations on 10 URLs at 360 and 1440 px with reduced motion |
| Lighthouse mobile, Home, one run | 100 in all four categories. LCP 1.7 s, CLS 0, transfer 899,754 bytes |

Safari, Firefox, Edge, real devices, screen readers and BKAL review remain pending.

### Village print poster redesign, 2026-12-23

Claude Code ran these checks on macOS against a local production build on port 3200, using the development database and headless Chrome. No REA evidence IDs were recorded.

| Check | Result |
| --- | --- |
| `npm run typecheck`, `npm run lint`, `npm run build` | Passed, 0 lint errors |
| Vitest | 15 of 15 passed |
| axe-core, WCAG 2.0 to 2.2 A and AA | 0 violations on 10 URLs at 360 and 1440 px with reduced motion |
| Horizontal overflow | None on 9 routes at 360, 768, 1024 and 1920 px |
| Home headline contrast | 14.98:1 at seven sizes from 360 x 640 to 1920 x 1080 |
| Lighthouse mobile, Home, one run | Performance 99, Accessibility 100, Best Practices 100, SEO 100. LCP 1.7 s, CLS 0, transfer 974,169 bytes |
| Lighthouse accessibility and SEO, `/about`, `/programs`, `/partnership` | 100 and 100 |
| Touch 3D | No `.glb` before the first touch, one after it, model ready |
| Navbar and no script | Hides on scroll down and returns on scroll up. Heading and tile figures present without JavaScript |

The first Lighthouse run scored 78 for performance because the 3D engine loaded automatically on phones. Loading on first touch fixed it. Safari, Firefox, Edge, real devices, screen readers, SUS and BKAL review remain pending.

### Adaptive transparent navbar and architectural button system, 2026-12-23

Ran `npm run typecheck`, `npm run test` (Vitest 7/7 passing covering TC-01 through TC-10) and `npm run build` after replacing glass-bubble buttons with 10 px architectural buttons and updating `SiteHeader` to a frameless, background-less adaptive navbar.

REA CLI (`rea@7.2.0`) verified the production build at `1440 x 813` (DPR 2) and mobile `360 x 800` (DPR 2) with zero console or page errors:

| Target | Viewport | Verified behavior | Abbreviated REA evidence |
| --- | --- | --- | --- |
| Local desktop (`/`, `#program`, `#dampak`, footer, `/documentation`, `/programs`, `/partnership`, `/admin/login`) | 1440 x 813, DPR 2 | Frameless transparent navbar without background or rectangle; green on light zones (`/` top, `#dampak`, `/documentation` stage, `/programs`, `/partnership`) and white on dark zones (`#program`, footer, `/documentation` dark gallery); crisp dropdown; unchanged `/admin/login`. | `ev_76ea3c5c1afdc981`, `ev_7959f45e26867cd2` |
| Local mobile (`/`, dropdown open, `#program`, `/documentation`) | 360 x 800, DPR 2 | Icon-only two-bar `=` trigger with no visible "Menu" text; morphs to `x` with opaque dropdown; switches from green on sunlit sky to white on dark `#program`. | `ev_79ba00e2c8731b35` |
| Local auto 3D (`/` and `/documentation`, no floating 3D bar) | 1440 x 813, DPR 2 | Live `village.glb` and `kamera.glb` mount automatically in view with no floating control bars, remaining directly draggable; zero console errors. | `ev_e26c99d3023fafc7` |
| Local Home diagonal showcase (`.showcase` entry and sticky middle) | 1440 x 813, DPR 2 | Seamless `#011e19` background transition from `.program-section` into `.showcase` with zero top clipping on rotated filmstrip cards. | `ev_7730588f2eee805d` |

### Interactive 3D across all public routes and transitions, 2026-12-23

Ran `npm run typecheck`, `npm run test` (Vitest 7/7 passing covering TC-01 through TC-10) and `npm run build` on the updated `ARYA` working tree. Served the production build locally on `http://127.0.0.1:3010` and verified all public routes and nine `.glb` models.

REA CLI (`rea@7.2.0`) ran launch-mode isolated Chrome scenarios against the public PeachWeb reference (`https://peachweb.io/` and `/pricing`) and the updated local build at matching `1440 x 813` (DPR 2 on local) plus mobile `360 x 800`.

| Target | Viewport and mode | Observed steps and verification | Abbreviated REA evidence |
| --- | --- | --- | --- |
| PeachWeb `/` | 1440 x 813, motion on | Initial sunlit hero, forward `PageDown` intermediate and settled dive, second scroll and `PageUp` reverse return. | `ev_cf7dd7a424b7deaf` |
| PeachWeb `/pricing` | 1440 x 813, motion on | Inner page header contrast, settled first paint and `PageDown` scroll framing. | `ev_f2bc73b8b1fdeb99` |
| Local `/` -> `/programs` -> `/partnership` | 1440 x 813, DPR 2, motion on | Live `village.glb` rotation and reset, forward/intermediate/reverse scroll, client route transitions and live `buku.glb` and `mitra.glb` rotation. Zero console or network errors. | `ev_1f4077694b4b6c26` |
| Local inner routes (`/programs`, `/documentation`, `/about`, `/agendas`, `/news`, `/join`, `/programs/[slug]`) | 1440 x 813, DPR 2, motion on | Progressive load and interactive 3D rotation verified for `buku.glb`, `kamera.glb`, `village.glb`, `agenda.glb`, `kabar.glb`, `relawan.glb` and `air.glb`. Zero console or network errors. | `ev_57f30063b3143e74` |
| Local `/` and `/documentation` | 360 x 800, DPR 2, motion on | Mobile 3D stage framing, centered glass controls and zero horizontal overflow. Zero console errors. | `ev_88bae2b238275e9c` |
| Local `/`, `/about` and `/admin/login` | 1440 x 813, DPR 2, `reduced_motion: reduce` | Zero `.glb` network requests, static HD WebP posters, instant navigation and unchanged CMS login theme. Zero console or network errors. | `ev_fffc7d78d076e6fc` |

Observed PeachWeb behavior covers the captured frames only. Interactive 360-degree inner-page 3D models, Blender sculptures (`kamera`, `agenda`, `kabar`, `relawan`, `mitra`, `air`, `usaha`, `buku`), glass rotation controls and emerald route transitions are DAKAURI additions.

Fresh mobile Lighthouse runs on this updated multi-page 3D build were not executed because `lighthouse` CLI is not installed in this environment. Fresh Lighthouse trials, cross-browser matrix, manual assistive technology checks, SUS and BKAL review remain pending.

### Public pages on ARYA, 2026-12-23

Codex ran local checks on Next.js production build `2OyD3DoB4vhbtSUUV-QXC` at `http://localhost:3000`. Type checking and build passed. All seven integration tests passed on a separate seeded database before the navigation adjustment.

Chrome exercised seven section routes, two program records, one album and one article. No horizontal overflow was found at widths 360, 390, 620, 768, 800, 801, 1024, 1280, 1440 and 1920 px. Scroll forward 185 px and back restored each model transform.

The first navigation check exposed retained scroll after changing sections and a misplaced period anchor. After correction, opening Program, Bergabung and Kemitraan started at zero. Selecting the other period placed the heading below the sticky header. Back restored y 546 in the catalog.

Checks passed for year selection with and without scripts, reset, agenda archive, photo arrows, Escape, focus return, emulated touch navigation and opening an album. Invalid form submission focused the first field. Reduced motion stopped movement and admin login excluded the public layout.

REA CLI captured the public reference after loading and the local Documentation route in isolated Chrome profiles. Positions are CSS pixels after scroll and a settling delay. Captures document framing only. Camera artwork and exact motion distances are local choices.

| Page | Viewport | Input and observation | Abbreviated REA evidence |
| --- | --- | --- | --- |
| PeachWeb | 1440 × 813 | y 6200, 6540 and back to 6240. The perspective stack moves behind the copy. | `ev_2496fa2432f3500b`, `ev_b7a222d4223dcfa8`, `ev_6eed4aa0a4b6a441` |
| Documentation | 1440 × 813 | y 0, 210, 450 and back to 210. The camera moves against the landscape and the album row settles. | `ev_3256a4f18066b083`, `ev_e2d79e771b8e021e`, `ev_11e75402b91872e8`, `ev_933e01c8432db153` |
| Documentation | 390 × 844 | Resized to mobile at y 0. Copy and action above the camera. | `ev_844a50573f7c1802` |

Three cold runs per URL used the mobile settings recorded below. Local reports, traces and screenshots are in DAKAURI-sections. The preceding build had one Home LCP of 2599 ms. Its reports remain in previous. Lighthouse total bytes exclude deferred work outside its measurement window.

| URL | Performance runs | Median | LCP runs (ms) | Median (ms) | Median CLS | Median bytes | Median Accessibility / SEO |
| --- | --- | --- | --- | --- | --- | --- | --- |
| /documentation | 100, 100, 100 | 100 | 1515, 1515, 1511 | 1515 | 0 | 421285 | 100 / 100 |
| / | 100, 89, 99 | 99 | 1446, 1661, 1660 | 1660 | 0 | 564708 | 100 / 100 |

Release decisions are still pending. Device and browser coverage, manual contrast and assistive technology checks, SUS and BKAL review are outstanding.

### Local Home evidence, 2026-12-23

Codex tested `http://localhost:3000/` on the ARYA working tree using Next.js production build `tGbm_KPXTDa_-lC9wmXuR` and local content. Type checking and build passed. Seven integration tests passed on a separate seeded PostgreSQL database before final styling.

Three cold Lighthouse 13.9.1 runs used headless Chrome 159.0.0.0 on macOS, mobile 412 × 823 at 1.75 DPR, simulated 150 ms RTT, 1638.4 Kbps throughput and 4× CPU slowdown. Each met the local NFR-01 thresholds. Accessibility and SEO each scored 100 on every run.

| Local report | Performance | LCP (ms) | CLS | Lighthouse total bytes |
| --- | --- | --- | --- | --- |
| lh1.json | 96 | 1484 | 0 | 605838 |
| lh2.json | 100 | 1664 | 0 | 605839 |
| lh3.json | 100 | 1441 | 0 | 605837 |
| Median | 100 | 1484 | 0 | 605838 |

Cold Chrome runs used 1440 × 813 without throttling. Initial bytes include navigation and resources started through load. Later bytes include completed requests through 800 ms after scene readiness or 4.3 seconds after load with reduced motion. Model transfer is included in later bytes.

| Local timing trace | Initial bytes | Later bytes | Model transfer |
| --- | --- | --- | --- |
| timing-no-preference.json | 506380 | 633539 | 302769 bytes |
| timing-reduce.json | 506380 | 14174 | No request |

TC-01 to TC-03 and TC-11 spot checks passed in Chrome. Widths 360, 390, 620, 768, 960, 1024, 1280, 1440 and 1920 px showed no horizontal page overflow. Checked menu Escape, static navigation, marker links, manual angles, pause, context loss recovery, card tilt and keyboard activation.

See [REA captures and scroll positions](02-design-system-motion-3d.md) for the diagonal strip and reverse scroll. Raw reports and screenshots are in the local DAKAURI-live evidence folder. The browser matrix, manual accessibility checks, SUS and BKAL review remain open.

### Proposed public design checks

Use [Architecture 02](02-design-system-motion-3d.md) and the [3D prototype](dakauri-3d.html). Record screenshots with viewport, scroll position, preference, data fixture and test ID. Compare composition and task completion. Allow longer CMS copy and approved brand changes.

| Case | Exercise | Expected evidence |
| --- | --- | --- |
| TC-01, NFR-04 | Open Home at 1440 × 813 and 390 × 844, plus the browser matrix below. Test 200% zoom, landscape and a long slogan. | One pavilion, visible heading and links, no cropped controls. Confirm CMS slogan against SRS section 1.1 before release. No horizontal page scroll. |
| TC-01, TC-11 | Disable scripts. Navigate all eight top-level destinations and jump to `#dampak`. Repeat with keyboard, touch and the mobile menu. | Server copy, figures and links work. Focus clears the header. The disclosure closes on Escape. Focus returns to the summary on Escape and the menu closes on navigation. |
| TC-02, TC-03 | Try zero, one and four published featured programs, then withdraw one. Compare Home HTML, JSON and detail. | Zero, one or three markers match the first eligible results. No stale targets. Figures retain unit, year and source. Link and filter behavior survives Back. |
| TC-04 to TC-07 | Withdraw reused media, dismiss a lightbox, change agenda tabs, close recruitment and submit an invalid partnership form. | Private images stay absent. Focus returns. Current tab is clear. Closed form URL stays absent. Contact values and inline errors remain readable. |
| TC-08 to TC-10 | Compare officer login, CMS, inbox and accounts before and after the public theme change. | Public colors, floating header and 3D stay outside administration. Existing permissions and retention still apply. |
| TC-01, NFR-04, NFR-06 | Compare the [palette](dakauri-colors.html) with poster and live views at the sky, waterline and impact band. Test loading, image failure, keyboard focus, hover, press, error, disabled and forced colors. | Match the approved palette. Sample the weakest local contrast across gradients and artwork. Require 4.5:1 for body copy and 3:1 for large text and meaningful controls. Check text and icons alongside status colors. |
| TC-02, TC-03, TC-11 | Compare the hero and cards with REA at matching viewports. Reverse the scroll. Try pointer corners, blur, touch swipe, tap, Enter, pause, reduced motion and unavailable imagery. | Layer separation is clear, labels stay readable and effects reset. Vertical scroll remains native. The prototype restores focus after the dialog. Production links reach eligible details without a hover gesture. |
| TC-11, NFR-01 | Scroll down and back, hide tab, resize, return, navigate away and back. Simulate failed import and lost context. | Reversible motion, one live scene at most, automatic offscreen and tab suspension, no leaked animation loops, static recovery and no layout jump. |
| TC-11, NFR-04 | Start reduced, then change motion preference while live. Check contrasting frames, including the reflection and open menus. | No initial 3D request when reduced. Motion stops on change. Text, focus, symbols and controls meet contrast on actual rendered backgrounds. |

### Boundary and failure tests

| Related cases | Execute on isolated staging | Pass criteria |
| --- | --- | --- |
| TC-01, TC-08 | Activate a missing period, schedule two simultaneous activations, delete a populated period | Missing target leaves prior selection intact. Exactly one active period survives concurrent writes. Historical officers survive blocked deletion. |
| TC-03, TC-04 | Remove permission on an image reused across public surfaces while editing a linked album | Direct and derivative URLs, HTML, social metadata, program, gallery and API stop serving it after commit. Invalid featured work returns to Draft. Never block revocation. |
| TC-04, TC-07 | Upload valid JPEG, PNG and WebP fixtures at 5,000,000 bytes and valid PDF at 10,000,000 bytes. Repeat each one byte over. Test selected production transport. | Exact limits succeed, larger inputs return 413. Stream full approved PDF. Missing PDF disables download and returns 404. Check abandoned staging cleanup. |
| TC-07 | Submit concurrently at quota, fail rate storage, accept then lose HTTP response | Honor rolling IP limit across instances. On unavailable counter return 503. Replayed key cannot duplicate an accepted lead or notification. |
| TC-08 | Warm any enabled cache, change slug or replace PDF, disable optional invalidation | First request after five idle minutes sees latest state across all views in architecture/06. Sensitive removals apply immediately. |
| TC-09 | Advance to before, exactly at and after 12 calendar months. Delay maintenance, replay it twice, race a status update, restore an old snapshot | No overdue personal fields available. Flag any missed physical deadline. One terminal System event, note text cleared, no duplicate transitions or revived personal fields. |
| TC-10 | With one SuperAdmin disable an Editor. With two, demote one and deactivate the other concurrently. Repeat with an existing session. | Editor operation succeeds. At least one active SuperAdmin survives. Rejected write leaves target unchanged. Affected credentials stop working. |
| TC-10 | Interrupt initial invitation delivery, resend as authorized operator, repeat bootstrap, switch accounts after timeout | One first account only. New owner can set a password. No old links, drafts or protected responses cross accounts. |

## 2. Non-functional evidence

All rows remain mandatory if any Should feature is deferred. The SRS specifies the targets. Repetition counts and browser selection below are proposed measurement methods.

| ID | Evidence owner | Planned method and acceptance threshold |
| --- | --- | --- |
| NFR-01 | Dev Team | Production build, mobile Lighthouse Performance >= 80, LCP <= 2.5 s, CLS <= 0.1, initial Home transfer <= 2,000,000 bytes. Verify explicit dimensions, WebP and lazy loading below the fold on programs and gallery. |
| NFR-02 | Dev Team | Verify HTTPS, secure session cookies, 10-character password minimum and hashing. Test origin and CSRF checks, role denial, typed filters, parameterized queries, HTML sanitization, upload controls, rate limits, environment exclusions and secret-free bundles. |
| NFR-03 | Operations owner | Review weekly backup evidence and restore database plus media into an isolated environment. RPO <= 7 days and RTO <= 24 hours. Verify monitor and test alert before release. Report actual monthly uptime >= 99% only after a full month. |
| NFR-04 | QA and officers | Indonesian UI, two newest stable versions of each selected major browser, 360 to 1920 px, keyboard, focus, contrast, alt text, reduced motion, Lighthouse Accessibility >= 90 and SUS >= 68 with five external testers and three officers. |
| NFR-05 | Dev Team | Lighthouse SEO >= 90, unique title and description on public detail pages, Open Graph, sitemap.xml, robots.txt and WhatsApp preview with approved content. No drafts, admin routes or withdrawn assets in public indexes. |
| NFR-06 | Core Officers and QA | Inspect approved BKAL identity, privacy notice, explicit consent, guardian evidence where relevant, EXIF removal, revocation and 12-month retention. Include notes, notification content, backups and restore procedure. |
| NFR-07 | Chair and Dev Team | Demonstrate organization-owned Git, official email and recovery access, README, admin guide, anonymous counts, sanitized errors and domain-only recurring cost. Verify training and transfer to the next officers. |

### Measurement protocol

Run three cold navigation trials per representative page on the same mobile preset. Record the browser and Lighthouse versions, build, network and CPU profile, device, URL, raw reports and median per metric. Inspect outliers. Re-run after fixes. Keep failed runs.

For Home, sum transferred bytes from navigation through load including resources initiated before load. Record delayed 3D and other lazy transfers separately through the first stable scene. Capture both totals, a reduced-motion run and the actual loading waterfall.

Test the latest two stable versions at test time of Chrome, Firefox, Edge and Safari, including Android Chrome and iOS Safari. Record exact versions. Exercise 360, 768, 1280 and 1920 px, touch, rotation and keyboard navigation, including admin and form errors. Mark missing coverage pending.

Use the same [ten-item SUS questionnaire](https://arl.human.cornell.edu/linked%20docs/SUS%20Form%20and%20scoring.pdf) after representative tasks.

Score odd answers as response minus one and even answers as five minus response. Multiply each sum by 2.5 and average the eight participant scores. Keep results anonymous.

## 3. External integrations from SRS table 3.8

| ID | Service | Expected behavior and fallback |
| --- | --- | --- |
| INT-01 | Transactional mail | Partnership notification after save. Invite and reset links through the test mailbox. On failure, keep leads and permit controlled resend. |
| INT-02 | WhatsApp click-to-chat | Verify correct official number, encoded template and mobile opening. Hide link when absent. |
| INT-03 | External recruitment form | Only when Open and FR-06 delivered. Use the approved external channel when deferred. |
| INT-04 | Social links | Edit and remove an HTTPS link in CMS. Verify footer and Partnership reflect the change. No social API or account login required. |
| INT-05 | Anonymous analytics and uptime | Verify aggregate visit counts without visitor identifiers, independent external checks and alert delivery. Missing data must remain visible as a monitoring gap. |

## 4. Decision and evidence register

Each owner fills in date, outcome and evidence after execution. Record the evidence link and revision together. A failed Must or missing prelaunch proof prevents approval. Define critical as unauthorized disclosure or access, lost data, or inability to complete a Must workflow.

| Gate | Owner | Due | Status | Evidence and actual date |
| --- | --- | --- | --- | --- |
| Interview Core Officers, review UML, confirm scope and demonstrate prototype to officers and at least two potential partners | Chair | Week 2 | Pending | TBD |
| Verify names, domain budget, branding approval, source data, permissions, contact details, service choices and ownership | Core Officers and Dev Team | Week 3 | Pending | TBD |
| Eight Must FRs and all seven NFR acceptance checks pass. Record decisions for FR-05, FR-06 and FR-11. Zero critical defects. | QA lead and Dev Team | Before launch | Pending | TBD |
| Approved profile, structure, three complete featured portfolios, three published news items and current PDF present | Core Officers | Before launch | Pending | TBD |
| Restore drill, monitoring test, security and privacy review, SUS, performance and browser evidence attached | Dev Team and QA | Before launch | Pending | TBD |
| README, [admin guide](../admin-guide.md), training, owner transfer and recovery access demonstrated | Outgoing and incoming officers | Before launch | Pending | TBD |
| Chair approves launch after reviewing evidence and exceptions for Should features | Chair | Week 7 or 8 | Pending | TBD |
| Record first complete monthly uptime report and subsequent monthly reviews | Operations owner | After launch | Pending | TBD |
