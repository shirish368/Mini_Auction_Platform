import { createContext, useCallback, useMemo, useRef, useState } from 'react';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const remainingRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const entry = timersRef.current.get(id);
    if (entry?.timerId) clearTimeout(entry.timerId);
    timersRef.current.delete(id);
    remainingRef.current.delete(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const startTimer = useCallback(
    (id, duration) => {
      if (!duration || duration <= 0) return;
      const startedAt = Date.now();
      const timerId = setTimeout(() => {
        removeToast(id);
      }, duration);
      timersRef.current.set(id, { timerId, startedAt, duration });
      remainingRef.current.set(id, duration);
    },
    [removeToast]
  );

  const pauseToast = useCallback((id) => {
    const entry = timersRef.current.get(id);
    if (!entry) return;
    clearTimeout(entry.timerId);
    const elapsed = Date.now() - entry.startedAt;
    const left = Math.max(400, entry.duration - elapsed);
    remainingRef.current.set(id, left);
    timersRef.current.delete(id);
  }, []);

  const resumeToast = useCallback(
    (id) => {
      const left = remainingRef.current.get(id);
      if (left) startTimer(id, left);
    },
    [startTimer]
  );

  const addToast = useCallback(
    (type, message, { title, duration = 4000 } = {}) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [{ id, type, title, message }, ...prev].slice(0, 4));
      startTimer(id, duration);
      return id;
    },
    [startTimer]
  );

  const toast = useMemo(
    () => ({
      success: (message, opts) => addToast('success', message, opts),
      error: (message, opts) => addToast('error', message, opts),
      warning: (message, opts) => addToast('warning', message, opts),
      info: (message, opts) => addToast('info', message, opts),
      dismiss: removeToast,
    }),
    [addToast, removeToast]
  );

  const value = useMemo(
    () => ({ toasts, toast, removeToast, pauseToast, resumeToast }),
    [toasts, toast, removeToast, pauseToast, resumeToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}
