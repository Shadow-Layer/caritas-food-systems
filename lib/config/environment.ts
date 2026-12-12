export type EnvironmentInput = Record<string, string | undefined>;

export function validateEnvironment(env: EnvironmentInput) {
  if (!env.DATABASE_URL) {
    return { ok: false as const, error: "DATABASE_URL is required" };
  }
  if (env.NODE_ENV === "production") {
    if (!env.NEXTAUTH_SECRET || env.NEXTAUTH_SECRET.length < 32) {
      return { ok: false as const, error: "NEXTAUTH_SECRET must contain at least 32 characters in production" };
    }
    if (!env.NEXTAUTH_URL) {
      return { ok: false as const, error: "NEXTAUTH_URL is required in production" };
    }
    try {
      if (new URL(env.NEXTAUTH_URL).protocol !== "https:") {
        return { ok: false as const, error: "NEXTAUTH_URL must use HTTPS in production" };
      }
    } catch {
      return { ok: false as const, error: "NEXTAUTH_URL must be a valid HTTPS URL in production" };
    }
  }
  return { ok: true as const };
}
