import { cn } from '../../utils/cn';

export function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn('skeleton-shimmer rounded-control', className)} />;
}

export function AuctionCardSkeleton({ variant = 'grid' }) {
  if (variant === 'list') {
    return (
      <div className="flex flex-col sm:flex-row gap-4 rounded-card border border-line bg-surface p-4 shadow-card">
        <Skeleton className="h-44 sm:h-36 sm:w-52 shrink-0 rounded-control" />
        <div className="flex-1 space-y-3 py-1">
          <div className="flex gap-2">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-5 w-3/4" />
          <div className="grid grid-cols-3 gap-3 pt-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-card border border-line bg-surface overflow-hidden shadow-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
        <div className="pt-2 border-t border-line flex items-center justify-between">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-24" />
        </div>
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="rounded-card border border-line bg-surface overflow-hidden">
      <div className="p-4 border-b border-line flex gap-4">
        {Array.from({ length: cols }).map((_, idx) => (
          <Skeleton key={idx} className="h-4 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="p-4 flex items-center gap-4">
            {Array.from({ length: cols }).map((__, c) => (
              <Skeleton key={c} className="h-5 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
