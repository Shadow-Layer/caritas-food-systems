"use client";

import { useState } from "react";

type SyntheticWard = { id: string; district: string; label: string };

export default function RegisterForm({ wards, syntheticMode }: { wards: SyntheticWard[]; syntheticMode: boolean }) {
  const [role, setRole] = useState("buyer");
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  if (complete) {
    return (
      <section className="card">
        <h1>Check your local mail</h1>
        <p>A verification link was delivered or captured for this account.</p>
        {syntheticMode && <p>Synthetic @example.test accounts are restricted to isolated local testing.</p>}
      </section>
    );
  }

  return (
    <section className="card">
      <h1>{syntheticMode ? "Create a synthetic account" : "Create an account"}</h1>
      <p>{syntheticMode
        ? "Local testing only. Real accounts and email delivery are not enabled."
        : "Use an approved real email address. Provider ward availability depends on the verified register."}</p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          const form = new FormData(event.currentTarget);
          const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: form.get("name"),
              email: form.get("email"),
              password: form.get("password"),
              role,
              providerName: form.get("providerName"),
              wardId: form.get("wardId"),
              providerType: form.get("providerType"),
            }),
          });
          if (response.ok) setComplete(true);
          else {
            const result = await response.json();
            setError(result.error ?? "Unable to create the account.");
          }
        }}
      >
        <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
        <label>
          Account type
          <select name="role" value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="buyer">Buyer</option>
            <option value="provider">Provider</option>
          </select>
        </label>
        {role === "provider" && (
          <>
            <label>Provider name<input name="providerName" required maxLength={160} /></label>
            <label>
              Ward
              <select name="wardId" required defaultValue="">
                <option value="" disabled>Select a ward</option>
                {wards.map((ward) => (
                  <option key={ward.id} value={ward.id}>{ward.district} — {ward.label}</option>
                ))}
              </select>
            </label>
            <label>
              Provider type
              <select name="providerType" defaultValue="goods">
                <option value="goods">Goods</option>
                <option value="services">Services</option>
              </select>
            </label>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <button type="submit">Create account</button>
      </form>
    </section>
  );
}
