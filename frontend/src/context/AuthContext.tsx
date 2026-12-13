import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { api, Session, sessionStore } from '../api/client';
import { User } from '../types';

interface AuthValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => sessionStore.load());

  const value = useMemo<AuthValue>(
    () => ({
      user: session?.user ?? null,
      async login(email, password) {
        const next = await api.login({ email, password });
        sessionStore.save(next);
        setSession(next);
      },
      async register(name, email, password) {
        await api.register({ name, email, password });
        const next = await api.login({ email, password });
        sessionStore.save(next);
        setSession(next);
      },
      logout() {
        sessionStore.clear();
        setSession(null);
      },
    }),
    [session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}