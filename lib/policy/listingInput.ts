export function isValidDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidListingEdit(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const validators: Record<string, (field: unknown) => boolean> = {
    title: (field) => typeof field === "string" && field.trim().length > 0 && field.length <= 160,
    description: (field) => typeof field === "string" && field.length <= 4000,
    wardId: (field) => typeof field === "string" && field.trim().length > 0,
    category: (field) => typeof field === "string" && field.trim().length > 0,
    quantity: (field) => typeof field === "number" && Number.isFinite(field) && field > 0,
    unit: (field) => typeof field === "string" && field.trim().length > 0,
    askingPrice: (field) => typeof field === "number" && Number.isFinite(field) && field >= 0,
    currency: (field) => typeof field === "string" && field.trim().length > 0 && field.length <= 3,
    askingPriceDate: isValidDateOnly,
    serviceArea: (field) => typeof field === "string" && field.trim().length > 0,
    availability: (field) => typeof field === "string" && field.trim().length > 0,
    inAppChat: (field) => typeof field === "boolean",
  };
  const entries = Object.entries(value);
  const priceFields = ["askingPrice", "currency", "askingPriceDate"];
  const suppliedPriceFields = priceFields.filter((field) => field in value);
  return entries.length > 0 && entries.every(([key, field]) =>
    validators[key]?.(field) === true,
  ) && (suppliedPriceFields.length === 0 || suppliedPriceFields.length === priceFields.length);
}
