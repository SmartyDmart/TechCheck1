import React, { useState, useEffect, useRef } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useProject, useGeneratePlan, useUpdateProject } from "@/hooks/use-projects";
import { Bot, Send, User, ChevronRight, Code2, Save } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Message = { id: string; role: "ai" | "user"; content: string; isTyping?: boolean };

export default function ProjectPlanning() {
  const [, params] = useRoute("/project/:id/planning");
  const projectId = params?.id ? parseInt(params.id) : null;
  const [, setLocation] = useLocation();
  
  const { data: project, isLoading: isProjectLoading } = useProject(projectId);
  const generatePlan = useGeneratePlan();
  const updateProject = useUpdateProject();
  
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "ai", content: "Greetings. I am VEDA AI Architect. Describe your application vision, and I will generate a complete blueprint and README for you." }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !projectId) return;

    const userText = input.trim();
    setInput("");
    
    const newMsgId = Date.now().toString();
    setMessages(prev => [...prev, { id: newMsgId, role: "user", content: userText }]);
    
    // Add typing indicator
    const aiTypingId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: aiTypingId, role: "ai", content: "Analyzing requirements and formulating blueprint...", isTyping: true }]);

    try {
      // Mocked AI Call for generating plan
      const result = await generatePlan.mutateAsync({ id: projectId, prompt: userText });
      
      setMessages(prev => prev.map(m => m.id === aiTypingId ? { 
        id: aiTypingId, 
        role: "ai", 
        content: "I have formulated the architecture. The Blueprint and README have been saved to your project. You can review them or proceed to generation.", 
        isTyping: false 
      } : m));
    } catch (err) {
      setMessages(prev => prev.map(m => m.id === aiTypingId ? { 
        id: aiTypingId, 
        role: "ai", 
        content: "Error generating plan. Please try again.", 
        isTyping: false 
      } : m));
    }
  };

  const handleLockArchitecture = async () => {
    if (!projectId) return;
    await updateProject.mutateAsync({ id: projectId, status: "blueprint_ready" });
    setLocation(`/project/${projectId}/coding`);
  };

  if (isProjectLoading) return <AppLayout><div className="p-8 text-center text-primary animate-pulse">Loading Architecture Interface...</div></AppLayout>;
  if (!project) return <AppLayout><div className="p-8 text-center text-destructive">Project Not Found</div></AppLayout>;

  const hasBlueprint = project.blueprint && project.readme;

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <h1 className="text-3xl text-foreground font-display mb-2 flex items-center gap-3">
            <span className="text-primary">{project.name}</span>
            <span className="text-muted-foreground">/ Architect</span>
          </h1>
          <div className="flex items-center gap-2 text-sm text-secondary">
            <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            Status: {project.status.toUpperCase().replace('_', ' ')}
          </div>
        </div>
        {hasBlueprint && (
          <Button onClick={handleLockArchitecture} variant="secondary" className="flex items-center gap-2">
            <Save size={18} />
            Lock Architecture & Proceed
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
        {/* Chat Terminal */}
        <Card className="lg:col-span-2 flex flex-col h-full border-primary/20 box-glow overflow-hidden bg-black/40">
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {messages.map((msg) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id} 
                className={cn("flex gap-4 max-w-[85%]", msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto")}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center shrink-0 border",
                  msg.role === 'user' 
                    ? "bg-secondary/20 text-secondary border-secondary/50" 
                    : "bg-primary/20 text-primary border-primary/50"
                )}>
                  {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                <div className={cn(
                  "p-4 rounded-2xl text-[15px] leading-relaxed",
                  msg.role === 'user'
                    ? "bg-secondary/10 border border-secondary/20 text-foreground rounded-tr-sm"
                    : "bg-black/60 border border-white/5 text-foreground/90 rounded-tl-sm font-mono"
                )}>
                  {msg.content}
                  {msg.isTyping && (
                    <span className="inline-flex gap-1 ml-2">
                      <span className="animate-bounce">.</span>
                      <span className="animate-bounce" style={{animationDelay: '0.2s'}}>.</span>
                      <span className="animate-bounce" style={{animationDelay: '0.4s'}}>.</span>
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-4 border-t border-white/10 bg-card/80 backdrop-blur-sm">
            <form onSubmit={handleSend} className="flex gap-3">
              <Input 
                placeholder="Describe your app (e.g. 'Build a real-time chat app with markdown support...')" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={generatePlan.isPending}
                className="bg-black/50"
              />
              <Button type="submit" disabled={!input.trim() || generatePlan.isPending} size="icon" className="px-4">
                <Send size={18} />
              </Button>
            </form>
          </div>
        </Card>

        {/* Output Preview */}
        <Card className="lg:col-span-1 h-full flex flex-col overflow-hidden border-white/10 bg-black/20">
          <div className="p-4 border-b border-white/10 bg-card/50 flex gap-4 text-sm font-display text-muted-foreground">
            <div className="flex items-center gap-2 text-primary"><Code2 size={16} /> blueprint.json</div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-[#0a0c10]">
            {project.blueprint ? (
              <pre className="text-xs font-mono text-green-400 whitespace-pre-wrap">
                {JSON.stringify(project.blueprint, null, 2)}
              </pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                <Code2 size={48} className="mb-4" />
                <p>Awaiting architecture generation...</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
