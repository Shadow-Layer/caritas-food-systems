import test from "node:test";
import assert from "node:assert/strict";
import {
  channelOnlyPolicyAllowsListing,
  withdrawChannel,
  isValidConsentNumber,
  normalizeWhatsAppNumber,
} from "../../lib/policy/contact";

test("channel-only provisional policy keeps eligible listing public", () => {
  assert.equal(channelOnlyPolicyAllowsListing(true), true);
  assert.equal(channelOnlyPolicyAllowsListing(false), false);
});

test("channel withdrawal removes only the selected public channel", () => {
  const contact = {
    phone: "+263770000001",
    phoneConsent: true,
    sms: "+263770000001",
    smsConsent: true,
  };
  assert.deepEqual(withdrawChannel(contact, "phone"), {
    phone: null,
    phoneConsent: false,
    sms: "+263770000001",
    smsConsent: true,
  });
});

test("phone consent accepts normal Zimbabwean and international local forms", () => {
  assert.equal(isValidConsentNumber("+263771234567"), true);
  assert.equal(isValidConsentNumber("263771234567"), true);
  assert.equal(isValidConsentNumber("0771234567"), true);
  assert.equal(isValidConsentNumber("phone"), false);
});

test("whatsapp withdrawal removes only the selected public channel", () => {
  const contact = {
    phone: null,
    phoneConsent: false,
    sms: "+263771234567",
    smsConsent: true,
    whatsapp: "+263771234567",
    whatsappConsent: true,
  };
  assert.deepEqual(withdrawChannel(contact, "whatsapp"), {
    phone: null,
    phoneConsent: false,
    sms: "+263771234567",
    smsConsent: true,
    whatsapp: null,
    whatsappConsent: false,
  });
});

test("whatsapp handoff normalizes Zimbabwe local and international numbers", () => {
  assert.equal(normalizeWhatsAppNumber("0771234567"), "263771234567");
  assert.equal(normalizeWhatsAppNumber("+263771234567"), "263771234567");
  assert.equal(normalizeWhatsAppNumber("263771234567"), "263771234567");
  assert.equal(normalizeWhatsAppNumber("+1 202 555 0123"), "12025550123");
  assert.equal(normalizeWhatsAppNumber("phone"), null);
});
