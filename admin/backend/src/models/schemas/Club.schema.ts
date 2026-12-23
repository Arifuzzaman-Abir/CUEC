import mongoose, { Schema, Document } from 'mongoose';
import type { Club as ClubInterface } from '../types.ts';

export interface ClubDocument extends Omit<ClubInterface, 'id'>, Document {
  id: string;
}

const ConvenerSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    designation: { type: String, required: true },
    department: { type: String, required: true },
    avatar: { type: String, required: true },
    email: { type: String, required: true },
  },
  { _id: false }
);

const WingSchema = new Schema(
  {
    id: { type: String, required: true },
    clubId: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    kicker: { type: String, required: true },
    badge: { type: String, required: true },
    iconName: { type: String, required: true },
    shortDesc: { type: String, required: true },
    fullDesc: { type: String, required: true },
    bannerUrl: { type: String, required: true },
    vision: { type: String, required: true },
    weeklySchedule: { type: String, required: true },
    roomLocation: { type: String, required: true },
    conveners: [ConvenerSchema],
  },
  { _id: false }
);

export const ClubSchema = new Schema<ClubDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    shortCode: { type: String, required: true },
    categoryName: { type: String, required: true },
    motto: { type: String, required: true },
    establishedYear: { type: Number, required: true },
    totalMembers: { type: Number, required: true },
    logoUrl: { type: String, required: true },
    email: { type: String, required: true },
    hotline: { type: String, required: true },
    presidentName: { type: String, required: true },
    advisorName: { type: String, required: true },
    advisorDesignation: { type: String, required: true },
    wings: [WingSchema],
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

export const ClubModel = mongoose.models.Club || mongoose.model<ClubDocument>('Club', ClubSchema);
