import { LayoutGrid, List } from 'lucide-react';
import { cn } from '../../utils/cn';

export function ViewToggle({ value = 'grid', onChange }) {
  return (
    <div
      role="group"
      aria-label="View mode"
      className="inline-flex rounded-control border border-line bg-surface p-1 shadow-card"
    >
      <button
        type="button"
        onClick={() => onChange('grid')}
        aria-pressed={value === 'grid'}
        aria-label="Grid view"
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors',
          value === 'grid' ? 'bg-brand-tint text-brand' : 'text-muted hover:text-ink'
        )}
      >
        <LayoutGrid className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onChange('list')}
        aria-pressed={value === 'list'}
        aria-label="List view"
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors',
          value === 'list' ? 'bg-brand-tint text-brand' : 'text-muted hover:text-ink'
        )}
      >
        <List className="h-4 w-4" />
      </button>
    </div>
  );
}
