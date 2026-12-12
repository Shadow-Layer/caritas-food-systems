import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function InboxPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login?callbackUrl=/inbox");
  const { id: userId, role } = session.user as { id: string; role?: string };
  if (role !== "buyer" && role !== "provider") redirect("/catalogue");
  const requests = await pool.query(
    "select cr.id,cr.status,cr.listing_id,l.title from chat_requests cr join listings l on l.id=cr.listing_id where cr.buyer_id=$1 or cr.provider_id=(select id from providers where user_id=$1) order by cr.created_at desc",
    [userId],
  );
  const conversations = await pool.query(
    "select c.id,c.request_id,c.buyer_id,c.provider_id from conversations c where c.buyer_id=$1 or c.provider_id=(select id from providers where user_id=$1)",
    [userId],
  );
  return (
    <section>
      <h1>Enquiries</h1>
      <p className="notice">Enquiry only — no transaction is processed here.</p>
      <h2>Requests</h2>
      {requests.rows.length === 0 ? <p>No enquiries yet.</p> : (
        <ul>{requests.rows.map((request) => <li key={request.id}>{request.title} — {request.status} ({request.id})</li>)}</ul>
      )}
      <h2>Accepted conversations</h2>
      {conversations.rows.length === 0 ? <p>No accepted conversations.</p> : (
        <ul>{conversations.rows.map((conversation) => <li key={conversation.id}>{conversation.id}</li>)}</ul>
      )}
    </section>
  );
}
