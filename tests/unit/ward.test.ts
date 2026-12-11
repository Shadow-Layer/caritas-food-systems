import test from "node:test";
import assert from "node:assert/strict";
import {
  filterWardFixtures,
  type WardFixture,
} from "../../lib/domain/wards";

test("district ward filtering keeps Rushinga and Mbire separate", () => {
  const wards: WardFixture[] = [
    { id: "r-1", district: "Rushinga", label: "Ward 1 (fictional)" },
    { id: "m-1", district: "Mbire", label: "Ward 1 (fictional)" },
  ];
  assert.deepEqual(filterWardFixtures(wards, "Mbire").map((w) => w.id), ["m-1"]);
  assert.deepEqual(filterWardFixtures(wards, "").length, 2);
});
