import test from "node:test";
import assert from "node:assert/strict";
import {
  canAcceptChatRequest,
  canAccessConversation,
} from "../../lib/policy/chat";

test("only pending unexpired requests are accepted by the provider", () => {
  assert.equal(
    canAcceptChatRequest(
      { status: "PENDING", providerId: "provider-1", expiresAt: "2026-12-12T18:00:00Z" },
      "provider-1",
      new Date("2026-12-12T17:59:59Z"),
    ),
    true,
  );
  assert.equal(
    canAcceptChatRequest(
      { status: "PENDING", providerId: "provider-1", expiresAt: "2026-12-12T18:00:00Z" },
      "provider-2",
      new Date("2026-12-12T17:59:59Z"),
    ),
    false,
  );
  assert.equal(
    canAcceptChatRequest(
      { status: "PENDING", providerId: "provider-1", expiresAt: "2026-12-12T18:00:00Z" },
      "provider-1",
      new Date("2026-12-12T18:00:00Z"),
    ),
    false,
  );
});

test("conversation access is limited to buyer and provider", () => {
  assert.equal(canAccessConversation(["buyer-1", "provider-1"], "buyer-1"), true);
  assert.equal(canAccessConversation(["buyer-1", "provider-1"], "staff-1"), false);
});
