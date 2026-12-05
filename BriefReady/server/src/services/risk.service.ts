import { z } from 'zod';
import { IRiskItem, Project } from '../models/Project.model';
import { AppError } from '../utils/AppError';
import { callGemini, GeminiCaller } from './gemini.service';

export const RiskItemOutputSchema = z.object({
  requirementTitle: z.string().min(1),
  assumption: z.string().min(1),
  uncertainty: z.string().min(1),
  consequence: z.string().min(1),
  impactLevel: z.enum(['Low', 'Medium', 'High', 'Critical']),
  recommendedQuestion: z.string().min(1),
  evidence: z.string().min(1),
});

export const RisksResponseSchema = z.object({
  risks: z.array(RiskItemOutputSchema),
});

const RISK_SYSTEM_INSTRUCTION = `You are BriefCraft AI's Wrong-Guess Cost analyzer.
Given a client's original request and its unclear/missing requirements, identify the risks of making wrong assumptions.
Return ONLY valid JSON:
{
  "risks": [
    {
      "requirementTitle": "string",
      "assumption": "What a freelancer might incorrectly assume",
      "uncertainty": "Why the original request is insufficient",
      "consequence": "What happens if the assumption is wrong (rework, delay, scope creep, etc.)",
      "impactLevel": "Low" | "Medium" | "High" | "Critical",
      "recommendedQuestion": "Exact question to ask the client",
      "evidence": "Verbatim quote from original request or 'Missing from original request'"
    }
  ]
}
Do NOT invent exact dollar amounts unless explicitly supported by project inputs.`;

export async function generateWrongGuessRisks(
  projectId: string,
  caller: GeminiCaller = callGemini
): Promise<IRiskItem[]> {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  const uncertainPoints = (project.analysis?.points ?? []).filter(
    (p) => p.label === 'Unclear' || p.label === 'Missing'
  );

  const prompt = `Original Client Request:\n"""\n${project.originalText}\n"""\n\nUnclear / Missing Requirements:\n${
    uncertainPoints.length > 0
      ? uncertainPoints.map((p) => `- [${p.label}] ${p.topic}: ${p.note}`).join('\n')
      : 'Analyze the original request for any implicit assumptions.'
  }`;

  const raw = await caller({
    prompt,
    systemInstruction: RISK_SYSTEM_INSTRUCTION,
  });

  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = RisksResponseSchema.safeParse(JSON.parse(cleaned));
  if (!parsed.success) {
    throw new AppError('Invalid risk analysis output from AI', 422, 'INVALID_RISK_OUTPUT');
  }

  const risks: IRiskItem[] = parsed.data.risks.map((r, idx) => ({
    ...r,
    riskId: `risk_${idx + 1}`,
    resolutionStatus: 'Open',
  }));

  project.risks = risks;
  project.activityLog.push({
    eventType: 'RISK_ANALYSIS_GENERATED',
    actor: 'System',
    details: `Generated ${risks.length} Wrong-Guess Cost risk(s).`,
    timestamp: new Date(),
  });
  await project.save();

  return risks;
}

export async function updateRiskResolution(
  projectId: string,
  riskId: string,
  resolutionStatus: 'Open' | 'Resolved'
): Promise<IRiskItem[]> {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  const risk = project.risks.find((r) => r.riskId === riskId);
  if (!risk) {
    throw new AppError('Risk item not found', 404, 'RISK_NOT_FOUND');
  }

  risk.resolutionStatus = resolutionStatus;
  project.activityLog.push({
    eventType: 'RISK_STATUS_UPDATED',
    actor: 'Freelancer',
    details: `Marked risk "${risk.requirementTitle}" as ${resolutionStatus}.`,
    timestamp: new Date(),
  });
  await project.save();

  return project.risks;
}

