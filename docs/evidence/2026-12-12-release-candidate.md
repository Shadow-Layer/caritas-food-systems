# Release Candidate Evidence — 12 December 2026

- Worktree: `Shadow-Layer/caritas-food-systems`
- SHA reference: `0905a90180a792bda26b0ce2e358bdf20f451425`
- SHA reuse: owner states that they own SHA; third-party dependency/asset/contributor obligations remain subject to review before redistribution
- Test database: local disposable PostgreSQL 16 on `127.0.0.1:5432`
- Unit tests: 19 passed
- PostgreSQL integration test: 1 passed
- Type-check: passed
- Lint: passed
- Production build: passed
- Mobile Playwright smoke: 3 passed at 360×800
- Public API privacy smoke: passed; no phone/SMS/WhatsApp fields returned
- Staff route smoke: unauthenticated route returned 307 redirect
- Browser chat journey: buyer PENDING request then provider ACCEPTED it in separate authenticated contexts
- Backup/restore smoke: `bash scripts/backup-restore-smoke.sh caritas-postgres caritas_restore_smoke` restored 2 listings and 2 published listings

Caveats:

- Browser evidence is Chromium emulation at a mobile viewport, not real-device evidence.
- The ward register is synthetic and not authoritative.
- SD-11 fallback and live publication policy remain open.
- No public deployment, real data, paid service or real user was used.
