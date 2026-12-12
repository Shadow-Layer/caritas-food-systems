import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login?callbackUrl=/inbox");
  const { id: userId, role } = session.user as { id: string; role?: string };
  if (role !== "buyer" && role !== "provider") redirect("/catalogue");
  const provider = role === "provider"
    ? await pool.query("select id from providers where user_id=$1", [userId])
    : { rows: [] };
  const providerId = provider.rows[0]?.id ?? null;
  const [requests, conversations] = await Promise.all([
    pool.query(
      `select cr.id,cr.status,cr.listing_id,cr.expires_at,l.title,
        (cr.buyer_id=$1) as is_buyer
       from chat_requests cr join listings l on l.id=cr.listing_id
       where cr.buyer_id=$1 or cr.provider_id=$2
       order by cr.created_at desc`,
      [userId, providerId],
    ),
    pool.query(
      `select c.id,c.request_id,l.title
       from conversations c
       join chat_requests cr on cr.id=c.request_id
       join listings l on l.id=cr.listing_id
       where c.buyer_id=$1 or c.provider_id=$2
       order by c.created_at desc`,
      [userId, providerId],
    ),
  ]);
  return (
    <section>
      <h1>Enquiries</h1>
      <p className="notice">Enquiry only — no transaction is processed here.</p>
      <h2>Requests</h2>
      {requests.rows.length === 0 ? <p>No enquiries yet.</p> : (
        <ul>{requests.rows.map((request) => (
          <li key={request.id}>
            <Link href={`/inbox/requests/${request.id}`}>
              {request.is_buyer ? "Your enquiry" : "Enquiry request"}: {request.title}
            </Link>
            {" — "}{request.status}
            {request.status === "PENDING" && (
              <span> · Expires {new Date(request.expires_at).toLocaleString()}</span>
            )}
          </li>
        ))}</ul>
      )}
      <h2>Accepted conversations</h2>
      {conversations.rows.length === 0 ? <p>No accepted conversations.</p> : (
        <ul>{conversations.rows.map((conversation) => (
          <li key={conversation.id}>
            <Link href={`/inbox/conversations/${conversation.id}`}>Conversation: {conversation.title}</Link>
          </li>
        ))}</ul>
      )}
    </section>
  );
}
