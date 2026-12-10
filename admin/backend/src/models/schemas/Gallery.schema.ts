import mongoose, { Schema, Document } from 'mongoose';
import type { GalleryItem as GalleryInterface } from '../types.ts';

export interface GalleryDocument extends Omit<GalleryInterface, 'id'>, Document {
  id: string;
}

export const GallerySchema = new Schema<GalleryDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    caption: { type: String, required: true },
    imageUrl: { type: String, required: true },
    clubId: { type: String, required: true },
    wingSlug: { type: String, required: true },
    eventName: { type: String, required: true },
    date: { type: String, required: true },
    photogName: { type: String, required: true },
    likes: { type: Number, default: 0 },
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

export const GalleryModel = mongoose.models.Gallery || mongoose.model<GalleryDocument>('Gallery', GallerySchema);
