import { searchPublicListings } from "@/lib/domain/listings";
import { listWards } from "@/lib/domain/wards";

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; district?: string; ward?: string; category?: string }>;
}) {
  const filters = await searchParams;
  const district = filters.district === "Rushinga" || filters.district === "Mbire"
    ? filters.district
    : "";
  const [listings, wards] = await Promise.all([
    searchPublicListings(filters),
    listWards(district),
  ]);
  return (
    <section>
      <h1>Catalogue</h1>
      <form className="filters" method="get">
        <label>Keyword<input name="q" defaultValue={filters.q ?? ""} /></label>
        <label>District
          <select name="district" defaultValue={district}>
            <option value="">Any district</option>
            <option value="Rushinga">Rushinga</option>
            <option value="Mbire">Mbire</option>
          </select>
        </label>
        <label>Ward
          <select name="ward" defaultValue={filters.ward ?? ""}>
            <option value="">Any ward</option>
            {wards.map((ward) => (
              <option value={ward.id} key={ward.id}>
                {district ? ward.label : `${ward.district} · ${ward.label}`}
              </option>
            ))}
          </select>
        </label>
        <label>Category
          <select name="category" defaultValue={filters.category ?? ""}>
            <option value="">All categories</option>
            <option value="goats">Goats</option>
            <option value="livestock_services">Livestock services</option>
          </select>
        </label>
        <button type="submit">Search</button>
      </form>
      {listings.length === 0 ? (
        <p className="notice">No current matches. This does not mean coverage is absent or zero.</p>
      ) : (
        <div className="card-grid">
          {listings.map((listing) => (
            <article className="card" key={listing.id}>
              <p className="status">{listing.kind}</p>
              <h2><a href={`/catalogue/${listing.id}`}>{listing.title}</a></h2>
              <p>{listing.district} · {listing.ward_label}</p>
              {listing.quantity !== null && <p>Reported quantity: {listing.quantity} {listing.unit}</p>}
              {listing.asking_price !== null && (
                <p>Seller asking price: {listing.currency} {listing.asking_price} · {listing.asking_price_date}</p>
              )}
              {listing.confirmed_at && <p>Last confirmed: {new Date(listing.confirmed_at).toISOString().slice(0, 10)}</p>}
              {listing.kind === "service" && <p>{listing.availability}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
