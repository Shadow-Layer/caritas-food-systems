export function canTriageReport(role: string) {
  return role === "review_moderator" || role === "administrator";
}

export function canPostForum(role: string) {
  return ["buyer", "provider", "review_moderator", "support", "administrator"].includes(role);
}

export function canModerateForum(role: string) {
  return role === "review_moderator" || role === "administrator";
}

export function canManageAssistedEnquiry(role: string) {
  return role === "support" || role === "administrator";
}

export function canReplyToReview(ownerProviderId: string, actingProviderId: string) {
  return ownerProviderId === actingProviderId;
}
