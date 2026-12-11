# Release Candidate Evidence — 12 December 2026

- Worktree: `Shadow-Layer/caritas-food-systems`
- SHA reference: `0905a90180a792bda26b0ce2e358bdf20f451425`
- Test database: local disposable PostgreSQL 16 on `127.0.0.1:5432`
- Unit tests: 10 passed
- PostgreSQL integration test: 1 passed
- Type-check: passed
- Production build: passed
- Mobile Playwright smoke: 2 passed at 360×800
- Public API privacy smoke: passed; no phone/SMS/WhatsApp fields returned
- Staff route smoke: unauthenticated route returned 307 redirect
- Backup/restore smoke: dump restored to `caritas_restore`; 2 published fictional listings returned

Caveats:

- Browser evidence is Chromium emulation at a mobile viewport, not real-device evidence.
- The ward register is synthetic and not authoritative.
- SD-11 fallback and live publication policy remain open.
- No public deployment, real data, paid service or real user was used.
