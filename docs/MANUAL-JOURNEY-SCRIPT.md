# Synthetic Manual Journey Script

## J01 — Guest discovery

1. Start from a clean database and seed.
2. Open `http://127.0.0.1:3000/catalogue`.
3. Filter district `Rushinga`, category `goats`.
4. Expected: the fictional goat listing appears; no map is required.
5. Open the listing detail.
6. Expected: ward is shown, quantity/ask/confirmation are separated, and private contact fields are absent.

Failure: no match must be described as unknown coverage, not zero coverage.

## J02 — Submission and moderation

1. Sign in as `provider@example.test`.
2. Call `POST /api/provider/listings` with a synthetic goods listing.
3. Sign in as `staff@example.test`.
4. Call `POST /api/staff/listings/<id>` with `{"action":"approve","reason":"Synthetic review"}`.
5. Expected: listing becomes PUBLISHED and expires after the 7-day goods interval.

Failure: buyer and unauthenticated roles must not submit or approve.

## J03 — Chat request

1. Sign in as buyer.
2. Call `POST /api/chat/requests` with listing `goat-1`.
3. Expected: PENDING; no conversation exists.
4. Sign in as provider; wrong-provider acceptance must fail.
5. Accept by provider fixture.
6. Expected: only buyer/provider can access or send messages.

## J05 — Reviews/report/forum

1. Sign in as buyer.
2. POST one review; repeat must fail.
3. POST a private report; it must not appear publicly.
4. POST a forum post; read it anonymously.

## J07 — Withdrawal and expiry

1. Advance or reach the expiry instant, or withdraw through staff.
2. Public list/detail/API/count outputs must exclude the listing.
3. Scheduler failure must not restore the listing.
