# TRD-03: Documentation, News, and Recruitment

Status: built on branch `ARYA` · UI checked: 2026-12-23 · Baseline verified: 2026-12-22 (Vitest TC-04/TC-05/TC-06, tsc, next build, HTTP SSR smoke)
Code: `src/app/(public)/documentation/page.tsx`, `src/app/(public)/documentation/[id]/page.tsx`, `src/app/(public)/news/page.tsx`, `src/app/(public)/news/[slug]/page.tsx`, `src/app/(public)/agendas/page.tsx`, `src/app/(public)/join/page.tsx`, `src/lib/media/pipeline.ts`
Source: [PRD-03](../prd/03-documentation-news-and-recruitment.md)

## 1. Purpose and scope

This document defines the PostgreSQL schema, Sharp WebP image pipeline, automatic agenda archiving, and public APIs for documentation, news, agendas, and recruitment (PRD-03: FR-04, FR-05, FR-06, NFR-01, NFR-04, NFR-05, NFR-06).

Out of scope: CMS admin UI (TRD-05) and internal committee calendars.

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                                                            | PRD           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| F1  | Validate uploaded images (JPG/PNG/WebP magic bytes, <= 5 MB), convert to WebP, and require `altText` and `publicationConsent = true` for public display.| FR-04, NFR-06 |
| F2  | Paginate published `news` at 9 items per page (`publishDate DESC, contentId DESC`), serve article detail by slug, and archive `agenda` where `eventDateTime < NOW()`.  | FR-05         |
| F3  | Serve singleton `recruitment` and require a valid `formUrl` when `status = Open`.                                                                      | FR-06         |
| N1  | Render gallery images with `loading="lazy"` and explicit `width`/`height` dimensions to keep CLS <= 0.1.                                               | NFR-01        |
| N2  | Enforce required `altText` on every public image and full keyboard navigation (`Escape`, Arrow keys, focus trap) in the gallery lightbox.              | NFR-04        |
| N3  | Generate unique meta title, description, and Open Graph tags for each published news article slug.                                                     | NFR-05        |

## 4. Design

Home reads `getPublicAlbumsData` on the server alongside Home data. Use up to nine eligible covers. The decorative strip has one visible documentation link. Use the same media withdrawal rules as the album grid. No new API fields.

[Public design](../architecture/02-design-system-motion-3d.md) built on `ARYA` (2026-12-23). Visual approval is pending.

Album and article headers use compact artwork. Keep the modal above transformed thumbnails. Route keyboard arrows to photo selection, block background scrolling and restore focus on dismissal. Agenda links preserve scroll position and identify the current filter.

Reuse permitted media and original alt text in every crop. Keep GalleryLightbox keyboard behavior, stable news pagination, agenda boundaries and closed recruitment URL omission under the new navigation. Remove links to revoked media at the server.

```mermaid
flowchart LR
    U[Admin Upload] --> M["MediaPipeline (Magic Bytes <=5MB & Sharp WebP)"]
    M --> S[("Object Storage / Local Dev Disk")]
    M --> DB[("PostgreSQL: album / photo")]
    V[Visitor] --> API["Public Gallery / News / Agenda / Join API"]
    API --> DB
```

Key decisions:

- **Server-side Sharp WebP conversion.** Converting images during upload guarantees WebP delivery, stores dimensions to limit layout shifts, and reduces free-tier storage use. We rejected raw uploads because 5 MB originals degrade mobile LCP.
- **Split album list and detail endpoints.** `/api/v1/public/albums` returns album cover metadata and approved photo count, while `/api/v1/public/albums/:id` returns approved photos. We rejected returning all photos in one list response to protect mobile payload budgets.
- **Derived archive.** For Published agendas compare eventDateTime with a single request timestamp. Equality is upcoming. Never write Archived in a periodic job. This avoids disappearing events and makes rescheduling reversible.

## 5. Interfaces

Use the [HTTP contract and role matrix](../architecture/05-http-and-access.md) for envelopes, actions and permissions. The [catalog](../architecture/01-system-and-database.md) defines shared types, versions, locks and transaction boundaries.

