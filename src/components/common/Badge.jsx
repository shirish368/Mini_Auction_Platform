import { cn } from '../../utils/cn';

const TONE_CLASSES = {
  default: 'bg-bg text-muted border-line',
  brand: 'bg-brand-tint text-brand border-brand/15',
  success: 'bg-success-tint text-success border-success/15',
  warning: 'bg-warning-tint text-warning border-warning/20',
  danger: 'bg-danger-tint text-danger border-danger/20',
  live: 'bg-live-tint text-live border-live/20',
};

export function Badge({ children, tone = 'default', dot = false, pulse = false, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5',
        TONE_CLASSES[tone] || TONE_CLASSES.default,
        className
      )}
    >
      {dot && (
        <span className="relative flex h-2 w-2" aria-hidden="true">
          {pulse && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          )}
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}
