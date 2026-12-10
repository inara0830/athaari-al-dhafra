import { MapContainer, Marker, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { AL_MIRFA } from "@/lib/atlas";

const pinIcon = (cleared) =>
  L.divIcon({
    className: "athari-pin",
    html: `<div style="position:relative;width:30px;height:38px;">
      <svg viewBox="0 0 30 38" width="30" height="38" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 37C15 37 28 22.6 28 14.5C28 7.6 22.2 2 15 2C7.8 2 2 7.6 2 14.5C2 22.6 15 37 15 37Z" fill="${cleared ? "#2F8F6B" : "#C0492F"}" stroke="#FFF9F0" stroke-width="2.5"/>
        <circle cx="15" cy="14" r="4.4" fill="#FFF9F0"/>
      </svg>
    </div>`,
    iconSize: [30, 38],
    iconAnchor: [15, 37],
  });

export default function HotspotMap({ hotspots, onSelect }) {
  return (
    <MapContainer
      center={[AL_MIRFA.lat, AL_MIRFA.lng]}
      zoom={11}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {hotspots.map((spot) => (
        <Marker
          key={spot.id}
          position={[spot.latitude, spot.longitude]}
          icon={pinIcon(spot.status === "cleared")}
          eventHandlers={{ click: () => onSelect(spot) }}
        />
      ))}
    </MapContainer>
  );
}