export function channelOnlyPolicyAllowsListing(listingEligible: boolean) {
  return listingEligible;
}

export function withdrawChannel<
  T extends {
    phone: string | null;
    phoneConsent: boolean;
    sms: string | null;
    smsConsent: boolean;
    whatsapp?: string | null;
    whatsappConsent?: boolean;
  },
>(contact: T, channel: "phone" | "sms" | "whatsapp") {
  if (channel === "phone") {
    return { ...contact, phone: null, phoneConsent: false };
  }
  if (channel === "sms") {
    return { ...contact, sms: null, smsConsent: false };
  }
  return { ...contact, whatsapp: null, whatsappConsent: false };
}

export function isValidConsentNumber(value: string) {
  const normalized = normalizeWhatsAppNumber(value);
  return normalized !== null;
}

export function normalizeWhatsAppNumber(value: string): string | null {
  const trimmed = value.trim();
  if (!/^\+?[0-9][0-9\s().-]*[0-9]$/.test(trimmed) && !/^\+?[0-9]+$/.test(trimmed)) {
    return null;
  }
  const digits = trimmed.replace(/[^0-9]/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  if (digits.startsWith("0")) return `263${digits.slice(1)}`;
  return digits;
}
