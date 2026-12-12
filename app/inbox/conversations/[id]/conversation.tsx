"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Message = {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export default function Conversation({
  conversationId,
  userId,
}: {
  conversationId: string;
  userId: string;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  const loadMessages = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(`/api/chat/conversations/${conversationId}/messages`, {
        cache: "no-store",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error ?? "Unable to load messages.");
        return false;
      }
      setMessages(Array.isArray(result.messages) ? result.messages : []);
      return true;
    } catch {
      setError("Unable to load messages. Check your connection and try again.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get("message") ?? "").trim();
    if (!body) {
      setStatus("Write a message before sending.");
      return;
    }
    setSending(true);
    setStatus("");
    try {
      const response = await fetch(`/api/chat/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus(result.error ?? "Unable to send message.");
        return;
      }
      form.reset();
      setStatus("Message sent.");
      await loadMessages();
    } catch {
      setStatus("Unable to send message. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-label="Conversation messages">
      <p className="notice">Enquiry only — no transaction is processed here.</p>
      {loading ? (
        <p role="status">Loading messages…</p>
      ) : error ? (
        <p role="alert" className="error">{error}</p>
      ) : messages.length === 0 ? (
        <p>No messages yet.</p>
      ) : (
        <ol className="message-list" aria-live="polite">
          {messages.map((message) => (
            <li className="card" key={message.id}>
              <p><strong>{message.sender_id === userId ? "You" : "Other participant"}</strong></p>
              <p>{message.body}</p>
              <time dateTime={message.created_at}>{new Date(message.created_at).toLocaleString()}</time>
            </li>
          ))}
        </ol>
      )}
      <form className="card" onSubmit={send}>
        <label htmlFor="conversation-message">Message</label>
        <textarea id="conversation-message" name="message" maxLength={4000} required disabled={sending || Boolean(error)} />
        <button type="submit" disabled={sending || Boolean(error)}>
          {sending ? "Sending…" : "Send message"}
        </button>
        {status && <p role="status">{status}</p>}
      </form>
    </section>
  );
}
