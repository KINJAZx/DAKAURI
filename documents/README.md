# UKM DAKAURI website and CMS

**Build baseline · 2026-12-22.** [PRDs](prd/README.md) are `in build` and [TRDs](trd/README.md) are `built on branch ARYA`. Website and CMS copy is Indonesian.

Automated Vitest checks (`TC-01` to `TC-10`), `tsc`, `next build`, and HTTP smoke tests ran locally; see the December 23 checks below for later browser and performance results.

## Public website implementation

The 2026-12-23 brief uses [PeachWeb](https://peachweb.io/) as the reference for layout and interaction. The [green and white palette](architecture/dakauri-colors.html) defines the public colors. Architecture 02 section 9 sets the flat poster direction.

Start with the [3D scene and cards](architecture/dakauri-3d.html), then use the [page map, motion rules and coding order](architecture/02-design-system-motion-3d.md) and [test scenarios](architecture/04-test-plan.md).

[ADR-008](architecture/03-adrs.md) records the shift to the live village, layered program cards and diagonal gallery on branch ARYA. Other public routes use shallow landscapes and reversible card motion. BKAL approval and the browser matrix are pending.

## Source and scope

Source reviewed on 2026-12-22. Identity, Home scope and file hash rechecked on 2026-12-23.

UKM DAKAURI UPJ, *Software Requirements Specification Website UKM DAKAURI*, version 2.0 (MVP), supplied as `SRS - DAKAURI.docx` outside Git. Ask Core Officers for the controlled copy. Record an approved change before overriding it.

Source SHA-256 `8cb2ecd793b32d65c2a17f0e1b351edf38d83980fb534b496cb300aed4675902`. Use tables 3.4 to 3.6 for survey evidence, 3.8 to 3.13 for scope, 3.14 to 3.20 and figures 3.5 to 3.13 for behavior, and section 3.9 for validation and release.

| Use case | Scope and priority from tables 3.9 and 3.12 | Product and technical references | Acceptance |
| --- | --- | --- | --- |
| UC-01 | FR-01 profile, periods and Home, Must | [PRD-01](prd/01-profile-and-organization.md), [TRD-01](trd/01-profile-and-organization.md) | TC-01 |
| UC-01 | FR-02 programs and FR-03 impact, Must | [PRD-02](prd/02-programs-and-impact-portfolio.md), [TRD-02](trd/02-programs-and-impact-portfolio.md) | TC-02, TC-03 |
| UC-01 | FR-04 gallery, Must. FR-05 news and agendas, FR-06 recruitment, Should | [PRD-03](prd/03-documentation-news-and-recruitment.md), [TRD-03](trd/03-documentation-news-and-recruitment.md) | TC-04 to TC-06 |
| UC-02, UC-04 | FR-07 partnership, FR-09 inbox, Must | [PRD-04](prd/04-partnership-and-inbox.md), [TRD-04](trd/04-partnership-and-inbox.md) | TC-07, TC-09 |
| UC-03 to UC-05 | FR-08 CMS, FR-10 admin access, Must | [PRD-05](prd/05-cms-and-admin-authentication.md), [TRD-05](trd/05-cms-and-admin-authentication.md) | TC-08, TC-10 |
| Additional brief | FR-11 progressive 3D and motion, Should. Source cited by PRD-01, separate from SRS 2.0 | PRD-01, TRD-01 and [visual design](architecture/02-design-system-motion-3d.md) | TC-11 |

All seven NFRs are Must. The [test plan](architecture/04-test-plan.md) maps their evidence independently of optional features. Search and an admin statistics dashboard remain Could. Anonymous visit counts, error logs and the inbox summary remain required.

## Eight-week plan and scope decisions

| SRS table 3.22 | Planned output | Decision and evidence |
| --- | --- | --- |
| Weeks 1 to 2 | Interview Core Officers using table 3.3, review models, demonstrate prototype to officers and at least two potential partners | Chair records validation, unresolved issues and scope decisions. Keep sign-off pending until recorded. |
| Weeks 3 to 4 | Design in Figma, organization repository, hosting checks, FR-01 to FR-03 | Dev Team verifies hosting, media transport, supported database, backups and free-tier terms. Use development fixtures only in seed scripts. |
| Weeks 5 to 6 | Increment 2 covers FR-08 and FR-10. Increment 3 covers FR-04 to FR-07, FR-09 and NFR-05 | Dev Team delivers CMS access first. Review each increment with Core Officers. Apply all NFRs throughout. |
| Weeks 7 to 8 | Acceptance, usability, fixes, release, training and handover | Chair approves release after the checklist in architecture/04. Dates remain TBD. |

**Short schedule.** Section 3.9 postpones FR-05 and FR-06 below eight weeks. Use Instagram and an external form temporarily. FR-01, TC-08 and the three-news launch minimum still stand. Keep the news publishing and Home feed needed by those Must items.

The proposed reduced scope keeps the next published agenda on Home when available, with an empty state otherwise. Defer full browsing, archive UI and recruitment UI first. Obtain the chair's decision in PRD-03 Q2 before using this variant. Never silently waive a launch criterion.

## Pending decisions

PRD section 12 and TRD section 9 own the records. Cross-references share one decision. Until approved, use the documented proposals for development and keep production selections open.

| Decision | Owner | Check by | Record |
| --- | --- | --- | --- |
| DAKAMUDA, divisions, colors, logo, domain and budget | Core Officers, BKAL and adviser | Week 3 | PRD-01 Q1 to Q3 |
| Verified program data, sources, metric formula, media permissions | Program leads and Core Officers | Week 3 | PRD-02 Q1, TRD-02 item 1, PRD-03 Q1 |
| Publishing authority, minimum scope, contacts, PDF, service accounts and handover | Chair and Core Officers | Weeks 1 to 3 | PRD-03 Q2, PRD-04 Q1 and Q2, PRD-05 Q1 and Q3 |
| Additional 3D brief and privacy policy, including early cleanup | Chair, Core Officers and campus privacy contact | Weeks 2 to 3 | PRD-01 Q4 and PRD-04 Q3 |
| Hosting, database, media, email, rate limits and monitoring | Dev Team and Core Officers | Selection by week 3, setup by week 4 | TRD-05 items 1 and 2, TRD-03 item 1, TRD-04 items 1 and 2 |

## Evidence and maintenance

`assumed` marks a proposal or unconfirmed condition. `read in docs (date)` identifies a source review. `ran (date)` requires actual execution and evidence. SRS thresholds are initial acceptance targets. Proposed engineering choices and test inputs are not measurements.

Use the [templates](templates/README.md) for changes. See the [operations plan](architecture/06-operations.md) and [admin guide](admin-guide.md) for implementation and handover responsibilities.
