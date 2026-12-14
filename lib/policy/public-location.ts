export type PublicMapMarker = {
  listingId: string;
  title: string;
  kind: "goods" | "service";
  latitude: number;
  longitude: number;
};

export type PublicListingProjection = {
  id: string;
  title: string;
  description: string;
  kind: "goods" | "service";
  category: string;
  quantity: number | null;
  unit: string | null;
  asking_price: number | null;
  currency: string | null;
  asking_price_date: string | null;
  service_area: string | null;
  availability: string | null;
  confirmed_at: string | null;
  expires_at: string | null;
  district: string;
  ward_id: string | null;
  ward_label: string | null;
  provider_id: string;
  provider_name: string;
  in_app_chat: boolean;
  phone: string | null;
  sms: string | null;
  whatsapp: string | null;
  map_marker: PublicMapMarker | null;
};

function iso(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString();
  return typeof value === "string" ? value : null;
}

function dateOnly(value: unknown): string | null {
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  return typeof value === "string" ? value.slice(0, 10) : null;
}

function finiteNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function projectPublicMapMarker(row: Record<string, unknown>): PublicMapMarker | null {
  if (
    row.publish_permission !== true ||
    row.public_marker_kind !== "synthetic" ||
    typeof row.public_latitude !== "number" ||
    typeof row.public_longitude !== "number"
  ) {
    return null;
  }
  return {
    listingId: String(row.id),
    title: String(row.title),
    kind: row.kind === "service" ? "service" : "goods",
    latitude: row.public_latitude,
    longitude: row.public_longitude,
  };
}

export function projectPublicListing(row: Record<string, unknown>): PublicListingProjection {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ""),
    kind: row.kind === "service" ? "service" : "goods",
    category: String(row.category ?? ""),
    quantity: finiteNumber(row.quantity),
    unit: typeof row.unit === "string" ? row.unit : null,
    asking_price: finiteNumber(row.asking_price),
    currency: typeof row.currency === "string" ? row.currency : null,
    asking_price_date: dateOnly(row.asking_price_date),
    service_area: typeof row.service_area === "string" ? row.service_area : null,
    availability: typeof row.availability === "string" ? row.availability : null,
    confirmed_at: iso(row.confirmed_at),
    expires_at: iso(row.expires_at),
    district: typeof row.district === "string" ? row.district : "",
    ward_id: typeof row.ward_id === "string" ? row.ward_id : null,
    ward_label: typeof row.ward_label === "string" ? row.ward_label : null,
    provider_id: String(row.provider_id),
    provider_name: String(row.provider_name),
    in_app_chat: row.in_app_chat === true,
    phone: row.phone_consent === true && typeof row.phone === "string" ? row.phone : null,
    sms: row.sms_consent === true && typeof row.sms === "string" ? row.sms : null,
    whatsapp: row.whatsapp_consent === true && typeof row.whatsapp === "string" ? row.whatsapp : null,
    map_marker: projectPublicMapMarker(row),
  };
}

export function containsPrivateLocationFields(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const privateKeys = [
    "selected_latitude",
    "selected_longitude",
    "selectedLocation",
    "publish_permission",
    "publishPermission",
  ];
  if (Array.isArray(value)) {
    return value.some((item) => containsPrivateLocationFields(item));
  }
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    if (privateKeys.includes(key)) return true;
    if (containsPrivateLocationFields(child)) return true;
  }
  return false;
}
