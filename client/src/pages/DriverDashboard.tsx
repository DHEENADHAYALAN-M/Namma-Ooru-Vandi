import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { ArrowLeft, Play, Square, Users, Navigation, Radio } from "lucide-react";
import { useBusMqtt } from "@/hooks/use-mqtt";
import { STATIC_STOPS, BUS_ID } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useUpdateBus } from "@/hooks/use-buses";

// Simulated route interpolation
function interpolateRoute(progress: number) {
  const totalStops = STATIC_STOPS.length;
  // This is a very simplified interpolation just for demo
  // In real app, we'd snap to road geometry
  const segment = Math.floor(progress * (totalStops - 1));
  const segmentProgress = (progress * (totalStops - 1)) - segment;
  
  const start = STATIC_STOPS[segment];
  const end = STATIC_STOPS[Math.min(segment + 1, totalStops - 1)];

  return {
    lat: start.lat + (end.lat - start.lat) * segmentProgress,
    lng: start.lng + (end.lng - start.lng) * segmentProgress,
  };
}

export default function DriverDashboard() {
  const [isActive, setIsActive] = useState(false);
  const [crowdLevel, setCrowdLevel] = useState(15); // Default low
  const [progress, setProgress] = useState(0); // 0 to 1 along route
  const intervalRef = useRef<NodeJS.Timeout>();
  
  const { publishLocation, publishCrowd, isConnected } = useBusMqtt(BUS_ID);
  const updateBus = useUpdateBus();
  const { toast } = useToast();

  const toggleTrip = () => {
    if (isActive) {
      // Stop Trip
      setIsActive(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
      updateBus.mutate({ id: 1, status: "inactive", speed: 0 });
      toast({ title: "Trip Ended", description: "Tracking disabled." });
    } else {
      // Start Trip
      setIsActive(true);
      updateBus.mutate({ id: 1, status: "active", speed: 45 });
      toast({ title: "Trip Started", description: "Broadcasting location..." });
    }
  };

  // Simulation Loop
  useEffect(() => {
    if (isActive && isConnected) {
      intervalRef.current = setInterval(() => {
        setProgress(p => {
          const next = p + 0.005; // Move forward
          const actualProgress = next > 1 ? 0 : next; // Loop route
          
          const pos = interpolateRoute(actualProgress);
          
          publishLocation({
            lat: pos.lat,
            lon: pos.lng,
            speed: 45 + Math.random() * 5, // Simulated speed variation
            timestamp: Date.now(),
          });
          
          return actualProgress;
        });
      }, 1000); // Update every second
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, isConnected, publishLocation]);

  // Publish crowd level on change
  const handleCrowdChange = (level: number) => {
    setCrowdLevel(level);
    publishCrowd({ count: level });
    updateBus.mutate({ id: 1, crowdLevel: level });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-white dark:bg-card border-b border-border p-4 shadow-sm sticky top-0 z-50">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link href="/" className="p-2 hover:bg-secondary rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-muted-foreground" />
          </Link>
          <div className="flex flex-col items-center">
            <h1 className="font-bold text-lg">Bus {BUS_ID}</h1>
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              {isConnected ? 'ONLINE' : 'OFFLINE'}
            </div>
          </div>
          <div className="w-10" /> {/* Spacer */}
        </div>
      </header>

      <main className="flex-1 p-6 max-w-md mx-auto w-full space-y-8">
        {/* Status Card */}
        <div className={`
          rounded-3xl p-8 text-center transition-colors duration-500
          ${isActive ? 'bg-green-500/10 border-2 border-green-500' : 'bg-red-500/10 border-2 border-red-500'}
        `}>
          <div className={`
            w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4
            ${isActive ? 'bg-green-500 text-white animate-pulse' : 'bg-red-500 text-white'}
          `}>
            {isActive ? <Radio className="w-10 h-10" /> : <Square className="w-8 h-8" />}
          </div>
          <h2 className="text-2xl font-bold mb-2">
            {isActive ? "Trip Active" : "Not In Service"}
          </h2>
          <p className="text-sm opacity-80">
            {isActive ? "Broadcasting live location & crowd data" : "Start trip to begin broadcasting"}
          </p>
        </div>

        {/* Main Action Button */}
        <button
          onClick={toggleTrip}
          disabled={!isConnected}
          className={`
            w-full py-6 rounded-2xl font-bold text-xl shadow-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]
            flex items-center justify-center gap-3
            ${isActive 
              ? 'bg-white border-2 border-destructive text-destructive hover:bg-destructive/5' 
              : 'bg-primary text-primary-foreground hover:bg-primary/90'}
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          {isActive ? (
            <>
              <Square className="w-6 h-6 fill-current" />
              End Trip
            </>
          ) : (
            <>
              <Play className="w-6 h-6 fill-current" />
              Start Trip
            </>
          )}
        </button>

        {/* Crowd Control */}
        <div className="bg-white dark:bg-card rounded-2xl p-6 shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-6">
            <Users className="w-6 h-6 text-primary" />
            <h3 className="font-bold text-lg">Passenger Count</h3>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between text-sm font-medium text-muted-foreground">
              <span>Low (&lt;20)</span>
              <span>Medium (20-45)</span>
              <span>High (&gt;45)</span>
            </div>
            
            <input 
              type="range" 
              min="0" 
              max="80" 
              value={crowdLevel}
              onChange={(e) => handleCrowdChange(parseInt(e.target.value))}
              disabled={!isActive}
              className="w-full h-4 bg-secondary rounded-full appearance-none cursor-pointer accent-primary"
            />
            
            <div className="text-center">
              <span className={`
                inline-block px-4 py-2 rounded-full font-mono text-xl font-bold
                ${crowdLevel < 20 ? 'bg-green-100 text-green-700' : crowdLevel < 45 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}
              `}>
                {crowdLevel} Passengers
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