| Item                                                             | Detail                                                                                                                                                                   |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Table `album` (owner: CMS)                                       | `albumId` (PK), `programId` (FK nullable), `activityName`, `activityDate` (DATE), `publishStatus` (`Draft`, `Published`), `updatedAt`, `updatedByAdminId` (FK).          |
| Table `photo` (owner: CMS)                                       | `photoId` (PK), `albumId` (FK, cascade), `assetId` (FK to a private media asset providing width and height), `caption`, `altText` (NOT NULL, nonblank on publish), `publicationConsent` (BOOL), `updatedAt`, `updatedByAdminId` (FK). |
| Table `news` (Content mixin, owner: CMS)                         | `contentId` (PK), `title`, `slug` (unique), `publishStatus`, `category`, `author`, `featuredImageId`, `featuredAlt` (optional in draft, required on publish), `body` (sanitized HTML), `publishDate` (DATE), `createdAt`, `updatedAt`, `updatedByAdminId` (FK). |
| Table `agenda` (Content mixin, owner: CMS)                       | `contentId` (PK), `title`, `slug` (unique), `publishStatus`, `divisionId` (FK), `eventDateTime` (TIMESTAMPTZ), `location`, `link` (nullable), `createdAt`, `updatedAt`, `updatedByAdminId` (FK). |
| Table `recruitment` (Singleton, owner: CMS)                      | `id` (PK), `status` (`Open`, `Closed`), `period`, `requirements`, `selectionFlow`, `formUrl` (nullable), `updatedAt`, `updatedByAdminId` (FK).                           |
| `GET /api/v1/public/albums` (owner: Public API)                  | Returns published albums that have >= 1 approved photo (`publicationConsent = true` and trimmed nonblank `altText` and eligible asset), with cover photo and photo count.                              |
| `GET /api/v1/public/albums/:id` (owner: Public API)              | Returns album metadata and all approved photos (`publicationConsent = true`, trimmed nonblank `altText` and eligible asset). Returns `404` if draft or 0 approved photos.                              |
| `GET /api/v1/public/news?page={n}` | Return items ordered by publishDate then contentId descending, with page, pageSize 9, totalItems and totalPages. Reject future publication dates on publish. |
| `GET /api/v1/public/news/:slug` (owner: Public API)              | Returns one published news article by slug. Returns `404` if missing or `Draft`.                                                                                         |
| `GET /api/v1/public/agendas?archived={bool}` (owner: Public API) | Returns upcoming (`eventDateTime >= NOW()`) or archived (`eventDateTime < NOW()`) published agendas.                                                                     |
| `GET /api/v1/public/recruitment` (owner: Public API)             | Returns `recruitment`. Omits `formUrl` when `status = Closed`.                                                                                                           |

Errors:

| Code                        | HTTP | Case                                                    |
| --------------------------- | ---- | ------------------------------------------------------- |
| `FILE_TOO_LARGE`            | 413  | Uploaded image exceeds 5 MB.                            |
| `INVALID_FILE_TYPE`         | 400  | File magic bytes do not match JPG, PNG, or WebP.        |
| `ALT_TEXT_REQUIRED`         | 400  | `altText` is empty or whitespace on publish.            |
| `RECRUITMENT_LINK_REQUIRED` | 400  | `status = Open` saved without a valid HTTPS `formUrl`.  |
| `ALBUM_NOT_FOUND`           | 404  | Album does not exist, is `Draft`, or has 0 valid photos.|
| `NEWS_NOT_FOUND`            | 404  | News slug does not exist or `publishStatus != Published`.|

Apply the same approved asset predicate to covers, linked programs, news, social metadata and `GET /api/v1/public/media/:id`. An album cover is its first eligible photo by photoId. Hide unapproved photos even when another approved photo permits album publication.

## 6. Failure modes and limits

| Case                                     | Behavior                                                                            |
| ---------------------------------------- | ----------------------------------------------------------------------------------- |
| Free-tier media storage approaches quota | Monitor usage. Compress WebP at quality 80 and resize max width to 1920 px.         |
| Album has 0 approved photos              | Hide the album from `/api/v1/public/albums` and return `404` on direct detail fetch.|
| Invalid page on news | Omitted or non-positive integer defaults to 1. Reject non-integers with 400. Beyond the last page return an empty list. |

## 7. Security and privacy

Apply the [operations rules](../architecture/06-operations.md) for fresh reads, consent, session controls, storage and incident handling.

Public endpoints are read-only. Recruitment stores no applicant personal data on DAKAURI servers (delegated to `INT-03`). Media uploads inspect real file magic bytes, strip EXIF GPS metadata during Sharp WebP conversion, and sanitize news HTML on the server (NFR-02).

## 8. Verification

Ran 2026-12-23 on ARYA. See [public browser evidence](../architecture/04-test-plan.md) for the build, integration checks, Chrome interactions and sampled Lighthouse routes. Earlier checks below remain historical.

Ran (2026-12-22): `npm run typecheck`, `npm run test` (TC-04, TC-05, TC-06 passed), `npm run build`, and SSR smoke checks (`/documentation`, `/news`, draft news `404`, `/agendas`, `/join`).

- Unit and Integration: Ran (`tests/acceptance.test.ts` passed: 5 MB + 1 byte rejected `413`, spoofed JPEG rejected `400`, PNG converted to WebP with revocation `404`, news 9+1 pagination, agendas upcoming/archived split, closed recruitment omits `formUrl`).
- Manual: Pending. Browser lightbox keyboard audit and WCAG 2.2 AA verification remain pending.

## 9. Open items

| #  | Item                                                                                              | Evidence | Check by | Who decides | Status |
| -- | ------------------------------------------------------------------------------------------------- | -------- | -------- | ----------- | ------ |
| 1 | Prove private staging, 5 MB image processing, 10 MB PDF delivery, revocation and cleanup on the candidate host. | assumed | Week 3 boundary test | Dev Team | open |
