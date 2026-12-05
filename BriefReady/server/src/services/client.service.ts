import { ClientAnswer, IClientAnswer } from '../models/ClientAnswer.model';
import { Project } from '../models/Project.model';
import { AppError } from '../utils/AppError';
import { hashShareToken, isShareTokenExpired } from './token.service';

export interface SubmitClientAnswerInput {
  pointId: string;
  question: string;
  quote?: string;
  status: 'Confirmed' | 'Answered';
  answerText: string;
}

export async function getProjectQuestions(projectId: string) {
  const project = await Project.findById(projectId).lean();
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  return project.analysis?.questions ?? [];
}

export async function submitClientAnswer(
  projectId: string,
  input: SubmitClientAnswerInput
): Promise<IClientAnswer> {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  const answer = await ClientAnswer.findOneAndUpdate(
    { projectId: project._id, pointId: input.pointId },
    {
      $set: {
        question: input.question,
        quote: input.quote ?? '',
        status: input.status,
        answerText: input.answerText,
        answeredAt: new Date(),
      },
    },
    { new: true, upsert: true, runValidators: true }
  );

  return answer;
}

export async function getClientAnswers(projectId: string) {
  const project = await Project.findById(projectId).lean();
  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  return ClientAnswer.find({ projectId }).sort({ answeredAt: -1 }).lean();
}

export async function getProjectByShareToken(rawToken: string) {
  const tokenHash = hashShareToken(rawToken);
  const project = await Project.findOne({ shareToken: tokenHash }).lean();

  if (!project) {
    throw new AppError('Invalid share token', 401, 'INVALID_SHARE_TOKEN');
  }

  if (project.shareTokenRevoked) {
    throw new AppError('Share token has been revoked', 401, 'REVOKED_SHARE_TOKEN');
  }

  if (isShareTokenExpired(project.shareTokenExpiresAt)) {
    throw new AppError('Share token has expired', 401, 'EXPIRED_SHARE_TOKEN');
  }

  const answers = await ClientAnswer.find({ projectId: project._id })
    .select('-_id -projectId -__v')
    .lean();

  return {
    title: project.title,
    status: project.status,
    brief: project.brief,
    questions: project.analysis?.questions ?? [],
    answers,
  };
}

