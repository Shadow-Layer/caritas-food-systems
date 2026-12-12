import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import ProviderListingForm from "./provider-listing-form";

export default async function ProviderPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login?callbackUrl=/provider");
  const role = (session.user as { role?: string }).role;
  if (role !== "provider") redirect("/catalogue");
  const userId = (session.user as { id: string }).id;
  const provider = await pool.query(
    "select id,name from providers where user_id=$1 and deactivated_at is null",
    [userId],
  );
  if (!provider.rows[0]) redirect("/catalogue");
  const [listings, wards] = await Promise.all([
    pool.query(
      `select l.id,l.title,l.status,l.kind,l.withdrawn_at,l.confirmed_at,l.expires_at,
        c.phone,c.sms,c.whatsapp,c.phone_consent,c.sms_consent,c.whatsapp_consent,c.in_app_chat,
        (select le.reason from listing_events le where le.listing_id=l.id
          and le.action in ('reject','material_edit','withdrawn')
          order by le.created_at desc limit 1) as latest_feedback
       from listings l join listing_contacts c on c.listing_id=l.id
       where l.provider_id=$1 order by l.updated_at desc`,
      [provider.rows[0].id],
    ),
    pool.query("select id,district,label from wards order by district,label"),
  ]);
  return (
    <section>
      <h1>Provider workspace</h1>
      <p><strong>{provider.rows[0].name}</strong> · manage only this provider&apos;s listings.</p>
      <p><a href={`/providers/${provider.rows[0].id}/reviews`}>Review and reply to provider feedback</a></p>
      <h2>Submit a listing</h2>
      <ProviderListingForm wards={wards.rows} />
      <h2>Your listings</h2>
      {listings.rows.length === 0 ? (
        <p className="notice">No listings submitted yet.</p>
      ) : (
        <div className="card-grid">
          {listings.rows.map((listing) => (
            <article className="card" key={listing.id}>
              <p className="status">{listing.status}</p>
              <h3><a href={`/provider/listings/${listing.id}`}>{listing.title}</a></h3>
              <p>{listing.kind}</p>
              {listing.latest_feedback && <p className="error">Feedback: {listing.latest_feedback}</p>}
              {listing.confirmed_at && <p>Confirmed: {new Date(listing.confirmed_at).toISOString().slice(0, 10)}</p>}
              {listing.expires_at && <p>Expires: {new Date(listing.expires_at).toISOString().slice(0, 10)}</p>}
              {listing.withdrawn_at && <p className="notice">Withdrawn; public routes removed.</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
