# TRD-02: Programs and Impact Portfolio

Status: built on branch `ARYA` · UI checked: 2026-12-23 · Baseline verified: 2026-12-22 (Vitest TC-02/TC-03, tsc, next build, HTTP SSR smoke)
Code: `src/app/(public)/programs/page.tsx`, `src/app/(public)/programs/[slug]/page.tsx`, `src/app/api/v1/public/programs/route.ts`, `src/app/api/v1/public/programs/[slug]/route.ts`, `src/db/schema/programs.ts`
Source: [PRD-02](../prd/02-programs-and-impact-portfolio.md)

## 1. Purpose and scope

This document defines the PostgreSQL schema, validation rules, and public API for work programs, progress notes, and featured social impact metrics (PRD-02: FR-02, FR-03, NFR-01, NFR-05).

Out of scope: CMS write endpoints (TRD-05) and gallery photo storage (TRD-03).

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                                 | PRD          |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------ |
| F1  | Filter published programs by `divisionId`, `year`, `status`, and `isFeatured` synced with URL search params.                | FR-02, FR-03 |
| F2  | Return HTTP `404` when a public request targets a `Draft` or missing program slug.                                          | FR-02        |
| F3 | Check each metric source and revalidate featured publication on every program, image, album or metric change. Require problem, activities, a permitted image and three complete metrics. | FR-03 |
| N1  | Generate dynamic Open Graph metadata for each published program slug via `generateMetadata()`.                              | NFR-05       |
| N2  | Load program cards and detail images as lazy WebP with explicit dimensions to keep LCP <= 2.5 s and CLS <= 0.1.             | NFR-01       |

## 4. Design

[Public design](../architecture/02-design-system-motion-3d.md) built on `ARYA` (2026-12-23). Visual approval is pending.

Keep ProgramFilters in a GET form for the static path. When scripts run, update URL parameters without jumping to the top. Reuse the Home illustration mapping on details. Preserve the published cover separately from decorative art.

`ProgramCard` uses the program slug for known illustrations and the server-approved cover otherwise. The first three features use up to five views per illustration. Additional entries remain plain links.

Keep a stable link per program. Apply perspective to the inner visual layers and keep the hit area fixed. Restore the resting view on blur, pointer exit or reduced motion. Use permitted covers or text for unmapped programs. Check TC-02, TC-03 and TC-11.

Use the first three published Home features in API order for markers. Join figures to programs by ID. Keep the full featured list and URL filters outside the scene. Withdraw invalidated features from the next server response, including all associated markers.

```mermaid
flowchart LR
    V[Visitor] --> B["Next.js Program Pages (URL Query Filters)"]
    B --> C["Program Service & Public API"]
    C --> P[("PostgreSQL: program (Content fields)")]
    P --> CP[("progress_note 0..*")]
    P --> MD[("impact_metric 0..* while drafting")]
```

Key decisions:

- **Composition with cascade delete.** `progress_note` and `impact_metric` belong to one `program` (`ON DELETE CASCADE`). We rejected standalone metric tables because metrics have no meaning without a parent program.
- **Shared `Content` column mixin in Drizzle.** `program`, `news`, and `agenda` share reusable TypeScript column helpers (`title`, `slug`, `publishStatus`, timestamps, `updatedByAdminId`) for uniform CMS publishing. We rejected single-table inheritance due to sparse nullable columns.
- **Structured `problemStatement` and `activities` columns.** Stored explicitly on `program` rather than mixed into one `description` blob so featured portfolio pages (FR-03) render consistent visual hierarchy.

## 5. Interfaces

Use the [HTTP contract and role matrix](../architecture/05-http-and-access.md) for envelopes, actions and permissions. The [catalog](../architecture/01-system-and-database.md) defines shared types, versions, locks and transaction boundaries.

