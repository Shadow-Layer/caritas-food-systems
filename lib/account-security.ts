import { createHmac, createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export function isAllowedRegistrationEmail(email: string, syntheticEnabled: string | undefined) {
  const normalized = email.trim().toLowerCase();
  if (!normalized || normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return false;
  }
  if (syntheticEnabled === "true") return normalized.endsWith("@example.test");
  return !normalized.endsWith("@example.test");
}

export function isRateLimitExceeded(attemptCount: number, limit: number, windowSeconds: number) {
  void windowSeconds;
  return attemptCount >= limit;
}

function base32Decode(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const char of secret.toUpperCase().replace(/=+$/, "")) {
    const value = alphabet.indexOf(char);
    if (value < 0) throw new Error("Invalid TOTP secret");
    bits += value.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let index = 0; index + 8 <= bits.length; index += 8) {
    bytes.push(parseInt(bits.slice(index, index + 8), 2));
  }
  return Buffer.from(bytes);
}

function totpCode(secret: string, time = Date.now(), step = 30) {
  const counter = Math.floor(time / 1000 / step);
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", base32Decode(secret)).update(message).digest();
  const offset = digest[digest.length - 1] & 0xf;
  const value = ((digest[offset] & 0x7f) << 24 |
    (digest[offset + 1] & 0xff) << 16 |
    (digest[offset + 2] & 0xff) << 8 |
    (digest[offset + 3] & 0xff)) >>> 0;
  return (value % 1000000).toString().padStart(6, "0");
}

export function verifyTotp(secret: string, code: string, time = Date.now()) {
  if (!/^\d{6}$/.test(code)) return false;
  try {
    for (const delta of [-30_000, 0, 30_000]) {
      if (totpCode(secret, time + delta) === code) return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function generateTotpSecret() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bytes = randomBytes(20);
  let bits = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  let secret = "";
  for (let index = 0; index + 5 <= bits.length; index += 5) {
    secret += alphabet[parseInt(bits.slice(index, index + 5), 2)];
  }
  return secret;
}

function totpEncryptionKey(operatorSecret: string) {
  return createHash("sha256").update(`caritas-totp:${operatorSecret}`).digest();
}

export function encryptTotpSecret(secret: string, operatorSecret: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", totpEncryptionKey(operatorSecret), iv);
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString("base64url"), tag.toString("base64url"), encrypted.toString("base64url")].join(".");
}

export function decryptTotpSecret(payload: string, operatorSecret: string) {
  try {
    const [ivValue, tagValue, encryptedValue] = payload.split(".");
    if (!ivValue || !tagValue || !encryptedValue) return null;
    const decipher = createDecipheriv(
      "aes-256-gcm",
      totpEncryptionKey(operatorSecret),
      Buffer.from(ivValue, "base64url"),
    );
    decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(encryptedValue, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return null;
  }
}

export function isStaffMfaSatisfied(
  role: string | undefined,
  mfaVerified: boolean | undefined,
  syntheticMode: boolean,
) {
  if (!["review_moderator", "support", "administrator"].includes(role ?? "")) return true;
  return syntheticMode || mfaVerified === true;
}

export function getRegistrationWardStatus(syntheticMode: boolean): "synthetic" | "authoritative" {
  return syntheticMode ? "synthetic" : "authoritative";
}
