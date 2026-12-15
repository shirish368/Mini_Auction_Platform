import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import { useBids } from '../../hooks/useBids';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { formatDateTime, formatRelativeTime } from '../../utils/formatDate';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Tooltip } from '../../components/common/Tooltip';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';

export default function SellerBidsPage() {
  const [page, setPage] = useState(1);
  const { items, totalPages, isLoading, error, refetch } = useBids({
    mode: 'seller',
    params: { page, limit: 10 },
  });

  const columns = [
    {
      key: 'auction',
      header: 'Listing',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          <ImageWithFallback
            src={row.auctionDetails?.images?.[0]}
            alt={row.auctionDetails?.title}
            className="h-11 w-14 shrink-0 rounded-control border border-line"
          />
          <Link
            to={`/auctions/${row.auction}`}
            className="font-display text-sm font-bold text-ink hover:text-brand line-clamp-1"
          >
            {row.auctionDetails?.title || 'Auction item'}
          </Link>
        </div>
      ),
    },
    {
      key: 'bidder',
      header: 'Bidder',
      render: (row) => <span className="text-sm font-medium text-ink">{row.bidderMasked}</span>,
    },
    {
      key: 'amount',
      header: 'Bid Amount',
      render: (row) => (
        <span className="font-display font-bold text-ink tabular-nums">
          {formatINR(row.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'State',
      render: (row) =>
        row.isWinning ? (
          <Badge tone="success">Highest Bid</Badge>
        ) : (
          <Badge tone="default">Outbid</Badge>
        ),
    },
    {
      key: 'time',
      header: 'Placed',
      render: (row) => (
        <Tooltip content={formatDateTime(row.createdAt)}>
          <span className="text-xs text-muted">{formatRelativeTime(row.createdAt)}</span>
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bids Received"
        description="Real-time ledger of every bid placed across your listings."
      />

      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={items}
          isLoading={isLoading}
          pagination={{ page, totalPages, onPageChange: setPage }}
          emptyState={
            <EmptyState
              icon={TrendingUp}
              title="No bids received yet"
              description="Once buyers bid on your live auctions, each bid appears here."
              actionLabel="View My Listings"
              actionTo={ROUTES.SELLER_LISTINGS}
            />
          }
        />
      )}
    </div>
  );
}
