export function validateEnvironment(env) {
  if (env.APP_ENV && !["production", "development", "ci"].includes(env.APP_ENV)) {
    return { ok: false, error: "APP_ENV must be production, development, or ci" };
  }
  if (env.NODE_ENV === "production" && env.APP_ENV === "development") {
    return { ok: false, error: "APP_ENV=development is not allowed in a production runtime" };
  }
  const isProduction = env.APP_ENV === "production" ||
    (!env.APP_ENV && env.NODE_ENV === "production");
  if (!env.DATABASE_URL) {
    return { ok: false, error: "DATABASE_URL is required" };
  }
  if (!isProduction) return { ok: true };

  const secret = env.NEXTAUTH_SECRET ?? "";
  if (
    secret.length < 40 ||
    ["local-development-only-change-before-production", "local-ci-build-secret-not-for-production", "local-ci-runtime-secret-not-for-production"].includes(secret)
  ) {
    return { ok: false, error: "NEXTAUTH_SECRET must be operator-provided and at least 40 characters" };
  }
  if (!env.NEXTAUTH_URL) {
    return { ok: false, error: "NEXTAUTH_URL is required in production" };
  }
  try {
    if (new URL(env.NEXTAUTH_URL).protocol !== "https:") {
      return { ok: false, error: "NEXTAUTH_URL must use HTTPS in production" };
    }
  } catch {
    return { ok: false, error: "NEXTAUTH_URL must be a valid HTTPS URL in production" };
  }
  if (env.ENABLE_SYNTHETIC_AUTH !== "false" || env.ALLOW_SYNTHETIC_SEED !== "false") {
    return { ok: false, error: "Synthetic auth and seeding must be explicitly disabled in production" };
  }
  if (env.MAIL_ADAPTER !== "smtp") {
    return { ok: false, error: "MAIL_ADAPTER=smtp is required in production" };
  }
  for (const name of ["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "MAIL_FROM"]) {
    if (!env[name]?.trim()) return { ok: false, error: `${name} is required in production` };
  }
  if (!/^[1-9]\d{0,4}$/.test(env.SMTP_PORT ?? "") || Number(env.SMTP_PORT) > 65535) {
    return { ok: false, error: "SMTP_PORT must be between 1 and 65535" };
  }
  try {
    new URL(env.DATABASE_URL);
  } catch {
    return { ok: false, error: "DATABASE_URL must be a valid PostgreSQL URL" };
  }
  return { ok: true };
}
