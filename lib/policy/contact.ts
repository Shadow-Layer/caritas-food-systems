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
  const trimmed = value.trim();
  if (!/^\+?[0-9]{7,15}$/.test(trimmed)) return false;
  return true;
}
