import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  orgId: integer("org_id").references(() => organizations.id),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").references(() => organizations.id),
  name: text("name").notNull(),
  prompt: text("prompt"),
  blueprint: jsonb("blueprint"),
  readme: text("readme"),
  status: text("status").default('draft'), // e.g. draft, planning, blueprint_ready, db_schema_generated, backend_created, frontend_created, storage_configured, packaging_complete
  createdAt: timestamp("created_at").defaultNow(),
});

export const techDomains = pgTable("tech_domains", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  pros: text("pros"),
  cons: text("cons"),
  snippets: jsonb("snippets"), // Array of { title, code, language }
});

export const insertOrgSchema = createInsertSchema(organizations).omit({ id: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true });
export const insertTechDomainSchema = createInsertSchema(techDomains).omit({ id: true });

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = z.infer<typeof insertOrgSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type UpdateProjectRequest = Partial<InsertProject>;

export type TechDomain = typeof techDomains.$inferSelect;
export type InsertTechDomain = z.infer<typeof insertTechDomainSchema>;

export type TechDomainSnippet = {
  title: string;
  code: string;
  language: string;
};
