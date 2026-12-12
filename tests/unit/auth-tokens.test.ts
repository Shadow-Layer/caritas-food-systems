import test from "node:test";
import assert from "node:assert/strict";
import {
  createAuthToken,
  hashAuthToken,
  isSyntheticAuthEnabled,
  isSyntheticTestEmail,
} from "../../lib/authTokens";

test("auth tokens are unpredictable bearer values stored as deterministic digests", () => {
  const first = createAuthToken();
  const second = createAuthToken();
  assert.match(first.token, /^[a-f0-9]{64}$/);
  assert.notEqual(first.token, second.token);
  assert.equal(first.tokenHash, hashAuthToken(first.token));
  assert.notEqual(first.tokenHash, first.token);
});

test("synthetic authentication accepts only example.test accounts and loopback databases", () => {
  assert.equal(isSyntheticTestEmail(" Fictional@EXAMPLE.TEST "), true);
  assert.equal(isSyntheticTestEmail("person@example.com"), false);
  assert.equal(isSyntheticTestEmail("not-an-email@example.test.evil"), false);
  assert.equal(
    isSyntheticAuthEnabled("true", "postgresql://user:pass@127.0.0.1:5432/caritas"),
    true,
  );
  assert.equal(
    isSyntheticAuthEnabled("true", "postgresql://user:pass@db.example.test/caritas"),
    false,
  );
  assert.equal(
    isSyntheticAuthEnabled("false", "postgresql://user:pass@localhost:5432/caritas"),
    false,
  );
  assert.equal(
    isSyntheticAuthEnabled(
      "true",
      "postgresql://user:pass@localhost:5432/caritas",
      "https://caritas.example.org",
    ),
    false,
  );
  assert.equal(
    isSyntheticAuthEnabled(
      "true",
      "postgresql://user:pass@db:5432/caritas",
      "http://127.0.0.1:3001",
      "ci",
    ),
    true,
  );
  assert.equal(
    isSyntheticAuthEnabled(
      "true",
      "postgresql://user:pass@db:5432/caritas",
      "https://food.example.org",
      "production",
    ),
    false,
  );
});
