import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Customer form schema for validation
export const customerFormSchema = z.object({
  name: z.string().min(2, "Please enter a valid name (at least 2 characters)"),
  email: z.string().email("Please enter a valid email address"),
  daysToUnlock: z.array(z.string()).min(1, "Please select at least one day"),
});

export type CustomerFormData = z.infer<typeof customerFormSchema>;
