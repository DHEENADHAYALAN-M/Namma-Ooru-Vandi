import { divIcon } from "leaflet";
import { Marker } from "react-leaflet";
import { BusFront } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";

interface BusMarkerProps {
  position: [number, number];
  color?: string;
  rotation?: number;
}

export function BusMarker({ position, color = "#3B82F6", rotation = 0 }: BusMarkerProps) {
  const iconMarkup = renderToStaticMarkup(
    <div className="relative flex items-center justify-center w-12 h-12">
      <div className="absolute w-full h-full bg-blue-500/30 rounded-full animate-ping" />
      <div 
        className="relative z-10 p-2 rounded-full shadow-lg border-2 border-white transform transition-transform duration-300"
        style={{ backgroundColor: color, transform: `rotate(${rotation}deg)` }}
      >
        <BusFront className="w-6 h-6 text-white" />
      </div>
    </div>
  );

  const customIcon = divIcon({
    html: iconMarkup,
    className: "bus-marker-icon",
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  });

  return <Marker position={position} icon={customIcon} />;
}
