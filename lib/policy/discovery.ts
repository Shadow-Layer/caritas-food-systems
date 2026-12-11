export function shouldReReviewMaterialEdit(changedFields: string[]) {
  const materialFields = new Set([
    "wardId",
    "category",
    "providerId",
    "contactConsent",
  ]);
  return changedFields.some((field) => materialFields.has(field));
}

export function canWithdrawListing(
  ownerProviderId: string,
  actingProviderId: string,
  actingRole: "provider" | "review_moderator" | "administrator",
) {
  return (
    actingRole === "review_moderator" ||
    actingRole === "administrator" ||
    ownerProviderId === actingProviderId
  );
}
