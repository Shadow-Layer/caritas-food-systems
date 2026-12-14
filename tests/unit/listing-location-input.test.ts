import test from "node:test";
import assert from "node:assert/strict";
import { validateProviderLocationPayload } from "../../lib/policy/location";

test("provider location payload accepts district without coordinates or ward", () => {
  assert.deepEqual(validateProviderLocationPayload({
    district: "Rushinga",
    wardId: null,
    latitude: null,
    longitude: null,
    confirmed: false,
    publishPermission: false,
  }), { ok: true });
});

test("provider location payload requires confirmed coordinates to publish", () => {
  assert.equal(validateProviderLocationPayload({
    district: "Mbire",
    wardId: null,
    latitude: -16.5,
    longitude: 31.2,
    confirmed: false,
    publishPermission: true,
  }).ok, false);
  assert.equal(validateProviderLocationPayload({
    district: "Mbire",
    wardId: null,
    latitude: -16.5,
    longitude: 31.2,
    confirmed: true,
    publishPermission: true,
  }).ok, true);
});

test("provider location payload rejects mismatched or unsupported fields", () => {
  assert.equal(validateProviderLocationPayload({
    district: "Other",
    wardId: null,
    latitude: null,
    longitude: null,
    confirmed: false,
    publishPermission: false,
  }).ok, false);
  assert.equal(validateProviderLocationPayload({
    district: "Rushinga",
    wardId: "ward-1",
    latitude: -16.5,
    longitude: null,
    confirmed: true,
    publishPermission: false,
  }).ok, false);
});
