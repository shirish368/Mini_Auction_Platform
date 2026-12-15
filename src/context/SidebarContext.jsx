import { createContext, useCallback, useMemo, useState } from 'react';
import { storage } from '../utils/storage';

export const SidebarContext = createContext(null);

export function SidebarProvider({ children }) {
  const [collapsed, setCollapsedState] = useState(() => storage.getSidebarCollapsed());
  const [mobileOpen, setMobileOpen] = useState(false);

  const setCollapsed = useCallback((next) => {
    setCollapsedState((prev) => {
      const value = typeof next === 'function' ? next(prev) : Boolean(next);
      storage.setSidebarCollapsed(value);
      return value;
    });
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, [setCollapsed]);

  const value = useMemo(
    () => ({
      collapsed,
      setCollapsed,
      toggleCollapsed,
      mobileOpen,
      setMobileOpen,
    }),
    [collapsed, setCollapsed, toggleCollapsed, mobileOpen]
  );

  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}
