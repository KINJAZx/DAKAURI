# TRD-04: Partnership and Inbox

Status: built on branch `ARYA` · UI checked: 2026-12-23 · Baseline verified: 2026-12-22 (Vitest TC-07/TC-09, tsc, next build, HTTP SSR smoke)
Code: `src/app/(public)/partnership/page.tsx`, `src/app/admin/(dashboard)/inbox/page.tsx`, `src/app/api/v1/public/messages/route.ts`, `src/app/api/v1/public/settings/route.ts`, `src/app/api/v1/admin/messages/route.ts`, `src/jobs/anonymizeMessages.ts`
Source: [PRD-04](../prd/04-partnership-and-inbox.md)

## 1. Purpose and scope

This document defines the PostgreSQL schema, fault-tolerant submission flow, anti-spam controls, status audit trail, public settings endpoint, and 12-month anonymization job for Partnership and Inbox (PRD-04: FR-07, FR-09, NFR-02, NFR-06).

Out of scope: Admin authentication middleware (TRD-05) and outbound email replies from inside the app.

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                                 | PRD           |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------- |
| F1  | Validate form payload, save `inbox_message` (`status = New`), and send `INT-01` email without rolling back on email failure.| FR-07         |
| F2 | Stream the current PDF up to 10 MB, generate WhatsApp links and expose approved social links through settings (INT-02, INT-04). | FR-07 |
| F3 | Serve inbox counts and detail. Commit status and note events with actor and time. Preserve history metadata when redacting text. | FR-09 |
| F4 | Anonymize by the 12-month deadline, block overdue reads of personal fields and reject reopening. | FR-09, NFR-06 |
| N1 | Require explicit consent, a honeypot, sanitization, idempotent retries and at most five distinct accepted submissions per IP per rolling hour. | NFR-02, NFR-06 |

## 4. Design

[Public design](../architecture/02-design-system-motion-3d.md) built on `ARYA` (2026-12-23). Visual approval is pending.

Keep the linked rings outside PartnershipForm. Apply depth to the adjacent contact panels. Use untransformed inputs and preserve existing validation focus, server submission and consent checks.

Bind both public actions to `/partnership`. Keep PartnershipForm in normal document flow. Preserve field values, consent, submission identity and receipt behavior on retries. Public styles must leave the inbox and status history unchanged.

```mermaid
flowchart LR
    V[Visitor] --> B[PartnershipPage]
    B --> C["Message Route (Validate, Honeypot, RateLimit)"]
    C --> DB[("PostgreSQL: inbox_message / status_history")]
    C -. try/catch .-> E["EmailService INT-01"]
    E -. on error .-> L[("Structured Error Log")]
```

Key decisions:

- **Try/catch isolation for `EmailService` (INT-01).** PostgreSQL persistence commits first. Email errors are logged with `messageId` without failing the HTTP response. We rejected synchronous rollback so leads are never lost.
- **Append-only events.** Keep every transition and note with actor and time, allowing only note text redaction. Overwriting status alone loses follow-up history.
- **Dedicated public settings endpoint.** `GET /api/v1/public/settings` exposes public contact links (`wa.me` parameters, official email, socials, address) cleanly to both Partnership and global layout footer.

## 5. Interfaces

Use the [HTTP contract and role matrix](../architecture/05-http-and-access.md) for envelopes, actions and permissions. The [catalog](../architecture/01-system-and-database.md) defines shared types, versions, locks and transaction boundaries.

| Item                                                         | Detail                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Table `inbox_message` (owner: Inbox)                         | `messageId` (PK), `fullName`, `institution`, `email`, `whatsappNumber` (nullable), `inquiryType` (ENUM: `Sponsorship`, `CSR`, `Collaboration`, `Media`, `Feedback`, `Other`), `body` (TEXT), `dataConsent` (BOOL), `submittedAt`, `expiresAt` (TIMESTAMPTZ), `submissionKeyHash` (unique), `status` (`New`, `In Progress`, `Resolved`, `Anonymized`). |
| Table `status_history` (owner: Inbox)                        | `historyId` (PK), `messageId` (FK, cascade), `actorKind` (Admin or System), `adminId` (required for Admin only), `oldStatus`, `newStatus`, `note` (nullable, no PII policy), `timestamp` (TIMESTAMPTZ).                                                                                                     |
| Table `download_file` (Singleton, owner: CMS)                | `id` (PK), `fileName`, `assetId` (FK), `sizeBytes` (INT <= 10000000), `updatedAt`, `updatedByAdminId` (FK).                                                                                                                                          |
| Table `site_settings` (Singleton, owner: CMS)                | `id` (PK), `whatsappNumber`, `messageTemplate`, `officialEmail`, `socialMediaLinks` (JSONB), `secretariatAddress`, `updatedAt`, `updatedByAdminId` (FK).                                                                                                |
| `POST /api/v1/public/messages` (owner: Public API)           | Public form endpoint. Returns `201 Created` with confirmation ID. Keep inputs on all failures. Reuse the submission key on an uncertain retry.                                                                                                                                   |
| `GET /api/v1/public/company-profile` (owner: Public API)     | Streams the active PDF in `download_file` with `Content-Disposition`.                                                                                                                                                                   |
| `GET /api/v1/public/settings` (owner: Public API)            | Returns public `site_settings` fields and computed `wa.me` link.                                                                                                                                                                                        |
| `GET /api/v1/admin/messages` (owner: Admin API)              | Protected (`Editor`, `SuperAdmin`). Filters by `status` and `inquiryType`. Return summaries and counts. Fetch history via GET `/api/v1/admin/messages/:id`.                                                                                                                            |
| `PATCH /api/v1/admin/messages/:id/status` (owner: Admin API) | Protected (`Editor`, `SuperAdmin`). Updates status and writes `status_history` atomically. Rejects `Anonymized` rows.                                                                                                                                   |

