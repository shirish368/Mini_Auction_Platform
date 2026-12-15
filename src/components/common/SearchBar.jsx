import { Search, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = 'Search auctions...',
  className,
  ariaLabel = 'Search',
}) {
  return (
    <div className={cn('relative flex items-center w-full', className)}>
      <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 w-full rounded-control border border-line bg-surface pl-10 pr-9 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => (onClear ? onClear() : onChange(''))}
          aria-label="Clear search"
          className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-bg hover:text-ink transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
