import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { watchlistService } from '../services';
import { AuthContext } from './AuthContext';
import { ToastContext } from './ToastContext';

export const WatchlistContext = createContext(null);

export function WatchlistProvider({ children }) {
  const { isAuthenticated, user } = useContext(AuthContext);
  const { toast } = useContext(ToastContext);
  const [watchedIds, setWatchedIds] = useState(() => new Set());
  const [isLoading, setIsLoading] = useState(false);

  const refreshIds = useCallback(async () => {
    if (!isAuthenticated) {
      setWatchedIds(new Set());
      return;
    }
    setIsLoading(true);
    try {
      const res = await watchlistService.getWatchlistIds();
      setWatchedIds(new Set(res?.ids || []));
    } catch {
      // keep existing state on transient failure
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshIds();
  }, [refreshIds, user?._id]);

  const isWatched = useCallback((auctionId) => watchedIds.has(auctionId), [watchedIds]);

  const toggleWatch = useCallback(
    async (auctionId) => {
      if (!isAuthenticated) {
        toast.info('Please log in to save auctions to your watchlist.');
        return { requiresAuth: true };
      }

      const currentlyWatched = watchedIds.has(auctionId);
      // Optimistic update
      setWatchedIds((prev) => {
        const next = new Set(prev);
        if (currentlyWatched) next.delete(auctionId);
        else next.add(auctionId);
        return next;
      });

      try {
        if (currentlyWatched) {
          await watchlistService.removeFromWatchlist(auctionId);
          toast.info('Removed from your watchlist.');
        } else {
          await watchlistService.addToWatchlist(auctionId);
          toast.success('Added to your watchlist.');
        }
        return { watched: !currentlyWatched };
      } catch (err) {
        // Rollback on failure
        setWatchedIds((prev) => {
          const next = new Set(prev);
          if (currentlyWatched) next.add(auctionId);
          else next.delete(auctionId);
          return next;
        });
        toast.error(err?.message || 'Could not update watchlist.');
        return { error: err };
      }
    },
    [isAuthenticated, watchedIds, toast]
  );

  const value = useMemo(
    () => ({
      watchedIds,
      watchedCount: watchedIds.size,
      isLoading,
      isWatched,
      toggleWatch,
      refreshIds,
    }),
    [watchedIds, isLoading, isWatched, toggleWatch, refreshIds]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}
