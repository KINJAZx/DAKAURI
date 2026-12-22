# TRD-04: Partnership and Inbox

Status: proposed · Last verified: 2026-12-22 (UKM DAKAURI Website SRS v2.0) Code: `src/pages/partnership`, `src/pages/admin/inbox`, `src/controllers/messageController`, `src/jobs/anonymizeMessages` (planned) Source: PRD `../prd/04-partnership-and-inbox.md`

## 1. Purpose and scope

This document defines the data model, fault-tolerant submission sequence, anti-spam controls, status audit trail, and 12-month anonymization job for Partnership and Inbox (PRD-04: FR-07, FR-09, NFR-02, NFR-06). Out of scope: Admin authentication middleware (covered in TRD-05) and outbound email replies from inside the app.

## 2. How it works today

None.

## 3. Requirements

| ID  | Requirement                                                                                                                 | PRD           |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------- |
| F1  | Validate form payload, save `InboxMessage` (`status = New`), and send `INT-01` email without rolling back on email failure. | FR-07         |
| F2  | Serve `DownloadFile` PDF ($\le 10\text{ MB}$) and generate the `wa.me` URL from `SiteSettings`.                             | FR-07         |
| F3  | Update `InboxMessage.status` and insert an immutable `StatusHistory` row in one transaction.                                | FR-09         |
| F4  | Anonymize personal data in `InboxMessage` rows older than 12 months with a daily scheduled job.                             | FR-09, NFR-06 |
| N1  | Enforce a honeypot check and an IP rate limit of 5 requests per hour.                                                       | NFR-02        |

## 4. Design

```mermaid
flowchart LR
    V[Visitor] --> B[PartnershipPage]
    B --> C[MessageController: Validate & RateLimit]
    C --> DB[(InboxMessage / StatusHistory)]
    C -. try/catch .-> E[EmailService INT-01]
    E -. on error .-> L[(Error Log)]
```

Key decisions:

- **Try/catch isolation for `EmailService` (INT-01).** Database persistence commits first. Email failures are logged without returning an error to the visitor. We rejected synchronous rollback so we do not lose leads.
- **Immutable `StatusHistory` table.** Every status change appends a new row (`oldStatus`, `newStatus`, `adminId`, `note`, `timestamp`) instead of overwriting one note column. We rejected single-column updates because they erase audit history.

## 5. Interfaces

| Item                                                         | Detail                                                                                                                                                                                                                              |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Table `InboxMessage` (owner: Inbox)                          | `messageId` (PK), `fullName`, `institution`, `email`, `whatsappNumber` (nullable), `inquiryType` (ENUM), `body` (TEXT), `dataConsent` (BOOL), `submittedAt` (TIMESTAMP), `status` (`New`, `In Progress`, `Resolved`, `Anonymized`). |
| Table `StatusHistory` (owner: Inbox)                         | `historyId` (PK), `messageId` (FK, cascade), `adminId` (FK), `oldStatus`, `newStatus`, `note` (nullable), `timestamp` (TIMESTAMP).                                                                                                  |
| Table `DownloadFile` (Singleton, owner: CMS)                 | `fileName`, `pdfFile`, `sizeMB` ($\le 10.0$), `updatedAt`.                                                                                                                                                                          |
| Table `SiteSettings` (Singleton, owner: CMS)                 | `whatsappNumber`, `messageTemplate`, `officialEmail`, `socialMediaLinks` (JSON), `secretariatAddress`.                                                                                                                              |
| `POST /api/v1/public/messages` (owner: Public API)           | Public form endpoint. Returns `201 Created` with confirmation ID.                                                                                                                                                                   |
| `GET /api/v1/public/company-profile` (owner: Public API)     | Streams or redirects to the active PDF in `DownloadFile`.                                                                                                                                                                           |
| `GET /api/v1/admin/messages` (owner: Admin API)              | Protected (`Editor`, `SuperAdmin`). Filters by `status` and `inquiryType`. Returns summary counts.                                                                                                                                  |
| `PATCH /api/v1/admin/messages/:id/status` (owner: Admin API) | Protected (`Editor`, `SuperAdmin`). Updates status and writes `StatusHistory`.                                                                                                                                                      |

Errors:

| Code                  | HTTP | Case                                                                    |
| --------------------- | ---- | ----------------------------------------------------------------------- |
| `VALIDATION_ERROR`    | 400  | Invalid email format, missing required field, or `dataConsent != true`. |
| `RATE_LIMIT_EXCEEDED` | 429  | More than 5 submissions from the same IP within 1 hour.                 |
| `MESSAGE_NOT_FOUND`   | 404  | Target `messageId` does not exist.                                      |

## 6. Failure modes and limits

| Case                                       | Behavior                                                                                  |
| ------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `EmailService` (INT-01) times out or fails | Log the error with `messageId`. Return `201 Created` so the submission succeeds.          |
| Honeypot field contains text               | Reject the request without saving to the database to block bots.                          |
| Daily anonymization cron fails             | Log an alert. The next daily run catches all rows with `submittedAt < NOW() - 12 months`. |

## 7. Security and privacy

`POST /api/v1/public/messages` is public and protected by HTTPS, a honeypot, rate limiting (5/IP/hour), and input sanitization. `GET/PATCH /api/v1/admin/messages*` requires an authenticated `Editor` or `SuperAdmin` session. Personal data (`fullName`, `email`, `whatsappNumber`, `body`) is stored in `InboxMessage` and replaced with `"[ANONYMIZED]"` after 12 months (`status = Anonymized`).

## 8. Verification

- Unit: Not run yet. Planned: test email validation, honeypot check, and anonymization logic.
- Integration: Not run yet. Planned: confirm the 6th request returns `429`, a mocked email error still saves the row, a status update creates `StatusHistory`, and a 13-month-old row is anonymized (TC-07, TC-09).
- Manual: Not run yet. Planned: check `wa.me` pre-filled text and PDF download on mobile browsers.

## 9. Open items

| \#  | Item                                                                                 | Evidence | Check by | Who decides | Status |
| --- | ------------------------------------------------------------------------------------ | -------- | -------- | ----------- | ------ |
| 1   | Select free-tier transactional email provider (for example, Resend, Brevo, or SMTP). | assumed  | Week 3   | Dev Team    | open   |
