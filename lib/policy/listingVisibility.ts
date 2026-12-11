export type ListingVisibilityRecord = {
  id: string;
  status: "DRAFT" | "SUBMITTED" | "PENDING_CORRECTION" | "PUBLISHED" | "REMOVED";
  expiresAt: string | null;
  withdrawnAt: string | null;
  contactConsent: boolean;
  phone: string | null;
  sms: string | null;
  whatsapp: string | null;
  wardLabel: string;
};

export function isListingPublic(record: ListingVisibilityRecord, now = new Date()) {
  if (record.status !== "PUBLISHED" || record.withdrawnAt) return false;
  if (!record.expiresAt) return false;
  return new Date(record.expiresAt).getTime() > now.getTime();
}

export function publicListingProjection(record: ListingVisibilityRecord) {
  const projection = { ...record };
  delete (projection as Partial<ListingVisibilityRecord>).phone;
  delete (projection as Partial<ListingVisibilityRecord>).sms;
  delete (projection as Partial<ListingVisibilityRecord>).whatsapp;
  return projection;
}
