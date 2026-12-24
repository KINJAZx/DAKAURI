# Architecture 01. PostgreSQL data model

Status: proposed · Last updated: 2026-12-22

Source: SRS tables 3.9 to 3.10 and figures 3.5 to 3.13, TRD-01 to TRD-05. First Drizzle migration generated at `drizzle/0000_broad_lake.sql` and applied to local PostgreSQL 14.20 (`ran (2026-12-22)`). `drizzle/0001_team_photo.sql` adds team photos (`ran (2026-12-24)`).

## Storage conventions

Use supported PostgreSQL, Drizzle ORM, the postgres driver and parameterized queries. Separate migration access from application access. Configure verified TLS outside development. Test pooling and prepared statement support with the chosen host.

Use snake_case in SQL and camelCase in JSON. Unless marked optional, fields are required. IDs are positive integer identities, foreign keys use matching types. Singletons use a fixed primary key constrained to 1. Missing singletons return the documented empty state.

Use TEXT for strings, BOOLEAN for flags and explicit enums for closed sets. Require nonblank unique slugs within programs, news and agendas. Reject duplicate metric names for the same program, unit and year.

Use UTC TIMESTAMPTZ for instants, DATE for civil dates, integer years and NUMERIC for exact metrics. Keep dates as YYYY-MM-DD and send instants in ISO 8601 UTC. Present events in Asia/Jakarta (proposed). Validate nonblank trimmed text and reject unknown enum values.

CMS tables 4 to 15, 18 and 19 carry updated_at, updated_by_admin_id referencing admin, and an integer version starting at 1. Set actor and time on the server. Retain admin identities for audit by deactivating accounts. Program, news and agenda also carry created_at.

The SRS names user-facing states in Indonesian. The TRDs specify the corresponding API fields. Map Sponsorship, CSR, Collaboration, Media, Feedback and Other to Sponsorship, CSR, Kolaborasi, Media, Kritik dan Saran and Lainnya.

## Relationships

```mermaid
erDiagram
    admin ||--o{ admin_session : owns
    admin ||--o{ password_reset_token : receives
    admin ||--o{ cms_audit : changes
    admin o|--o{ status_history : records
    period ||--o{ officer : groups
    division ||--o{ officer : assigns
    period ||--o{ team_photo : groups
    division ||--o{ team_photo : shows
    division ||--o{ program : runs
    division ||--o{ agenda : schedules
    program ||--o{ progress_note : tracks
    program ||--o{ impact_metric : measures
    program o|--o{ album : documents
    album ||--o{ photo : contains
    inbox_message ||--o{ status_history : records
    media_asset o|--o{ officer : portrait
    media_asset ||--o{ team_photo : pictures
    media_asset o|--o{ program : cover
    media_asset o|--o{ news : illustrates
    media_asset ||--o{ photo : supplies
    media_asset ||--o| download_file : supplies
```

Zero children are allowed while drafting. Publication rules below enforce minimum counts. Profile, site settings and recruitment are independent singletons. The diagram omits repeated editor references.

## Core tables

| # | Table | Keys, constraints and access paths |
| --- | --- | --- |
| 1 | `admin` | admin_id PK, normalized email unique, role SuperAdmin or Editor, nonnegative failed_attempts, optional locked_until. Invited accounts have no password and remain inactive. Track invited_at and activated_at. Active accounts require a password and activation date. |
| 2 | `admin_session` | session_id PK, admin_id FK cascade, unique token_hash, last_active_at and expires_at. Index admin_id and expiry. |
| 3 | `password_reset_token` | token_id PK, admin_id FK cascade, unique token_hash, purpose Invite or Reset, created_at, expires_at, optional used_at. Index admin and purpose. Invalidate previous unused links on resend. |
| 4 | `profile` | Singleton. Mission and values are JSONB arrays of nonblank strings, at least one mission and exactly five values. |
| 5 | `period` | period_id PK, end_year >= start_year, unique year pair, partial unique index for is_active true. Restrict deleting a populated or active period. |
| 6 | `division` | division_id PK, unique name, display_order default 0. Block deletion while officers, programs or agendas refer to it. |
| 7 | `officer` | officer_id PK, period_id and division_id FKs RESTRICT. Index both. Optional photo_id references media_asset, photo_consent defaults false, photo_alt required to show a portrait. |
| 8 | `program` | content_id PK, unique slug, division_id FK, optional cover_image_id and cover_alt, problem_statement and activities. Index publish_status, division_id, year and status. Check end_date >= start_date when supplied. |
| 9 | `progress_note` | note_id PK, program_id references program.content_id CASCADE. Index program_id, date DESC, note_id DESC. |
| 10 | `impact_metric` | metric_id PK, program_id references program.content_id CASCADE. Require nonblank name, unit, data_source, finite value and year. Index program_id. |
| 11 | `album` | album_id PK, optional program_id references program.content_id SET NULL. Index publish_status, activity_date DESC. |
| 12 | `photo` | photo_id PK, album_id FK CASCADE, asset_id FK, caption, alt_text and publication_consent default false for consent. Unique album_id and asset_id pair. Require nonblank alt text before publication. |
| 13 | `news` | content_id PK, unique slug, optional featured_image_id and featured_alt in draft, sanitized body. Index publish_status, publish_date DESC, content_id DESC. |
| 14 | `agenda` | content_id PK, unique slug, division_id FK, optional HTTPS link. Index publish_status, event_date_time, content_id. |
| 15 | `recruitment` | Singleton. Status Open or Closed. Open requires nonblank form_url in SQL and valid absolute HTTPS in the shared write validator. Closed omits the URL publicly. |
| 16 | `inbox_message` | message_id PK. Require `data_consent BOOLEAN NOT NULL CHECK (data_consent IS TRUE)`. Unique submission_key_hash of the random key, submitted_at, expires_at, status default New. Index expiry and (status, inquiry_type, submitted_at DESC). |
| 17 | `status_history` | history_id PK, message_id FK CASCADE, optional admin_id FK RESTRICT. Require actor_kind Admin with admin_id or System without it. Index message_id, timestamp and history_id. |
| 18 | `download_file` | Singleton. Unique asset_id FK to approved PDF, file_name and size_bytes in 1 to 10000000. Treat replacement as one atomic swap. |
| 19 | `site_settings` | Singleton. Store WhatsApp number, template, official email, social_media_links JSONB array and address. Permit only validated HTTPS social destinations. |
| 20 | `team_photo` | team_photo_id PK, period_id, division_id and photo_id FKs RESTRICT. Unique period, division and lowercase position; an empty position means the whole division. photo_alt required, photo_consent defaults false. Display values: is_cutout, width_pct from 30 to 140, offset_x and offset_y from -50 to 50. Revoking the media asset also clears photo_consent. |

