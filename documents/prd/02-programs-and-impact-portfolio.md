# PRD-02: Programs and Impact Portfolio

Status: draft · Last updated: 2026-12-22 Owner: Core Officers, UKM DAKAURI UPJ Source: UKM DAKAURI Website SRS v2.0 (2026-11-10) Related: TRD `../trd/02-programs-and-impact-portfolio.md`

## 1. Overview

This feature shows DAKAURI work programs with progress notes and a featured social impact portfolio (such as PHP2D 2020, DAMBADES 2024, and DAMBADES 2025). Potential sponsors, donors, and students can verify real community service results.

## 2. Problem

Impact metrics are not stored in one place today. Teams share program progress only in internal chats. Donors and sponsors cannot easily verify DAKAURI's track record before they approve funding or collaboration (4 of 8 surveyed officers reported this).

## 3. Goals and non-goals

| Goals                                                                                                | Non-goals                                                                 |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| G1. Show all published work programs with division, year, and status filters, plus progress notes.   | NG1. Publish financial reports or real-time accounting ledgers (Phase 2). |
| G2. Show featured programs with verified impact metrics that include data sources.                   | NG2. Build interactive maps of program locations (Phase 2).               |
| G3. Prevent draft programs from appearing at public URLs.                                            | NG3. Let public visitors comment on or edit program progress.             |

## 4. Users

| User                      | What they do                                                     | What they need                                                       |
| ------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| Potential Sponsor / Donor | Reviews the featured portfolio and impact metrics.               | Verified numbers with clear data sources.                            |
| Student / Public Visitor  | Filters work programs by division, year, or status.              | Current program status and progress notes.                           |
| Editor / Super Admin      | Creates programs, adds progress notes, and publishes metrics.    | Validation checks that block incomplete metrics from publication.    |

## 5. Current and expected behavior

Today: Program details and impact numbers stay inside static PDF proposals. Officers email or present them manually.

Expected: Visitors open `Programs` to filter work programs by division, year, and status (`Planned`, `In Progress`, `Completed`). They read progress notes sorted from newest to oldest. Visitors view featured programs with at least 3 impact metrics that have data sources. The Home page shows summarized impact numbers.

## 6. User stories

- As a Sponsor, I want to see verified impact metrics with data sources so that I can trust DAKAURI's results.
- As a Visitor, I want to filter programs by status and division so that I can find active programs fast.
- As an Editor, I want draft programs hidden from public URLs so that unfinished content stays private.

## 7. Requirements

IDs are permanent. Priority is Must, Should, Could, or Won't. Mark unconfirmed items "(proposed)".

### Functional

| ID    | Requirement                                                                                                                                                                                                             | Priority | Acceptance criteria                                                                                                                                                                                                                                     |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-02 | Show published work programs with title, division, year, location, status (`Planned`, `In Progress`, `Completed`), progress notes (newest first), and photos. Support filters by division, year, and status.           | Must     | Given 5 programs (2 with status `In Progress`), when a visitor filters by `In Progress`, the page shows only those 2 programs. Given a program has status `Draft`, when a visitor opens its direct URL, the system returns HTTP `404`.                  |
| FR-03 | Show featured programs (PHP2D 2020, DAMBADES 2024, DAMBADES 2025) with problem statement, activities, photos, and impact metrics (name, value, unit, year, data source). Summarize metrics for the Home page.         | Must     | Given an impact metric has an empty data source, when an admin tries to publish it, the system rejects the action. Given 3 featured programs are published, when the portfolio page loads, each program shows at least 3 valid metrics.                |

### Non-functional

| ID     | Requirement                                                                               | Priority | How we check it                          |
| ------ | ----------------------------------------------------------------------------------------- | -------- | ---------------------------------------- |
| NFR-01 | Portfolio and program pages load with LCP $\le 2.5\text{ s}$ and lazy-loaded WebP images. | Must     | Google Lighthouse audit.                 |
| NFR-05 | Each program detail page generates unique meta title, description, and Open Graph tags.   | Must     | Lighthouse SEO audit and URL share test. |

## 8. Constraints and assumptions

| \#  | Constraint or assumption                                                                                         | Evidence            |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------------- |
| C1  | Operational effort for FR-02 and FR-03 is High because divisions must supply verified metrics and data sources.  | SRS v2.0 Table 3.13 |
| C2  | Program PICs will supply verified metrics for PHP2D 2020, DAMBADES 2024, and DAMBADES 2025 before launch.        | assumed             |

## 9. Success metrics

| Metric                                            | Today    | Target                         | How measured           |
| ------------------------------------------------- | -------- | ------------------------------ | ---------------------- |
| Featured programs with $\ge 3$ sourced metrics    | 0 online | $\ge 3$ programs at MVP launch | Content audit (TC-03)  |
| Draft leak rate                                   | N/A      | 0% (all drafts return 404)     | Automated test (TC-02) |

## 10. Scope and delivery

In scope: Program list, filters, detail page, progress notes, featured impact portfolio (FR-02, FR-03). Out of scope: Financial transparency reports, interactive maps. Delivery: Increment 1 (Weeks 3–4).

## 11. Decisions

| Decision                                                                      | Why                                                 | Alternatives rejected                                 |
| ----------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------- |
| Require `dataSource` and a minimum of 3 metrics for featured programs.        | Increases trust for sponsors and donors.            | Allowing free-text claims without sources.            |
| Return HTTP `404` for draft program URLs.                                     | Prevents revealing that unpublished drafts exist.   | Returning HTTP `403` or showing a "Coming Soon" page. |

## 12. Open questions and assumptions

| \#  | Question or assumption                                                                                 | Who decides                  | Status |
| --- | ------------------------------------------------------------------------------------------------------ | ---------------------------- | ------ |
| Q1  | Collect verified impact numbers and official sources for PHP2D 2020, DAMBADES 2024, and DAMBADES 2025. | Program PICs & Core Officers | open   |
