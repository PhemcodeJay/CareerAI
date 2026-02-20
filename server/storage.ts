import { users, type User, type UpsertUser } from "@shared/models/auth";
import { jobs, applications, recruiterMessages, interviewSessions, type InsertJob, type InsertApplication, type InsertRecruiterMessage, type InsertInterviewSession, type UserProfileUpdate } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User profile
  updateUserProfile(userId: string, update: UserProfileUpdate): Promise<User>;
  
  // Jobs
  getJobs(userId: string): Promise<typeof jobs.$inferSelect[]>;
  createJob(job: InsertJob): Promise<typeof jobs.$inferSelect>;
  updateJobStatus(id: number, status: string): Promise<typeof jobs.$inferSelect>;
  deleteUserJobs(userId: string): Promise<void>;
  getJob(id: number): Promise<typeof jobs.$inferSelect | undefined>;

  // Applications
  getApplications(userId: string): Promise<(typeof applications.$inferSelect & { job?: typeof jobs.$inferSelect })[]>;
  createApplication(app: InsertApplication): Promise<typeof applications.$inferSelect>;

  // Networking
  getRecruiterMessages(userId: string): Promise<typeof recruiterMessages.$inferSelect[]>;
  createRecruiterMessage(msg: InsertRecruiterMessage): Promise<typeof recruiterMessages.$inferSelect>;

  // Interviews
  getInterviewSessions(userId: string): Promise<typeof interviewSessions.$inferSelect[]>;
  createInterviewSession(session: InsertInterviewSession): Promise<typeof interviewSessions.$inferSelect>;
}

export class DatabaseStorage implements IStorage {
  async updateUserProfile(userId: string, update: UserProfileUpdate): Promise<User> {
    const [user] = await db.update(users).set(update).where(eq(users.id, userId)).returning();
    return user;
  }

  async getJobs(userId: string) {
    return await db.select().from(jobs).where(eq(jobs.userId, userId)).orderBy(desc(jobs.matchScore), desc(jobs.createdAt));
  }

  async createJob(job: InsertJob) {
    const [newJob] = await db.insert(jobs).values(job).returning();
    return newJob;
  }

  async updateJobStatus(id: number, status: string) {
    const [updatedJob] = await db.update(jobs).set({ status }).where(eq(jobs.id, id)).returning();
    return updatedJob;
  }

  async deleteUserJobs(userId: string) {
    await db.delete(jobs).where(eq(jobs.userId, userId));
  }

  async getJob(id: number) {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job;
  }

  async getApplications(userId: string) {
    const apps = await db.select().from(applications).where(eq(applications.userId, userId)).orderBy(desc(applications.dateApplied));
    const userJobs = await this.getJobs(userId);
    return apps.map(app => ({
      ...app,
      job: userJobs.find(j => j.id === app.jobId)
    }));
  }

  async createApplication(app: InsertApplication) {
    const [newApp] = await db.insert(applications).values(app).returning();
    return newApp;
  }

  async getRecruiterMessages(userId: string) {
    return await db.select().from(recruiterMessages).where(eq(recruiterMessages.userId, userId)).orderBy(desc(recruiterMessages.createdAt));
  }

  async createRecruiterMessage(msg: InsertRecruiterMessage) {
    const [newMsg] = await db.insert(recruiterMessages).values(msg).returning();
    return newMsg;
  }

  async getInterviewSessions(userId: string) {
    return await db.select().from(interviewSessions).where(eq(interviewSessions.userId, userId)).orderBy(desc(interviewSessions.createdAt));
  }

  async createInterviewSession(session: InsertInterviewSession) {
    const [newSession] = await db.insert(interviewSessions).values(session).returning();
    return newSession;
  }
}

export const storage = new DatabaseStorage();