Errors:

| Code                  | HTTP | Case                                                                    |
| --------------------- | ---- | ----------------------------------------------------------------------- |
| `VALIDATION_ERROR`    | 400  | Invalid email format, missing required field, or `dataConsent != true`. |
| `INVALID_PDF_TYPE`    | 400  | Uploaded company profile magic bytes are not `%PDF-`.                   |
| `PDF_TOO_LARGE`       | 413  | Uploaded company profile PDF exceeds 10 MB.                             |
| `RATE_LIMIT_EXCEEDED` | 429  | More than 5 submissions from the same IP within 1 hour, or 100 in total when visitors cannot be identified. |
| `MESSAGE_NOT_FOUND`   | 404  | Target `messageId` does not exist.                                      |
| `MESSAGE_ANONYMIZED`  | 409  | Attempt to modify or reopen an already `Anonymized` message.            |

SRS figure 3.12 permits New to In Progress, In Progress to Resolved, and Resolved to In Progress. Reject all other manual transitions, including unchanged status or a stale expectedStatus, with 409. Staff may append note-only events on any non-anonymous message.

The System may anonymize from each of the three states once. Lock the message and append one history event without impersonating an officer. See architecture/05 for the notes and redaction routes.

## 6. Failure modes and limits

| Case                                       | Behavior                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `EmailService` (INT-01) times out or fails | Log structured error with `messageId`. Return `201 Created` so the submission succeeds.    |
| Honeypot field contains text               | Reject the request silently (`400`) without writing to PostgreSQL or sending email.        |
| Hourly maintenance delayed | Mask overdue data immediately on read, reject edits, alert the operator and retry. Record missed physical deadlines. |
| No company profile PDF uploaded yet        | Return `404` on `/company-profile` and disable the download button gracefully on the UI.   |

## 7. Security and privacy

Apply the [operations rules](../architecture/06-operations.md) for fresh reads, consent, session controls, storage and incident handling.

`POST /api/v1/public/messages` is public and protected by HTTPS, honeypot, rate limiting (5/IP/hour), Zod validation, and text sanitization. Admin inbox endpoints require a valid `Editor` or `SuperAdmin` session.

Replace fullName, institution, email, whatsappNumber and body with `[ANONYMIZED]` by the deadline. Clear note text. Keep only non-personal counts and audit metadata. Reapply these rules before restoring access from backup.

## 8. Verification

Ran 2026-12-23 on ARYA. See [public browser evidence](../architecture/04-test-plan.md) for the build, integration checks, Chrome interactions and sampled Lighthouse routes. Earlier checks below remain historical.

Ran (2026-12-22): `npm run typecheck`, `npm run test` (TC-07, TC-09 passed), `npm run build`, and SSR/PDF smoke checks (`/partnership`, `/api/v1/public/company-profile`).

- Unit and Integration: Ran (`tests/acceptance.test.ts` passed: invalid email `400`, honeypot `400`, email failure isolation `201`, idempotent replay, 6th request `429`, skipped transition `409`, note redaction `204`, 13-month anonymization, reopen `409`).
- Ran (2026-12-23): `tests/regression.test.ts` covers simultaneous identical submissions, unknown and spoofed addresses, and SMTP delivery to a local test server. No real mail provider was used.
- Manual: Pending. Mobile `wa.me` link and browser form focus checks remain pending.

## 9. Open items

| #  | Item                                                                                 | Evidence | Check by | Who decides | Status |
| -- | ------------------------------------------------------------------------------------ | -------- | -------- | ----------- | ------ |
| 1  | Select free-tier transactional email provider (Resend, Brevo, or SMTP).              | assumed  | Week 3   | Dev Team    | open   |
| 2 | Verify shared PostgreSQL counters, trusted proxy IP source and quota failure behavior on the selected host. | assumed | Week 3 concurrency check | Dev Team | open |
