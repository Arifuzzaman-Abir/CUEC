import React from 'react';
import { Navbar } from '../components/Navbar/index.ts';
import { NoticeTicker } from '../components/NoticeTicker/index.ts';
import { Footer } from '../components/Footer/index.ts';
import { MobileBottomNav } from '../components/MobileBottomNav/index.ts';
import { Announcement } from '../types/index.ts';

interface MainLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  announcements: Announcement[];
  onSelectNotice: (ann: Announcement) => void;
  openAuthModal: () => void;
  openSearchModal: () => void;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  activeTab,
  setActiveTab,
  announcements,
  onSelectNotice,
  openAuthModal,
  openSearchModal
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0E0307] dark:bg-[radial-gradient(ellipse_120%_90%_at_50%_-15%,rgba(145,20,45,0.22),rgba(14,3,7,1))] text-neutral-900 dark:text-[#FFF0F3] transition-colors duration-300">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openAuthModal={openAuthModal}
        openSearchModal={openSearchModal}
      />

      {/* Official Circulars Ticker */}
      <NoticeTicker
        announcements={announcements}
        onSelectNotice={onSelectNotice}
      />

      {/* Page Body */}
      <main className="flex-1 pb-16 md:pb-0">
        {children}
      </main>

      {/* Desktop & Mobile Footer */}
      <Footer setActiveTab={setActiveTab} />

      {/* Mobile Sticky Bottom App Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
    </div>
  );
};
