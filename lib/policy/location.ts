export type ListingLocationInput = {
  latitude?: unknown;
  longitude?: unknown;
  district?: unknown;
  confirmed?: unknown;
  publishPermission?: unknown;
};

export type ListingLocationValidation =
  | { ok: true }
  | { ok: false; error: string };

export function validateListingLocation(
  input: ListingLocationInput,
): ListingLocationValidation {
  const { latitude, longitude, district, confirmed, publishPermission } = input;
  if (district !== "Rushinga" && district !== "Mbire") {
    return { ok: false, error: "District must be Rushinga or Mbire." };
  }
  if (confirmed !== true && confirmed !== false) {
    return { ok: false, error: "Location confirmation must be specified." };
  }
  if (publishPermission !== undefined && typeof publishPermission !== "boolean") {
    return { ok: false, error: "Location publication permission must be boolean." };
  }
  if (latitude === null && longitude === null) {
    return { ok: true };
  }
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return { ok: false, error: "Latitude and longitude must be valid coordinate numbers." };
  }
  return { ok: true };
}

export function validateProviderLocationPayload(
  input: Record<string, unknown>,
): ListingLocationValidation {
  const district = input.district;
  const wardId = input.wardId;
  const confirmed = input.confirmed;
  const publishPermission = input.publishPermission;
  if (district !== "Rushinga" && district !== "Mbire") {
    return { ok: false, error: "District must be Rushinga or Mbire." };
  }
  if (wardId !== undefined && wardId !== null && typeof wardId !== "string") {
    return { ok: false, error: "Ward must be omitted or a valid ward ID." };
  }
  if (typeof confirmed !== "boolean") {
    return { ok: false, error: "Location confirmation must be specified." };
  }
  if (typeof publishPermission !== "boolean") {
    return { ok: false, error: "Location publication permission must be boolean." };
  }
  const latitude = input.latitude;
  const longitude = input.longitude;
  if (confirmed) {
    const result = validateListingLocation({
      latitude,
      longitude,
      district,
      confirmed,
      publishPermission,
    });
    if (!result.ok) return result;
  } else if (latitude !== null || longitude !== null) {
    return { ok: false, error: "Coordinates must be null when location is unconfirmed." };
  }
  if (publishPermission && !confirmed) {
    return { ok: false, error: "Publishing a location requires confirmation." };
  }
  return { ok: true };
}

export function canEditListingLocation(
  status: string,
  withdrawnAt: Date | string | null,
): boolean {
  if (status === "REMOVED" || withdrawnAt !== null) return false;
  return ["SUBMITTED", "PENDING_CORRECTION", "PUBLISHED"].includes(status);
}
