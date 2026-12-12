import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPublicListing } from "@/lib/domain/listings";
import { notFound } from "next/navigation";
import { normalizeWhatsAppNumber } from "@/lib/policy/contact";
import FeedbackForms from "./feedback-forms";
import InAppEnquiry from "./in-app-enquiry";
import { pool } from "@/lib/db";

export default async function ListingDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getPublicListing(id);
  if (!listing) notFound();
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  const whatsappRoute = listing.whatsapp
    ? normalizeWhatsAppNumber(listing.whatsapp)
    : null;
  const [reviewsResult, ownReviewResult] = await Promise.all([
    pool.query(
      `select r.body,r.rating,r.created_at,rr.body as provider_reply
       from reviews r left join review_replies rr on rr.review_id=r.id
       where r.provider_id=$1 order by r.updated_at desc limit 20`,
      [listing.provider_id],
    ),
    user?.id && user.role === "buyer"
      ? pool.query(
          "select body,rating from reviews where provider_id=$1 and reviewer_id=$2",
          [listing.provider_id, user.id],
        )
      : Promise.resolve({ rows: [] }),
  ]);
  const ownReview = ownReviewResult.rows[0]
    ? { body: ownReviewResult.rows[0].body as string, rating: Number(ownReviewResult.rows[0].rating) }
    : undefined;
  return (
    <article className="card">
      <p className="status">{listing.kind}</p>
      <h1>{listing.title}</h1>
      <p>{listing.description}</p>
      <p><strong>Provider:</strong> {listing.provider_name}</p>
      <p><strong>Location:</strong> {listing.district} · {listing.ward_label}</p>
      {listing.quantity !== null && <p>Reported quantity: {listing.quantity} {listing.unit}</p>}
      {listing.asking_price !== null && (
        <p>Seller asking price: {listing.currency} {listing.asking_price} · {listing.asking_price_date}</p>
      )}
      {listing.confirmed_at && <p>Last confirmed: {new Date(listing.confirmed_at).toISOString().slice(0, 10)}</p>}
      {listing.expires_at && <p>Current until: {new Date(listing.expires_at).toISOString()}</p>}
      {listing.kind === "service" && <p>Service area: {listing.service_area}<br />Availability: {listing.availability}</p>}
      <p className="notice">Enquiry only — no transaction is processed here.</p>
      <div className="actions">
        {listing.in_app_chat && user?.role === "buyer" && <InAppEnquiry listingId={listing.id} />}
        {listing.in_app_chat && !session?.user && (
          <a className="button" href={`/auth/login?callbackUrl=${encodeURIComponent(`/catalogue/${listing.id}`)}`}>
            Sign in to send an enquiry
          </a>
        )}
        {listing.phone && (
          <a className="button secondary" href={`tel:${listing.phone}`}>Call provider</a>
        )}
        {listing.sms && (
          <a className="button secondary" href={`sms:${listing.sms}`}>Send SMS</a>
        )}
        {whatsappRoute && (
          <a className="button secondary" href={`https://wa.me/${whatsappRoute}`}>WhatsApp provider</a>
        )}
      </div>
      {!listing.in_app_chat && !listing.phone && !listing.sms && !whatsappRoute && (
        <p className="notice">No direct route is currently available.</p>
      )}
      <h2>Feedback</h2>
      {session?.user ? (
        <FeedbackForms listingId={listing.id} providerId={listing.provider_id} initialReview={ownReview} />
      ) : (
        <p><Link href={`/auth/login?callbackUrl=${encodeURIComponent(`/catalogue/${listing.id}`)}`}>
          Sign in to report a concern privately or review this provider
        </Link></p>
      )}
      <section aria-labelledby="provider-reviews-heading">
        <h2 id="provider-reviews-heading">Provider reviews</h2>
        <p>Reviews are community feedback and are not verified purchases.</p>
        {reviewsResult.rows.length === 0 ? <p>No reviews yet.</p> : (
          <div className="card-grid">
            {reviewsResult.rows.map((review, index) => (
              <article className="card" key={`${review.created_at}-${index}`}>
                <p>Rating: {review.rating} of 5 · Unverified community review</p>
                <p>{review.body}</p>
                {review.provider_reply && (
                  <p><strong>Provider reply:</strong> {review.provider_reply}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </article>
  );
}
