import mongoose, { Schema, Document } from 'mongoose';
import type { User as UserInterface, UserRole } from '../types.ts';

export interface UserDocument extends Omit<UserInterface, 'id'>, Document {
  id: string;
}

export const UserSchema = new Schema<UserDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    studentId: { type: String, required: true },
    department: { type: String, required: true },
    batch: { type: String },
    semester: { type: String },
    role: { type: String, default: 'user' },
    avatar: { type: String },
    phone: { type: String },
    joinedAt: { type: String, required: true },
    clubAffiliation: { type: String },
    assignedWing: { type: String },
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

export const UserModel = mongoose.models.User || mongoose.model<UserDocument>('User', UserSchema);
