# Architecture 06. Deployment, privacy and recovery

Status: proposed · Last updated: 2026-12-22

Source: PRD-01 to PRD-05, SRS tables 3.8 to 3.10, section 3.9. Procedures below are proposed. No provider, uptime, cost, restore result or legal compliance is certified. Obtain decisions through the [decision register](../README.md).

## Environment and deployment

| Environment | Inputs and constraints | Check before use |
| --- | --- | --- |
| Local | Supported Node and PostgreSQL versions aligned with CI, private local media, test mail sink, synthetic seed only | Install from the future lockfile, migrate an empty database and rerun seed safely. Record commands in the root README. |
| Staging | Dedicated database, private bucket, test recipients, scheduler and production-like quotas | Run [acceptance cases](04-test-plan.md) including the actual transport limits. Never copy the production inbox. |
| Production | Organization accounts and official recovery email, HTTPS, verified DB TLS, private storage, approved domain | Record owner, quotas, free-tier eligibility, backup access, expiry and recovery contact. Only domain renewal may incur recurring cost. |

Server-only settings include database URL, storage location and credentials, mail credentials and recipients, trusted public origin, scheduler secret and separate session and rate-limit secrets. Keep local values in ignored environment files. Keep production secrets in the host vault.

The production server checks its settings at startup (`src/instrumentation.ts`). Every page answers 500, with the reason in the server log, without `DATABASE_URL`, `APP_ORIGIN` and three secrets of at least 32 characters, or with the sample values. It warns when mail is in console mode or `TRUST_PROXY` is off.

`MAIL_PROVIDER` accepts `smtp`, `resend` or `console`. Console mode prints the message locally and fails in production, so an invitation is never reported as sent when it was not. SMTP with a password requires TLS.

Migrate, seed, bootstrap and test commands read `.env.local`, then `.env`. Real environment variables win. The seed stops in production and on a remote database.

Before the first local secret, ignore all real environment files, backups, uploads and logs. Commit a placeholder-only example with the scaffold. Never expose secrets to public bundles, analytics, screenshots or Git. Rotate on access changes. Test that the old credentials fail.

1. Record the release revision, approved change and rollback owner. Verify a restorable encrypted database and media backup. Review migration SQL on staging and separate destructive cleanup from rollout.
2. Run compatible migrations once with the migration role. Deploy the app, verify health and asset access, enable scheduled jobs and inspect the first run. Confirm an organization-controlled administrator can sign in.
3. Smoke-test public pages, private previews, form persistence, notifications, publication, consent withdrawal and SEO. Record checks in architecture/04. If critical checks fail, stop writes, restore the compatible app revision and reconcile data before reopening.

## Account operations and request protection

Bootstrap through a one-time operator task on the trusted host. With a shared database lock, require an empty admin table and create only the nominated pending SuperAdmin. Send a single-use invitation to the approved mailbox. Keep admin access closed until setup succeeds.

If bootstrap mail fails, the operator can replace the pending link for that same initial account while no account has completed setup. Disable bootstrap once activated. Never seed a production password. Later invitations require an authenticated SuperAdmin.

Use purpose-bound random links with hashed tokens, one use and a proposed 60-minute invitation lifetime. The SRS requires a 60-minute reset lifetime. Reject at or after expiry. Generate links only for the configured origin. Mask secrets in logs and suppress referrer leakage.

Count five consecutive failed password checks per account. Lock for 15 minutes starting at the fifth. Do not extend the lock on rejected attempts. Clear the counter on successful login or lock expiry. Keep inactive accounts blocked. Throttle recovery and invite resend requests.

Rotate the session on login. Verify the account, current role and session server-side on every protected request. Expire at two hours since the last authenticated user action. Background polling, prefetches and failed requests do not extend the session.

Check trusted Origin and a session-bound CSRF token on cookie-authenticated writes, including multipart uploads and logout. Issue the token with the protected page or session response. Reject missing or invalid proof. Enforce trusted origin on browser auth forms. Use read-only GET.

Use private no-store responses for sessions, inbox, admin and previews. Never save passwords, reset links, tokens or contact details as drafts. On expiry clear sensitive UI data. Restore unsaved editorial fields only in memory after the same account signs back in. Clear on logout or account switch.

## Media lifecycle

SRS FR-04 and FR-07 use decimal MB. Accept up to 5,000,000 input bytes per image and 10,000,000 per PDF. Count actual file bytes separately from transport overhead. Enforce limits while reading. Reject excess before publication. Allow JPEG, PNG, WebP and PDF only.

