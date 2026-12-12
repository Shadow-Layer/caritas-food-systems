"use client";

import { useState } from "react";

export default function RecoveryForm({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  if (token) {
    return (
      <section className="card">
        <h1>Reset password</h1>
        {complete ? (
          <p>Password reset. You can now sign in.</p>
        ) : (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              setError("");
              const form = new FormData(event.currentTarget);
              const response = await fetch("/api/auth/recovery/reset", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, password: form.get("password") }),
              });
              if (response.ok) {
                setComplete(true);
                window.location.href = "/auth/login?recovered=1";
              } else {
                const result = await response.json();
                setError(result.error ?? "Unable to reset the password.");
              }
            }}
          >
            <label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
            {error && <p className="error">{error}</p>}
            <button type="submit">Reset password</button>
          </form>
        )}
      </section>
    );
  }

  return (
    <section className="card">
      <h1>Recover account</h1>
      <p>Enter a synthetic account email. Responses do not reveal whether an account exists.</p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          const form = new FormData(event.currentTarget);
          const response = await fetch("/api/auth/recovery", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: form.get("email") }),
          });
          if (response.ok) {
            const result = await response.json();
            setMessage(result.message);
          } else {
            const result = await response.json();
            setError(result.error ?? "Unable to request recovery.");
          }
        }}
      >
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        {message && <p>{message}</p>}
        {error && <p className="error">{error}</p>}
        <button type="submit">Send recovery link</button>
      </form>
    </section>
  );
}
