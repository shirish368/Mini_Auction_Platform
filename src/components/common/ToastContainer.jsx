import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { cn } from '../../utils/cn';

const TYPE_STYLES = {
  success: {
    icon: CheckCircle2,
    border: 'border-success/25',
    iconClass: 'text-success bg-success-tint',
  },
  error: {
    icon: AlertCircle,
    border: 'border-danger/25',
    iconClass: 'text-danger bg-danger-tint',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-warning/25',
    iconClass: 'text-warning bg-warning-tint',
  },
  info: {
    icon: Info,
    border: 'border-brand/25',
    iconClass: 'text-brand bg-brand-tint',
  },
};

export function ToastContainer() {
  const { toasts, removeToast, pauseToast, resumeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-24 left-4 right-4 z-[60] flex flex-col gap-2 sm:bottom-auto sm:left-auto sm:top-4 sm:right-4 sm:w-96"
    >
      {toasts.map((item) => {
        const cfg = TYPE_STYLES[item.type] || TYPE_STYLES.info;
        const Icon = cfg.icon;
        return (
          <div
            key={item.id}
            role="status"
            onMouseEnter={() => pauseToast(item.id)}
            onMouseLeave={() => resumeToast(item.id)}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-card border bg-surface p-3.5 shadow-elevated animate-slide-in',
              cfg.border
            )}
          >
            <div
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                cfg.iconClass
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              {item.title && <p className="text-xs font-bold text-ink">{item.title}</p>}
              <p className="text-xs sm:text-sm text-ink/90 leading-snug">{item.message}</p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted hover:bg-bg hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
