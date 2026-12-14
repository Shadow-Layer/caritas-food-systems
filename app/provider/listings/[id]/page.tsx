import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { pool } from "@/lib/db";
import ProviderPhotoForm from "@/components/provider-photo-form";
import ProviderListingControls from "./provider-listing-controls";

export default async function ProviderListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect(`/auth/login?callbackUrl=/provider/listings/${id}`);
  const role = (session.user as { role?: string }).role;
  if (role !== "provider") redirect("/catalogue");
  const userId = (session.user as { id: string }).id;
  const result = await pool.query(
    `select l.*,c.phone,c.sms,c.whatsapp,c.phone_consent,c.sms_consent,c.whatsapp_consent,c.in_app_chat,
      coalesce(l.district,w.district) as district,w.label as ward_label,
      ll.selected_latitude,ll.selected_longitude,ll.location_confirmed_at,
      ll.publish_permission,ll.ward_id as location_ward_id,
      (select le.reason from listing_events le where le.listing_id=l.id
       and le.action='reject'
       order by le.created_at desc limit 1) as rejection_reason
     from listings l
     join providers p on p.id=l.provider_id
     join listing_contacts c on c.listing_id=l.id
     left join wards w on w.id=l.ward_id
     left join listing_locations ll on ll.listing_id=l.id
     where l.id=$1 and p.user_id=$2`,
    [id, userId],
  );
  const listing = result.rows[0];
  if (!listing) notFound();
  const photos = await pool.query(
    "select id,status from listing_media where listing_id=$1 order by submitted_at",
    [listing.id],
  );
  return (
    <article className="card">
      <h1>{listing.title}</h1>
      <p>{listing.district} · {listing.ward_label}</p>
      <p><strong>Kind:</strong> {listing.kind}</p>
      {listing.rejection_reason && <p className="error">Rejection/correction feedback: {listing.rejection_reason}</p>}
      {listing.status === "PENDING_CORRECTION" && <p className="notice">Changes are required before staff can publish this listing.</p>}
      {listing.confirmed_at && <p>Last confirmed: {new Date(listing.confirmed_at).toISOString().slice(0, 10)}</p>}
      {listing.expires_at && <p>Current until: {new Date(listing.expires_at).toISOString()}</p>}
      {listing.kind === "goods" ? (
        <p>Reported quantity: {listing.quantity} {listing.unit}</p>
      ) : (
        <p>Service area: {listing.service_area}<br />Availability: {listing.availability}</p>
      )}
      <ProviderListingControls
        id={listing.id}
        status={listing.status}
        title={listing.title}
        description={listing.description ?? ""}
        inAppChat={listing.in_app_chat}
        phone={listing.phone}
        phoneConsent={listing.phone_consent}
        sms={listing.sms}
        smsConsent={listing.sms_consent}
        whatsapp={listing.whatsapp}
        whatsappConsent={listing.whatsapp_consent}
        district={listing.district ?? "Rushinga"}
        wardId={listing.location_ward_id ?? listing.ward_id ?? null}
        latitude={listing.selected_latitude !== null && listing.selected_latitude !== undefined ? Number(listing.selected_latitude) : null}
        longitude={listing.selected_longitude !== null && listing.selected_longitude !== undefined ? Number(listing.selected_longitude) : null}
        confirmed={listing.location_confirmed_at !== null}
        publishPermission={listing.publish_permission === true}
      />
      <ProviderPhotoForm listingId={listing.id} photos={photos.rows} />
    </article>
  );
}
