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
  dataClass: "synthetic",
  version: "fictional-v1",
  source: "Sample local register",
  rights: "Illustrative data for tests only; no real coverage or authority.",
  wards: [
    { id: "synthetic-rushinga-1", district: "Rushinga", label: "Ward 1 (fictional)" },
    { id: "synthetic-mbire-1", district: "Mbire", label: "Ward 1 (fictional)" },
  ],
};

test("validates stable ward IDs and allows same label across districts", () => {
  assert.deepEqual(validateWardRegister(syntheticRegister), syntheticRegister);
});

test("requires explicit synthetic data classification", () => {
  const { dataClass: _dataClass, ...registerWithoutClass } = syntheticRegister;
  assert.throws(
    () => validateWardRegister(registerWithoutClass),
    /dataClass/i,
  );
});

test("blocks authoritative registers until an authority gate exists", () => {
  assert.throws(
    () => validateWardRegister({ ...syntheticRegister, dataClass: "authoritative" }),
    /authoritative.*blocked/i,
  );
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

test("requires explicit source and rights provenance", () => {
  assert.throws(
    () => validateWardRegister({ ...syntheticRegister, rights: "" }),
    /rights/i,
  );
  assert.equal(validateWardRegister(syntheticRegister).dataClass, "synthetic");
});
