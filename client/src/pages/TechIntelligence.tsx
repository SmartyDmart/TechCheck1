import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useTechDomains } from "@/hooks/use-tech-domains";
import { Code, CheckCircle, XCircle, TerminalSquare, Network } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { TechDomain } from "@shared/schema";

export default function TechIntelligence() {
  const { data: domains, isLoading } = useTechDomains();
  const [selectedDomain, setSelectedDomain] = useState<TechDomain | null>(null);

  // Group domains by category
  const categories = React.useMemo(() => {
    if (!domains) return {};
    return domains.reduce((acc, domain) => {
      if (!acc[domain.category]) acc[domain.category] = [];
      acc[domain.category].push(domain);
      return acc;
    }, {} as Record<string, TechDomain[]>);
  }, [domains]);

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-4xl text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-secondary text-glow mb-2">
          Tech Intelligence
        </h1>
        <p className="text-muted-foreground text-lg">Explore architectural components and tech stacks</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-200px)]">
        {/* Left Column: Domain List */}
        <Card className="lg:col-span-4 flex flex-col h-full overflow-hidden">
          <CardHeader>
            <CardTitle>Ecosystem Map</CardTitle>
          </CardHeader>
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-12 bg-white/5 rounded-lg animate-pulse" />)}
              </div>
            ) : (
              Object.entries(categories).map(([category, items]) => (
                <div key={category} className="space-y-2">
                  <h4 className="text-xs uppercase tracking-widest text-primary font-display font-semibold pl-2">{category}</h4>
                  <div className="space-y-1">
                    {items.map(item => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedDomain(item)}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center justify-between group",
                          selectedDomain?.id === item.id 
                            ? "bg-primary/20 text-primary border border-primary/30" 
                            : "bg-white/5 text-foreground hover:bg-white/10 border border-transparent"
                        )}
                      >
                        <span className="font-medium">{item.name}</span>
                        <TerminalSquare size={16} className={cn("opacity-0 group-hover:opacity-100 transition-opacity", selectedDomain?.id === item.id && "opacity-100")} />
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Right Column: Inspector */}
        <Card className="lg:col-span-8 flex flex-col h-full overflow-hidden relative">
          <AnimatePresence mode="wait">
            {selectedDomain ? (
              <motion.div
                key={selectedDomain.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col h-full"
              >
                <CardHeader className="bg-primary/5 border-b border-primary/20">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/20 rounded-lg text-primary">
                      <Code size={24} />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">{selectedDomain.name}</CardTitle>
                      <p className="text-sm text-muted-foreground uppercase tracking-wider">{selectedDomain.category}</p>
                    </div>
                  </div>
                </CardHeader>
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                  <section>
                    <h4 className="text-lg font-display text-primary mb-3">Overview</h4>
                    <p className="text-foreground/80 leading-relaxed text-lg">{selectedDomain.description}</p>
                  </section>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <section className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-5">
                      <h4 className="flex items-center gap-2 text-emerald-400 font-display mb-3">
                        <CheckCircle size={18} /> Pros
                      </h4>
                      <p className="text-foreground/80 text-sm whitespace-pre-wrap">{selectedDomain.pros}</p>
                    </section>
                    
                    <section className="bg-destructive/5 border border-destructive/20 rounded-xl p-5">
                      <h4 className="flex items-center gap-2 text-destructive font-display mb-3">
                        <XCircle size={18} /> Cons
                      </h4>
                      <p className="text-foreground/80 text-sm whitespace-pre-wrap">{selectedDomain.cons}</p>
                    </section>
                  </div>

                  {selectedDomain.snippets && Array.isArray(selectedDomain.snippets) && selectedDomain.snippets.length > 0 && (
                    <section>
                      <h4 className="text-lg font-display text-primary mb-4">Implementation Snippets</h4>
                      <div className="space-y-4">
                        {(selectedDomain.snippets as Array<{title: string, code: string, language: string}>).map((snippet, idx) => (
                          <div key={idx} className="rounded-xl overflow-hidden border border-white/10">
                            <div className="bg-black/60 px-4 py-2 text-xs text-muted-foreground font-mono flex justify-between">
                              <span>{snippet.title}</span>
                              <span className="uppercase">{snippet.language}</span>
                            </div>
                            <pre className="bg-black/80 p-4 overflow-x-auto">
                              <code className="text-sm font-mono text-green-400">{snippet.code}</code>
                            </pre>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground opacity-50 p-8 text-center h-full">
                <Network size={64} className="mb-4 text-primary" />
                <h3 className="text-2xl font-display mb-2">Initialize Inspector</h3>
                <p>Select a technology domain from the map to analyze its specifications.</p>
              </div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </AppLayout>
  );
}
