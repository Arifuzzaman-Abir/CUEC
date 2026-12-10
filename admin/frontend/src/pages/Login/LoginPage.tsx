import React, { useState } from 'react';
import { Shield, UserCheck, GraduationCap, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.ts';
import { Button } from '../../components/Button/index.ts';
import { Card } from '../../components/Card/index.ts';
import { UserRole } from '../../types/index.ts';

interface LoginPageProps {
  onSuccess?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const { loginWithCredentials, registerUser, user, logout } = useAuth();
  const [username, setUsername] = useState('Md Arifuzzaman Abir');
  const [email, setEmail] = useState('arifuzzamanabir2025@gmail.com');
  const [selectedRole, setSelectedRole] = useState<UserRole>('administrator');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'administrator') {
      setUsername('Md Arifuzzaman Abir');
      setEmail('arifuzzamanabir2025@gmail.com');
    } else if (role === 'controller') {
      setUsername('Hanif Hossain Samir');
      setEmail('controller.tech@cityuniversity.edu');
    } else {
      setUsername('Nafis Fuad');
      setEmail('student@cityuniversity.edu');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await loginWithCredentials(username, email, selectedRole);
      if (res.success) {
        setSuccess(`Logged in as ${username} (${selectedRole})`);
        if (onSuccess) onSuccess();
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err: any) {
      setError(err.message || 'Server error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <a
            href="https://cityuniversity.ac.bd/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-16 h-16 rounded-full bg-white p-1 shadow-md ring-2 ring-red-100 hover:ring-2 hover:ring-[#D40000] dark:ring-red-950 flex items-center justify-center mx-auto hover:scale-105 active:scale-95 transition-all"
            title="Click to visit City University official website: https://cityuniversity.ac.bd/"
          >
            <img src="/city-university-logo.jpg" alt="City University Logo" className="w-full h-full object-contain rounded-full" />
          </a>
          <h1 className="text-2xl font-extrabold text-neutral-900 dark:text-white">
            Portal Authentication
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            Select your university designation to sign in
          </p>
        </div>

        {user && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between text-xs">
            <span className="text-emerald-800 dark:text-emerald-200">
              Active: <strong>{user.name}</strong> ({user.role})
            </span>
            <button
              onClick={logout}
              className="text-emerald-700 dark:text-emerald-300 font-bold hover:underline"
            >
              Sign Out
            </button>
          </div>
        )}

        {/* Role Presets */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleRoleSelect('administrator')}
            className={`p-3 rounded-xl border text-center transition-all ${
              selectedRole === 'administrator'
                ? 'border-[#D40000] bg-red-50/60 dark:bg-red-950/40 text-[#D40000] ring-1 ring-[#D40000]'
                : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800'
            }`}
          >
            <Shield className="w-5 h-5 mx-auto mb-1 text-[#D40000]" />
            <div className="text-xs font-bold">Admin</div>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect('controller')}
            className={`p-3 rounded-xl border text-center transition-all ${
              selectedRole === 'controller'
                ? 'border-[#D40000] bg-red-50/60 dark:bg-red-950/40 text-[#D40000] ring-1 ring-[#D40000]'
                : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800'
            }`}
          >
            <UserCheck className="w-5 h-5 mx-auto mb-1 text-[#D40000]" />
            <div className="text-xs font-bold">Controller</div>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect('user')}
            className={`p-3 rounded-xl border text-center transition-all ${
              selectedRole === 'user'
                ? 'border-[#D40000] bg-red-50/60 dark:bg-red-950/40 text-[#D40000] ring-1 ring-[#D40000]'
                : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800'
            }`}
          >
            <GraduationCap className="w-5 h-5 mx-auto mb-1 text-[#D40000]" />
            <div className="text-xs font-bold">Student</div>
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 text-sm focus:ring-2 focus:ring-[#D40000] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              University Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 text-sm focus:ring-2 focus:ring-[#D40000] outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full py-3"
            isLoading={loading}
          >
            Authenticate Session
          </Button>
        </form>
      </Card>
    </div>
  );
};
