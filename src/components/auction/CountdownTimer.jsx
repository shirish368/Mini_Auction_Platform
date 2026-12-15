import { Clock } from 'lucide-react';
import { useCountdown } from '../../hooks/useCountdown';
import { formatCountdownCompact } from '../../utils/timeRemaining';
import { cn } from '../../utils/cn';

export function CountdownTimer({
  endTime,
  startTime,
  size = 'sm',
  onExpire,
  showLabels = false,
  className,
}) {
  const targetTime = startTime && new Date(startTime).getTime() > Date.now() ? startTime : endTime;
  const remaining = useCountdown(targetTime, { onExpire });

  if (size === 'lg') {
    const blocks = [
      { label: 'Days', value: remaining.days },
      { label: 'Hours', value: remaining.hours },
      { label: 'Mins', value: remaining.minutes },
      { label: 'Secs', value: remaining.seconds },
    ];

    return (
      <div className={cn('grid grid-cols-4 gap-2', className)} aria-live="off">
        {blocks.map((block) => (
          <div
            key={block.label}
            className={cn(
              'flex flex-col items-center justify-center rounded-control border px-2 py-2.5 text-center',
              remaining.isExpired
                ? 'border-line bg-bg text-muted'
                : remaining.isUrgent
                  ? 'border-live/25 bg-live-tint text-live'
                  : 'border-line bg-bg/70 text-ink'
            )}
          >
            <span className="font-display text-xl sm:text-2xl font-extrabold tabular-nums leading-none">
              {String(block.value).padStart(2, '0')}
            </span>
            {showLabels && (
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                {block.label}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 tabular-nums font-semibold',
        size === 'md' ? 'text-sm' : 'text-xs',
        remaining.isExpired
          ? 'text-muted'
          : remaining.isUrgent
            ? 'text-live'
            : 'text-ink',
        className
      )}
    >
      <Clock className={cn('shrink-0', size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5')} aria-hidden="true" />
      <span>{formatCountdownCompact(remaining)}</span>
    </span>
  );
}
