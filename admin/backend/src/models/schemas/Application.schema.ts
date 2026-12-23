import mongoose, { Schema, Document } from 'mongoose';
import type { ControllerApplication as ApplicationInterface } from '../types.ts';

export interface ApplicationDocument extends Omit<ApplicationInterface, 'id'>, Document {
  id: string;
}

export const ApplicationSchema = new Schema<ApplicationDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    applicantName: { type: String, required: true },
    applicantEmail: { type: String, required: true },
    studentId: { type: String, required: true },
    department: { type: String, required: true },
    currentSemester: { type: String, required: true },
    cgpa: { type: String, required: true },
    targetClub: { type: String, required: true },
    targetWing: { type: String, required: true },
    statementOfIntent: { type: String, required: true },
    experience: { type: String, required: true },
    portfolioLink: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    submittedAt: { type: String, required: true },
    reviewedAt: { type: String },
    reviewedBy: { type: String },
    adminNotes: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const ApplicationModel = mongoose.models.Application || mongoose.model<ApplicationDocument>('Application', ApplicationSchema);
