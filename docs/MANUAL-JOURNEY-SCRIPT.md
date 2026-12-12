# Synthetic Manual Journey Script

## J01 — Guest discovery

Actor: anonymous guest. Setup: clean migrated/seeded local database.

1. Open `http://127.0.0.1:3000/catalogue`.
2. Filter district `Rushinga`, category `goats`.
3. Open the fictional goat listing detail.
4. Expected: ward and listing freshness are shown; no map is required; private contact fields are absent.

Failure: no match must be described as unknown coverage, not zero coverage. Anonymous visitors cannot see contact values or chat transcripts.

## J02 — Submission and moderation

Actors: `provider@example.test`, then `staff@example.test`.

1. Submit a synthetic goat offer with ward, quantity, unit, optional dated asking price and currency.
2. Expected: status is `SUBMITTED`; it is not publicly visible.
3. Approve with a review reason using `POST /api/staff/listings/<id>`.
4. Expected: public detail retains submitted goods fields and reports a seven-day expiry.
5. As the provider, materially edit the title.
6. Expected: status returns to `PENDING_CORRECTION`; public detail returns 404.

Failure: buyer and unauthenticated roles cannot submit or approve; invalid goods fields are rejected.

## J03 — Buyer/provider chat

Actors: `buyer@example.test` and `provider@example.test`.

1. Buyer creates a request for eligible listing `goat-1`.
2. Expected: status is `PENDING`; no conversation exists.
3. Provider accepts the request.
4. Expected: only the buyer and provider can access/send messages.
5. Expire a pending request in the disposable test database and retry.
6. Expected: old request becomes `EXPIRED`; new request becomes `PENDING`.

Failure: wrong provider, nonparticipant, declined/expired/replayed request, deactivated provider, or withdrawn/expired listing cannot create or access a conversation; a deactivated provider cannot decline a pending request.

## J04 — Assisted enquiry

Actor: `support@example.test`.

1. Create a synthetic assisted-enquiry case with explicit fictional authority.
2. Withdraw authority using `PATCH /api/staff/assisted-enquiries/<id>` and `{"action":"withdraw"}`.
3. Expected: case becomes `WITHDRAWN`; repeated transition is rejected.
4. Create another synthetic case and close it with a brief outcome.
5. Expected: case becomes `CLOSED`.

Failure: buyer or moderator roles cannot create, withdraw or close an assisted case.

## J05 — Reviews, reports and forum

Actor: `buyer@example.test`, then `staff@example.test`.

1. Submit one provider review, then edit it.
2. Expected: one editable review remains; it is not labelled a verified purchase.
3. Submit a private report and confirm it is absent from public listing/forum APIs.
4. Create a forum post; confirm anonymous reading.
5. Hide the synthetic post as moderator; confirm it no longer appears publicly.

Failure: anonymous review/report/post and unauthorized moderation are denied.

## J07 — Withdrawal and expiry

Actors: provider and staff fixtures.

1. Withdraw one published listing as its provider; reconfirm another eligible listing as staff.
2. Advance the controlled clock or set a fixture expiry directly in the disposable test database.
3. Expected: list, search and detail exclude withdrawn/expired listings without relying on a scheduled job.

Failure: scheduler failure must not restore a listing; revoked contact details must be absent from every public projection.

## J08 — Governance handover

Actor: named Caritas product owner and acceptance authority. No such local fixture is provided.

1. Review the SRS, RTM, source/notice manifest, release checklist and evidence artifacts.
2. Record the receiving entity, accountable roles, decisions, privacy/retention authority, pilot authority and acceptance.
3. Expected: applicable institutional decisions are signed and linked to requirements.

Status: not run; appointments and approvals are unavailable in this local candidate. This script is not institutional approval or a passed gate.

## J06 — Media quarantine

Status: local technical partial, public release blocked.

1. Use the provider photo route to upload an allowed JPEG or PNG fixture.
2. Confirm the record enters `QUARANTINED`.
3. Confirm anonymous/public delivery is unavailable until staff approval.
4. Approve or withdraw through the staff media route and repeat public delivery.
5. Verify private storage and metadata-stripped output remain outside public static assets.
