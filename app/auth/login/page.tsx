"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string };
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <section className="card">
      <h1>Sign in</h1>
      <p>Use only the fictional local fixture accounts documented in the runbook.</p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          const result = await signIn("credentials", {
            email,
            password,
            redirect: false,
            callbackUrl: searchParams.callbackUrl ?? "/",
          });
          if (result?.error) setError("Sign-in failed.");
          else if (result?.url) window.location.href = result.url;
        }}
      >
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Sign in</button>
      </form>
    </section>
  );
}
