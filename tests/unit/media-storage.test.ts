import test from "node:test";
import assert from "node:assert/strict";
import { getMediaStorageDirectory } from "../../lib/media-storage";

test("media storage honors the mounted persistent directory and local fallback", () => {
  assert.equal(getMediaStorageDirectory({ MEDIA_STORAGE_DIR: "/var/lib/caritas/media" }), "/var/lib/caritas/media");
  assert.equal(getMediaStorageDirectory({}, "/srv/app"), "/srv/app/var/media-quarantine");
});

test("media storage key validation accepts legacy stripped outputs without allowing paths", async () => {
  const module = await import("../../lib/media-storage");
  const validator = Reflect.get(module, "isValidMediaStorageKey");
  assert.equal(typeof validator, "function", "media storage key validation must be available to routes");
  if (typeof validator !== "function") return;

  assert.equal(Reflect.apply(validator, undefined, ["123e4567-e89b-12d3-a456-426614174000.stripped"]), true);
  assert.equal(Reflect.apply(validator, undefined, ["123e4567-e89b-12d3-a456-426614174000.png"]), true);
  assert.equal(Reflect.apply(validator, undefined, ["../outside.png"]), false);
});
