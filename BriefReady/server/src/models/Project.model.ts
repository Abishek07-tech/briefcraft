import mongoose, { Document, Schema } from 'mongoose';

export type RequirementLabel = 'Confirmed' | 'Unclear' | 'Missing';
export type WrongGuessCost = 'High' | 'Medium' | 'Low';
export type ProjectStatus = 'draft' | 'analyzed' | 'shared' | 'confirmed';

export interface IRequirementPoint {
  pointId: string;
  label: RequirementLabel;
  topic: string;
  quote: string | null;
  note: string;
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

export interface IProject extends Document {
  title: string;
  originalText: string;
  description: string;
  status: ProjectStatus;
  analysis: IProjectAnalysis;
  brief: IProjectBrief;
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

