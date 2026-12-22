# UKM DAKAURI Website: Product and Technical Documentation

Official public website and no-code CMS for UKM DAKAURI at Universitas Pembangunan Jaya (UPJ). The site presents the organization profile, work programs, impact portfolio, photo documentation, news, agendas, recruitment status, and partnership contact. Authenticated officers manage all content and inbox inquiries through an admin panel.

All PRDs are currently `draft` and all TRDs are `proposed`. No application code is implemented yet. Update document statuses in the same commit as the code when features land.

| Folder                            | Holds                                                  |
| --------------------------------- | ------------------------------------------------------ |
| [prd/](prd/README.md)             | What the system does, who it serves, and why.          |
| [trd/](trd/README.md)             | How it is built, interfaces, rules, and failure modes. |
| [templates/](templates/README.md) | PRD and TRD templates plus the agent guide.            |

Source: UKM DAKAURI Website SRS v2.0 (2026-11-10). Last reviewed: 2026-12-22.

## Product type

Public web application with an integrated or headless CMS and REST API. Framework, CMS, media storage, and transactional email providers are open decisions for Week 3. Target delivery is under 3 months (8-week plan). Recurring cost is limited to the domain name; hosting uses a free tier or campus facility.

Checks skipped, each with a reason:

| Check                                | Why skipped                                                                                |
| ------------------------------------ | ------------------------------------------------------------------------------------------ |
| Campus SSO integration               | Out of scope for MVP. Admin login uses email and password with lockout (TRD-05).           |
| Payment gateway and online donations | Out of scope for MVP (Phase 2).                                                            |
| WhatsApp Business API                | Out of scope for MVP. Partnership page uses a `wa.me` click-to-chat link (PRD-04).         |
| Offline sync                         | No offline editing is needed. Public pages and admin actions require a network connection. |
| Binary size                          | No client binary ships. Page payload and image sizes are covered by NFR-01.                |
| Multi-language public site           | Out of scope for MVP (Phase 2).                                                            |

Checks applied: SEO (PRD-01 NFR-05, PRD-02 NFR-05), page-load budget (PRD-01 NFR-01, PRD-02 NFR-01, PRD-03 NFR-01), accessibility (PRD-01 NFR-04, PRD-03 NFR-04), session security and RBAC (PRD-05 NFR-02, TRD-05), rate limiting and anti-spam (PRD-04 NFR-02, TRD-04), data retention and privacy (PRD-01 NFR-06, PRD-03 NFR-06, PRD-04 NFR-06, TRD-04), uptime and backups (PRD-05 NFR-03), and handover ownership (PRD-05 NFR-07).

## Evidence tags

Every unverified claim carries one tag in the `Evidence` column of constraints and open items.

| Tag                   | Meaning                                              |
| --------------------- | ---------------------------------------------------- |
| `assumed`             | Believed to be true. No source read and nothing run. |
| `read in docs (date)` | A current doc was read. Nothing was run.             |
| `ran (date)`          | Executed against the real service, with the date.    |

Open items in TRDs also name a `Check by` target date or milestone.
