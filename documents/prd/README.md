# Product Requirements Documents

A PRD states what we build, who it serves, and how we measure success. It stays free of technical implementation. Technical design lives in the TRD (`../trd/`). Same numbering applies: PRD-NN pairs with TRD-NN.

## Documents

| # | PRD | TRD | Feature |
| --- | --- | --- | --- |
| 01 | [Profile and organization](01-profile-and-organization.md) | [TRD-01](../trd/01-profile-and-organization.md) | Public Home, About Us, divisions, and management structure by period |
| 02 | [Programs and impact portfolio](02-programs-and-impact-portfolio.md) | [TRD-02](../trd/02-programs-and-impact-portfolio.md) | Work programs with progress notes and featured impact metrics |
| 03 | [Documentation, news, and recruitment](03-documentation-news-and-recruitment.md) | [TRD-03](../trd/03-documentation-news-and-recruitment.md) | Photo albums, news, auto-archived agendas, and recruitment status |
| 04 | [Partnership and inbox](04-partnership-and-inbox.md) | [TRD-04](../trd/04-partnership-and-inbox.md) | Partnership form, WhatsApp link, company profile PDF, and admin inbox |
| 05 | [CMS and admin authentication](05-cms-and-admin-authentication.md) | [TRD-05](../trd/05-cms-and-admin-authentication.md) | No-code CMS panel, login lockout, password recovery, and roles |

Standard template: [`../templates/PRD-TEMPLATE.md`](../templates/PRD-TEMPLATE.md).

## Adding a document

1. Write `NN-short-feature-name.md` with the next free number, using the sections below.
2. Fill the header block, then fill every section. Write "None" instead of deleting a section.
3. Add a row to the table above.
4. Once approved, write the matching TRD and link both documents to each other.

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
10. Scope and delivery
11. Decisions: what was chosen, why, and what was rejected
12. Open questions and assumptions, each with who decides

## Conventions

- **Header.** `Status: draft | approved | in build | shipped · Last updated`, then `Owner`, `Source`, and `Related`.
- **Short paragraphs.** Keep prose paragraphs under 300 characters. Put details in tables.
- **Plain words.** State what happens and who does it. Name each screen, button, or status exactly as it appears.
- **Requirement IDs.** `FR-n` and `NFR-n` are permanent and never renumbered. The TRD cites them.
- **Priority.** Mark unconfirmed priorities as "(proposed)".
- **Open questions.** Every question names who decides it.
- **No personal data.** Do not include real emails, names, or photos of people. Describe screens in words.
- **Same commit.** When behavior changes, update the PRD, the TRD, and related project docs in the same commit.
