# TRD-05: CMS and Admin Authentication

Status: built on branch `ARYA` · Last verified: 2026-12-22 (Vitest TC-10, tsc, next build, HTTP SSR smoke)
Code: `src/app/admin/login/page.tsx`, `src/app/admin/(dashboard)/`, `src/lib/auth/session.ts`, `src/lib/services/cmsService.ts`, `src/app/api/v1/auth/`, `src/app/api/v1/admin/`
Source: [PRD-05](../prd/05-cms-and-admin-authentication.md)

## 1. Purpose and scope

This document defines the PostgreSQL auth schema, lockout flow, session expiry, RBAC middleware, CMS write/upload/preview contracts, and publication visibility for CMS and Admin Auth (PRD-05: FR-08, FR-10, NFR-02, NFR-03, NFR-07).

Out of scope: Public read endpoints (TRD-01 to TRD-04) and campus SSO.

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                                                      | PRD            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| F1  | Authenticate admins with Argon2id/bcrypt hashes of passwords of at least 10 characters. Lock for 15 minutes after 5 failures. Expire idle sessions after 2 hours.         | FR-10, NFR-02  |
| F2 | Issue single-use, hashed, purpose-bound email links for first setup and recovery via INT-01. Recovery expires at 60 minutes. | FR-10 |
| F3 | Restrict accounts to SuperAdmin. Serialize role and activation changes, maintain at least one active SuperAdmin and revoke affected sessions. | FR-10 |
| F4 | Validate drafts, previews, media and final publication state, confirm deletes and write actor/time audit events. Show updates within five minutes. | FR-08 |
| N1  | Automate weekly PostgreSQL and media backups (RPO <= 7 d, RTO <= 24 h) and keep local secrets in ignored `.env` files.                                           | NFR-02, NFR-03 |
| N2 | Verify organization ownership and handover, collect anonymous visits, monitor uptime, sanitize error logs and limit recurring charges to the domain. | NFR-03, NFR-07 |

## 4. Design

[Public design proposal](../architecture/02-design-system-motion-3d.md) (2026-12-23, assumed).

Scope colors, public header and scroll behavior to the public route group. Read published records through the existing server services. Maintain draft isolation, guarded preview, role enforcement and officer workflows.

The public theme adds no CMS fields. The `team-photos` type is the one later addition, described in [TRD-01](01-profile-and-organization.md).

```mermaid
flowchart LR
    A[Admin] --> L["Admin Login & Built-in CMS UI"]
    L --> M["Server Guard: Session (2h Idle) & RBAC"]
    M --> C1["Auth Service (Argon2id / Lockout)"]
    M --> C2["CMS Service (Zod + Drizzle + Sharp)"]
    C1 --> DB1[("PostgreSQL: admin / session / reset_token")]
    C2 --> DB2[("PostgreSQL: Content & Settings Tables")]
    C2 --> R["Fresh public reads after commit"]
```

Key decisions:

- **Stateful PostgreSQL sessions (`admin_session`).** Storing hashed session tokens in PostgreSQL allows instant revocation on logout/deactivation and exact 2-hour sliding idle expiry. We rejected stateless JWTs because deactivated officers cannot be revoked immediately.
- **Built-in CMS.** Use one set of validators across public pages and admin operations. A separate CMS would need a second set of permissions and publication rules.
- **Fresh server reads.** Avoid stale mutable public responses. Test the first visit after five idle minutes and immediate withdrawal. See architecture/06 for the rejected cache strategy.

## 5. Interfaces

Use the [HTTP contract and role matrix](../architecture/05-http-and-access.md) for envelopes, actions and permissions. The [catalog](../architecture/01-system-and-database.md) defines shared types, versions, locks and transaction boundaries.

| Item                                                                   | Detail                                                                                                                                                                                                       |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Table `admin` (owner: Auth)                                            | `adminId` (PK), `name`, `email` (unique), `passwordHash` (nullable before setup), `invitedAt` (nullable), `activatedAt` (nullable), `role` (`SuperAdmin`, `Editor`), `isActive` (BOOL), `failedAttempts` (INT), `lockedUntil` (TIMESTAMPTZ, nullable), `createdAt`, `updatedAt`. |
| Table `admin_session` (owner: Auth)                                    | `sessionId` (PK), `adminId` (FK, cascade), `tokenHash` (SHA-256, unique), `lastActiveAt` (TIMESTAMPTZ), `expiresAt` (TIMESTAMPTZ, sliding +2h), `createdAt`.                                                 |
| Table `password_reset_token` (owner: Auth)                             | `tokenId` (PK), `purpose` (Invite or Reset), `adminId` (FK, cascade), `tokenHash` (SHA-256, unique), `expiresAt` (TIMESTAMPTZ, +60m), `usedAt` (TIMESTAMPTZ, nullable), `createdAt`.                                                      |
| `POST /api/v1/auth/login` & `/logout` & `GET /me` (owner: Auth)        | Verifies lockout + hash, creates `admin_session`, sets `HttpOnly; Secure; SameSite=Lax` cookie; `/logout` deletes session row; `/me` returns current admin profile.                                          |
| `POST /api/v1/auth/forgot-password` & `/reset-password` (owner: Auth)  | Creates 60-min single-use hashed token via `INT-01`; `/reset-password` verifies token, updates hash, marks `usedAt`, revokes active sessions.                                                                |
| `GET/POST /api/v1/admin/content/:type` | Collection read/create. Individual GET, PUT and DELETE use `/:id`. Version, publish, withdraw and direct-save rules for all 14 types are in architecture/05. |
| `POST /api/v1/admin/upload/image` and `/upload/pdf` | Validate raw bytes or finalize private upload intents. Use architecture/05 for consent and revocation. |
| `POST /api/v1/admin/periods/:id/activate` (owner: CMS)                 | Protected (`Editor`, `SuperAdmin`). Runs single-active-period PostgreSQL transaction and audits the change.                                                                                     |
| `GET /api/v1/admin/preview/:type/:id` (owner: CMS)                     | Protected (`Editor`, `SuperAdmin`). Renders or returns authenticated draft preview for `programs`, `news`, `agendas`, and `albums`.                                                                          |
| `GET/POST /api/v1/admin/accounts` | SuperAdmin only. List and invite. Use PATCH on `/:id` for role/status and POST on `/:id/invite` to resend a pending invitation. |

