import test from "node:test";
import assert from "node:assert/strict";
import {
  validateListingLocation,
  canEditListingLocation,
} from "../../lib/policy/location";

test("location accepts valid coordinates and independent district", () => {
  assert.deepEqual(
    validateListingLocation({
      latitude: -16.5,
      longitude: 31.2,
      district: "Rushinga",
      confirmed: true,
      publishPermission: false,
    }),
    { ok: true },
  );
});

test("location rejects invalid coordinate types and ranges", () => {
  for (const input of [
    { latitude: "-16.5", longitude: 31.2, district: "Rushinga", confirmed: true },
    { latitude: 91, longitude: 31.2, district: "Rushinga", confirmed: true },
    { latitude: -16.5, longitude: 181, district: "Rushinga", confirmed: true },
    { latitude: Number.NaN, longitude: 31.2, district: "Rushinga", confirmed: true },
  ]) {
    assert.equal(validateListingLocation(input).ok, false);
  }
});

test("location rejects mismatched coordinates and unsupported districts", () => {
  assert.equal(validateListingLocation({
    latitude: -16.5,
    longitude: null,
    district: "Rushinga",
    confirmed: true,
  }).ok, false);
  assert.equal(validateListingLocation({
    latitude: null,
    longitude: null,
    district: "Other",
    confirmed: false,
  }).ok, false);
  assert.equal(validateListingLocation({
    latitude: null,
    longitude: null,
    district: "Mbire",
    confirmed: false,
  }).ok, true);
});

test("withdrawn or removed listings cannot reopen through location edits", () => {
  assert.equal(canEditListingLocation("REMOVED", new Date()), false);
  assert.equal(canEditListingLocation("PUBLISHED", new Date()), false);
  assert.equal(canEditListingLocation("PUBLISHED", null), true);
  assert.equal(canEditListingLocation("PENDING_CORRECTION", null), true);
});
