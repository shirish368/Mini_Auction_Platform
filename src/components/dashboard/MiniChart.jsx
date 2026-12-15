import { cn } from '../../utils/cn';
import { formatCompactINR } from '../../utils/formatCurrency';
import { Skeleton } from '../common/Skeleton';

export function MiniChart({
  title,
  subtitle,
  data = [],
  valueKey = 'count',
  labelKey = 'date',
  formatValue = (v) => String(v),
  tone = 'brand',
  isLoading = false,
  className,
}) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d[valueKey]) || 0));

  const barColors = {
    brand: 'bg-brand hover:bg-brand-hover',
    success: 'bg-success hover:bg-success/90',
    warning: 'bg-warning hover:bg-warning/90',
  };

  return (
    <div className={cn('rounded-card border border-line bg-surface p-5 shadow-card', className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
          {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>

      {isLoading ? (
        <div className="mt-6 flex h-44 items-end gap-3">
          {Array.from({ length: 7 }).map((_, idx) => (
            <Skeleton key={idx} className="flex-1 h-28 rounded-t-md" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className="py-12 text-center text-xs text-muted">No chart data available.</p>
      ) : (
        <div className="mt-6">
          <div className="flex h-44 items-end gap-2.5 sm:gap-3">
            {data.map((item, idx) => {
              const val = Number(item[valueKey]) || 0;
              const pct = Math.max(6, Math.round((val / maxVal) * 100));
              return (
                <div
                  key={`${item[labelKey]}-${idx}`}
                  className="group flex flex-1 flex-col items-center gap-2 h-full justify-end min-w-0"
                >
                  <span className="text-[11px] font-bold text-ink tabular-nums opacity-80 group-hover:opacity-100">
                    {formatValue(val)}
                  </span>
                  <div className="w-full flex items-end justify-center flex-1">
                    <div
                      style={{ height: `${pct}%` }}
                      className={cn(
                        'w-full max-w-[36px] rounded-t-md transition-all duration-200',
                        barColors[tone] || barColors.brand
                      )}
                      title={`${item[labelKey]}: ${formatValue(val)}`}
                    />
                  </div>
                  <span className="w-full truncate text-center text-[11px] font-medium text-muted">
                    {item[labelKey]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function HorizontalBreakdownChart({ title, subtitle, items = [], className }) {
  const maxVal = Math.max(1, ...items.map((i) => Number(i.gmv || i.count || 0)));

  return (
    <div className={cn('rounded-card border border-line bg-surface p-5 shadow-card', className)}>
      <div>
        <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>

      <div className="mt-4 space-y-3.5">
        {items.map((item) => {
          const val = Number(item.gmv ?? item.count ?? 0);
          const pct = Math.max(4, Math.round((val / maxVal) * 100));
          return (
            <div key={item.category || item.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">{item.category || item.name}</span>
                <span className="text-muted tabular-nums">
                  {item.count ?? item.listings ?? 0} items ·{' '}
                  <strong className="text-ink">{formatCompactINR(item.gmv || 0)}</strong>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-bg">
                <div
                  style={{ width: `${pct}%` }}
                  className="h-full rounded-full bg-brand transition-all duration-300"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
