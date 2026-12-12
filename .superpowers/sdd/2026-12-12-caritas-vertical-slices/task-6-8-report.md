# Tasks 6-8 completion report

## Commits
- Task 6: `533225c`
- Task 7: `d0081d1`
- Task 8: `0b0655a`

## Verification
- `npm run verify`: 43 unit tests passed; lint and type-check passed.
- `npm run test:integration`: 4/4 passed.
- `npm run build`: production build passed.
- Production Playwright: 16/16 passed at 360×800.
- Backup/restore smoke: restored 4 listings, 2 published.
- `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities.
- `/api/health`: HTTP 200 in production-mode local smoke.
- `/api/ready`: correctly returned HTTP 503 for an HTTP loopback `NEXTAUTH_URL`; HTTPS is the required production configuration.

## Remaining decisions
- Authoritative ward register and verified rights.
- Production MFA, mail, HTTPS, hosting and monitoring.
- Staff roster, privacy/legal authority and retention approval.
- SD-11 contact fallback and chat evidence/appeal policy.
- Institutional acceptance and public-pilot authority.
