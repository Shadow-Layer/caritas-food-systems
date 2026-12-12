export function isSyntheticSeedGuarded(
  guardValue: string | undefined,
  databaseUrl: string,
) {
  if (guardValue !== "true" && guardValue !== "ALLOW_SYNTHETIC_SEED=true") return false;
  try {
    const url = new URL(databaseUrl);
    const hostname = url.hostname === "[::1]" ? "::1" : url.hostname;
    return (
      url.protocol === "postgresql:" &&
      ["127.0.0.1", "::1", "localhost"].includes(hostname)
    );
  } catch {
    return false;
  }
}
