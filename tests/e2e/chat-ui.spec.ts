import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";

test("buyer and provider complete an enquiry in the inbox UI", async ({ browser }) => {
  test.setTimeout(120_000);
  const marker = randomUUID();
  const listingId = `ui-chat-${marker}`;
  const listingTitle = `Synthetic UI enquiry ${marker}`;
  const declinedListingId = `ui-chat-decline-${marker}`;
  const declinedListingTitle = `Synthetic declined enquiry ${marker}`;
  const database = new Pool({ connectionString: process.env.DATABASE_URL });
  const buyerContext = await browser.newContext();
  const providerContext = await browser.newContext();
  const nonparticipantContext = await browser.newContext();
  let requestId: string | undefined;
  let conversationId: string | undefined;
  let declinedRequestId: string | undefined;

  try {
    const ward = await database.query("select id from wards where id='synthetic-rushinga-1'");
    const provider = await database.query("select id from providers where id='provider-1'");
    if (!ward.rows[0] || !provider.rows[0]) throw new Error("Synthetic chat fixture is unavailable");
    await database.query(
      `insert into listings(
        id,provider_id,ward_id,kind,category,title,description,quantity,unit,status,
        confirmed_at,expires_at
      ) values($1,$2,$3,'goods','goats',$4,'UI chat journey fixture',1,'goat','PUBLISHED',
        now(),now()+interval '7 days')`,
      [listingId, provider.rows[0].id, ward.rows[0].id, listingTitle],
    );
    await database.query(
      "insert into listing_contacts(listing_id,in_app_chat) values($1,true)",
      [listingId],
    );
    await database.query(
      `insert into listings(
        id,provider_id,ward_id,kind,category,title,description,quantity,unit,status,
        confirmed_at,expires_at
      ) values($1,$2,$3,'goods','goats',$4,'UI chat decline fixture',1,'goat','PUBLISHED',
        now(),now()+interval '7 days')`,
      [declinedListingId, provider.rows[0].id, ward.rows[0].id, declinedListingTitle],
    );
    await database.query(
      "insert into listing_contacts(listing_id,in_app_chat) values($1,true)",
      [declinedListingId],
    );

    const buyer = await buyerContext.newPage();
    await buyer.goto("/auth/login");
    await buyer.getByLabel("Email").fill("buyer@example.test");
    await buyer.getByLabel("Password").fill("fixture-only-password");
    await buyer.getByRole("button", { name: "Sign in" }).click();
    await buyer.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await buyer.goto(`/catalogue/${listingId}`);
    const requestResponsePromise = buyer.waitForResponse(
      (response) => response.url().endsWith("/api/chat/requests") &&
        response.request().method() === "POST",
    );
    await buyer.getByRole("button", { name: "Send an in-app enquiry" }).click();
    const requestResponse = await requestResponsePromise;
    expect(requestResponse.status()).toBe(200);
    await expect(buyer.getByRole("status")).toContainText("Request sent", { timeout: 15_000 });
    await buyer.getByRole("link", { name: "View your inbox" }).click();
    await expect(buyer.getByRole("heading", { name: "Enquiries" })).toBeVisible();
    await expect(buyer.getByText(listingTitle)).toBeVisible();
    const initialRequest = await database.query(
      "select id from chat_requests where listing_id=$1",
      [listingId],
    );
    requestId = initialRequest.rows[0]?.id;
    if (!requestId) throw new Error("The in-app enquiry request was not persisted");
    const acceptedRequestId = requestId;

    const providerPage = await providerContext.newPage();
    await providerPage.goto("/auth/login");
    await providerPage.getByLabel("Email").fill("provider@example.test");
    await providerPage.getByLabel("Password").fill("fixture-only-password");
    await providerPage.getByRole("button", { name: "Sign in" }).click();
    await providerPage.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    await providerPage.goto("/inbox");
    await Promise.all([
      providerPage.waitForURL(/\/inbox\/requests\//),
      providerPage.getByRole("link", { name: new RegExp(listingTitle) }).click(),
    ]);
    await expect(providerPage.getByRole("heading", { name: "Enquiry request" })).toBeVisible();
    const acceptResponsePromise = providerPage.waitForResponse(
      (response) => response.url().endsWith(`/api/chat/requests/${acceptedRequestId}/accept`) &&
        response.request().method() === "POST",
    );
    await providerPage.getByRole("button", { name: "Accept enquiry" }).click();
    const acceptResponse = await acceptResponsePromise;
    expect(acceptResponse.status()).toBe(200);
    await expect(providerPage).toHaveURL(/\/inbox\/conversations\//, { timeout: 30_000 });
    await expect(providerPage.getByText("No messages yet.")).toBeVisible({ timeout: 15_000 });

    const createdConversation = await database.query(
      "select id from conversations where request_id=$1",
      [requestId],
    );
    conversationId = createdConversation.rows[0]?.id;

    await providerPage.getByRole("textbox", { name: "Message" }).fill("Synthetic provider reply");
    await providerPage.getByRole("button", { name: "Send message" }).click();
    await expect(providerPage.getByText("Synthetic provider reply")).toBeVisible();

    await buyer.goto("/inbox");
    await buyer.getByRole("link", { name: new RegExp(`Conversation: ${listingTitle}`) }).click();
    await expect(buyer.getByText("Synthetic provider reply")).toBeVisible();
    await buyer.getByRole("textbox", { name: "Message" }).fill("Synthetic buyer follow-up");
    await buyer.getByRole("button", { name: "Send message" }).click();
    await expect(buyer.getByText("Synthetic buyer follow-up")).toBeVisible();

    await buyer.goto(`/catalogue/${declinedListingId}`);
    const declinedResponsePromise = buyer.waitForResponse(
      (response) => response.url().endsWith("/api/chat/requests") &&
        response.request().method() === "POST",
    );
    await buyer.getByRole("button", { name: "Send an in-app enquiry" }).click();
    const declinedResponse = await declinedResponsePromise;
    expect(declinedResponse.status()).toBe(200);
    await expect(buyer.getByRole("status")).toContainText("Request sent", { timeout: 15_000 });
    const declinedRequest = await database.query(
      "select id from chat_requests where listing_id=$1",
      [declinedListingId],
    );
    declinedRequestId = declinedRequest.rows[0]?.id;
    await providerPage.goto("/inbox");
    await providerPage.getByRole("link", { name: new RegExp(declinedListingTitle) }).click();
    const declineResponsePromise = providerPage.waitForResponse(
      (response) => response.url().endsWith(`/api/chat/requests/${declinedRequestId}/decline`) &&
        response.request().method() === "POST",
    );
    await providerPage.getByRole("button", { name: "Decline enquiry" }).click();
    const declineResponse = await declineResponsePromise;
    expect(declineResponse.status()).toBe(200);
    await expect(providerPage.getByText("DECLINED", { exact: true })).toBeVisible();
    const declinedConversation = await database.query(
      "select id from conversations where request_id=$1",
      [declinedRequestId],
    );
    expect(declinedConversation.rows).toHaveLength(0);

    const other = await nonparticipantContext.newPage();
    await other.goto("/auth/login");
    await other.getByLabel("Email").fill("support@example.test");
    await other.getByLabel("Password").fill("fixture-only-password");
    await other.getByRole("button", { name: "Sign in" }).click();
    await other.waitForURL((url) => url.pathname === "/" || url.pathname === "/inbox");
    if (!conversationId) throw new Error("Accepted request did not create a conversation");
    const denied = await other.evaluate(async (id: string) => {
      const response = await fetch(`/api/chat/conversations/${id}/messages`);
      return response.status;
    }, conversationId);
    expect(denied).toBe(403);
  } finally {
    await database.query(
      `delete from messages where conversation_id in (
        select c.id from conversations c join chat_requests cr on cr.id=c.request_id
        where cr.listing_id=any($1::text[])
      )`,
      [[listingId, declinedListingId]],
    );
    await database.query(
      `delete from conversations where request_id in (
        select id from chat_requests where listing_id=any($1::text[])
      )`,
      [[listingId, declinedListingId]],
    );
    await database.query(
      "delete from chat_requests where listing_id=any($1::text[])",
      [[listingId, declinedListingId]],
    );
    await database.query(
      "delete from listings where id=any($1::text[])",
      [[listingId, declinedListingId]],
    );
    await database.end();
    await buyerContext.close();
    await providerContext.close();
    await nonparticipantContext.close();
  }
});
