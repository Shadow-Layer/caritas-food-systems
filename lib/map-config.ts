export type MapConfig = {
  enabled: boolean;
  testMode: boolean;
  tileUrl: string | null;
  apiKey: string | null;
  attribution: string;
};

const DEFAULT_CARTO_TILE_URL =
  "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key={key}";

function isSafeUrl(value: string, allowRelative: boolean) {
  if (allowRelative && value.startsWith("/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function getMapConfig(
  env: Record<string, string | undefined> = process.env,
): MapConfig {
  const attribution =
    env.NEXT_PUBLIC_MAP_ATTRIBUTION?.trim() ||
    "© OpenStreetMap contributors © CARTO";
  if (env.NEXT_PUBLIC_MAP_ENABLE_TEST_TILES === "true") {
    const testUrl = env.NEXT_PUBLIC_MAP_TEST_TILE_URL?.trim();
    if (testUrl && isSafeUrl(testUrl, true)) {
      return {
        enabled: true,
        testMode: true,
        tileUrl: testUrl,
        apiKey: null,
        attribution: "Synthetic test tiles",
      };
    }
  }

  const configuredUrl = env.NEXT_PUBLIC_MAP_TILE_URL?.trim() || DEFAULT_CARTO_TILE_URL;
  const apiKey =
    env.NEXT_PUBLIC_MAP_API_KEY?.trim() ||
    null;
  if (!apiKey) {
    return {
      enabled: false,
      testMode: false,
      tileUrl: null,
      apiKey: null,
      attribution,
    };
  }
  const tileUrl = configuredUrl.replaceAll("{key}", apiKey);
  if (!isSafeUrl(tileUrl, false) || tileUrl.includes("{key}")) {
    return {
      enabled: false,
      testMode: false,
      tileUrl: null,
      apiKey: null,
      attribution,
    };
  }
  return {
    enabled: true,
    testMode: false,
    tileUrl,
    apiKey,
    attribution,
  };
}
