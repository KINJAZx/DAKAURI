# Architecture 05. HTTP contracts and permissions

Status: proposed · Last updated: 2026-12-23

Source: SRS tables 3.8 to 3.10 and 3.15 to 3.20, TRD-01 to TRD-05. These are implementation contracts for the proposed MVP. Examples use fictional data. For baseline checks see the [TRDs](../trd/README.md).

## Conventions

Paths use `/api/v1`. Exchange JSON in camelCase except for byte uploads and downloads. Validate input on the server, reject unknown write fields, trim text, validate typed enums, and reject blank required values. Use the TRD field lists and the [catalog](01-system-and-database.md) for types.

Database conflicts return 409: `CONFLICT` for duplicates and `DEPENDENCY_CONFLICT` for deleting a record in use. A missing reference or impossible date returns 400.

Return 200 for reads and updates, 201 for creates, 204 for deletion and logout. Return `{"error":{"code":"VALIDATION_ERROR","fields":{"email":"Alamat email tidak valid."}}}` on invalid email. Use stable codes, Indonesian field messages and no internals in errors.

| HTTP | Use |
| --- | --- |
| 400 | Invalid field, enum, query, file, transition input or missing required consent |
| 401 / 403 | Missing or expired session / forbidden role or failed origin or CSRF check |
| 404 | Unknown item or unavailable public item, including drafts and withdrawn assets |
| 409 | Stale version, duplicate slug, forbidden state change, dependency or last active SuperAdmin |
| 413 / 423 / 429 | Oversize upload / locked account / rate limit with Retry-After |
| 500 / 503 | Unexpected failure / unavailable required service. Keep entered non-secret values and offer retry. |

Return positive integer IDs and versions. A CMS edit includes the version last read. On conflict return `STALE_VERSION` and offer reload. For DELETE send the version in If-Match. Never accept an actor, role override, audit time or raw storage key on content writes.

## Public endpoints

GET requires no account. Only published, eligible content and explicitly public fields may leave the server. All collection responses use `items` unless a named envelope appears below. A valid empty collection returns 200. Missing details return 404.

| Path and method | Request and success contract | Owner |
| --- | --- | --- |
| GET `/public/home` | `profile` or null, `impactSummary[]`, `featuredPrograms[]` (published, featured, year then contentId descending, permitted cover or null), `latestNews[]` with 0 to 3 items, `upcomingAgenda` object or null | TRD-01, TRD-02 |
| GET `/public/organization` | Optional periodId. Return profile, divisions, availablePeriods, selectedPeriodId or null, officers and teamPhotos. Omit unapproved photo fields and unapproved team photos. | TRD-01 |
| GET `/public/assistant` | No input. Return the published facts used by the chatbot, without officers, drafts, sample text or form links. The question never reaches the server. | TRD-01 |
| GET `/public/programs` | Combine divisionId, year, status, isFeatured with AND. Return summaries ordered by year then contentId descending. | TRD-02 |
| GET `/public/programs/:slug` | Published program, progressNotes, impactMetrics and eligible albums. Metric values are decimal strings. | TRD-02 |
| GET `/public/albums` and `/public/albums/:id` | List name, date, cover, approved count and optional published program. Detail adds eligible photos. Hide empty albums in both routes. | TRD-03 |
| GET `/public/news` and `/public/news/:slug` | Optional page. Return items, page, pageSize 9, totalItems and totalPages. Detail adds sanitized body. | TRD-03 |
| GET `/public/agendas` | Optional archived boolean defaults false. Upcoming ascending, archive descending, tie by contentId. | TRD-03 |
| GET `/public/recruitment` | Status, period, requirements, selectionFlow and formUrl only when Open. Missing configuration behaves as Closed. | TRD-03 |
| GET `/public/media/:id` | Serve approved WebP only while at least one eligible public use exists. Check consent and parent state on each request. No shared cache. | TRD-03 |
| GET `/public/settings` | Public contact fields, whatsappUrl, socialMediaLinks and hasCompanyProfile. Missing settings yield null contacts and empty links. | TRD-04 |
| GET `/public/company-profile` | Stream current PDF with safe attachment filename, or 404. Check current file at request time. | TRD-04 |
| POST `/public/messages` | Send consented fields with an opaque client-generated Idempotency-Key. Return 201 with confirmationId after commit. See replay rules. | TRD-04 |

