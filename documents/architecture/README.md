# System Architecture: UKM DAKAURI Website and CMS

Architecture blueprints for the UKM DAKAURI UPJ public website, interactive 3D and motion layer, PostgreSQL database, and built-in no-code CMS. The [build baseline](../README.md) and proposed changes have separate verification records.

## Documents

| File                                                         | Covers                                                                           |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| [01-system-and-database.md](01-system-and-database.md)       | Domain and supporting tables, ERD and write rules     |
| [02-design-system-motion-3d.md](02-design-system-motion-3d.md) | Public page implementation and design guidance, [interactive palette](dakauri-colors.html), [interactive 3D prototype](dakauri-3d.html), navigation, route map, story and motion pipeline  |
| [03-adrs.md](03-adrs.md)                                     | Architectural Decision Records (`ADR-001` to `ADR-008`) and rejected options     |
| [04-test-plan.md](04-test-plan.md)                           | Acceptance test suite (`TC-01` to `TC-11`) and external integration map (`INT-*`)|
| [05-http-and-access.md](05-http-and-access.md) | Request and response formats, roles and CMS operations |
| [06-operations.md](06-operations.md) | Deployment, security, consent, retention, backups and recovery |

## Technology baseline

PostgreSQL 14.20 is a historical local client observation. Version 14 reached end of support on 2026-11-12 per [PostgreSQL version policy](https://www.postgresql.org/support/versioning/) (read in docs 2026-12-22). Propose version 17, subject to provider verification in TRD-05.

The December 22 version commands identify clients only. See the [December 23 local checks](04-test-plan.md) for the application and isolated database tests. Hosting capacity and deployment remain unverified.

| Layer               | Technology                                              | Evidence                  |
| ------------------- | ------------------------------------------------------- | ------------------------- |
| Runtime & CLI       | Node.js `v26.13.0`, npm `11.20.0` (local dev)           | ran (2026-12-22)          |
| Historical local client | psql 14.20, excluded from the deployment baseline | ran (2026-12-22) |
| Full-Stack Framework| Next.js `16.5` (App Router, React 19, Turbopack)        | read in docs (2026-12-22) |
| Styling System      | Tailwind CSS `v4` (`@theme` CSS-first, Lightning CSS)   | read in docs (2026-12-22) |
| ORM & Migrations    | Drizzle ORM + `postgres` driver + `drizzle-kit`         | read in docs (2026-12-22) |
| Motion & Scroll     | `motion` (`motion/react`), `gsap` + `@gsap/react`, `lenis`| read in docs (2026-12-22) |
| Interactive 3D      | `three`, `@react-three/fiber` v9, `@react-three/drei`  | read in docs (2026-12-22) |
| Media & Validation  | `sharp` (WebP + EXIF strip), `zod`, Argon2id/bcrypt     | read in docs (2026-12-22) |

## High-Level System Topology

```mermaid
flowchart TB
    subgraph Client["Visitor & Admin Browsers"]
        PubUI["Public Pages (SSR + Tailwind v4)"]
        Island["Progressive Islands (Lenis, GSAP, Motion, R3F 3D)"]
        AdminUI["Built-in No-Code CMS (/admin)"]
    end

    subgraph NextApp["Next.js 16 Full-Stack App"]
        RSC["Server Components & Metadata API"]
        PubAPI["Public REST API (/api/v1/public/*)"]
        AuthAPI["Auth & RBAC Guard (/api/v1/auth/*)"]
        CmsAPI["CMS & Inbox API (/api/v1/admin/*)"]
        Media["Sharp WebP / PDF Validator"]
        Cache["Shared visibility checks and fresh reads"]
    end

    subgraph Infra["Data & Free-Tier Services"]
        PG[("Supported PostgreSQL (Drizzle ORM)")]
        Store[("Object Storage / Local Dev Disk")]
        Email["INT-01 Transactional Email"]
        WA["INT-02 WhatsApp wa.me"]
        Form["INT-03 External Recruitment Form"]
        Social["INT-04 Social links"]
        Uptime["INT-05 Uptime and anonymous counts"]
    end

    PubUI --> RSC
    PubUI --> Island
    PubUI --> PubAPI
    AdminUI --> AuthAPI
    AdminUI --> CmsAPI
    RSC --> PG
    PubAPI --> PG
    AuthAPI --> PG
    CmsAPI --> PG
    CmsAPI --> Media
    RSC --> Cache
    PubAPI --> Cache
    CmsAPI --> Cache
    Media --> Store
    PubAPI -. try/catch .-> Email
    AuthAPI --> Email
    PubUI --> Social
    PubUI --> WA
    PubUI --> Form
    Uptime -. healthcheck .-> PubUI
```

## Planned Application Directory Structure

```text
src/
  app/
    (public)/              # Home, About, Programs, Documentation, News, Agendas, Join, Partnership
    admin/                 # Login, Forgot/Reset Password
      (dashboard)/         # Protected dashboard, content, inbox and accounts
    api/v1/
      public/              # Public reads, guarded media and POST messages
      auth/                # login, logout, me, forgot-password, reset-password
      admin/               # content/:type, upload/image, upload/pdf, periods/:id/activate, preview, messages, accounts
      cron/                # Hourly maintenance, protected separately
    sitemap.ts
    robots.ts
  components/
    ui/                    # Accessible base primitives (buttons, modals, forms, badges)
    layout/                # Navbar, Footer, Grid containers, SkipLink
    motion/                # SmoothScrollProvider (Lenis+GSAP), Reveal, Stagger, ReducedMotionGuard
    three/                 # HeroVillageShell and Canvas, ImpactPrismShell and Canvas, ThreeErrorBoundary
    admin/                 # No-code CMS forms, rich-text editor, media uploader, delete confirm modal
  db/
    index.ts               # Drizzle PostgreSQL client (serverless-safe pooling)
    schema/                # organization, programs, media, news, recruitment, inbox, auth, settings
    seed.ts                # Idempotent dev seed (fake data + sample featured programs)
  lib/
    auth/                  # password hashing, session validation, lockout, RBAC guards
    media/                 # magic-byte validator, Sharp WebP pipeline, storage adapter
    email/                 # INT-01 adapter with non-blocking error isolation
    validation/            # Zod schemas shared across forms and API routes
    visibility/            # Shared eligibility checks for pages, API, previews and metadata
  jobs/
    anonymizeMessages.ts   # Rolling 12-month retention check
```

The intended stack comes from AGENTS.md. The diagram shows logical dependencies. All reads use the same visibility policy. The service layer checks inputs, permissions and final publication state before touching storage.

Local version evidence comes from `node --version`, `npm --version` and `psql --version` only. See [TRD verification sections](../trd/README.md) for library checks. Confirm the supported runtime on the chosen host before pinning the lockfile.
