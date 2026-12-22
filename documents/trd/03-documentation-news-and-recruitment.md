# TRD-03: Documentation, News, and Recruitment

Status: proposed · Last verified: 2026-12-22 (UKM DAKAURI Website SRS v2.0) Code: `src/pages/documentation`, `src/pages/news`, `src/pages/agendas`, `src/pages/join`, `src/services/mediaPipeline` (planned) Source: PRD `../prd/03-documentation-news-and-recruitment.md`

## 1. Purpose and scope

This document defines the data model, image compression pipeline, automatic agenda archiving, and public APIs for photo documentation, news, agendas, and recruitment (PRD-03: FR-04, FR-05, FR-06, NFR-01, NFR-04, NFR-06). Out of scope: CMS admin UI (covered in TRD-05) and internal committee calendars.

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                                                             | PRD    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| F1  | Validate uploaded images (JPG/PNG/WebP, $\le 5\text{ MB}$), convert to WebP, and require `altText` and `publicationConsent = true` for public display.  | FR-04  |
| F2  | Paginate published `News` at 9 items per page (`publishDate DESC`) and archive `Agenda` rows where `eventDateTime < NOW()`.                             | FR-05  |
| F3  | Serve singleton `Recruitment` and require a valid `formUrl` when `status = Open`.                                                                       | FR-06  |
| N1  | Render gallery images with `loading="lazy"` and explicit dimensions to keep CLS $\le 0.1$.                                                              | NFR-01 |

## 4. Design

```mermaid
flowchart LR
    U[Admin Upload] --> M[MediaPipeline: Validate <=5MB & Convert WebP]
    M --> S[(Object Storage)]
    M --> DB[(Album / Photo DB)]
    V[Visitor] --> API[Public Gallery / News / Agenda API]
    API --> DB
```

Key decisions:

- **Server-side WebP conversion.** Converting images during upload ensures WebP delivery and lowers free-tier storage use. We rejected raw file storage because 5 MB uploads hurt mobile LCP.
- **Query-time and scheduled agenda archiving.** Checking `eventDateTime < NOW()` moves past agendas to Archive immediately even if a cron job is delayed. We rejected manual status toggling by editors.

## 5. Interfaces

| Item                                                             | Detail                                                                                                                                |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Table `Album` (owner: CMS)                                       | `albumId` (PK), `programId` (FK nullable), `activityName`, `activityDate` (DATE), `publishStatus`.                                    |
| Table `Photo` (owner: CMS)                                       | `photoId` (PK), `albumId` (FK, cascade), `filePath` (WebP path), `caption`, `altText` (NOT NULL), `publicationConsent` (BOOL).        |
| Table `News` (extends `Content`, owner: CMS)                     | Inherited `Content` fields + `category`, `author`, `featuredImage`, `body`, `publishDate` (DATE).                                     |
| Table `Agenda` (extends `Content`, owner: CMS)                   | Inherited `Content` fields + `divisionId` (FK), `eventDateTime` (TIMESTAMP), `location`, `link` (nullable).                           |
| Table `Recruitment` (Singleton, owner: CMS)                      | `status` (`Open`, `Closed`), `period`, `requirements`, `selectionFlow`, `formUrl` (nullable).                                         |
| `GET /api/v1/public/albums` (owner: Public API)                  | Returns published albums with only photos where `publicationConsent = true` and `altText <> ''`.                                      |
| `GET /api/v1/public/news?page={n}` (owner: Public API)           | Returns 9 published articles per page (`publishDate DESC`) plus total pages metadata.                                                 |
| `GET /api/v1/public/agendas?archived={bool}` (owner: Public API) | Returns upcoming (`false`) or archived (`true`) published agendas.                                                                    |
| `GET /api/v1/public/recruitment` (owner: Public API)             | Returns `Recruitment`. Omits `formUrl` when `status = Closed`.                                                                        |

Errors:

| Code                        | HTTP | Case                                               |
| --------------------------- | ---- | -------------------------------------------------- |
| `FILE_TOO_LARGE`            | 413  | Uploaded image exceeds $5\text{ MB}$.              |
| `INVALID_FILE_TYPE`         | 400  | File MIME type is not JPG, PNG, or WebP.           |
| `ALT_TEXT_REQUIRED`         | 400  | `altText` is empty on publish.                     |
| `RECRUITMENT_LINK_REQUIRED` | 400  | `status = Open` saved without a valid `formUrl`.   |

## 6. Failure modes and limits

| Case                                     | Behavior                                                                                  |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| Free-tier media storage approaches quota | Monitor usage. Compress WebP at quality 80 and resize width to max $1920\text{ px}$.      |
| Album has 0 approved photos              | Hide the empty album from the public gallery list.                                        |

## 7. Security and privacy

Public endpoints are read-only. Recruitment stores no applicant personal data on DAKAURI servers (it delegates collection to INT-03). Media uploads validate real file magic bytes, not only file extensions, to block malicious payloads (NFR-02).

## 8. Verification

- Unit: Not run yet. Planned: test image size and MIME validation, WebP conversion, and recruitment link guard.
- Integration: Not run yet. Planned: confirm 10 news items paginate as 9 + 1, a past agenda moves to archive, and a $7\text{ MB}$ upload fails (TC-04, TC-05, TC-06).
- Manual: Not run yet. Planned: lightbox keyboard navigation and WCAG 2.2 AA contrast and alt-text check.

## 9. Open items

| \#  | Item                                                                                                   | Evidence | Check by | Who decides | Status |
| --- | ------------------------------------------------------------------------------------------------------ | -------- | -------- | ----------- | ------ |
| 1   | Select free-tier object or media storage provider (for example, Cloudinary, Cloudflare R2, or Supabase Storage). | assumed  | Week 3   | Dev Team    | open   |
