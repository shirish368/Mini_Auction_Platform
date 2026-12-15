import { useCallback, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { watchlistService } from '../../services';
import { useWatchlist } from '../../hooks/useWatchlist';
import { ROUTES } from '../../utils/constants';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { AuctionGrid } from '../../components/auction/AuctionGrid';

export default function WatchlistPage() {
  const { toggleWatch } = useWatchlist();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await watchlistService.getWatchlist();
      setItems(res.items || []);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (auctionId) => {
    const prev = items;
    setItems((curr) => curr.filter((a) => a._id !== auctionId));
    const res = await toggleWatch(auctionId);
    if (res?.error) {
      setItems(prev);
    }
    return res;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Watchlist"
        description="Auctions you are keeping an eye on before placing your next bid."
      />

      {error ? (
        <ErrorState message={error.message} onRetry={load} />
      ) : !isLoading && items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your watchlist is empty"
          description="Tap the heart icon on any auction card to save items here."
          actionLabel="Explore Auctions"
          actionTo={ROUTES.EXPLORE}
        />
      ) : (
        <AuctionGrid
          auctions={items}
          isLoading={isLoading}
          skeletonCount={6}
          isWatched={() => true}
          onToggleWatch={handleToggle}
        />
      )}
    </div>
  );
}
