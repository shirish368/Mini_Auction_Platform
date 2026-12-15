import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/formatCurrency';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { CountdownTimer } from '../auction/CountdownTimer';

export function EndingSoonList({
  auctions = [],
  title = 'Ending soonest',
  emptyText = 'No live auctions ending soon.',
}) {
  return (
    <div className="rounded-card border border-line bg-surface shadow-card">
      <div className="border-b border-line px-5 py-3.5">
        <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
      </div>

      {auctions.length === 0 ? (
        <p className="px-5 py-8 text-center text-xs text-muted">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-line">
          {auctions.map((auction) => (
            <li key={auction._id}>
              <Link
                to={`/auctions/${auction._id}`}
                className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-bg/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ImageWithFallback
                    src={auction.images?.[0]}
                    alt={auction.title}
                    className="h-11 w-14 shrink-0 rounded-control border border-line"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink line-clamp-1">{auction.title}</p>
                    <p className="mt-0.5 text-xs text-muted tabular-nums">
                      {formatINR(auction.currentBid)} · {auction.bidCount} bids
                    </p>
                  </div>
                </div>
                <CountdownTimer endTime={auction.endTime} size="sm" className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
