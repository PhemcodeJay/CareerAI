import { pgTable, text, serial, integer, timestamp, real, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";
export * from "./models/chat";

export const jobs = pgTable("jobs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  company: text("company").notNull(),
  description: text("description"),
  matchScore: real("match_score"),
  status: text("status").default("Not Applied").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const applications = pgTable("applications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  jobId: integer("job_id").notNull().references(() => jobs.id),
  tailoredResume: text("tailored_resume"),
  coverLetter: text("cover_letter"),
  dateApplied: timestamp("date_applied").defaultNow().notNull(),
});

export const recruiterMessages = pgTable("recruiter_messages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  recruiterName: text("recruiter_name").notNull(),
  company: text("company").notNull(),
  jobTitle: text("job_title").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const interviewSessions = pgTable("interview_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  jobId: integer("job_id").references(() => jobs.id),
  question: text("question").notNull(),
  userAnswer: text("user_answer"),
  aiFeedback: text("ai_feedback"),
  score: real("score"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertJobSchema = createInsertSchema(jobs).omit({ id: true, createdAt: true });
export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true, dateApplied: true });
export const insertRecruiterMessageSchema = createInsertSchema(recruiterMessages).omit({ id: true, createdAt: true });
export const insertInterviewSessionSchema = createInsertSchema(interviewSessions).omit({ id: true, createdAt: true });

export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;

export type Application = typeof applications.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;

export type RecruiterMessage = typeof recruiterMessages.$inferSelect;
export type InsertRecruiterMessage = z.infer<typeof insertRecruiterMessageSchema>;

export type InterviewSession = typeof interviewSessions.$inferSelect;
export type InsertInterviewSession = z.infer<typeof insertInterviewSessionSchema>;

export const userProfileUpdateSchema = z.object({
  careerPath: z.string().optional(),
  resumeText: z.string().optional(),
  minMatchThreshold: z.number().min(0).max(1).optional()
});
export type UserProfileUpdate = z.infer<typeof userProfileUpdateSchema>;