Example submission. Provide the idempotency header separately and keep it for uncertain retries. Never include a credential in the body.

```json
{
  "fullName": "Pengirim Contoh",
  "institution": "Organisasi Contoh",
  "email": "contoh@example.invalid",
  "inquiryType": "Collaboration",
  "body": "Kami ingin berdiskusi tentang program pengabdian.",
  "dataConsent": true,
  "website": ""
}
```

An empty `website` is the honeypot default. Reject a filled honeypot with a generic 400 before persistence. Validate required fields, optional whatsappNumber, consent and TRD-04 inquiry type. A malformed email keeps the form intact.

Store only a hash of the submission key. Bind the first successful submission to its normalized fields while active. Repeat the same 201 response on identical retries without new mail. Reject mismatched or expired replays with 409. Never expose stored fields on replay.

Check the unique key and rate limit atomically. Roll back any duplicate reservation. A confirmed new submission gets a new key. A failed email cannot undo a save. Keep fields on 400, 429, timeout and 5xx. Clear after success or explicit cancel.

## Identity and authorization

Apply the following matrix on the server to every page, read, write and preview. Enforce the same policy when called from a Server Component. Restrict automated jobs to separate scheduler credentials. No account registration endpoint exists.

| Action | Visitor | Editor | SuperAdmin |
| --- | --- | --- | --- |
| Public reads and contact submission | Yes | Yes | Yes |
| Manage CMS, valid uploads, preview and publication | No | Yes | Yes |
| Open, filter and update inbox, redact notes | No | Yes | Yes |
| Manage account roles, status and invitations | No | No | Yes |
| Run scheduler or bootstrap from browser | No | No | No |

| Method and path | Required input | Result |
| --- | --- | --- |
| POST `/auth/login` | email, password | Session cookie and safe admin profile. Invalid credentials or inactive account 401. Fifth failure and lock window 423. |
| GET `/auth/me` | Session | Own adminId, name, email and role. Background checks never extend idle expiry. |
| POST `/auth/logout` | Session | Revoke current session and clear cookie. |
| POST `/auth/forgot-password` | email | Generic 202 for known and unknown accounts. Only eligible active accounts receive mail. |
| POST `/auth/reset-password` | token, newPassword, purpose Invite or Reset | Match stored purpose. Activate invited account or reset an active account. Reject expired, wrong-purpose or used links with 400. Require a fresh login. |
| GET `/admin/accounts` | SuperAdmin session | Account list with role, activation and lock status. Never include hashes or links. |
| POST `/admin/accounts` | name, email, role | Create inactive invitation and send setup link. Report delivery failure privately and allow resend. Duplicate normalized email returns 409. |
| POST `/admin/accounts/:id/invite` | Pending account | Replace old invitation and resend. Disabled former officers cannot use this route. |
| PATCH `/admin/accounts/:id` | role and/or isActive | Apply role/status change, enforce last-admin guard and revoke affected sessions and links. Pending users must complete setup first. |
| GET `/admin/messages` | Optional status and inquiryType | Return newest-first summaries and filtered counts by status. |
| GET `/admin/messages/:id` | Authorized session | Return permitted details and ordered history. Suppress personal data at expiry. |
| PATCH `/admin/messages/:id/status` | expectedStatus, status, optional note | Check expected state, change status and append actor/time in one transaction. Reject conflicts with 409. |
| POST `/admin/messages/:id/notes` | Nonblank note without personal data | Append history with identical old and new status. |
| DELETE `/admin/messages/:id/notes/:historyId` | Confirm redaction | Remove text permanently, retain event metadata and audit the redaction. |
| POST `/cron/maintenance` | Scheduler credential only | Run [maintenance](06-operations.md) and return aggregate counts. Do not log request credentials. |

Example transition request and response for an existing message.

```json
{"expectedStatus":"Resolved","status":"In Progress","note":"Perlu tindak lanjut."}
```

```json
{"messageId":12,"status":"In Progress","historyId":27}
```

