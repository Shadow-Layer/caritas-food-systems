export function shouldReReviewMaterialEdit(changedFields: string[]) {
  const materialFields = new Set([
    "title",
    "description",
    "wardId",
    "category",
    "quantity",
    "unit",
    "askingPrice",
    "currency",
    "askingPriceDate",
    "serviceArea",
    "availability",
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
