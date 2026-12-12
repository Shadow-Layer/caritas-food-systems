"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function ForumPostForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/forum/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: String(form.get("title") ?? "").trim(),
        body: String(form.get("body") ?? "").trim(),
      }),
    });
    const result = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setMessage(result.error ?? "Unable to publish this post.");
      return;
    }
    formElement.reset();
    setMessage("Post published.");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>Start a discussion</h2>
      <label>
        Post title
        <input name="title" maxLength={160} required />
      </label>
      <label>
        Post body
        <textarea name="body" maxLength={4000} required />
      </label>
      <button type="submit" disabled={pending}>
        {pending ? "Publishing…" : "Publish post"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
