import path from "node:path";

export function getMediaStorageDirectory(
  env: Record<string, string | undefined> = process.env,
  cwd = process.cwd(),
) {
  const configured = env.MEDIA_STORAGE_DIR?.trim();
  return configured ? path.resolve(configured) : path.join(cwd, "var", "media-quarantine");
}

export function isValidMediaStorageKey(key: unknown): key is string {
  return typeof key === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|stripped)$/i.test(key);
}
