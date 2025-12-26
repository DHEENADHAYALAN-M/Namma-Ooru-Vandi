import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import DriverDashboard from "@/pages/DriverDashboard";
import UserDashboard from "@/pages/UserDashboard";
import MapView from "@/pages/MapView";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/driver" component={DriverDashboard} />
      <Route path="/user" component={UserDashboard} />
      <Route path="/map" component={MapView} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
