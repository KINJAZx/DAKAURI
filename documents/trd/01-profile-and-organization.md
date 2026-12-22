# TRD-01: Profile and Organization

Status: proposed · Last verified: 2026-12-22 (UKM DAKAURI Website SRS v2.0) Code: `src/pages/index`, `src/pages/about`, `src/controllers/organizationController`, `src/models/organization` (planned) Source: PRD `../prd/01-profile-and-organization.md`

## 1. Purpose and scope

This document defines the data model, controller logic, and public read interfaces for the Home page, About Us page, and Management Structure (PRD-01: FR-01, NFR-01, NFR-04, NFR-05, NFR-06). Out of scope: CMS write endpoints (covered in TRD-05) and internal member databases.

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                               | PRD    |
| --- | ------------------------------------------------------------------------------------------------------------------------- | ------ |
| F1  | Collect profile, impact summary, 3 newest published news items, and next upcoming agenda for the Home page.               | FR-01  |
| F2  | Serve organization profile, divisions, available periods, and officers filtered by `periodId`.                            | FR-01  |
| F3  | Remove `photo` from API responses when `photoConsent` is `false`.                                                         | FR-01  |
| N1  | Render pages with SSR/ISR, WebP images, and lazy loading to keep LCP $\le 2.5\text{ s}$ and payload $\le 2\text{ MB}$.   | NFR-01 |
| N2  | Output meta tags, Open Graph tags, `sitemap.xml`, and `robots.txt`.                                                       | NFR-05 |

## 4. Design

```mermaid
flowchart LR
    V[Visitor Browser] --> B[Boundary: Home / About Pages]
    B --> C[Control: OrganizationController]
    C --> E1[(Entity: Profile / Division)]
    C --> E2[(Entity: Period / Officer)]
    C --> E3[(Entity: Program / News / Agenda)]
```

Key decisions:

- **Server-side photo consent filter.** `Officer.getDisplayPhoto()` runs in the control layer before serialization. Unconsented image URLs never reach the browser. We rejected client-side CSS hiding because URLs stay visible in network responses.
- **Single active period rule.** `Period.activate()` clears `isActive` on all other rows in one database transaction. We rejected manual toggling to prevent multiple active periods.

## 5. Interfaces

| Item                                                                | Detail                                                                                                                    |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Table `Profile` (Singleton, owner: CMS)                             | `id` (PK), `organizationName`, `slogan`, `history`, `vision`, `mission` (JSON array $\ge 1$), `values` (JSON array of 5). |
| Table `Period` (owner: CMS)                                         | `periodId` (PK), `startYear` (INT), `endYear` (INT), `isActive` (BOOL).                                                   |
| Table `Division` (owner: CMS)                                       | `divisionId` (PK), `name`, `description`.                                                                                 |
| Table `Officer` (owner: CMS)                                        | `officerId` (PK), `periodId` (FK), `divisionId` (FK), `name`, `position`, `photo` (nullable), `photoConsent` (BOOL).      |
| `GET /api/v1/public/home` (owner: Public API)                       | Returns `profile`, `impactSummary`, `latestNews` (max 3, `publishStatus = Published`), `upcomingAgenda` (max 1).          |
| `GET /api/v1/public/organization?periodId={id}` (owner: Public API) | Uses the active period when `periodId` is omitted. Returns `profile`, `divisions[]`, `availablePeriods[]`, `officers[]`.  |

Errors:

| Code               | HTTP | Case                                 |
| ------------------ | ---- | ------------------------------------ |
| `PERIOD_NOT_FOUND` | 404  | Requested `periodId` does not exist. |
| `INTERNAL_ERROR`   | 500  | Database read failure.               |

## 6. Failure modes and limits

| Case                                        | Behavior                                                                      |
| ------------------------------------------- | ----------------------------------------------------------------------------- |
| No published news or upcoming agenda exists | Return empty arrays. The UI shows an empty-state message without crashing.    |
| No active period is set                     | Use the period with the highest `startYear` and log a warning.                |
| Large officer photo uploaded                | Handled by the TRD-03/05 media pipeline ($\le 5\text{ MB}$, WebP conversion). |

## 7. Security and privacy

Public endpoints are read-only and need no authentication. These routes collect no visitor personal data. The CMS database stores officer personal data (`name`, `position`, `photo`). The API returns `photo` only when `photoConsent = true`.

## 8. Verification

- Unit: Not run yet. Planned: test `getDisplayPhoto()` with `photoConsent = true` and `false`, and test the `Period.activate()` transaction.
- Integration: Not run yet. Planned: confirm `GET /api/v1/public/home` returns max 3 published news items and `GET /api/v1/public/organization` filters by period (TC-01).
- Manual: Not run yet. Planned: Lighthouse audit (Performance $\ge 80$, Accessibility $\ge 90$, SEO $\ge 90$) and WhatsApp link preview check.

## 9. Open items

| \#  | Item                                                                   | Evidence | Check by | Who decides              | Status |
| --- | ---------------------------------------------------------------------- | -------- | -------- | ------------------------ | ------ |
| 1   | Select web framework, headless or integrated CMS, and free-tier host.  | assumed  | Week 3   | Dev Team & Core Officers | open   |
| 2   | Get BKAL UPJ approval for the logo, color palette, and domain.         | assumed  | Week 3   | BKAL UPJ                 | open   |
