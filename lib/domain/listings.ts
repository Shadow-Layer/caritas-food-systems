import { pool } from "../db";
import { isListingPublic, type ListingVisibilityRecord } from "../policy/listingVisibility";

export type PublicListing = {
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
  ward_id: string;
  ward_label: string;
  provider_id: string;
  provider_name: string;
  in_app_chat: boolean;
  phone: string | null;
  sms: string | null;
  whatsapp: string | null;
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

function normalizeListing(row: Record<string, unknown>): PublicListing {
  return {
    ...(row as unknown as PublicListing),
    asking_price_date: dateOnly(row.asking_price_date),
    confirmed_at: iso(row.confirmed_at),
    expires_at: iso(row.expires_at),
    phone: row.phone_consent === true ? (typeof row.phone === "string" ? row.phone : null) : null,
    sms: row.sms_consent === true ? (typeof row.sms === "string" ? row.sms : null) : null,
    whatsapp: row.whatsapp_consent === true ? (typeof row.whatsapp === "string" ? row.whatsapp : null) : null,
  };
}

export async function searchPublicListings(filters: {
  q?: string;
  district?: string;
  ward?: string;
  category?: string;
}) {
  const values: unknown[] = [];
  const clauses = [
    "l.status = 'PUBLISHED'",
    "l.withdrawn_at is null",
    "l.expires_at > now()",
    "p.deactivated_at is null",
    "u.deactivated_at is null",
  ];
  if (filters.q) {
    values.push(`%${filters.q}%`);
    clauses.push(`(l.title ilike $${values.length} or l.description ilike $${values.length})`);
  }
  if (filters.district) {
    values.push(filters.district);
    clauses.push(`w.district = $${values.length}`);
  }
  if (filters.ward) {
    values.push(filters.ward);
    clauses.push(`w.id = $${values.length}`);
  }
  if (filters.category) {
    values.push(filters.category);
    clauses.push(`l.category = $${values.length}`);
  }
  const result = await pool.query(
    `select l.*, w.district,w.label as ward_label,p.name as provider_name,
      c.in_app_chat,c.phone,c.sms,c.whatsapp,c.phone_consent,c.sms_consent,c.whatsapp_consent
     from listings l
     join wards w on w.id=l.ward_id
     join providers p on p.id=l.provider_id
     left join users u on u.id=p.user_id
     join listing_contacts c on c.listing_id=l.id
     where ${clauses.join(" and ")}
     order by l.confirmed_at desc nulls last,l.created_at desc`,
    values,
  );
  return result.rows.filter((row) =>
    isListingPublic({
      id: row.id,
      status: row.status,
      expiresAt: row.expires_at,
      withdrawnAt: row.withdrawn_at,
      contactConsent: row.phone_consent,
      phone: null,
      sms: null,
      whatsapp: null,
      wardLabel: row.ward_label,
    }),
  ).map((row) => normalizeListing(row));
}

export async function getPublicListing(id: string) {
  const result = await pool.query(
    `select l.*, w.district,w.label as ward_label,p.name as provider_name,
      c.in_app_chat,c.phone,c.sms,c.whatsapp,c.phone_consent,c.sms_consent,c.whatsapp_consent
     from listings l
     join wards w on w.id=l.ward_id
     join providers p on p.id=l.provider_id
     left join users u on u.id=p.user_id
     join listing_contacts c on c.listing_id=l.id
     where l.id=$1 and p.deactivated_at is null and u.deactivated_at is null`,
    [id],
  );
  const row = result.rows[0];
  if (!row) return null;
  if (!isListingPublic({
    id: row.id,
    status: row.status,
    expiresAt: row.expires_at,
    withdrawnAt: row.withdrawn_at,
    contactConsent: row.phone_consent,
    phone: null,
    sms: null,
    whatsapp: null,
    wardLabel: row.ward_label,
  })) return null;
  return normalizeListing(row);
}
