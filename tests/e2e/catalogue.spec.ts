import { test, expect } from "@playwright/test";

test("guest can browse the mobile catalogue without a map", async ({ page }) => {
  await page.goto("/catalogue");
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
  await expect(page.getByText("Fictional goat offer")).toBeVisible();
  await expect(page.getByText("Fictional livestock service")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Leaflet");
});

test("public API does not expose private contact values", async ({ request }) => {
  const response = await request.get("/api/listings/goat-1");
  expect(response.ok()).toBeTruthy();
  const body = await response.text();
  expect(body).not.toContain("phone");
  expect(body).not.toContain("whatsapp");
  expect(body).not.toContain("sms");
});
