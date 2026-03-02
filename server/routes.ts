import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existingDomains = await storage.getTechDomains();
  if (existingDomains.length === 0) {
    await storage.createTechDomain({
      name: "React",
      category: "Frontend",
      description: "A JavaScript library for building user interfaces",
      pros: "Component-based, Virtual DOM, Large ecosystem",
      cons: "Steep learning curve, High pace of changes",
      snippets: [
        { title: "Hello World", code: "function App() { return <h1>Hello World</h1>; }", language: "tsx" }
      ]
    });
    
    await storage.createTechDomain({
      name: "Node.js",
      category: "Backend",
      description: "JavaScript runtime built on Chrome's V8 JavaScript engine",
      pros: "Asynchronous, Event-driven, Fast execution",
      cons: "Not ideal for CPU-intensive tasks",
      snippets: [
        { title: "HTTP Server", code: "const http = require('http');\nhttp.createServer((req, res) => { res.end('Hello'); }).listen(3000);", language: "javascript" }
      ]
    });
    
    await storage.createTechDomain({
      name: "PostgreSQL",
      category: "Database",
      description: "Open source object-relational database system",
      pros: "ACID compliant, Highly extensible, JSON support",
      cons: "Can be complex to scale horizontally",
      snippets: [
        { title: "Select Users", code: "SELECT * FROM users WHERE active = true;", language: "sql" }
      ]
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.techDomains.list.path, async (req, res) => {
    const domains = await storage.getTechDomains();
    res.json(domains);
  });

  app.get(api.projects.list.path, async (req, res) => {
    const projectList = await storage.getProjects();
    res.json(projectList);
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.post(api.projects.create.path, async (req, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.projects.update.path, async (req, res) => {
    try {
      const input = api.projects.update.input.parse(req.body);
      const project = await storage.updateProject(Number(req.params.id), input);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.projects.delete.path, async (req, res) => {
    await storage.deleteProject(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.projects.generatePlan.path, async (req, res) => {
    try {
      const input = api.projects.generatePlan.input.parse(req.body);
      const project = await storage.getProject(Number(req.params.id));
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      // Mock generation of blueprint and README
      const blueprint = {
        name: project.name,
        architecture: {
          frontend: "Next.js",
          backend: "Node.js + Express",
          database: "PostgreSQL",
          orm: "Prisma"
        },
        promptUsed: input.prompt
      };
      
      const readme = `# ${project.name}\n\nGenerated with VEDA.\n\n## Stack\n- Frontend: Next.js\n- Backend: Node.js + Express\n- Database: PostgreSQL`;
      
      const updatedProject = await storage.updateProject(project.id, {
        prompt: input.prompt,
        blueprint: blueprint,
        readme: readme,
        status: 'blueprint_ready'
      });
      
      res.json(updatedProject);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Call seed database
  seedDatabase().catch(console.error);

  return httpServer;
}
