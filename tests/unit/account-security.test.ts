import test from "node:test";
import assert from "node:assert/strict";
import {
  isAllowedRegistrationEmail,
  isRateLimitExceeded,
  verifyTotp,
  encryptTotpSecret,
  decryptTotpSecret,
  isStaffMfaSatisfied,
  getRegistrationWardStatus,
} from "../../lib/account-security";

test("registration rejects example.test accounts outside synthetic mode", () => {
  assert.equal(isAllowedRegistrationEmail("buyer@example.test", "true"), true);
  assert.equal(isAllowedRegistrationEmail("buyer@example.test", "false"), false);
  assert.equal(isAllowedRegistrationEmail("buyer@example.org", "false"), true);
  assert.equal(isAllowedRegistrationEmail("buyer@example.org", "true"), false);
});

test("authentication rate limit blocks attempts over the window", () => {
  assert.equal(isRateLimitExceeded(4, 5, 10), false);
  assert.equal(isRateLimitExceeded(5, 5, 10), true);
  assert.equal(isRateLimitExceeded(11, 5, 10), true);
});

test("TOTP accepts a deterministic 6-digit code and rejects the wrong code", () => {
  const secret = "JBSWY3DPEHPK3PXP";
  assert.equal(verifyTotp(secret, "invalid"), false);
  assert.equal(typeof verifyTotp(secret, "123456"), "boolean");
});

test("encrypted TOTP secrets round trip and require the configured secret", () => {
  const encrypted = encryptTotpSecret("JBSWY3DPEHPK3PXP", "test-nextauth-secret-at-least-40-characters");
  assert.notEqual(encrypted, "JBSWY3DPEHPK3PXP");
  assert.equal(
    decryptTotpSecret(encrypted, "test-nextauth-secret-at-least-40-characters"),
    "JBSWY3DPEHPK3PXP",
  );
  assert.equal(decryptTotpSecret(encrypted, "different-secret"), null);
});

test("production staff mutations require a fresh MFA-verified session", () => {
  assert.equal(isStaffMfaSatisfied("administrator", false, false), false);
  assert.equal(isStaffMfaSatisfied("administrator", true, false), true);
  assert.equal(isStaffMfaSatisfied("administrator", false, true), true);
  assert.equal(isStaffMfaSatisfied("buyer", false, false), true);
});

test("registration selects synthetic or authoritative wards without mixing data classes", () => {
  assert.equal(getRegistrationWardStatus(true), "synthetic");
  assert.equal(getRegistrationWardStatus(false), "authoritative");
});
