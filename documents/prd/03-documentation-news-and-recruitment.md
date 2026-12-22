# PRD-03: Documentation, News, and Recruitment

Status: draft · Last updated: 2026-12-22 Owner: Core Officers, UKM DAKAURI UPJ Source: UKM DAKAURI Website SRS v2.0 (2026-11-10) Related: TRD `../trd/03-documentation-news-and-recruitment.md`

## 1. Overview

This feature provides a photo documentation gallery (Must Have), a news and public agenda portal (Should Have), and an open recruitment information page (Should Have). It keeps activity archives in one place and helps students and volunteers join DAKAURI.

## 2. Problem

Today, activity photos stay on personal devices across divisions. News waits for Instagram posting schedules. Recruitment relies on manual chat replies. Past documentation is often lost when management periods change (6 of 8 surveyed officers reported this).

## 3. Goals and non-goals

| Goals                                                                                           | Non-goals                                                                                       |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| G1. Store and show activity photo albums with required alt text and publication consent.        | NG1. Build an internal committee calendar or PIC task tracker (Phase 2).                        |
| G2. Publish news articles (9 per page) and public agendas with automatic archiving.             | NG2. Build an internal recruitment form that stores applicant personal data (Phase 2).          |
| G3. Show open recruitment status and link to an external registration form when status is open. | NG3. Host raw video streaming files on the web server.                                          |

## 4. Users

| User                 | What they do                                                             | What they need                                                  |
| -------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Student / Volunteer  | Reads news, checks upcoming agendas, and clicks the recruitment link.    | Clear recruitment status, requirements, and selection steps.    |
| Public / Partner     | Browses photo albums to see real field activities.                       | Fast gallery with an enlarged lightbox view.                    |
| Editor / Super Admin | Uploads photo albums, writes news, and changes recruitment status.       | Automatic image compression and simple status controls.         |

## 5. Current and expected behavior

Today: Photos sit in scattered Google Drives and phones. Recruitment notices appear on Instagram without a permanent reference page.

Expected: Visitors open `Documentation` to view photo albums and click any photo to enlarge it. Visitors open `News` (9 articles per page) and `Agenda` (upcoming and archived tabs). Visitors open `Join Us` to read recruitment requirements and click the external registration button when status is `Open`.

## 6. User stories

- As a Visitor, I want to browse photo albums by activity so that I can see DAKAURI's field work.
- As a Student, I want to check if recruitment is open and click the registration form so that I can join DAKAURI.
- As an Editor, I want uploaded photos compressed to WebP automatically so that the website stays fast.

## 7. Requirements

IDs are permanent. Priority is Must, Should, Could, or Won't. Mark unconfirmed items "(proposed)".

### Functional

| ID    | Requirement                                                                                                                                                                                                | Priority | Acceptance criteria                                                                                                                                                                                                                                                          |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-04 | Show photo galleries grouped in albums (activity, date, optional program) with lightbox zoom. Accept JPG/PNG/WebP $\le 5\text{ MB}$, convert to WebP, and require alt text and publication consent.       | Must     | Given a $7\text{ MB}$ photo, when uploaded, the system rejects it. Given a $3\text{ MB}$ photo with alt text and consent, when uploaded, the system saves it as WebP. Given a photo without alt text or consent, when publishing, the system blocks publication.            |
| FR-05 | Publish news articles (title, category, author, image, body) with 9 items per page sorted newest first. Show public agendas and move past agendas to archive automatically.                                | Should   | Given 10 published news articles, when viewing News, Page 1 shows 9 items and Page 2 shows 1 item. Given an agenda dated yesterday, when viewing Agenda, it appears in Archive.                                                                                              |
| FR-06 | Show open recruitment status (`Open`/`Closed`), period, requirements, selection flow, and external form link (INT-03) without storing applicant data.                                                     | Should   | Given status is `Closed`, when viewing Join Us, the page hides the register button. Given status is `Open` with an empty form link, when saving, the system rejects the action.                                                                                             |

### Non-functional

| ID     | Requirement                                                                             | Priority | How we check it                              |
| ------ | --------------------------------------------------------------------------------------- | -------- | -------------------------------------------- |
| NFR-01 | Compress gallery photos to WebP and apply lazy loading. Keep CLS $\le 0.1$.             | Must     | Lighthouse audit and network tab inspection. |
| NFR-04 | Require alt text on all images for WCAG 2.2 AA compliance.                              | Must     | Lighthouse Accessibility audit ($\ge 90$).   |
| NFR-06 | Publish photos of residents, especially children, only when `publicationConsent = true`.| Must     | Manual content audit before launch.          |

## 8. Constraints and assumptions

| \#  | Constraint or assumption                                                                                         | Evidence             |
| --- | ---------------------------------------------------------------------------------------------------------------- | -------------------- |
| C1  | Economic rating for FR-04 is Medium because high photo volume may approach free-tier storage limits.             | SRS v2.0 Table 3.13  |
| C2  | If remaining time is under 8 weeks, FR-05 and FR-06 (Should) will move to later work so Must features ship on time. | SRS v2.0 Section 3.9 |

## 9. Success metrics

| Metric                  | Today                        | Target                             | How measured                  |
| ----------------------- | ---------------------------- | ---------------------------------- | ----------------------------- |
| Image format compliance | Uncompressed files on phones | 100% WebP, $\le 5\text{ MB}$ input | Automated upload test (TC-04) |
| Accessibility score     | No website                   | Lighthouse Accessibility $\ge 90$  | Google Lighthouse             |

## 10. Scope and delivery

In scope: Photo gallery (FR-04, Must), News & Public Agenda (FR-05, Should), Recruitment info page (FR-06, Should). Out of scope: Internal committee calendar, applicant database. Delivery: Increment 3 (Weeks 5–6).

## 11. Decisions

| Decision                                                                         | Why                                            | Alternatives rejected                               |
| -------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------- |
| Link recruitment to an external form (INT-03) instead of storing applicant data. | Avoids extra personal data compliance in MVP.  | Building an internal recruitment form and database. |
| Archive past agendas automatically instead of deleting them.                     | Keeps a public history of past DAKAURI events. | Manual deletion by editors.                         |

## 12. Open questions and assumptions

| \#  | Question or assumption                                                           | Who decides                  | Status |
| --- | -------------------------------------------------------------------------------- | ---------------------------- | ------ |
| Q1  | Confirm photo publication consent records for existing resident/children photos. | Program PICs & Core Officers | open   |
