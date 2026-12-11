import mongoose from 'mongoose';
import { logger } from '../utils/logger.ts';
import {
  UserModel,
  ClubModel,
  EventModel,
  AnnouncementModel,
  GalleryModel,
  ApplicationModel,
} from '../models/schemas/index.ts';
import { db } from '../models/db.ts';

export interface MongoStatus {
  isConnected: boolean;
  uri?: string;
  databaseName?: string;
}

export const mongoConnectionState: MongoStatus = {
  isConnected: false,
};

function getValidMongoUri(): string | null {
  const raw = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith('mongodb://') || trimmed.startsWith('mongodb+srv://')) {
    return trimmed;
  }
  return null;
}

/**
 * Initializes MongoDB connection via Mongoose.
 * If a valid MongoDB URI is provided, connects and syncs collections.
 * If no valid URI is provided, operates cleanly with the local document store.
 */
export async function initializeMongoDB(): Promise<MongoStatus> {
  const validUri = getValidMongoUri();
  
  if (!validUri) {
    logger.info('[MongoDB] No external MONGODB_URI provided. Operating with persistent local document store.');
    return mongoConnectionState;
  }

  try {
    mongoose.set('bufferCommands', false);
    logger.info('[MongoDB] Connecting to MongoDB instance via Mongoose...');
    await mongoose.connect(validUri, {
      serverSelectionTimeoutMS: 5000,
    });

    mongoConnectionState.isConnected = true;
    mongoConnectionState.uri = validUri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
    mongoConnectionState.databaseName = mongoose.connection.name;

    logger.info(`[MongoDB] Connected successfully to database: ${mongoose.connection.name}`);

    // Seed/sync initial data into MongoDB collections if empty
    await seedMongoDBIfEmpty();

    return mongoConnectionState;
  } catch (err: any) {
    logger.warn('[MongoDB] MongoDB connection notice (continuing with local document store fallback):', err.message);
    mongoConnectionState.isConnected = false;
    return mongoConnectionState;
  }
}

async function seedMongoDBIfEmpty() {
  try {
    const userCount = await UserModel.countDocuments();
    if (userCount === 0 && db.users.length > 0) {
      logger.info(`[MongoDB] Seeding ${db.users.length} initial users into MongoDB...`);
      await UserModel.insertMany(db.users);
    }

    const clubCount = await ClubModel.countDocuments();
    if (clubCount === 0 && db.clubs.length > 0) {
      logger.info(`[MongoDB] Seeding ${db.clubs.length} initial clubs into MongoDB...`);
      await ClubModel.insertMany(db.clubs);
    }

    const eventCount = await EventModel.countDocuments();
    if (eventCount === 0 && db.events.length > 0) {
      logger.info(`[MongoDB] Seeding ${db.events.length} initial events into MongoDB...`);
      await EventModel.insertMany(db.events);
    }

    const announcementCount = await AnnouncementModel.countDocuments();
    if (announcementCount === 0 && db.announcements.length > 0) {
      logger.info(`[MongoDB] Seeding ${db.announcements.length} initial announcements into MongoDB...`);
      await AnnouncementModel.insertMany(db.announcements);
    }

    const galleryCount = await GalleryModel.countDocuments();
    if (galleryCount === 0 && db.gallery.length > 0) {
      logger.info(`[MongoDB] Seeding ${db.gallery.length} initial gallery items into MongoDB...`);
      await GalleryModel.insertMany(db.gallery);
    }

    const appCount = await ApplicationModel.countDocuments();
    if (appCount === 0 && db.applications.length > 0) {
      logger.info(`[MongoDB] Seeding ${db.applications.length} initial applications into MongoDB...`);
      await ApplicationModel.insertMany(db.applications);
    }
  } catch (err: any) {
    logger.warn('[MongoDB] Seeding notice:', err.message);
  }
}
