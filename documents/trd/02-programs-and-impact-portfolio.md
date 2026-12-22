# TRD-02: Programs and Impact Portfolio

Status: proposed · Last verified: 2026-12-22 (UKM DAKAURI Website SRS v2.0) Code: `src/pages/programs`, `src/controllers/programController`, `src/models/program` (planned) Source: PRD `../prd/02-programs-and-impact-portfolio.md`

## 1. Purpose and scope

This document defines the database schema, validation rules, and public API for work programs, progress notes, and featured social impact metrics (PRD-02: FR-02, FR-03, NFR-01, NFR-05). Out of scope: CMS write endpoints (covered in TRD-05) and gallery photo storage (covered in TRD-03).

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                                     | PRD          |
| --- | ------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| F1  | Filter published programs by `divisionId`, `year`, `status`, and `isFeatured`.                                                  | FR-02, FR-03 |
| F2  | Return HTTP `404` when a public request targets a `Draft` program slug.                                                         | FR-02        |
| F3  | Reject any `ImpactMetric` without `dataSource` and block publishing `isFeatured = true` programs with fewer than 3 metrics.     | FR-03        |
| N1  | Generate dynamic Open Graph metadata for each program slug.                                                                     | NFR-05       |

## 4. Design

```mermaid
flowchart LR
    V[Visitor] --> B[Boundary: Program Pages]
    B --> C[Control: ProgramController]
    C --> P[(Entity: Program extends Content)]
    P --> CP[(ProgressNote 0..*)]
    P --> MD[(ImpactMetric 1..*)]
```

Key decisions:

- **Composition with cascade delete.** `ProgressNote` and `ImpactMetric` belong to one `Program` (`ON DELETE CASCADE`). We rejected standalone metric tables because metrics have no meaning without a parent program.
- **Inheritance from abstract `Content`.** `Program` shares `title`, `slug`, `publishStatus`, timestamps, and `updatedByAdminId` with `News` and `Agenda` for uniform CMS publishing. We rejected duplicate publishing logic per entity.

## 5. Interfaces

| Item                                                    | Detail                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Table `Program` (extends `Content`, owner: CMS)         | `contentId` (PK), `title`, `slug` (unique), `publishStatus` (`Draft`, `Published`, `Archived`), `divisionId` (FK), `year`, `location`, `startDate`, `endDate` (nullable), `status` (`Planned`, `In Progress`, `Completed`), `isFeatured` (BOOL), `description`, `createdAt`, `updatedAt`, `updatedByAdminId` (FK).          |
| Table `ProgressNote` (owner: CMS)                       | `noteId` (PK), `programId` (FK, cascade), `date` (DATE), `body` (TEXT).                                                                                                                                                                                                                                                   |
| Table `ImpactMetric` (owner: CMS)                       | `metricId` (PK), `programId` (FK, cascade), `metricName`, `value` (DECIMAL), `unit`, `year`, `dataSource` (NOT NULL).                                                                                                                                                                                                     |
| `GET /api/v1/public/programs` (owner: Public API)       | Query params: `divisionId`, `year`, `status`, `isFeatured`. Always filters `publishStatus = 'Published'`.                                                                                                                                                                                                                 |
| `GET /api/v1/public/programs/:slug` (owner: Public API) | Returns program details, `progressNotes[]` (`date DESC`), `impactMetrics[]`, and linked `albums[]`.                                                                                                                                                                                                                       |

Errors:

| Code                     | HTTP | Case                                                    |
| ------------------------ | ---- | ------------------------------------------------------- |
| `PROGRAM_NOT_FOUND`      | 404  | Slug does not exist or `publishStatus != 'Published'`.  |
| `METRIC_SOURCE_REQUIRED` | 400  | `dataSource` is empty or whitespace.                    |
| `INSUFFICIENT_METRICS`   | 400  | Publishing a featured program with $< 3$ valid metrics. |

## 6. Failure modes and limits

| Case                                  | Behavior                                                                            |
| ------------------------------------- | ----------------------------------------------------------------------------------- |
| Filter combination matches 0 programs | Return `200 OK` with an empty array. The UI shows "No matching programs".           |
| Featured program has 0 progress notes | Render program details normally and hide or collapse the progress timeline section. |

## 7. Security and privacy

Public routes are read-only and expose no personal data. The system must validate query parameters (`divisionId`, `year`, `status`) against allowed types and enums to prevent SQL injection (NFR-02).

## 8. Verification

- Unit: Not run yet. Planned: test `validateSource()` and the minimum-3-metrics guard for featured programs.
- Integration: Not run yet. Planned: confirm the `In Progress` filter returns 2 of 5 programs and a draft slug returns `404` (TC-02, TC-03).
- Manual: Not run yet. Planned: inspect the portfolio page with 3 initial featured programs.

## 9. Open items

| \#  | Item                                                                    | Evidence | Check by | Who decides   | Status |
| --- | ----------------------------------------------------------------------- | -------- | -------- | ------------- | ------ |
| 1   | Confirm the exact formula for Home page impact summary numbers.         | assumed  | Week 3   | Core Officers | open   |
