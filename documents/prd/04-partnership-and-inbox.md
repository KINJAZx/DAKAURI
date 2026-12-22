# PRD-04: Partnership and Inbox

Status: draft · Last updated: 2026-12-22 Owner: Core Officers, UKM DAKAURI UPJ Source: UKM DAKAURI Website SRS v2.0 (2026-11-10) Related: TRD `../trd/04-partnership-and-inbox.md`

## 1. Overview

This feature provides a public Partnership and Contact page (inquiry form, WhatsApp click-to-chat, and PDF company profile download) and an Admin Inbox to track follow-ups. It replaces untracked direct messages with a recorded, privacy-compliant workflow.

## 2. Problem

Today, partnership inquiries and public feedback arrive through personal WhatsApp chats with no central tracking (5 of 8 surveyed officers reported this). No audit trail shows who answered a sponsor inquiry. No dedicated channel exists for public feedback.

## 3. Goals and non-goals

| Goals                                                                                                         | Non-goals                                                                  |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| G1. Record all partnership, media, and feedback messages in one Admin Inbox with status tracking.             | NG1. Integrate WhatsApp Business API for automated two-way chat (Phase 2). |
| G2. Provide WhatsApp click-to-chat and PDF company profile download ($\le 10\text{ MB}$).                     | NG2. Process online donations or payment gateways (Phase 2).               |
| G3. Comply with Law No. 27 of 2022 on Personal Data Protection via explicit consent and 12-month anonymization.| NG3. Build a full CRM email client inside the admin panel.                 |

## 4. Users

| User                               | What they do                                                               | What they need                                                                |
| ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Potential Partner / Media / Public | Submits an inquiry, clicks WhatsApp, or downloads the company profile PDF. | Fast confirmation that DAKAURI received the message.                          |
| Editor / Super Admin               | Reviews incoming messages, updates status, and writes internal notes.      | Clear status filters (`New`, `In Progress`, `Resolved`) and follow-up history.|

## 5. Current and expected behavior

Today: Partners wait for an officer to send a PDF proposal manually. Inquiries have no status record.

Expected: Visitors open `Partnership and Contact`, complete the form with data consent, and receive instant confirmation. They can also click WhatsApp (`wa.me`) or download the PDF company profile. Admins open `Inbox` in the panel, filter messages, update status (`New` → `In Progress` → `Resolved`, or reopen), and add notes. The system logs every change.

## 6. User stories

- As a Potential Partner, I want to submit a sponsorship inquiry and download the company profile so that I can start collaboration fast.
- As an Editor, I want to update message status and add notes so that the team knows which inquiries are handled.
- As a Visitor, I want my personal data anonymized after 12 months so that my privacy stays protected.

## 7. Requirements

IDs are permanent. Priority is Must, Should, Could, or Won't. Mark unconfirmed items "(proposed)".

### Functional

| ID    | Requirement                                                                                                                                                                                                                                                                                                                                 | Priority | Acceptance criteria                                                                                                                                                                                                                                                                                                                |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-07 | Provide a form (name, institution, email, optional WhatsApp, inquiry type: `Sponsorship`/`CSR`/`Collaboration`/`Media`/`Feedback`/`Other`, message, data consent), WhatsApp click-to-chat (INT-02), and PDF company profile download ($\le 10\text{ MB}$). Validate input, block spam, save message, and send email notification (INT-01). | Must     | Given invalid email `"name@"`, when submitted, an error appears without clearing typed inputs. Given a valid submission, when sent, it appears in the Admin Inbox in $< 1\text{ minute}$. Given 6 submissions from one IP in 1 hour, the 6th is rejected. Given email delivery fails, the message is still saved.                  |
| FR-09 | Let authenticated admins view, filter, update status (`New`, `In Progress`, `Resolved`, reopen), and add notes to messages. Log admin and timestamp on every change. Anonymize messages older than 12 months automatically.                                                                                                               | Must     | Given a new message, when saved, status is `New`. Given an admin changes status, when saved, status history records admin and timestamp. Given a 13-month-old message, when retention runs, personal data is anonymized.                                                                                                           |

### Non-functional

| ID     | Requirement                                                                                        | Priority | How we check it                                   |
| ------ | -------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------- |
| NFR-02 | Enforce 5 submissions per IP per hour, honeypot anti-spam, and XSS/SQLi input protection.          | Must     | Automated rate-limit and malicious payload tests. |
| NFR-06 | Show privacy notice and require explicit consent checkbox. Keep personal data for max 12 months.   | Must     | Manual inspection and retention job test (TC-09). |

## 8. Constraints and assumptions

| \#  | Constraint or assumption                                                      | Evidence             |
| --- | ----------------------------------------------------------------------------- | -------------------- |
| C1  | Core Officers must provide the official DAKAURI email and WhatsApp number.    | SRS v2.0 Section 3.4 |
| C2  | Email notifications use a free-tier transactional email service (INT-01).     | SRS v2.0 Section 3.4 |

## 9. Success metrics

| Metric                          | Today             | Target                           | How measured                 |
| ------------------------------- | ----------------- | -------------------------------- | ---------------------------- |
| Message persistence reliability | Untracked chats   | 100% saved even if email fails   | Fault-injection test (TC-07) |
| Inbox visibility latency        | Manual forwarding | $< 1\text{ minute}$ after submit | End-to-end test (TC-07)      |

## 10. Scope and delivery

In scope: Partnership, contact, and feedback form, WhatsApp link, PDF download, Admin Inbox with status history and 12-month anonymization (FR-07, FR-09). Out of scope: WhatsApp Business API, online donations. Delivery: Increment 3 (Weeks 5–6).

## 11. Decisions

| Decision                                                          | Why                                                                                     | Alternatives rejected                                    |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Separate database save from email notification (non-blocking).    | Prevents losing partner leads if the free email service fails or hits a rate limit.     | Failing the form submission when SMTP fails.             |
| Anonymize messages after 12 months instead of deleting rows.      | Keeps aggregate inquiry counts while complying with Law No. 27 of 2022.                 | Keeping personal data forever or deleting counts.        |

## 12. Open questions and assumptions

| \#  | Question or assumption                                                                        | Who decides   | Status |
| --- | --------------------------------------------------------------------------------------------- | ------------- | ------ |
| Q1  | Confirm the official organization email, WhatsApp number, and PIC who handles messages.       | Core Officers | open   |
| Q2  | Provide the latest approved PDF company profile ($\le 10\text{ MB}$).                         | Core Officers | open   |
