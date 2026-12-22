# Technical Requirements Documents

Engineering reference for the UKM DAKAURI website (`frontend`, `backend`, and `database` layers). Each document covers one feature: what it must do, how it is built, how it fails, and what is still open. Product counterparts live in [`../prd/`](../prd/README.md) with the same numbers.

## Documents

| #   | Document                                                                         | Covers                                                                                                                         |
| --- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 01  | [Profile and organization](01-profile-and-organization.md)                       | `GET /api/v1/public/home`, `GET /api/v1/public/organization`, `Profile`, `Period`, `Division`, `Officer`, photo consent filter |
| 02  | [Programs and impact portfolio](02-programs-and-impact-portfolio.md)             | `GET /api/v1/public/programs`, `Program`, `ProgressNote`, `ImpactMetric`, draft `404` rule, metric source validation           |
| 03  | [Documentation, news, and recruitment](03-documentation-news-and-recruitment.md) | WebP media pipeline, `Album`, `Photo`, `News` pagination, auto-archived `Agenda`, singleton `Recruitment`                      |
| 04  | [Partnership and inbox](04-partnership-and-inbox.md)                             | `POST /api/v1/public/messages`, `InboxMessage`, `StatusHistory`, `EmailService` fallback, rate limit, 12-month anonymization   |
| 05  | [CMS and admin authentication](05-cms-and-admin-authentication.md)               | `Admin` auth, 5-attempt lockout, RBAC middleware, CMS write endpoints, cache revalidation                                      |

Standard template: [`../templates/TRD-TEMPLATE.md`](../templates/TRD-TEMPLATE.md).

## Adding a document

1. Write `NN-short-feature-name.md` with the next free number, using the sections below.
2. Fill the header: `Status` (proposed, built on branch, deployed), `Last verified` date, `Code`, `Source` (the matching PRD).
3. Fill every required section; sections 1 and 3 to 9 are required.
4. Add a row to the table above.

## Template

Every document follows the same sections, adapted from [arc42](https://arc42.org):

1. Purpose and scope, including what is out of scope
2. How it works today, or "None" for a new feature
3. Requirements: `F1..` and `N1..` as a table, each mapped to a PRD ID
4. Design: a Mermaid diagram, then key decisions with the rejected alternative
5. Interfaces: tables, endpoints, errors
6. Failure modes and limits
7. Security and privacy
8. Verification: state what ran and what did not
9. Open items, each with who decides
10. Appendix, only when needed

## Conventions

- **Status line.** Keep `proposed` until code lands. Change it to `built on branch <name>` or `deployed` after, with the date and commit it was checked against. Update it in the same commit as the code.
- **Short paragraphs.** Keep prose paragraphs under 300 characters. Put details in tables and diagrams.
- **Evidence.** Cite code paths or commands. Never claim a test passes without running it.
- **Fake data.** Use fake emails and IDs in examples. Do not include credentials, tokens, or real personal data.
- **Keep them current.** When behavior changes, update its TRD, its PRD, and related project docs in the same commit.
- **Audience.** Backend and frontend engineers. Do not include product or business framing.
