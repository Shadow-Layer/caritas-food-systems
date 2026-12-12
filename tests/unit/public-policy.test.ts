import test from "node:test";
import assert from "node:assert/strict";
import {
  isListingPublic,
  publicListingProjection,
  type ListingVisibilityRecord,
} from "../../lib/policy/listingVisibility";
import { getListingFreshnessDays, getListingFreshnessInterval } from "../../lib/config/listing-freshness";

const listing: ListingVisibilityRecord = {
  id: "listing-1",
  status: "PUBLISHED",
  expiresAt: "2026-12-12T18:00:00.000Z",
  withdrawnAt: null,
  contactConsent: true,
  phone: "+263770000001",
  sms: "+263770000001",
  whatsapp: "+263770000001",
  wardLabel: "Ward 1",
};

test("listing expires at the exact expiry instant", () => {
  assert.equal(
    isListingPublic(listing, new Date("2026-12-12T17:59:59.999Z")),
    true,
  );
  assert.equal(
    isListingPublic(listing, new Date("2026-12-12T18:00:00.000Z")),
    false,
  );
});

test("withdrawn listing is never public regardless of status", () => {
  assert.equal(
    isListingPublic(
      { ...listing, withdrawnAt: "2026-12-12T12:00:00.000Z" },
      new Date("2026-12-12T12:00:01.000Z"),
    ),
    false,
  );
});

test("public projection omits private phone fields", () => {
  const projected = publicListingProjection(listing);
  assert.equal("phone" in projected, false);
  assert.equal("sms" in projected, false);
  assert.equal("whatsapp" in projected, false);
  assert.equal(projected.wardLabel, "Ward 1");
});

test("freshness defaults and intervals are configurable by listing kind", () => {
  assert.equal(getListingFreshnessDays("goods", {}), 7);
  assert.equal(getListingFreshnessDays("service", {}), 30);
  assert.equal(getListingFreshnessInterval("goods", { GOODS_FRESHNESS_DAYS: "12" }), "12 days");
  assert.equal(getListingFreshnessInterval("service", { SERVICE_FRESHNESS_DAYS: "45" }), "45 days");
});

test("freshness rejects invalid environment values", () => {
  assert.throws(
    () => getListingFreshnessDays("goods", { GOODS_FRESHNESS_DAYS: "0" }),
    /GOODS_FRESHNESS_DAYS/,
  );
  assert.throws(
    () => getListingFreshnessDays("service", { SERVICE_FRESHNESS_DAYS: "30.5" }),
    /SERVICE_FRESHNESS_DAYS/,
  );
});
