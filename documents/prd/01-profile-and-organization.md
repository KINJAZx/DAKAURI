# PRD-01: Profile and Organization

Status: in build · Last updated: 2026-12-23
Owner: Core Officers, UKM DAKAURI UPJ
Source: UKM DAKAURI Website SRS v2.0 (2026-11-10) and stakeholder briefs on motion (2026-12-22) and public design (2026-12-23)
Related: [TRD-01](../trd/01-profile-and-organization.md) and [acceptance plan](../architecture/04-test-plan.md)

## 1. Overview

This feature gives UKM DAKAURI at Universitas Pembangunan Jaya (UPJ) Home and About Us with a Management Structure view. Visitors, potential partners, and students get one official, interactive source for organization identity and leadership archives.

## 2. Problem

Information is spread across Instagram, WhatsApp and private conversations. Six of eight respondents described a central information and documentation role. One reported poor Google visibility (SRS tables 3.4 and 3.6).

## 3. Goals and non-goals

| Goals                                                                                                        | Non-goals                                                                           |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| G1. Show the official DAKAURI profile, history, vision, mission, slogan, and 5 values on one public website. | NG1. Won't: Build an internal member database or private coordination dashboard (Phase 2). |
| G2. Show management structure by period and keep past periods visible as archives.                           | NG2. Won't: Support a multi-language version of the public website (Phase 2).              |
| G3. Protect officer privacy by showing personal photos only with explicit consent.                           | NG3. Won't: Sync automatically with campus academic systems.                               |
| G4. Deliver smooth page transitions and an interactive 3D hero scene without violating mobile speed limits.  | NG4. Won't: Ship heavy video loops or unoptimized multi-megabyte 3D downloads.             |

## 4. Users

| User                               | What they do                                                             | What they need                                                     |
| ---------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Visitor (Partner, Student, Public) | Explores Home, interactive 3D showcase, About Us, and Structure pages.   | Clear, verified organization profile, smooth navigation, fast load.|
| Editor / Super Admin               | Updates profile text, divisions, periods, and officers in the CMS.       | A no-code form to update records across management periods.        |

## 5. Current and expected behavior

Today: Visitors search Instagram or ask for a PDF proposal on WhatsApp to learn about DAKAURI. No public archive of past management periods exists.

Expected: Visitors open `Home` to see the slogan, interactive 3D village-empowerment diorama, impact summary numbers, up to 3 newest published news items and the next agenda, when available.

Live 3D starts in view for mouse visitors and on first touch on phones. It respects `prefers-reduced-motion`.

Visitors open `About Us` to read the profile, history, vision, mission, 5 core values, divisions, and management structure filtered by period with smooth state transitions.

[Public design](../architecture/02-design-system-motion-3d.md) built on `ARYA` (2026-12-23). Visual approval is pending.

Tentang kami opens with the village and a link to the history. Show the five values as cards and up to three featured programs beside the history.

For the chosen period, show the daily board by position and one poster per division with its team photo. List the officers inside their division. Add member portraits once they exist. Show a silhouette when a photo or its consent is missing.

Use the requested [green and white palette](../architecture/dakauri-colors.html). Flat colour fields carry the terraces and news. Programs, the gallery and impact figures use dark glass stages. Keep articles and forms on white. Confirm the final colors with BKAL UPJ under Q2.

Open Beranda on a floating village reflected in water. Show the slogan, organization, “Lihat program” and “Jadi mitra” before any motion. “Lihat dampak” jumps to the results. Keep Tentang Kami and all destinations accessible across desktop and compact menus.

Home now presents a village, three featured program cards, a diagonal gallery, impact, one board with news and the next agenda, and participation links. The agenda shows how many days are left in WIB.

Short CMS slogans appear as the heading. Longer copy appears in the closing section with the SRS slogan in the hero.

The [interactive study](../architecture/dakauri-3d.html) demonstrates manual rotation, the landscape transition and three program cards. Visitors can pause ambient motion and reach all content without rotating the scene.

SRS section 1.1 gives the slogan “Langkah Kecil untuk Membangun Negeri”. Core Officers check the managed profile before launch.

## 6. User stories

- As a Visitor, I want to read the official DAKAURI profile and division list so that I understand the organization mission.
- As a Visitor, I want to select a management period so that I can view current and past officers.
- As an Officer, I want my photo hidden when I do not give consent so that my privacy stays protected.
- As a Visitor, I want smooth animations and an interactive 3D visual that starts in view, or on first touch on phones, and honors reduced-motion preferences so the site feels distinct while remaining readable.

## 7. Requirements

Priorities follow SRS tables 3.9 to 3.12. FR-11 and FR-12 are separate proposals. Acceptance targets remain unmeasured.

### Functional

