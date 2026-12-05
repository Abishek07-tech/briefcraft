import { createContext, ReactNode, useContext, useState } from 'react';
import { UserProfile } from '../types/brief';

interface StoredAccount extends UserProfile {
  password: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => void;
  register: (name: string, email: string, password: string, role?: string) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const STORAGE_KEY = 'briefcraft_user';
const ACCOUNTS_KEY = 'briefcraft_accounts';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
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

  const login = (email: string, password: string) => {
    const accounts = loadAccounts();
    const account = accounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase()
    );

    if (!account) {
      throw new Error('No account found for this email. Please create an account first.');
    }
    if (account.password !== password) {
      throw new Error('Incorrect password. Please try again.');
    }

    persist({
      name: account.name,
      email: account.email,
      role: account.role,
      company: account.company,
    });
  };

  const register = (
    name: string,
    email: string,
    password: string,
    role = 'Freelancer'
  ) => {
    const accounts = loadAccounts();
    const exists = accounts.some(
      (a) => a.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
      throw new Error('An account with this email already exists. Please sign in.');
    }

    const newAccount: StoredAccount = {
      name,
      email,
      password,
      role,
      company: 'Independent Studio',
    };
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, newAccount]));

    persist({
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
      company: newAccount.company,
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
