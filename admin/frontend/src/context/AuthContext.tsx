import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types/index.ts';
import { api } from '../services/api.ts';
import { INITIAL_USERS } from '../data/initialData.ts';

export interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  loginAsDemo: (targetRole: UserRole, wing?: string) => Promise<void>;
  loginWithEmail: (email: string) => Promise<{ success: boolean; message?: string }>;
  loginWithCredentials: (username: string, email: string, role: UserRole, clubAffiliation?: 'computer_club' | 'events_and_clubs') => Promise<{ success: boolean; message?: string }>;
  registerUser: (data: {
    name?: string;
    username?: string;
    email: string;
    role?: UserRole;
    studentId?: string;
    department?: string;
    semester?: string;
    clubAffiliation?: 'computer_club' | 'events_and_clubs';
  }) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_AUTH_KEY = 'cuec_session_active';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const isSessionActive = sessionStorage.getItem(SESSION_AUTH_KEY) === '1';
    if (!isSessionActive) {
      localStorage.removeItem('cuec_current_user');
      return null;
    }
    const saved = localStorage.getItem('cuec_current_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.name === 'Md Arifuzzaman Abir' || parsed.id === 'usr-admin-1') {
          return INITIAL_USERS[0];
        }
        return parsed;
      } catch {
        // fallback
      }
    }
    return null;
  });

  const applyUserSession = (nextUser: User | null) => {
    if (nextUser) {
      sessionStorage.setItem(SESSION_AUTH_KEY, '1');
      localStorage.setItem('cuec_current_user', JSON.stringify(nextUser));
    } else {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
      localStorage.removeItem('cuec_current_user');
    }
    setUser(nextUser);
  };

  useEffect(() => {
    if (user) {
      sessionStorage.setItem(SESSION_AUTH_KEY, '1');
      localStorage.setItem('cuec_current_user', JSON.stringify(user));
    } else {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
      localStorage.removeItem('cuec_current_user');
    }
  }, [user]);

  const loginAsDemo = async (targetRole: UserRole, wing?: string) => {
    let selected: User | undefined;
    if (targetRole === 'administrator') {
      selected = INITIAL_USERS.find(u => u.role === 'administrator');
    } else if (targetRole === 'controller') {
      if (wing === 'cultural' || wing === 'events_and_clubs') {
        selected = INITIAL_USERS.find(u => u.role === 'controller' && u.clubAffiliation === 'events_and_clubs');
      } else {
        selected = INITIAL_USERS.find(u => u.role === 'controller' && u.clubAffiliation === 'computer_club');
      }
    } else {
      selected = INITIAL_USERS.find(u => u.role === 'user');
    }

    if (selected) {
      applyUserSession(selected);
    }
  };

  const loginWithEmail = async (email: string) => {
    try {
      const res = await api.login(email);
      if (res.success && res.user) {
        applyUserSession(res.user);
        return { success: true };
      }
      return { success: false, message: res.message || 'Login failed.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Server error.' };
    }
  };

  const loginWithCredentials = async (username: string, email: string, role: UserRole, clubAffiliation?: 'computer_club' | 'events_and_clubs') => {
    try {
      const res = await api.login({ username, email, role, clubAffiliation });
      if (res.success && res.user) {
        applyUserSession(res.user);
        return { success: true };
      }
      return { success: false, message: res.message || 'Login failed.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Server error.' };
    }
  };

  const registerUser = async (data: {
    name?: string;
    username?: string;
    email: string;
    role?: UserRole;
    studentId?: string;
    department?: string;
    semester?: string;
    clubAffiliation?: 'computer_club' | 'events_and_clubs';
  }) => {
    try {
      const res = await api.register(data);
      if (res.success && res.user) {
        applyUserSession(res.user);
        return { success: true };
      }
      return { success: false, message: res.message || 'Registration failed.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Server error.' };
    }
  };

  const logout = () => {
    applyUserSession(null);
  };

  const refreshUser = async () => {
    if (!user) return;
    try {
      const res = await api.getMe(user.id);
      if (res.success && res.user) {
        setUser(res.user);
      }
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'user',
        isAuthenticated: !!user,
        loginAsDemo,
        loginWithEmail,
        loginWithCredentials,
        registerUser,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
