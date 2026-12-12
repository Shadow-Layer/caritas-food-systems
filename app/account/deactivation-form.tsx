"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

export default function DeactivationForm() {
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  if (complete) {
    return (
      <section className="card">
        <h1>Account deactivated</h1>
        <p>Your account is no longer active and your session has been signed out.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Deactivate account</h2>
      <p>Provider listings will be removed from public view. This local action cannot be undone.</p>
      <label>
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
        />
        I understand this deactivates my account.
      </label>
      {error && <p className="error">{error}</p>}
      <button
        type="button"
        disabled={!confirmed}
        onClick={async () => {
          setError("");
          const response = await fetch("/api/account/deactivate", { method: "POST" });
          if (!response.ok) {
            setError("Unable to deactivate this account.");
            return;
          }
          await signOut({ redirect: false });
          setComplete(true);
        }}
      >
        Deactivate account
      </button>
    </section>
  );
}
