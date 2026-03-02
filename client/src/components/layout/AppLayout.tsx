import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Network, Code2, Layers, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import logo from "@assets/VEDA_Logo_1772489125134.png";

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/tech-intelligence", label: "Tech Intelligence", icon: Network },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row relative">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-white/5 bg-card/50 backdrop-blur-md z-50">
        <img src={logo} alt="VEDA Logo" className="h-8 object-contain" />
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-foreground">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed md:sticky top-0 left-0 h-screen w-64 glass-panel border-r border-white/5 z-40 transform transition-transform duration-300 ease-in-out",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-6 hidden md:block">
          <img src={logo} alt="VEDA Logo" className="h-12 object-contain" />
        </div>
        
        <div className="px-4 py-8 md:py-4">
          <div className="text-xs uppercase tracking-wider text-muted-foreground font-display font-semibold mb-4 px-2">Navigation</div>
          <nav className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
              return (
                <Link key={item.path} href={item.path} onClick={() => setIsMobileMenuOpen(false)} className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-300 group",
                  isActive 
                    ? "bg-primary/10 text-primary border border-primary/20 box-glow" 
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent"
                )}>
                  <item.icon size={20} className={cn("transition-colors", isActive ? "text-primary" : "group-hover:text-primary")} />
                  <span className="font-display font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Eco Vibe Decoration */}
        <div className="absolute bottom-0 left-0 w-full p-6 pointer-events-none opacity-50">
          <div className="w-full h-32 bg-gradient-to-t from-primary/10 to-transparent blur-xl rounded-full mix-blend-screen" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen max-w-full overflow-x-hidden relative">
        <div className="p-4 md:p-8 max-w-7xl mx-auto min-h-full flex flex-col">
          {children}
        </div>
      </main>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
