import test from "node:test";
import assert from "node:assert/strict";
import {
  canTriageReport,
  canPostForum,
  canReplyToReview,
} from "../../lib/policy/trust";

test("only moderator or administrator roles can triage private reports", () => {
  assert.equal(canTriageReport("review_moderator"), true);
  assert.equal(canTriageReport("administrator"), true);
  assert.equal(canTriageReport("support"), false);
  assert.equal(canTriageReport("buyer"), false);
});

test("forum posting is signed-in; broad reading is separate", () => {
  assert.equal(canPostForum("buyer"), true);
  assert.equal(canPostForum("guest"), false);
});

test("only a provider can reply to its own review surface", () => {
  assert.equal(canReplyToReview("provider-1", "provider-1"), true);
  assert.equal(canReplyToReview("provider-1", "provider-2"), false);
});
