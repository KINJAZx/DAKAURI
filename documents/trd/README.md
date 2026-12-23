# Technical Requirements Documents

Engineering reference for the UKM DAKAURI website (`Next.js 16`, `Tailwind CSS v4`, `PostgreSQL`, `Drizzle ORM`, `Motion`, `GSAP`, `Lenis`, and `React Three Fiber`). Product counterparts live in [`../prd/`](../prd/README.md) with the same numbers.

Use the [data catalog](../architecture/01-system-and-database.md), [HTTP and access contract](../architecture/05-http-and-access.md), [operations](../architecture/06-operations.md) and [test register](../architecture/04-test-plan.md).

For future public work, use [Architecture 02](../architecture/02-design-system-motion-3d.md). TRD-01 to TRD-04 document the public pages built on 2026-12-23. Acceptance is pending.

## Documents

| #  | Document                                                                         | Covers                                                                                                                         |
| -- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 01 | [Profile and organization](01-profile-and-organization.md)                       | `GET /api/v1/public/home`, `GET /api/v1/public/organization`, `Profile`, `Period`, `Division`, `Officer`, 3D hero & motion     |
| 02 | [Programs and impact portfolio](02-programs-and-impact-portfolio.md)             | `GET /api/v1/public/programs`, `Program` (`problemStatement`, `activities`), `ProgressNote`, `ImpactMetric`, draft `404` rule  |
| 03 | [Documentation, news, and recruitment](03-documentation-news-and-recruitment.md) | WebP media pipeline, `Album` & detail, `Photo`, `News` list & slug detail, auto-archived `Agenda`, singleton `Recruitment`     |
| 04 | [Partnership and inbox](04-partnership-and-inbox.md)                             | `POST /api/v1/public/messages`, `GET /api/v1/public/settings`, `InboxMessage`, `StatusHistory`, `EmailService`, anonymization  |
| 05 | [CMS and admin authentication](05-cms-and-admin-authentication.md)               | `Admin`, `AdminSession`, `PasswordResetToken`, 5-attempt lockout, RBAC checks, CMS write/upload/preview, fresh public reads  |

Standard template: [`../templates/TRD-TEMPLATE.md`](../templates/TRD-TEMPLATE.md).

## Adding a document

1. Write `NN-short-feature-name.md` with the next free number, using the sections below.
2. Fill the header: `Status` (proposed, built on branch, deployed), `Last verified` date, `Code`, `Source` (the matching PRD).
3. Fill all nine numbered sections. Write None for any empty section.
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
9. Open items with evidence, owner, check milestone and status.

Use an unnumbered appendix only when needed.

## Conventions

- **Status line.** Keep `proposed` until code lands. Change it to `built on branch <name>` or `deployed` after, with the date and commit it was checked against. Update it in the same commit as the code.
- **Short paragraphs.** Keep prose paragraphs under 300 characters. Put details in tables and diagrams.
- **Evidence.** Cite code paths or commands. Never claim a test passes without running it.
- **Fake data.** Use fake emails and IDs in examples. Do not include credentials, tokens, or real personal data.
- **Keep them current.** Update PRD, TRD, architecture and CHANGELOG together for behavior, endpoint, schema or status changes.
- **Audience.** Backend and frontend engineers. Do not include product or business framing.
