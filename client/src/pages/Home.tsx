import { Link } from "wouter";
import { Bus, MapPin, Navigation } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3" />

      <main className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 max-w-md mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-3xl mb-6 shadow-xl shadow-primary/5">
            <Bus className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl font-extrabold text-foreground tracking-tight mb-2">
            Namma Ooru <span className="text-primary">Vandi</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Real-Time Town Bus Tracking System
          </p>
        </motion.div>

        <div className="w-full space-y-4">
          <Link href="/user" className="block w-full group">
            <motion.div 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-white dark:bg-card border border-border p-6 rounded-2xl shadow-lg hover:shadow-xl hover:border-primary/50 transition-all duration-300 flex items-center justify-between group-hover:bg-primary/5"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-lg text-foreground">Find My Bus</h3>
                  <p className="text-sm text-muted-foreground">For Passengers</p>
                </div>
              </div>
              <Navigation className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </motion.div>
          </Link>

          <Link href="/driver" className="block w-full group">
            <motion.div 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-white dark:bg-card border border-border p-6 rounded-2xl shadow-lg hover:shadow-xl hover:border-accent/50 transition-all duration-300 flex items-center justify-between group-hover:bg-accent/5"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-accent/10 rounded-xl text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                  <Bus className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-lg text-foreground">Driver Login</h3>
                  <p className="text-sm text-muted-foreground">For Bus Drivers</p>
                </div>
              </div>
              <Navigation className="w-5 h-5 text-muted-foreground group-hover:text-accent group-hover:translate-x-1 transition-all" />
            </motion.div>
          </Link>
        </div>

        <div className="mt-12 text-center text-xs text-muted-foreground">
          <p>Powered by Smart City Initiative</p>
        </div>
      </main>
    </div>
  );
}
