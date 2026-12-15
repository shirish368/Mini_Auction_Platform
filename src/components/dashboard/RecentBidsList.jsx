import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { formatINR } from '../../utils/formatCurrency';
import { Badge } from '../common/Badge';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { CountdownTimer } from '../auction/CountdownTimer';

export function RecentBidsList({ items = [], title = 'Active bids', emptyText = 'You have no active bids.' }) {
  return (
    <div className="rounded-card border border-line bg-surface shadow-card">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
      </div>

      {items.length === 0 ? (
        <p className="px-5 py-8 text-center text-xs text-muted">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item) => {
            const auction = item.auction;
            return (
              <li
                key={auction._id}
                className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-bg/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ImageWithFallback
                    src={auction.images?.[0]}
                    alt={auction.title}
                    className="h-12 w-16 shrink-0 rounded-control border border-line"
                  />
                  <div className="min-w-0">
                    <Link
                      to={`/auctions/${auction._id}`}
                      className="font-display text-sm font-bold text-ink hover:text-brand line-clamp-1"
                    >
                      {auction.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="tabular-nums">
                        Your bid: <strong className="text-ink">{formatINR(item.yourBid)}</strong>
                      </span>
                      <span className="tabular-nums">
                        Highest: <strong className="text-ink">{formatINR(auction.currentBid)}</strong>
                      </span>
                      <CountdownTimer endTime={auction.endTime} size="sm" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                  <Badge tone={item.isWinning ? 'success' : 'warning'}>
                    {item.isWinning ? 'Winning' : 'Outbid'}
                  </Badge>
                  <Link
                    to={`/auctions/${auction._id}`}
                    className="inline-flex items-center gap-1 rounded-control border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
                  >
                    <span>{item.isWinning ? 'View' : 'Raise bid'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
