import test from "node:test";
import assert from "node:assert/strict";
import { getMapConfig, validateTestTileCoordinate } from "../../lib/map-config";

test("map is disabled without a live key", () => {
  const config = getMapConfig({
    NEXT_PUBLIC_MAP_TILE_URL: "https://example.test/{z}/{x}/{y}.png",
  });
  assert.equal(config.enabled, false);
  assert.equal(config.tileUrl, null);
});

test("test tile mode is deterministic and bypasses live key requirements", () => {
  const config = getMapConfig({
    NEXT_PUBLIC_MAP_ENABLE_TEST_TILES: "true",
    NEXT_PUBLIC_MAP_TEST_TILE_URL: "/test-tiles/{z}/{x}/{y}.png",
  });
  assert.equal(config.enabled, true);
  assert.equal(config.testMode, true);
  assert.equal(config.tileUrl, "/test-tiles/{z}/{x}/{y}.png");
});

test("CARTO tile template includes configured public key", () => {
  const config = getMapConfig({
    NEXT_PUBLIC_MAP_TILE_URL: "https://example.test/{z}/{x}/{y}.png?key={key}",
    NEXT_PUBLIC_MAP_API_KEY: "public-test-key",
  });
  assert.equal(config.enabled, true);
  assert.equal(config.tileUrl, "https://example.test/{z}/{x}/{y}.png?key=public-test-key");
});

test("unsafe map URLs are rejected", () => {
  const config = getMapConfig({
    NEXT_PUBLIC_MAP_TILE_URL: "javascript:alert(1)",
    NEXT_PUBLIC_MAP_API_KEY: "public-test-key",
  });
  assert.equal(config.enabled, false);
});

test("test tile coordinates are numeric and bounded", () => {
  assert.equal(validateTestTileCoordinate("12", "z"), true);
  assert.equal(validateTestTileCoordinate("3", "x", 12), true);
  assert.equal(validateTestTileCoordinate("4096", "x", 12), false);
  assert.equal(validateTestTileCoordinate("<script>", "z"), false);
});
