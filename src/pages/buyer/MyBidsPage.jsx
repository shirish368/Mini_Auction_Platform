import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Gavel } from 'lucide-react';
import { useBids } from '../../hooks/useBids';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { formatRelativeTime } from '../../utils/formatDate';
import { PageHeader } from '../../components/common/PageHeader';
import { Tabs } from '../../components/common/Tabs';
import { DataTable } from '../../components/common/DataTable';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { CountdownTimer } from '../../components/auction/CountdownTimer';

const STATUS_BADGE = {
  winning: { label: 'Winning', tone: 'success' },
  outbid: { label: 'Outbid', tone: 'warning' },
  won: { label: 'Won', tone: 'brand' },
  lost: { label: 'Ended (Outbid)', tone: 'default' },
};

export default function MyBidsPage() {
  const [tab, setTab] = useState('all');
  const { items, isLoading, error, refetch } = useBids({ mode: 'buyer', params: { status: tab } });

  const columns = [
    {
      key: 'auction',
      header: 'Auction Item',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          <ImageWithFallback
            src={row.auction.images?.[0]}
            alt={row.auction.title}
            className="h-11 w-14 shrink-0 rounded-control border border-line"
          />
          <div className="min-w-0">
            <Link
              to={`/auctions/${row.auction._id}`}
              className="font-display text-sm font-bold text-ink hover:text-brand line-clamp-1"
            >
              {row.auction.title}
            </Link>
            <p className="text-xs text-muted">{row.auction.categoryName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'yourBid',
      header: 'Your Max Bid',
      render: (row) => (
        <span className="font-display font-bold text-ink tabular-nums">
          {formatINR(row.yourHighestBid)}
        </span>
      ),
    },
    {
      key: 'currentBid',
      header: 'Current Highest',
      render: (row) => (
        <span className="font-semibold text-ink tabular-nums">
          {formatINR(row.auction.currentBid)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const cfg = STATUS_BADGE[row.bidStatus] || STATUS_BADGE.outbid;
        return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
      },
    },
    {
      key: 'timeLeft',
      header: 'Time Left',
      render: (row) =>
        row.auction.status === 'ended' ? (
          <span className="text-xs text-muted">{formatRelativeTime(row.auction.endTime)}</span>
        ) : (
          <CountdownTimer endTime={row.auction.endTime} size="sm" />
        ),
    },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      render: (row) => (
        <Link
          to={`/auctions/${row.auction._id}`}
          className="inline-flex items-center gap-1 rounded-control border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
        >
          <span>{row.bidStatus === 'outbid' ? 'Raise bid' : 'View'}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bids"
        description="Monitor every auction you have participated in and respond quickly when outbid."
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'all', label: 'All' },
          { value: 'winning', label: 'Winning' },
          { value: 'outbid', label: 'Outbid' },
          { value: 'ended', label: 'Ended' },
        ]}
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
              icon={Gavel}
              title="No bids in this category"
              description="Explore live listings on the marketplace and place your first bid."
              actionLabel="Explore Auctions"
              actionTo={ROUTES.EXPLORE}
            />
          }
        />
      )}
    </div>
  );
}
