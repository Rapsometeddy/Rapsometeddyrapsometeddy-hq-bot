# Rapsometeddy n8n Automation Architecture

Status: architecture proposal only. No n8n instance has been deployed, no credentials have been added, and no production workflows have been activated.

## 1. Goals and non-goals

- Use n8n Community Edition as an orchestration layer across the Rapsometeddy ecosystem.
- Keep every existing application as the owner of its current features and data.
- Prefer R0 infrastructure; do not buy a VPS, subscribe to a hosting plan, or consume paid API credits.
- Build and test workflows in disabled/manual mode before any activation.
- Prepare drafts, plans, reports, and approval queues only.
- Never publish, schedule, send messages, contact prospects/suppliers, submit books, spend money, sign agreements, merge code, or deploy automatically.

## 2. Current inspected architecture

| System | Existing role / constraint | n8n integration role |
|---|---|---|
| HQ Bot | Telegram command interface on Vercel serverless; existing draft states and manual publishing command | Future authenticated event gateway and status reporting; do not replace Telegram commands |
| Content Machine | Next.js/Vercel media pipeline; renderer has a 60-second API execution ceiling | Submit bounded preparation/render jobs and collect status; keep heavy rendering in its existing renderer |
| Anime Studio | Existing episode/storyboard production workspace | Prepare episode briefs and track stages; no YouTube upload |
| Voice Studio / STUDIO R | Existing specialist media applications | Coordinate preparation requests only after API contracts are verified |
| KDP Publishing OS | Existing HQ project/workspace under development | Prepare manuscript metadata, checklists and export packages; no KDP submission |
| YouTube Growth OS | Existing Content Machine workspace/PR | Collect analytics when a supported source is connected; prepare title/description/thumbnail briefs |
| Business OS | Early Next.js + Supabase direction | Prepare internal lead/service records and reports; no outreach |
| Rapabi Digital | Static website; Vercel deployment currently protected by SSO | Prepare enquiry summaries only if an approved intake endpoint is added; no email or WhatsApp sends |
| Rapabi Global | Brokerage workflow concept across five divisions | Prepare matching/quote/commission briefs; no supplier or customer contact |
| Trader / Sports Predictor | Separate projects outside this automation rollout | Excluded from n8n workflows; no betting picks, bet placement, or trade execution |

The inspected HQ README documents the existing manual draft and publishing states. The Content Machine README documents its bounded Vercel renderer. Those constraints remain authoritative until each application is inspected again before integration.

## 3. Hosting decision: free-first, not deployed yet

n8n Community Edition is free software, but a reliable always-on host and persistent storage are still required.

- Existing Vercel projects are serverless application deployments, not an inspected persistent Docker host for n8n.
- The current Supabase project must not be assumed available or reused until its status, access, capacity, and isolation are verified.
- A phone-only local process is not a dependable 24/7 automation host.
- A time-limited cloud trial is suitable only for a temporary proof of concept, not the permanent free production plan.
- Do not purchase a VPS or enter payment details.

**Deployment gate:** first identify an actually free, always-on Docker-compatible host with persistent storage, acceptable limits, and a stable HTTPS endpoint. If no such option is available, keep the design and workflow files prepared but do not deploy. Do not claim an unreliable free tier is production-ready.

Recommended initial topology once a suitable host is independently verified:
- One n8n Community Edition instance in Docker.
- One persistent volume for n8n data and encryption key.
- SQLite for a small single-instance pilot; consider PostgreSQL only if a verified free persistent database is available and operationally justified.
- No Redis/queue mode for the first pilot.
- TLS/HTTPS in front of the instance.
- Daily export/backup plan before storing important workflow credentials.

## 4. Logical architecture

```text
Telegram / approved manual trigger
             |
             v
       Rapsometeddy HQ Bot
             |
      authenticated event
             v
        n8n Orchestrator
   /       |       |       \
Content   KDP    Anime   Business
   |       |       |       |
Existing specialist applications and APIs
             |
             v
    Draft / report / status result
             |
             v
        HQ approval queue
```

n8n coordinates jobs; it does not become the source of truth for application-specific records. Each app continues to own its own data and business logic.

## 5. Workflow catalogue

