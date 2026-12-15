import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { userService } from '../../services';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';

export default function WonAuctionsPage() {
  const { data, isLoading, error, refetch } = useDashboardStats(() => userService.getWonAuctions(), []);

  const items = data?.items || [];

  const columns = [
    {
      key: 'item',
      header: 'Item',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          <ImageWithFallback
            src={row.images?.[0]}
            alt={row.title}
            className="h-12 w-16 shrink-0 rounded-control border border-line"
          />
          <div className="min-w-0">
            <Link
              to={`/auctions/${row._id}`}
              className="font-display text-sm font-bold text-ink hover:text-brand line-clamp-1"
            >
              {row.title}
            </Link>
            <p className="text-xs text-muted">{row.categoryName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'finalPrice',
      header: 'Final Price',
      render: (row) => (
        <span className="font-display font-extrabold text-ink tabular-nums">
          {formatINR(row.finalPrice || row.currentBid)}
        </span>
      ),
    },
    {
      key: 'seller',
      header: 'Seller',
      render: (row) => <span className="text-sm text-ink">{row.seller?.name}</span>,
    },
    {
      key: 'endDate',
      header: 'Won Date',
      render: (row) => <span className="text-xs text-muted">{formatDate(row.endTime)}</span>,
    },
    {
      key: 'payment',
      header: 'Settlement Status',
      render: (row) =>
        row.paymentStatus === 'completed' ? (
          <Badge tone="success">Completed</Badge>
        ) : (
          <Badge tone="warning">Payment pending</Badge>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Won Auctions"
        description="Auctions where you finished as the highest valid bidder."
      />

      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={items}
          isLoading={isLoading}
          emptyState={
            <EmptyState
              icon={Trophy}
              title="No won auctions yet"
              description="Once an auction closes with you as the highest bidder, it will appear here."
              actionLabel="Browse live auctions"
              actionTo={ROUTES.EXPLORE}
            />
          }
        />
      )}
    </div>
  );
}
