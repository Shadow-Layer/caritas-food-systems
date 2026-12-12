import test from "node:test";
import assert from "node:assert/strict";
import {
  canWithdrawListing,
  shouldReReviewMaterialEdit,
} from "../../lib/policy/discovery";

test("material edits require re-review", () => {
  for (const field of [
    "title",
    "description",
    "wardId",
    "category",
    "quantity",
    "unit",
    "askingPrice",
    "currency",
    "askingPriceDate",
    "serviceArea",
    "availability",
    "contactConsent",
  ]) {
    assert.equal(shouldReReviewMaterialEdit([field]), true, `${field} requires review`);
  }
});

test("only the owning provider or staff may withdraw a listing", () => {
  assert.equal(canWithdrawListing("provider-1", "provider-1", "provider"), true);
  assert.equal(canWithdrawListing("provider-1", "provider-2", "provider"), false);
  assert.equal(canWithdrawListing("provider-1", "staff-1", "review_moderator"), true);
});
