"use client";

import { FormEvent, useEffect, useState } from "react";

type Props = {
  listingId: string;
  providerId: string;
  initialReview?: { body: string; rating: number };
};

function FeedbackForm({
  endpoint,
  buttonLabel,
  children,
  payload,
  resetOnSuccess = true,
}: {
  endpoint: string;
  buttonLabel: string;
  children: React.ReactNode;
  payload: (form: FormData) => Record<string, string | number>;
  resetOnSuccess?: boolean;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setPending(true);
    setMessage("");
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload(new FormData(formElement))),
    });
    const result = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setMessage(result.error ?? "Unable to submit.");
      return;
    }
    if (resetOnSuccess) formElement.reset();
    setMessage("Submitted.");
  }

  return (
    <form className="card" onSubmit={submit}>
      {children}
      <button type="submit" disabled={pending}>
        {pending ? "Submitting…" : buttonLabel}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

export default function FeedbackForms({ listingId, providerId, initialReview }: Props) {
  const [review, setReview] = useState(initialReview?.body ?? "");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  return (
    <section className="card-grid" aria-label="Private report and provider review">
      <FeedbackForm
        endpoint="/api/reports"
        buttonLabel="Send private report"
        payload={(form) => ({
          listingId,
          providerId,
          body: String(form.get("report") ?? "").trim(),
        })}
      >
        <h2>Report a concern privately</h2>
        <p>Only authorized moderators can view and triage private reports.</p>
        <label>
          Private report details
          <textarea name="report" maxLength={4000} required />
        </label>
      </FeedbackForm>
      <FeedbackForm
        endpoint="/api/reviews"
        buttonLabel={initialReview ? "Update provider review" : "Save provider review"}
        resetOnSuccess={false}
        payload={(form) => ({
          providerId,
          body: String(form.get("review") ?? "").trim(),
          rating: Number(form.get("rating")),
        })}
      >
        <h2>Review this provider</h2>
        <label>
          Rating
          <select name="rating" defaultValue={String(initialReview?.rating ?? 5)}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <option value={rating} key={rating}>{rating}</option>
            ))}
          </select>
        </label>
        <label>
          Review
          <textarea
            name="review"
            maxLength={4000}
            required
            readOnly={!hydrated}
            value={review}
            onChange={(event) => setReview(event.currentTarget.value)}
          />
        </label>
      </FeedbackForm>
    </section>
  );
}
