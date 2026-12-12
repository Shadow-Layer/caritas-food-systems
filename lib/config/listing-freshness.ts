export type ListingKind = "goods" | "service";

export type FreshnessEnvironment = Record<string, string | undefined>;

function readPositiveInteger(name: string, fallback: number, env: FreshnessEnvironment) {
  const raw = env[name];
  if (raw === undefined || raw.trim() === "") return fallback;
  if (!/^[1-9]\d*$/.test(raw)) {
    throw new Error(`${name} must be a positive integer`);
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value > 3650) {
    throw new Error(`${name} must be between 1 and 3650`);
  }
  return value;
}

export function getListingFreshnessDays(
  kind: ListingKind,
  env: FreshnessEnvironment = process.env,
) {
  if (kind === "service") {
    return readPositiveInteger(
      "SERVICE_FRESHNESS_DAYS",
      30,
      env,
    );
  }
  const fallback = readPositiveInteger(
    "LISTING_GOAT_DAYS",
    7,
    env,
  );
  return readPositiveInteger(
    "GOODS_FRESHNESS_DAYS",
    fallback,
    env,
  );
}

export function getListingFreshnessInterval(
  kind: ListingKind,
  env: FreshnessEnvironment = process.env,
) {
  return `${getListingFreshnessDays(kind, env)} days`;
}