| Item                                                    | Detail                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Table `program` (Content mixin, owner: CMS)             | `contentId` (PK), `title`, `slug` (unique), `publishStatus` (`Draft`, `Published`), `divisionId` (FK), `year` (INT), `location`, `startDate`, `endDate` (nullable), `status` (`Planned`, `In Progress`, `Completed`), `isFeatured` (BOOL), `coverImageId`, `coverAlt` (both optional, paired), `description`, `problemStatement` (nullable), `activities` (nullable), `createdAt`, `updatedAt`, `updatedByAdminId` (FK). |
| Table `progress_note` (owner: CMS)                      | `noteId` (PK), `programId` (FK, cascade), `date` (DATE), `body` (TEXT), `updatedAt`, `updatedByAdminId` (FK).                                                                                                                                                                                                                                               |
| Table `impact_metric` (owner: CMS)                      | `metricId` (PK), `programId` (FK, cascade), `metricName`, `value` (NUMERIC), `unit`, `year` (INT), `dataSource` (TEXT NOT NULL), `updatedAt`, `updatedByAdminId` (FK).                                                                                                                                                                                     |
| `GET /api/v1/public/programs` (owner: Public API)       | Query params: `divisionId`, `year`, `status`, `isFeatured`. Always filters `publishStatus = 'Published'`.                                                                                                                                                                                                                                                   |
| `GET /api/v1/public/programs/:slug` (owner: Public API) | Returns program details, `progressNotes[]` (`date DESC`), `impactMetrics[]`, and linked published `albums[]` containing eligible photos only. Use permitted cover plus alt or an eligible linked photo.                                                                                                                                                                                                                                               |

Errors:

| Code                     | HTTP | Case                                                    |
| ------------------------ | ---- | ------------------------------------------------------- |
| `PROGRAM_NOT_FOUND`      | 404  | Slug does not exist or `publishStatus != 'Published'`.  |
| `METRIC_SOURCE_REQUIRED` | 400  | `dataSource` is empty or whitespace.                    |
| `INSUFFICIENT_METRICS`   | 400  | Publishing a featured program with < 3 valid metrics.   |
| `INVALID_QUERY_PARAM`    | 400  | Query parameter fails Zod enum or integer validation.   |

Combine filters with AND. Sort progress by date then noteId descending. Until the formula is approved, show individual sourced metrics ordered by program year, program ID descending and metric ID ascending. Include program, name, value, unit, year and source. No inferred totals.

## 6. Failure modes and limits

| Case                                  | Behavior                                                                            |
| ------------------------------------- | ----------------------------------------------------------------------------------- |
| Filter combination matches 0 programs | Return `200 OK` with empty items. Show "Tidak ada program yang cocok" and a reset control.  |
| Featured program has 0 progress notes | Render program details normally and omit the progress timeline section cleanly.     |
| Change would invalidate published featured program | Reject with 409 and preserve prior data. On consent withdrawal, revoke immediately and return incomplete work to Draft in the same transaction. |
| Required featured fields missing on publish | Return 400 with field errors. Permit incomplete private drafts. |

## 7. Security and privacy

Apply the [operations rules](../architecture/06-operations.md) for fresh reads, consent, session controls, storage and incident handling.

Public reads use typed filter validation and parameterized Drizzle queries. Enforce the same photo and album visibility checks as TRD-03. Exclude unpublished data from summaries, metadata and 3D pins.

## 8. Verification

Ran 2026-12-23 on ARYA. See [public browser evidence](../architecture/04-test-plan.md) for the build, integration checks, Chrome interactions and sampled Lighthouse routes. Earlier checks below remain historical.

Ran (2026-12-22): `npm run typecheck`, `npm run test` (TC-02, TC-03 passed), `npm run build`, and SSR checks (`/programs`, `/programs/php2d-2020-kampung-surupan`, draft slug `404`).

- Unit and Integration: Ran (`tests/acceptance.test.ts` passed: In Progress filter returns 2, draft slug returns `404`, featured program with < 3 metrics rejected with `400`).
- Manual: Pending. Browser visual audit and Open Graph preview verification remain pending.

## 9. Open items

| #  | Item                                                            | Evidence | Check by | Who decides   | Status |
| -- | --------------------------------------------------------------- | -------- | -------- | ------------- | ------ |
| 1 | Approve Home metric choice, units, year grouping and rules for overlapping beneficiaries. | assumed | Week 3 source review | Core Officers and program leads | open |
