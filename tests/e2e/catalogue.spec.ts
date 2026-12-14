import { test, expect } from "@playwright/test";
import { createHash, createHmac, randomUUID } from "node:crypto";
import { Pool } from "pg";

function testTotpCode(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const char of secret) {
    const value = alphabet.indexOf(char);
    if (value < 0) throw new Error("Invalid test TOTP secret");
    bits += value.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let index = 0; index + 8 <= bits.length; index += 8) {
    bytes.push(parseInt(bits.slice(index, index + 8), 2));
  }
  const counter = Math.floor(Date.now() / 30000);
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", Buffer.from(bytes)).update(message).digest();
  const offset = digest[digest.length - 1] & 0xf;
  const value = ((digest[offset] & 0x7f) << 24 |
    (digest[offset + 1] & 0xff) << 16 |
    (digest[offset + 2] & 0xff) << 8 |
    (digest[offset + 3] & 0xff)) >>> 0;
  return (value % 1000000).toString().padStart(6, "0");
}

test("map test tiles and unavailable state preserve catalogue discovery", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/map", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Discovery map" })).toBeVisible();
  await expect(page.getByText("Text and district/ward/category discovery remain available")).toBeVisible();

  await page.route("**/api/map-config", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        enabled: false,
        testMode: false,
        tileUrl: null,
        apiKey: null,
        attribution: "© OpenStreetMap contributors © CARTO",
      }),
    });
  });
  await page.goto("/map", { waitUntil: "domcontentloaded" });
  await expect(page.getByText(/Map unavailable/)).toBeVisible();
  await page.goto("/catalogue");
  await page.getByLabel("District").selectOption("Rushinga");
  await page.getByLabel("Ward").selectOption("synthetic-rushinga-1");
  await page.getByLabel("Category").selectOption("goats");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("Fictional goat offer")).toBeVisible();
});

