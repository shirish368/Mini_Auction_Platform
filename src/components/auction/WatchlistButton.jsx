import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWatchlist } from '../../hooks/useWatchlist';
import { ROUTES } from '../../utils/constants';
import { cn } from '../../utils/cn';

export function WatchlistButton({
  auctionId,
  isWatched: controlledWatched,
  onToggleWatch,
  size = 'md',
  showLabel = false,
  className,
}) {
  const { isWatched: ctxIsWatched, toggleWatch } = useWatchlist();
  const navigate = useNavigate();

  const active = controlledWatched !== undefined ? controlledWatched : ctxIsWatched(auctionId);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleWatch) {
      const res = await onToggleWatch(auctionId);
      if (res?.requiresAuth) navigate(ROUTES.LOGIN);
      return;
    }
    const res = await toggleWatch(auctionId);
    if (res?.requiresAuth) {
      navigate(ROUTES.LOGIN);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={active ? 'Remove from watchlist' : 'Add to watchlist'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-control border transition-all duration-150',
        size === 'sm' ? 'h-9 px-2.5 text-xs font-semibold' : 'h-10 px-3 text-sm font-semibold',
        active
          ? 'border-live/30 bg-live-tint text-live'
          : 'border-line bg-surface/95 text-muted hover:text-live hover:border-live/30',
        className
      )}
    >
      <Heart className={cn('h-4 w-4 shrink-0', active && 'fill-current')} aria-hidden="true" />
      {showLabel && <span>{active ? 'Watching' : 'Watch'}</span>}
    </button>
  );
}
