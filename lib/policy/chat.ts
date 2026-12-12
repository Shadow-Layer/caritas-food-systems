export type ChatRequestPolicyRecord = {
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED" | "WITHDRAWN";
  providerId: string;
  expiresAt: string;
};

export function canAcceptChatRequest(
  request: ChatRequestPolicyRecord,
  actingProviderId: string,
  now = new Date(),
) {
  return (
    request.status === "PENDING" &&
    request.providerId === actingProviderId &&
    new Date(request.expiresAt).getTime() > now.getTime()
  );
}

export function canAccessConversation(
  participantIds: string[],
  actingUserId: string,
) {
  return participantIds.includes(actingUserId);
}

export function validateChatMessage(value: unknown): { valid: boolean; message?: string } {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 4000) {
    return { valid: false, message: "Message must be between 1 and 4000 characters." };
  }
  return { valid: true };
}

export function canCreateConversation(
  listing: {
    status: string;
    withdrawnAt: string | null;
    expiresAt: string | null;
    inAppChat: boolean;
  },
  now = new Date(),
) {
  return (
    listing.status === "PUBLISHED" &&
    !listing.withdrawnAt &&
    Boolean(listing.expiresAt) &&
    new Date(listing.expiresAt!).getTime() > now.getTime() &&
    listing.inAppChat
  );
}
