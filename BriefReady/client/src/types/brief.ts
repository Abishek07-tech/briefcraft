export type RequirementLabel = 'Confirmed' | 'Unclear' | 'Missing';
export type ProjectStatus = 'draft' | 'analyzed' | 'shared' | 'confirmed';
export type ClientDecisionStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Changes Requested'
  | 'Rejected';
export type RiskImpactLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type ReviewStatus =
  | 'Awaiting Review'
  | 'In Progress'
  | 'Changes Requested'
  | 'Partially Confirmed'
  | 'Fully Confirmed'
  | 'Rejected';

export interface RequirementPoint {
  pointId: string;
  label: RequirementLabel;
  topic: string;
  quote: string | null;
  note: string;
  clientStatus?: ClientDecisionStatus;
  clientComment?: string;
  confirmedAt?: string | null;
  version?: number;
}

export interface RiskItem {
  riskId: string;
  requirementTitle: string;
  assumption: string;
  uncertainty: string;
  consequence: string;
  impactLevel: RiskImpactLevel;
  recommendedQuestion: string;
  evidence: string;
  resolutionStatus: 'Open' | 'Resolved';
}

export interface ActivityEvent {
  eventType: string;
  actor: 'Freelancer' | 'Client' | 'System';
  details: string;
  timestamp: string;
}

export interface VagueWord {
  word: string;
  quote: string;
}

export interface ClarificationQuestion {
  text: string;
  wrongGuessCost: 'High' | 'Medium' | 'Low';
  reason: string;
}

export interface ProjectBrief {
  content: string;
  checklist: string[];
  updatedAt: string | null;
}

export interface Project {
  _id: string;
  title: string;
  originalText: string;
  description: string;
  status: ProjectStatus;
  analysis: {
    points: RequirementPoint[];
    vagueWords: VagueWord[];
    questions: ClarificationQuestion[];
  };
  brief: ProjectBrief;
  risks?: RiskItem[];
  reviewStatus?: ReviewStatus;
  activityLog?: ActivityEvent[];
  shareToken?: string;
  shareTokenExpiresAt?: string | null;
  shareTokenRevoked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClientAnswer {
  _id?: string;
  projectId?: string;
  pointId: string;
  question: string;
  quote: string;
  status: 'Confirmed' | 'Answered';
  answerText: string;
  answeredAt: string;
}

export interface PublicProjectView {
  title: string;
  status: ProjectStatus;
  reviewStatus: ReviewStatus;
  brief: ProjectBrief;
  points: RequirementPoint[];
  questions: ClarificationQuestion[];
  answers: ClientAnswer[];
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  company: string;
}

