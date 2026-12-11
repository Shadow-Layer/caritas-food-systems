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

test("buyer request and provider acceptance create a participant conversation", async ({ browser }) => {
  const buyerContext = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const buyer = await buyerContext.newPage();
  await buyer.goto("/auth/login");
  await buyer.getByLabel("Email").fill("buyer@example.test");
  await buyer.getByLabel("Password").fill("fixture-only-password");
  await buyer.getByRole("button", { name: "Sign in" }).click();
  await buyer.waitForURL(/\/(|inbox)$/);

  const requestResponse = await buyer.evaluate(async () => {
    const response = await fetch("/api/chat/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: "goat-1" }),
    });
    return { status: response.status, body: await response.json() };
  });
  expect(requestResponse.status).toBe(200);
  expect(requestResponse.body.status).toBe("PENDING");

  const providerContext = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const provider = await providerContext.newPage();
  await provider.goto("/auth/login");
  await provider.getByLabel("Email").fill("provider@example.test");
  await provider.getByLabel("Password").fill("fixture-only-password");
  await provider.getByRole("button", { name: "Sign in" }).click();
  await provider.waitForURL(/\/(|inbox)$/);

  const acceptResponse = await provider.evaluate(async (id: string) => {
    const response = await fetch(`/api/chat/requests/${id}/accept`, { method: "POST" });
    return { status: response.status, body: await response.json() };
  }, requestResponse.body.id);
  expect(acceptResponse.status).toBe(200);
  expect(acceptResponse.body.status).toBe("ACCEPTED");

  await buyerContext.close();
  await providerContext.close();
});
