"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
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
            mfaCode,
            redirect: false,
            callbackUrl,
          });
          if (result?.error) setError("Sign-in failed.");
          else if (result?.url) window.location.href = result.url;
        }}
      >
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <label>Staff MFA code (required for staff)<input name="mfaCode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} /></label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={!ready}>Sign in</button>
      </form>
      <p><Link href="/auth/recovery">Forgot your password?</Link></p>
      <p><Link href="/auth/register">Create a synthetic account</Link></p>
    </section>
  );
}
