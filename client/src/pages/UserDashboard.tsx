import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, MapPin, Search, Navigation } from "lucide-react";
import { STATIC_STOPS } from "@shared/schema";
import { motion } from "framer-motion";

export default function UserDashboard() {
  const [selectedStop, setSelectedStop] = useState<string>("");
  const [, setLocation] = useLocation();

  const handleTrack = () => {
    if (selectedStop) {
      setLocation(`/map?stop=${selectedStop}`);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-primary text-primary-foreground p-6 pb-12 rounded-b-[2.5rem] shadow-lg relative z-10">
        <div className="max-w-md mx-auto">
          <Link href="/" className="inline-block p-2 hover:bg-white/10 rounded-full transition-colors mb-4">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-3xl font-extrabold mb-2">Find Your<br/>Bus Stop</h1>
          <p className="text-primary-foreground/80">Select your location to see ETA</p>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-md mx-auto w-full -mt-8 relative z-20">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white dark:bg-card rounded-2xl shadow-xl p-6 border border-border"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Select Nearest Stop
              </label>
              <div className="relative">
                <select
                  value={selectedStop}
                  onChange={(e) => setSelectedStop(e.target.value)}
                  className="w-full p-4 pl-12 bg-secondary/50 rounded-xl border-2 border-transparent focus:border-primary focus:outline-none transition-all appearance-none font-medium text-lg text-foreground"
                >
                  <option value="" disabled>Choose a stop...</option>
                  {STATIC_STOPS.map((stop) => (
                    <option key={stop.id} value={stop.id}>
                      {stop.name}
                    </option>
                  ))}
                </select>
                <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-6 h-6" />
              </div>
            </div>

            <button
              onClick={handleTrack}
              disabled={!selectedStop}
              className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold text-lg shadow-lg shadow-primary/30 hover:shadow-xl hover:translate-y-[-2px] active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              Track Bus Live
            </button>
          </div>
        </motion.div>

        {/* Quick Links / Recent (Placeholder for visual richness) */}
        <div className="mt-8">
          <h3 className="font-bold text-lg mb-4 text-foreground">Popular Routes</h3>
          <div className="space-y-3">
            {[101, 45, 12].map((route) => (
              <div key={route} className="bg-white dark:bg-card p-4 rounded-xl border border-border shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-foreground">
                    {route}
                  </div>
                  <div>
                    <p className="font-semibold">Chatram ↔ Central</p>
                    <p className="text-xs text-muted-foreground">Every 10 mins</p>
                  </div>
                </div>
                <Navigation className="w-5 h-5 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
