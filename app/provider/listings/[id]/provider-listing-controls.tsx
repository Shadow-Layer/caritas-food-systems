"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const LocationPicker = dynamic(() => import("@/components/location-picker"), {
  ssr: false,
});

type Props = {
  id: string;
  status: string;
  title: string;
  description: string;
  inAppChat: boolean;
  phone: string | null;
  phoneConsent: boolean;
  sms: string | null;
  smsConsent: boolean;
  whatsapp: string | null;
  whatsappConsent: boolean;
  district: "Rushinga" | "Mbire";
  wardId: string | null;
  latitude: number | null;
  longitude: number | null;
  confirmed: boolean;
  publishPermission: boolean;
};

export default function ProviderListingControls(props: Props) {
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(props.status);
  const [title, setTitle] = useState(props.title);
  const [description, setDescription] = useState(props.description);
  const [location, setLocation] = useState({
    district: props.district,
    wardId: props.wardId,
    latitude: props.latitude,
    longitude: props.longitude,
    confirmed: props.confirmed,
    publishPermission: props.publishPermission,
  });

  async function request(path: string, method = "POST", body?: Record<string, unknown>) {
    setBusy(true);
    setFeedback("");
    const response = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json();
    setBusy(false);
    if (!response.ok) setFeedback(result.error ?? "Action failed.");
    else {
      if (result.status === "REMOVED" || result.status === "PUBLISHED") {
        setStatus(result.status);
      }
      setFeedback("Action completed.");
    }
  }

  async function saveDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await request(`/api/provider/listings/${props.id}`, "PATCH", { title, description });
  }

  async function saveContact(channel: "phone" | "sms" | "whatsapp", value: string, consent: boolean) {
    await request(`/api/provider/listings/${props.id}/contact`, "POST", { channel, value, consent });
  }

  async function saveChat(event: React.ChangeEvent<HTMLInputElement>) {
    await request(`/api/provider/listings/${props.id}`, "PATCH", { inAppChat: event.target.checked });
  }

  return (
    <div>
      <p className="status">{status}</p>
      <form className="filters" onSubmit={saveDetails}>
        <label>Title<input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={160} /></label>
        <label>Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={4000} /></label>
        <button type="submit" disabled={busy}>Save changes</button>
      </form>
      <h2>Public routes</h2>
      <label><input type="checkbox" defaultChecked={props.inAppChat} onChange={saveChat} /> Enable in-app chat</label>
      <ContactControl channel="phone" label="Phone number" initialValue={props.phone} initialConsent={props.phoneConsent} onSave={saveContact} busy={busy} />
      <ContactControl channel="sms" label="SMS number" initialValue={props.sms} initialConsent={props.smsConsent} onSave={saveContact} busy={busy} />
      <ContactControl channel="whatsapp" label="WhatsApp number" initialValue={props.whatsapp} initialConsent={props.whatsappConsent} onSave={saveContact} busy={busy} />
      <LocationPicker
        value={location}
        onChange={async (nextLocation) => {
          setLocation(nextLocation);
          setBusy(true);
          const response = await fetch(`/api/provider/listings/${props.id}/location`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nextLocation),
          });
          const result = await response.json();
          setBusy(false);
          if (!response.ok) setFeedback(result.error ?? "Unable to save location.");
          else {
            setStatus(result.status);
            setFeedback("Location change submitted for review.");
          }
        }}
      />
      <div className="actions">
        {status === "PUBLISHED" && (
          <button type="button" disabled={busy} onClick={() => request(`/api/provider/listings/${props.id}/reconfirm`)}>Reconfirm listing</button>
        )}
        {status !== "REMOVED" && (
          <button className="secondary" type="button" disabled={busy} onClick={() => request(`/api/provider/listings/${props.id}/withdraw`)}>Withdraw listing</button>
        )}
      </div>
      {feedback && <p className="notice" role="status">{feedback}</p>}
    </div>
  );
}

function ContactControl({
  channel,
  label,
  initialValue,
  initialConsent,
  onSave,
  busy,
}: {
  channel: "phone" | "sms" | "whatsapp";
  label: string;
  initialValue: string | null;
  initialConsent: boolean;
  onSave: (channel: "phone" | "sms" | "whatsapp", value: string, consent: boolean) => Promise<void>;
  busy: boolean;
}) {
  const [value, setValue] = useState(initialValue ?? "");
  const [consent, setConsent] = useState(initialConsent);
  return (
    <div className="filters">
      <label>{label}<input type="tel" value={value} onChange={(event) => setValue(event.target.value)} /></label>
      <label><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /> Consent to this channel</label>
      <button type="button" disabled={busy} onClick={() => onSave(channel, value, consent)}>
        {consent ? `Save ${channel} consent` : `Withdraw ${channel} channel`}
      </button>
    </div>
  );
}
