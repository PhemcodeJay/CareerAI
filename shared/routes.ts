import { z } from 'zod';
import { insertJobSchema, insertApplicationSchema, insertRecruiterMessageSchema, insertInterviewSessionSchema, jobs, applications, recruiterMessages, interviewSessions, userProfileUpdateSchema } from './schema';
import { users } from './models/auth';

export { userProfileUpdateSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  profile: {
    get: {
      method: 'GET' as const,
      path: '/api/profile' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/profile' as const,
      input: userProfileUpdateSchema,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  jobs: {
    list: {
      method: 'GET' as const,
      path: '/api/jobs' as const,
      responses: {
        200: z.array(z.custom<typeof jobs.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    refresh: {
      method: 'POST' as const,
      path: '/api/jobs/refresh' as const,
      responses: {
        200: z.object({ count: z.number() }),
        401: errorSchemas.unauthorized,
      }
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/jobs/:id/status' as const,
      input: z.object({ status: z.string() }),
      responses: {
        200: z.custom<typeof jobs.$inferSelect>(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    },
    apply: {
      method: 'POST' as const,
      path: '/api/jobs/:id/apply' as const,
      responses: {
        201: z.custom<typeof applications.$inferSelect>(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    }
  },
  applications: {
    list: {
      method: 'GET' as const,
      path: '/api/applications' as const,
      responses: {
        200: z.array(z.custom<typeof applications.$inferSelect & { job?: typeof jobs.$inferSelect }>()),
        401: errorSchemas.unauthorized,
      }
    }
  },
  interviews: {
    list: {
      method: 'GET' as const,
      path: '/api/interviews' as const,
      responses: {
        200: z.array(z.custom<typeof interviewSessions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    generateQuestions: {
      method: 'POST' as const,
      path: '/api/interviews/questions' as const,
      input: z.object({ jobId: z.number().optional() }),
      responses: {
        200: z.object({ questions: z.array(z.string()) }),
        401: errorSchemas.unauthorized,
      }
    },
    answer: {
      method: 'POST' as const,
      path: '/api/interviews/answer' as const,
      input: z.object({ 
        jobId: z.number().optional(), 
        question: z.string(), 
        answer: z.string() 
      }),
      responses: {
        200: z.object({ 
          feedback: z.string(), 
          score: z.number(), 
          isComplete: z.boolean().optional() 
        }),
        401: errorSchemas.unauthorized,
      }
    }
  },
  networking: {
    list: {
      method: 'GET' as const,
      path: '/api/networking/messages' as const,
      responses: {
        200: z.array(z.custom<typeof recruiterMessages.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    generate: {
      method: 'POST' as const,
      path: '/api/networking/generate' as const,
      input: z.object({
        recruiterName: z.string(),
        company: z.string(),
        jobTitle: z.string(),
        type: z.enum(['outreach', 'followup', 'referral'])
      }),
      responses: {
        200: z.object({ message: z.string() }),
        401: errorSchemas.unauthorized,
      }
    },
    save: {
      method: 'POST' as const,
      path: '/api/networking/messages' as const,
      input: insertRecruiterMessageSchema,
      responses: {
        201: z.custom<typeof recruiterMessages.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  stats: {
    get: {
      method: 'GET' as const,
      path: '/api/stats' as const,
      responses: {
        200: z.any(),
        401: errorSchemas.unauthorized,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}