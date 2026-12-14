import { searchPublicListings } from "@/lib/domain/listings";
import { listWards } from "@/lib/domain/wards";
import SyntheticMap from "@/components/synthetic-map";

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
      <h1>Synthetic discovery map</h1>
      <p>Illustrative synthetic ward overlays, not official boundaries.</p>
      <p>Text and ward-level discovery remain available without this optional map.</p>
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
      <SyntheticMap
        listings={listings}
        wards={wards}
        district={district}
        ward={ward}
        category={category}
      />
    </section>
  );
}
