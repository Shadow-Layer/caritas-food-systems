"use client";

import dynamic from "next/dynamic";
import type { PublicMapMarker } from "@/lib/policy/public-location";

const RealDiscoveryMap = dynamic(() => import("./real-discovery-map"), {
  ssr: false,
  loading: () => <p className="notice" role="status">Loading map…</p>,
});

export default function DiscoveryMapLoader({
  markers,
}: {
  markers: PublicMapMarker[];
}) {
  return <RealDiscoveryMap markers={markers} />;
}