| Workflow ID | Purpose | Trigger | Allowed result |
|---|---|---|---|
| WF-00 | Health and dependency monitor | Manual / scheduled after deployment approval | Read-only status report |
| WF-01 | HQ command router | Authenticated HQ event | Normalized job record and route decision |
| WF-02 | Content preparation | Approved internal request | Text, image and video drafts; render status |
| WF-03 | KDP preparation | Manual project trigger | Metadata, manuscript checklist and export package |
| WF-04 | Anime episode preparation | Manual project trigger | Episode brief, scene checklist and production status |
| WF-05 | YouTube growth research | Manual / scheduled read-only collection | Analytics summary and content recommendations |
| WF-06 | Business OS reporting | Manual / scheduled read-only collection | Lead/service summaries and draft reports |
| WF-07 | Rapabi Global matching | Manual request | Supplier/service comparison brief and commission worksheet |
| WF-08 | Approval queue digest | Scheduled read-only query | Pending item IDs, titles, dates and statuses only |
| WF-09 | Error and retry monitor | Workflow error trigger | Error summary and retry recommendation |

All scheduled triggers remain disabled until a host is approved and the owner explicitly approves activation.

## 6. Safety and approval model

The default state for every workflow is disabled or manual.

- **Prepare-only allowlist:** create internal drafts, generate files, validate data, summarize records, render private previews, and report statuses.
- **Blocked actions:** publish/post, schedule public content, email, DM, WhatsApp messages, supplier/customer outreach, KDP upload/submit, payments, purchases, contracts/signatures, code merges, production deployments, and account/security changes.
- Do not connect publishing credentials to n8n in the prepare-only phase.
- Do not create a generic "execute arbitrary action" workflow.
- No workflow may call HQ Bot's existing /publish command or equivalent publishing endpoint.
- Keep existing manual controls intact; n8n must not alter them.
- Every job carries a unique job ID, source, requested action, status, timestamps, and an idempotency key.
- Require authenticated webhooks, HTTPS, least-privilege credentials, input validation, and fail-closed behavior.
- Redact secrets and personal data from execution logs.
- Retry only safe, idempotent internal operations; never blindly retry external side effects.

## 7. Integration contract

Before connecting any application, inspect its current routes, authentication, request/response shape, environment-variable names, data ownership, rate limits, and deployment status.

Preferred integration order:
1. Read-only health/status endpoint.
2. Draft-preparation endpoint.
3. Job-status endpoint.
4. Authenticated HQ event relay.
5. Manual human review of the returned draft.

Use existing endpoints where they already exist. Add a new endpoint only in a separate reviewed change, without changing existing routes. Secrets belong in n8n credentials or server-side environment variables, never in workflow JSON, browser code, Git, or Telegram messages.

## 8. Phased rollout

### Phase 0 — Inspection (current)
- Inspect repositories and current PRs.
- Confirm hosting and database availability.
- Map existing endpoints and credentials by variable name only.
- No production changes.

### Phase 1 — Offline design
- Create disabled workflow templates.
- Define input/output schemas and test fixtures.
- Review all nodes for external side effects.
- Export workflow JSON for versioned review.

### Phase 2 — Safe proof of concept
- Only after a suitable free host is verified and explicitly approved.
- Connect one read-only health workflow first.
- Then test one draft-only Content Machine workflow with dummy data.
- Verify retries, duplicate prevention, logs, and manual stop controls.

### Phase 3 — Expand by application
- Add KDP, Anime, YouTube, Business OS, Rapabi Digital and Rapabi Global one at a time.
- Each integration requires its own endpoint inspection and test approval.
- Keep all workflows prepare-only.

### Phase 4 — Operational review
- Review backups, uptime, credential rotation, execution retention, error alerts, and resource limits.
- No transition to publishing or external communication is included in this plan.

## 9. Acceptance checklist

- [ ] A genuinely free and persistent Docker host is verified.
- [ ] No payment method or paid service is required.
- [ ] Existing app routes and data remain unchanged.
- [ ] n8n credentials are stored securely and are not committed.
- [ ] All workflows are disabled by default.
- [ ] No publish/send/contact/submit/payment node exists in the prepare-only workflows.
- [ ] Duplicate events do not create duplicate jobs.
- [ ] Failures are visible and safe to retry.
- [ ] A phone browser can access the secured n8n editor.
- [ ] Backup and restore are tested before production use.
- [ ] Explicit approval is obtained before deployment or activation.

## 10. Current status

Architecture document only. No n8n workflow has been imported or activated. No host has been selected or deployed. No application integration, credential change, public communication, publication, merge, or production deployment has been performed.
