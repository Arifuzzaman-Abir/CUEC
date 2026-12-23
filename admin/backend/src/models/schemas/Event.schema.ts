import mongoose, { Schema, Document } from 'mongoose';
import type { ClubEvent as ClubEventInterface } from '../types.ts';

export interface EventDocument extends Omit<ClubEventInterface, 'id'>, Document {
  id: string;
}

const RegistrationSchema = new Schema(
  {
    id: { type: String, required: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    studentId: { type: String, required: true },
    email: { type: String, required: true },
    department: { type: String, required: true },
    registeredAt: { type: String, required: true },
    ticketCode: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
    wingSlug: { type: String },
    approvedBy: { type: String },
    approvedAt: { type: String },
  },
  { _id: false }
);

export const EventSchema = new Schema<EventDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    clubId: { type: String, required: true },
    wingSlug: { type: String, required: true },
    category: { type: String, required: true },
    kicker: { type: String },
    description: { type: String, required: true },
    fullDetails: { type: String, required: true },
    bannerUrl: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    registrationDeadline: { type: String, required: true },
    capacity: { type: Number, required: true },
    registeredCount: { type: Number, default: 0 },
    chiefGuests: [{ type: String }],
    tags: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ['upcoming', 'ongoing', 'completed', 'cancelled'], default: 'upcoming' },
    registrations: [RegistrationSchema],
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

export const EventModel = mongoose.models.Event || mongoose.model<EventDocument>('Event', EventSchema);