| ID    | Requirement                                                                                                                                                                                          | Priority | Acceptance criteria                                                                                                                                                                                                                                                                  |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-01 | Show the slogan, sourced impact figures, up to three newest published stories and next agenda. About includes history, vision, mission, five values, divisions and management by period. | Must | With 0, 1, 2 or 5 published stories show 0, 1, 2 or 3 in newest-first order. Show an empty state without an agenda. Selecting a past period returns only its officers. A photo without consent is absent from every public response. |
| FR-11 | Present smooth scroll-driven transitions and interactive 3D scenes reflecting DAKAURI's community-building work, starting in view for mouse visitors and on first touch on phones, with instant static fallback for reduced motion. | Should (proposed)   | TC-11 checks a stable hero before 3D, reversible motion, keyboard rotation links, automatic offscreen suspension and static reduced-motion fallback. |
| FR-12 | Offer the chatbot Tanya Daka on every public page. It answers only from published DAKAURI content, refuses other topics politely and sends no message to a server. | Could (proposed) | At least 90% right and at most 2% wrong on 100 questions not used to write its vocabulary. Usable by keyboard and with reduced motion (TC-12). |

### Non-functional

| ID     | Requirement                                                                                                                       | Priority | How we check it                                                                |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------ |
| NFR-01 | Home page initial payload <= 2 MB, LCP <= 2.5 s, CLS <= 0.1, mobile Lighthouse Performance >= 80 even with progressive 3D enabled.| Must     | Google Lighthouse audit on mobile preset and network payload check (TC-01/11). |
| NFR-04 | Use Indonesian for the site and CMS. Support the two latest stable versions of each major browser, 360 to 1920 px, keyboard access, WCAG 2.2 AA basics and reduced motion. | Must | Run the browser matrix in architecture/04. Verify Accessibility >= 90 and SUS >= 68 with five external testers and three officers. |
| NFR-05 | Include meta title, meta description, Open Graph tags, `sitemap.xml`, and `robots.txt`; SEO score >= 90.                          | Must     | Lighthouse SEO audit and WhatsApp link preview test.                           |
| NFR-06 | Follow BKAL UPJ visual identity rules and personal photo consent rules.                                                           | Must     | Manual inspection with BKAL UPJ and Core Officers.                             |

## 8. Constraints and assumptions

| #  | Constraint or assumption                                                                 | Evidence                  |
| -- | ---------------------------------------------------------------------------------------- | ------------------------- |
| C1 | Development time is under 3 months (8-week plan). (SRS section 1.1 and table 3.22)                 | read in docs (2026-12-22) |
| C2 | Recurring cost covers only the domain name; hosting uses free tier. (SRS v2.0 Sec. 3.4)  | read in docs (2026-12-22) |
| C3 | BKAL UPJ will approve the visual identity and domain name in Weeks 1 to 3.               | assumed                   |
| C4 | Most visitors browse on mid-range mobile devices; 3D must degrade smoothly on low GPU.   | assumed                   |

## 9. Success metrics

Targets are proposed (assumed), pending measurement against SRS tables 3.10 and 3.21 and the linked acceptance plan.

| Metric                     | Today                  | Target                  | How measured                  |
| -------------------------- | ---------------------- | ----------------------- | ----------------------------- |
| Home page load speed (LCP) | No website             | <= 2.5 s                | Google Lighthouse             |
| Layout stability (CLS)     | No website             | <= 0.1                  | Google Lighthouse             |
| Usability score (SUS)      | No website             | >= 68                   | SUS questionnaire (8 testers) |
| SEO readiness              | Hard to find on Google | Lighthouse SEO >= 90    | Google Lighthouse             |

## 10. Scope and delivery

Home page, interactive 3D hero and motion framework, About Us page, Divisions list, Management Structure with period selector (FR-01, FR-11). Planned for Increment 1 (Weeks 3 to 4), with 3D polish in Weeks 5 to 6.

## 11. Decisions

| Decision                                                                      | Why                                                                 | Alternatives rejected                               |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------- |
| Model `Profile` as a single active object and `Period` as historical records. | Keeps past officer archives across yearly handovers.                | Overwriting one static HTML page each year.         |
| Require an explicit `photoConsent` flag for each officer.                     | Limits exposure of officer photos per NFR-06.       | Showing all officer photos by default.              |
| Mount 3D scene progressively after SSR hero with a static fallback.           | Targets low LCP and CLS with an accessible fallback.  | Blocking initial paint with a large 3D model bundle.|
| Match chatbot questions with rules in the browser (FR-12). | Costs nothing to run (NFR-07), keeps messages private and cannot invent facts. | A paid AI model, which understands free wording better but adds a monthly cost and sends messages to a third party. |

## 12. Open questions and assumptions

| # | Decision or evidence needed | Evidence | Check by | Who decides | Status |
| --- | --- | --- | --- | --- | --- |
| Q1 | Confirm the official definition of DAKAMUDA and full names of all divisions. | assumed | Week 3 review | Core Officers | open |
| Q2 | Confirm visual identity guidelines and the official domain name. | assumed | Week 3 review | BKAL UPJ & Core Officers | open |
| Q3 | Confirm the domain budget, renewal owner and campus approval. | assumed | Week 3 budget review | Chair, BKAL and adviser | open |
| Q4 | File the brief and review the proposed Home composition, mobile menu, motion and static fallback separately from SRS v2.0. | assumed | Week 2 prototype review | Chair and Dev Team | open |
| Q5 | Approve the chatbot as an addition to SRS v2.0. | The site owner chose option 1 on 2026-12-24. | Prototype review | Core Officers & BKAL UPJ | open |
