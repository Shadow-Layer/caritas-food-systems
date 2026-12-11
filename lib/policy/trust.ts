export function canTriageReport(role: string) {
  return role === "review_moderator" || role === "administrator";
}

export function canPostForum(role: string) {
  return role !== "guest";
}

export function canReplyToReview(ownerProviderId: string, actingProviderId: string) {
  return ownerProviderId === actingProviderId;
}
