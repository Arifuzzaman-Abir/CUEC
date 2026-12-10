import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { MainLayout } from './layouts/MainLayout.tsx';
import { AuthModal } from './components/AuthModal/index.ts';
import { EventTicketModal } from './components/EventTicketModal/index.ts';
import { SearchModal } from './components/SearchModal/index.ts';

import { HomePage } from './pages/Home/index.ts';
import { ClubsPage } from './pages/About/index.ts';
import { EventsPage } from './pages/Events/index.ts';
import { AnnouncementsPage } from './pages/Announcements/index.ts';
import { GalleryPage } from './pages/Gallery/index.ts';
import { AdminDashboard } from './pages/Admin/index.ts';
import { ContactPage } from './pages/Contact/index.ts';
import { LoginPage } from './pages/Login/index.ts';

import { 
  Club, 
  ClubEvent, 
  Announcement, 
  GalleryItem, 
  ControllerApplication, 
  ClubWing, 
  EventRegistration 
} from './types/index.ts';
import { api } from './services/api.ts';
import { 
  INITIAL_CLUBS, 
  INITIAL_EVENTS, 
  INITIAL_ANNOUNCEMENTS, 
  INITIAL_GALLERY, 
  INITIAL_APPLICATIONS 
} from './data/initialData.ts';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('home');

  // Collections state
  const [clubs, setClubs] = useState<Club[]>(INITIAL_CLUBS);
  const [events, setEvents] = useState<ClubEvent[]>(INITIAL_EVENTS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [applications, setApplications] = useState<ControllerApplication[]>(INITIAL_APPLICATIONS);

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [selectedWing, setSelectedWing] = useState<ClubWing | null>(null);
  const [selectedEventModal, setSelectedEventModal] = useState<ClubEvent | null>(null);
  const [selectedNoticeModal, setSelectedNoticeModal] = useState<Announcement | null>(null);
  const [activeTicket, setActiveTicket] = useState<{ event: ClubEvent; registration: EventRegistration } | null>(null);

  // Global keyboard shortcut for search (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch initial data from backend API
  const loadData = async () => {
    try {
      const [clubsRes, eventsRes, annRes, galRes, appRes] = await Promise.all([
        api.getClubs().catch(() => ({ success: false, clubs: INITIAL_CLUBS })),
        api.getEvents().catch(() => ({ success: false, events: INITIAL_EVENTS })),
        api.getAnnouncements().catch(() => ({ success: false, announcements: INITIAL_ANNOUNCEMENTS })),
        api.getGallery().catch(() => ({ success: false, gallery: INITIAL_GALLERY })),
        api.getApplications(user?.id).catch(() => ({ success: false, applications: INITIAL_APPLICATIONS }))
      ]);

      if (clubsRes.success && clubsRes.clubs) setClubs(clubsRes.clubs);
      if (eventsRes.success && eventsRes.events) setEvents(eventsRes.events);
      if (annRes.success && annRes.announcements) setAnnouncements(annRes.announcements);
      if (galRes.success && galRes.gallery) setGallery(galRes.gallery);
      if (appRes.success && appRes.applications) setApplications(appRes.applications);
    } catch {
      // Keep initial fallback
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Handlers
  const handleEventRegistered = (updatedEvent: ClubEvent, registration: EventRegistration) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  const handleOpenTicket = (event: ClubEvent, registration: EventRegistration) => {
    setActiveTicket({ event, registration });
  };

  const handlePhotoLiked = (id: string, newLikes: number) => {
    setGallery(prev => prev.map(g => g.id === id ? { ...g, likes: newLikes } : g));
  };

  const handlePhotoAdded = (item: GalleryItem) => {
    setGallery(prev => [item, ...prev]);
  };

  const handlePhotosAdded = (newItems: GalleryItem[]) => {
    setGallery(prev => [...newItems, ...prev]);
  };

  const handleApplicationSubmitted = (app: ControllerApplication) => {
    setApplications(prev => [app, ...prev]);
    if (app.status === 'approved') {
      setClubs(prev => prev.map(c => c.id === app.targetClub ? { ...c, totalMembers: c.totalMembers + 1 } : c));
    }
  };

  const handleApplicationUpdated = (updatedApp: ControllerApplication) => {
    setApplications(prev => prev.map(a => a.id === updatedApp.id ? updatedApp : a));
    if (updatedApp.status === 'approved') {
      setClubs(prev => prev.map(c => c.id === updatedApp.targetClub ? { ...c, totalMembers: c.totalMembers + 1 } : c));
    }
  };

  const handleSelectWingFromHome = (wing: ClubWing) => {
    setSelectedWing(wing);
    setActiveTab('clubs');
  };

  return (
    <MainLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      announcements={announcements}
      onSelectNotice={(ann) => {
        setSelectedNoticeModal(ann);
        setActiveTab('announcements');
      }}
      openAuthModal={() => setAuthModalOpen(true)}
      openSearchModal={() => setSearchModalOpen(true)}
    >
      {activeTab === 'home' && (
        <HomePage
          clubs={clubs}
          events={events}
          setActiveTab={setActiveTab}
          onSelectEvent={(evt) => {
            setSelectedEventModal(evt);
            setActiveTab('events');
          }}
          onSelectWing={handleSelectWingFromHome}
        />
      )}

      {activeTab === 'clubs' && (
        <ClubsPage
          clubs={clubs}
          applications={applications}
          onApplicationUpdated={handleApplicationUpdated}
          onApplicationAdded={handleApplicationSubmitted}
          onRefreshData={loadData}
          selectedWing={selectedWing}
          setSelectedWing={setSelectedWing}
          setActiveTab={setActiveTab}
        />
      )}

      {activeTab === 'events' && (
        <EventsPage
          events={events}
          selectedEventForModal={selectedEventModal}
          setSelectedEventForModal={setSelectedEventModal}
        />
      )}

      {activeTab === 'announcements' && (
        <AnnouncementsPage
          announcements={announcements}
          selectedNotice={selectedNoticeModal}
          setSelectedNotice={setSelectedNoticeModal}
          setActiveTab={setActiveTab}
          onRefreshAnnouncements={loadData}
        />
      )}

      {activeTab === 'gallery' && (
        <GalleryPage
          gallery={gallery}
          onPhotoLiked={handlePhotoLiked}
          onPhotoAdded={handlePhotoAdded}
          onPhotosAdded={handlePhotosAdded}
          setActiveTab={setActiveTab}
        />
      )}

      {activeTab === 'contact' && (
        <ContactPage />
      )}

      {activeTab === 'login' && (
        <LoginPage onSuccess={() => setActiveTab('home')} />
      )}

      {(activeTab === 'admin' || activeTab === 'dashboard') && (
        <AdminDashboard
          clubs={clubs}
          events={events}
          announcements={announcements}
          gallery={gallery}
          applications={applications}
          onRefreshData={loadData}
          onUpdateClub={(club) => setClubs(prev => prev.map(c => c.id === club.id ? club : c))}
          onEventCreated={(evt) => setEvents(prev => [evt, ...prev])}
          onEventUpdated={(evt) => setEvents(prev => prev.map(e => e.id === evt.id ? evt : e))}
          onEventDeleted={(id) => setEvents(prev => prev.filter(e => e.id !== id))}
          onAnnouncementCreated={(ann) => setAnnouncements(prev => [ann, ...prev])}
          onAnnouncementUpdated={(ann) => setAnnouncements(prev => prev.map(a => a.id === ann.id ? ann : a))}
          onAnnouncementDeleted={(id) => setAnnouncements(prev => prev.filter(a => a.id !== id))}
          onGalleryAdded={(item) => setGallery(prev => [item, ...prev])}
          onGalleryDeleted={(id) => setGallery(prev => prev.filter(g => g.id !== id))}
        />
      )}

      {/* Global Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        clubs={clubs}
        events={events}
        announcements={announcements}
        setActiveTab={setActiveTab}
        onSelectEvent={(evt) => {
          setSelectedEventModal(evt);
          setActiveTab('events');
        }}
        onSelectWing={handleSelectWingFromHome}
        onSelectAnnouncement={(ann) => {
          setSelectedNoticeModal(ann);
          setActiveTab('announcements');
        }}
      />

      {activeTicket && (
        <EventTicketModal
          event={activeTicket.event}
          registration={activeTicket.registration}
          onClose={() => setActiveTicket(null)}
        />
      )}
    </MainLayout>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
