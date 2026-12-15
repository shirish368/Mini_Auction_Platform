// Isolated session storage helper for demo convenience.
// When connecting to the real backend, replace token storage here with the
// real JWT / httpOnly cookie flow without changing UI components.

const KEYS = {
  AUTH_TOKEN: 'bidx_demo_token',
  AUTH_USER: 'bidx_demo_user',
  SIDEBAR_COLLAPSED: 'bidx_sidebar_collapsed',
};

export const storage = {
  getToken() {
    try {
      return localStorage.getItem(KEYS.AUTH_TOKEN);
    } catch {
      return null;
    }
  },
  setToken(token) {
    try {
      if (token) localStorage.setItem(KEYS.AUTH_TOKEN, token);
      else localStorage.removeItem(KEYS.AUTH_TOKEN);
    } catch {
      // ignore storage errors in restricted contexts
    }
  },
  getUser() {
    try {
      const raw = localStorage.getItem(KEYS.AUTH_USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setUser(user) {
    try {
      if (user) localStorage.setItem(KEYS.AUTH_USER, JSON.stringify(user));
      else localStorage.removeItem(KEYS.AUTH_USER);
    } catch {
      // ignore
    }
  },
  clearAuth() {
    try {
      localStorage.removeItem(KEYS.AUTH_TOKEN);
      localStorage.removeItem(KEYS.AUTH_USER);
    } catch {
      // ignore
    }
  },
  getSidebarCollapsed() {
    try {
      return localStorage.getItem(KEYS.SIDEBAR_COLLAPSED) === 'true';
    } catch {
      return false;
    }
  },
  setSidebarCollapsed(collapsed) {
    try {
      localStorage.setItem(KEYS.SIDEBAR_COLLAPSED, String(Boolean(collapsed)));
    } catch {
      // ignore
    }
  },
};
