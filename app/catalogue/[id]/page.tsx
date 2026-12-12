import { getPublicListing } from "@/lib/domain/listings";
import { notFound } from "next/navigation";
import { normalizeWhatsAppNumber } from "@/lib/policy/contact";

export default async function ListingDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getPublicListing(id);
  if (!listing) notFound();
  const whatsappRoute = listing.whatsapp
    ? normalizeWhatsAppNumber(listing.whatsapp)
    : null;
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
        {listing.in_app_chat && (
          <a className="button" href="/auth/login?callbackUrl=/inbox">Sign in to send an enquiry</a>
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
    </article>
  );
}
