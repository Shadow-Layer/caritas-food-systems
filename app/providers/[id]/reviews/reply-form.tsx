"use client";

import { FormEvent, useEffect, useState } from "react";

export default function ReplyForm({
  reviewId,
  initialReply,
}: {
  reviewId: string;
  initialReply: string | null;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get("reply") ?? "").trim();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/reviews/${reviewId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error ?? "Unable to save reply.");
        return;
      }
      setMessage("Reply saved.");
    } catch {
      setMessage("Unable to save reply. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <label htmlFor={`reply-${reviewId}`}>Provider reply</label>
      <textarea
        id={`reply-${reviewId}`}
        name="reply"
        defaultValue={initialReply ?? ""}
        maxLength={4000}
        required
        readOnly={!hydrated}
      />
      <button type="submit" disabled={!hydrated || pending}>{pending ? "Saving…" : "Save reply"}</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
