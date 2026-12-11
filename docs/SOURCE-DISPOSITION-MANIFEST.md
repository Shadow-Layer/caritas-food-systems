# SHA Reference Source Disposition Manifest

Reference identity: `0905a90180a792bda26b0ce2e358bdf20f451425`.

| Area | Disposition | Reason |
|---|---|---|
| Next.js App Router, React, TypeScript shell | Adapted | SHA framework remains the local baseline. |
| Credentials auth pattern | Adapted | Reimplemented with PostgreSQL; no MongoDB adapter. |
| Listing browse/detail and provider UI patterns | Adapted conceptually | Replaced with ward-first public projection and goods/services fields. |
| Inbox participant pattern | Adapted | Provider acceptance creates a conversation; only participants can access it. |
| Forum pattern | Adapted | Public read and sign-in-to-post; no inventory or housing roles. |
| Private report pattern | Adapted | Signed-in report data remains in a restricted staff queue. |
| Mongoose/MongoDB | Removed | PostgreSQL is the sole datastore. |
| `/api/seed` and legacy seed routes | Removed | Replaced by CLI migration/seed scripts. |
| Housing models, applications, landlords, tenants | Removed | No accommodation or housing workflow. |
| Bulk import, outreach, PDF, WhatsApp outreach | Removed | Out of scope. |
| MEGA, Ably, Resend, AWS/Amplify and live integrations | Removed/not copied | No paid or live service required. |
| Environment/credential files | Not copied | Never inspect values or commit secrets. |
| Legacy accounts, records and databases | Not copied | Only synthetic fixtures are seeded. |

This manifest records technical disposition, not a redistribution licence. Applicable third-party obligations remain open under SD-27.
