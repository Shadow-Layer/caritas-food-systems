export type ApplicationRole =
  | "guest"
  | "buyer"
  | "provider"
  | "review_moderator"
  | "support"
  | "administrator";

export function canModerateListing(role: ApplicationRole) {
  return role === "review_moderator" || role === "administrator";
}

export function canSubmitListing(role: ApplicationRole) {
  return role === "provider" || role === "administrator";
}
