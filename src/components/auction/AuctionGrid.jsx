import { AuctionCard } from './AuctionCard';
import { AuctionCardSkeleton } from '../common/Skeleton';

export function AuctionGrid({
  auctions = [],
  variant = 'grid',
  isLoading = false,
  skeletonCount = 6,
  isWatched,
  onToggleWatch,
}) {
  if (isLoading) {
    return (
      <div
        className={
          variant === 'list'
            ? 'flex flex-col gap-4'
            : 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'
        }
      >
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <AuctionCardSkeleton key={idx} variant={variant} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={
        variant === 'list'
          ? 'flex flex-col gap-4'
          : 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'
      }
    >
      {auctions.map((auction) => (
        <AuctionCard
          key={auction._id}
          auction={auction}
          variant={variant}
          isWatched={isWatched ? isWatched(auction._id) : undefined}
          onToggleWatch={onToggleWatch}
        />
      ))}
    </div>
  );
}
