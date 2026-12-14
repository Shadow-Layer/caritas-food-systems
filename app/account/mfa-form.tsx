"use client";

import { useState } from "react";

export default function MfaForm() {
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  return (
    <section className="card">
      <h2>Staff MFA enrollment</h2>
      <button
        type="button"
        onClick={async () => {
          setError("");
          setMessage("");
          const response = await fetch("/api/account/mfa/enroll", { method: "POST" });
          const result = await response.json();
          if (!response.ok) {
            setError(result.error ?? "Unable to start MFA enrollment.");
            return;
          }
          setSecret(result.secret);
          setUri(result.uri);
        }}
      >
        Generate authenticator setup
      </button>
      {secret && (
        <>
          <p>Manual secret: <code>{secret}</code></p>
          <p>Authenticator URI: <code>{uri}</code></p>
          <label>Verification code
            <input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} />
          </label>
          <button
            type="button"
            onClick={async () => {
              setError("");
              const response = await fetch("/api/account/mfa/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code }),
              });
              const result = await response.json();
              if (response.ok) setMessage("Staff MFA enabled.");
              else setError(result.error ?? "Unable to enable MFA.");
            }}
          >
            Verify and enable MFA
          </button>
        </>
      )}
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>
      }
    </section>
  );
}
