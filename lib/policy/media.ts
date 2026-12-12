export type MediaValidationResult =
  | { ok: true }
  | { ok: false; error: string };

export function validateMediaUpload(
  contentType: string,
  sizeBytes: number,
) : MediaValidationResult {
  if (!["image/jpeg", "image/png"].includes(contentType)) {
    return { ok: false, error: "Only JPEG and PNG images are allowed" };
  }
  if (!Number.isSafeInteger(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, error: "The image is empty or invalid" };
  }
  if (sizeBytes > 5 * 1024 * 1024) {
    return { ok: false, error: "Images must be 5 MB or smaller" };
  }
  return { ok: true };
}

export function canDeliverMedia(
  mediaStatus: string,
  listingStatus: string,
  withdrawnAt: string | null,
  expiresAt: string,
  now = new Date(),
) {
  if (mediaStatus !== "APPROVED" || withdrawnAt) return false;
  if (listingStatus !== "PUBLISHED") return false;
  return new Date(expiresAt).getTime() > now.getTime();
}