The [Vercel Functions limits](https://vercel.com/docs/functions/limitations) reviewed on 2026-12-22 give a default 4.5 MB request limit. The larger option requires a paid configuration. On a constrained host use the private upload intent in [architecture/05](05-http-and-access.md).

A campus server may accept multipart directly after a real boundary test. For constrained hosting, prove private reads, processing memory, time limits, streaming downloads, quota and cleanup on staging before selection. Never reduce SRS limits silently.

1. Store pending objects outside public access. Use generated keys, restrict ownership, cap decoded pixels and validate real type and decoding. Reject MIME mismatches. Validate PDF structure and disallow active content. Serve PDF as attachment with a safe filename.
2. Apply image orientation, strip EXIF including GPS, resize up to 1920 px wide, convert to WebP at proposed quality 80 and verify dimensions. Keep the validated output private. Remove temporary input after processing, including failure paths.
3. Record the program lead's restricted evidence reference before authorizing publication, including guardian evidence where applicable. For non-person artwork record the rights review. Never expose evidence or raw storage paths. Keep gallery and officer consent false by default.
4. Require a Ready image, active asset permission, eligible public parent and trimmed alternative text. Officers and team photos also require photoConsent. Gallery photos require publicationConsent. Check news, cards, social previews and rich text too. Disallow arbitrary inline image URLs.
5. Withdrawing permission revokes all uses of that asset before the success response. Lock related rows, remove public references or withdraw incomplete parents, update listings and audit. Deny further requests, purge derivatives and request external removals.

Do not promise deletion from devices or third-party caches already holding a copy. Keep an incident record and ask the responsible officer to follow up. Restoring permission needs a new review. No automatic republication.

## Visibility and freshness

Use fresh server reads and no shared storage of responses for mutable public HTML, metadata, feeds, API results, optimized variants and media in the first release. Cache only immutable non-sensitive assets. Avoid prefetching protected content. Read the same eligibility rules on every public route.

This baseline avoids serving stale consent or drafts on a first visit. Measure the performance cost. If adding tagged caching later, document a blocking refresh strategy and prove it with TC-08.

[Next.js cache invalidation](https://nextjs.org/docs/app/api-reference/functions/revalidateTag) can serve stale content.

| Change | Public views to check after commit |
| --- | --- |
| Profile, period, division or officer | Home, About, period selector, program filters, portraits and metadata |
| Program, progress or metric | Lists, old and new slug, detail, linked albums, Home figures and 3D buttons |
| Media, album, news or agenda | Direct file, variants, cards, story detail, latest news, next event and archive |
| Recruitment, settings or PDF | Join, Partnership, footer, public settings and download |
| Every publication, withdrawal or slug change | Public REST, HTML, sitemap and social metadata. Private previews never enter public indexes. |

## Inbox, maintenance and observability

Count visitors by the address the trusted proxy appends to `X-Forwarded-For`. Set `TRUST_PROXY=true` behind a reverse proxy and `TRUST_PROXY_HOPS` to the number of proxies. Entries further left come from the visitor and are ignored.

Without a trusted proxy the app cannot identify visitors. They share one ceiling of 100 form submissions and 100 recovery requests per rolling hour. This replaces the earlier rule that treated everyone as one address with a limit of five.

Hash the address with a server secret. Count up to five committed distinct submissions per IP per rolling hour, excluding the left boundary.

Serialize per subject, sum unexpired event buckets and record the accepted hit atomically. Discard expired counters. Return 429 with a retry time when full or 503 when counting is unavailable. Keep messages out of analytics, logs, notification bodies and URLs.

Send the inbox notification after commit with a protected link and opaque identifier only. Apply a bounded timeout. Record failures for officers without repeating a submission. Contact partners outside the CMS. Exclude personal details from notes and redact errors immediately.

| Job | Proposed schedule and owner | Failure and repeat behavior |
| --- | --- | --- |
| POST `/api/v1/cron/maintenance` | Dev Team schedules hourly UTC on a trusted runner, including campus cron if necessary. Authenticate with a separate secret over TLS. | Reject missing or wrong credentials. Serialize runs. Log aggregate counts only. Alert operator on failure or a missed interval. Retry immediately and catch up on the next run. |
| Inbox retention | Same job. Compute expires_at as submitted_at plus 12 calendar months in UTC. Anonymize rows due through the next scheduled run, up to one hour early as proposed in PRD-04 Q3. | Mask reads and reject edits at the deadline, even during an outage. Escalate any late physical cleanup as an incident. Perform a supervised catch-up and verify no overdue PII. |
| Cleanup | Same job. Purge expired sessions, recovery tokens, rate counters and abandoned pending uploads after grant expiry. | Skip valid new objects. Retry storage cleanup independently. Never republish failed or revoked assets. |
| Availability and analytics, INT-05 | Dev Team checks public availability externally and reviews monthly success counts. Collect daily aggregate page counts by route template only. | Alert on outages. Report successful checks divided by scheduled checks. Investigate missing samples. Test log redaction before enabling collection. |

Retention replaces name, institution, email, WhatsApp and message text with `[ANONYMIZED]`, clears note text and retains only the random key hash for duplicate rejection. Append one System event and keep counts, inquiry type and status. Exclude already anonymous rows on repeat runs.

Use structured error records with event type, route template, status, timestamp and a random correlation ID. Exclude names, bodies, full URLs, IPs, tokens and cookies. Restrict access to operators. Confirm provider logging, retention, notices and incident contacts at the privacy review.

## Backup and restoration

Target monthly uptime >= 99%, RPO <= 7 days and RTO <= 24 hours. Take encrypted weekly database and private media snapshots with a common manifest. Monitor completion and rerun failures before the recovery point is missed. Verify the restore destination is isolated.

Keep backup access separate. Apply the same deadline to recoverable personal data. Proposed policy excludes inbox personal fields and note text from long-lived dumps. Protect recoverable recent fields separately with expiry-bounded backups. Prove expiration before production use.

Keep an independent, restricted register of revoked asset IDs and original deadlines for recovery. Never restore an older approval over a newer withdrawal. If the register is unavailable, suppress affected media until officers reconfirm permission.

1. Record outage start, last recoverable timestamp, snapshot IDs and operator. Restore into a fresh supported PostgreSQL instance and private storage. Keep public traffic, email and scheduled writes disabled.
2. Reapply withdrawals and redactions, anonymize overdue rows, clear restored sessions and links, then check counts, foreign keys, published content and allowed media. Require fresh login.
3. Test permission boundaries, CMS publishing, inbox and downloads. Record data loss interval and elapsed recovery time, verify targets with Core Officers and reopen traffic only after authorization. Destroy the drill environment securely.

## Reference checks

Read in docs (2026-12-22). [OWASP CSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) and [upload controls](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html). Test all controls after implementation.
