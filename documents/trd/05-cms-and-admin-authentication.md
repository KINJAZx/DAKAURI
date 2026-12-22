# TRD-05: CMS and Admin Authentication

Status: proposed · Last verified: 2026-12-22 (UKM DAKAURI Website SRS v2.0) Code: `src/pages/admin/login`, `src/pages/admin/accounts`, `src/middleware/auth`, `src/controllers/authController`, `src/controllers/contentController` (planned) Source: PRD `../prd/05-cms-and-admin-authentication.md`

## 1. Purpose and scope

This document defines the admin data model, authentication and lockout flow, RBAC middleware, CMS write contracts, and cache revalidation for CMS and Admin Authentication (PRD-05: FR-08, FR-10, NFR-02, NFR-03, NFR-07). Out of scope: Public read endpoints (covered in TRD-01 to TRD-04) and campus SSO.

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                                                                       | PRD            |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| F1  | Authenticate admins with bcrypt/Argon2 password hashes ($\ge 10$ chars). Lock for 15 minutes after 5 failed attempts. Expire idle sessions after 2 hours.         | FR-10, NFR-02  |
| F2  | Issue 60-minute single-use password recovery tokens through `INT-01`.                                                                                             | FR-10          |
| F3  | Restrict account management to `SuperAdmin` and block deactivating the last active `SuperAdmin`.                                                                  | FR-10          |
| F4  | Validate CMS writes, record `updatedAt` and `updatedByAdminId`, and trigger cache revalidation within $\le 5\text{ minutes}$.                                     | FR-08          |
| N1  | Automate weekly database and media backups (RPO $\le 7\text{ d}$, RTO $\le 24\text{ h}$) and keep all secrets in `.env`.                                          | NFR-02, NFR-03 |

## 4. Design

```mermaid
flowchart LR
    A[Admin] --> L[LoginPage / ContentForm]
    L --> M[Middleware: Session & RBAC]
    M --> C1[AuthController]
    M --> C2[ContentController]
    C1 --> DB1[(Admin DB)]
    C2 --> DB2[(Content DB)]
    C2 --> R[Cache Revalidation <=5m]
```

Key decisions:

- **Server-side RBAC middleware.** Every `/api/v1/admin/*` route checks session validity and `role` on the server. We rejected UI-only menu hiding because direct API calls bypass it.
- **On-demand cache revalidation.** `ContentController` triggers revalidation right after `publish()` or `unpublish()` so public pages update within the 5-minute SLA. We rejected full-site scheduled rebuilds because they delay updates.

## 5. Interfaces

| Item                                                                  | Detail                                                                                                                                                                                       |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Table `Admin` (owner: Auth)                                           | `adminId` (PK), `name`, `email` (unique), `passwordHash` (bcrypt/Argon2), `role` (`SuperAdmin`, `Editor`), `isActive` (BOOL), `failedAttempts` (INT), `lockedUntil` (TIMESTAMP, nullable).   |
| `POST /api/v1/auth/login` (owner: Auth)                               | Checks lockout, verifies hash, resets `failedAttempts` on success, and sets an `HttpOnly; Secure; SameSite=Lax` session cookie.                                                             |
| `POST /api/v1/auth/logout` (owner: Auth)                              | Invalidates the active session.                                                                                                                                                              |
| `POST /api/v1/auth/forgot-password` & `/reset-password` (owner: Auth) | Creates and verifies a 60-minute hashed recovery token through `INT-01`.                                                                                                                     |
| `GET/POST/PUT/DELETE /api/v1/admin/content/:type` (owner: CMS)        | Protected (`Editor`, `SuperAdmin`). Validates entity rules, writes audit fields, and revalidates cache.                                                                                      |
| `GET/POST/PATCH /api/v1/admin/accounts` (owner: Auth)                 | Protected (`SuperAdmin` only). Manages admin accounts and roles.                                                                                                                             |

Errors:

| Code                    | HTTP | Case                                                  |
| ----------------------- | ---- | ----------------------------------------------------- |
| `ACCOUNT_LOCKED`        | 423  | `lockedUntil > NOW()` after 5 failed attempts.        |
| `INVALID_CREDENTIALS`   | 401  | Wrong email or password.                              |
| `FORBIDDEN_ROLE`        | 403  | `Editor` attempts to access `/api/v1/admin/accounts`. |
| `LAST_SUPERADMIN_GUARD` | 409  | Attempt to deactivate the only active `SuperAdmin`.   |

## 6. Failure modes and limits

| Case                                        | Behavior                                                                                      |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Cache revalidation call fails after publish | Log the error. Fallback ISR/TTL expiry ($\le 5\text{ min}$) still updates the public page.    |
| Session expires while editing a form        | Return `401`. The UI asks the user to log in again without discarding unsaved text if possible.|

## 7. Security and privacy

All traffic uses HTTPS. Credentials and API keys stay only in `.env` outside Git. Passwords require $\ge 10$ characters and use bcrypt (cost $\ge 10$) or Argon2id. Rich-text CMS HTML is sanitized on the server against XSS. All database queries use parameterized ORM calls against SQLi. Admin emails and hashes stay in `Admin` and never appear on public endpoints.

## 8. Verification

- Unit: Not run yet. Planned: test the lockout counter at 5 failures, 15-minute unlock, and last `SuperAdmin` guard.
- Integration: Not run yet. Planned: confirm `Editor` receives `403` on account endpoints, drafts stay hidden, and publish updates go live in $\le 5\text{ minutes}$ (TC-08, TC-10).
- Manual: Not run yet. Planned: XSS/SQLi payload tests, backup restore drill (RTO $\le 24\text{ h}$), and new-officer publishing test ($< 10\text{ min}$).

## 9. Open items

| \#  | Item                                                                                                               | Evidence | Check by | Who decides              | Status |
| --- | ------------------------------------------------------------------------------------------------------------------ | -------- | -------- | ------------------------ | ------ |
| 1   | Finalize framework and CMS selection (for example, Next.js + Payload/Sanity or Laravel + Filament) on free tier.   | assumed  | Week 3   | Dev Team & Core Officers | open   |
| 2   | Set up organization-owned Git repository, uptime monitor (INT-05), and weekly backup script.                       | assumed  | Week 4   | Dev Team                 | open   |
