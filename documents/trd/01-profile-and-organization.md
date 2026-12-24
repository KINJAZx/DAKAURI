# TRD-01: Profile and Organization

Status: built on branch `ARYA` · UI checked: 2026-12-23 · Baseline verified: 2026-12-22 (Vitest TC-01, tsc, next build, HTTP SSR smoke)
Code: `src/app/(public)/page.tsx`, `src/app/(public)/about/page.tsx`, `src/app/api/v1/public/home/route.ts`, `src/app/api/v1/public/organization/route.ts`, `src/components/three/HeroVillageShell.tsx`, `src/components/three/HeroVillageCanvas.tsx`, `src/db/schema/organization.ts`
Source: [PRD-01](../prd/01-profile-and-organization.md)

## 1. Purpose and scope

This document defines the PostgreSQL schema, API routes, progressive 3D hero, and smooth motion rules for Home, About Us, and Management Structure (PRD-01: FR-01, FR-11, NFR-01, NFR-04, NFR-05, NFR-06).

Out of scope: CMS write endpoints (TRD-05), internal member databases, and multi-language routing.

## 2. How it works today

Code review (2026-12-23). Home uses a server-rendered WebP village, progressive WebGL, published program markers and grouped navigation. The public layout owns the smooth scroll provider.

## 3. Requirements

| ID  | Requirement                                                                                                                     | PRD            |
| --- | ------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| F1 | Collect profile, verified impact figures, zero to three newest published stories and the nearest upcoming published agenda. | FR-01 |
| F2  | Serve organization profile, divisions, available periods, and officers filtered by `periodId`.                                  | FR-01          |
| F3  | Remove `photo` from API responses when `photoConsent` is `false`.                                                               | FR-01, NFR-06  |
| F4  | Mount progressive 3D hero scene (`@react-three/fiber` v9) and Lenis + GSAP + Motion transitions with Pause toggle and fallback. | FR-11          |
| F5  | Answer questions about DAKAURI in a lazily loaded chat panel, from one public read of published content. | FR-12 (proposed) |
| N1  | Render SSR pages with lazy WebP and dynamic client-only 3D to keep LCP <= 2.5 s, CLS <= 0.1, payload <= 2 MB.               | NFR-01         |
| N2  | Output dynamic metadata, Open Graph tags, `sitemap.xml`, and `robots.txt` via Next.js Metadata API.                             | NFR-05         |
| N3 | Provide Indonesian UI and messages, two latest stable versions of major browsers, 360 to 1920 px, keyboard access and reduced motion. | NFR-04 |

## 4. Design

[Public design](../architecture/02-design-system-motion-3d.md) built on `ARYA` (2026-12-23). Visual approval is pending.

Use the village render on About. Render the full profile in HTML so its visibility never depends on an entrance animation. Keep period links and #struktur-pengurus clear of the sticky navigation.

`getPublicMilestones` returns the three newest published featured programs, oldest first, for the history frames.

`Crew.tsx` groups officers and team photos by `divisionId`. `boardSeats` in `src/lib/crew.ts` turns BPH officers and photos into one seat per position.

People with the same position share a seat. So do numbered positions such as "Sekretaris 1" and "Sekretaris 2", until one of them has its own photo.

Use one live village scene behind the controls and a matching poster. Follow the [3D study](../architecture/dakauri-3d.html) for camera changes and the reflection. Use the matching angle posters for reflection and fallback. The runtime still uses the progressive client boundary.

The hero uses the profile slogan up to 40 characters. Longer slogans move to the closing action so the SRS heading fits. See `src/components/home/HomeMotion.tsx` for scroll cleanup and `public/3d` for the Blender exports.

Scope the [color variables](../architecture/dakauri-colors.html) to the public wrapper. Use the flat colour fields in Architecture 02 section 9. Check contrast at the brightest point behind each label and keep the admin theme unchanged.

Keep the slogan and village poster visible in server HTML. The public layout owns the header and footer. Bind the live village to the same program IDs as the fallback links. Keep one renderer and release it on route exit.

```mermaid
flowchart LR
    V[Visitor Browser] --> B["Next.js App Router (SSR)"]
    B --> M["Progressive Client Island (Motion / GSAP / R3F 3D)"]
    B --> C["Organization Service & Public API"]
    C --> E1[("PostgreSQL: profile / division")]
    C --> E2[("PostgreSQL: period / officer")]
    C --> E3[("PostgreSQL: program / news / agenda")]
```

Key decisions:

- **Server-side photo consent filter.** A shared photo filter runs on the server before JSON serialization so unconsented URLs never reach the browser. We rejected client-side CSS hiding because URLs remain exposed in responses.
- **Single active period.** Lock the selection and verify the target before switching. Roll back on a missing target. Independent toggles can lose the previous selection.
- **SSR-first hero with progressive 3D.** Hero copy and a static poster render in SSR for LCP <= 2.5 s. `@react-three/fiber` loads via `next/dynamic({ ssr: false })` only when WebGL works and reduced motion is off. We rejected eager 3D hydration because it blocks mobile paint.

Home SSR and the public route share `getPublicHomeData` in `src/lib/services/publicData.ts`. Preserve the service order. The display limits for markers and figures apply in the view only.

### Chatbot Tanya Daka

`Assistant.tsx` adds the button to the public layout. The panel, its styles and its data load on the first press.

`src/lib/assistant/` matches words, short forms and typing errors to twelve topics, a program or a division. It has three outcomes: answer, ask back or refuse.

