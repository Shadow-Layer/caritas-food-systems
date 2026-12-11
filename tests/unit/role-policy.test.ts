import test from "node:test";
import assert from "node:assert/strict";
import { canModerateListing, canSubmitListing } from "../../lib/policy/roles";

test("only review moderators and administrators may approve listings", () => {
  assert.equal(canModerateListing("review_moderator"), true);
  assert.equal(canModerateListing("administrator"), true);
  assert.equal(canModerateListing("provider"), false);
});

test("only providers and administrators may submit listings", () => {
  assert.equal(canSubmitListing("provider"), true);
  assert.equal(canSubmitListing("administrator"), true);
  assert.equal(canSubmitListing("buyer"), false);
});
