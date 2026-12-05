import mongoose, { Document, Schema } from 'mongoose';

export type RequirementLabel = 'Confirmed' | 'Unclear' | 'Missing';
export type WrongGuessCost = 'High' | 'Medium' | 'Low';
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

export interface IRequirementPoint {
  pointId: string;
  label: RequirementLabel;
  topic: string;
  quote: string | null;
  note: string;
  clientStatus?: ClientDecisionStatus;
  clientComment?: string;
  confirmedAt?: Date | null;
  version?: number;
}

export interface IRiskItem {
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

export interface IActivityEvent {
  eventType: string;
  actor: 'Freelancer' | 'Client' | 'System';
  details: string;
  timestamp: Date;
}

export interface IVagueWord {
  word: string;
  quote: string;
}

export interface IClarificationQuestion {
  text: string;
  wrongGuessCost: WrongGuessCost;
  reason: string;
}

export interface IProjectAnalysis {
  points: IRequirementPoint[];
  vagueWords: IVagueWord[];
  questions: IClarificationQuestion[];
}

export interface IProjectBrief {
  content: string;
  checklist: string[];
  updatedAt: Date | null;
}

export interface IBriefTranslation {
  language: string;
  content: string;
  updatedAt: Date;
}

export interface IProject extends Document {
  title: string;
  originalText: string;
  description: string;
  status: ProjectStatus;
  analysis: IProjectAnalysis;
  brief: IProjectBrief;
  risks: IRiskItem[];
  reviewStatus: ReviewStatus;
  activityLog: IActivityEvent[];
  freelancerLanguage: string;
  clientLanguage: string;
  briefTranslations: IBriefTranslation[];
  shareToken?: string;
  shareTokenExpiresAt?: Date | null;
  shareTokenRevoked?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RequirementPointSchema = new Schema<IRequirementPoint>(
  {
    pointId: { type: String, required: true, trim: true },
    label: {
      type: String,
      enum: ['Confirmed', 'Unclear', 'Missing'],
      required: true,
    },
    topic: { type: String, required: true, trim: true },
    quote: { type: String, default: null },
    note: { type: String, required: true, trim: true },
    clientStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Changes Requested', 'Rejected'],
      default: 'Pending',
    },
    clientComment: { type: String, default: '' },
    confirmedAt: { type: Date, default: null },
    version: { type: Number, default: 1 },
  },
  { _id: false }
);

const RiskItemSchema = new Schema<IRiskItem>(
  {
    riskId: { type: String, required: true },
    requirementTitle: { type: String, required: true },
    assumption: { type: String, required: true },
    uncertainty: { type: String, required: true },
    consequence: { type: String, required: true },
    impactLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      required: true,
    },
    recommendedQuestion: { type: String, required: true },
    evidence: { type: String, required: true },
    resolutionStatus: {
      type: String,
      enum: ['Open', 'Resolved'],
      default: 'Open',
    },
  },
  { _id: false }
);

const ActivityEventSchema = new Schema<IActivityEvent>(
  {
    eventType: { type: String, required: true },
    actor: {
      type: String,
      enum: ['Freelancer', 'Client', 'System'],
      required: true,
    },
    details: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const VagueWordSchema = new Schema<IVagueWord>(
  {
    word: { type: String, required: true, trim: true },
    quote: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ClarificationQuestionSchema = new Schema<IClarificationQuestion>(
  {
    text: { type: String, required: true, trim: true },
    wrongGuessCost: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      required: true,
    },
    reason: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    originalText: {
      type: String,
      required: [true, 'Original client request is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'analyzed', 'shared', 'confirmed'],
      default: 'draft',
    },
    analysis: {
      points: { type: [RequirementPointSchema], default: [] },
      vagueWords: { type: [VagueWordSchema], default: [] },
      questions: { type: [ClarificationQuestionSchema], default: [] },
    },
    brief: {
      content: { type: String, default: '' },
      checklist: { type: [String], default: [] },
      updatedAt: { type: Date, default: null },
    },
    risks: { type: [RiskItemSchema], default: [] },
    reviewStatus: {
      type: String,
      enum: [
        'Awaiting Review',
        'In Progress',
        'Changes Requested',
        'Partially Confirmed',
        'Fully Confirmed',
        'Rejected',
      ],
      default: 'Awaiting Review',
    },
    activityLog: { type: [ActivityEventSchema], default: [] },
    freelancerLanguage: { type: String, default: 'en', trim: true },
    clientLanguage: { type: String, default: 'en', trim: true },
    briefTranslations: {
      type: [
        {
          language: { type: String, required: true },
          content: { type: String, required: true },
          updatedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    shareTokenExpiresAt: {
      type: Date,
      default: null,
    },
    shareTokenRevoked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

ProjectSchema.index({ createdAt: -1 });

export const Project = mongoose.model<IProject>('Project', ProjectSchema);

