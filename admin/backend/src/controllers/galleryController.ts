import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { extractAuthUser } from '../middleware/authMiddleware.ts';
import type { ClubCategory, GalleryItem } from '../models/types.ts';

export const galleryController = {
  getGallery: (req: Request, res: Response) => {
    let result = [...db.gallery];
    const { clubId, wingSlug } = req.query;

    if (clubId && clubId !== 'all') {
      result = result.filter(g => g.clubId === clubId);
    }
    if (wingSlug && wingSlug !== 'all') {
      result = result.filter(g => g.wingSlug === wingSlug);
    }

    res.json({ success: true, gallery: result });
  },

  addPhoto: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const { title, caption, imageUrl, imageUrls, clubId, wingSlug, eventName } = req.body;

    if (Array.isArray(imageUrls) && imageUrls.length > 0) {
      const createdItems: GalleryItem[] = [];
      const derivedClubId: ClubCategory = clubId || (['programming', 'cyber_security', 'research'].includes(wingSlug) ? 'computer_club' : 'events_and_clubs');
      
      imageUrls.forEach((url: string, index: number) => {
        if (!url || typeof url !== 'string') return;
        const newItem: GalleryItem = {
          id: `gal-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 6)}`,
          title: title || `${String(wingSlug).replace('_', ' ')} Photo ${index + 1}`,
          caption: caption || '',
          imageUrl: url,
          clubId: derivedClubId,
          wingSlug: wingSlug || 'sports',
          eventName: eventName || 'University Album Photo',
          date: new Date().toISOString().split('T')[0],
          photogName: authUser?.name || 'City University Member',
          likes: 0
        };
        db.gallery.unshift(newItem);
        createdItems.push(newItem);
      });
      db.save();
      return res.status(201).json({ success: true, items: createdItems, item: createdItems[0] });
    }

    if (!imageUrl || !wingSlug) {
      return res.status(400).json({ success: false, message: 'Image URL and Album Wing are required.' });
    }

    const derivedClubId: ClubCategory = clubId || (['programming', 'cyber_security', 'research'].includes(wingSlug) ? 'computer_club' : 'events_and_clubs');

    const newItem: GalleryItem = {
      id: `gal-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: title || `${String(wingSlug).replace('_', ' ')} Photo`,
      caption: caption || '',
      imageUrl,
      clubId: derivedClubId,
      wingSlug,
      eventName: eventName || 'University Album Photo',
      date: new Date().toISOString().split('T')[0],
      photogName: authUser?.name || 'City University Member',
      likes: 0
    };

    db.gallery.unshift(newItem);
    db.save();
    res.status(201).json({ success: true, item: newItem });
  },

  likePhoto: (req: Request, res: Response) => {
    const item = db.gallery.find(g => g.id === req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found.' });
    }
    item.likes += 1;
    db.save();
    res.json({ success: true, likes: item.likes });
  },

  updatePhoto: (req: Request, res: Response) => {
    const idx = db.gallery.findIndex(g => g.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Gallery item not found.' });
    }
    db.gallery[idx] = { ...db.gallery[idx], ...req.body, id: db.gallery[idx].id };
    db.save();
    res.json({ success: true, item: db.gallery[idx] });
  },

  deletePhoto: (req: Request, res: Response) => {
    const initialLen = db.gallery.length;
    db.gallery = db.gallery.filter(g => g.id !== req.params.id);
    if (db.gallery.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Gallery item not found.' });
    }
    db.save();
    res.json({ success: true, message: 'Gallery item deleted.' });
  }
};
