# PRD-03: Documentation, News, and Recruitment

Status: in build · Last updated: 2026-12-23
Owner: Core Officers, UKM DAKAURI UPJ
Source: UKM DAKAURI Website SRS v2.0 (2026-11-10)
Related: [TRD-03](../trd/03-documentation-news-and-recruitment.md) and [acceptance plan](../architecture/04-test-plan.md)

## 1. Overview

This feature provides a photo documentation gallery (Must Have), a news and public agenda portal (Should Have), and an open recruitment information page (Should Have). It keeps activity archives in one place and helps students and volunteers join DAKAURI.

## 2. Problem

Six of eight respondents mentioned a central information and documentation resource. Six selected documentation among their top features. Three mentioned volunteer recruitment or manual registration (SRS tables 3.5 and 3.6).

## 3. Goals and non-goals

| Goals                                                                                           | Non-goals                                                                              |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| G1. Store and show activity photo albums with required alt text and publication consent.        | NG1. Won't: Build an internal committee calendar or PIC task tracker (Phase 2).               |
| G2. Publish news articles (9 per page) and public agendas with automatic archiving.             | NG2. Won't: Build an internal recruitment form that stores applicant personal data (Phase 2). |
| G3. Show open recruitment status and link to an external registration form when status is open. | NG3. Won't: Host raw video streaming files on the web server.                                 |

## 4. Users

| User                 | What they do                                                          | What they need                                               |
| -------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------ |
| Student / Volunteer  | Reads news, checks upcoming agendas, and clicks the recruitment link. | Clear recruitment status, requirements, and selection steps. |
| Public / Partner     | Browses photo albums to see real field activities.                    | Fast gallery with a keyboard-accessible lightbox view.       |
| Editor / Super Admin | Uploads photo albums, writes news, and changes recruitment status.    | Automatic image compression and simple status controls.      |

## 5. Current and expected behavior

Today: Public information is spread across channels. Manual registration and fragmented documentation motivated this feature.

Expected: Visitors open `Documentation` to browse photo albums, open an album detail view, and click any photo for lightbox zoom. Visitors open `News` (9 articles per page) to read full articles and `Agenda` (upcoming and archived tabs).

Visitors open `Join Us` to read recruitment requirements, selection steps, and click the external registration button when status is `Open`.

Past published agendas move to the archive at the event boundary. Rescheduling a published event into the future brings it back. Editing a draft does not make it public.

[Public design](../architecture/02-design-system-motion-3d.md) built on `ARYA` (2026-12-23). Visual approval is pending.

Use the camera for albums, the megaphone for news, the calendar for agendas and the backpack for recruitment. Keep dates, article text and registration links independent of motion. Escape returns visitors to their photo.

Publikasi groups Dokumentasi, Berita and Agenda. The compact menu lists each directly. Use a dark gallery and a light reading surface. Bergabung always leads to current status. Only open recruitment exposes an external registration link.

Home presents a diagonal sequence after the featured programs. “Buka dokumentasi” opens the gallery. The strip uses published album covers when available and original decorative artwork in unused positions.

## 6. User stories

- As a Visitor, I want to browse photo albums by activity so that I can see DAKAURI's field work.
- As a Student, I want to check if recruitment is open and click the registration form so that I can join DAKAURI.
- As an Editor, I want uploaded photos compressed to WebP automatically so that the website stays fast.

## 7. Requirements

Priorities follow SRS tables 3.9 to 3.12. Acceptance targets remain unmeasured.

### Functional

