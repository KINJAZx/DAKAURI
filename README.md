# UKM DAKAURI UPJ

Public website and officer-managed no-code CMS for UKM DAKAURI Universitas Pembangunan Jaya (Next.js 16, React 19, Tailwind CSS v4, PostgreSQL + Drizzle ORM, Motion + GSAP + Lenis, and progressive React Three Fiber 3D).

1. Start with the [SRS crosswalk, delivery plan and decisions](documents/README.md).
2. Pair the relevant [product requirement](documents/prd/README.md) with its [technical design](documents/trd/README.md).
3. Read [architecture](documents/architecture/README.md), the [HTTP contract](documents/architecture/05-http-and-access.md) and the [test and release plan](documents/architecture/04-test-plan.md).
4. Follow [repository rules](AGENTS.md) and the [documentation guide](documents/templates/AGENT-GUIDE.md). Record changes in the [changelog](CHANGELOG.md).

## Public design

Use the [design and motion guide](documents/architecture/02-design-system-motion-3d.md) and [interactive 3D prototype](documents/architecture/dakauri-3d.html) for context. The current Home uses a live village, three program cards and a diagonal gallery.

Other public routes share the landscape, reversible motion, Blender illustrations and glass actions. The CMS keeps its own theme.

The [interactive color guide](documents/architecture/dakauri-colors.html) previews the green and white theme and provides CSS for the public layout. Keep both HTML files beside the `3d/` directory for offline use.

## Local Development Setup

Prerequisites: Node.js 22+ (verified on `v26.13.0`), PostgreSQL 14+ (verified on `14.20`).

```bash
# 1. Create local database and environment file
createdb dakauri_web
cp .env.example .env.local
# Update DATABASE_URL and secrets in .env.local

# 2. Install dependencies, migrate PostgreSQL, and seed synthetic dev data
npm install
npm run db:migrate
npm run db:seed

# 3. Start local dev server
npm run dev

# 4. Run typecheck, acceptance integration tests (TC-01..TC-10), and production build
npm run typecheck
npm run test
npm run build
npm run start
```

For production first-admin setup without seeding passwords, run the one-time operator bootstrap:

```bash
npm run admin:bootstrap -- "Nama Ketua" "ketua@example.invalid"
```

## Ownership and Security

Core Officers own the organization accounts, service inventory and handover. Use the [Indonesian admin guide](documents/admin-guide.md) for the handover rehearsal. Keep credentials, `.env.local`, private media (`.storage/private`), database dumps and personal data outside Git.
