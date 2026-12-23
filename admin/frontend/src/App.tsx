import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { MainLayout } from './layouts/MainLayout.tsx';
import { AuthModal } from './components/AuthModal/index.ts';
import { EventTicketModal } from './components/EventTicketModal/index.ts';
import { SearchModal } from './components/SearchModal/index.ts';

import { HomePage } from './pages/Home/index.ts';
import { ClubsPage, UniversityAboutPage } from './pages/About/index.ts';
import { EventsPage } from './pages/Events/index.ts';
import { AnnouncementsPage } from './pages/Announcements/index.ts';
import { GalleryPage } from './pages/Gallery/index.ts';
import { AdminDashboard } from './pages/Admin/index.ts';
import { ContactPage } from './pages/Contact/index.ts';
import { LoginPage } from './pages/Login/index.ts';
import { ControllerNoticePanel } from './components/ControllerNoticePanel/ControllerNoticePanel.tsx';

import { AdminDashboard as CuccControllerDashboard } from '@cucc-dashboard';
import { AdminDashboard as CuecControllerDashboard } from '@cuec-dashboard';
import { StudentDashboard } from '@user-dashboard';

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
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<string>(() => (isAuthenticated ? 'dashboard' : 'login'));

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

  const controllerClub =
    isAuthenticated && user?.role === 'controller' ? user.clubAffiliation : undefined;

  const visibleClubs = controllerClub
    ? (clubs.some(c => c.id === controllerClub)
        ? clubs.filter(c => c.id === controllerClub)
        : INITIAL_CLUBS.filter(c => c.id === controllerClub))
    : clubs;
  const visibleEvents = controllerClub ? events.filter(e => e.clubId === controllerClub) : events;
  const visibleAnnouncements = controllerClub
    ? announcements.filter(a => a.clubId === controllerClub)
    : announcements;
  const visibleGallery = controllerClub ? gallery.filter(g => g.clubId === controllerClub) : gallery;
  const visibleApplications = controllerClub
    ? applications.filter(a => a.targetClub === controllerClub)
    : applications;

  // Fetch initial data from backend API
  const loadData = async () => {
    try {
      const [clubsRes, eventsRes, annRes, galRes, appRes] = await Promise.all([
        api.getClubs(user?.id).catch(() => ({ success: false, clubs: INITIAL_CLUBS })),
        api.getEvents(undefined, user?.id).catch(() => ({ success: false, events: INITIAL_EVENTS })),
        api.getAnnouncements(undefined, user?.id).catch(() => ({ success: false, announcements: INITIAL_ANNOUNCEMENTS })),
        api.getGallery(undefined, user?.id).catch(() => ({ success: false, gallery: INITIAL_GALLERY })),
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
    if ((!isAuthenticated || !user) && (activeTab === 'dashboard' || activeTab === 'admin')) {
      setActiveTab('login');
    } else if (isAuthenticated && user && user.role !== 'user' && activeTab === 'about') {
      setActiveTab('dashboard');
    }
  }, [isAuthenticated, user, activeTab]);

  useEffect(() => {
    setSelectedWing(null);
    setSelectedEventModal(null);
    setSelectedNoticeModal(null);
    setActiveTicket(null);
    if (!controllerClub && clubs.length < INITIAL_CLUBS.length) {
      setClubs(INITIAL_CLUBS);
    }
    loadData();
  }, [user?.id, user?.role, user?.clubAffiliation]);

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

  const handleApplicationUpdated = (updatedApp: ControllerApplication, updatedClub?: Club) => {
    setApplications(prev => prev.map(a => a.id === updatedApp.id ? updatedApp : a));
    if (updatedClub) {
      setClubs(prev => prev.map(c => c.id === updatedClub.id ? updatedClub : c));
    } else if (updatedApp.status === 'approved') {
      setClubs(prev => prev.map(c => c.id === updatedApp.targetClub ? { ...c, totalMembers: c.totalMembers + 1 } : c));
    }
  };

  const handleApplicationDeleted = (appId: string) => {
    setApplications(prev => prev.filter(a => a.id !== appId));
  };

  const handleSelectWingFromHome = (wing: ClubWing) => {
    setSelectedWing(wing);
    setActiveTab('clubs');
  };

  // Protected route renderer for role-specific dashboards
  const renderProtectedDashboard = () => {
    if (!isAuthenticated || !user) {
      return <LoginPage onSuccess={() => setActiveTab('dashboard')} />;
    }

    if (activeTab === 'admin' && user.role !== 'administrator') {
      return <LoginPage onSuccess={() => setActiveTab('dashboard')} />;
    }

    if (user.role === 'administrator') {
      return (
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
      );
    }

    if (user.role === 'controller' && user.clubAffiliation === 'computer_club') {
      return (
        <>
          <CuccControllerDashboard
            events={events.filter(e => e.clubId === 'computer_club')}
            gallery={gallery.filter(g => g.clubId === 'computer_club')}
            onRefreshData={loadData}
          />
          <ControllerNoticePanel
            clubId="computer_club"
            announcements={announcements.filter(a => a.clubId === 'computer_club')}
            onAnnouncementCreated={(ann) => setAnnouncements(prev => [ann, ...prev])}
            onAnnouncementUpdated={(ann) => setAnnouncements(prev => prev.map(a => a.id === ann.id ? ann : a))}
            onAnnouncementDeleted={(id) => setAnnouncements(prev => prev.filter(a => a.id !== id))}
            onRefreshData={loadData}
          />
        </>
      );
    }

    if (user.role === 'controller' && user.clubAffiliation === 'events_and_clubs') {
      return (
        <CuecControllerDashboard
          events={events.filter(e => e.clubId === 'events_and_clubs')}
          announcements={announcements.filter(a => a.clubId === 'events_and_clubs')}
          gallery={gallery.filter(g => g.clubId === 'events_and_clubs')}
          clubApplications={applications.filter(a => a.targetClub === 'events_and_clubs')}
          onRefreshData={loadData}
          onEventCreated={(evt: ClubEvent) => setEvents(prev => [evt, ...prev])}
          onEventUpdated={(evt: ClubEvent) => setEvents(prev => prev.map(e => e.id === evt.id ? evt : e))}
          onEventDeleted={(id: string) => setEvents(prev => prev.filter(e => e.id !== id))}
          onClubApplicationUpdated={handleApplicationUpdated}
          onClubApplicationDeleted={handleApplicationDeleted}
          onAnnouncementCreated={(ann: Announcement) => setAnnouncements(prev => [ann, ...prev])}
          onAnnouncementUpdated={(ann: Announcement) => setAnnouncements(prev => prev.map(a => a.id === ann.id ? ann : a))}
          onAnnouncementDeleted={(id: string) => setAnnouncements(prev => prev.filter(a => a.id !== id))}
          onGalleryAdded={(item: GalleryItem) => setGallery(prev => [item, ...prev])}
          onGalleryDeleted={(id: string) => setGallery(prev => prev.filter(g => g.id !== id))}
          onOpenTicket={handleOpenTicket}
          openAuthModal={() => setAuthModalOpen(true)}
        />
      );
    }

    if (user.role === 'user') {
      return (
        <StudentDashboard
          clubs={clubs}
          clubApplications={applications}
          events={events}
          announcements={announcements}
          onApplicationAdded={handleApplicationSubmitted}
          onRefreshData={loadData}
          onSelectWing={(wing: ClubWing) => {
            setSelectedWing(wing);
            setActiveTab('clubs');
          }}
          onSelectEvent={(evt: ClubEvent) => {
            setSelectedEventModal(evt);
            setActiveTab('events');
          }}
          onOpenTicket={handleOpenTicket}
          onGoToClubs={() => setActiveTab('clubs')}
          onGoToEvents={() => setActiveTab('events')}
          openAuthModal={() => setAuthModalOpen(true)}
        />
      );
    }

    return <LoginPage onSuccess={() => setActiveTab('dashboard')} />;
  };

  return (
    <MainLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      announcements={visibleAnnouncements}
      onSelectNotice={(ann) => {
        setSelectedNoticeModal(ann);
        setActiveTab('announcements');
      }}
      openAuthModal={() => setAuthModalOpen(true)}
      openSearchModal={() => setSearchModalOpen(true)}
    >
      {activeTab === 'home' && (
        <HomePage
          clubs={visibleClubs}
          events={visibleEvents}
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
          clubs={visibleClubs}
          applications={visibleApplications}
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
          events={visibleEvents}
          selectedEventForModal={selectedEventModal}
          setSelectedEventForModal={setSelectedEventModal}
        />
      )}

      {activeTab === 'announcements' && (
        <AnnouncementsPage
          announcements={visibleAnnouncements}
          selectedNotice={selectedNoticeModal}
          setSelectedNotice={setSelectedNoticeModal}
          setActiveTab={setActiveTab}
          onRefreshAnnouncements={loadData}
        />
      )}

      {activeTab === 'about' && (!isAuthenticated || !user || user.role === 'user') && (
        <UniversityAboutPage setActiveTab={setActiveTab} />
      )}

      {activeTab === 'gallery' && (
        <GalleryPage
          gallery={visibleGallery}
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
        <LoginPage onSuccess={() => setActiveTab('dashboard')} />
      )}

      {(activeTab === 'admin' || activeTab === 'dashboard') && renderProtectedDashboard()}

      {/* Global Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => setActiveTab('dashboard')}
      />

      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        clubs={visibleClubs}
        events={visibleEvents}
        announcements={visibleAnnouncements}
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
