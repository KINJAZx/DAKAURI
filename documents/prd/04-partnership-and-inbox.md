# PRD-04: Partnership and Inbox

Status: in build · Last updated: 2026-12-23
Owner: Core Officers, UKM DAKAURI UPJ
Source: UKM DAKAURI Website SRS v2.0 (2026-11-10)
Related: [TRD-04](../trd/04-partnership-and-inbox.md) and [acceptance plan](../architecture/04-test-plan.md)

## 1. Overview

This feature provides a public Partnership and Contact page (inquiry form, WhatsApp click-to-chat, and PDF company profile download) and an Admin Inbox to track follow-ups. It replaces untracked direct messages with a recorded, workflow with consent and a retention limit.

## 2. Problem

The current process lacks a follow-up record. Two of eight respondents asked for a feedback channel. See SRS tables 3.4 and 3.6.

## 3. Goals and non-goals

| Goals                                                                                                         | Non-goals                                                                  |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| G1. Record all partnership, media, and feedback messages in one Admin Inbox with status tracking.             | NG1. Won't: Integrate WhatsApp Business API for automated two-way chat (Phase 2). |
| G2. Provide WhatsApp click-to-chat and PDF company profile download (<= 10 MB).                               | NG2. Won't: Process online donations or payment gateways (Phase 2).               |
| G3. Require explicit consent and limit personal data retention to 12 months.| NG3. Won't: Build a full CRM email client inside the admin panel.                 |

## 4. Users

| User                               | What they do                                                               | What they need                                                                |
| ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Potential Partner / Media / Public | Submits an inquiry, clicks WhatsApp, or downloads the company profile PDF. | Fast confirmation that DAKAURI received the message.                          |
| Editor / Super Admin               | Reviews incoming messages, updates status, and writes internal notes.      | Clear status filters (`New`, `In Progress`, `Resolved`) and follow-up history.|

## 5. Current and expected behavior

Today: Partners wait for an officer to send a PDF proposal manually. Inquiries have no status record.

Expected: Visitors open `Partnership and Contact`, complete the form with data consent, and receive confirmation after the message is saved. They can also click WhatsApp (`wa.me`) or download the PDF company profile.

Admins open `Inbox` in the panel, filter messages, update status (`New`, `In Progress`, `Resolved`, or reopen resolved messages), and add notes. The system logs every change in an history with immutable event metadata.

Use Sponsorship, CSR, Collaboration, Media, Feedback or Other. The footer and Partnership page share the official email, address and social links. WhatsApp is offered on Partnership only. The footer links to all eight public destinations. Follow up outside the website.

[Public design](../architecture/02-design-system-motion-3d.md) built on `ARYA` (2026-12-23). Visual approval is pending.

Use the linked rings above Kemitraan & kontak. “Hubungi kami” takes visitors to the channels and form. Keep the PDF state, message fields and privacy notice visible independently of the animation.

Kemitraan in the header and “Jadi mitra” on Home open the same contact page. On phones stack the official contacts and PDF above the form. Keep consent, errors and confirmation readable without a moving backdrop. The officer inbox keeps its current layout.

## 6. User stories

- As a Potential Partner, I want to submit a sponsorship inquiry and download the company profile so that I can start collaboration fast.
- As an Editor, I want to update message status and add notes so that the team knows which inquiries are handled.
- As a Visitor, I want my personal data anonymized by the 12-month deadline so that my privacy stays protected.

## 7. Requirements

Priorities follow SRS tables 3.9 to 3.12. Acceptance targets remain unmeasured.

### Functional

| ID    | Requirement                                                                                                                                                                                                                                                                                                                     | Priority | Acceptance criteria                                                                                                                                                                                                                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-07 | Collect name, institution, email, optional WhatsApp, inquiry type, message and consent. Offer WhatsApp, a PDF up to 10 MB and editable social links (INT-02 and INT-04). Save before notifying via INT-01. | Must | Keep fields on validation, network, server and rate-limit errors. A valid inquiry appears in under one minute even if email fails. Repeating the same submission after a timeout creates one record. Verify PDF, WhatsApp and social links. |
| FR-09 | Authenticated officers filter messages, read details and counts, change status, reopen resolved cases and add internal notes. Preserve history and anonymize automatically. | Must | Verify New, In Progress, Resolved and reopening to In Progress. Record actor and time for transitions and notes. By the 12-month deadline, remove personal fields from every status. Anonymized records cannot be reopened. |

### Non-functional

| ID     | Requirement                                                                                      | Priority | How we check it                                   |
| ------ | ------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------- |
| NFR-02 | Enforce 5 submissions per IP per hour, honeypot anti-spam, and XSS/SQLi input protection.        | Must     | Automated rate-limit and malicious payload tests. |
| NFR-06 | Show privacy notice and require explicit consent checkbox. Keep personal data for max 12 months. | Must     | Manual inspection and retention job test (TC-09). |

## 8. Constraints and assumptions

| #  | Constraint or assumption                                                                   | Evidence                  |
| -- | ------------------------------------------------------------------------------------------ | ------------------------- |
| C1 | Core Officers must provide the official DAKAURI email and WhatsApp number. (SRS Sec. 3.4)  | read in docs (2026-12-22) |
| C2 | Email notifications use a free-tier transactional email service (INT-01). (SRS Sec. 3.4)   | read in docs (2026-12-22) |

## 9. Success metrics

Targets are proposed (assumed), pending measurement against SRS tables 3.10 and 3.21 and the linked acceptance plan.

| Metric                          | Today             | Target                      | How measured                 |
| ------------------------------- | ----------------- | --------------------------- | ---------------------------- |
| Message persistence reliability | Untracked chats   | 100% saved if email fails   | Fault-injection test (TC-07) |
| Inbox visibility latency        | Manual forwarding | < 1 minute after submit     | End-to-end test (TC-07)      |

## 10. Scope and delivery

Partnership, contact, and feedback form, WhatsApp link, PDF download, Admin Inbox with status history and 12-month anonymization (FR-07, FR-09). Planned for Increment 3 (Weeks 5 to 6).

## 11. Decisions

| Decision                                                       | Why                                                                                | Alternatives rejected                            |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------ |
| Separate database save from email notification (non-blocking). | Prevents losing partner leads if the free email service fails or hits a rate limit.| Failing the form submission when SMTP fails.     |
| Anonymize messages by the 12-month deadline instead of deleting rows.   | Keeps aggregate inquiry counts without retaining contact details.            | Keeping personal data forever or deleting counts.|

## 12. Open questions and assumptions

| # | Decision or evidence needed | Evidence | Check by | Who decides | Status |
| --- | --- | --- | --- | --- | --- |
| Q1 | Confirm the official organization email, WhatsApp number, and PIC who handles messages. | assumed | Week 3 review | Core Officers | open |
| Q2 | Provide the latest approved PDF company profile (<= 10 MB). | assumed | Week 3 review | Core Officers | open |
| Q3 | Review the privacy notice, proposed cleanup up to one hour before expiry, backup handling and evidence of photo permissions. | assumed | Week 3 data review | Core Officers and campus privacy contact | open |
