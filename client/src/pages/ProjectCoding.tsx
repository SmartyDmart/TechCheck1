import React, { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useProject, useUpdateProject } from "@/hooks/use-projects";
import { Play, CheckCircle2, Circle, Loader2, Download, PackageOpen } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const GENERATION_STEPS = [
  { id: 'blueprint_ready', label: 'Blueprint Verified' },
  { id: 'db_schema_generated', label: 'Database Schema Generation' },
  { id: 'backend_created', label: 'Backend API Creation' },
  { id: 'frontend_created', label: 'Frontend Interface Development' },
  { id: 'storage_configured', label: 'Storage & Integrations' },
  { id: 'packaging_complete', label: 'Packaging & Build' }
];

export default function ProjectCoding() {
  const [, params] = useRoute("/project/:id/coding");
  const projectId = params?.id ? parseInt(params.id) : null;
  
  const { data: project, isLoading: isProjectLoading } = useProject(projectId);
  const updateProject = useUpdateProject();
  
  const [isGenerating, setIsGenerating] = useState(false);

  // Auto-progress mock logic
  useEffect(() => {
    if (!isGenerating || !project) return;
    
    const currentStepIndex = GENERATION_STEPS.findIndex(s => s.id === project.status);
    if (currentStepIndex === -1 || currentStepIndex === GENERATION_STEPS.length - 1) {
      setIsGenerating(false);
      return;
    }

    const nextStepId = GENERATION_STEPS[currentStepIndex + 1].id;
    
    const timer = setTimeout(() => {
      updateProject.mutate({ id: project.id, status: nextStepId });
    }, 3000); // 3 seconds per mock step

    return () => clearTimeout(timer);
  }, [isGenerating, project?.status, updateProject, project?.id]);

  if (isProjectLoading) return <AppLayout><div className="p-8">Loading Engine...</div></AppLayout>;
  if (!project) return <AppLayout><div className="p-8 text-destructive">Project Not Found</div></AppLayout>;

  const currentStepIndex = GENERATION_STEPS.findIndex(s => s.id === project.status);
  const isComplete = project.status === 'packaging_complete';

  const startGeneration = () => {
    if (project.status === 'draft' || project.status === 'planning') {
      updateProject.mutate({ id: project.id, status: 'blueprint_ready' });
    }
    setIsGenerating(true);
  };

  return (
    <AppLayout>
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-secondary text-glow mb-4">
          Synthesis Engine
        </h1>
        <p className="text-muted-foreground text-lg mb-8">
          Generating full-stack codebase from blueprint for <span className="text-foreground font-semibold">{project.name}</span>
        </p>
        
        {!isGenerating && !isComplete && (
          <Button onClick={startGeneration} size="lg" className="text-lg w-full sm:w-auto min-w-[200px] box-glow shadow-primary/30">
            <Play fill="currentColor" className="mr-2" size={20} /> Initiate Build Sequence
          </Button>
        )}
      </div>

      <div className="max-w-4xl mx-auto relative">
        {/* Connection Line */}
        <div className="absolute left-[27px] top-8 bottom-8 w-1 bg-white/5 rounded-full" />
        <div 
          className="absolute left-[27px] top-8 w-1 bg-primary rounded-full transition-all duration-1000 ease-in-out shadow-[0_0_10px_rgba(0,207,220,0.5)]"
          style={{ height: `${(currentStepIndex / (GENERATION_STEPS.length - 1)) * 100}%` }}
        />

        <div className="space-y-6">
          {GENERATION_STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex || isComplete;
            const isActive = idx === currentStepIndex && isGenerating;
            const isPending = idx > currentStepIndex;

            return (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={step.id} 
                className={cn(
                  "relative flex items-center gap-6 p-4 rounded-xl transition-all duration-500",
                  isActive ? "bg-primary/10 border border-primary/30 box-glow" : "bg-card/50",
                  isPending && "opacity-50"
                )}
              >
                <div className="relative z-10 bg-background rounded-full shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 size={32} className="text-primary drop-shadow-[0_0_8px_rgba(0,207,220,0.8)]" />
                  ) : isActive ? (
                    <Loader2 size={32} className="text-secondary animate-spin" />
                  ) : (
                    <Circle size={32} className="text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className={cn("text-xl font-display", isCompleted ? "text-primary" : isActive ? "text-secondary" : "text-muted-foreground")}>
                    {step.label}
                  </h3>
                  {isActive && (
                    <div className="mt-2 h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                      <div className="h-full bg-secondary w-full animate-[progress_2s_ease-in-out_infinite] origin-left" />
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Completion State */}
        {isComplete && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className="mt-12"
          >
            <Card className="border-secondary/50 bg-secondary/10 shadow-[0_0_30px_rgba(217,70,239,0.2)]">
              <CardContent className="p-10 text-center flex flex-col items-center">
                <PackageOpen size={64} className="text-secondary mb-6" />
                <h2 className="text-3xl font-display text-foreground mb-4">Synthesis Complete</h2>
                <p className="text-foreground/80 mb-8 max-w-md mx-auto">
                  Your project architecture has been fully compiled into production-ready code. 
                  The workspace is pre-configured and ready for deployment.
                </p>
                <Button variant="secondary" size="lg" className="w-full sm:w-auto text-lg gap-3">
                  <Download size={20} /> Download Codebase (.zip)
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
