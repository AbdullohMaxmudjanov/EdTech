import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiGet, apiPost, clearToken, errorMessage, getToken, setToken } from '../lib/api';
import type { Role, User } from '../types';

interface AuthResult { data: { token: string; user: User } }
interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  hasRole: (...roles: Role[]) => boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: Record<string, unknown>) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) { setUser(null); setLoading(false); return; }
    try {
      const response = await apiGet<any>('/auth/me');
      setUser(response.data || null);
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('aurelia:unauthorized', onUnauthorized);
    return () => window.removeEventListener('aurelia:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiPost<AuthResult>('/auth/login', { email, password });
    setToken(response.data.token || '');
    const next = response.data.user;
    setUser(next);
    return next;
  }, []);

  const register = useCallback(async (data: Record<string, unknown>) => {
    const response = await apiPost<AuthResult>('/auth/register', data);
    setToken(response.data.token || '');
    const next = response.data.user;
    setUser(next);
    return next;
  }, []);

  const logout = useCallback(() => { clearToken(); setUser(null); }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user, loading, isAuthenticated: !!user,
    hasRole: (...roles: Role[]) => !!user && roles.includes(user.role),
    login, register, logout, refresh,
  }), [user, loading, login, register, logout, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export { errorMessage };
