# KDP Publishing OS — Rapsometeddy HQ module

This module is an additive, mobile-first KDP project workspace served at `/kdp/`.

## Current first-stage capabilities
- Create and track book projects across Research, Planning, Production, Quality Review and Ready for Manual Submission.
- Create a downloadable production brief for each project.
- Export project records as JSON.
- Keep a release safety checklist visible.
- Keep KDP publishing manual: this module has no Amazon login, upload, submission, payment, advertising or publishing integration.

## Important storage limitation
The first-stage browser workspace stores projects in that browser's localStorage. Records are not synced across devices or users. Export JSON backups regularly. A later backend connection can use the separate SQL migration in `kdp/schema.sql`, after the existing Supabase project and schema have been verified.

## Install
The root Vercel project serves static files. The module is available at `/kdp/` after the branch is merged and deployed.

## Safety
- Do not store Amazon credentials, payment details, identity documents, or private API keys in this module.
- Verify commercial rights for every asset.
- KDP AI-generated-content disclosure requirements must be checked for each title.
- The final KDP account holder must meet Amazon's eligibility requirements.
- Moving a project to "Ready for Manual Submission" is a workflow status only, not a publish action.
