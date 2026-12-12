"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  endpoint: string;
  values: Record<string, string>;
  submitLabel: string;
  reasonLabel?: string;
  outcomeLabel?: string;
  method?: "POST" | "PATCH";
};

export default function WorkspaceMutationForm({
  endpoint,
  values,
  submitLabel,
  reasonLabel = "Decision reason",
  outcomeLabel,
  method = "POST",
}: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        reason: String(form.get("reason") ?? "").trim(),
        ...(outcomeLabel
          ? { outcome: String(form.get("outcome") ?? "").trim() }
          : {}),
      }),
    });
    const result = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setMessage(result.error ?? "Unable to save this decision.");
      return;
    }
    setMessage("Decision recorded.");
    router.refresh();
  }

  return (
    <form method="post" onSubmit={submit}>
      <label>
        {reasonLabel}
        <textarea name="reason" minLength={3} maxLength={500} required disabled={!hydrated || pending} />
      </label>
      {outcomeLabel && (
        <label>
          {outcomeLabel}
          <textarea name="outcome" maxLength={500} required disabled={!hydrated || pending} />
        </label>
      )}
      <button type="submit" disabled={!hydrated || pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
