import { cn } from '../../utils/cn';
import { Skeleton } from './Skeleton';

const TONE_ICON_BG = {
  brand: 'bg-brand-tint text-brand',
  success: 'bg-success-tint text-success',
  warning: 'bg-warning-tint text-warning',
  danger: 'bg-danger-tint text-danger',
  live: 'bg-live-tint text-live',
};

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  tone = 'brand',
  isLoading = false,
  className,
}) {
  if (isLoading) {
    return (
      <div className={cn('rounded-card border border-line bg-surface p-5 shadow-card space-y-3', className)}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-9 rounded-control" />
        </div>
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-3.5 w-20" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-card border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-elevated/40',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-ink tabular-nums truncate">{value}</p>
        </div>
        {Icon && (
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-control',
              TONE_ICON_BG[tone] || TONE_ICON_BG.brand
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
      {trend && <p className="mt-2.5 text-xs font-medium text-muted">{trend}</p>}
    </div>
  );
}
