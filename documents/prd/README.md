# Product Requirements Documents

A PRD states what we build, who it serves, and how we measure success. It stays free of technical implementation. Technical design lives in the TRD (`../trd/`) and architecture specs (`../architecture/`). Same numbering applies: PRD-NN pairs with TRD-NN.

See the [public design brief](../architecture/02-design-system-motion-3d.md) for the 2026-12-23 implementation on ARYA. Keep the original SRS priorities and record identity approval separately.

## Documents

| #  | PRD                                                                     | TRD                                                                 | Feature                                                                           |
| -- | ----------------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 01 | [Profile and organization](01-profile-and-organization.md)              | [TRD-01](../trd/01-profile-and-organization.md)                     | Public Home, About Us, divisions, structure by period, motion and 3D experience   |
| 02 | [Programs and impact portfolio](02-programs-and-impact-portfolio.md)    | [TRD-02](../trd/02-programs-and-impact-portfolio.md)                | Work programs with progress notes and featured impact metrics                     |
| 03 | [Documentation, news, and recruitment](03-documentation-news-and-recruitment.md) | [TRD-03](../trd/03-documentation-news-and-recruitment.md) | Photo albums, news, auto-archived agendas, and recruitment status                 |
| 04 | [Partnership and inbox](04-partnership-and-inbox.md)                    | [TRD-04](../trd/04-partnership-and-inbox.md)                        | Partnership form, WhatsApp link, company profile PDF, and admin inbox             |
| 05 | [CMS and admin authentication](05-cms-and-admin-authentication.md)      | [TRD-05](../trd/05-cms-and-admin-authentication.md)                 | Built-in no-code CMS panel, login lockout, password recovery, and roles           |

Standard template: [`../templates/PRD-TEMPLATE.md`](../templates/PRD-TEMPLATE.md).

## Adding a document

1. Write `NN-short-feature-name.md` with the next free number, using the sections below.
2. Fill the header block, then fill every section. Write "None" instead of deleting a section.
3. Add a row to the table above.
4. Link the draft PRD to its proposed TRD. Review both with Core Officers before recording approval.

## Template

1. Overview: what this feature is and who it serves
2. Problem: what fails today, with numbers when available
3. Goals and non-goals, as a table; every non-goal is a Won't
4. Users: who, what they do, and what they need
5. Current and expected behavior, with user journeys
6. User stories
7. Requirements: functional `FR-n` and non-functional `NFR-n`, each with a priority (Must, Should, Could, Won't) and an acceptance criterion
8. Constraints and assumptions
9. Success metrics: today, target, and how measured
10. Scope and delivery, with dependencies and proposed increment. Keep exclusions in section 3.
11. Decisions: what was chosen, why, and what was rejected
12. Open questions with evidence, decision owner, check milestone and status.

## Conventions

- **Header.** `Status: draft | approved | in build | shipped · Last updated`, then `Owner`, `Source`, and `Related` on separate lines.
- **Short paragraphs.** Keep prose paragraphs under 300 characters. Put details in tables.
- **Plain words.** State what happens and who does it. Name each screen, button, or status exactly as it appears.
- **Requirement IDs.** `FR-n` and `NFR-n` are permanent and never renumbered. New IDs go at the end.
- **Priority.** Mark unconfirmed priorities as "(proposed)".
- **Open questions.** Each row records evidence, owner, check milestone and status. Mark unverified decisions assumed.
- **No personal data.** Do not include real emails, names, or photos of people. Describe screens in words.
- **Same commit.** Update both paired documents, architecture and CHANGELOG together for changes to behavior, endpoints, schema or status.

See the [SRS crosswalk](../README.md) for priorities and [acceptance plan](../architecture/04-test-plan.md) for required evidence.
