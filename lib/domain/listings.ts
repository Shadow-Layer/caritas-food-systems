import { pool } from "../db";
import { isListingPublic } from "../policy/listingVisibility";
import {
  projectPublicListing,
  type PublicListingProjection,
} from "../policy/public-location";

export type PublicListing = PublicListingProjection;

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
    clauses.push(`coalesce(l.district,w.district) = $${values.length}`);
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
    `select l.id,l.title,l.description,l.kind,l.category,l.quantity,l.unit,
      l.asking_price,l.currency,l.asking_price_date,l.service_area,l.availability,
      l.confirmed_at,l.expires_at,l.withdrawn_at,l.status,l.ward_id,
      coalesce(l.district,w.district) as district,w.label as ward_label,
      p.id as provider_id,p.name as provider_name,
      c.in_app_chat,c.phone,c.sms,c.whatsapp,c.phone_consent,c.sms_consent,c.whatsapp_consent,
      ll.publish_permission,ll.public_marker_kind,ll.public_latitude,ll.public_longitude
     from listings l
     left join wards w on w.id=l.ward_id
     join providers p on p.id=l.provider_id
     left join users u on u.id=p.user_id
     join listing_contacts c on c.listing_id=l.id
     left join listing_locations ll on ll.listing_id=l.id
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
  ).map((row) => projectPublicListing(row as Record<string, unknown>) as PublicListing);
}

export async function getPublicListing(id: string) {
  const result = await pool.query(
    `select l.id,l.title,l.description,l.kind,l.category,l.quantity,l.unit,
      l.asking_price,l.currency,l.asking_price_date,l.service_area,l.availability,
      l.confirmed_at,l.expires_at,l.withdrawn_at,l.status,l.ward_id,
      coalesce(l.district,w.district) as district,w.label as ward_label,
      p.id as provider_id,p.name as provider_name,
      c.in_app_chat,c.phone,c.sms,c.whatsapp,c.phone_consent,c.sms_consent,c.whatsapp_consent,
      ll.publish_permission,ll.public_marker_kind,ll.public_latitude,ll.public_longitude
     from listings l
     left join wards w on w.id=l.ward_id
     join providers p on p.id=l.provider_id
     left join users u on u.id=p.user_id
     join listing_contacts c on c.listing_id=l.id
     left join listing_locations ll on ll.listing_id=l.id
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
  return projectPublicListing(row as Record<string, unknown>) as PublicListing;
}
