import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import RequestActions from "../../request-actions";

export const dynamic = "force-dynamic";

export default async function EnquiryRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect(`/auth/login?callbackUrl=${encodeURIComponent(`/inbox/requests/${id}`)}`);
  const user = session.user as { id: string; role?: string };
  if (user.role !== "buyer" && user.role !== "provider") notFound();

  const result = await pool.query(
    `select cr.id,cr.status,cr.created_at,cr.expires_at,cr.buyer_id,
      p.user_id as provider_user_id,l.title
     from chat_requests cr
     join providers p on p.id=cr.provider_id
     join listings l on l.id=cr.listing_id
     where cr.id=$1 and (cr.buyer_id=$2 or p.user_id=$2)`,
    [id, user.id],
  );
  const request = result.rows[0];
  if (!request) notFound();

  const isProvider = request.provider_user_id === user.id;
  const conversation = request.status === "ACCEPTED"
    ? await pool.query("select id from conversations where request_id=$1", [id])
    : { rows: [] };

  return (
    <article className="card">
      <p className="status">{request.status}</p>
      <h1>Enquiry request</h1>
      <h2>{request.title}</h2>
      <p>Request received {new Date(request.created_at).toLocaleString()}.</p>
      {request.status === "PENDING" && (
        <p>Requests expire after 24 hours if not accepted.</p>
      )}
      {request.status === "PENDING" && isProvider ? (
        <RequestActions requestId={request.id} />
      ) : request.status === "PENDING" ? (
        <p>Waiting for the provider to accept. No conversation is open yet.</p>
      ) : request.status === "ACCEPTED" && conversation.rows[0] ? (
        <Link className="button" href={`/inbox/conversations/${conversation.rows[0].id}`}>
          Open conversation
        </Link>
      ) : (
        <p>This request is {request.status.toLowerCase()}. No conversation is open.</p>
      )}
      <p className="notice">Enquiry only — no transaction is processed here.</p>
      <Link href="/inbox">Back to inbox</Link>
    </article>
  );
}
