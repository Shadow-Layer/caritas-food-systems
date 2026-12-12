import test from "node:test";
import assert from "node:assert/strict";
import { parseOptionalTargetId } from "../../lib/policy/target-validation";

test("optional target IDs accept absent values and trim non-empty strings", () => {
  assert.deepEqual(parseOptionalTargetId(undefined), { valid: true, id: null });
  assert.deepEqual(parseOptionalTargetId(null), { valid: true, id: null });
  assert.deepEqual(parseOptionalTargetId(" listing-1 "), { valid: true, id: "listing-1" });
});

test("optional target IDs reject blank and non-string values", () => {
  for (const value of ["", "  ", 42, false, {}, []]) {
    assert.deepEqual(parseOptionalTargetId(value), { valid: false, id: null });
  }
});
