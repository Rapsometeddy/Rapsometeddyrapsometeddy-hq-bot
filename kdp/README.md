# KDP Publishing OS — Rapsometeddy HQ module

This additive, mobile-first KDP project workspace is served at `/kdp/`.

## First-stage capabilities
- Create and track projects through Research, Planning, Production, Quality Review and Ready for Manual Submission.
- Download a production brief and a starter outline for each project.
- Export project records as JSON and restore them from a JSON backup.
- View a release-safety checklist.
- Keep publication manual: there is no Amazon login, upload, submission, payment, advertising or publishing integration.

## Storage limitation
Project records currently use this browser's localStorage. They do not sync across devices or users. Export backups regularly; clearing browser data may erase records. The SQL file is a future backend schema only; it has not been applied and the frontend does not connect to it.

## Install
The root Vercel project serves static files. Once the reviewed branch is merged and deployed, open `/kdp/`.

## Safety
- Never store Amazon credentials, payment details, identity documents or private API keys in this module.
- Verify commercial rights for every asset.
- Check KDP's AI-generated-content disclosure requirements for each title.
- The final KDP account holder must meet Amazon's eligibility requirements.
- "Ready for Manual Submission" is a workflow status only, not a publish action.
- Do not treat a starter outline or generated brief as researched, fact-checked or publication-ready content.
