"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const LocationPicker = dynamic(() => import("@/components/location-picker"), {
  ssr: false,
});

type Ward = { id: string; district: string; label: string };

export default function ProviderListingForm({ wards }: { wards: Ward[] }) {
  const router = useRouter();
  const [kind, setKind] = useState("goods");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [location, setLocation] = useState({
    district: "Rushinga" as "Rushinga" | "Mbire",
    wardId: null as string | null,
    latitude: null as number | null,
    longitude: null as number | null,
    confirmed: false,
    publishPermission: false,
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback("");
    const form = new FormData(event.currentTarget);
    const inAppChat = form.get("inAppChat") === "on";
    const body: Record<string, unknown> = {
      kind,
      category: form.get("category"),
      title: form.get("title"),
      description: form.get("description"),
      wardId: form.get("wardId"),
      district: location.district,
      location: {
        ...location,
        district: location.district,
      },
      inAppChat,
      phone: form.get("phone"),
      phoneConsent: form.get("phoneConsent") === "on",
      sms: form.get("sms"),
      smsConsent: form.get("smsConsent") === "on",
      whatsapp: form.get("whatsapp"),
      whatsappConsent: form.get("whatsappConsent") === "on",
    };
    if (kind === "goods") {
      body.quantity = Number(form.get("quantity"));
      body.unit = form.get("unit");
      const askingPrice = form.get("askingPrice");
      const currency = form.get("currency");
      const askingPriceDate = form.get("askingPriceDate");
      body.askingPrice = typeof askingPrice === "string" && askingPrice.trim()
        ? Number(askingPrice)
        : null;
      body.currency = typeof currency === "string" && currency.trim()
        ? currency.trim().toUpperCase()
        : null;
      body.askingPriceDate = typeof askingPriceDate === "string" && askingPriceDate.trim()
        ? askingPriceDate
        : null;
    } else {
      body.serviceArea = form.get("serviceArea");
      body.availability = form.get("availability");
    }
    const response = await fetch("/api/provider/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    setSubmitting(false);
    if (!response.ok) {
      setFeedback(result.error ?? "Unable to submit listing.");
      return;
    }
    setFeedback("Listing submitted for review.");
    router.refresh();
  }

  return (
    <form className="filters" onSubmit={submit}>
      <label>
        Listing kind
        <select name="kind" value={kind} onChange={(event) => setKind(event.target.value)}>
          <option value="goods">Goods</option>
          <option value="service">Service</option>
        </select>
      </label>
      <label>Title<input name="title" required maxLength={160} /></label>
      <label>Category
        <select name="category" required key={kind} defaultValue={kind === "goods" ? "goats" : "livestock_services"}>
          {kind === "goods" ? (
            <>
              <option value="goats">Goats</option>
              <option value="chickens">Chickens</option>
              <option value="produce">Produce</option>
            </>
          ) : (
            <option value="livestock_services">Livestock services</option>
          )}
        </select>
      </label>
      <label>Ward
        <select
          name="wardId"
          value={location.wardId ?? ""}
          onChange={(event) => setLocation((current) => ({
            ...current,
            wardId: event.target.value || null,
          }))}
        >
          <option value="">No ward (optional)</option>
          {wards
            .filter((ward) => ward.district === location.district)
            .map((ward) => (
              <option key={ward.id} value={ward.id}>{ward.label}</option>
            ))}
        </select>
      </label>
      <LocationPicker
        value={location}
        onChange={(nextLocation) => setLocation(nextLocation)}
      />
      <label>Description<textarea name="description" maxLength={4000} /></label>
      {kind === "goods" ? (
        <>
          <label>Quantity<input name="quantity" type="number" min="1" step="1" required /></label>
          <label>Unit<input name="unit" required placeholder="goats, bags, crates" /></label>
          <label>Asking price<input name="askingPrice" type="number" min="0" step="0.01" /></label>
          <label>Currency<input name="currency" maxLength={3} /></label>
          <label>Price date<input name="askingPriceDate" type="date" /></label>
          <p>Asking price is optional; if supplied, complete all three price fields.</p>
        </>
      ) : (
        <>
          <label>Service area<input name="serviceArea" required /></label>
          <label>Availability<input name="availability" required /></label>
        </>
      )}
      <fieldset>
        <legend>Phone consent</legend>
        <label>Phone number<input name="phone" type="tel" /></label>
        <label><input name="phoneConsent" type="checkbox" /> Consent to display phone contact</label>
      </fieldset>
      <fieldset>
        <legend>SMS consent</legend>
        <label>SMS number<input name="sms" type="tel" /></label>
        <label><input name="smsConsent" type="checkbox" /> Consent to display SMS contact</label>
      </fieldset>
      <fieldset>
        <legend>WhatsApp consent</legend>
        <label>WhatsApp number<input name="whatsapp" type="tel" /></label>
        <label><input name="whatsappConsent" type="checkbox" /> Consent to display WhatsApp contact</label>
      </fieldset>
      <label><input name="inAppChat" type="checkbox" /> Enable in-app chat</label>
      <button type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit listing"}</button>
      {feedback && <p className={feedback.includes("submitted") ? "notice" : "error"} role="status">{feedback}</p>}
    </form>
  );
}
