import test from "node:test";
import assert from "node:assert/strict";
import { isSyntheticSeedGuarded } from "../../lib/policy/syntheticSeed";

test("synthetic seed refuses non-local database URLs", () => {
  assert.equal(
    isSyntheticSeedGuarded(
      "true",
      "postgresql://caritas:caritas@127.0.0.1:5432/caritas",
    ),
    true,
  );
  assert.equal(
    isSyntheticSeedGuarded(
      "ALLOW_SYNTHETIC_SEED=true",
      "postgresql://user@db.example.com/app",
    ),
    false,
  );
  assert.equal(
    isSyntheticSeedGuarded(
      undefined,
      "postgresql://caritas:caritas@127.0.0.1:5432/caritas",
    ),
    false,
  );
  assert.equal(
    isSyntheticSeedGuarded(
      "true",
      "postgresql://caritas:caritas@db.example.test:5432/caritas",
    ),
    false,
  );
  assert.equal(
    isSyntheticSeedGuarded(
      "true",
      "postgresql://caritas:caritas@[::1]:5432/caritas",
    ),
    true,
  );
});
