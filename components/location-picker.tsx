"use client";

import { useEffect, useState } from "react";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";

type LocationValue = {
  district: "Rushinga" | "Mbire";
  wardId: string | null;
  latitude: number | null;
  longitude: number | null;
  confirmed: boolean;
  publishPermission: boolean;
};

function LocationMapEvents({
  onPick,
}: {
  onPick: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

export default function LocationPicker({
  value,
  onChange,
}: {
  value: LocationValue;
  onChange: (value: LocationValue) => void;
}) {
  const [config, setConfig] = useState<{ enabled: boolean; tileUrl: string | null } | null>(null);
  const [draft, setDraft] = useState({
    latitude: value.latitude,
    longitude: value.longitude,
  });

  useEffect(() => {
    fetch("/api/map-config", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((next) => setConfig(next))
      .catch(() => setConfig(null));
  }, []);

  const markerIcon = typeof window === "undefined"
    ? undefined
    : L.divIcon({
        className: "listing-marker",
        html: "<span aria-hidden=\"true\"></span>",
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

  const position: [number, number] =
    draft.latitude !== null && draft.longitude !== null
      ? [draft.latitude, draft.longitude]
      : [-17.1, 31.2];

  return (
    <section className="location-picker">
      <h2>Listing location</h2>
      <p>Choose an optional Rushinga or Mbire listing location. The pin is private until an approved public precision policy is established.</p>
      <label>
        District
        <select
          value={value.district}
          onChange={(event) => onChange({
            ...value,
            district: event.target.value as "Rushinga" | "Mbire",
            wardId: null,
          })}
        >
          <option value="Rushinga">Rushinga</option>
          <option value="Mbire">Mbire</option>
        </select>
      </label>
      {config?.enabled ? (
        <>
          <div className="notice" role="status">
            Drag or tap the map to choose a pin, then confirm it explicitly.
          </div>
          <MapContainer
            key={`location-map-${value.district}`}
            center={position}
            zoom={7}
            minZoom={6}
            maxZoom={18}
            scrollWheelZoom
            className="location-picker-map"
          >
            <TileLayer
              url={config.tileUrl ?? ""}
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            <LocationMapEvents
              onPick={(latitude, longitude) => setDraft({ latitude, longitude })}
            />
            {markerIcon && (
              <Marker
                position={position}
                icon={markerIcon}
                draggable
                eventHandlers={{
                  dragend: (event) => {
                    const point = (event.target as L.Marker).getLatLng();
                    setDraft({ latitude: point.lat, longitude: point.lng });
                  },
                }}
              />
            )}
          </MapContainer>
          <p>Pending latitude: {draft.latitude?.toFixed(6) ?? "not set"}; longitude: {draft.longitude?.toFixed(6) ?? "not set"}.</p>
          <button
            type="button"
            onClick={() => setDraft({ latitude: position[0], longitude: position[1] })}
          >
            Use map center as pin
          </button>
          <button
            type="button"
            disabled={draft.latitude === null || draft.longitude === null}
            onClick={() => onChange({
              ...value,
              latitude: draft.latitude,
              longitude: draft.longitude,
              confirmed: true,
            })}
          >
            Confirm location
          </button>
        </>
      ) : (
        <p className="notice" role="status">
          Map unavailable. This listing can still be saved and remains discoverable in text search.
        </p>
      )}
      <label>
        <input
          type="checkbox"
          checked={value.publishPermission}
          disabled={!value.confirmed}
          onChange={(event) => onChange({
            ...value,
            publishPermission: event.target.checked,
          })}
        />
        Consent to publish a public location marker
      </label>
      {value.confirmed && <p>Confirmed location stored privately for review.</p>}
    </section>
  );
}
