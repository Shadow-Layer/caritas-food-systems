import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import Conversation from "./conversation";

export const dynamic = "force-dynamic";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect(`/auth/login?callbackUrl=${encodeURIComponent(`/inbox/conversations/${id}`)}`);
  const user = session.user as { id: string; role?: string };
  if (user.role !== "buyer" && user.role !== "provider") notFound();
  const result = await pool.query(
    `select c.id,c.buyer_id,p.user_id as provider_user_id,l.title,
      (p.deactivated_at is null and pu.deactivated_at is null) as provider_active,
      (bu.deactivated_at is null) as buyer_active
     from conversations c
     join chat_requests cr on cr.id=c.request_id
     join listings l on l.id=cr.listing_id
     join providers p on p.id=c.provider_id
     join users pu on pu.id=p.user_id
     join users bu on bu.id=c.buyer_id
     where c.id=$1 and (c.buyer_id=$2 or p.user_id=$2)`,
    [id, user.id],
  );
  const conversation = result.rows[0];
  if (
    !conversation ||
    !conversation.buyer_active ||
    !conversation.provider_active ||
    (user.id !== conversation.buyer_id && user.id !== conversation.provider_user_id)
  ) {
    notFound();
  }

  return (
    <section>
      <p><Link href="/inbox">← Back to inbox</Link></p>
      <h1>Conversation: {conversation.title}</h1>
      <Conversation conversationId={conversation.id} userId={user.id} />
    </section>
  );
}