test("guest can use the offline synthetic map and drill down to an eligible listing", async ({ page }) => {
  await page.goto("/map");
  await expect(page.getByRole("heading", { name: "Synthetic discovery map" })).toBeVisible();
  await expect(page.getByText("Illustrative synthetic ward overlays, not official boundaries.")).toBeVisible();
  await expect(page.getByRole("img", { name: "Synthetic district and ward discovery map" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Zoom out" })).toBeVisible();
  await page.getByRole("combobox", { name: "District" }).selectOption("Rushinga");
  await page.getByRole("combobox", { name: "Ward" }).selectOption("synthetic-rushinga-1");
  await page.getByRole("combobox", { name: "Category" }).selectOption("goats");
  await page.getByRole("button", { name: "Apply map filters" }).click();
  await expect(page.getByRole("link", { name: "Fictional goat offer" })).toBeVisible();
  await page.getByRole("link", { name: "Fictional goat offer" }).click();
  await expect(page.getByRole("heading", { name: "Fictional goat offer" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Leaflet");
});

test("guest can browse the mobile catalogue without a map", async ({ page }) => {
  const response = await page.goto("/catalogue");
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
  await page.getByLabel("District").selectOption("Rushinga");
  await page.getByLabel("Ward").selectOption("synthetic-rushinga-1");
  await page.getByLabel("Category").selectOption("goats");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("Fictional goat offer")).toBeVisible();
  await page.getByRole("link", { name: "Fictional goat offer" }).click();
  await expect(page.getByRole("heading", { name: "Fictional goat offer" })).toBeVisible();
  await page.goto("/catalogue");
  await page.getByLabel("District").selectOption("Mbire");
  await page.getByLabel("Ward").selectOption("synthetic-mbire-1");
  await page.getByLabel("Category").selectOption("livestock_services");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("Fictional livestock service")).toBeVisible();
  await expect(page.getByText("No current matches. This does not mean coverage is absent or zero.")).toHaveCount(0);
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

test("invalid WhatsApp-only route shows explicit no-route state", async ({ browser }) => {
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await database.query(
      `update listing_contacts set phone=null,sms=null,whatsapp='phone',
        phone_consent=false,sms_consent=false,whatsapp_consent=true,in_app_chat=false
       where listing_id='goat-1'`,
    );
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto("/catalogue/goat-1");
    await expect(page.getByText("No direct route is currently available.", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "WhatsApp provider" })).toHaveCount(0);
    await expect(page.locator('a[href^="https://wa.me/"]')).toHaveCount(0);
    await context.close();
  } finally {
    await database.query(
      `update listing_contacts set phone=null,sms=null,whatsapp=null,
        phone_consent=false,sms_consent=false,whatsapp_consent=false,in_app_chat=true
       where listing_id='goat-1'`,
    );
    await database.end();
  }
});

test("staff can enroll and verify MFA through the account UI", async ({ browser }) => {
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto("/auth/login");
    await page.getByLabel("Email").fill("staff@example.test");
    await page.getByLabel("Password").fill("fixture-only-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await page.goto("/account");
    await page.getByRole("button", { name: "Generate authenticator setup" }).click();
    const secret = (await page.locator("code").first().textContent())?.trim() ?? "";
    expect(secret).toMatch(/^[A-Z2-7]+$/);
    await page.getByLabel("Verification code").fill(testTotpCode(secret));
    await page.getByRole("button", { name: "Verify and enable MFA" }).click();
    await expect(page.getByText("Staff MFA enabled.", { exact: true })).toBeVisible();
  } finally {
    await database.query(
      "update users set totp_pending_secret=null,totp_secret=null,totp_enabled_at=null where email=$1",
      ["staff@example.test"],
    );
    await context.close();
    await database.end();
  }
});

test("administrator provisions a staff account through the staff UI", async ({ browser }) => {
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto("/auth/login");
    await page.getByLabel("Email").fill("administrator@example.test");
    await page.getByLabel("Password").fill("fixture-only-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await page.goto("/staff");
    await expect(page.getByRole("heading", { name: "Provision staff account" })).toBeVisible();
    await page.getByLabel("Name").fill("Fictional Provisioned Moderator");
    await page.getByLabel("Email").fill("provisioned-moderator@example.test");
    await page.getByLabel("Password").fill("fixture-only-password");
    await page.getByLabel("Role").selectOption("review_moderator");
    await page.getByRole("button", { name: "Provision staff" }).click();
    await expect(page.getByText("Staff account provisioned.", { exact: true })).toBeVisible();
  } finally {
    await database.query("delete from users where email=$1", ["provisioned-moderator@example.test"]);
    await context.close();
    await database.end();
  }
});

test("provider submits a wardless confirmed-pin listing through visible controls", async ({ browser }) => {
  test.setTimeout(180_000);
  const context = await browser.newContext();
  const page = await context.newPage();
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const title = `Wardless pin listing ${randomUUID()}`;
  try {
    await page.goto("/auth/login");
    await page.getByLabel("Email").fill("provider@example.test");
    await page.getByLabel("Password").fill("fixture-only-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await page.goto("/provider");
    await page.getByLabel("Listing kind").selectOption("goods");
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Description").fill("Synthetic wardless location journey");
    await page.getByLabel("Ward").selectOption("");
    await page.getByLabel("District").selectOption("Mbire");
    await expect(page.locator(".location-picker-map")).toBeVisible();
    await page.getByRole("button", { name: "Use map center as pin" }).click();
    await page.getByRole("button", { name: "Confirm location" }).click();
    await page.getByLabel("Quantity").fill("4");
    await page.getByLabel("Unit").fill("goats");
    await page.getByRole("button", { name: "Submit listing" }).click();
    await expect(page.getByText("Listing submitted for review.", { exact: true })).toBeVisible();
    await expect(page.locator("article").filter({ hasText: title })).toContainText("SUBMITTED");
  } finally {
    await database.query(
      "delete from listing_events where listing_id in (select id from listings where title=$1)",
      [title],
    );
    await database.query(
      "delete from listing_locations where listing_id in (select id from listings where title=$1)",
      [title],
    );
    await database.query(
      "delete from listing_contacts where listing_id in (select id from listings where title=$1)",
      [title],
    );
    await database.query("delete from listings where title=$1", [title]);
    await context.close();
    await database.end();
  }
});

test("staff reviews a synthetic pin, guest discovers it, and withdrawal removes public access", async ({ browser }) => {
  test.setTimeout(180_000);
  const providerContext = await browser.newContext();
  const staffContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const provider = await providerContext.newPage();
  const staff = await staffContext.newPage();
  const guest = await guestContext.newPage();
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const title = `Synthetic staff pin ${randomUUID()}`;
  let listingId = "";
  try {
    await provider.goto("/auth/login");
    await provider.getByLabel("Email").fill("provider@example.test");
    await provider.getByLabel("Password").fill("fixture-only-password");
    await provider.getByRole("button", { name: "Sign in" }).click();
    await provider.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await provider.goto("/provider");
    await provider.getByLabel("Listing kind").selectOption("goods");
    await provider.getByLabel("Title").fill(title);
    await provider.getByLabel("Description").fill("Synthetic staff location review");
    await provider.getByLabel("Ward").selectOption("");
    await provider.getByLabel("District").selectOption("Mbire");
    await expect(provider.locator(".location-picker-map")).toBeVisible();
    await provider.getByRole("button", { name: "Use map center as pin" }).click();
    await provider.getByRole("button", { name: "Confirm location" }).click();
    await provider.getByRole("checkbox", { name: "Consent to publish a public location marker" }).check();
    await provider.getByLabel("Quantity").fill("5");
    await provider.getByLabel("Unit").fill("goats");
    await provider.getByRole("button", { name: "Submit listing" }).click();
    await expect(provider.getByText("Listing submitted for review.", { exact: true })).toBeVisible();
    const card = provider.locator("article").filter({ hasText: title });
    listingId = (await card.getByRole("link", { name: title }).getAttribute("href"))?.split("/").at(-1) ?? "";
    expect(listingId).not.toBe("");

    await staff.goto("/auth/login");
    await staff.getByLabel("Email").fill("staff@example.test");
    await staff.getByLabel("Password").fill("fixture-only-password");
    await staff.getByRole("button", { name: "Sign in" }).click();
    await staff.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await staff.goto("/staff");
    const staffCard = staff.locator("article").filter({ hasText: listingId });
    await expect(staffCard.getByText(/Selected location \(staff-only\):/)).toBeVisible();
    await expect(staffCard.getByText(/publish permission:/i)).toBeVisible();
    const approve = staffCard.locator("form").filter({ hasText: "Approve listing" });
    await approve.getByLabel("Decision reason").fill("Synthetic location review");
    const approval = staff.waitForResponse(
      (response) => response.url().includes(`/api/staff/listings/${listingId}`) &&
        response.request().method() === "POST",
    );
    await approve.getByRole("button", { name: "Approve listing" }).click();
    expect((await approval).ok()).toBeTruthy();

    await guest.goto(`/catalogue?q=${encodeURIComponent(title)}&district=Mbire&category=goats`);
    await expect(guest.getByRole("link", { name: title })).toBeVisible();
    const mapResponse = await guest.request.get(`/api/listings/map?q=${encodeURIComponent(title)}&district=Mbire&category=goats`);
    expect(mapResponse.ok()).toBeTruthy();
    const mapBody = await mapResponse.json();
    expect(mapBody.markers.some((marker: { listingId: string }) => marker.listingId === listingId)).toBeTruthy();

    await provider.goto(`/provider/listings/${listingId}`);
    const consent = provider.getByRole("checkbox", { name: "Consent to publish a public location marker" });
    await expect(consent).toBeChecked();
    await consent.uncheck();
    await expect(provider.getByText("Location change submitted for review.", { exact: true })).toBeVisible({ timeout: 15_000 });
    const withdrawnMarkerResponse = await guest.request.get(`/api/listings/map?q=${encodeURIComponent(title)}&district=Mbire&category=goats`);
    const withdrawnMarkerBody = await withdrawnMarkerResponse.json();
    expect(withdrawnMarkerBody.markers.some((marker: { listingId: string }) => marker.listingId === listingId)).toBeFalsy();
    expect((await guest.goto(`/catalogue/${listingId}`))?.status()).toBe(404);

    await provider.goto(`/provider/listings/${listingId}`);
    await provider.getByRole("button", { name: "Withdraw listing" }).click();
    await expect(provider.getByText("Action completed.", { exact: true })).toBeVisible();
    expect((await guest.goto(`/catalogue/${listingId}`))?.status()).toBe(404);
  } finally {
    if (listingId) {
      await database.query("delete from listing_events where listing_id=$1", [listingId]);
      await database.query("delete from listing_locations where listing_id=$1", [listingId]);
      await database.query("delete from listing_contacts where listing_id=$1", [listingId]);
      await database.query("delete from listings where id=$1", [listingId]);
    } else {
      await database.query("delete from listing_events where listing_id in (select id from listings where title=$1)", [title]);
      await database.query("delete from listing_locations where listing_id in (select id from listings where title=$1)", [title]);
      await database.query("delete from listing_contacts where listing_id in (select id from listings where title=$1)", [title]);
      await database.query("delete from listings where title=$1", [title]);
    }
    await providerContext.close();
    await staffContext.close();
    await guestContext.close();
    await database.end();
  }
});

test("provider workspace exposes submission fields and kind-specific controls", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("/auth/login");
  await page.getByLabel("Email").fill("provider@example.test");
  await page.getByLabel("Password").fill("fixture-only-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
  await page.goto("/provider");
  await expect(page.getByRole("heading", { name: "Provider workspace" })).toBeVisible();
  await expect(page.getByLabel("Listing kind")).toBeVisible();
  await expect(page.getByLabel("Title")).toBeVisible();
  await expect(page.getByLabel("Phone number")).toBeVisible();
  await expect(page.getByLabel("SMS number")).toBeVisible();
  await expect(page.getByLabel("WhatsApp number")).toBeVisible();
  await expect(page.getByRole("button", { name: "Submit listing" })).toBeVisible();
  await page.getByLabel("Listing kind").selectOption("goods");
  await expect(page.getByLabel("Quantity")).toBeVisible();
  await page.getByLabel("Listing kind").selectOption("service");
  await expect(page.getByLabel("Service area")).toBeVisible();
  await expect(page.getByLabel("Availability")).toBeVisible();
  await context.close();
});

test("provider listing status controls show reconfirm, rejection and withdrawal outcomes", async ({ browser }) => {
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const providerContext = await browser.newContext();
  const provider = await providerContext.newPage();
  try {
    await database.query(
      `update listings set status='PUBLISHED',withdrawn_at=null,confirmed_at=now(),
        expires_at=now()+interval '7 days',updated_at=now() where id='goat-1'`,
    );
    await database.query(
      `update listing_contacts set whatsapp='0771234567',whatsapp_consent=true
       where listing_id='goat-1'`,
    );
    await provider.goto("/auth/login");
    await expect(provider.getByRole("button", { name: "Sign in" })).toBeEnabled({ timeout: 20_000 });
    await provider.getByLabel("Email").fill("provider@example.test");
    await provider.getByLabel("Password").fill("fixture-only-password");
    await provider.getByRole("button", { name: "Sign in" }).click();
    await provider.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");

    await provider.goto("/catalogue/goat-1");
    await expect(provider.getByRole("link", { name: "WhatsApp provider" }))
      .toHaveAttribute("href", "https://wa.me/263771234567");

    await provider.goto("/provider/listings/goat-1");
    await expect(provider.getByText("PUBLISHED", { exact: true })).toBeVisible();
    await expect(provider.getByRole("button", { name: "Reconfirm listing" })).toBeVisible();
    await expect(provider.getByRole("button", { name: "Withdraw listing" })).toBeVisible();
    await provider.getByRole("button", { name: "Reconfirm listing" }).click();
    await expect(provider.getByText("Action completed.", { exact: true })).toBeVisible();

    await provider.getByRole("button", { name: "Withdraw listing" }).click();
    await expect(provider.getByText("Action completed.", { exact: true })).toBeVisible();
    await expect(provider.getByText("REMOVED", { exact: true })).toBeVisible();
    await expect(provider.getByRole("button", { name: "Reconfirm listing" })).toHaveCount(0);
    await expect(provider.getByRole("button", { name: "Withdraw listing" })).toHaveCount(0);
    await provider.goto("/provider/listings/goat-1");
    await expect(provider.getByText("REMOVED", { exact: true })).toBeVisible();
    await expect(provider.getByRole("button", { name: "Reconfirm listing" })).toHaveCount(0);
    await expect(provider.getByRole("button", { name: "Withdraw listing" })).toHaveCount(0);

    await database.query(
      `update listings set status='PENDING_CORRECTION',withdrawn_at=null,updated_at=now() where id='goat-1'`,
    );
    await database.query(
      `insert into listing_events(listing_id,actor_id,action,reason)
       values('goat-1',(select id from users where email='provider@example.test'),'reject','Synthetic browser rejection')`,
    );
    await provider.goto("/provider/listings/goat-1");
    await expect(provider.getByText("PENDING_CORRECTION", { exact: true })).toBeVisible();
    await expect(provider.getByText(/Synthetic browser rejection/)).toBeVisible();
    await expect(provider.getByText(/Changes are required/)).toBeVisible();
    await expect(provider.getByRole("button", { name: "Reconfirm listing" })).toHaveCount(0);
  } finally {
    await database.query(
      `update listings set status='PUBLISHED',withdrawn_at=null,confirmed_at=now(),
        expires_at=now()+interval '7 days',updated_at=now() where id='goat-1'`,
    );
    await database.query(
      `update listing_contacts set phone=null,sms=null,whatsapp=null,
        phone_consent=false,sms_consent=false,whatsapp_consent=false,in_app_chat=true
       where listing_id='goat-1'`,
    );
    await database.query(
      `delete from listing_events where listing_id='goat-1' and action='reject'
        and reason='Synthetic browser rejection'`,
    );
    await database.end();
    await providerContext.close();
  }
});

test("account lifecycle APIs reject malformed or non-object JSON with 400", async ({ request }) => {
  const cases = [
    { endpoint: "/api/auth/register", body: "{" },
    { endpoint: "/api/auth/register", body: "null" },
    { endpoint: "/api/auth/recovery", body: "{" },
    { endpoint: "/api/auth/recovery/reset", body: "{" },
  ];
  for (const { endpoint, body } of cases) {
    const response = await request.post(endpoint, {
      headers: { "Content-Type": "application/json" },
      data: body,
    });
    expect(response.status(), endpoint).toBe(400);
  }
});

test("synthetic provider can register, verify locally, recover access and sign in", async ({ page }) => {
  const email = `provider-${randomUUID()}@example.test`;
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await page.goto("/auth/register");
    const realDomainRegistration = await page.request.post("/api/auth/register", {
      data: {
        name: "Non-synthetic",
        email: `user-${randomUUID()}@example.com`,
        password: "synthetic-provider-password",
        role: "buyer",
      },
    });
    expect(realDomainRegistration.status()).toBe(400);
    await page.getByLabel("Name", { exact: true }).fill("Fictional provider");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("synthetic-provider-password");
    await page.getByLabel("Account type").selectOption("provider");
    await page.getByLabel("Provider name").fill("Fictional local provider");
    await page.getByLabel("Ward").selectOption("synthetic-rushinga-1");
    await page.getByLabel("Provider type").selectOption("goods");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("heading", { name: "Check your local mail" })).toBeVisible();

    const verificationMail = await database.query(
      "select body from local_mail where recipient=$1 and kind='verification' order by created_at desc limit 1",
      [email],
    );
    expect(verificationMail.rows).toHaveLength(1);
    const verificationUrl = verificationMail.rows[0].body.match(/http\S+/)?.[0];
    expect(verificationUrl).toContain("/api/auth/verify?token=");
    await page.goto("/auth/login");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled({ timeout: 20_000 });
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("synthetic-provider-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Sign-in failed.")).toBeVisible();
    await page.goto(verificationUrl);
    await expect(page).toHaveURL(/\/auth\/login\?verified=1/);
    expect((await page.request.get(verificationUrl, { maxRedirects: 0 })).status()).toBe(410);

    await page.goto("/auth/login");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled({ timeout: 20_000 });
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("synthetic-provider-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL((url) => url.pathname === "/");

    await page.goto("/auth/recovery");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Send recovery link" }).click();
    await expect(page.getByText(/If the account exists/)).toBeVisible();
    const recoveryMail = await database.query(
      "select body from local_mail where recipient=$1 and kind='recovery' order by created_at desc limit 1",
      [email],
    );
    expect(recoveryMail.rows).toHaveLength(1);
    const recoveryUrl = recoveryMail.rows[0].body.match(/http\S+/)?.[0];
    expect(recoveryUrl).toContain("/auth/recovery?token=");
    const recoveryToken = new URL(recoveryUrl).searchParams.get("token");
    const tokenRow = await database.query(
      `select t.id from auth_tokens t join users u on u.id=t.user_id
       where u.email=$1 and t.purpose='recovery'`,
      [email],
    );
    await database.query(
      "update auth_tokens set created_at=now()-interval '2 seconds',expires_at=now()-interval '1 second' where id=$1",
      [tokenRow.rows[0].id],
    );
    expect((await page.request.post("/api/auth/recovery/reset", {
      data: { token: recoveryToken, password: "recovered-provider-password" },
    })).status()).toBe(410);

    await page.goto("/auth/recovery");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Send recovery link" }).click();
    await expect(page.getByText(/If the account exists/)).toBeVisible();
    const freshMail = await database.query(
      "select body from local_mail where recipient=$1 and kind='recovery' order by created_at desc limit 1",
      [email],
    );
    const freshRecoveryUrl = freshMail.rows[0].body.match(/http\S+/)?.[0];
    const freshRecoveryToken = new URL(freshRecoveryUrl).searchParams.get("token");
    if (!freshRecoveryToken) throw new Error("Recovery token was not included in local mail.");
    const activeToken = await database.query(
      `select t.token_hash,t.expires_at,t.consumed_at from auth_tokens t
       join users u on u.id=t.user_id
       where u.email=$1 and t.purpose='recovery' and t.consumed_at is null`,
      [email],
    );
    expect(activeToken.rows).toHaveLength(1);
    expect(activeToken.rows[0].token_hash).toBe(createHash("sha256").update(freshRecoveryToken).digest("hex"));
    expect(new Date(activeToken.rows[0].expires_at).getTime()).toBeGreaterThan(Date.now());
    await page.goto(freshRecoveryUrl);
    await page.getByLabel("New password").fill("recovered-provider-password");
    await page.getByRole("button", { name: "Reset password" }).click();
    await expect(page).toHaveURL(/\/auth\/login\?recovered=1/);
    expect((await page.request.post("/api/auth/recovery/reset", {
      data: { token: freshRecoveryToken, password: "another-recovered-password" },
    })).status()).toBe(410);
    await page.goto("/account");
    await expect(page).toHaveURL(/\/auth\/login/);

    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled({ timeout: 20_000 });
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("recovered-provider-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL((url) => url.pathname === "/account");
    await expect(page.getByRole("link", { name: "Provider workspace" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Staff" })).toHaveCount(0);
    const user = await database.query(
      "select u.id,p.id as provider_id from users u join providers p on p.user_id=u.id where u.email=$1",
      [email],
    );
    expect(user.rows).toHaveLength(1);
  } finally {
    await database.query("delete from local_mail where recipient=$1", [email]);
    await database.query("delete from providers where user_id in (select id from users where email=$1)", [email]);
    await database.query("delete from users where email=$1", [email]);
    await database.end();
  }
});

test("provider deactivation removes owned listings and role navigation is protected", async ({ browser }) => {
  const email = `deactivate-${randomUUID()}@example.test`;
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  let userId: string | undefined;
  let listingId: string | undefined;
  const context = await browser.newContext();
  const page = await context.newPage();
  const secondContext = await browser.newContext();
  const secondPage = await secondContext.newPage();
  try {
    await page.goto("/auth/register");
    await page.getByLabel("Name", { exact: true }).fill("Fictional provider");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("synthetic-provider-password");
    await page.getByLabel("Account type").selectOption("provider");
    await page.getByLabel("Provider name").fill("Fictional deactivation provider");
    await page.getByLabel("Ward").selectOption("synthetic-rushinga-1");
    await page.getByLabel("Provider type").selectOption("goods");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("heading", { name: "Check your local mail" })).toBeVisible();
    const user = await database.query("select id from users where email=$1", [email]);
    userId = user.rows[0]?.id;
    expect(userId).toBeTruthy();
    await database.query("update users set email_verified_at=now() where id=$1", [userId]);

    await page.goto("/auth/login");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("synthetic-provider-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL((url) => url.pathname === "/");
    const submission = await page.evaluate(async () => {
      const response = await fetch("/api/provider/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "goods",
          category: "goats",
          title: "Synthetic listing before deactivation",
          wardId: "synthetic-rushinga-1",
          quantity: 1,
          unit: "goat",
        }),
      });
      return { status: response.status, body: await response.json() };
    });
    expect(submission.status).toBe(201);
    listingId = submission.body.id;
    await secondPage.goto("/auth/login");
    await secondPage.getByLabel("Email").fill(email);
    await secondPage.getByLabel("Password").fill("synthetic-provider-password");
    await secondPage.getByRole("button", { name: "Sign in" }).click();
    await secondPage.waitForURL((url) => url.pathname === "/");

    const sessionCookies = await context.cookies();
    const cookieHeader = sessionCookies.map(({ name, value }) => `${name}=${value}`).join("; ");
    const crossOriginDeactivation = await page.request.post("/api/account/deactivate", {
      headers: {
        Origin: "https://attacker.invalid",
        Cookie: cookieHeader,
      },
    });
    expect(crossOriginDeactivation.status()).toBe(403);

    await page.goto("/account");
    await page.getByLabel("I understand this deactivates my account.").check();
    await page.getByRole("button", { name: "Deactivate account" }).click();
    await expect(page.getByRole("heading", { name: "Account deactivated" })).toBeVisible();

    const state = await database.query(
      `select u.deactivated_at,u.auth_version,p.deactivated_at as provider_deactivated_at,l.status
       from users u join providers p on p.user_id=u.id join listings l on l.provider_id=p.id
       where u.id=$1 and l.id=$2`,
      [userId, listingId],
    );
    expect(state.rows).toHaveLength(1);
    expect(state.rows[0].deactivated_at).toBeTruthy();
    expect(Number(state.rows[0].auth_version)).toBeGreaterThan(0);
    expect(state.rows[0].provider_deactivated_at).toBeTruthy();
    expect(state.rows[0].status).toBe("REMOVED");
    await page.goto("/inbox");
    await expect(page).toHaveURL(/\/auth\/login/);
    await secondPage.goto("/account");
    await expect(secondPage).toHaveURL(/\/auth\/login/);
  } finally {
    if (userId) {
      await database.query("delete from listing_events where actor_id=$1 or listing_id=$2", [userId, listingId]);
      if (listingId) await database.query("delete from listings where id=$1", [listingId]);
      await database.query("delete from providers where user_id=$1", [userId]);
      await database.query("delete from local_mail where recipient=$1", [email]);
      await database.query("delete from users where id=$1", [userId]);
    }
    await context.close();
    await secondContext.close();
    await database.end();
  }
});

test("navigation exposes only destinations for the signed-in role", async ({ page }) => {
  const cases = [
    { email: "buyer@example.test", visible: ["Account", "Inbox"], hidden: ["Provider workspace", "Staff", "Support"] },
    { email: "provider@example.test", visible: ["Account", "Inbox", "Provider workspace"], hidden: ["Staff", "Support"] },
    { email: "staff@example.test", visible: ["Account", "Staff"], hidden: ["Provider workspace", "Support", "Inbox"] },
    { email: "support@example.test", visible: ["Account", "Support"], hidden: ["Provider workspace", "Staff", "Inbox"] },
  ];
  for (const roleCase of cases) {
    await page.goto("/auth/login");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
    await page.getByLabel("Email").fill(roleCase.email);
    await page.getByLabel("Password").fill("fixture-only-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL((url) => url.pathname === "/");
    for (const name of roleCase.visible) {
      await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
    }
    for (const name of roleCase.hidden) {
      await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
    }
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL((url) => url.pathname === "/");
    await expect(page.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();
  }
});

test("provider listing submission preserves goods price and quantity fields", async ({ browser }) => {
  test.setTimeout(180_000);
  const providerContext = await browser.newContext();
  const provider = await providerContext.newPage();
  const guestContext = await browser.newContext();
  const guest = await guestContext.newPage();
  const staffContext = await browser.newContext();
  const staff = await staffContext.newPage();
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const listingIds: string[] = [];
  const offerTitle = `Submitted offer ${randomUUID()}`;
  const serviceTitle = `Synthetic service ${randomUUID()}`;
  try {
    await provider.goto("/auth/login");
    await provider.getByLabel("Email").fill("provider@example.test");
    await provider.getByLabel("Password").fill("fixture-only-password");
    await provider.getByRole("button", { name: "Sign in" }).click();
    await provider.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await provider.goto("/provider");
    await expect(provider.getByLabel("Asking price", { exact: true })).toBeVisible();
    await expect(provider.getByLabel("Price date", { exact: true })).toBeVisible();

    const invalidSubmission = await provider.evaluate(async () => {
      const response = await fetch("/api/provider/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "goods",
          category: "goats",
          title: "Incomplete synthetic offer",
          wardId: "synthetic-rushinga-1",
        }),
      });
      return response.status;
    });
    expect(invalidSubmission).toBe(400);

    await provider.getByLabel("Title").fill(offerTitle);
    await provider.getByLabel("Description").fill("Synthetic listing field regression");
    await provider.getByLabel("Ward").selectOption("synthetic-rushinga-1");
    await provider.getByLabel("Quantity").fill("3");
    await provider.getByLabel("Unit").fill("goats");
    await provider.getByLabel("Asking price", { exact: true }).fill("125");
    await provider.getByLabel("Currency", { exact: true }).fill("USD");
    await provider.getByLabel("Price date", { exact: true }).fill("2026-12-12");
    await provider.getByRole("button", { name: "Submit listing" }).click();
    await expect(provider.getByRole("status")).toHaveText("Listing submitted for review.");
    const offerCard = provider.locator("article").filter({ hasText: offerTitle });
    await expect(offerCard).toContainText("SUBMITTED");
    const offerHref = await offerCard.getByRole("link", { name: offerTitle }).getAttribute("href");
    const offerId = offerHref?.split("/").at(-1);
    if (!offerId) throw new Error("Submitted listing link was not rendered");
    listingIds.push(offerId);

    const offerSearch = `/catalogue?q=${encodeURIComponent(offerTitle)}&district=Rushinga&ward=synthetic-rushinga-1&category=goats`;
    await guest.goto(offerSearch);
    await expect(guest.getByText(offerTitle)).toHaveCount(0);
    await expect(guest.getByText(/does not mean coverage is absent or zero/)).toBeVisible();

    await staff.goto("/auth/login");
    await staff.getByLabel("Email").fill("staff@example.test");
    await staff.getByLabel("Password").fill("fixture-only-password");
    await staff.getByRole("button", { name: "Sign in" }).click();
    await staff.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await staff.goto("/staff");
    const offerReview = staff.locator("article").filter({ hasText: offerId });
    const offerApprove = offerReview.locator("form").filter({ hasText: "Approve listing" });
    await offerApprove.getByLabel("Decision reason").fill("Synthetic initial review");
    const initialApproval = staff.waitForResponse(
      (response) => response.url().includes(`/api/staff/listings/${offerId}`) &&
        response.request().method() === "POST",
    );
    await offerApprove.getByRole("button", { name: "Approve listing" }).click();
    expect((await initialApproval).ok()).toBeTruthy();
    await expect(offerReview).toContainText("PUBLISHED");
    await guest.goto(offerSearch);
    await expect(guest.getByRole("link", { name: offerTitle })).toBeVisible();
    await guest.getByRole("link", { name: offerTitle }).click();
    await expect(guest.getByText("Reported quantity: 3 goats")).toBeVisible();
    await expect(guest.getByText("Seller asking price: USD 125 · 2026-12-12")).toBeVisible();

    await provider.goto(`/provider/listings/${offerId}`);
    await provider.getByLabel("Title").fill("Corrected synthetic offer title");
    const firstEdit = provider.waitForResponse(
      (response) => response.url().includes(`/api/provider/listings/${offerId}`) &&
        response.request().method() === "PATCH",
    );
    await provider.getByRole("button", { name: "Save changes" }).click();
    expect((await firstEdit).ok()).toBeTruthy();
    await expect(provider.getByRole("status")).toHaveText("Action completed.");
    await provider.goto(`/provider/listings/${offerId}`);
    await expect(provider.getByText("PENDING_CORRECTION", { exact: true })).toBeVisible();
    expect((await guest.goto(`/catalogue/${offerId}`))?.status()).toBe(404);

    await staff.goto("/staff");
    const editReview = staff.locator("article").filter({ hasText: offerId });
    const editApprove = editReview.locator("form").filter({ hasText: "Approve listing" });
    await editApprove.getByLabel("Decision reason").fill("Synthetic material edit review");
    await editApprove.getByRole("button", { name: "Approve listing" }).click();
    await expect(editReview).toContainText("PUBLISHED");
    await expect.poll(async () => (await guest.goto(`/catalogue/${offerId}`))?.status()).toBe(200);
    await provider.goto(`/provider/listings/${offerId}`);
    await provider.getByLabel("Title").fill("Synthetic listing requiring correction");
    const secondEdit = provider.waitForResponse(
      (response) => response.url().includes(`/api/provider/listings/${offerId}`) &&
        response.request().method() === "PATCH",
    );
    await provider.getByRole("button", { name: "Save changes" }).click();
    expect((await secondEdit).ok()).toBeTruthy();
    await expect(provider.getByRole("status")).toHaveText("Action completed.");
    await provider.goto(`/provider/listings/${offerId}`);
    await expect(provider.getByText("PENDING_CORRECTION", { exact: true })).toBeVisible();
    await staff.goto("/staff");
    const correctionReview = staff.locator("article").filter({ hasText: offerId });
    const requestCorrection = correctionReview.locator("form").filter({ hasText: "Request correction" });
    await requestCorrection.getByLabel("Decision reason").fill("Synthetic correction feedback");
    const correctionResponse = staff.waitForResponse(
      (response) => response.url().includes(`/api/staff/listings/${offerId}`) &&
        response.request().method() === "POST",
    );
    await requestCorrection.getByRole("button", { name: "Request correction" }).click();
    expect((await correctionResponse).ok()).toBeTruthy();
    await expect(correctionReview).toContainText("PENDING_CORRECTION");
    await provider.goto(`/provider/listings/${offerId}`);
    await expect(provider.getByText("Synthetic correction feedback")).toBeVisible({ timeout: 15_000 });
    expect((await guest.goto(`/catalogue/${offerId}`))?.status()).toBe(404);

    await provider.goto("/provider");
    await provider.getByLabel("Listing kind").selectOption("service");
    await provider.getByLabel("Title").fill(serviceTitle);
    await provider.getByLabel("Description").fill("Synthetic service coverage");
    await provider.getByLabel("Ward").selectOption("synthetic-rushinga-1");
    await provider.getByLabel("Service area").fill("Rushinga and Mbire (synthetic)");
    await provider.getByLabel("Availability").fill("Weekdays (synthetic)");
    await provider.getByRole("button", { name: "Submit listing" }).click();
    await expect(provider.getByRole("status")).toHaveText("Listing submitted for review.");
    const serviceCard = provider.locator("article").filter({ hasText: serviceTitle });
    const serviceHref = await serviceCard.getByRole("link", { name: serviceTitle }).getAttribute("href");
    const serviceId = serviceHref?.split("/").at(-1);
    if (!serviceId) throw new Error("Submitted service link was not rendered");
    listingIds.push(serviceId);
    const serviceSearch = `/catalogue?q=${encodeURIComponent(serviceTitle)}&district=Rushinga&ward=synthetic-rushinga-1&category=livestock_services`;
    await guest.goto(serviceSearch);
    await expect(guest.getByText(serviceTitle)).toHaveCount(0);
    await staff.goto("/staff");
    const serviceReview = staff.locator("article").filter({ hasText: serviceId });
    const serviceApprove = serviceReview.locator("form").filter({ hasText: "Approve listing" });
    await serviceApprove.getByLabel("Decision reason").fill("Synthetic service review");
    const serviceApproval = staff.waitForResponse(
      (response) => response.url().includes(`/api/staff/listings/${serviceId}`) &&
        response.request().method() === "POST",
    );
    await serviceApprove.getByRole("button", { name: "Approve listing" }).click();
    expect((await serviceApproval).ok()).toBeTruthy();
    await expect(serviceReview).toContainText("PUBLISHED");
    await guest.goto(serviceSearch);
    await expect(guest.getByRole("link", { name: serviceTitle })).toBeVisible();

    await staff.goto("/staff");
    const servicePublished = staff.locator("article").filter({ hasText: serviceId });
    const reconfirm = servicePublished.locator("form").filter({ hasText: "Reconfirm listing" });
    await reconfirm.getByLabel("Decision reason").fill("Synthetic reconfirmation");
    const reconfirmation = staff.waitForResponse(
      (response) => response.url().includes(`/api/staff/listings/${serviceId}`) &&
        response.request().method() === "POST",
    );
    await reconfirm.getByRole("button", { name: "Reconfirm listing" }).click();
    expect((await reconfirmation).ok()).toBeTruthy();
    await expect(reconfirm.getByRole("status")).toHaveText("Decision recorded.");
    await provider.goto(`/provider/listings/${serviceId}`);
    const withdrawal = provider.waitForResponse(
      (response) => response.url().includes(`/api/provider/listings/${serviceId}/withdraw`) &&
        response.request().method() === "POST",
    );
    await provider.getByRole("button", { name: "Withdraw listing" }).click();
    expect((await withdrawal).ok()).toBeTruthy();
    await expect(provider.getByRole("status")).toHaveText("Action completed.");
    await expect.poll(async () => (await guest.goto(`/catalogue/${serviceId}`))?.status()).toBe(404);
  } finally {
    const created = await database.query(
      "select id from listings where id=any($1::text[]) or title=any($2::text[])",
      [listingIds, [offerTitle, serviceTitle]],
    );
    const cleanupIds = created.rows.map((row) => row.id as string);
    if (cleanupIds.length) {
      await database.query("delete from listing_events where listing_id=any($1::text[])", [cleanupIds]);
      await database.query("delete from listing_contacts where listing_id=any($1::text[])", [cleanupIds]);
      await database.query("delete from listings where id=any($1::text[])", [cleanupIds]);
    }
    await database.end();
    await providerContext.close();
    await guestContext.close();
    await staffContext.close();
  }
});

test("buyer can retry a request after its prior request expires", async ({ browser }) => {
  const buyerContext = await browser.newContext();
  const buyer = await buyerContext.newPage();
  await buyer.goto("/auth/login");
  await buyer.getByLabel("Email").fill("buyer@example.test");
  await buyer.getByLabel("Password").fill("fixture-only-password");
  await buyer.getByRole("button", { name: "Sign in" }).click();
  await buyer.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");

  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const requestIds: string[] = [];
  try {
    const first = await buyer.evaluate(async () => {
      const response = await fetch("/api/chat/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: "service-1" }),
      });
      return { status: response.status, body: await response.json() };
    });
    expect(first.status).toBe(200);
    requestIds.push(first.body.id);
    await database.query(
      "update chat_requests set expires_at=now()-interval '1 second' where id=$1",
      [first.body.id],
    );

    const retry = await buyer.evaluate(async () => {
      const response = await fetch("/api/chat/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: "service-1" }),
      });
      return { status: response.status, body: await response.json() };
    });
    expect(retry.status).toBe(200);
    requestIds.push(retry.body.id);
    const previous = await database.query(
      "select status from chat_requests where id=$1",
      [first.body.id],
    );
    expect(previous.rows[0].status).toBe("EXPIRED");
  } finally {
    await database.query("delete from chat_requests where id=any($1::text[])", [requestIds]);
    await database.end();
    await buyerContext.close();
  }
});

test("support can withdraw authority or close an assisted enquiry", async ({ browser }) => {
  const supportContext = await browser.newContext();
  const support = await supportContext.newPage();
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const enquiryIds: string[] = [];
  const ineligibleListingId = `synthetic-ineligible-${randomUUID()}`;
  const ownerlessProviderId = `synthetic-ownerless-provider-${randomUUID()}`;
  const ownerlessListingId = `synthetic-ownerless-listing-${randomUUID()}`;
  const deactivatedUserId = `synthetic-deactivated-user-${randomUUID()}`;
  const deactivatedProviderId = `synthetic-deactivated-provider-${randomUUID()}`;
  const deactivatedListingId = `synthetic-deactivated-listing-${randomUUID()}`;
  const targetListingIds = [ineligibleListingId, ownerlessListingId, deactivatedListingId];
  const targetProviderIds = [ownerlessProviderId, deactivatedProviderId];
  const targetUserIds = [deactivatedUserId];
  try {
    await support.goto("/auth/login");
    await support.getByLabel("Email").fill("support@example.test");
    await support.getByLabel("Password").fill("fixture-only-password");
    await support.getByRole("button", { name: "Sign in" }).click();
    await support.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");

    await database.query(
      `insert into listings(id,provider_id,ward_id,kind,category,title,status)
       select $1,provider_id,ward_id,'goods','goats','Synthetic ineligible enquiry target','SUBMITTED'
       from listings where id='goat-1'`,
      [ineligibleListingId],
    );
    const seedListing = await database.query(
      "select ward_id from listings where id='goat-1'",
    );
    const wardId = seedListing.rows[0].ward_id as string;
    await database.query(
      `insert into users(id,email,password_hash,name,role,deactivated_at)
       values($1,$2,'synthetic-test-hash','Synthetic deactivated user','provider',now())`,
      [deactivatedUserId, `${deactivatedUserId}@example.test`],
    );
    await database.query(
      `insert into providers(id,user_id,name,ward_id,type)
       values($1,null,'Synthetic ownerless provider',$2,'goods'),
             ($3,$4,'Synthetic deactivated provider',$2,'goods')`,
      [ownerlessProviderId, wardId, deactivatedProviderId, deactivatedUserId],
    );
    await database.query(
      `insert into listings(id,provider_id,ward_id,kind,category,title,status,confirmed_at,expires_at)
       values
         ($1,$2,$4,'goods','goats','Synthetic ownerless provider listing','PUBLISHED',now(),now()+interval '1 day'),
         ($3,$5,$4,'goods','goats','Synthetic deactivated provider listing','PUBLISHED',now(),now()+interval '1 day')`,
      [
        ownerlessListingId,
        ownerlessProviderId,
        deactivatedListingId,
        wardId,
        deactivatedProviderId,
      ],
    );
    await database.query(
      "insert into listing_contacts(listing_id) values($1),($2)",
      [ownerlessListingId, deactivatedListingId],
    );
    const invalidAssistedTargetStatuses = await Promise.all(
      ["", "  ", 42, "missing-listing", ineligibleListingId, ownerlessListingId, deactivatedListingId].map((listingId) =>
        support.evaluate(async (targetId: unknown) => {
          const response = await fetch("/api/staff/assisted-enquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              listingId: targetId,
              authorityBasis: "Fictional test participant consent",
            }),
          });
          return { status: response.status, body: await response.json() };
        }, listingId),
      ),
    );
    for (const result of invalidAssistedTargetStatuses) {
      if (result.body.id) enquiryIds.push(result.body.id);
    }
    expect(invalidAssistedTargetStatuses.map((result) => result.status)).toEqual([
      400, 400, 400, 404, 404, 404, 404,
    ]);

    await support.goto("/support");
    await support.getByLabel("Subject").fill("Synthetic assisted enquiry");
    await support.getByLabel("Listing ID (optional)").fill("goat-1");
    await support.getByLabel("Withdrawable authority basis").fill("Fictional test participant consent");
    await support.getByRole("button", { name: "Record authority" }).click();
    await expect(support).toHaveURL(/\/support\/assisted-enquiries\/[^/]+$/);
    const openedId = support.url().split("/").at(-1);
    if (!openedId) throw new Error("Recorded assisted-enquiry did not open its case view");
    enquiryIds.push(openedId);
    for (const email of ["buyer@example.test", "staff@example.test"]) {
      const unauthorizedContext = await browser.newContext();
      const unauthorized = await unauthorizedContext.newPage();
      await unauthorized.goto("/auth/login");
      await unauthorized.getByLabel("Email").fill(email);
      await unauthorized.getByLabel("Password").fill("fixture-only-password");
      await unauthorized.getByRole("button", { name: "Sign in" }).click();
      await unauthorized.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
      const denied = await unauthorized.evaluate(async (id: string) => {
        const response = await fetch(`/api/staff/assisted-enquiries/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "withdraw",
            reason: "Synthetic unauthorized attempt",
          }),
        });
        return response.status;
      }, openedId);
      expect(denied).toBe(403);
      await unauthorizedContext.close();
    }
    await support.goto("/support");
    await expect(support.getByRole("heading", { name: "Support workspace" })).toBeVisible();
    await expect(support.getByText("Synthetic assisted enquiry")).toBeVisible();
    const enquiryLink = support.getByRole("link", { name: /Synthetic assisted enquiry/ });
    await expect(enquiryLink).toBeVisible();
    await enquiryLink.click();
    const withdrawSection = support.locator("section").filter({
      has: support.getByRole("button", { name: "Withdraw authority" }),
    });
    await expect(withdrawSection.getByRole("button", { name: "Withdraw authority" })).toBeVisible();
    await withdrawSection.getByLabel("Decision reason").fill("Synthetic authority withdrawal");
    await withdrawSection.getByRole("button", { name: "Withdraw authority" }).click();
    await expect(support.getByText("WITHDRAWN")).toBeVisible({ timeout: 15_000 });

    await support.goto("/support");
    await support.getByLabel("Subject").fill("Synthetic case to close");
    await support.getByLabel("Listing ID (optional)").fill("goat-1");
    await support.getByLabel("Withdrawable authority basis").fill("Fictional test participant consent");
    await support.getByRole("button", { name: "Record authority" }).click();
    await expect(support).toHaveURL(/\/support\/assisted-enquiries\/[^/]+$/);
    const closedCaseId = support.url().split("/").at(-1);
    if (!closedCaseId) throw new Error("Recorded case did not open its detail view");
    enquiryIds.push(closedCaseId);
    const closeSection = support.locator("section").filter({
      has: support.getByRole("button", { name: "Close case" }),
    });
    await closeSection.getByLabel("Decision reason").fill("Synthetic case closure");
    await closeSection.getByLabel("Outcome").fill("Contact attempt recorded");
    await closeSection.getByRole("button", { name: "Close case" }).click();
    await expect(support.getByText("CLOSED")).toBeVisible();

  } finally {
    if (enquiryIds.length) {
      await database.query(
        "delete from assisted_enquiry_events where enquiry_id=any($1::text[])",
        [enquiryIds],
      );
      await database.query(
        "delete from assisted_enquiries where id=any($1::text[])",
        [enquiryIds],
      );
    }
    await database.query("delete from listings where id=any($1::text[])", [targetListingIds]);
    await database.query("delete from providers where id=any($1::text[])", [targetProviderIds]);
    await database.query("delete from users where id=any($1::text[])", [targetUserIds]);
    await database.end();
    await supportContext.close();
  }
});

test("reviews, private reports and forum moderation stay on separate surfaces", async ({ browser, request }) => {
  test.setTimeout(180_000);
  const marker = randomUUID();
  const reviewBody = `Synthetic review ${marker}`;
  const reportBody = `Synthetic private report ${marker}`;
  const forumTitle = `Synthetic forum topic ${marker}`;
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  let reviewId: string | undefined;
  let reportId: string | undefined;
  let forumId: string | undefined;
  const buyerContext = await browser.newContext();
  try {
    for (const [path, body] of [
      ["/api/reviews", { providerId: "provider-1", body: reviewBody, rating: 5 }],
      ["/api/reports", { body: reportBody, listingId: "goat-1" }],
      ["/api/forum/posts", { title: forumTitle, body: "Synthetic discussion" }],
    ] as const) {
      const response = await request.post(path, { data: body });
      expect(response.status()).toBe(401);
    }

    const buyer = await buyerContext.newPage();
    await buyer.goto("/auth/login");
    await buyer.getByLabel("Email").fill("buyer@example.test");
    await buyer.getByLabel("Password").fill("fixture-only-password");
    await buyer.getByRole("button", { name: "Sign in" }).click();
    await buyer.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    const invalidReportTargets = await buyer.evaluate(async () => {
      const inputs = [
        { providerId: "", listingId: "goat-1" },
        { providerId: 42, listingId: "goat-1" },
        { listingId: 42 },
        { providerId: "missing-provider", listingId: "goat-1" },
        { listingId: "missing-listing" },
      ];
      const responses = await Promise.all(
        inputs.map(async (target) => {
          const response = await fetch("/api/reports", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...target, body: "Synthetic invalid-target report" }),
          });
          return { status: response.status, result: await response.json() };
        }),
      );
      return responses;
    });
    expect(invalidReportTargets.map((result) => result.status)).toEqual([400, 400, 400, 404, 404]);
    expect(invalidReportTargets[3].result.error).toBe("Report target not found");
    expect(invalidReportTargets[4].result.error).toBe("Report target not found");
    await buyer.goto("/catalogue/goat-1");
    await expect(buyer.getByLabel("Private report details")).toBeVisible();
    await expect(buyer.getByRole("textbox", { name: "Review" })).toBeVisible();
    const reviewInput = buyer.getByRole("textbox", { name: "Review" });
    await expect(reviewInput).toBeEditable();
    await reviewInput.fill(reviewBody);
    const createReviewResponsePromise = buyer.waitForResponse(
      (response) => response.url().endsWith("/api/reviews") && response.request().method() === "POST",
    );
    await buyer.getByRole("button", { name: "Save provider review" }).click();
    const createReviewResponse = await createReviewResponsePromise;
    expect(createReviewResponse.status()).toBe(200);
    await expect(buyer.locator("form").filter({ has: reviewInput }).getByRole("status")).toHaveText("Submitted.");
    await buyer.reload();
    const editableReviewInput = buyer.getByRole("textbox", { name: "Review" });
    await editableReviewInput.fill(`${reviewBody} from workspace`);
    await expect(editableReviewInput).toHaveValue(`${reviewBody} from workspace`);
    const reviewResponsePromise = buyer.waitForResponse(
      (response) => response.url().endsWith("/api/reviews") && response.request().method() === "POST",
    );
    await buyer.getByRole("button", { name: "Update provider review" }).click();
    const reviewResponse = await reviewResponsePromise;
    expect(reviewResponse.status()).toBe(200);
    expect(reviewResponse.request().postDataJSON().body).toBe(`${reviewBody} from workspace`);
    const reviewForm = buyer.locator("form").filter({ has: editableReviewInput });
    await expect(reviewForm.getByRole("status")).toHaveText("Submitted.");
    const savedReview = await database.query(
      "select id,body,count(*) over() as total from reviews where provider_id='provider-1' and reviewer_id='buyer-1'",
    );
    if (!savedReview.rows[0]) throw new Error("Synthetic review was not persisted");
    const savedReviewId: string = savedReview.rows[0].id;
    reviewId = savedReviewId;
    expect(savedReview.rows[0].total).toBe("1");
    expect(savedReview.rows[0].body).toBe(`${reviewBody} from workspace`);

    const providerContext = await browser.newContext();
    const provider = await providerContext.newPage();
    await provider.goto("/auth/login");
    await provider.getByLabel("Email").fill("provider@example.test");
    await provider.getByLabel("Password").fill("fixture-only-password");
    await provider.getByRole("button", { name: "Sign in" }).click();
    await provider.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await provider.goto("/providers/provider-1/reviews");
    const reviewCard = provider.locator("article").filter({ hasText: `${reviewBody} from workspace` });
    const replyInput = reviewCard.getByLabel("Provider reply");
    const replyButton = reviewCard.getByRole("button", { name: "Save reply" });
    await expect(replyInput).toBeEditable();
    await replyInput.fill("Synthetic provider reply");
    const replyResponsePromise = provider.waitForResponse(
      (response) => response.url().endsWith(`/api/reviews/${savedReviewId}/reply`) &&
        response.request().method() === "POST",
    );
    await replyButton.click();
    const replyResponse = await replyResponsePromise;
    expect(replyResponse.status()).toBe(200);
    await expect(reviewCard.getByText("Reply saved.")).toBeVisible({ timeout: 15_000 });
    await provider.goto("/catalogue/goat-1");
    await expect(provider.getByText("Provider reply: Synthetic provider reply")).toBeVisible();
    const publicReview = await request.get("/api/providers/provider-1/reviews");
    expect(await publicReview.text()).toContain("Synthetic provider reply");
    await providerContext.close();

    await buyer.getByLabel("Private report details").fill(reportBody);
    const reportResponsePromise = buyer.waitForResponse(
      (response) => response.url().endsWith("/api/reports") && response.request().method() === "POST",
    );
    await buyer.getByRole("button", { name: "Send private report" }).click();
    const reportResponse = await reportResponsePromise;
    expect(reportResponse.status()).toBe(200);
    const reportForm = buyer.locator("form").filter({ has: buyer.getByLabel("Private report details") });
    await expect(reportForm.getByRole("status")).toHaveText("Submitted.");
    const savedReport = await database.query(
      "select id from private_reports where reporter_id='buyer-1' and body=$1",
      [reportBody],
    );
    if (!savedReport.rows[0]) throw new Error("Synthetic report was not persisted");
    const savedReportId: string = savedReport.rows[0].id;
    reportId = savedReportId;
    const anonymousForumResponse = await request.get("/api/forum/posts");
    expect(await anonymousForumResponse.text()).not.toContain(reportBody);

    await buyer.goto("/forum");
    await buyer.getByLabel("Post title").fill(forumTitle);
    await buyer.getByLabel("Post body").fill("Synthetic discussion, not inventory");
    await buyer.getByRole("button", { name: "Publish post" }).click();
    await expect(buyer.getByText(forumTitle)).toBeVisible();
    const savedPost = await database.query(
      "select id from forum_posts where author_id='buyer-1' and title=$1",
      [forumTitle],
    );
    if (!savedPost.rows[0]) throw new Error("Synthetic forum post was not persisted");
    const savedForumId: string = savedPost.rows[0].id;
    forumId = savedForumId;
    const publicPosts = await request.get("/api/forum/posts");
    expect(await publicPosts.text()).toContain(forumTitle);

    const moderatorContext = await browser.newContext();
    const moderator = await moderatorContext.newPage();
    await moderator.goto("/auth/login");
    await moderator.getByLabel("Email").fill("staff@example.test");
    await moderator.getByLabel("Password").fill("fixture-only-password");
    await moderator.getByRole("button", { name: "Sign in" }).click();
    await moderator.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox", { timeout: 10_000 });
    const triage = await moderator.evaluate(async (id: string) => {
      const response = await fetch("/api/staff/reports", { method: "GET" });
      const body = await response.json();
      return { status: response.status, contains: body.reports.some((report: { id: string }) => report.id === id) };
    }, savedReportId);
    expect(triage.status).toBe(200);
    expect(triage.contains).toBe(true);
    await moderator.goto("/staff");
    const reportCard = moderator.locator("article").filter({ hasText: reportBody });
    await expect(reportCard).toBeVisible();
    await expect(reportCard.getByRole("button", { name: "Triage report" })).toBeVisible();
    const triageForm = reportCard.locator("form").filter({ hasText: "Triage report" });
    await triageForm.getByLabel("Decision reason").fill("Synthetic staff review");
    await triageForm.getByRole("button", { name: "Triage report" }).click();
    await expect(reportCard).toContainText("TRIAGED");
    await moderator.goto("/staff");
    const forumCard = moderator.locator("article").filter({ hasText: savedForumId });
    await expect(forumCard.getByRole("button", { name: "Hide post" })).toBeVisible();
    const hideForm = forumCard.locator("form").filter({ hasText: "Hide post" });
    await hideForm.getByLabel("Decision reason").fill("Synthetic moderation decision");
    await hideForm.getByRole("button", { name: "Hide post" }).click();
    await expect(forumCard).toContainText("HIDDEN", { timeout: 15_000 });
    await moderator.goto("/forum");
    await expect(moderator.getByText(forumTitle)).toHaveCount(0);
    await moderatorContext.close();
  } finally {
    if (reportId) {
      await database.query("delete from report_events where report_id=$1", [reportId]);
      await database.query("delete from private_reports where id=$1", [reportId]);
    }
    if (forumId) {
      await database.query("delete from forum_events where forum_post_id=$1", [forumId]);
      await database.query("delete from forum_posts where id=$1", [forumId]);
    }
    if (reviewId) await database.query("delete from reviews where id=$1", [reviewId]);
    await buyerContext.close();
    await database.end();
  }
});

test("buyer request and provider acceptance create a participant conversation", async ({ browser }) => {
  const buyerContext = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const buyer = await buyerContext.newPage();
  await buyer.goto("/auth/login");
  await buyer.getByLabel("Email").fill("buyer@example.test");
  await buyer.getByLabel("Password").fill("fixture-only-password");
  await buyer.getByRole("button", { name: "Sign in" }).click();
  await buyer.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");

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
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const beforeAcceptance = await database.query(
    "select count(*) from conversations where request_id=$1",
    [requestResponse.body.id],
  );
  expect(beforeAcceptance.rows[0].count).toBe("0");

  const providerContext = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const provider = await providerContext.newPage();
  const secondProviderContext = await browser.newContext();
  const secondProvider = await secondProviderContext.newPage();
  await secondProvider.goto("/auth/login");
  await secondProvider.getByLabel("Email").fill("provider-two@example.test");
  await secondProvider.getByLabel("Password").fill("fixture-only-password");
  await secondProvider.getByRole("button", { name: "Sign in" }).click();
  await secondProvider.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
  const wrongProvider = await secondProvider.evaluate(async (id: string) => {
    const response = await fetch(`/api/chat/requests/${id}/accept`, { method: "POST" });
    return response.status;
  }, requestResponse.body.id);
  expect(wrongProvider).toBe(403);
  await secondProviderContext.close();

  await provider.goto("/auth/login");
  await provider.getByLabel("Email").fill("provider@example.test");
  await provider.getByLabel("Password").fill("fixture-only-password");
  await provider.getByRole("button", { name: "Sign in" }).click();
  await provider.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");

  const acceptResponses = await provider.evaluate(async (id: string) => {
    return Promise.all([1, 2].map(async () => {
      const response = await fetch(`/api/chat/requests/${id}/accept`, { method: "POST" });
      return { status: response.status, body: await response.json() };
    }));
  }, requestResponse.body.id);
  expect(acceptResponses.filter((response) => response.status === 200)).toHaveLength(1);
  expect(acceptResponses.filter((response) => response.status === 409)).toHaveLength(1);

  const conversation = await database.query(
    "select id from conversations where request_id=$1",
    [requestResponse.body.id],
  );
  expect(conversation.rows).toHaveLength(1);
  const supportContext = await browser.newContext();
  const support = await supportContext.newPage();
  await support.goto("/auth/login");
  await support.getByLabel("Email").fill("support@example.test");
  await support.getByLabel("Password").fill("fixture-only-password");
  await support.getByRole("button", { name: "Sign in" }).click();
  await support.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
  const nonparticipant = await support.evaluate(async (id: string) => {
    const response = await fetch(`/api/chat/conversations/${id}/messages`);
    return response.status;
  }, conversation.rows[0].id);
  expect(nonparticipant).toBe(403);

  await database.query(
    "update users set deactivated_at=now(),auth_version=auth_version+1 where id='buyer-1'",
  );
  const deactivatedRead = await buyer.evaluate(async (id: string) => {
    const response = await fetch(`/api/chat/conversations/${id}/messages`);
    return response.status;
  }, conversation.rows[0].id);
  expect(deactivatedRead).toBe(401);
  const deactivatedSend = await buyer.evaluate(async (id: string) => {
    const response = await fetch(`/api/chat/conversations/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: "Should not be accepted" }),
    });
    return response.status;
  }, conversation.rows[0].id);
  expect(deactivatedSend).toBe(401);
  await database.query("update users set deactivated_at=null where id='buyer-1'");
  await buyer.goto("/auth/login");
  await expect(buyer.getByRole("button", { name: "Sign in" })).toBeEnabled({ timeout: 20_000 });
  await buyer.getByLabel("Email").fill("buyer@example.test");
  await buyer.getByLabel("Password").fill("fixture-only-password");
  await buyer.getByRole("button", { name: "Sign in" }).click();
  await buyer.waitForURL((url) => url.pathname === "/");

  await database.query("update providers set deactivated_at=now() where id='provider-2'");
  const inactiveProviderRequest = await buyer.evaluate(async () => {
    const response = await fetch("/api/chat/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: "service-1" }),
    });
    return response.status;
  });
  expect(inactiveProviderRequest).toBe(409);
  await database.query("update providers set deactivated_at=null where id='provider-2'");

  await database.query("delete from conversations where request_id=$1", [requestResponse.body.id]);
  await database.query("delete from chat_requests where id=$1", [requestResponse.body.id]);
  await database.end();
  await supportContext.close();
  await buyerContext.close();
  await providerContext.close();
});