- An unknown word without "DAKAURI" in the question makes it ask back, so "nomor telepon PLN" never returns the DAKAURI contact.
- It remembers the last program or topic for short follow-ups such as "di mana lokasinya?".
- The chat stays while the visitor moves between pages. A reload or "Mulai dari awal" clears it.
- Officer names are never answered. The reply links to `/about`, where portrait and period rules apply.

## 5. Interfaces

Use the [HTTP contract and role matrix](../architecture/05-http-and-access.md) for envelopes, actions and permissions. The [catalog](../architecture/01-system-and-database.md) defines shared types, versions, locks and transaction boundaries.

| Item                                                                | Detail                                                                                                                                             |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Table `profile` (Singleton, owner: CMS)                             | `id` (PK), `organizationName`, `slogan`, `history`, `vision`, `mission` (JSONB array >= 1), `values` (JSONB array of 5), `updatedAt`, `updatedByAdminId` (FK). |
| Table `period` (owner: CMS)                                         | `periodId` (PK), `startYear` (INT), `endYear` (INT), `isActive` (BOOL, partial unique index where `true`), `updatedAt`, `updatedByAdminId` (FK).   |
| Table `division` (owner: CMS)                                       | `divisionId` (PK), `name`, `description`, `displayOrder` (INT), `updatedAt`, `updatedByAdminId` (FK).                                              |
| Table `officer` (owner: CMS)                                        | `officerId` (PK), `periodId` (FK), `divisionId` (FK), `name`, `position`, `photoId` and `photoAlt` (optional), `photoConsent` (BOOL, default false), `updatedAt`, `updatedByAdminId` (FK). |
| Table `team_photo` (owner: CMS) | `teamPhotoId` (PK), `periodId`, `divisionId` and `photoId` (FKs), `position` (empty for a whole division), `photoAlt`, `photoConsent` (default false), `isCutout`, `widthPct`, `offsetX`, `offsetY`, `version`. |
| `GET /api/v1/public/home` | Read current profile, published featuredPrograms by year then contentId descending, sourced impactSummary, latestNews ordered by publishDate and contentId descending, and the first future or current published agenda by eventDateTime then contentId. |
| `GET /api/v1/public/organization?periodId={id}` (owner: Public API) | Defaults to active period when `periodId` is omitted. Returns `profile`, `divisions[]`, `availablePeriods[]`, `selectedPeriodId`, `officers[]` and `teamPhotos[]` with consent filter. |
| `GET /api/v1/public/assistant` | No input. Returns `about`, `divisions[]`, `programs[]`, `agendas[]` (5), `news[]` (3), `albums[]` (6), `recruitment` and `contact`. Omits drafts, officers, sample text, form URL and WhatsApp number. |

Errors:

| Code               | HTTP | Case                                 |
| ------------------ | ---- | ------------------------------------ |
| `PERIOD_NOT_FOUND` | 404  | Requested `periodId` does not exist. |
| `INTERNAL_ERROR`   | 500  | PostgreSQL read failure.             |

## 6. Failure modes and limits

| Case                                        | Behavior                                                                                  |
| ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| No published news or upcoming agenda | Return latestNews as an empty list and upcomingAgenda as null. Show an Indonesian empty state. |
| No active period | Use highest startYear then highest periodId and log a warning. If no period exists, return selectedPeriodId null and empty officers. |
| WebGL unsupported or context lost           | Catch error in `ThreeErrorBoundary` and display the static village poster fallback.   |
| `prefers-reduced-motion: reduce` active     | Disable Lenis smooth wheel, GSAP scrub, and R3F loop; show crisp static composition.      |
| Chatbot data cannot load | Say so in the chat and offer the same question again. The next question retries the request. |

## 7. Security and privacy

Apply the [operations rules](../architecture/06-operations.md) for fresh reads, consent, session controls, storage and incident handling.

Public endpoints are read-only and need no authentication. The API returns an officer `photo` or a team photo only with photoConsent, nonblank photoAlt and a permitted media asset. Omit photo fields otherwise. Do not expose storage identifiers.

Home, detail pages, metadata, social cards and sitemaps share publication and consent checks. Each canvas loads in a Client Component with ThreeErrorBoundary, automatic offscreen suspension and static fallback.

Coarse pointer devices load it on first touch. Keep the static path available when the 3D brief is deferred.

## 8. Verification

Ran 2026-12-23 on ARYA. See [public browser evidence](../architecture/04-test-plan.md) for the build, integration checks, Chrome interactions and sampled Lighthouse routes. Earlier checks below remain historical.

Ran (2026-12-22): `npm run typecheck`, `npm run test` (TC-01 passed on local PostgreSQL 14.20), `npm run build`, and SSR HTTP smoke checks for `/`, `/about`, `/sitemap.xml`, `/robots.txt`.

- Integration: Ran (`tests/acceptance.test.ts` TC-01 passed: 3 newest news, period filter, `photoConsent = false` photo omission, invalid period `404`).
- Manual coverage remains pending for the full browser matrix, accessibility review and SUS.

## 9. Open items

| #  | Item                                                                   | Evidence | Check by | Who decides              | Status |
| -- | ---------------------------------------------------------------------- | -------- | -------- | ------------------------ | ------ |
| 1 | Use the production selection in TRD-05 item 1. | assumed | Week 3 hosting review | Dev Team and Core Officers | open |
| 2  | Get BKAL UPJ approval for the logo, color palette, and domain.         | assumed  | Week 3   | BKAL UPJ                 | open   |
