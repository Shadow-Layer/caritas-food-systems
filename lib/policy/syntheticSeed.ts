export function isSyntheticSeedGuarded(
  guardValue: string | undefined,
  databaseUrl: string,
) {
  if (guardValue !== "true" && guardValue !== "ALLOW_SYNTHETIC_SEED=true") return false;
  return (
    databaseUrl.includes("127.0.0.1") ||
    databaseUrl.includes("localhost") ||
    databaseUrl.includes("postgresql://caritas:")
  );
}
