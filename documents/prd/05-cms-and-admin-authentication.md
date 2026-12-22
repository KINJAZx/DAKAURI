# PRD-05: CMS and Admin Authentication

Status: draft · Last updated: 2026-12-22 Owner: Core Officers, UKM DAKAURI UPJ Source: UKM DAKAURI Website SRS v2.0 (2026-11-10) Related: TRD `../trd/05-cms-and-admin-authentication.md`

## 1. Overview

This feature provides a no-code Content Management System (CMS) panel and role-based authentication (`SuperAdmin` and `Editor`) for UKM DAKAURI officers. Current and future management periods can update all public content safely without programming skills.

## 2. Problem

Today, content updates are slow and depend on individuals who hold personal social media credentials. When a management period ends, handover is hard if website updates require code changes.

## 3. Goals and non-goals

| Goals                                                                                                   | Non-goals                                                                                  |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| G1. Let authenticated officers create, edit, draft, publish, and delete all public content without code.| NG1. Allow public self-registration for admin accounts.                                    |
| G2. Enforce role-based access (`SuperAdmin` vs. `Editor`) and brute-force lockout protection.           | NG2. Build multi-step editorial approval workflows beyond `Draft` and `Published` (Phase 2).|
| G3. Keep all accounts and repositories under official organization ownership.                           | NG3. Integrate campus Single Sign-On (SSO).                                                |

## 4. Users

| User        | What they do                                                           | What they need                                                 |
| ----------- | ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| Editor      | Logs in, manages content (FR-01 to FR-07), and handles inbox messages. | Simple no-code forms, draft preview, and delete confirmations. |
| Super Admin | Performs all Editor tasks and manages admin accounts and roles.        | Controls to add or deactivate officers safely during handover. |

## 5. Current and expected behavior

Today: No CMS exists. Content updates require manual file edits or social media posts.

Expected: Admins log in at `/admin/login` with email and password. Editors manage content as `Draft` or `Published` (visible publicly within 5 minutes) and see a confirmation dialog before deleting. Super Admins also open `Accounts` to create accounts, assign roles, and activate or deactivate accounts. The system always keeps at least 1 active `SuperAdmin`.

## 6. User stories

- As an Editor, I want to save content as a draft and preview it so that I can check for errors before publishing.
- As a New Officer, I want to publish a news article in under 10 minutes with the admin guide so that handover is easy.
- As a Super Admin, I want to deactivate former officers' accounts so that only active officers can edit the website.

## 7. Requirements

IDs are permanent. Priority is Must, Should, Could, or Won't. Mark unconfirmed items "(proposed)".

### Functional

| ID    | Requirement                                                                                                                                                                                                                                                            | Priority | Acceptance criteria                                                                                                                                                                                                                                                                               |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-08 | Provide a no-code CMS panel for authenticated admins to manage all FR-01 to FR-07 content, file uploads, and site settings. Support `Draft`/`Published`, delete confirmation, and audit trail (timestamp + admin).                                                     | Must     | Given a `Draft` item, it does not appear publicly. Given an item is published, it appears publicly within 5 minutes. Given an admin clicks Delete, a confirmation prompt appears. Given a new officer uses the admin guide, they publish 1 news item in $< 10\text{ minutes}$.                      |
| FR-10 | Authenticate admins by email and password. Lock the account for 15 minutes after 5 failed attempts. Provide 60-minute password recovery links. Expire idle sessions after 2 hours. Restrict account management to `SuperAdmin` and keep $\ge 1$ active `SuperAdmin`.     | Must     | Given 5 failed logins, the account locks for 15 minutes. Given an `Editor` opens Account Management, access is denied. Given only 1 active `SuperAdmin` exists, when deactivating them, the system rejects the action.                                                                            |

### Non-functional

| ID     | Requirement                                                                                                                          | Priority | How we check it                                   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------- |
| NFR-02 | Enforce HTTPS, minimum 10-character passwords hashed with bcrypt/Argon2, XSS/SQLi protection, and `.env` secrets.                    | Must     | Security access tests and malicious input tests.  |
| NFR-03 | Keep $\ge 99\%$ monthly uptime, weekly backups, RPO $\le 7\text{ days}$, and RTO $\le 24\text{ hours}$.                              | Must     | Uptime monitor (INT-05) and backup restore drill. |
| NFR-07 | Keep Git repository, README, admin guide, and service accounts under official organization email. Limit recurring cost to domain.    | Must     | Handover inspection and live demonstration.       |

## 8. Constraints and assumptions

| \#  | Constraint or assumption                                                                                         | Evidence            |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------------- |
| C1  | Technical complexity for FR-08, FR-10, and NFR-02 is High due to file uploads, RBAC, lockout, and sanitization.  | SRS v2.0 Table 3.13 |
| C2  | Core Officers will appoint initial `SuperAdmin` and `Editor` officers in Weeks 1–3.                              | assumed             |

## 9. Success metrics

| Metric                                      | Today         | Target                 | How measured             |
| ------------------------------------------- | ------------- | ---------------------- | ------------------------ |
| Time for new officer to publish 1 news item | N/A           | $< 10\text{ minutes}$  | Handover test (TC-08)    |
| Publish-to-live propagation time            | Manual / slow | $\le 5\text{ minutes}$ | Integration test (TC-08) |
| Monthly uptime                              | No website    | $\ge 99\%$             | Uptime monitor (INT-05)  |

## 10. Scope and delivery

In scope: No-code CMS panel, authentication, lockout, password recovery, RBAC account management (FR-08, FR-10). Out of scope: Public registration, campus SSO. Delivery: Increment 2 (Weeks 5–6).

## 11. Decisions

| Decision                                                    | Why                                                                           | Alternatives rejected                           |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------- |
| Limit roles to `SuperAdmin` and `Editor`.                   | Fits small student organization needs without extra complexity.               | Granular per-division RBAC permissions.         |
| Enforce 5-attempt lockout (15 min) and 2-hour idle timeout. | Protects admin accounts from brute-force attacks and shared laptop misuse.    | Unlimited login attempts or permanent sessions. |

## 12. Open questions and assumptions

| \#  | Question or assumption                                                            | Who decides              | Status |
| --- | --------------------------------------------------------------------------------- | ------------------------ | ------ |
| Q1  | Appoint the initial `SuperAdmin` and `Editor` officers and confirm handover date. | Core Officers            | open   |
| Q2  | Select the specific CMS and hosting stack that runs on a free tier.               | Dev Team & Core Officers | open   |
