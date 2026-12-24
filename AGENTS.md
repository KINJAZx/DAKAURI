# Repository Agent Rules (UKM DAKAURI Website)

Read this file together with [`documents/templates/AGENT-GUIDE.md`](documents/templates/AGENT-GUIDE.md) before modifying documentation or application code.

## Public website design

For future public UI work, read [Architecture 02](documents/architecture/02-design-system-motion-3d.md) and the [3D prototype](documents/architecture/dakauri-3d.html) first. Follow the PeachWeb-inspired composition with original DAKAURI imagery, grouped navigation and a transition from landscape to impact.

For DAKAURI reference design and clone requests, apply the [project creative skill](.agents/skills/dakauri-creative-3d/SKILL.md). Use REA to compare public PeachWeb frames and interactions with local work. Record observed and proposed behavior separately. Preserve the requested scope.

Use the [green and white palette](documents/architecture/dakauri-colors.html) for public pages. Follow Architecture 02 section 9: flat colour fields, with glass only on the Home program, gallery and impact stages and on the Tentang kami cards.

Use solid reading surfaces and check rendered contrast in light and dark states.

Keep the CMS theme separate. Respect the SRS, pending BKAL review, the static path and all quality gates below. Check the [visual scenarios](documents/architecture/04-test-plan.md) before reporting implementation status.

## Stack and Architecture Boundaries

- **Framework:** Next.js 16 (App Router, React 19, TypeScript) with Tailwind CSS v4 (`@theme` CSS-first configuration).
- **Database:** PostgreSQL with Drizzle ORM (`drizzle-orm`, `postgres`, `drizzle-kit`). Use parameterized queries only.
- **Motion and 3D:** `motion` (`motion/react`), `gsap` + `@gsap/react`, `lenis`, and `@react-three/fiber` v9 + `@react-three/drei` + `three`. Always load 3D canvases via `next/dynamic({ ssr: false })` with `ThreeErrorBoundary`, automatic offscreen/tab suspension, and `prefers-reduced-motion` fallback.
- **CMS and Auth:** Built-in no-code CMS under `/admin` protected by server-side stateful `admin_session` cookies and RBAC (`SuperAdmin` vs. `Editor`).

## Non-Negotiable Quality Gates

1. **Performance (`NFR-01`):** Keep Home initial payload <= 2 MB, LCP <= 2.5 s, CLS <= 0.1, and mobile Lighthouse Performance >= 80.
2. **Accessibility (`NFR-04`):** Use Indonesian UI, test the latest two stable versions of major browsers, and support 360 px to 1920 px, WCAG 2.2 AA contrast, visible `focus-visible` states, required image `alt` text, keyboard-accessible lightbox, and `prefers-reduced-motion`.
3. **Privacy (`NFR-06`):** Filter `photoConsent = false` server-side, require `publicationConsent = true` for gallery photos, strip EXIF via Sharp, revoke reused media server-side, and enforce the 12-month inbox deadline including restoration.
4. **Documentation Sync:** Any change to behavior, endpoints, schema, or status must update the matching PRD, TRD, `documents/architecture/`, and `CHANGELOG.md` in the same commit.
5. **Pre-Commit Doc Lint:** Run the Python line-length (< 300 chars) and em-dash check in `documents/templates/AGENT-GUIDE.md` before committing documentation changes.
6. **Honest Reporting:** Never claim tests or Lighthouse checks passed without actually running them. Keep fake data only in docs and seed scripts; never commit `.env` or real credentials.

7. **Release evidence:** Follow [the SRS release register](documents/architecture/04-test-plan.md). Preserve INT-04 social links and INT-05 anonymous analytics and uptime. Keep dates and approvals pending until verified.
