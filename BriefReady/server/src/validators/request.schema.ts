import { z } from 'zod';

export const ObjectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ObjectId');

export const ProjectIdParamSchema = z.object({
  id: ObjectIdSchema,
});

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['createdAt', 'updatedAt', 'title']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export const AnalyzeRequestSchema = z
  .object({
    originalText: z
      .string()
      .trim()
      .min(1, 'Client request text cannot be empty')
      .max(20000, 'Client request text exceeds maximum length of 20000 characters'),
  })
  .strict();

export const CreateProjectSchema = z
  .object({
    title: z.string().trim().min(1, 'Project title is required').max(200),
    originalText: z
      .string()
      .trim()
      .min(1, 'Original client request is required')
      .max(20000),
    description: z.string().trim().max(2000).optional().default(''),
    runAnalysis: z.boolean().optional().default(true),
  })
  .strict();

export const UpdateBriefSchema = z
  .object({
    content: z.string().trim().max(50000).optional(),
    checklist: z.array(z.string().trim().min(1).max(500)).max(100).optional(),
  })
  .strict()
  .refine(
    (data) => data.content !== undefined || data.checklist !== undefined,
    { message: 'At least one of content or checklist must be provided' }
  );

export const SubmitClientAnswerSchema = z
  .object({
    pointId: z.string().trim().min(1).max(100),
    question: z.string().trim().min(1).max(500),
    quote: z.string().trim().max(2000).optional().default(''),
    status: z.enum(['Confirmed', 'Answered']),
    answerText: z.string().trim().min(1, 'Answer text is required').max(5000),
  })
  .strict();

export const ShareTokenParamSchema = z.object({
  token: z.string().trim().min(16, 'Invalid share token').max(128),
});

