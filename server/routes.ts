import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { matchJob, tailorResume, generateCoverLetter, generateInterviewQuestions, evaluateInterviewAnswer, generateNetworkingMessage, fetchJobs } from "./ai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);
  
  app.patch(api.profile.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.profile.update.input.parse(req.body);
      const user = await storage.updateUserProfile(req.user.claims.sub, input);
      res.json(user);
    } catch(err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.jobs.list.path, isAuthenticated, async (req: any, res) => {
    const jobs = await storage.getJobs(req.user.claims.sub);
    res.json(jobs);
  });

  app.post(api.jobs.refresh.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const user = await authStorage.getUser(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    
    await storage.deleteUserJobs(userId);
    const fetchedJobs = await fetchJobs(user.careerPath || "Software Engineer");
    let count = 0;
    
    for (const job of fetchedJobs) {
      const matchScore = await matchJob(user.resumeText || "", job.description || "");
      if (matchScore >= (user.minMatchThreshold || 0.75)) {
        await storage.createJob({
          userId,
          title: job.title || "Unknown",
          company: job.company_name || job.company || "Unknown",
          description: (job.description || "").slice(0, 2000),
          matchScore,
          status: "Not Applied"
        });
        count++;
      }
    }
    
    res.json({ count });
  });

  app.patch(api.jobs.updateStatus.path, isAuthenticated, async (req: any, res) => {
    try {
      const { status } = api.jobs.updateStatus.input.parse(req.body);
      const job = await storage.updateJobStatus(Number(req.params.id), status);
      res.json(job);
    } catch(err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.jobs.apply.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const jobId = Number(req.params.id);
    const job = await storage.getJob(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const user = await authStorage.getUser(userId);
    
    const tailoredResume = await tailorResume(user?.resumeText || "", job.description || "");
    const coverLetter = await generateCoverLetter(user?.resumeText || "", job.description || "", user?.careerPath || "Software Engineer");
    
    const appRecord = await storage.createApplication({
      userId,
      jobId,
      tailoredResume,
      coverLetter
    });
    
    await storage.updateJobStatus(jobId, "Applied");
    
    res.status(201).json(appRecord);
  });

  app.get(api.applications.list.path, isAuthenticated, async (req: any, res) => {
    const apps = await storage.getApplications(req.user.claims.sub);
    res.json(apps);
  });

  app.get(api.interviews.list.path, isAuthenticated, async (req: any, res) => {
    const interviews = await storage.getInterviewSessions(req.user.claims.sub);
    res.json(interviews);
  });

  app.post(api.interviews.generateQuestions.path, isAuthenticated, async (req: any, res) => {
    const input = api.interviews.generateQuestions.input.parse(req.body);
    const userId = req.user.claims.sub;
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const user = await authStorage.getUser(userId);
    
    let jobDesc = "General Software Engineering";
    if (input.jobId) {
      const job = await storage.getJob(input.jobId);
      if (job) jobDesc = job.description || "";
    }
    
    const questions = await generateInterviewQuestions(user?.resumeText || "", jobDesc, user?.careerPath || "Software Engineer");
    res.json({ questions });
  });

  app.post(api.interviews.answer.path, isAuthenticated, async (req: any, res) => {
    const input = api.interviews.answer.input.parse(req.body);
    const userId = req.user.claims.sub;
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const user = await authStorage.getUser(userId);
    
    let jobDesc = "General Software Engineering";
    if (input.jobId) {
      const job = await storage.getJob(input.jobId);
      if (job) jobDesc = job.description || "";
    }
    
    const { feedback, score } = await evaluateInterviewAnswer(input.question, input.answer, jobDesc);
    
    await storage.createInterviewSession({
      userId,
      jobId: input.jobId,
      question: input.question,
      userAnswer: input.answer,
      aiFeedback: feedback,
      score
    });
    
    res.json({ feedback, score, isComplete: false });
  });

  app.get(api.networking.list.path, isAuthenticated, async (req: any, res) => {
    const msgs = await storage.getRecruiterMessages(req.user.claims.sub);
    res.json(msgs);
  });

  app.post(api.networking.generate.path, isAuthenticated, async (req: any, res) => {
    const input = api.networking.generate.input.parse(req.body);
    const userId = req.user.claims.sub;
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const user = await authStorage.getUser(userId);
    
    const message = await generateNetworkingMessage(
      user?.resumeText || "Experienced professional",
      input.recruiterName,
      input.company,
      input.jobTitle,
      input.type
    );
    res.json({ message });
  });

  app.post(api.networking.save.path, isAuthenticated, async (req: any, res) => {
    const input = api.networking.save.input.parse({ ...req.body, userId: req.user.claims.sub });
    const msg = await storage.createRecruiterMessage(input);
    res.status(201).json(msg);
  });

  app.get(api.stats.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const jobs = await storage.getJobs(userId);
    const apps = await storage.getApplications(userId);
    const interviews = await storage.getInterviewSessions(userId);
    const messages = await storage.getRecruiterMessages(userId);
    
    res.json({
      totalJobs: jobs.length,
      applied: jobs.filter(j => j.status === 'Applied').length,
      interviews: jobs.filter(j => j.status === 'Interview').length,
      offers: jobs.filter(j => j.status === 'Offer').length,
      rejected: jobs.filter(j => j.status === 'Rejected').length,
      avgMatch: jobs.length > 0 ? jobs.reduce((acc, curr) => acc + (curr.matchScore || 0), 0) / jobs.length : 0,
      avgInterview: interviews.length > 0 ? interviews.reduce((acc, curr) => acc + (curr.score || 0), 0) / interviews.length : 0,
      messagesCount: messages.length,
      statusCounts: {
        'Not Applied': jobs.filter(j => j.status === 'Not Applied').length,
        'Applied': jobs.filter(j => j.status === 'Applied').length,
        'Interview': jobs.filter(j => j.status === 'Interview').length,
        'Offer': jobs.filter(j => j.status === 'Offer').length,
        'Rejected': jobs.filter(j => j.status === 'Rejected').length,
      }
    });
  });

  return httpServer;
}