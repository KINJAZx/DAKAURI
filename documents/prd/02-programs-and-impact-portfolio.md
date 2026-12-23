# PRD-02: Programs and Impact Portfolio

Status: in build · Last updated: 2026-12-23
Owner: Core Officers, UKM DAKAURI UPJ
Source: UKM DAKAURI Website SRS v2.0 (2026-11-10)
Related: [TRD-02](../trd/02-programs-and-impact-portfolio.md) and [acceptance plan](../architecture/04-test-plan.md)

## 1. Overview

This feature shows DAKAURI work programs with progress notes and a featured social impact portfolio (such as PHP2D 2020, DAMBADES 2024, and DAMBADES 2025). Potential sponsors, donors, and students can verify real community service results.

## 2. Problem

Impact figures have not been consolidated. Four of eight respondents mentioned sponsorship or donor confidence. Two mentioned progress and financial transparency (SRS tables 3.4 and 3.6).

## 3. Goals and non-goals

| Goals                                                                                              | Non-goals                                                                 |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| G1. Show all published work programs with division, year, and status filters, plus progress notes. | NG1. Won't: Publish financial reports or real-time accounting ledgers (Phase 2). |
| G2. Show featured programs with verified impact metrics that include data sources.                 | NG2. Won't: Build interactive maps of program locations (Phase 2).               |
| G3. Prevent draft programs from appearing at public URLs.                                          | NG3. Won't: Let public visitors comment on or edit program progress.             |

## 4. Users

| User                      | What they do                                                  | What they need                                                    |
| ------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------- |
| Potential Sponsor / Donor | Reviews the featured portfolio and impact metrics.            | Verified numbers with clear data sources.                         |
| Student / Public Visitor  | Filters work programs by division, year, or status.           | Current program status and progress notes.                        |
| Editor / Super Admin      | Creates programs, adds progress notes, and publishes metrics. | Validation checks that block incomplete metrics from publication. |

## 5. Current and expected behavior

Today: Program details and impact numbers stay inside static PDF proposals. Officers email or present them manually.

Expected: Visitors open `Programs` to filter work programs by division, year, and status (`Planned`, `In Progress`, `Completed`) synced to URL query params. They read progress notes sorted newest first.

Visitors view featured programs (with problem statement, activities, photos, and at least 3 sourced impact metrics). The Home page shows summarized impact numbers with tabular numerals.

Until Core Officers confirm the formula, show individual verified figures with the program, unit, year and source. Never add unlike measures or assume that beneficiary groups are disjoint.

[Public design](../architecture/02-design-system-motion-3d.md) built on `ARYA` (2026-12-23). Visual approval is pending.

Use “Telusuri program” to reach the filters. Keep published results legible during scroll and retain the current position while changing filters. Provide an illustration when a program has no cover.

Visitors move from the village to three-dimensional program cards, gallery and sourced results. Each marker and its text link reach the same published program. Keep filters, status and progress usable without animation.

The [prototype](../architecture/dakauri-3d.html) uses a water drop, a storefront and books as visual examples. On the website each card opens the corresponding program detail with one tap or Enter. Keep the program name and year visible even when motion is disabled.

## 6. User stories

- As a Sponsor, I want to see verified impact metrics with data sources so that I can trust DAKAURI's results.
- As a Visitor, I want to filter programs by status and division so that I can find active programs fast.
- As an Editor, I want draft programs hidden from public URLs so that unfinished content stays private.

## 7. Requirements

Priorities follow SRS tables 3.9 to 3.12. Acceptance targets remain unmeasured.

### Functional

| ID    | Requirement                                                                                                                                                                                                  | Priority | Acceptance criteria                                                                                                                                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-02 | Show published work programs with title, division, year, location, status (`Planned`, `In Progress`, `Completed`), progress notes (newest first), and photos. Support filters by division, year, and status. | Must     | Given 5 programs (2 with status `In Progress`), when a visitor filters by `In Progress`, the page shows only those 2 programs. Given a program has publication status `Draft`, when a visitor opens its direct URL, the system returns HTTP `404`. |
| FR-03 | Show PHP2D 2020, DAMBADES 2024 and DAMBADES 2025 with the problem, activities, approved photos and at least three sourced metrics each. Summarize verified figures on Home. | Must | Reject missing evidence or fewer than three valid metrics, including after edits. Verify name, value, unit, year and source. Remove a withdrawn photo immediately and hide an incomplete showcase until repaired. |

### Non-functional

| ID     | Requirement                                                                            | Priority | How we check it                          |
| ------ | -------------------------------------------------------------------------------------- | -------- | ---------------------------------------- |
| NFR-01 | Portfolio and program pages load with LCP <= 2.5 s, CLS <= 0.1, and lazy WebP images.  | Must     | Google Lighthouse audit.                 |
| NFR-05 | Each program detail page generates unique meta title, description, and Open Graph tags.| Must     | Lighthouse SEO audit and URL share test. |

## 8. Constraints and assumptions

| #  | Constraint or assumption                                                                                         | Evidence                  |
| -- | ---------------------------------------------------------------------------------------------------------------- | ------------------------- |
| C1 | Operational effort for FR-02 and FR-03 is High because divisions must supply verified metrics. (SRS Table 3.13)  | read in docs (2026-12-22) |
| C2 | Program PICs will supply verified metrics for PHP2D 2020, DAMBADES 2024, and DAMBADES 2025 before launch.        | assumed                   |

## 9. Success metrics

Targets are proposed (assumed), pending measurement against SRS tables 3.10 and 3.21 and the linked acceptance plan.

| Metric                                        | Today    | Target                        | How measured           |
| --------------------------------------------- | -------- | ----------------------------- | ---------------------- |
| Featured programs with >= 3 sourced metrics   | 0 online | >= 3 programs at MVP launch   | Content audit (TC-03)  |
| Draft leak rate                               | N/A      | 0% (all drafts return 404)    | Automated test (TC-02) |

## 10. Scope and delivery

Program list, filters, detail page, progress notes, featured impact portfolio (FR-02, FR-03). Planned for Increment 1 (Weeks 3 to 4).

## 11. Decisions

| Decision                                                               | Why                                               | Alternatives rejected                                 |
| ---------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------- |
| Require `dataSource` and a minimum of 3 metrics for featured programs. | Increases trust for sponsors and donors.          | Allowing free-text claims without sources.            |
| Return HTTP `404` for draft program URLs.                              | Prevents revealing that unpublished drafts exist. | Returning HTTP `403` or showing a "Coming Soon" page. |

## 12. Open questions and assumptions

| # | Decision or evidence needed | Evidence | Check by | Who decides | Status |
| --- | --- | --- | --- | --- | --- |
| Q1 | Collect verified impact numbers and official sources for PHP2D 2020, DAMBADES 2024, and DAMBADES 2025. | assumed | Week 3 review | Program PICs & Core Officers | open |
