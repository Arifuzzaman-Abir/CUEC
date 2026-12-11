import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  INITIAL_USERS,
  INITIAL_CLUBS,
  INITIAL_EVENTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_GALLERY,
  INITIAL_APPLICATIONS
} from './initialData.ts';
import type {
  User,
  Club,
  ClubEvent,
  Announcement,
  GalleryItem,
  ControllerApplication,
  ControllerApplicationRecord
} from './types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.resolve(__dirname, '../../../database/database.json');
const SEED_FILE = path.resolve(__dirname, '../../../database/seeders/initialSeed.json');

class DatabaseStore {
  public users: User[] = [...INITIAL_USERS];
  public clubs: Club[] = JSON.parse(JSON.stringify(INITIAL_CLUBS));
  public events: ClubEvent[] = JSON.parse(JSON.stringify(INITIAL_EVENTS));
  public announcements: Announcement[] = JSON.parse(JSON.stringify(INITIAL_ANNOUNCEMENTS));
  public gallery: GalleryItem[] = JSON.parse(JSON.stringify(INITIAL_GALLERY));
  public applications: ControllerApplication[] = JSON.parse(JSON.stringify(INITIAL_APPLICATIONS));
  public controllerApplications: ControllerApplicationRecord[] = [];

  constructor() {
    this.load();
  }

  public syncLeadershipAndMembership() {
    for (const club of this.clubs) {
      const clubUsers = this.users.filter(u => u.clubAffiliation === club.id);
      if (clubUsers.length > 0) {
        club.totalMembers = Math.max(club.totalMembers, clubUsers.length);
      }
      
      if (club.id === 'computer_club') {
        club.presidentName = 'Hanif Hossain Samir(CSE 66B)';
        for (const wing of club.wings) {
          wing.conveners = [
            {
              id: `conv-samir-${wing.slug}`,
              name: 'Hanif Hossain Samir',
              designation: 'Student President & Computer Club Controller',
              department: 'CSE (66B)',
              avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
              email: 'controller.tech@cityuniversity.edu'
            }
          ];
        }
      } else if (club.id === 'events_and_clubs') {
        club.presidentName = 'Mir Himel Ahmed(CSE 66B)';
        for (const wing of club.wings) {
          wing.conveners = [
            {
              id: `conv-himel-${wing.slug}`,
              name: 'Mir Himel Ahmed',
              designation: 'Student President & Events & Clubs Controller',
              department: 'CSE (66B)',
              avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
              email: 'controller.events@cityuniversity.edu'
            }
          ];
        }
      }
    }

    const samirIdx = this.users.findIndex(u => u.name.includes('Hanif Hossain Samir') || u.studentId === '1098');
    if (samirIdx !== -1) {
      this.users[samirIdx].role = 'controller';
      this.users[samirIdx].batch = 'CSE 66B';
      this.users[samirIdx].department = 'Computer Science & Engineering';
      this.users[samirIdx].clubAffiliation = 'computer_club';
    }

    const himelIdx = this.users.findIndex(u => u.name.includes('Mir Himel Ahmed') || u.studentId === '1120');
    if (himelIdx !== -1) {
      this.users[himelIdx].role = 'controller';
      this.users[himelIdx].batch = 'CSE 66B';
      this.users[himelIdx].department = 'Computer Science & Engineering';
      this.users[himelIdx].clubAffiliation = 'events_and_clubs';
    }
  }

  public save() {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const data = {
        users: this.users,
        clubs: this.clubs,
        events: this.events,
        announcements: this.announcements,
        gallery: this.gallery,
        applications: this.applications,
        controllerApplications: this.controllerApplications
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DB] Failed to save database to disk:', err);
    }
  }

  public load() {
    try {
      const targetFile = fs.existsSync(DB_FILE) ? DB_FILE : (fs.existsSync(SEED_FILE) ? SEED_FILE : null);
      if (targetFile) {
        const raw = fs.readFileSync(targetFile, 'utf-8');
        const data = JSON.parse(raw);
        if (Array.isArray(data.users) && data.users.length > 0) this.users = data.users;
        if (Array.isArray(data.clubs) && data.clubs.length > 0) this.clubs = data.clubs;
        if (Array.isArray(data.events) && data.events.length > 0) this.events = data.events;
        if (Array.isArray(data.announcements) && data.announcements.length > 0) this.announcements = data.announcements;
        if (Array.isArray(data.gallery) && data.gallery.length > 0) this.gallery = data.gallery;
        if (Array.isArray(data.applications)) this.applications = data.applications;
        if (Array.isArray(data.controllerApplications)) this.controllerApplications = data.controllerApplications;
      }
      this.syncLeadershipAndMembership();
      this.save();
    } catch (err) {
      console.error('[DB] Failed to load data from disk, initialized in-memory defaults:', err);
    }
  }
}

export const db = new DatabaseStore();
