import React, { useState } from 'react';
import { Shield, UserCheck, GraduationCap, LogIn, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.ts';
import { ClubCategory, UserRole } from '../../types/index.ts';

interface LoginPageProps {
  onSuccess?: () => void;
}

const PRESET_ACCOUNTS = [
  { name: 'Md Arifuzzaman Abir', email: 'arifuzzamanabir2025@gmail.com' },
  { name: 'Mir Himel Ahmed', email: 'controller.events@cityuniversity.edu' },
  { name: 'Hanif Hossain Samir', email: 'controller.tech@cityuniversity.edu' },
  { name: 'Md Hridoy Miea', email: 'student@cityuniversity.edu' }
];

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const { loginWithCredentials, registerUser, user, logout } = useAuth();
  const [username, setUsername] = useState('Md Arifuzzaman Abir');
  const [email, setEmail] = useState('arifuzzamanabir2025@gmail.com');
  const [selectedRole, setSelectedRole] = useState<UserRole>('administrator');
  const [controllerClub, setControllerClub] = useState<ClubCategory>('computer_club');
  const [loading, setLoading] = useState(false);
  const [actionType, setActionType] = useState<'login' | 'register' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isUsingPresetOrEmpty = () => {
    const u = username.trim().toLowerCase();
    const em = email.trim().toLowerCase();
    if (!u && !em) return true;
    return PRESET_ACCOUNTS.some(
      p => p.name.toLowerCase() === u && p.email.toLowerCase() === em
    );
  };

  const handleRoleSelect = (role: UserRole, club: ClubCategory = controllerClub) => {
    setSelectedRole(role);
    setError(null);
    setSuccess(null);
    if (!isUsingPresetOrEmpty()) return;

    if (role === 'administrator') {
      setUsername('Md Arifuzzaman Abir');
      setEmail('arifuzzamanabir2025@gmail.com');
    } else if (role === 'controller') {
      if (club === 'events_and_clubs') {
        setUsername('Mir Himel Ahmed');
        setEmail('controller.events@cityuniversity.edu');
      } else {
        setUsername('Hanif Hossain Samir');
        setEmail('controller.tech@cityuniversity.edu');
      }
    } else {
      setUsername('Md Hridoy Miea');
      setEmail('student@cityuniversity.edu');
    }
  };

  const handleControllerClubSelect = (club: ClubCategory) => {
    setControllerClub(club);
    handleRoleSelect('controller', club);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = username.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail) {
      setError('Please provide both username and email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSuccess(null);
    setLoading(true);
    setActionType('login');

    try {
      const res = await loginWithCredentials(
        cleanName,
        cleanEmail,
        selectedRole,
        selectedRole === 'controller' ? controllerClub : undefined
      );
      if (res.success) {
        setSuccess(`Logged in successfully as ${selectedRole.toUpperCase()}!`);
        if (onSuccess) {
          setTimeout(() => {
            onSuccess();
          }, 250);
        }
      } else {
        setError(res.message || 'Login failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Server error.');
    } finally {
      setLoading(false);
      setActionType(null);
    }
  };

  const handleCreateAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = username.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail) {
      setError('Please provide both username and email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (selectedRole !== 'user') {
      setError('Only Student accounts can be self-created. Select Student to create an account, or use Login with assigned Admin/Controller credentials.');
      return;
    }
    setError(null);
    setSuccess(null);
    setLoading(true);
    setActionType('register');

    try {
      const res = await registerUser({
        name: cleanName,
        username: cleanName,
        email: cleanEmail,
        role: 'user'
      });
      if (res.success) {
        setSuccess('Student account created & signed in!');
        if (onSuccess) {
          setTimeout(() => {
            onSuccess();
          }, 250);
        }
      } else {
        setError(res.message || 'Account creation failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Server error.');
    } finally {
      setLoading(false);
      setActionType(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center p-4 py-10">
      <div className="bg-white dark:bg-[#151620] border border-neutral-200 dark:border-[#382026] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        {/* Header with Official University Logo (Sign-In Card Format) */}
        <div className="bg-gradient-to-r from-[#D40000] via-[#7A0000] to-[#550000] p-6 text-white relative">
          <div className="flex items-center gap-3.5 mb-3">
            <a
              href="https://cityuniversity.ac.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-14 h-14 rounded-full bg-white p-1 shadow-lg ring-2 ring-white/70 overflow-hidden flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="Click logo to visit City University official website: https://cityuniversity.ac.bd/"
            >
              <img
                src="/city-university-logo.jpg"
                alt="City University Official Logo"
                className="w-full h-full object-contain rounded-full"
              />
            </a>
            <div>
              <span className="text-[20px] font-bold uppercase tracking-wider text-white block">
                City University
              </span>
              <span className="text-xs text-white/90 font-medium italic">
                ...creating a culture of excellence
              </span>
            </div>
          </div>

          <h1 className="text-xl font-bold font-heading">
            Login Page
          </h1>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          {user && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between text-xs">
              <span className="text-emerald-800 dark:text-emerald-200">
                Active: <strong>{user.name}</strong> (
                {user.role === 'controller'
                  ? user.clubAffiliation === 'events_and_clubs'
                    ? 'CUEC Controller'
                    : 'CUCC Controller'
                  : user.role}
                )
              </span>
              <button
                type="button"
                onClick={logout}
                className="text-emerald-700 dark:text-emerald-300 font-bold hover:underline cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleLoginSubmit}>
            {/* 1. Username Field */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Username / Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Md Arifuzzaman Abir"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#11121A] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#D40000]"
              />
            </div>

            {/* 2. Email Field */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="name@cityuniversity.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#11121A] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#D40000]"
              />
            </div>

            {/* 3. Role in Three Buttons */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                Role (Select One) *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {/* Role Button 1: User / Student */}
                <button
                  type="button"
                  onClick={() => handleRoleSelect('user')}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                    selectedRole === 'user'
                      ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/30 shadow-xs'
                      : 'bg-neutral-50 dark:bg-[#141520] border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400'
                  }`}
                >
                  <GraduationCap
                    className={`w-4 h-4 ${
                      selectedRole === 'user' ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-500'
                    }`}
                  />
                  <span className="text-[11px] font-bold block leading-tight">Student</span>
                  <span className="text-[9px] opacity-75 font-medium">User</span>
                </button>

                {/* Role Button 2: Controller */}
                <button
                  type="button"
                  onClick={() => handleRoleSelect('controller')}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                    selectedRole === 'controller'
                      ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-500 text-amber-800 dark:text-amber-300 ring-2 ring-amber-500/30 shadow-xs'
                      : 'bg-neutral-50 dark:bg-[#141520] border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400'
                  }`}
                >
                  <UserCheck
                    className={`w-4 h-4 ${
                      selectedRole === 'controller' ? 'text-amber-600 dark:text-amber-400' : 'text-neutral-500'
                    }`}
                  />
                  <span className="text-[11px] font-bold block leading-tight">Controller</span>
                  <span className="text-[9px] opacity-75 font-medium">Wing Lead</span>
                </button>

                {/* Role Button 3: Administrator */}
                <button
                  type="button"
                  onClick={() => handleRoleSelect('administrator')}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                    selectedRole === 'administrator'
                      ? 'bg-red-50 dark:bg-red-950/70 border-[#D40000] text-[#D40000] dark:text-red-300 ring-2 ring-red-500/30 shadow-xs'
                      : 'bg-neutral-50 dark:bg-[#141520] border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400'
                  }`}
                >
                  <Shield
                    className={`w-4 h-4 ${
                      selectedRole === 'administrator' ? 'text-[#D40000] dark:text-red-400' : 'text-neutral-500'
                    }`}
                  />
                  <span className="text-[11px] font-bold block leading-tight">Admin</span>
                  <span className="text-[9px] opacity-75 font-medium">Central</span>
                </button>
              </div>

              {/* Controller Type Selector (CUCC vs CUEC) */}
              {selectedRole === 'controller' && (
                <div className="mt-2.5 grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-neutral-100 dark:bg-[#11121A] border border-neutral-200 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => handleControllerClubSelect('computer_club')}
                    className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      controllerClub === 'computer_club'
                        ? 'bg-[#D40000] text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800'
                    }`}
                  >
                    CUCC Controller
                  </button>
                  <button
                    type="button"
                    onClick={() => handleControllerClubSelect('events_and_clubs')}
                    className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      controllerClub === 'events_and_clubs'
                        ? 'bg-[#D40000] text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800'
                    }`}
                  >
                    CUEC Controller
                  </button>
                </div>
              )}
            </div>

            {/* 4. Login and Create Account Buttons */}
            <div className="pt-2 flex items-center gap-2.5">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-4 rounded-xl bg-[#D40000] hover:bg-[#A00000] active:scale-98 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading && actionType === 'login' ? 'Logging in...' : 'Login'}</span>
              </button>

              <button
                type="button"
                onClick={handleCreateAccountSubmit}
                disabled={loading}
                className="flex-1 py-3 px-4 rounded-xl bg-neutral-100 dark:bg-[#1C1D2B] hover:bg-neutral-200 dark:hover:bg-[#26283B] text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700 active:scale-98 font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4 text-[#D40000] dark:text-red-400" />
                <span>{loading && actionType === 'register' ? 'Creating...' : 'Create Account'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
