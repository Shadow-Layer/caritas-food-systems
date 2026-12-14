"use client";

import { useState } from "react";

export default function StaffProvisionForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        setMessage("");
        setError("");
        const form = new FormData(event.currentTarget);
        const response = await fetch("/api/staff/accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.get("name"),
            email: form.get("email"),
            password: form.get("password"),
            role: form.get("role"),
          }),
        });
        const result = await response.json();
        if (response.ok) setMessage("Staff account provisioned.");
        else setError(result.error ?? "Unable to provision staff account.");
      }}
    >
      <h3>Provision staff account</h3>
      <label>Name<input name="name" required maxLength={100} /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" minLength={12} maxLength={128} required /></label>
      <label>Role
        <select name="role" required>
          <option value="review_moderator">Review moderator</option>
          <option value="support">Support worker</option>
        </select>
      </label>
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>}
      <button type="submit">Provision staff</button>
    </form>
  );
}
