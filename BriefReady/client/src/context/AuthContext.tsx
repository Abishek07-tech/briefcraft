import { createContext, ReactNode, useContext, useState } from 'react';
import { UserProfile } from '../types/brief';

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (email: string, name?: string) => void;
  register: (name: string, email: string, role?: string) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const STORAGE_KEY = 'briefcraft_user';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(loadStoredUser);

  const persist = (next: UserProfile | null) => {
    setUser(next);
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const login = (email: string, name?: string) => {
    const existing = loadStoredUser();
    persist({
      name: name || existing?.name || email.split('@')[0] || 'Freelancer',
      email,
      role: existing?.role || 'Freelance Product Designer',
      company: existing?.company || 'Independent Studio',
    });
  };

  const register = (name: string, email: string, role = 'Freelancer') => {
    persist({
      name,
      email,
      role,
      company: 'Independent Studio',
    });
  };

  const logout = () => persist(null);

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    persist({ ...user, ...updates });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

