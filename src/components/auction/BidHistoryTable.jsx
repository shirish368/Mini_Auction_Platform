import { useState } from 'react';
import { Award } from 'lucide-react';
import { formatINR } from '../../utils/formatCurrency';
import { formatDateTime, formatRelativeTime } from '../../utils/formatDate';
import { cn } from '../../utils/cn';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Tooltip } from '../common/Tooltip';

export function BidHistoryTable({ bids = [] }) {
  const [showAll, setShowAll] = useState(false);

  if (bids.length === 0) {
    return (
      <div className="rounded-card border border-line bg-surface p-8 text-center shadow-card">
        <p className="font-display text-sm font-bold text-ink">No bids placed yet</p>
        <p className="mt-1 text-xs text-muted">
          Be the first bidder to set the pace on this listing.
        </p>
      </div>
    );
  }

  const visibleBids = showAll ? bids : bids.slice(0, 10);

  return (
    <div className="rounded-card border border-line bg-surface shadow-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h3 className="font-display text-sm font-bold text-ink">
          Bid History <span className="text-muted font-medium tabular-nums">({bids.length})</span>
        </h3>
        <span className="text-xs text-muted">Bidder identities are masked for privacy</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-bg/60 text-xs font-semibold uppercase tracking-wide text-muted">
              <th className="px-5 py-2.5">Bidder</th>
              <th className="px-5 py-2.5">Amount</th>
              <th className="px-5 py-2.5 text-right">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visibleBids.map((bid, idx) => {
              const isTop = idx === 0 || bid.isWinning;
              return (
                <tr
                  key={bid._id}
                  className={cn(
                    isTop && 'bg-brand-tint/35',
                    bid.isNew && 'animate-bid-flash'
                  )}
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink">{bid.bidderMasked}</span>
                      {isTop && (
                        <Badge tone="brand">
                          <Award className="h-3 w-3" aria-hidden="true" />
                          Highest
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 font-display font-bold text-ink tabular-nums">
                    {formatINR(bid.amount)}
                  </td>
                  <td className="px-5 py-3 text-right text-xs text-muted">
                    <Tooltip content={formatDateTime(bid.createdAt)}>
                      <span className="cursor-default border-b border-dotted border-muted/40">
                        {formatRelativeTime(bid.createdAt)}
                      </span>
                    </Tooltip>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {bids.length > 10 && (
        <div className="border-t border-line px-5 py-3 text-center">
          <Button variant="ghost" size="sm" onClick={() => setShowAll((s) => !s)}>
            {showAll ? 'Show fewer bids' : `Show all ${bids.length} bids`}
          </Button>
        </div>
      )}
    </div>
  );
}
