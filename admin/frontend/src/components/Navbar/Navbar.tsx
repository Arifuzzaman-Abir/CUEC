import React, { useState } from 'react';
import { 
  Sun, 
  Moon, 
  Shield, 
  UserCheck, 
  GraduationCap, 
  Menu, 
  X, 
  ChevronDown, 
  Calendar, 
  Image as ImageIcon, 
  Bell, 
  Home, 
  Layers, 
  LogOut,
  LogIn,
  Search,
  ExternalLink,
  Info
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openAuthModal: () => void;
  openSearchModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, openAuthModal, openSearchModal }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const showAboutNav = !isAuthenticated || !user || user.role === 'user';

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'clubs', label: 'Clubs', icon: Layers },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'announcements', label: 'Notice', icon: Bell },
    ...(showAboutNav ? [{ id: 'about', label: 'About', icon: Info }] : []),
  ];

  const handleNav = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  // Determine role-specific dashboard metadata for the single common Navbar
  const getRoleMeta = () => {
    if (!isAuthenticated || !user) {
      return {
        label: 'Sign In',
        title: 'Sign in to access your role dashboard',
        roleBadge: 'Guest Visitor',
        dropdownTitle: 'Sign In to Portal',
        dropdownDesc: 'Access your Student, Controller, or Admin dashboard',
        capabilities: [
          '✓ Browse clubs, events, gallery & notices',
          '✓ Sign in to manage or join university clubs',
        ],
        Icon: LogIn,
      };
    }

    if (user.role === 'administrator') {
      return {
        label: 'Admin Dashboard',
        title: 'Administrator Dashboard - Central Management Access',
        roleBadge: 'Chief Administrator',
        dropdownTitle: 'Open Admin Dashboard',
        dropdownDesc: 'Central management for members, controllers, events & clubs',
        capabilities: [
          '✓ Manage students, members & club controllers',
          '✓ Manage university events & clubs structure',
          '✓ Dedicated notice & gallery controls',
        ],
        Icon: Shield,
      };
    }

    if (user.role === 'controller' && user.clubAffiliation === 'computer_club') {
      return {
        label: 'CUCC Dashboard',
        title: 'CUCC Controller Dashboard - Computer Club Operations',
        roleBadge: 'CUCC Controller • Computer Club',
        dropdownTitle: 'Open CUCC Controller Dashboard',
        dropdownDesc: 'Manage Computer Club wings, members, events & gallery',
        capabilities: [
          '✓ Approve Programming, Cyber Security & Research members',
          '✓ Publish CUCC events & photo archives',
          '✓ Oversee enrolled CUCC student roster',
        ],
        Icon: UserCheck,
      };
    }

    if (user.role === 'controller') {
      return {
        label: 'CUEC Dashboard',
        title: 'CUEC Controller Dashboard - Events & Campus Operations',
        roleBadge: 'CUEC Controller • Events & Clubs',
        dropdownTitle: 'Open CUEC Controller Dashboard',
        dropdownDesc: 'Manage campus events, registrations, notices & club requests',
        capabilities: [
          '✓ Publish events & manage attendee passes',
          '✓ Review club member & controller requests',
          '✓ Post official campus notices & gallery items',
        ],
        Icon: UserCheck,
      };
    }

    return {
      label: 'Student Dashboard',
      title: 'Student Dashboard - My Clubs, Wings & Event Passes',
      roleBadge: 'Student Member',
      dropdownTitle: 'Open Student Dashboard',
      dropdownDesc: 'Track joined club wings, pending requests & event passes',
      capabilities: [
        '✓ View joined clubs & wing schedules',
        '✓ Register for new university wings',
        '✓ Download verified event entry passes',
      ],
      Icon: GraduationCap,
    };
  };

  const roleMeta = getRoleMeta();
  const RoleIcon = roleMeta.Icon;

  const displayName = isAuthenticated && user?.name
    ? `Hi, ${user.name.split(' ')[0].toLowerCase()}`
    : 'Sign In';

  return (
    <header className="sticky top-0 z-50 transition-colors duration-200 shadow-xs">
      {/* Main Navbar */}
      <div className="bg-white dark:bg-[#14050D] border-b border-neutral-100 dark:border-[#380E1C] px-4 lg:px-8 py-3.5 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & CUEC Brand Lockup */}
          <div className="flex items-center gap-3">
            <a 
              href="https://cityuniversity.ac.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white p-0.5 shadow-sm ring-2 ring-red-100 hover:ring-2 hover:ring-[#D40000] dark:ring-red-950 dark:hover:ring-red-500 overflow-hidden flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-all cursor-pointer group/logo relative"
              title="Visit City University official website: https://cityuniversity.ac.bd/"
              aria-label="City University Official Website (cityuniversity.ac.bd)"
            >
              <img 
                src="/city-university-logo.jpg" 
                alt="City University Official Logo" 
                className="w-full h-full object-contain rounded-full"
              />
            </a>

            <button 
              onClick={() => handleNav('home')}
              className="flex flex-col text-left group cursor-pointer focus:outline-none"
              aria-label="CUEC Home"
              title="City University Events & Clubs Portal"
            >
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg leading-tight tracking-tight text-neutral-900 dark:text-white group-hover:text-[#D40000] dark:group-hover:text-[#E5486B] transition-colors">
                  CUEC
                </span>
                <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 bg-red-100 dark:bg-red-950/80 text-[#D40000] dark:text-[#E5486B] rounded border border-red-200 dark:border-red-900 hidden sm:inline">
                  Portal
                </span>
              </div>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-normal leading-none mt-0.5">
                Events & Clubs
              </span>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 font-medium text-sm">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`transition-colors cursor-pointer text-sm ${
                    isActive
                      ? 'text-[#D40000] dark:text-[#E5486B] font-semibold'
                      : 'text-neutral-700 dark:text-neutral-300 hover:text-[#D40000] dark:hover:text-[#E5486B] font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Role-Aware Dashboard / Login Button */}
            {isAuthenticated && user ? (
              <button
                onClick={() => handleNav('dashboard')}
                className={`transition-all cursor-pointer text-xs sm:text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${
                  activeTab === 'dashboard' || activeTab === 'admin'
                    ? 'bg-[#D40000] text-white border-[#D40000] font-bold shadow-xs'
                    : 'border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/30 text-[#D40000] dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/60 font-semibold'
                }`}
                title={roleMeta.title}
              >
                <RoleIcon className="w-3.5 h-3.5" />
                <span>{roleMeta.label}</span>
              </button>
            ) : (
              <button
                onClick={() => handleNav('login')}
                className={`transition-all cursor-pointer text-xs sm:text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${
                  activeTab === 'login'
                    ? 'bg-[#D40000] text-white border-[#D40000] font-bold shadow-xs'
                    : 'border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/30 text-[#D40000] dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/60 font-semibold'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            )}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            <button
              onClick={openSearchModal}
              className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-700/80 hover:border-[#D40000] dark:hover:border-[#E5486B] bg-transparent text-neutral-600 dark:text-neutral-300 hover:text-[#D40000] dark:hover:text-[#E5486B] transition-colors cursor-pointer shadow-xs flex items-center justify-center"
              title="Search clubs, events, notices (Ctrl+K)"
              aria-label="Search CUEC Portal"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to Night Mode (Dark & Deep-Red)' : 'Switch to Day Mode (White & Deep-Red)'}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 dark:border-[#4A1325] hover:border-[#D40000] dark:hover:border-[#E5486B] bg-white dark:bg-[#1D0611] text-neutral-800 dark:text-[#FFF0F3] shadow-xs cursor-pointer transition-all duration-200"
              title={theme === 'light' ? 'Switch to Night Mode: Dark & Deep-Red background' : 'Switch to Day Mode: White & Deep-Red background'}
            >
              {theme === 'light' ? (
                <>
                  <div className="w-5 h-5 rounded-full bg-red-50 text-[#D40000] flex items-center justify-center">
                    <Sun className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  </div>
                  <span className="text-xs font-bold text-neutral-800 hidden sm:inline">Day</span>
                </>
              ) : (
                <>
                  <div className="w-5 h-5 rounded-full bg-[#3B0C1E] text-[#FF859B] flex items-center justify-center">
                    <Moon className="w-3.5 h-3.5 fill-[#FF859B]" />
                  </div>
                  <span className="text-xs font-bold text-[#FFB3C2] hidden sm:inline">Night</span>
                </>
              )}
            </button>

            {/* Profile / Login Button */}
            <div className="relative">
              <button
                onClick={() => {
                  if (!isAuthenticated || !user) {
                    handleNav('login');
                  } else {
                    setRoleDropdownOpen(!roleDropdownOpen);
                  }
                }}
                className="bg-[#D40000] hover:bg-[#700000] active:scale-95 text-white font-medium text-sm px-4 sm:px-5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                title="User profile and role menu"
              >
                {!isAuthenticated && <LogIn className="w-3.5 h-3.5" />}
                <span>{displayName}</span>
                {isAuthenticated && <ChevronDown className="w-3.5 h-3.5 opacity-80" />}
              </button>

              {roleDropdownOpen && isAuthenticated && user && (
                <div 
                  className="absolute right-0 mt-2 w-72 rounded-xl bg-white dark:bg-[#161722] border border-neutral-200 dark:border-[#382026] shadow-2xl p-2 z-50 text-neutral-900 dark:text-neutral-100 text-xs"
                  onMouseLeave={() => setRoleDropdownOpen(false)}
                >
                  <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#D40000] dark:text-red-400">
                      {roleMeta.roleBadge}
                    </p>
                    <p className="font-bold text-sm truncate text-neutral-900 dark:text-white">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                      {user.email}
                    </p>
                  </div>

                  {/* Role Access Hub */}
                  <div className="py-2.5 px-2 space-y-2">
                    <button
                      onClick={() => {
                        handleNav('dashboard');
                        setRoleDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/60 text-[#D40000] dark:text-red-300 font-bold border border-red-200 dark:border-red-900 hover:bg-red-100 transition-colors cursor-pointer text-left shadow-xs"
                    >
                      <RoleIcon className="w-4 h-4 text-red-600 shrink-0" />
                      <div>
                        <div className="font-bold">{roleMeta.dropdownTitle}</div>
                        <div className="text-[10px] text-neutral-500 dark:text-neutral-400 font-normal">
                          {roleMeta.dropdownDesc}
                        </div>
                      </div>
                    </button>

                    <div className="p-2 rounded-lg bg-neutral-50 dark:bg-[#1C1620] text-[10px] text-neutral-600 dark:text-neutral-400 space-y-1">
                      <p className="font-bold text-neutral-700 dark:text-neutral-300">Role Permissions:</p>
                      {roleMeta.capabilities.map((cap, idx) => (
                        <p key={idx}>{cap}</p>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between px-2">
                    <button
                      onClick={() => {
                        openAuthModal();
                        setRoleDropdownOpen(false);
                      }}
                      className="text-neutral-600 dark:text-neutral-300 hover:text-[#D40000] dark:hover:text-red-400 flex items-center gap-1.5 py-1 px-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Switch Account</span>
                    </button>
                    <button
                      onClick={() => {
                        logout();
                        setRoleDropdownOpen(false);
                        handleNav('login');
                      }}
                      className="text-red-600 hover:text-red-700 flex items-center gap-1.5 py-1 px-2 rounded hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:text-[#D40000] focus:outline-none"
              aria-label="Open Mobile Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-[#16060D] border-b border-neutral-200 dark:border-[#380E1C] px-4 py-4 shadow-xl transition-colors">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-left ${
                    isActive
                      ? 'bg-[#D40000] text-white font-semibold'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              onClick={() => handleNav(isAuthenticated ? 'dashboard' : 'login')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-left mt-2 ${
                activeTab === 'dashboard' || activeTab === 'login'
                  ? 'bg-red-800 text-white'
                  : 'bg-red-50 dark:bg-red-950/40 text-[#D40000] dark:text-red-300 border border-red-200 dark:border-red-900'
              }`}
            >
              <RoleIcon className="w-4 h-4" />
              <span>{roleMeta.label}</span>
            </button>

            <a
              href="https://cityuniversity.ac.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-semibold text-neutral-800 dark:text-neutral-200 bg-neutral-100/90 dark:bg-neutral-800/60 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors mt-2"
              title="Visit City University Official Website: https://cityuniversity.ac.bd/"
            >
              <div className="flex items-center gap-2.5">
                <img src="/city-university-logo.jpg" alt="Logo" className="w-5 h-5 object-contain rounded" />
                <span>Visit Varsity Website (cityuniversity.ac.bd)</span>
              </div>
              <ExternalLink className="w-4 h-4 text-red-600 dark:text-red-400" />
            </a>

            <div className="pt-3 mt-3 border-t border-neutral-200 dark:border-[#2D181F] flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Mode: {theme === 'light' ? '☀️ Day (White & Crimson)' : '🌙 Night (Dark & Deep-Red)'}
              </span>
              <button
                onClick={toggleTheme}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-amber-100 border-amber-300 text-amber-950'
                    : 'bg-red-950 border-red-800 text-red-200'
                }`}
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-neutral-700" />
                    <span>Switch to Night</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Switch to Day</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
