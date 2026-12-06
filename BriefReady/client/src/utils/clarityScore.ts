import { Project } from '../types/brief';

export interface ClarityScoreResult {
  score: number;
  isReadyToStart: boolean;
  confirmedCount: number;
  totalPoints: number;
  answeredCount: number;
  totalQuestions: number;
}

export const CLARITY_THRESHOLD = 85;

export function calculateClarityScore(
  project: Project,
  answersCount = 0
): ClarityScoreResult {
  const points = project.analysis?.points ?? [];
  const questions = project.analysis?.questions ?? [];

  const totalPoints = points.length;
  const confirmedCount = points.filter(
    (p) => p.clientStatus === 'Confirmed' || p.label === 'Confirmed'
  ).length;

  const totalQuestions = questions.length;
  const answeredCount = Math.min(answersCount, totalQuestions);

  if (totalPoints === 0 && totalQuestions === 0) {
    return {
      score: 0,
      isReadyToStart: false,
      confirmedCount: 0,
      totalPoints: 0,
      answeredCount: 0,
      totalQuestions: 0,
    };
  }

  const reqScore = totalPoints > 0 ? (confirmedCount / totalPoints) * 60 : 60;
  const qScore =
    totalQuestions > 0 ? (answeredCount / totalQuestions) * 40 : 40;

  const score = Math.round(reqScore + qScore);

  return {
    score,
    isReadyToStart: score >= CLARITY_THRESHOLD,
    confirmedCount,
    totalPoints,
    answeredCount,
    totalQuestions,
  };
}

