import test from "node:test";
import assert from "node:assert/strict";
import {
  canWithdrawListing,
  shouldReReviewMaterialEdit,
} from "../../lib/policy/discovery";

test("material edits require re-review", () => {
  assert.equal(shouldReReviewMaterialEdit(["title"]), false);
  assert.equal(shouldReReviewMaterialEdit(["wardId"]), true);
  assert.equal(shouldReReviewMaterialEdit(["category"]), true);
  assert.equal(shouldReReviewMaterialEdit(["contactConsent"]), true);
});

test("only the owning provider or staff may withdraw a listing", () => {
  assert.equal(canWithdrawListing("provider-1", "provider-1", "provider"), true);
  assert.equal(canWithdrawListing("provider-1", "provider-2", "provider"), false);
  assert.equal(canWithdrawListing("provider-1", "staff-1", "review_moderator"), true);
});
