"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import { authHttp } from '@/lib/axios';
import type { AuthUser } from '@/types/api';

interface AuthContextType {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
  isReady: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await authHttp.get<{ user: AuthUser | null }>('/me');
      const fetched = response.data.user ?? null;
      setUser(fetched);
      return fetched;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const response = await authHttp.get<{ user: AuthUser | null }>('/me');
        if (active) {
          setUser(response.data.user ?? null);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsReady(true);
        }
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await authHttp.post('/logout');
    } finally {
      setUser(null);
      router.push('/login');
    }
  }, [router]);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthContext.Provider value={{ user, setUser, refreshUser, logout, isReady }}>
        {children}
      </AuthContext.Provider>
    </GoogleOAuthProvider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
