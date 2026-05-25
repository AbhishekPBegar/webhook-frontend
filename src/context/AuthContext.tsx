import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { api, clearToken, getToken, setToken } from '../api/client';

interface User {
  id: string;
  email: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setTokenState] = useState<string | null>(getToken);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api<{ user: User; accessToken: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      { redirectOn401: false },
    );
    setToken(res.accessToken);
    setTokenState(res.accessToken);
    setUser(res.user);
    localStorage.setItem('user', JSON.stringify(res.user));
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const res = await api<{ user: User; accessToken: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      { redirectOn401: false },
    );
    setToken(res.accessToken);
    setTokenState(res.accessToken);
    setUser(res.user);
    localStorage.setItem('user', JSON.stringify(res.user));
  }, []);

  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem('user');
    setTokenState(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, login, register, logout }),
    [user, token, login, register, logout],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
