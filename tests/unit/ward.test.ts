import test from "node:test";
import assert from "node:assert/strict";
import {
  filterWardFixtures,
  validateWardRegister,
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

const syntheticRegister = {
  version: "fictional-v1",
  source: "synthetic test fixture",
  rights: "Fictional data for local testing; no authority or real coverage claimed.",
  wards: [
    { id: "synthetic-rushinga-1", district: "Rushinga", label: "Ward 1 (fictional)" },
    { id: "synthetic-mbire-1", district: "Mbire", label: "Ward 1 (fictional)" },
  ],
};

test("validates stable ward IDs and allows same label across districts", () => {
  assert.deepEqual(validateWardRegister(syntheticRegister), syntheticRegister);
});

test("rejects duplicate stable ward IDs", () => {
  assert.throws(
    () => validateWardRegister({
      ...syntheticRegister,
      wards: [...syntheticRegister.wards, { ...syntheticRegister.wards[0], label: "Ward 2" }],
    }),
    /duplicate ward id/i,
  );
});

test("does not normalize whitespace in stable ward IDs", () => {
  assert.throws(
    () => validateWardRegister({
      ...syntheticRegister,
      wards: [{ ...syntheticRegister.wards[0], id: " synthetic-rushinga-1 " }],
    }),
    /stable ward id.*whitespace/i,
  );
});

test("rejects duplicate labels within a district", () => {
  assert.throws(
    () => validateWardRegister({
      ...syntheticRegister,
      wards: [...syntheticRegister.wards, { ...syntheticRegister.wards[0], id: "another-id" }],
    }),
    /duplicate district\/label/i,
  );
});

test("rejects districts outside Rushinga and Mbire", () => {
  assert.throws(
    () => validateWardRegister({
      ...syntheticRegister,
      wards: [...syntheticRegister.wards, {
        id: "synthetic-other-1",
        district: "Other",
        label: "Ward 1",
      }],
    }),
    /unsupported district/i,
  );
});

test("requires explicit synthetic source and rights provenance", () => {
  assert.throws(
    () => validateWardRegister({ ...syntheticRegister, rights: "" }),
    /rights/i,
  );
  assert.match(validateWardRegister(syntheticRegister).rights, /synthetic|fictional/i);
});
