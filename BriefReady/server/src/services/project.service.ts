import { ClientAnswer } from '../models/ClientAnswer.model';
import {
  IClarificationQuestion,
  IProject,
  IRequirementPoint,
  Project,
} from '../models/Project.model';
import { AppError } from '../utils/AppError';
import { AnalysisOutput, RequirementItem } from '../validators/analysis.schema';
import { analyzeClientRequest } from './analysis.service';
import { prioritiseQuestionsFromAnalysis } from './question.service';
import { generateShareToken } from './token.service';

export interface CreateProjectInput {
  title: string;
  originalText: string;
  description?: string;
  runAnalysis?: boolean;
}

export interface ListProjectsQuery {
  page: number;
  limit: number;
  sortBy: 'createdAt' | 'updatedAt' | 'title';
  order: 'asc' | 'desc';
}

export interface UpdateBriefInput {
  content?: string;
  checklist?: string[];
}

function mapRequirementToPoint(
  item: RequirementItem,
  index: number
): IRequirementPoint {
  const labelMap: Record<RequirementItem['classification'], IRequirementPoint['label']> = {
    CONFIRMED: 'Confirmed',
    UNCLEAR: 'Unclear',
    MISSING: 'Missing',
  };

  return {
    pointId: `point_${String(index + 1).padStart(3, '0')}`,
    label: labelMap[item.classification],
    topic: item.title,
    quote: item.originalQuote,
    note: item.explanation,
  };
}

function mapAnalysisToProjectFields(analysis: AnalysisOutput): {
  points: IRequirementPoint[];
  vagueWords: { word: string; quote: string }[];
  questions: IClarificationQuestion[];
  summary: string;
} {
  const allItems: RequirementItem[] = [
    ...analysis.confirmedRequirements,
    ...analysis.unclearRequirements,
    ...analysis.missingRequirements,
  ];

  const points = allItems.map(mapRequirementToPoint);
  const vagueWords = analysis.vagueWords.map((vw) => ({
    word: vw.expression,
    quote: vw.originalQuote,
  }));

  const prioritised = prioritiseQuestionsFromAnalysis(analysis);
  const wrongGuessMap: Record<'HIGH' | 'MEDIUM' | 'LOW', IClarificationQuestion['wrongGuessCost']> = {
    HIGH: 'High',
    MEDIUM: 'Medium',
    LOW: 'Low',
  };

  const questions: IClarificationQuestion[] = prioritised.map((q) => ({
    text: q.question,
    wrongGuessCost: wrongGuessMap[q.priority],
    reason: q.reason,
  }));

  return {
    points,
    vagueWords,
    questions,
    summary: analysis.projectSummary,
  };
}

export async function createProject(
  input: CreateProjectInput
): Promise<IProject> {
  const shouldAnalyze = input.runAnalysis !== false;

  if (!shouldAnalyze) {
    return Project.create({
      title: input.title,
      originalText: input.originalText,
      description: input.description ?? '',
      status: 'draft',
    });
  }

  const analysis = await analyzeClientRequest(input.originalText);
  const mapped = mapAnalysisToProjectFields(analysis);

  return Project.create({
    title: input.title,
    originalText: input.originalText,
    description: input.description ?? '',
    status: 'analyzed',
    analysis: {
      points: mapped.points,
      vagueWords: mapped.vagueWords,
      questions: mapped.questions,
    },
    brief: {
      content: mapped.summary,
      checklist: [],
      updatedAt: new Date(),
    },
  });
}

export async function getProjects(query: ListProjectsQuery) {
  const skip = (query.page - 1) * query.limit;
  const sortOrder = query.order === 'asc' ? 1 : -1;

  const [projects, total] = await Promise.all([
    Project.find()
      .sort({ [query.sortBy]: sortOrder })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Project.countDocuments(),
  ]);

  return {
    projects,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getProjectById(id: string): Promise<IProject> {
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }
  return project;
}

export async function updateProjectBrief(
  id: string,
  input: UpdateBriefInput
): Promise<IProject> {
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  if (input.content !== undefined) {
    project.brief.content = input.content;
  }
  if (input.checklist !== undefined) {
    project.brief.checklist = input.checklist;
  }
  project.brief.updatedAt = new Date();

  await project.save();
  return project;
}

export async function deleteProject(id: string): Promise<void> {
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  await ClientAnswer.deleteMany({ projectId: project._id });
  await project.deleteOne();
}

export async function createProjectShareToken(id: string): Promise<{
  rawToken: string;
  expiresAt: Date;
}> {
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  const { rawToken, tokenHash, expiresAt } = generateShareToken();
  project.shareToken = tokenHash;
  project.shareTokenExpiresAt = expiresAt;
  project.shareTokenRevoked = false;
  project.status = 'shared';
  await project.save();

  return { rawToken, expiresAt };
}

export async function revokeProjectShareToken(id: string): Promise<void> {
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  project.shareTokenRevoked = true;
  await project.save();
}

