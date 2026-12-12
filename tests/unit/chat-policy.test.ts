import test from "node:test";
import assert from "node:assert/strict";
import {
  canAcceptChatRequest,
  canAccessConversation,
  canCreateConversation,
  validateChatMessage,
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

test("expired or replayed requests cannot be declined", () => {
  assert.equal(
    canAcceptChatRequest(
      { status: "PENDING", providerId: "provider-1", expiresAt: "2026-12-12T18:00:00Z" },
      "provider-1",
      new Date("2026-12-12T18:00:00Z"),
    ),
    false,
  );
});

test("conversation creation requires the listing to remain eligible", () => {
  assert.equal(canCreateConversation({
    status: "PUBLISHED",
    withdrawnAt: null,
    expiresAt: "2026-12-12T18:00:00Z",
    inAppChat: true,
  }, new Date("2026-12-12T17:59:59Z")), true);
  assert.equal(canCreateConversation({
    status: "PUBLISHED",
    withdrawnAt: "2026-12-12T17:00:00Z",
    expiresAt: "2026-12-12T18:00:00Z",
    inAppChat: true,
  }, new Date("2026-12-12T17:59:59Z")), false);
});

test("chat messages require non-empty text of at most 4000 characters", () => {
  assert.equal(validateChatMessage("hello").valid, true);
  assert.equal(validateChatMessage("  ").valid, false);
  assert.equal(validateChatMessage("x".repeat(4001)).valid, false);
  assert.equal(validateChatMessage("x".repeat(4000)).valid, true);
});
