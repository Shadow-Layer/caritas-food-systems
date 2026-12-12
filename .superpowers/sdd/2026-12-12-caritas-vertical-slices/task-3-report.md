# Task 3 Report

## Summary

Implemented the provider workspace and listing controls for goods and services, while preserving the existing public eligibility policy and API contracts.

## Implemented

- Added a server-rendered `/provider` dashboard scoped to the signed-in provider.
- Added a visible provider listing submission form with:
  - goods and service kind selection
  - kind-specific quantity/unit and service-area/availability fields
  - ward, category, title, description, price, and public route controls
  - separate phone, SMS, and WhatsApp values and consent checkboxes
  - in-app chat consent
  - visible validation/action feedback
- Added `/provider/listings/[id]` with owner-only listing detail controls.
- Added visible status, rejection/correction feedback, reconfirm, and withdraw actions.
- Added an owner-protected provider reconfirm API.
- Hardened provider withdraw to clear all external and in-app public route values.
- Added public detail call/SMS/WhatsApp handoff links only for consented channel values.
- Added an explicit no-direct-route state when no public handoff is available.
- Removed private channel values and consent metadata from public detail/list API responses.
- Preserved public listing eligibility, expiry, withdrawn, and provider-deactivation policy.
- Added unit coverage for WhatsApp withdrawal behavior.
- Added browser assertions for the provider form, goods/service fields, and public contact-value suppression.

## Verification

- `npm run verify`: passed
  - lint passed
  - TypeScript passed
  - 32 unit tests passed
- `npm run test:integration`: passed, 4 integration tests
- Targeted Playwright: passed
  - provider workspace form/kind assertion
  - public API private-contact assertion

## Concerns

- The public detail page exposes only individually consented external channels; public APIs deliberately omit channel values and consent metadata.
- Reconfirm is restricted to currently published listings and refuses withdrawn listings.
- Browser infrastructure required a local PostgreSQL container and stable NextAuth environment variables during verification.

## Fix-loop round 1 evidence

- Added `normalizeWhatsAppNumber()` contact-policy coverage for Zimbabwe local `0771234567`, `263...`, leading-plus `+263...`, and international `+1...` forms.
- Updated public WhatsApp handoffs to use normalized international wa.me digits.
- Corrected provider listing controls: reconfirm renders only for `PUBLISHED`; withdraw remains available for non-`REMOVED` statuses and is hidden after withdrawal.
- Added focused Playwright coverage for:
  - normalized WhatsApp public handoff
  - published reconfirm and withdraw actions
  - removed status after withdrawal and hidden reconfirm/withdraw controls
  - `PENDING_CORRECTION` rejection feedback and hidden reconfirm control
- Verification evidence:
  - Contact unit suite: 33 tests passed
  - Focused Playwright status/handoff suite: 2 tests passed

## Fix-loop round 2 evidence

- Updated `provider-listing-controls.tsx` to maintain local `status` state. Successful reconfirm sets `PUBLISHED`; successful withdrawal sets `REMOVED` immediately, hiding reconfirm and withdraw controls without a reload.
- Updated public listing detail rendering to normalize WhatsApp once before rendering. An invalid normalized WhatsApp value is never converted into a `wa.me` link.
- The no-route condition now considers normalized WhatsApp availability, so an invalid WhatsApp-only channel retains the explicit “No direct route is currently available.” state.
- Added focused Playwright assertions that withdrawal hides both controls immediately and that invalid WhatsApp-only data shows no wa.me link or WhatsApp handoff and remains in the no-route state.
