import mongoose, { Schema, Document } from 'mongoose';
import type { Announcement as AnnouncementInterface } from '../types.ts';

export interface AnnouncementDocument extends Omit<AnnouncementInterface, 'id'>, Document {
  id: string;
}

export const AnnouncementSchema = new Schema<AnnouncementDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    clubId: { type: String, required: true },
    wingSlug: { type: String },
    priority: { type: String, enum: ['urgent', 'important', 'general', 'competition'], default: 'general' },
    publishedAt: { type: String, required: true },
    authorName: { type: String, required: true },
    authorRole: { type: String, required: true },
    category: { type: String, required: true },
    pinned: { type: Boolean, default: false },
    attachmentName: { type: String },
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

export const AnnouncementModel = mongoose.models.Announcement || mongoose.model<AnnouncementDocument>('Announcement', AnnouncementSchema);
