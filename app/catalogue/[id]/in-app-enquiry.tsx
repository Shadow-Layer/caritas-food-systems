"use client";

import { useEffect, useState } from "react";

export default function InAppEnquiry({ listingId }: { listingId: string }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  async function sendEnquiry() {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/chat/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error ?? "Unable to send enquiry. Please try again.");
      } else {
        setSent(true);
        setMessage("Request sent. The provider must accept before a conversation opens.");
      }
    } catch {
      setMessage("Unable to send enquiry. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="card">
      {sent ? (
        <p role="status">{message}</p>
      ) : (
        <>
          <button type="button" onClick={sendEnquiry} disabled={!hydrated || pending}>
            {pending ? "Sending enquiry…" : "Send an in-app enquiry"}
          </button>
          {message && <p className="error" role="alert">{message}</p>}
        </>
      )}
      {sent && <a className="button secondary" href="/inbox">View your inbox</a>}
      <p className="notice">Enquiry only — no transaction is processed here.</p>
    </div>
  );
}
