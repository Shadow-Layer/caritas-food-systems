import test from "node:test";
import assert from "node:assert/strict";
import {
  canTriageReport,
  canPostForum,
  canReplyToReview,
  canManageAssistedEnquiry,
  canModerateForum,
} from "../../lib/policy/trust";

test("only moderator or administrator roles can triage private reports", () => {
  assert.equal(canTriageReport("review_moderator"), true);
  assert.equal(canTriageReport("administrator"), true);
  assert.equal(canTriageReport("support"), false);
  assert.equal(canTriageReport("buyer"), false);
});

test("forum posting is signed-in; broad reading is separate", () => {
  assert.equal(canPostForum("buyer"), true);
  assert.equal(canPostForum("support"), true);
  assert.equal(canPostForum("guest"), false);
  assert.equal(canPostForum("unknown"), false);
});

test("only support and administrators can manage assisted enquiries", () => {
  assert.equal(canManageAssistedEnquiry("support"), true);
  assert.equal(canManageAssistedEnquiry("administrator"), true);
  assert.equal(canManageAssistedEnquiry("buyer"), false);
  assert.equal(canManageAssistedEnquiry("review_moderator"), false);
});

test("only moderators and administrators can moderate forum posts", () => {
  assert.equal(canModerateForum("review_moderator"), true);
  assert.equal(canModerateForum("administrator"), true);
  assert.equal(canModerateForum("support"), false);
  assert.equal(canModerateForum("buyer"), false);
});

test("only a provider can reply to its own review surface", () => {
  assert.equal(canReplyToReview("provider-1", "provider-1"), true);
  assert.equal(canReplyToReview("provider-1", "provider-2"), false);
});
