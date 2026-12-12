import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidDateOnly,
  isValidListingEdit,
} from "../../lib/policy/listingInput";

test("date-only values reject impossible calendar dates", () => {
  assert.equal(isValidDateOnly("2026-02-28"), true);
  assert.equal(isValidDateOnly("2024-02-29"), true);
  assert.equal(isValidDateOnly("2026-02-31"), false);
  assert.equal(isValidDateOnly("2026-2-03"), false);
});

test("listing edits reject invalid and unknown field values", () => {
  assert.equal(isValidListingEdit({ title: "Updated title" }), true);
  assert.equal(isValidListingEdit({ quantity: -1 }), false);
  assert.equal(isValidListingEdit({ askingPriceDate: "2026-02-31" }), false);
  assert.equal(isValidListingEdit({ askingPrice: 12 }), false);
  assert.equal(
    isValidListingEdit({
      askingPrice: 12,
      currency: "USD",
      askingPriceDate: "2026-12-12",
    }),
    true,
  );
  assert.equal(isValidListingEdit({ inAppChat: "yes" }), false);
  assert.equal(isValidListingEdit({ internalNote: "private" }), false);
});
