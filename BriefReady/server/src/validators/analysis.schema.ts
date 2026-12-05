import { z } from 'zod';

export const RequirementStatusSchema = z.enum(['CONFIRMED', 'UNCLEAR', 'MISSING']);
export type RequirementStatus = z.infer<typeof RequirementStatusSchema>;

export const EvidenceStatusSchema = z.enum([
  'VERIFIED',
  'INVALID_QUOTE',
  'NOT_APPLICABLE',
]);
export type EvidenceStatus = z.infer<typeof EvidenceStatusSchema>;

export const RequirementItemSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    classification: RequirementStatusSchema,
    originalQuote: z.string().nullable(),
    evidenceStatus: EvidenceStatusSchema.default('NOT_APPLICABLE'),
    explanation: z.string().min(1),
  })
  .strict();

export type RequirementItem = z.infer<typeof RequirementItemSchema>;

export const VagueWordItemSchema = z
  .object({
    expression: z.string().min(1),
    originalQuote: z.string().min(1),
    whyVague: z.string().min(1),
    clarificationRequired: z.string().min(1),
  })
  .strict();

export type VagueWordItem = z.infer<typeof VagueWordItemSchema>;

export const AnalysisOutputSchema = z
  .object({
    projectSummary: z.string().min(1),
    confirmedRequirements: z.array(RequirementItemSchema),
    unclearRequirements: z.array(RequirementItemSchema),
    missingRequirements: z.array(RequirementItemSchema),
    vagueWords: z.array(VagueWordItemSchema),
    warnings: z.array(z.string()).default([]),
  })
  .strict();

export type AnalysisOutput = z.infer<typeof AnalysisOutputSchema>;

