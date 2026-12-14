import test from "node:test";
import assert from "node:assert/strict";
import {
  projectPublicListing,
  projectPublicMapMarker,
  containsPrivateLocationFields,
} from "../../lib/policy/public-location";

const baseRow = {
  id: "listing-1",
  title: "Synthetic goat offer",
  description: "Synthetic",
  kind: "goods",
  category: "goats",
  quantity: 3,
  unit: "goats",
  asking_price: 100,
  currency: "USD",
  asking_price_date: "2026-12-14",
  service_area: null,
  availability: null,
  confirmed_at: new Date("2026-12-14T00:00:00Z"),
  expires_at: new Date("2026-12-21T00:00:00Z"),
  district: "Rushinga",
  ward_id: null,
  ward_label: null,
  provider_id: "provider-1",
  provider_name: "Synthetic provider",
  in_app_chat: false,
  phone_consent: false,
  sms_consent: false,
  whatsapp_consent: false,
  phone: null,
  sms: null,
  whatsapp: null,
  selected_latitude: -16.5,
  selected_longitude: 31.2,
  publish_permission: true,
  public_marker_kind: "none",
  public_latitude: null,
  public_longitude: null,
};

test("public projection allowlist excludes private location fields", () => {
  const projected = projectPublicListing(baseRow);
  const serialized = JSON.stringify(projected);
  assert.equal(containsPrivateLocationFields(projected), false);
  assert.equal(serialized.includes("selected_latitude"), false);
  assert.equal(serialized.includes("selected_longitude"), false);
  assert.equal(serialized.includes("publish_permission"), false);
  assert.equal(projected.district, "Rushinga");
  assert.equal(projected.ward_id, null);
});

test("real public listings never receive a marker", () => {
  assert.equal(projectPublicMapMarker(baseRow), null);
});

test("only synthetic public marker kind is exposed", () => {
  const marker = projectPublicMapMarker({
    ...baseRow,
    public_marker_kind: "synthetic",
    public_latitude: -16.4,
    public_longitude: 31.1,
  });
  assert.deepEqual(marker, {
    listingId: "listing-1",
    title: "Synthetic goat offer",
    kind: "goods",
    latitude: -16.4,
    longitude: 31.1,
  });
});

test("public date-only projection does not shift local calendar dates", () => {
  const projected = projectPublicListing({
    ...baseRow,
    asking_price_date: new Date(2026, 11, 12),
  });
  assert.equal(projected.asking_price_date, "2026-12-12");
});
