import mongoose, { Document, Schema, Types } from 'mongoose';

export type ClientAnswerStatus = 'Confirmed' | 'Answered';

export interface IClientAnswer extends Document {
  projectId: Types.ObjectId;
  pointId: string;
  question: string;
  quote: string;
  status: ClientAnswerStatus;
  answerText: string;
  originalLanguage?: string;
  translatedAnswerText?: string;
  translatedLanguage?: string;
  answeredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ClientAnswerSchema = new Schema<IClientAnswer>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
    },
    pointId: {
      type: String,
      required: [true, 'Requirement pointId is required'],
      trim: true,
    },
    question: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
    },
    quote: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Answered'],
      required: [true, 'Answer status is required'],
    },
    answerText: {
      type: String,
      required: [true, 'Client answer is required'],
      trim: true,
    },
    originalLanguage: {
      type: String,
      default: 'en',
      trim: true,
    },
    translatedAnswerText: {
      type: String,
      default: '',
      trim: true,
    },
    translatedLanguage: {
      type: String,
      default: '',
      trim: true,
    },
    answeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

ClientAnswerSchema.index({ projectId: 1 });
ClientAnswerSchema.index({ pointId: 1 });

export const ClientAnswer = mongoose.model<IClientAnswer>(
  'ClientAnswer',
  ClientAnswerSchema
);

