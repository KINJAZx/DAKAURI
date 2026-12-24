# PRD-05: CMS and Admin Authentication

Status: in build · Last updated: 2026-12-23
Owner: Core Officers, UKM DAKAURI UPJ
Source: UKM DAKAURI Website SRS v2.0 (2026-11-10)
Related: [TRD-05](../trd/05-cms-and-admin-authentication.md) and [acceptance plan](../architecture/04-test-plan.md)

## 1. Overview

This feature provides a built-in no-code Content Management System (CMS) panel and role-based authentication (`SuperAdmin` and `Editor`) for UKM DAKAURI officers. Current and future management periods can update all public content safely without programming skills.

## 2. Problem

Four of eight respondents described slow updates or the need for regular updates. Individual ownership of current accounts still needs confirmation (SRS tables 3.4 and 3.6).

## 3. Goals and non-goals

| Goals                                                                                                   | Non-goals                                                                                   |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| G1. Let authenticated officers manage public information without code and draft editorial content.| NG1. Won't: Allow public self-registration for admin accounts.                                     |
| G2. Enforce role-based access (`SuperAdmin` vs. `Editor`) and brute-force lockout protection.           | NG2. Won't: Build multi-step editorial approval workflows beyond `Draft` and `Published` (Phase 2).|
| G3. Keep all accounts and repositories under official organization ownership.                           | NG3. Won't: Integrate campus Single Sign-On (SSO).                                                 |

## 4. Users

| User        | What they do                                                           | What they need                                                 |
| ----------- | ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| Editor      | Logs in, manages content (FR-01 to FR-07), and handles inbox messages. | Simple no-code forms, draft preview, and delete confirmations. |
| Super Admin | Performs all Editor tasks and manages admin accounts and roles.        | Controls to add or deactivate officers safely during handover. |

## 5. Current and expected behavior

Today: No CMS exists. Content updates require manual file edits or social media posts.

Expected: Admins log in at `/admin/login` with email and password. Editors preview drafts and confirm deletions. Published changes appear within five minutes. Settings have a separate review and save step.

Super Admins also open `Accounts` to create accounts, assign roles, and activate or deactivate accounts. New admins set their password through an email invitation. At least one active SuperAdmin must remain after setup.

[Public design proposal](../architecture/02-design-system-motion-3d.md) (2026-12-23, assumed).

Officers keep their existing editor and administration screens. Publishing the profile, featured work, news or an agenda updates the corresponding public section. No additional scene editor, manual marker entry or access role is required.

Officers add team photos under "Foto Tim". They choose the period, division and photo, then set the size and position with a live preview.

## 6. User stories

- As an Editor, I want to save content as a draft and preview it so that I can check for errors before publishing.
- As a New Officer, I want to publish a news article in under 10 minutes with the admin guide so that handover is easy.
- As a Super Admin, I want to deactivate former officers' accounts so that only active officers can edit the website.

## 7. Requirements

Priorities follow SRS tables 3.9 to 3.12. Acceptance targets remain unmeasured.

### Functional

| ID    | Requirement                                                                                                                                                                                                                                                | Priority | Acceptance criteria                                                                                                                                                                                                                                                                       |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-08 | Manage FR-01 to FR-07 without code. Preview drafts, validate and publish, withdraw to draft, review settings, confirm deletes and record the actor and time. | Must | Private drafts return 404 publicly. Verify the first public response after five minutes, withdrawal, canceled and completed deletion, and audit records. A new officer publishes a news article in under ten minutes using the guide. |
| FR-10 | SuperAdmin invites officers by email and manages roles. Lock after five failed logins for 15 minutes. Recovery links last 60 minutes. Sessions expire after two idle hours. | Must | New admins set a password once by link. Test expiry, reuse, logout and role changes. Deny Editor account access. Concurrent deactivation and demotion must preserve an active SuperAdmin. Deactivating an Editor remains possible. |

### Non-functional

| ID     | Requirement                                                                                                                       | Priority | How we check it                                   |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------- |
| NFR-02 | Enforce HTTPS, minimum 10-character passwords hashed with bcrypt/Argon2, XSS/SQLi protection, and `.env` secrets.                 | Must     | Security access tests and malicious input tests.  |
| NFR-03 | Keep >= 99% monthly uptime, weekly backups, RPO <= 7 days, and RTO <= 24 hours.                                                   | Must     | Uptime monitor (INT-05) and backup restore drill. |
| NFR-07 | Keep the Git repository, README, admin guide and service accounts under organization control using official email. Maintain anonymous visit statistics and error logs. Only the domain may incur recurring cost. | Must | Inspect ownership, recovery access, expense inventory, aggregate visit counts and sanitized error records. Rehearse handover with a new officer. |

## 8. Constraints and assumptions

| #  | Constraint or assumption                                                                                       | Evidence                  |
| -- | -------------------------------------------------------------------------------------------------------------- | ------------------------- |
| C1 | Technical complexity for FR-08, FR-10, and NFR-02 is High due to uploads, RBAC, and lockout. (SRS Table 3.13)  | read in docs (2026-12-22) |
| C2 | Core Officers will appoint initial `SuperAdmin` and `Editor` officers in Weeks 1 to 3.                         | assumed                   |

## 9. Success metrics

Targets are proposed (assumed), pending measurement against SRS tables 3.10 and 3.21 and the linked acceptance plan.

| Metric                                      | Today         | Target        | How measured             |
| ------------------------------------------- | ------------- | ------------- | ------------------------ |
| Time for new officer to publish 1 news item | N/A           | < 10 minutes  | Handover test (TC-08)    |
| Publish-to-live propagation time            | Manual / slow | <= 5 minutes  | Integration test (TC-08) |
| Monthly uptime                              | No website    | >= 99%        | Uptime monitor (INT-05)  |

## 10. Scope and delivery

Built-in no-code CMS panel, authentication, lockout, password recovery, RBAC account management (FR-08, FR-10). Planned for Increment 2 (Weeks 5 to 6, before Increment 3 content modules per SRS table 3.22).

## 11. Decisions

| Decision                                                    | Why                                                                       | Alternatives rejected                         |
| ----------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------- |
| Limit roles to `SuperAdmin` and `Editor`.                   | Fits small student organization needs without extra complexity.           | Granular per-division RBAC permissions.       |
| Enforce 5-attempt lockout (15 min) and 2-hour idle timeout. | Protects admin accounts from brute-force attacks and shared laptop misuse.| Unlimited login attempts or permanent sessions.|
| Build integrated no-code CMS on Next.js 16 + PostgreSQL.    | Matches exact DAKAURI workflows, RBAC, and free-tier serverless limits.   | Separate headless CMS hosting or Payload v3.  |

## 12. Open questions and assumptions

| # | Decision or evidence needed | Evidence | Check by | Who decides | Status |
| --- | --- | --- | --- | --- | --- |
| Q1 | Appoint the initial `SuperAdmin` and `Editor` officers and confirm handover date. | assumed | Week 3 review | Core Officers | open |
| Q2 | Select the free-tier production host (Vercel or campus VPS) and managed PostgreSQL tier. | assumed | Week 3 review | Dev Team & Core Officers | open |
| Q3 | Confirm publishing authority, training participants, service ownership and escalation contact. | assumed | Week 2 officer interview | Chair and Core Officers | open |