| ID    | Requirement                                                                                                                                                                                    | Priority | Acceptance criteria                                                                                                                                                                                                               |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-04 | Show photo galleries grouped in albums (activity, date, optional program) with lightbox zoom. Accept JPG/PNG/WebP <= 5 MB, convert to WebP, and require alt text and publication consent.      | Must     | Given a 7 MB photo, when uploaded, the system rejects it. Given a 3 MB photo with alt text and consent, when uploaded, the system saves it as WebP. Given a photo without alt text or consent, when publishing, it is blocked.    |
| FR-05 | Publish news articles (title, category, author, image, body) with 9 items per page sorted newest first plus article detail view. Show public agendas and move past agendas to archive.         | Should   | Given 10 published news articles, when viewing News, Page 1 shows 9 items and Page 2 shows 1 item. Given a draft article URL, it returns HTTP `404`. Given an agenda dated yesterday, it appears in Archive.                      |
| FR-06 | Show open recruitment status (`Open`/`Closed`), period, requirements, selection flow, and external form link (INT-03) without storing applicant data.                                          | Should   | Given status is `Closed`, when viewing Join Us, the page hides the register button. Given status is `Open` with an empty form link, when saving, the system rejects the action.                                                   |

### Non-functional

| ID     | Requirement                                                                              | Priority | How we check it                              |
| ------ | ---------------------------------------------------------------------------------------- | -------- | -------------------------------------------- |
| NFR-01 | Compress gallery photos to WebP, apply lazy loading, and set dimensions (CLS <= 0.1).    | Must     | Lighthouse audit and network tab inspection. |
| NFR-04 | Require alternative text for informative images and full keyboard access to the lightbox. | Must | Open by keyboard, change images, cycle focus inside, press Escape and verify focus returns. Check the Indonesian labels and Accessibility >= 90. |
| NFR-05 | Generate unique meta title, description, and Open Graph tags for each news article.      | Must     | Lighthouse SEO audit and URL share test.     |
| NFR-06 | Require recorded permission for identifiable residents, especially children. Apply it to all public uses of a photo. | Must | Withdraw permission after publishing. Check galleries, program covers, news, social previews and direct media links. No new response serves that photo. |

## 8. Constraints and assumptions

| #  | Constraint or assumption                                                                                       | Evidence                  |
| -- | -------------------------------------------------------------------------------------------------------------- | ------------------------- |
| C1 | Economic rating for FR-04 is Medium because high photo volume may approach free-tier storage. (SRS Table 3.13) | read in docs (2026-12-22) |
| C2 | If time is under 8 weeks, FR-05 and FR-06 (Should) move later so Must features ship on time. (SRS Sec. 3.9)    | read in docs (2026-12-22) |

## 9. Success metrics

Targets are proposed (assumed), pending measurement against SRS tables 3.10 and 3.21 and the linked acceptance plan.

| Metric                  | Today                        | Target                         | How measured                  |
| ----------------------- | ---------------------------- | ------------------------------ | ----------------------------- |
| Image format compliance | Uncompressed files on phones | 100% WebP, <= 5 MB input       | Automated upload test (TC-04) |
| Accessibility score     | No website                   | Lighthouse Accessibility >= 90 | Google Lighthouse             |

## 10. Scope and delivery

Photo gallery (FR-04, Must), News & Public Agenda (FR-05, Should), Recruitment info page (FR-06, Should). Planned for Increment 3 (Weeks 5 to 6, parallel after CMS core).

## 11. Decisions

| Decision                                                                        | Why                                           | Alternatives rejected                               |
| ------------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------- |
| Link recruitment to an external form (INT-03) instead of storing applicant data.| Avoids extra personal data compliance in MVP. | Building an internal recruitment form and database. |
| Archive past agendas automatically instead of deleting them.                    | Keeps a public history of past DAKAURI events.| Manual deletion by editors.                         |

## 12. Open questions and assumptions

| # | Decision or evidence needed | Evidence | Check by | Who decides | Status |
| --- | --- | --- | --- | --- | --- |
| Q1 | Confirm photo publication consent records for existing resident/children photos. | assumed | Week 3 review | Program PICs & Core Officers | open |
| Q2 | Approve the [short-schedule scope](../README.md) if needed. Preserve Home, CMS publishing, the launch news minimum and all Must tests. | assumed | Week 2 scope review and any schedule change | Chair and Core Officers | open |
