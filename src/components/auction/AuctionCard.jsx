import { Link } from 'react-router-dom';
import { BadgeCheck, Gavel, Star } from 'lucide-react';
import { formatINR } from '../../utils/formatCurrency';
import { AUCTION_STATUS } from '../../utils/constants';
import { cn } from '../../utils/cn';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { StatusBadge } from './StatusBadge';
import { CountdownTimer } from './CountdownTimer';
import { WatchlistButton } from './WatchlistButton';

export function AuctionCard({
  auction,
  variant = 'grid',
  isWatched,
  onToggleWatch,
  className,
}) {
  const detailsUrl = `/auctions/${auction._id}`;
  const isUpcoming = auction.status === AUCTION_STATUS.UPCOMING;
  const priceLabel = isUpcoming
    ? 'Starting bid'
    : auction.bidCount > 0
      ? 'Current bid'
      : 'Starting price';
  const displayPrice =
    auction.bidCount > 0 ? auction.currentBid : auction.startingPrice;

  if (variant === 'list') {
    return (
      <article
        className={cn(
          'group flex flex-col sm:flex-row gap-4 rounded-card border border-line bg-surface p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated',
          className
        )}
      >
        <Link
          to={detailsUrl}
          className="relative block aspect-[4/3] sm:w-56 shrink-0 overflow-hidden rounded-control bg-bg"
        >
          <ImageWithFallback
            src={auction.images?.[0]}
            alt={auction.title}
            className="h-full w-full transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <div className="absolute left-2.5 top-2.5">
            <StatusBadge status={auction.status} endTime={auction.endTime} />
          </div>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="brand">{auction.categoryName}</Badge>
              <div className="flex items-center gap-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Gavel className="h-3.5 w-3.5" aria-hidden="true" />
                  {auction.bidCount} bids
                </span>
                <WatchlistButton
                  auctionId={auction._id}
                  isWatched={isWatched}
                  onToggleWatch={onToggleWatch}
                  size="sm"
                />
              </div>
            </div>

            <Link to={detailsUrl} className="mt-2 block">
              <h3 className="font-display text-base font-bold text-ink line-clamp-2 group-hover:text-brand transition-colors">
                {auction.title}
              </h3>
            </Link>

            <div className="mt-2 flex items-center gap-2 text-xs text-muted">
              <span className="font-medium text-ink">{auction.seller?.name}</span>
              {auction.seller?.isVerified && (
                <BadgeCheck className="h-3.5 w-3.5 text-brand shrink-0" aria-label="Verified seller" />
              )}
              <span className="inline-flex items-center gap-0.5 tabular-nums">
                <Star className="h-3 w-3 fill-warning text-warning" aria-hidden="true" />
                {auction.seller?.rating?.toFixed(1) || '4.8'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-3">
            <div className="flex flex-wrap items-baseline gap-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                  {priceLabel}
                </p>
                <p className="font-display text-lg font-extrabold text-ink tabular-nums">
                  {formatINR(displayPrice)}
                </p>
              </div>
              {auction.bidCount > 0 && (
                <div>
                  <p className="text-[11px] font-medium text-muted">Starting</p>
                  <p className="text-xs font-medium text-muted tabular-nums">
                    {formatINR(auction.startingPrice)}
                  </p>
                </div>
              )}
              <div>
                <p className="text-[11px] font-medium text-muted">
                  {isUpcoming ? 'Opens in' : 'Time left'}
                </p>
                <CountdownTimer
                  endTime={auction.endTime}
                  startTime={isUpcoming ? auction.startTime : undefined}
                  size="md"
                />
              </div>
            </div>

            <Button variant="primary" size="md" to={detailsUrl}>
              View Details
            </Button>
          </div>
        </div>
      </article>
    );
  }

  // Grid variant (default)
  return (
    <article
      className={cn(
        'group flex flex-col rounded-card border border-line bg-surface overflow-hidden shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated',
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg">
        <Link to={detailsUrl} className="block h-full w-full">
          <ImageWithFallback
            src={auction.images?.[0]}
            alt={auction.title}
            className="h-full w-full transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="absolute left-3 top-3">
          <StatusBadge status={auction.status} endTime={auction.endTime} />
        </div>
        <div className="absolute right-3 top-3">
          <WatchlistButton
            auctionId={auction._id}
            isWatched={isWatched}
            onToggleWatch={onToggleWatch}
            size="sm"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Badge tone="brand">{auction.categoryName}</Badge>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted tabular-nums">
              <Gavel className="h-3.5 w-3.5" aria-hidden="true" />
              {auction.bidCount} {auction.bidCount === 1 ? 'bid' : 'bids'}
            </span>
          </div>

          <Link to={detailsUrl} className="mt-2.5 block">
            <h3 className="font-display text-[15px] font-bold leading-snug text-ink line-clamp-2 min-h-[42px] group-hover:text-brand transition-colors">
              {auction.title}
            </h3>
          </Link>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-muted">
            <span className="truncate font-medium text-ink/80">{auction.seller?.name}</span>
            {auction.seller?.isVerified && (
              <BadgeCheck className="h-3.5 w-3.5 text-brand shrink-0" aria-label="Verified seller" />
            )}
            <span className="ml-auto inline-flex items-center gap-0.5 tabular-nums shrink-0">
              <Star className="h-3 w-3 fill-warning text-warning" aria-hidden="true" />
              {auction.seller?.rating?.toFixed(1) || '4.8'}
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-3 border-t border-line pt-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-muted">{priceLabel}</p>
              <p className="font-display text-lg font-extrabold text-ink tabular-nums">
                {formatINR(displayPrice)}
              </p>
              {auction.bidCount > 0 && (
                <p className="text-[11px] text-muted tabular-nums">
                  Start: {formatINR(auction.startingPrice)}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-muted">
                {isUpcoming ? 'Opens in' : 'Ends in'}
              </p>
              <CountdownTimer
                endTime={auction.endTime}
                startTime={isUpcoming ? auction.startTime : undefined}
                size="sm"
              />
            </div>
          </div>

          <Button variant="secondary" size="md" to={detailsUrl} className="w-full hover:border-brand hover:text-brand">
            View Details
          </Button>
        </div>
      </div>
    </article>
  );
}
