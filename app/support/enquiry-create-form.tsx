"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function EnquiryCreateForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    setMessage("");
    const response = await fetch("/api/staff/assisted-enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: String(form.get("listingId") ?? "").trim() || null,
        subject: String(form.get("subject") ?? "").trim(),
        authorityBasis: String(form.get("authorityBasis") ?? "").trim(),
      }),
    });
    const result = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setMessage(result.error ?? "Unable to record authority.");
      return;
    }
    formElement.reset();
    router.push(`/support/assisted-enquiries/${encodeURIComponent(result.id)}`);
    router.refresh();
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Record assisted-enquiry authority</h2>
      <p className="notice">
        Use synthetic case details only. Do not enter chat evidence, transcripts,
        or real personal information; that policy remains blocked.
      </p>
      <label>
        Subject
        <input name="subject" maxLength={160} />
      </label>
      <label>
        Listing ID (optional)
        <input name="listingId" />
      </label>
      <label>
        Withdrawable authority basis
        <textarea name="authorityBasis" minLength={3} maxLength={500} required />
      </label>
      <button type="submit" disabled={pending}>
        {pending ? "Recording…" : "Record authority"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
