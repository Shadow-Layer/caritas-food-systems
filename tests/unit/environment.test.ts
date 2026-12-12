import test from "node:test";
import assert from "node:assert/strict";
import { validateEnvironment } from "../../lib/config/environment.mjs";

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

test("production environment requires SMTP and rejects test mail, synthetic flags, and unsafe secrets", () => {
  const valid = {
    NODE_ENV: "production",
    APP_ENV: "production",
    DATABASE_URL: "postgresql://caritas:secret@postgres:5432/caritas",
    NEXTAUTH_URL: "https://food.example.org",
    NEXTAUTH_SECRET: "a-strong-operator-provided-secret-of-at-least-32",
    ENABLE_SYNTHETIC_AUTH: "false",
    ALLOW_SYNTHETIC_SEED: "false",
    MAIL_ADAPTER: "smtp",
    SMTP_HOST: "smtp.example.org",
    SMTP_PORT: "587",
    SMTP_USER: "caritas",
    SMTP_PASSWORD: "operator-secret",
    MAIL_FROM: "noreply@example.org",
  };
  assert.equal(validateEnvironment(valid).ok, true);
  assert.equal(validateEnvironment({ ...valid, MAIL_ADAPTER: "local" }).ok, false);
  assert.equal(validateEnvironment({ ...valid, ENABLE_SYNTHETIC_AUTH: "true" }).ok, false);
  assert.equal(validateEnvironment({ ...valid, ALLOW_SYNTHETIC_SEED: "true" }).ok, false);
  assert.equal(validateEnvironment({ ...valid, NEXTAUTH_SECRET: "local-development-only-change-before-production" }).ok, false);
  assert.equal(validateEnvironment({ ...valid, SMTP_PASSWORD: "" }).ok, false);
});

test("production runtime rejects unsupported APP_ENV values instead of bypassing validation", () => {
  const valid = {
    NODE_ENV: "production",
    APP_ENV: "production",
    DATABASE_URL: "postgresql://caritas:secret@postgres:5432/caritas",
    NEXTAUTH_URL: "https://food.example.org",
    NEXTAUTH_SECRET: "a-strong-operator-provided-secret-of-at-least-32",
    ENABLE_SYNTHETIC_AUTH: "false",
    ALLOW_SYNTHETIC_SEED: "false",
    MAIL_ADAPTER: "smtp",
    SMTP_HOST: "smtp.example.org",
    SMTP_PORT: "587",
    SMTP_USER: "caritas",
    SMTP_PASSWORD: "operator-secret",
    MAIL_FROM: "noreply@example.org",
  };
  assert.equal(validateEnvironment({ ...valid, APP_ENV: "staging" }).ok, false);
  assert.equal(validateEnvironment({ ...valid, APP_ENV: "development" }).ok, false);
  assert.equal(validateEnvironment({
    ...valid,
    APP_ENV: "ci",
    NEXTAUTH_URL: "http://127.0.0.1:3005",
    NEXTAUTH_SECRET: "local-container-test-secret-not-for-production-123456789",
    ENABLE_SYNTHETIC_AUTH: "true",
    MAIL_ADAPTER: "local",
  }).ok, true);
});
