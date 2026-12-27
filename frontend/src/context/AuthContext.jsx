import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = 'orbit-auth';

function readStoredAuth() {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  const login = useCallback(async (email, password) => {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';
    const { data } = await axios.post(`${baseURL}/api/auth/login`, {
      email,
      password,
    });

    const nextAuth = {
      token: data.token,
      user: data.user,
      tokenType: data.tokenType,
      expiresAt: Date.now() + data.expiresIn,
    };

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuth(null);
  }, []);

  const value = useMemo(() => ({
    auth,
    user: auth?.user || null,
    isAuthenticated: Boolean(auth?.token && auth.expiresAt > Date.now()),
    login,
    logout,
  }), [auth, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
