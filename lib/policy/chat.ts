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
