import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Page Imports
import Dashboard from "./pages/Dashboard";
import TechIntelligence from "./pages/TechIntelligence";
import ProjectPlanning from "./pages/ProjectPlanning";
import ProjectCoding from "./pages/ProjectCoding";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard}/>
      <Route path="/tech-intelligence" component={TechIntelligence} />
      <Route path="/project/:id/planning" component={ProjectPlanning} />
      <Route path="/project/:id/coding" component={ProjectCoding} />
      {/* Fallback to 404 */}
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
