import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePagination } from '../../hooks/usePagination';
import { cn } from '../../utils/cn';

export function Pagination({ page = 1, totalPages = 1, onPageChange, className }) {
  const { current, hasPrev, hasNext, pages } = usePagination({ page, totalPages });

  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex items-center justify-center gap-1.5', className)}
    >
      <button
        type="button"
        onClick={() => onPageChange(current - 1)}
        disabled={!hasPrev}
        aria-label="Previous page"
        className="inline-flex h-10 min-w-[40px] items-center justify-center rounded-control border border-line bg-surface px-2.5 text-sm font-medium text-ink hover:bg-bg disabled:opacity-45 disabled:pointer-events-none transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((p, idx) =>
        typeof p === 'string' ? (
          <span key={`${p}-${idx}`} className="px-2 text-sm text-muted select-none">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === current ? 'page' : undefined}
            className={cn(
              'inline-flex h-10 min-w-[40px] items-center justify-center rounded-control border text-sm font-semibold tabular-nums transition-colors',
              p === current
                ? 'border-brand bg-brand text-white'
                : 'border-line bg-surface text-ink hover:bg-bg'
            )}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onPageChange(current + 1)}
        disabled={!hasNext}
        aria-label="Next page"
        className="inline-flex h-10 min-w-[40px] items-center justify-center rounded-control border border-line bg-surface px-2.5 text-sm font-medium text-ink hover:bg-bg disabled:opacity-45 disabled:pointer-events-none transition-colors"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
