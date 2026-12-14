# Synthetic Manual Journey Script

Run these journeys against the disposable Compose test stack and fictional
fixtures. UI steps use visible controls; database changes mentioned below are
test-fixture setup only, not a substitute for user actions.

## J01 — Guest discovery

Actor: anonymous guest. Setup: clean migrated/seeded local database.

1. Open `http://127.0.0.1:3001/catalogue` without signing in.
2. Select a district, then a ward, and filter category `goats`.
3. Open a current fictional goat offer and find the synthetic livestock service.
4. Expected: ward, quantity/unit, optional dated asking price, freshness,
   service area and availability are visible; private contact values are absent.
5. Optionally open `/map`. With test tiles or a live configured key, pan/zoom
   and filter by district/ward/category. The same eligible public listing must
   remain available in text and map drill-down views. If the key or tiles are
   unavailable, catalogue search must still work.

Failure: no match must be described as unknown coverage, not zero coverage.
These fixture wards are not authoritative and do not demonstrate full district
coverage. Anonymous visitors cannot see private contact values or chat.

## J02 — Submission and moderation

Actors: `provider@example.test`, then `staff@example.test`.

1. Sign in as the provider, open the provider workspace and submit a goat offer
   through the listing form, including an independent district, optional ward,
   quantity/unit, optional dated asking price and an optional confirmed pin.
2. As a guest, search the catalogue for the unique title before review.
   Expected: the pending offer is absent.
3. Sign in as staff, find the submission in the staff workspace and approve it
   with a decision reason.
4. As a guest, find and open the now-public offer; confirm its goods fields and
   freshness.
5. As the provider, materially edit the title and save. Expected: it returns
   to review and is no longer public. Staff can request correction with a
   reason; the listing remains hidden until staff review is complete.
6. Submit a service through the same form using service area and availability;
   approve it from the staff workspace and find it as a guest.

Failure: buyer and unauthenticated roles cannot submit or approve; invalid
goods fields are rejected. The browser journey is synthetic and does not
establish production staff provisioning or MFA.

## J03 — Buyer/provider chat

Actors: `buyer@example.test` and `provider@example.test`.

1. Sign in as buyer, open an opted-in listing and choose **Send an in-app
   enquiry**.
2. Open the buyer inbox. Expected: the request is pending and no conversation
   is open.
3. Sign in as provider, open the request from the inbox and accept it.
   Expected: a participant conversation opens only after acceptance.
4. Exchange a message from each account. Sign in as an unrelated role and
   verify it cannot read the conversation.
5. Repeat with a second synthetic listing and decline the request in the
   provider inbox. Expected: no conversation is created.
6. For expiry, move only the disposable request fixture's expiry into the past,
   then retry from the buyer UI. Expected: the old request is expired and a
   new pending request can be submitted.

Failure: wrong provider, nonparticipant, declined/expired/replayed request,
deactivated provider, or withdrawn/expired listing cannot create or access a
conversation; a deactivated provider cannot decline a pending request. The
page displays “Enquiry only — no transaction is processed here.”

## J04 — Assisted enquiry

Actor: `support@example.test`.

1. Sign in as support and open the support workspace.
2. Use **Record assisted-enquiry authority** with a synthetic subject and
   withdrawable authority basis; open the newly created case.
3. Choose **Withdraw authority**. Expected: status becomes `WITHDRAWN`;
   repeated transitions are rejected.
4. Record a second synthetic case, enter an outcome and choose **Close case**.
   Expected: status becomes `CLOSED`.

Failure: buyer or moderator roles cannot create, withdraw or close an assisted
case. Do not offer staffed assistance to real users until staffing,
safeguarding and privacy policy are approved.

## J05 — Reviews, reports and forum

Actor: `buyer@example.test`, then `staff@example.test`.

1. Sign in as buyer, open a provider listing, submit a review, reload the page,
   and edit the same review.
2. Expected: one editable review remains; it is not labelled a verified
   purchase. Sign in as the provider and save a reply from the provider review
   workspace.
3. Submit a concern through **Report a concern privately**. Sign in as staff,
   triage it from the staff workspace, and confirm the report is not a public
   review or forum post.
4. Create a forum post from the signed-in forum form; verify it is readable
   publicly.
5. As staff, hide the post with a reason. Expected: it no longer appears in
   public forum results.

Failure: anonymous review/report/post and unauthorized moderation are denied.

## J07 — Withdrawal and expiry

Actors: provider and staff fixtures.

1. As provider, use **Reconfirm listing** on an eligible offer and
   **Withdraw listing** on a separate published offer.
2. Set only a synthetic fixture expiry into the past in the disposable test
   database.
3. Expected: list, search and detail exclude withdrawn, pending and expired
   listings without relying on a scheduled job.

Failure: a missing/failed scheduler must not restore a listing; revoked contact
details must be absent from every public projection. SD-11 remains provisional;
final no-route and cache behavior needs owner sign-off.

## J08 — Governance handover

Actor: named Caritas product owner and acceptance authority. No such local fixture is provided.

1. Review the SRS, RTM, source/notice manifest, release checklist and evidence artifacts.
2. Record the receiving entity, accountable roles, decisions, privacy/retention authority, pilot authority and acceptance.
3. Expected: applicable institutional decisions are signed and linked to requirements.

Status: not run; appointments and approvals are unavailable in this local candidate. This script is not institutional approval or a passed gate.

## J06 — Media quarantine

Status: synthetic UI journey tested; public media release remains blocked by
storage, retention and operational policy decisions.

1. As provider, open a listing workspace, choose a synthetic JPEG/PNG and
   **Upload photo**.
2. Confirm the photo is shown as awaiting staff review and is unavailable from
   public delivery.
3. As staff, open the staff workspace, review the private preview and approve
   one upload. Expected: only approved media is publicly deliverable.
4. Upload another synthetic image and withdraw it as staff. Expected: delivery
   returns not-found; a still-quarantined image is also not publicly delivered.
5. Verify metadata stripping and type/size policy in the media unit tests.
   This browser journey does not substitute for an approved live-media
   retention policy.
