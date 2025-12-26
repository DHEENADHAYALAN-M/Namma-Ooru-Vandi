import { useEffect, useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import { ArrowLeft, Users, Clock, AlertTriangle } from "lucide-react";
import { STATIC_STOPS, BUS_ID } from "@shared/schema";
import { useBusMqtt } from "@/hooks/use-mqtt";
import { BusMarker } from "@/components/BusMarker";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default markers in Leaflet with React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import L from 'leaflet';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Recenter map component
function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function MapView() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split('?')[1]);
  const stopId = params.get('stop');
  const selectedStop = STATIC_STOPS.find(s => s.id === Number(stopId));

  const { location: busLoc, crowd, isConnected } = useBusMqtt(BUS_ID);
  
  // Calculate crowd status color
  const crowdStatus = useMemo(() => {
    const count = crowd?.count || 0;
    if (count < 20) return { color: "text-green-600", bg: "bg-green-100", label: "Low Crowd" };
    if (count < 45) return { color: "text-yellow-600", bg: "bg-yellow-100", label: "Medium Crowd" };
    return { color: "text-red-600", bg: "bg-red-100", label: "Overcrowded" };
  }, [crowd]);

  // Calculate ETA (Mock calculation)
  const eta = useMemo(() => {
    if (!busLoc || !selectedStop) return null;
    // Simple Euclidean distance for demo (lat/lng degrees)
    const dist = Math.sqrt(
      Math.pow(busLoc.lat - selectedStop.lat, 2) + 
      Math.pow(busLoc.lon - selectedStop.lng, 2)
    );
    // Rough estimate: 1 degree approx 111km. Bus speed ~40km/h
    const km = dist * 111;
    const minutes = Math.round((km / 40) * 60); 
    return Math.max(1, minutes);
  }, [busLoc, selectedStop]);

  const mapCenter: [number, number] = [10.7905, 78.7047]; // Trichy default
  const busPosition: [number, number] | null = busLoc ? [busLoc.lat, busLoc.lon] : null;

  return (
    <div className="h-screen w-full relative flex flex-col">
      {/* Top Bar Overlay */}
      <div className="absolute top-0 left-0 right-0 z-[1000] p-4 pointer-events-none">
        <div className="flex justify-between items-start pointer-events-auto">
          <Link href="/user">
            <div className="bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg border border-black/5 hover:bg-white transition-colors">
              <ArrowLeft className="w-6 h-6 text-foreground" />
            </div>
          </Link>
          
          <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-black/5 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-xs font-bold text-foreground font-mono">LIVE TRACKING</span>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 z-0">
        <MapContainer 
          center={mapCenter} 
          zoom={14} 
          scrollWheelZoom={true} 
          style={{ height: "100%", width: "100%" }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Static Route Line */}
          <Polyline 
            positions={STATIC_STOPS.map(s => [s.lat, s.lng])} 
            color="#3B82F6" 
            weight={4} 
            opacity={0.6} 
            dashArray="10, 10"
          />

          {/* Bus Stops */}
          {STATIC_STOPS.map(stop => (
            <Marker 
              key={stop.id} 
              position={[stop.lat, stop.lng]}
              icon={divIcon({
                className: "custom-stop-icon",
                html: `<div class="w-4 h-4 bg-white border-4 border-slate-700 rounded-full shadow-md"></div>`
              })}
            >
              <Popup className="font-sans">
                <strong>{stop.name}</strong>
              </Popup>
            </Marker>
          ))}

          {/* Live Bus Marker */}
          {busPosition && (
            <>
              <BusMarker position={busPosition} color="#3B82F6" />
              <MapRecenter center={busPosition} />
            </>
          )}
        </MapContainer>
      </div>

      {/* Bottom Info Card Overlay */}
      <div className="absolute bottom-0 left-0 right-0 z-[1000] p-4 bg-gradient-to-t from-black/20 to-transparent pointer-events-none">
        <div className="bg-white dark:bg-card rounded-2xl shadow-2xl p-5 border border-border pointer-events-auto max-w-md mx-auto w-full">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-foreground">Bus 101</h2>
              <p className="text-muted-foreground text-sm">
                Next Stop: {selectedStop?.name || "Market Stop"}
              </p>
            </div>
            {eta !== null && (
              <div className="bg-primary/10 px-4 py-2 rounded-xl text-primary font-bold flex flex-col items-center">
                <span className="text-2xl leading-none">{eta}</span>
                <span className="text-[10px] uppercase">min</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className={`p-3 rounded-xl border flex items-center gap-3 ${crowdStatus.bg} border-transparent`}>
              <Users className={`w-5 h-5 ${crowdStatus.color}`} />
              <div>
                <p className="text-xs font-semibold uppercase opacity-60">Crowd</p>
                <p className={`font-bold text-sm ${crowdStatus.color}`}>{crowdStatus.label}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-border bg-secondary/30 flex items-center gap-3">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs font-semibold uppercase opacity-60">Status</p>
                <p className="font-bold text-sm text-foreground">On Time</p>
              </div>
            </div>
          </div>

          {(crowd?.count || 0) > 45 && (
            <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 animate-pulse">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <p className="text-xs font-bold text-red-700">
                Bus is overcrowded. Consider waiting for next bus.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