test("deactivated providers cannot decline a pending chat request", async ({ browser }) => {
  const buyerContext = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const providerContext = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const buyer = await buyerContext.newPage();
  const provider = await providerContext.newPage();
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  let requestId: string | undefined;

  try {
    await buyer.goto("/auth/login");
    await buyer.getByLabel("Email").fill("buyer@example.test");
    await buyer.getByLabel("Password").fill("fixture-only-password");
    await buyer.getByRole("button", { name: "Sign in" }).click();
    await buyer.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");

    await provider.goto("/auth/login");
    await provider.getByLabel("Email").fill("provider@example.test");
    await provider.getByLabel("Password").fill("fixture-only-password");
    await provider.getByRole("button", { name: "Sign in" }).click();
    await provider.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");

    const request = await buyer.evaluate(async () => {
      const response = await fetch("/api/chat/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: "goat-1" }),
      });

      return { status: response.status, body: await response.json() };
    });
    expect(request.status).toBe(200);
    if (typeof request.body.id !== "string") throw new Error("Chat request ID was not returned");
    const createdRequestId = request.body.id;
    requestId = createdRequestId;

    await database.query("update providers set deactivated_at=now() where id='provider-1'");
    const deactivatedProvider = await provider.evaluate(async (id: string) => {
      const response = await fetch(`/api/chat/requests/${id}/decline`, { method: "POST" });
      return response.status;
    }, createdRequestId);
    expect(deactivatedProvider).toBe(403);
    await database.query("update providers set deactivated_at=null where id='provider-1'");

    await database.query(
      "update users set deactivated_at=now(),auth_version=auth_version+1 where id='provider-1'",
    );
    const deactivatedAccount = await provider.evaluate(async (id: string) => {
      const response = await fetch(`/api/chat/requests/${id}/decline`, { method: "POST" });
      return response.status;
    }, createdRequestId);
    expect(deactivatedAccount).toBe(401);
    const requestWhileDeactivated = await database.query(
      "select status from chat_requests where id=$1",
      [requestId],
    );
    expect(requestWhileDeactivated.rows[0].status).toBe("PENDING");
    await database.query("update users set deactivated_at=null where id='provider-1'");

    const revokedSession = await provider.evaluate(async (id: string) => {
      const response = await fetch(`/api/chat/requests/${id}/decline`, { method: "POST" });
      return response.status;
    }, createdRequestId);
    expect(revokedSession).toBe(401);
    await provider.goto("/auth/login");
    await expect(provider.getByRole("button", { name: "Sign in" })).toBeEnabled({ timeout: 20_000 });
    await provider.getByLabel("Email").fill("provider@example.test");
    await provider.getByLabel("Password").fill("fixture-only-password");
    await provider.getByRole("button", { name: "Sign in" }).click();
    await provider.waitForURL((url) => url.pathname === "/");
    const activeProvider = await provider.evaluate(async (id: string) => {
      const response = await fetch(`/api/chat/requests/${id}/decline`, { method: "POST" });
      return response.status;
    }, createdRequestId);
    expect(activeProvider).toBe(200);
  } finally {
    await database.query("update users set deactivated_at=null where id='provider-1'");
    await database.query("update providers set deactivated_at=null where id='provider-1'");
    if (requestId) await database.query("delete from chat_requests where id=$1", [requestId]);
    await database.end();
    await buyerContext.close();
    await providerContext.close();
  }
});
