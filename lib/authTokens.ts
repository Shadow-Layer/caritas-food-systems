import { createHash, randomBytes } from "node:crypto";

export function createAuthToken() {
  const token = randomBytes(32).toString("hex");
  return { token, tokenHash: hashAuthToken(token) };
}

export function hashAuthToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function isSyntheticTestEmail(email: string) {
  return /^[^@\s]+@example\.test$/i.test(email.trim());
}

export function isSyntheticAuthEnabled(
  guard: string | undefined,
  databaseUrl: string | undefined,
  authUrl?: string,
  appEnv?: string,
) {
  const url =
    databaseUrl ?? "postgresql://caritas:caritas@127.0.0.1:5432/caritas";
  if (guard !== "true") return false;
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname === "[::1]" ? "::1" : parsed.hostname;
    const app = new URL(authUrl ?? "http://127.0.0.1:3000");
    const appHostname = app.hostname === "[::1]" ? "::1" : app.hostname;
    const loopbackDatabase = ["127.0.0.1", "::1", "localhost"].includes(hostname);
    const isolatedContainerDatabase = appEnv === "ci" && hostname === "db";
    return (
      parsed.protocol === "postgresql:" &&
      (loopbackDatabase || isolatedContainerDatabase) &&
      app.protocol === "http:" &&
      ["127.0.0.1", "::1", "localhost"].includes(appHostname)
    );
  } catch {
    return false;
  }
}