Errors:

| Code                    | HTTP | Case                                                               |
| ----------------------- | ---- | ------------------------------------------------------------------ |
| `ACCOUNT_LOCKED`        | 423  | `lockedUntil > NOW()` after 5 failed attempts.                     |
| `INVALID_CREDENTIALS`   | 401  | Wrong email/password or inactive account.                          |
| `SESSION_EXPIRED`       | 401  | Missing, revoked, or idle (>= 2 hours) session cookie.              |
| `FORBIDDEN_ROLE`        | 403  | `Editor` attempts to access `/api/v1/admin/accounts`.              |
| `LAST_SUPERADMIN_GUARD` | 409  | Attempt to deactivate or demote the only active `SuperAdmin`.      |
| `INVALID_RESET_TOKEN`   | 400  | Recovery token is missing, expired (>= 60m), or already used.       |

Bootstrap one pending SuperAdmin through the operator process in architecture/06. Invitation and reset share storage but cannot substitute for one another. Only successful setup activates a new account. Disabled accounts with prior activation cannot accept invitations.

Follow SRS figure 3.13 after activation. Count failures under a lock, expire lockout after 15 minutes and reset counters on success. A disabled account remains disabled after lock expiry. Apply server-side permission checks on every protected call.

## 6. Failure modes and limits

| Case                                        | Behavior                                                                                      |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Cache revalidation unavailable | Mutable routes must still read current committed data. Never fall back to obsolete published content. |
| Session expires while editing | Return 401. Keep non-sensitive editorial edits in memory for same-account reauthentication only. Clear on logout or user change. |
| Email service fails on forgot-password      | Record a sanitized error. Return the same generic 202 and retry guidance for all addresses.            |

## 7. Security and privacy

Apply the [operations rules](../architecture/06-operations.md) for fresh reads, consent, session controls, storage and incident handling.

All traffic uses HTTPS. Keep local credentials in ignored `.env` files and use the production secret manager. Passwords require >= 10 characters and use Argon2id or bcrypt (cost >= 10). Rich-text HTML is sanitized on the server with DOMPurify/sanitize-html against XSS.

Use parameterized Drizzle queries. Return only the authenticated officer’s safe profile. Store only token hashes in the database. Never expose password hashes, session secrets or invitation links in logs, analytics or public responses.

## 8. Verification

Design review (2026-12-23), read in docs. The checks below cover the earlier build. The [public design scenarios](../architecture/04-test-plan.md) remain pending.

Ran (2026-12-22): `npm run typecheck`, `npm run test` (TC-10 passed), `npm run build`, and HTTP redirect check (`/admin` -> `307`, `/admin/login` -> `200`).

- Unit and Integration: Ran (`tests/acceptance.test.ts` passed: Editor gets `403` on `/accounts`, last active SuperAdmin deactivation returns `409`, 5 failed logins lock with `423`).
- Ran (2026-12-23): `tests/regression.test.ts` covers duplicate, in-use and missing-reference errors and production settings. The signed-out `/admin` response no longer carries dashboard figures.
- Manual: Pending. Backup restore drill (RTO <= 24 h) and < 10 min new-officer publishing rehearsal (TC-08) remain pending.

## 9. Open items

| #  | Item                                                                                            | Evidence | Check by | Who decides              | Status |
| -- | ----------------------------------------------------------------------------------------------- | -------- | -------- | ------------------------ | ------ |
| 1 | Select a free-tier or campus host, supported PostgreSQL major, media path and scheduler. Verify cost and recovery. | assumed | Week 3 staging checks | Dev Team and Core Officers | open |
| 2 | Configure organization-owned services, anonymous counts, sanitized logs, uptime and scheduled backups. | assumed | Week 4 setup review | Dev Team | open |
