# Architecture 03: Architectural Decision Records (ADRs)

Status: proposed · Last updated: 2026-12-23

## ADR-001: Next.js 16 (App Router) and Tailwind CSS v4

- **Status:** Proposed for implementation
- **Decision:** Build the frontend, public API, auth endpoints, and admin CMS in one Next.js 16.5 App Router codebase using React 19, TypeScript, and Tailwind CSS v4 (`@theme` CSS-first configuration).
- **Why.** One deployment reduces operating overhead. Fresh server reads target visibility within five minutes. Test host quotas, LCP and SEO before release.
- **Alternatives rejected:** A separate frontend and backend would add deployment work. Laravel with Filament falls outside the selected Next.js stack.

## ADR-002: PostgreSQL with Drizzle ORM and Built-In No-Code CMS

- **Status:** Proposed for implementation
- **Decision:** Use PostgreSQL with Drizzle ORM (`drizzle-orm`, `postgres`, `drizzle-kit`) and a custom built-in no-code CMS under `/admin`.
- **Why.** Direct control over consent, sessions, validation, role checks and retention supports the SRS workflows in one application.
- **Alternatives rejected:**
  - **Payload CMS v3.** A separate CMS model would duplicate the proposed application-specific permissions and validation work.
  - **Prisma ORM.** The team chose the Drizzle schema and migration workflow in AGENTS.md to keep SQL constraints explicit.

## ADR-003: Progressive Procedural 3D (R3F v9) + Motion, GSAP, and Lenis

- **Status:** Proposed for implementation
- **Decision:** Use `@react-three/fiber` v9 + `@react-three/drei` + `three` with procedural instanced geometry loaded via `next/dynamic({ ssr: false })`, paired with `motion/react`, `gsap` + `@gsap/react`, and `lenis`.
- **Why.** Static content remains available while a compatible client loads the optional scene. Verify performance and accessibility in TC-11.
- **Alternative rejected.** A remote 3D embed gives the team less control over keyboard interaction and fallback behavior.

## ADR-004: Stateful PostgreSQL Admin Sessions and Argon2id/bcrypt

- **Status:** Proposed for implementation
- **Decision:** Store SHA-256 hashed session tokens in `admin_session` with sliding 2-hour idle expiry and `HttpOnly; Secure; SameSite=Lax` cookies. Hash passwords with Argon2id (or bcrypt cost >= 10).
- **Why:** Enables immediate session revocation when a `SuperAdmin` deactivates a former officer or when a password is reset, enforcing FR-10 strictly.
- **Alternatives rejected:** Stateless JWT cookies (cannot revoke deactivated officers instantly without adding a denylist anyway).

## ADR-005: Server-Side Sharp WebP Pipeline with Magic-Byte Validation

- **Status:** Proposed for implementation
- **Decision:** Inspect upload buffers by real magic bytes (`JPEG`, `PNG`, `WebP`, `%PDF-`), strip EXIF metadata, resize images to max 1920 px width, encode to WebP quality 80 via `sharp`, and persist `width`/`height` in PostgreSQL.
- **Why.** Validate actual contents and decoded images, remove location metadata, provide dimensions and limit storage use. Validate PDFs before release.
- **Alternative rejected.** Public uploads without server checks could expose unreviewed files. Private staging is permitted before validation.

## ADR-006. Durable inbox and bounded retention

- **Status.** Proposed for implementation.
- **Decision.** Commit before notification, deduplicate retries and check expiry on every read and write. The hourly maintenance job anonymizes records due before its next run. Confirm the proposed early cleanup window with Core Officers.
- **Reason.** Protect FR-07 persistence and NFR-06 even if mail delivery fails or a scheduled run is delayed.
- **Alternative rejected.** A daily sweep of overdue records alone could expose personal details beyond the deadline.

## ADR-007. Shared media, audit and rate controls

- **Status.** Proposed for implementation.
- **Decision.** Supplement the 19 domain tables with media_asset, cms_audit and rate_limit_bucket. Use fresh reads for mutable data. Choose the verified upload path in [operations](06-operations.md).
- **Reason.** A shared asset lets one withdrawal reach every use. Independent audit events preserve deletion history. Database counters coordinate application instances.
- **Alternatives rejected.** File URLs alone cannot represent review and withdrawal. A process-local counter loses state across instances. Stale public responses can expose withdrawn information.

## ADR-008. Public composition and progressive storytelling

**Proposed 2026-12-23.** Apply the [design guide](02-design-system-motion-3d.md) to public pages. Keep ADR-003, the CMS and content model. The [reference site](https://peachweb.io/) informs visual hierarchy and navigation. Its implementation is unknown.

- Use the requested [green and white palette](dakauri-colors.html) with gradients in the landscape, primary controls and impact band. Flat white reading surfaces protect legibility. The reference colors would obscure DAKAURI's chosen identity.
- Choose one full-width village scene, compact navigation and a transition into program evidence. The split layout in the December 22 build limits the space for the landscape and its reflection.
- Retain the same server content, URLs and approval rules in the static and live views. An embedded third-party page or mandatory scroll sequence would make navigation and the performance budget harder to control.
- Keep secondary art static and public tokens scoped. A second animated canvas competes for rendering time. Changing the shared defaults could affect CMS forms and tables.
- Use one progressive village renderer with perspective cards and separate media layers. The [offline study](dakauri-3d.html) uses pre-rendered angles. A renderer per card would add competing animation loops and GPU allocations.
- Verify with TC-01 and TC-11 and the public route cases in [Architecture 04](04-test-plan.md). The Chair and Dev Team review FR-11 under PRD-01 Q4. BKAL UPJ reviews identity under Q2. Dates TBD.

### ADR-008 implementation update, 2026-12-23

Extended the visual system to all public routes. Use pre-rendered Blender objects and scroll-linked transforms outside Home. A separate WebGL scene per route would add download and GPU costs without improving form entry, gallery navigation or long-form reading.

Built on `ARYA` for Home and the shared header. Glass capsules, one progressive Blender scene, three perspective cards and a second diagonal gallery implement the new brief. Keep cards as HTML links and layered images so the single WebGL context remains available for the village.

Use eligible album covers and local decorative panels for the gallery. A remote embed would break the server visibility policy. The action opens the existing documentation route. Visual sign-off remains pending.
