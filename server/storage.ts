import { db } from "./db";
import { eq } from "drizzle-orm";
import {
  projects,
  techDomains,
  type InsertProject,
  type Project,
  type UpdateProjectRequest,
  type TechDomain
} from "@shared/schema";

export interface IStorage {
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, project: UpdateProjectRequest): Promise<Project>;
  deleteProject(id: number): Promise<void>;
  
  getTechDomains(): Promise<TechDomain[]>;
  createTechDomain(domain: Omit<TechDomain, "id">): Promise<TechDomain>;
}

export class DatabaseStorage implements IStorage {
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects);
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async updateProject(id: number, updateData: UpdateProjectRequest): Promise<Project> {
    const [project] = await db
      .update(projects)
      .set(updateData)
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  async getTechDomains(): Promise<TechDomain[]> {
    return await db.select().from(techDomains);
  }

  async createTechDomain(domain: Omit<TechDomain, "id">): Promise<TechDomain> {
    const [techDomain] = await db.insert(techDomains).values(domain).returning();
    return techDomain;
  }
}

export const storage = new DatabaseStorage();
