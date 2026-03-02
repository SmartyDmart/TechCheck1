import React, { useState } from "react";
import { Link } from "wouter";
import { Plus, ChevronRight, LayoutTemplate, Box, Server, Database } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useProjects, useCreateProject } from "@/hooks/use-projects";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { data: projects, isLoading } = useProjects();
  const createProject = useCreateProject();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    
    await createProject.mutateAsync({ name: newProjectName, status: "draft" });
    setIsCreateOpen(false);
    setNewProjectName("");
  };

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-4xl text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-secondary text-glow mb-2">
            Workspace Hub
          </h1>
          <p className="text-muted-foreground text-lg">Manage your full-stack AI generations</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="flex items-center gap-2">
          <Plus size={18} />
          <span>Initialize Project</span>
        </Button>
      </div>

      <AnimatePresence>
        {isCreateOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8"
          >
            <Card className="border-primary/30 box-glow">
              <CardContent className="p-6">
                <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-4 items-end">
                  <div className="flex-1 w-full">
                    <label className="block text-sm font-display text-muted-foreground mb-2">Project Designation</label>
                    <Input 
                      placeholder="e.g. Eco-friendly Dashboard" 
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      autoFocus
                    />
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                    <Button type="submit" isLoading={createProject.isPending}>Deploy</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-16 bg-white/5" />
              <CardContent className="h-32 bg-white/5 mt-px" />
            </Card>
          ))
        ) : projects?.length === 0 ? (
          <div className="col-span-full py-16 text-center border-2 border-dashed border-white/10 rounded-2xl">
            <Box size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-display text-foreground mb-2">No Projects Detected</h3>
            <p className="text-muted-foreground">Initialize a new project to begin architecture.</p>
          </div>
        ) : (
          projects?.map((project) => (
            <Card key={project.id} className="group box-glow-hover flex flex-col">
              <CardHeader className="flex flex-row justify-between items-center group-hover:border-primary/20 transition-colors">
                <CardTitle className="truncate pr-4">{project.name}</CardTitle>
                <div className="h-2 w-2 rounded-full bg-primary box-glow" title={`Status: ${project.status}`} />
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between gap-6">
                <div className="flex gap-4 text-muted-foreground text-sm">
                  <div className="flex items-center gap-1.5"><LayoutTemplate size={16} /> UI</div>
                  <div className="flex items-center gap-1.5"><Server size={16} /> API</div>
                  <div className="flex items-center gap-1.5"><Database size={16} /> DB</div>
                </div>
                
                <div className="flex gap-2 mt-auto">
                  <Link href={`/project/${project.id}/planning`} className="flex-1">
                    <Button variant="outline" className="w-full text-sm">Architect</Button>
                  </Link>
                  <Link href={`/project/${project.id}/coding`} className="flex-1">
                    <Button className="w-full text-sm">Code <ChevronRight size={16} className="ml-1" /></Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </AppLayout>
  );
}