The session profile carries only the current officer’s safe fields. Issue CSRF proof separately. See the [session and bootstrap procedure](06-operations.md) before implementing authentication.

## CMS contract

Use GET and POST `/admin/content/:type` for collections and creation. GET, PUT and DELETE `/admin/content/:type/:id` address individual items. For fixed records use GET and PUT at ID 1, allowing first creation there. A missing singleton returns 404 until created.

POST creates editorial items as Draft. PUT replaces editable fields, preserving publication state. A valid edit to a published item is live. To save privately first withdraw it. There is no simultaneous live version and private revision in the MVP. Confirm the public effect before applying.

POST `/admin/content/:type/:id/publish` and `/admin/content/:type/:id/withdraw` accept the current version. GET `/admin/preview/:type/:id` returns an authenticated preview of saved editorial content. GET `/admin/media/:id` streams a private preview for officers. No shared cache.

For new records the server allocates IDs and version 1. For a fixed record send version 0 only on first creation. Each successful mutation increments its version. A child change also increments the parent version. Return the updated record and version after a save.

Editable fields come from the TRD tables. Exclude generated IDs, versions, audit columns and system state. Accept foreign keys only to allowed records. Enforce transition routes for publishStatus and period activation. Use the role guard for every request.

For direct edits, show the proposed changes before saving. Confirm every delete. Reject unsupported methods with 405. Server-side permissions and field allowlists apply even when a button is hidden. Record the actor, action, entity and time in the same transaction.

| Type | Address and ownership | Save, visibility and deletion |
| --- | --- | --- |
| profile | Fixed 1, TRD-01 | Review and save live. No delete. |
| periods | periodId, TRD-01 | Create inactive. Use POST `/admin/periods/:id/activate` with version. Block deletion of active or populated periods. |
| divisions | divisionId, TRD-01 | Review and save live. Delete only when unused. |
| officers | officerId, TRD-01 | Review and save by period. Enforce portrait consent on every read. Confirm deletion. |
| team-photos | teamPhotoId, TRD-01 | Review and save by period. One photo per division, or per position in BPH. Everyone pictured must consent. Confirm deletion. |
| programs | contentId, TRD-02 | Draft, preview, publish, withdraw and delete. Confirm removal of metrics and notes. Albums survive unlinking. |
| progress-notes | noteId, TRD-02 | Require programId. Inherit program visibility and preview. Review live writes and deletes. |
| impact-metrics | metricId, TRD-02 | Same as notes. Prevent breaking a published featured program. |
| albums | albumId, TRD-03 | Draft, preview, publish, withdraw and delete with photos. Recheck linked featured programs. |
| photos | photoId, TRD-03 | Require albumId and assetId. Inherit album preview and visibility. Revocation overrides parent minimums. |
| news | contentId, TRD-03 | Draft, preview, publish, withdraw and delete. Check image and date on publication. |
| agendas | contentId, TRD-03 | Draft, preview, publish, withdraw and delete. Time determines archive view. |
| recruitment | Fixed 1, TRD-03 | Review and save Open or Closed. Close to remove the registration link. No delete. |
| download-file | Fixed 1, TRD-04 | Review validated PDF then replace atomically. No delete. |
| site-settings | Fixed 1, TRD-04 | Review contacts and social destinations then save live. No delete. |

### Upload contract

POST `/admin/upload/image` or `/admin/upload/pdf` with one multipart file on a capable server. On a constrained host use POST `/admin/upload/intent` with kind, sizeBytes and contentType. Return a short-lived, single-object private write grant and pending assetId.

After private transfer, POST to the same image or PDF endpoint with JSON containing assetId. Check owner, expiry and immutable object version. Finalize once from the server-validated bytes. Return 201 with assetId, kind, sizeBytes and image dimensions if applicable.

PUT `/admin/media/:id/consent` takes publicationConsent and a restricted consentRef for approval. Revocation requires no new evidence. Store usage alt text with the content. A withdrawn grant cannot be restored by ordinary content edits. See [operations](06-operations.md).

### Reference checks

Read in docs (2026-12-22). [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) and [password recovery](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html). Concrete product limits come from PRD-05.
