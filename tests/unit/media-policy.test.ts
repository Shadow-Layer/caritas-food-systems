import test from "node:test";
import assert from "node:assert/strict";
import {
  validateMediaUpload,
  canDeliverMedia,
} from "../../lib/policy/media";

test("media upload accepts only allowlisted image types and bounded sizes", () => {
  assert.deepEqual(validateMediaUpload("image/jpeg", 1024), { ok: true });
  assert.deepEqual(validateMediaUpload("image/png", 1024), { ok: true });
  assert.equal(validateMediaUpload("application/pdf", 1024).ok, false);
  assert.equal(validateMediaUpload("image/jpeg", 6 * 1024 * 1024).ok, false);
});

test("only approved media on public eligible listings can be delivered", () => {
  assert.equal(canDeliverMedia("APPROVED", "PUBLISHED", null, "2026-12-20T00:00:00Z", new Date("2026-12-12T00:00:00Z")), true);
  assert.equal(canDeliverMedia("QUARANTINED", "PUBLISHED", null, "2026-12-20T00:00:00Z", new Date("2026-12-12T00:00:00Z")), false);
  assert.equal(canDeliverMedia("APPROVED", "REMOVED", null, "2026-12-20T00:00:00Z", new Date("2026-12-12T00:00:00Z")), false);
  assert.equal(canDeliverMedia("APPROVED", "PUBLISHED", "2026-12-12T00:00:00Z", "2026-12-20T00:00:00Z", new Date("2026-12-13T00:00:00Z")), false);
});
