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
    reviewStatus: project.reviewStatus ?? 'Awaiting Review',
    brief: project.brief,
    points: project.analysis?.points ?? [],
    questions: project.analysis?.questions ?? [],
    answers,
  };
}

export interface RequirementDecisionInput {
  pointId: string;
  decision: 'Confirmed' | 'Changes Requested' | 'Rejected';
  comment?: string;
}

export async function submitPublicClientReview(
  rawToken: string,
  answers: { pointId: string; question: string; answerText: string }[],
  requirementDecisions: RequirementDecisionInput[] = []
) {
  const tokenHash = hashShareToken(rawToken);
  const project = await Project.findOne({ shareToken: tokenHash });

  if (!project) {
    throw new AppError('Invalid share token', 401, 'INVALID_SHARE_TOKEN');
  }
  if (project.shareTokenRevoked) {
    throw new AppError('Share token has been revoked', 401, 'REVOKED_SHARE_TOKEN');
  }
  if (isShareTokenExpired(project.shareTokenExpiresAt)) {
    throw new AppError('Share token has expired', 401, 'EXPIRED_SHARE_TOKEN');
  }

  for (const item of answers) {
    if (!item.answerText.trim()) continue;
    await ClientAnswer.findOneAndUpdate(
      { projectId: project._id, pointId: item.pointId },
      {
        $set: {
          question: item.question,
          quote: '',
          status: 'Answered',
          answerText: item.answerText.trim(),
          answeredAt: new Date(),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );
  }

  if (requirementDecisions.length > 0 && project.analysis?.points) {
    for (const dec of requirementDecisions) {
      const pt = project.analysis.points.find((p) => p.pointId === dec.pointId);
      if (!pt) continue;
      pt.clientStatus = dec.decision;
      if (dec.comment !== undefined) {
        pt.clientComment = dec.comment.trim();
      }
      if (dec.decision === 'Confirmed') {
        pt.confirmedAt = new Date();
      }
      pt.version = pt.version ?? 1;
    }
  }

  const points = project.analysis?.points ?? [];
  const hasChangesRequested = points.some((p) => p.clientStatus === 'Changes Requested');
  const hasRejected = points.some((p) => p.clientStatus === 'Rejected');
  const allConfirmed =
    points.length > 0 && points.every((p) => p.clientStatus === 'Confirmed');
  const someConfirmed = points.some((p) => p.clientStatus === 'Confirmed');

  if (hasChangesRequested) {
    project.reviewStatus = 'Changes Requested';
  } else if (hasRejected && !someConfirmed) {
    project.reviewStatus = 'Rejected';
  } else if (allConfirmed || (points.length === 0 && answers.length > 0)) {
    project.reviewStatus = 'Fully Confirmed';
    project.status = 'confirmed';
  } else if (someConfirmed) {
    project.reviewStatus = 'Partially Confirmed';
  } else {
    project.reviewStatus = 'In Progress';
  }

  project.activityLog.push({
    eventType: 'CLIENT_REVIEW_SUBMITTED',
    actor: 'Client',
    details: `Client submitted review (${project.reviewStatus}).`,
    timestamp: new Date(),
  });

  await project.save();

  return {
    status: project.status,
    reviewStatus: project.reviewStatus,
  };
}

