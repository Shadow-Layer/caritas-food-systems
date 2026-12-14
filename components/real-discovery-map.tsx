"use client";

import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import type { PublicMapMarker } from "@/lib/policy/public-location";
import type { MapConfig } from "@/lib/map-config";

type Props = {
  markers: PublicMapMarker[];
};

export default function RealDiscoveryMap({ markers }: Props) {
  const [config, setConfig] = useState<MapConfig | null>(null);
  const [tileUnavailable, setTileUnavailable] = useState(false);

  useEffect(() => {
    fetch("/api/map-config", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((value: MapConfig | null) => setConfig(value))
      .catch(() => setConfig(null));
  }, []);

  if (!config) {
    return <p className="notice" role="status">Checking map availability…</p>;
  }
  if (!config.enabled || tileUnavailable) {
    return (
      <div className="notice" role="status">
        Map unavailable. Text and catalogue discovery remain available.
      </div>
    );
  }

  const markerIcon = L.divIcon({
    className: "listing-marker",
    html: "<span aria-hidden=\"true\"></span>",
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });

  return (
    <div>
      <MapContainer
        center={[-17.1, 31.2]}
        zoom={7}
        minZoom={6}
        maxZoom={18}
        scrollWheelZoom
        className="real-discovery-map"
      >
        <TileLayer
          url={config.tileUrl ?? ""}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          eventHandlers={{
            tileerror: () => setTileUnavailable(true),
          }}
        />
        {markers.map((marker) => (
          <Marker
            key={marker.listingId}
            position={[marker.latitude, marker.longitude]}
            icon={markerIcon}
          >
            <Popup>
              <a href={`/catalogue/${marker.listingId}`}>{marker.title}</a>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <p className="map-attribution">
        <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
        {" "}
        <a href="https://carto.com/attributions">© CARTO</a>
      </p>
    </div>
  );
}