## Supporting tables proposed for implementation

These three tables extend the 19 domain tables. Keeping one asset record per upload lets the server withdraw every reference at once. Audit rows survive deletion. A shared PostgreSQL counter avoids separate infrastructure. See [ADR-007](03-adrs.md).

| Table | Required fields and rules |
| --- | --- |
| `media_asset` | asset_id PK, unique private storage_key, kind Image or PDF, size_bytes, optional width and height required positive for images, state Pending, Ready or Revoked, optional grant_expires_at required while pending, publication_consent default false, optional restricted consent_ref, owner_admin_id FK, created_at and optional revoked_at. Index state and created_at. |
| `cms_audit` | audit_id PK, admin_id FK, action, entity_type, entity_id, occurred_at. Append on create, update, publish, withdraw, activate, revoke, account change and delete. Store no payload or credentials. Index entity_type, entity_id, occurred_at. |
| `rate_limit_bucket` | scope, subject_hash and window_start form the composite key. hit_count >= 0. Index window_start for cleanup. Store no raw IP. |

Media references restrict deletion. Check both asset and usage approval. Derive public URLs and dimensions from the asset and usage. Never expose storage keys, evidence references or private object URLs. Screen new uploads for reuse of revoked material during editorial review.

## Transaction rules

1. Lock the period selection before switching. Check the target exists before disabling the old selection. Activate exactly one target, audit and commit. Roll back on error. Refuse deleting the active period or a period with officers.
2. Serialize changes affecting the active SuperAdmin count under one shared transaction lock. Re-read actor permissions and target. Reject only a change leaving zero active SuperAdmins after bootstrap. Revoke affected sessions and tokens in the same transaction.
3. Lock the parent for child writes. Validate the resulting published aggregate on every insert, edit, move, delete and publish. Lock multiple parents in ascending ID order. Reject stale versions and roll back content and audit together.
4. Programs use Planned, In Progress or Completed independently of Draft or Published. Every featured publication needs a problem, activities, at least one permitted image and three distinct complete metrics. A draft may lack children. Validate sources even on individual metric writes.
5. Use Draft and Published for editorial rows. Only published agendas derive Archived for public display when event_date_time is earlier than the current instant. Never persist Archived. A reschedule changes membership immediately. Drafts stay private regardless of time.
6. A published album needs at least one eligible photo. A published news story needs a permitted image. On consent withdrawal, revoke the asset first and withdraw any invalid parent in the same transaction. Allow revocation even when the publication would otherwise fail validation.
7. Lock the message before status, note or retention writes. Validate the transition and expiry, then append history atomically. Keep status, actor and timestamp immutable. Redaction of note text is the only permitted history update. Record that action without retaining the original text.
8. In a transaction lock the account and verify link purpose, expiry, activity and unused state. Consume once and invalidate related links and sessions. Count login failures atomically. Serialize the first account bootstrap and reject a second initialization.

For publication visibility, consent, jobs and backup recovery see [operations](06-operations.md). For roles, version checks and status codes see [HTTP contracts](05-http-and-access.md).

## Evidence

Read in docs (2026-12-22). [PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html) and [constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) inform the shared lock and explicit null checks. Concurrent writes and restore drills remain untested.
