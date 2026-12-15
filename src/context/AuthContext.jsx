import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { setUnauthorizedHandler } from '../services/apiClient';
import { authService, socketClient, userService } from '../services';
import { storage } from '../utils/storage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.getUser());
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    storage.clearAuth();
    setUser(null);
    socketClient.disconnect();
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });

    let active = true;
    async function hydrate() {
      const token = storage.getToken();
      if (!token) {
        if (active) setIsLoading(false);
        return;
      }
      try {
        const res = await authService.me();
        if (active && res?.user) {
          setUser(res.user);
          storage.setUser(res.user);
          socketClient.connect(token);
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setIsLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    storage.setToken(res.token);
    storage.setUser(res.user);
    setUser(res.user);
    socketClient.connect(res.token);
    return res.user;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await authService.register(payload);
    storage.setToken(res.token);
    storage.setUser(res.user);
    setUser(res.user);
    socketClient.connect(res.token);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateProfile = useCallback(async (payload) => {
    const res = await userService.updateProfile(payload);
    storage.setUser(res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, isLoading, login, register, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
