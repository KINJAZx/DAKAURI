# PRD-01: Profile and Organization

Status: draft · Last updated: 2026-12-22 Owner: Core Officers, UKM DAKAURI UPJ Source: UKM DAKAURI Website SRS v2.0 (2026-11-10) Related: TRD `../trd/01-profile-and-organization.md`

## 1. Overview

This feature gives UKM DAKAURI at Universitas Pembangunan Jaya (UPJ) three public pages: Home, About Us, and Management Structure. Visitors, potential partners, and students get one official source for organization identity and past leadership records.

## 2. Problem

DAKAURI has no official website today. Profile text, division descriptions, and officer lists are split across Instagram, WhatsApp, and PDF proposals (6 of 8 surveyed officers reported this). Officers repeat basic information manually to external parties. People cannot easily find DAKAURI on Google.

## 3. Goals and non-goals

| Goals                                                                                                         | Non-goals                                                                              |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| G1. Show the official DAKAURI profile, history, vision, mission, slogan, and 5 values on one public website.  | NG1. Build an internal member database or private coordination dashboard (Phase 2).    |
| G2. Show management structure by period. Keep past periods visible as archives.                               | NG2. Support a multi-language version of the public website (Phase 2).                 |
| G3. Protect officer privacy. Show personal photos only with explicit consent.                                 | NG3. Sync automatically with campus academic systems.                                  |

## 4. Users

| User                                | What they do                                                              | What they need                                                     |
| ----------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Visitor (Partner, Student, Public)  | Opens the Home, About Us, and Structure pages.                            | Clear, verified organization profile and current officers list.    |
| Editor / Super Admin                | Updates profile text, divisions, periods, and officers in the CMS.        | A no-code form to update records across management periods.        |

## 5. Current and expected behavior

Today: Visitors search Instagram or ask for a PDF proposal on WhatsApp to learn about DAKAURI. No public archive of past management periods exists.

Expected: Visitors open the `Home` page to see the slogan, impact summary numbers, 3 newest published news items, and the next upcoming agenda. Visitors open `About Us` to read the profile, history, vision, mission, 5 core values, divisions, and management structure filtered by period.

## 6. User stories

- As a Visitor, I want to read the official DAKAURI profile and division list so that I understand the organization mission.
- As a Visitor, I want to select a management period so that I can view current and past officers.
- As an Officer, I want my photo hidden when I do not give consent so that my privacy stays protected.

## 7. Requirements

IDs are permanent. Priority is Must, Should, Could, or Won't. Mark unconfirmed items "(proposed)".

### Functional

| ID    | Requirement                                                                                                                                                                                                   | Priority | Acceptance criteria                                                                                                                                                                                                                                                                                            |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-01 | Show the Home page (slogan, impact summary, 3 newest news items, next agenda), About Us page (profile, history, vision, mission, 5 values, divisions), and management structure filtered by period.           | Must     | When a visitor selects period `2025/2026`, the structure page shows only officers from `2025/2026`. When an officer has `photoConsent = false`, the page hides the photo. When 5 published news items exist, the Home page shows only the 3 newest items.                                                        |

### Non-functional

| ID     | Requirement                                                                                                                         | Priority | How we check it                                                             |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------- |
| NFR-01 | Home page payload $\le 2\text{ MB}$, LCP $\le 2.5\text{ s}$, CLS $\le 0.1$, mobile Lighthouse Performance $\ge 80$.                 | Must     | Google Lighthouse audit on mobile preset.                                   |
| NFR-04 | Responsive layout from $360\text{ px}$ to $1920\text{ px}$, WCAG 2.2 AA basics, Accessibility score $\ge 90$, SUS score $\ge 68$.   | Must     | Lighthouse Accessibility audit and SUS test (5 external users, 3 officers). |
| NFR-05 | Include meta title, meta description, Open Graph tags, `sitemap.xml`, and `robots.txt`; SEO score $\ge 90$.                         | Must     | Lighthouse SEO audit and WhatsApp link preview test.                        |
| NFR-06 | Follow BKAL UPJ visual identity rules and personal photo consent rules.                                                             | Must     | Manual inspection with BKAL UPJ and Core Officers.                          |

## 8. Constraints and assumptions

| \#  | Constraint or assumption                                                                   | Evidence             |
| --- | ------------------------------------------------------------------------------------------ | -------------------- |
| C1  | Development time is under 3 months (8-week plan).                                          | SRS v2.0 Section 1.1 |
| C2  | Recurring cost covers only the domain name. Hosting uses a free tier or campus facility.   | SRS v2.0 Section 3.4 |
| C3  | BKAL UPJ will approve the visual identity and domain name in Weeks 1–3.                    | assumed              |

## 9. Success metrics

| Metric                     | Today                  | Target                  | How measured                  |
| -------------------------- | ---------------------- | ----------------------- | ----------------------------- |
| Home page load speed (LCP) | No website             | $\le 2.5\text{ s}$      | Google Lighthouse             |
| Usability score (SUS)      | No website             | $\ge 68$                | SUS questionnaire (8 testers) |
| SEO readiness              | Hard to find on Google | Lighthouse SEO $\ge 90$ | Google Lighthouse             |

## 10. Scope and delivery

In scope: Home page, About Us page, Divisions list, Management Structure with period selector (FR-01). Out of scope: Internal member directory, multi-language translation. Delivery: Increment 1 (Weeks 3–4).

## 11. Decisions

| Decision                                                                      | Why                                                                        | Alternatives rejected                            |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------ |
| Model `Profile` as a single active object and `Period` as historical records. | Keeps past officer archives across yearly handovers.                       | Overwriting one static HTML page each year.      |
| Require an explicit `photoConsent` flag for each officer.                     | Complies with Law No. 27 of 2022 on Personal Data Protection.              | Showing all officer photos by default.           |

## 12. Open questions and assumptions

| \#  | Question or assumption                                                       | Who decides              | Status |
| --- | ---------------------------------------------------------------------------- | ------------------------ | ------ |
| Q1  | Confirm the official definition of DAKAMUDA and full names of all divisions. | Core Officers            | open   |
| Q2  | Confirm visual identity guidelines and the official domain name.             | BKAL UPJ & Core Officers | open   |
