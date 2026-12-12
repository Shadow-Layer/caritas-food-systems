"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function RequestActions({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  async function decide(action: "accept" | "decline") {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/chat/requests/${requestId}/${action}`, {
        method: "POST",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error ?? "This request can no longer be changed.");
        return;
      }
      if (action === "accept" && typeof result.conversationId === "string") {
        router.push(`/inbox/conversations/${result.conversationId}`);
        return;
      }
      setMessage("Enquiry declined.");
      router.refresh();
    } catch {
      setMessage("Unable to update this enquiry. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="actions">
      <button type="button" onClick={() => decide("accept")} disabled={!hydrated || pending}>
        Accept enquiry
      </button>
      <button className="secondary" type="button" onClick={() => decide("decline")} disabled={!hydrated || pending}>
        Decline enquiry
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
