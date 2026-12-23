import { api as baseApi } from '../services/api.ts';
import type { Announcement } from '../types/index.ts';

export const api = {
  ...baseApi,
  async createAnnouncement(data: Partial<Announcement>, authUserId?: string) {
    const res = await baseApi.createAnnouncement(data, authUserId);
    if (!res.success) {
      throw new Error(res.message || 'Could not publish notice.');
    }
    return res;
  },
  async updateAnnouncement(id: string, data: Partial<Announcement>, authUserId?: string) {
    const res = await baseApi.updateAnnouncement(id, data, authUserId);
    if (!res.success) {
      throw new Error(res.message || 'Could not update notice.');
    }
    return res;
  },
  async deleteAnnouncement(id: string, authUserId?: string) {
    const res = await baseApi.deleteAnnouncement(id, authUserId);
    if (!res.success) {
      throw new Error(res.message || 'Could not delete notice.');
    }
    return res;
  }
};

export function setApiAuthToken() {
  // Unified parent authentication uses x-user-id via AuthContext/localStorage
}
