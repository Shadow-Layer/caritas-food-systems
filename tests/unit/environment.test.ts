import test from "node:test";
import assert from "node:assert/strict";
import { validateEnvironment } from "../../lib/config/environment";

test("environment rejects missing production secrets and allows local synthetic defaults", () => {
  assert.equal(
    validateEnvironment({ NODE_ENV: "development", DATABASE_URL: "postgresql://127.0.0.1/caritas", NEXTAUTH_URL: "http://127.0.0.1:3000" }).ok,
    true,
  );
  assert.equal(
    validateEnvironment({ NODE_ENV: "production", DATABASE_URL: "postgresql://127.0.0.1/caritas", NEXTAUTH_URL: "https://example.test" }).ok,
    false,
  );
});
