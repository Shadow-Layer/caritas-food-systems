"use client";

import { useRef, useState } from "react";
import type { PublicListing } from "@/lib/domain/listings";

type Ward = { id: string; district: "Rushinga" | "Mbire"; label: string };

export default function SyntheticMap({
  listings,
  wards,
  district,
  ward,
  category,
}: {
  listings: PublicListing[];
  wards: Ward[];
  district: "" | "Rushinga" | "Mbire";
  ward: string;
  category: string;
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  function selectWard(id: string, wardDistrict: "Rushinga" | "Mbire") {
    const params = new URLSearchParams();
    if (district || wardDistrict) params.set("district", wardDistrict);
    params.set("ward", id);
    if (category) params.set("category", category);
    window.location.href = `/map?${params.toString()}`;
  }

  return (
    <div>
      <div className="map-controls" aria-label="Map controls">
        <button type="button" onClick={() => setZoom((value) => Math.min(3, value + 0.25))}>Zoom in</button>
        <button type="button" onClick={() => setZoom((value) => Math.max(0.75, value - 0.25))}>Zoom out</button>
        <button type="button" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>Reset map</button>
      </div>
      <svg
        className="synthetic-map"
        viewBox="0 0 800 600"
        role="img"
        aria-label="Synthetic district and ward discovery map"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          setPan({
            x: drag.current.panX + (event.clientX - drag.current.x) / zoom,
            y: drag.current.panY + (event.clientY - drag.current.y) / zoom,
          });
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
          <rect x="55" y="70" width="330" height="460" rx="28" className="district-area" />
          <rect x="415" y="70" width="330" height="460" rx="28" className="district-area" />
          <text x="220" y="115" textAnchor="middle" className="district-label">Rushinga (synthetic context)</text>
          <text x="580" y="115" textAnchor="middle" className="district-label">Mbire (synthetic context)</text>
          {wards.map((item, index) => {
            const districtIndex = item.district === "Rushinga" ? 0 : 1;
            const x = districtIndex === 0 ? 80 + (index % 2) * 150 : 440 + (index % 2) * 150;
            const y = 170 + (index * 95) % 270;
            const selected = ward === item.id;
            return (
              <g
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={`Synthetic ward ${item.label}`}
                onClick={() => selectWard(item.id, item.district)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") selectWard(item.id, item.district);
                }}
                className={selected ? "ward-area selected" : "ward-area"}
              >
                <rect x={x} y={y} width="130" height="70" rx="12" />
                <text x={x + 65} y={y + 35} textAnchor="middle">{item.label}</text>
              </g>
            );
          })}
        </g>
      </svg>
      <h2>Eligible listings at ward level</h2>
      {listings.length === 0 ? (
        <p className="notice">No current matches. This does not claim zero or absent coverage.</p>
      ) : (
        <div className="card-grid">
          {listings.map((listing) => (
            <article className="card" key={listing.id}>
              <p className="status">{listing.kind}</p>
              <h3><a href={`/catalogue/${listing.id}`}>{listing.title}</a></h3>
              <p>{listing.district} · {listing.ward_label}</p>
              {listing.quantity !== null && <p>Reported quantity: {listing.quantity} {listing.unit}</p>}
              {listing.asking_price !== null && (
                <p>Seller asking price: {listing.currency} {listing.asking_price} · {listing.asking_price_date}</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
