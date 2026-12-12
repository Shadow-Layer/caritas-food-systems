export function parseOptionalTargetId(value: unknown): {
  valid: boolean;
  id: string | null;
} {
  if (value === undefined || value === null) {
    return { valid: true, id: null };
  }
  if (typeof value !== "string" || !value.trim()) {
    return { valid: false, id: null };
  }
  return { valid: true, id: value.trim() };
}
