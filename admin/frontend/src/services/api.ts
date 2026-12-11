import { 
  Club, 
  ClubEvent, 
  EventRegistration,
  Announcement, 
  GalleryItem, 
  ControllerApplication, 
  User, 
  UserRole,
  ClubCategory,
  ClubSubsector,
  ClubWing
} from '../types/index.ts';

const API_BASE = '/api';

function getStoredUserId(): string | undefined {
  try {
    const raw = localStorage.getItem('cuec_current_user');
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return parsed?.id || undefined;
  } catch {
    return undefined;
  }
}

function buildHeaders(authUserId?: string, json = false): Record<string, string> {
  const effectiveUserId = authUserId || getStoredUserId();
  return {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    ...(effectiveUserId ? { 'x-user-id': effectiveUserId } : {})
  };
}

export const api = {
  // Stats
  async getStats(authUserId?: string) {
    const res = await fetch(`${API_BASE}/stats`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  // Clubs
  async getClubs(authUserId?: string): Promise<{ success: boolean; clubs: Club[] }> {
    const res = await fetch(`${API_BASE}/clubs`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async updateClub(id: string, data: Partial<Club>, authUserId?: string): Promise<{ success: boolean; club: Club }> {
    const res = await fetch(`${API_BASE}/clubs/${id}`, {
      method: 'PUT',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async addClubWing(clubId: string, wingData: Partial<ClubWing>, authUserId?: string): Promise<{ success: boolean; wing: ClubWing; club: Club; message?: string }> {
    const res = await fetch(`${API_BASE}/clubs/${clubId}/wings`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(wingData)
    });
    return res.json();
  },

  async updateClubWing(clubId: string, wingId: string, wingData: Partial<ClubWing>, authUserId?: string): Promise<{ success: boolean; wing: ClubWing; club: Club; message?: string }> {
    const res = await fetch(`${API_BASE}/clubs/${clubId}/wings/${wingId}`, {
      method: 'PUT',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(wingData)
    });
    return res.json();
  },

  async deleteClubWing(clubId: string, wingId: string, authUserId?: string): Promise<{ success: boolean; club: Club; message: string }> {
    const res = await fetch(`${API_BASE}/clubs/${clubId}/wings/${wingId}`, {
      method: 'DELETE',
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  // Events
  async getEvents(params?: { clubId?: string; wingSlug?: string; status?: string; search?: string }, authUserId?: string): Promise<{ success: boolean; events: ClubEvent[] }> {
    const query = new URLSearchParams();
    if (params?.clubId && params.clubId !== 'all') query.set('clubId', params.clubId);
    if (params?.wingSlug && params.wingSlug !== 'all') query.set('wingSlug', params.wingSlug);
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    if (params?.search) query.set('search', params.search);

    const res = await fetch(`${API_BASE}/events?${query.toString()}`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async getEvent(id: string, authUserId?: string): Promise<{ success: boolean; event: ClubEvent }> {
    const res = await fetch(`${API_BASE}/events/${id}`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async createEvent(eventData: Partial<ClubEvent>, authUserId?: string): Promise<{ success: boolean; event: ClubEvent; message?: string }> {
    const res = await fetch(`${API_BASE}/events`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(eventData)
    });
    return res.json();
  },

  async updateEvent(id: string, eventData: Partial<ClubEvent>, authUserId?: string): Promise<{ success: boolean; event: ClubEvent; message?: string }> {
    const res = await fetch(`${API_BASE}/events/${id}`, {
      method: 'PUT',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(eventData)
    });
    return res.json();
  },

  async deleteEvent(id: string, authUserId?: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/events/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async registerForEvent(eventId: string, studentData: {
    userId?: string;
    userName: string;
    studentId: string;
    email: string;
    department: string;
  }): Promise<{ success: boolean; registration?: any; event?: ClubEvent; message?: string }> {
    const res = await fetch(`${API_BASE}/events/${eventId}/register`, {
      method: 'POST',
      headers: buildHeaders(undefined, true),
      body: JSON.stringify(studentData)
    });
    return res.json();
  },

  async approveEventApplication(eventId: string, data: {
    regId?: string;
    userName?: string;
    studentId?: string;
    email?: string;
    department?: string;
    wingSlug?: string;
    adminName?: string;
  }, authUserId?: string): Promise<{ success: boolean; registration?: EventRegistration; event?: ClubEvent; message?: string }> {
    const res = await fetch(`${API_BASE}/events/${eventId}/approve-application`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async rejectEventApplication(eventId: string, regId: string, authUserId?: string): Promise<{ success: boolean; event?: ClubEvent; message?: string }> {
    const res = await fetch(`${API_BASE}/events/${eventId}/registrations/${regId}/reject`, {
      method: 'PATCH',
      headers: buildHeaders(authUserId, true)
    });
    return res.json();
  },

  async deleteEventRegistration(eventId: string, regId: string, authUserId?: string): Promise<{ success: boolean; event?: ClubEvent; message?: string }> {
    const res = await fetch(`${API_BASE}/events/${eventId}/registrations/${regId}`, {
      method: 'DELETE',
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  // CUEC Controller event registration aliases
  async approveRegistration(eventId: string, regId: string | null, manualStudent?: {
    userName?: string;
    studentId?: string;
    email?: string;
    department?: string;
  }) {
    if (regId) {
      const res = await fetch(`${API_BASE}/events/${eventId}/registrations/${regId}/approve`, {
        method: 'POST',
        headers: buildHeaders(undefined, true),
        body: JSON.stringify({ regId })
      });
      return res.json();
    }
    const res = await fetch(`${API_BASE}/events/${eventId}/approve`, {
      method: 'POST',
      headers: buildHeaders(undefined, true),
      body: JSON.stringify(manualStudent || {})
    });
    return res.json();
  },

  async rejectRegistration(eventId: string, regId: string) {
    return this.rejectEventApplication(eventId, regId);
  },

  async deleteRegistration(eventId: string, regId: string) {
    return this.deleteEventRegistration(eventId, regId);
  },

  // Announcements
  async getAnnouncements(params?: { clubId?: string; priority?: string }, authUserId?: string): Promise<{ success: boolean; announcements: Announcement[] }> {
    const query = new URLSearchParams();
    if (params?.clubId && params.clubId !== 'all') query.set('clubId', params.clubId);
    if (params?.priority && params.priority !== 'all') query.set('priority', params.priority);

    const res = await fetch(`${API_BASE}/announcements?${query.toString()}`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async createAnnouncement(data: Partial<Announcement>, authUserId?: string): Promise<{ success: boolean; announcement: Announcement; message?: string }> {
    const res = await fetch(`${API_BASE}/announcements`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateAnnouncement(id: string, data: Partial<Announcement>, authUserId?: string): Promise<{ success: boolean; announcement: Announcement; message?: string }> {
    const res = await fetch(`${API_BASE}/announcements/${id}`, {
      method: 'PUT',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteAnnouncement(id: string, authUserId?: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/announcements/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  // Gallery
  async getGallery(params?: { clubId?: string; wingSlug?: string }, authUserId?: string): Promise<{ success: boolean; gallery: GalleryItem[] }> {
    const query = new URLSearchParams();
    if (params?.clubId && params.clubId !== 'all') query.set('clubId', params.clubId);
    if (params?.wingSlug && params.wingSlug !== 'all') query.set('wingSlug', params.wingSlug);

    const res = await fetch(`${API_BASE}/gallery?${query.toString()}`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async createGalleryItem(data: Partial<GalleryItem> & { imageUrls?: string[] }, authUserId?: string): Promise<{ success: boolean; item?: GalleryItem; items?: GalleryItem[]; message?: string }> {
    const res = await fetch(`${API_BASE}/gallery`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async likeGalleryItem(id: string): Promise<{ success: boolean; likes: number }> {
    const res = await fetch(`${API_BASE}/gallery/${id}/like`, { method: 'POST' });
    return res.json();
  },

  async updateGalleryItem(id: string, data: Partial<GalleryItem>, authUserId?: string): Promise<{ success: boolean; item: GalleryItem; message?: string }> {
    const res = await fetch(`${API_BASE}/gallery/${id}`, {
      method: 'PUT',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteGalleryItem(id: string, authUserId?: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/gallery/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  // Controller & Club Applications
  async getApplications(authUserId?: string): Promise<{ success: boolean; applications: ControllerApplication[]; message?: string }> {
    const res = await fetch(`${API_BASE}/applications`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async submitApplication(data: Partial<ControllerApplication>, authUserId?: string): Promise<{ success: boolean; application: ControllerApplication; message?: string }> {
    const res = await fetch(`${API_BASE}/applications`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async directAdmitApplication(data: Partial<ControllerApplication>, authUserId?: string): Promise<{ success: boolean; application?: ControllerApplication; message?: string }> {
    const res = await fetch(`${API_BASE}/applications/direct-admit`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async approveApplication(id: string, adminNotes?: string, authUserId?: string): Promise<{ success: boolean; application: ControllerApplication; club?: Club; message?: string }> {
    const res = await fetch(`${API_BASE}/applications/${id}/approve`, {
      method: 'PATCH',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify({ adminNotes })
    });
    return res.json();
  },

  async rejectApplication(id: string, adminNotes?: string, authUserId?: string): Promise<{ success: boolean; application: ControllerApplication; message?: string }> {
    const res = await fetch(`${API_BASE}/applications/${id}/reject`, {
      method: 'PATCH',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify({ adminNotes })
    });
    return res.json();
  },

  async deleteApplication(id: string, authUserId?: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/applications/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  // Child Club Applications & Controller Requests
  async submitClubApplication(data: Partial<ControllerApplication>) {
    const res = await fetch(`${API_BASE}/clubs/applications`, {
      method: 'POST',
      headers: buildHeaders(undefined, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async approveClubApplication(id: string, adminNotes?: string) {
    const res = await fetch(`${API_BASE}/clubs/applications/${id}/approve`, {
      method: 'PATCH',
      headers: buildHeaders(undefined, true),
      body: JSON.stringify({ adminNotes })
    });
    return res.json();
  },

  async rejectClubApplication(id: string, adminNotes?: string) {
    const res = await fetch(`${API_BASE}/clubs/applications/${id}/reject`, {
      method: 'PATCH',
      headers: buildHeaders(undefined, true),
      body: JSON.stringify({ adminNotes })
    });
    return res.json();
  },

  async deleteClubApplication(id: string) {
    const res = await fetch(`${API_BASE}/clubs/applications/${id}`, {
      method: 'DELETE',
      headers: buildHeaders()
    });
    return res.json();
  },

  async getControllerApplications() {
    const res = await fetch(`${API_BASE}/auth/controller-applications`, {
      headers: buildHeaders()
    });
    return res.json();
  },

  async reviewControllerApplication(id: string, decision: 'approved' | 'rejected') {
    const res = await fetch(`${API_BASE}/auth/controller-applications/${id}/review`, {
      method: 'POST',
      headers: buildHeaders(undefined, true),
      body: JSON.stringify({ decision })
    });
    return res.json();
  },

  // CUCC Member Roster & Member Requests
  async getMembers(clubId?: string, authUserId?: string) {
    const query = clubId ? `?clubId=${encodeURIComponent(clubId)}` : '';
    const res = await fetch(`${API_BASE}/members${query}`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async removeMember(userId: string, authUserId?: string) {
    const res = await fetch(`${API_BASE}/members/${userId}`, {
      method: 'DELETE',
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async getMemberRequests(authUserId?: string) {
    const res = await fetch(`${API_BASE}/member-requests`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async createMemberRequest(data: { clubId: string; wingSlug: string; reason: string }, authUserId?: string) {
    const res = await fetch(`${API_BASE}/member-requests`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async approveMemberRequest(id: string, authUserId?: string) {
    const res = await fetch(`${API_BASE}/member-requests/${id}/approve`, {
      method: 'PATCH',
      headers: buildHeaders(authUserId, true)
    });
    return res.json();
  },

  async rejectMemberRequest(id: string, authUserId?: string) {
    const res = await fetch(`${API_BASE}/member-requests/${id}/reject`, {
      method: 'PATCH',
      headers: buildHeaders(authUserId, true)
    });
    return res.json();
  },

  // Users & Auth
  async getUsers(authUserId?: string): Promise<{ success: boolean; users: User[] }> {
    const res = await fetch(`${API_BASE}/users`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async createUser(userData: Partial<User>, authUserId?: string): Promise<{ success: boolean; user: User; message?: string }> {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(userData)
    });
    return res.json();
  },

  async updateUser(id: string, userData: Partial<User>, authUserId?: string): Promise<{ success: boolean; user: User; message?: string }> {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'PUT',
      headers: buildHeaders(authUserId, true),
      body: JSON.stringify(userData)
    });
    return res.json();
  },

  async deleteUser(id: string, authUserId?: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(authUserId)
    });
    return res.json();
  },

  async login(credentials: { email?: string; username?: string; role?: UserRole; clubAffiliation?: ClubCategory } | string): Promise<{ success: boolean; user?: User; message?: string }> {
    const payload = typeof credentials === 'string' ? { email: credentials } : credentials;
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  async register(data: {
    name?: string;
    username?: string;
    email: string;
    role?: UserRole;
    studentId?: string;
    department?: string;
    semester?: string;
    clubAffiliation?: ClubCategory;
    assignedWing?: ClubSubsector;
  }): Promise<{ success: boolean; user?: User; message?: string }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getMe(authUserId?: string): Promise<{ success: boolean; user?: User; message?: string }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: buildHeaders(authUserId)
    });
    return res.json();
  }
};
