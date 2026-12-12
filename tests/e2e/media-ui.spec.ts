import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { Pool } from "pg";

test("staff can reach older quarantined media beyond the newest 100 media records", async ({ browser }) => {
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const olderPendingId = randomUUID();
  const newerMediaIds = Array.from({ length: 101 }, () => randomUUID());
  const allIds = [olderPendingId, ...newerMediaIds];

  try {
    await database.query(
      `insert into listing_media(
        id,listing_id,status,original_name,content_type,size_bytes,storage_key,submitted_at
      ) values($1,'goat-1','QUARANTINED','older synthetic review.png','image/png',1,$2,now()-interval '10 years')`,
      [olderPendingId, `${olderPendingId}.png`],
    );
    for (const [index, id] of newerMediaIds.entries()) {
      await database.query(
        `insert into listing_media(
          id,listing_id,status,original_name,content_type,size_bytes,storage_key,submitted_at
        ) values($1,'goat-1','APPROVED','newer synthetic media.png','image/png',1,$2,now()-($3 * interval '1 second'))`,
        [id, `${id}.png`, index],
      );
    }

    const staffContext = await browser.newContext();
    const staff = await staffContext.newPage();
    await staff.goto("/auth/login");
    await staff.getByLabel("Email").fill("staff@example.test");
    await staff.getByLabel("Password").fill("fixture-only-password");
    await staff.getByRole("button", { name: "Sign in" }).click();
    await staff.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await staff.goto("/staff");
    await expect(staff.locator("article").filter({ hasText: olderPendingId })).toBeVisible();
    await staffContext.close();
  } finally {
    await database.query("delete from listing_media where id=any($1::text[])", [allIds]);
    await database.end();
  }
});

test("provider uploads quarantined media and staff approves then withdraws it in the UI", async ({ browser }) => {
  const providerContext = await browser.newContext();
  const provider = await providerContext.newPage();
  await provider.goto("/auth/login");
  await provider.getByLabel("Email").fill("provider@example.test");
  await provider.getByLabel("Password").fill("fixture-only-password");
  await provider.getByRole("button", { name: "Sign in" }).click();
  await provider.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
  await provider.goto("/provider/listings/goat-1");

  const fixture = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADUlEQVQImWMQyw78DwADPwHSNs627gAAAABJRU5ErkJggg==",
    "base64",
  );
  await provider.locator("#listing-photo").setInputFiles({
    name: "synthetic.png",
    mimeType: "image/png",
    buffer: fixture,
  });
  const uploadResponse = provider.waitForResponse((response) =>
    response.url().includes("/api/provider/listings/goat-1/photos") &&
    response.request().method() === "POST",
  );
  await provider.getByRole("button", { name: "Upload photo" }).click();
  const uploaded = await uploadResponse;
  expect(uploaded.status()).toBe(201);
  const media = await uploaded.json() as { id: string; status: string };
  expect(media.status).toBe("QUARANTINED");
  await expect(provider.getByText("Photo uploaded and awaiting staff review.", { exact: true })).toBeVisible();
  expect((await provider.request.get(`/api/media/${media.id}`)).status()).toBe(404);
  expect((await provider.request.get(`/api/staff/media/${media.id}/preview`)).status()).toBe(403);

  const staffContext = await browser.newContext();
  const staff = await staffContext.newPage();
  await staff.goto("/auth/login");
  await staff.getByLabel("Email").fill("staff@example.test");
  await staff.getByLabel("Password").fill("fixture-only-password");
  await staff.getByRole("button", { name: "Sign in" }).click();
  await staff.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
  await staff.goto("/staff");
  const mediaCard = staff.locator("article").filter({ hasText: media.id });
  await expect(mediaCard.getByRole("img", { name: "Quarantined photo for goat-1" })).toBeVisible();
  await expect(mediaCard.getByRole("button", { name: "Approve photo" })).toBeVisible();
  await mediaCard.locator("form").nth(0).getByLabel("Decision reason").fill("Synthetic image passed visual review");
  await mediaCard.getByRole("button", { name: "Approve photo" }).click();
  await expect(mediaCard.getByText("APPROVED", { exact: true })).toBeVisible();
  const publicMedia = await staff.request.get(`/api/media/${media.id}`);
  expect(publicMedia.status()).toBe(200);
  expect(publicMedia.headers()["cache-control"]).toContain("no-store");

  await provider.locator("#listing-photo").setInputFiles({
    name: "withdrawn-synthetic.png",
    mimeType: "image/png",
    buffer: fixture,
  });
  const withdrawnUploadResponse = provider.waitForResponse((response) =>
    response.url().includes("/api/provider/listings/goat-1/photos") &&
    response.request().method() === "POST",
  );
  await provider.getByRole("button", { name: "Upload photo" }).click();
  const withdrawnUpload = await withdrawnUploadResponse;
  expect(withdrawnUpload.status()).toBe(201);
  const withdrawnMedia = await withdrawnUpload.json() as { id: string; status: string };
  await staff.goto("/staff");
  const withdrawnCard = staff.locator("article").filter({ hasText: withdrawnMedia.id });
  await withdrawnCard.locator("form").nth(1).getByLabel("Decision reason").fill("Synthetic withdrawal test");
  await withdrawnCard.getByRole("button", { name: "Withdraw photo" }).click();
  await expect(withdrawnCard.getByText("WITHDRAWN", { exact: true })).toBeVisible();
  expect((await staff.request.get(`/api/media/${withdrawnMedia.id}`)).status()).toBe(404);

  await provider.locator("#listing-photo").setInputFiles({
    name: "quarantined-synthetic.png",
    mimeType: "image/png",
    buffer: fixture,
  });
  const quarantinedUploadResponse = provider.waitForResponse((response) =>
    response.url().includes("/api/provider/listings/goat-1/photos") &&
    response.request().method() === "POST",
  );
  await provider.getByRole("button", { name: "Upload photo" }).click();
  const quarantinedUpload = await quarantinedUploadResponse;
  expect(quarantinedUpload.status()).toBe(201);
  const quarantinedMedia = await quarantinedUpload.json() as { id: string; status: string };
  expect(quarantinedMedia.status).toBe("QUARANTINED");
  expect((await staff.request.get(`/api/media/${quarantinedMedia.id}`)).status()).toBe(404);
  await staff.goto("/staff");
  const quarantinedCard = staff.locator("article").filter({ hasText: quarantinedMedia.id });
  await expect(quarantinedCard.getByRole("img", { name: "Quarantined photo for goat-1" })).toBeVisible();
  await staffContext.close();
  await providerContext.close();
});
