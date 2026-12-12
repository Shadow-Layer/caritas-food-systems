import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import ReplyForm from "./reply-form";

export const dynamic = "force-dynamic";

export default async function ProviderReviewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect(`/auth/login?callbackUrl=${encodeURIComponent(`/providers/${id}/reviews`)}`);
  const user = session.user as { id: string; role?: string };
  if (user.role !== "provider") notFound();
  const provider = await pool.query(
    "select id,name from providers where id=$1 and user_id=$2 and deactivated_at is null",
    [id, user.id],
  );
  if (!provider.rows[0]) notFound();
  const reviews = await pool.query(
    `select r.id,r.body,r.rating,r.created_at,rr.body as provider_reply
     from reviews r left join review_replies rr on rr.review_id=r.id
     where r.provider_id=$1 order by r.updated_at desc`,
    [id],
  );

  return (
    <section>
      <p><Link href="/provider">← Back to provider workspace</Link></p>
      <h1>Reviews for {provider.rows[0].name}</h1>
      <p>These are community reviews and are not verified purchases.</p>
      {reviews.rows.length === 0 ? <p>No reviews to respond to yet.</p> : (
        <div className="card-grid">
          {reviews.rows.map((review) => (
            <article className="card" key={review.id}>
              <p>Rating: {review.rating} of 5 · Unverified community review</p>
              <p>{review.body}</p>
              <ReplyForm reviewId={review.id} initialReply={review.provider_reply} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
