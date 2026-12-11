export function channelOnlyPolicyAllowsListing(listingEligible: boolean) {
  return listingEligible;
}

export function withdrawChannel<
  T extends {
    phone: string | null;
    phoneConsent: boolean;
    sms: string | null;
    smsConsent: boolean;
  },
>(contact: T, channel: "phone" | "sms" | "whatsapp") {
  if (channel === "phone") {
    return { ...contact, phone: null, phoneConsent: false };
  }
  if (channel === "sms") {
    return { ...contact, sms: null, smsConsent: false };
  }
  return { ...contact };
}
