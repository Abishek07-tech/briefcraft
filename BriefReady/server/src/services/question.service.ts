import { AnalysisOutput, RequirementItem } from '../validators/analysis.schema';

export type QuestionPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface PrioritisedQuestion {
  pointId: string;
  question: string;
  priority: QuestionPriority;
  reason: string;
  originalQuote: string | null;
}

const HIGH_IMPACT_KEYWORDS = [
  'payment',
  'budget',
  'cost',
  'price',
  'deadline',
  'timeline',
  'delivery',
  'launch',
  'auth',
  'security',
  'login',
  'integration',
  'api',
  'database',
  'scope',
  'core',
  'checkout',
  'order',
];

const MEDIUM_IMPACT_KEYWORDS = [
  'mobile',
  'responsive',
  'performance',
  'fast',
  'hosting',
  'domain',
  'seo',
  'analytics',
  'admin',
  'dashboard',
  'notification',
  'email',
];

function determinePriority(item: RequirementItem): {
  priority: QuestionPriority;
  reason: string;
} {
  const combined = `${item.title} ${item.description} ${item.explanation}`.toLowerCase();

  if (
    item.classification === 'MISSING' &&
    HIGH_IMPACT_KEYWORDS.some((kw) => combined.includes(kw))
  ) {
    return {
      priority: 'HIGH',
      reason: 'Missing critical scope, cost, timeline, or security decision.',
    };
  }

  if (HIGH_IMPACT_KEYWORDS.some((kw) => combined.includes(kw))) {
    return {
      priority: 'HIGH',
      reason: 'Directly affects project cost, timeline, or core functionality.',
    };
  }

  if (
    item.classification === 'MISSING' ||
    MEDIUM_IMPACT_KEYWORDS.some((kw) => combined.includes(kw))
  ) {
    return {
      priority: 'MEDIUM',
      reason: 'Affects technical architecture, UX, or non-functional requirements.',
    };
  }

  return {
    priority: 'LOW',
    reason: 'Clarifies secondary details or visual preferences.',
  };
}

const PRIORITY_ORDER: Record<QuestionPriority, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

export function prioritiseQuestionsFromAnalysis(
  analysis: Pick<AnalysisOutput, 'unclearRequirements' | 'missingRequirements'>
): PrioritisedQuestion[] {
  const items: RequirementItem[] = [
    ...analysis.missingRequirements,
    ...analysis.unclearRequirements,
  ];

  if (items.length === 0) {
    return [];
  }

  const questions: PrioritisedQuestion[] = items.map((item, index) => {
    const { priority, reason } = determinePriority(item);
    return {
      pointId: `q_${index + 1}`,
      question: `Could you clarify "${item.title}"? ${item.description}`,
      priority,
      reason,
      originalQuote: item.originalQuote,
    };
  });

  return questions.sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );
}

