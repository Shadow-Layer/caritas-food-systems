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
