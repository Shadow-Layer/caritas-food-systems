import { searchPublicListings } from "@/lib/domain/listings";
import { listWards } from "@/lib/domain/wards";
import DiscoveryMapLoader from "@/components/discovery-map-loader";

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; district?: string; ward?: string; category?: string }>;
}) {
  const filters = await searchParams;
  const district = filters.district === "Rushinga" || filters.district === "Mbire"
    ? filters.district
    : "";
  const category = filters.category ?? "";
  const ward = filters.ward ?? "";
  const [listings, wards] = await Promise.all([
    searchPublicListings({ ...filters, district }),
    listWards(district),
  ]);
  return (
    <section>
      <h1>Discovery map</h1>
      <p>Real listings require an approved public-location marker policy; currently only clearly labelled synthetic markers are demonstrated.</p>
      <p>Text and district/ward/category discovery remain available without this optional map.</p>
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
          <select name="ward" defaultValue={ward}>
            <option value="">Any ward</option>
            {wards.map((item) => (
              <option value={item.id} key={item.id}>{district ? item.label : `${item.district} · ${item.label}`}</option>
            ))}
          </select>
        </label>
        <label>Category
          <select name="category" defaultValue={category}>
            <option value="">All categories</option>
            <option value="goats">Goats</option>
            <option value="livestock_services">Livestock services</option>
          </select>
        </label>
        <button type="submit">Apply map filters</button>
      </form>
      <DiscoveryMapLoader
        markers={listings
          .map((listing) => listing.map_marker)
          .filter((marker) => marker !== null)}
      />
      <h2>Eligible listings</h2>
      {listings.length === 0 ? (
        <p className="notice">No current matches. This does not mean coverage is absent or zero.</p>
      ) : (
        <div className="card-grid">
          {listings.map((listing) => (
            <article className="card" key={listing.id}>
              <p className="status">{listing.kind}</p>
              <h3><a href={`/catalogue/${listing.id}`}>{listing.title}</a></h3>
              <p>{listing.district}{listing.ward_label ? ` · ${listing.ward_label}` : ""}</p>
              {listing.quantity !== null && <p>Reported quantity: {listing.quantity} {listing.unit}</p>}
              {listing.asking_price !== null && (
                <p>Seller asking price: {listing.currency} {listing.asking_price} · {listing.asking_price_date}</p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
