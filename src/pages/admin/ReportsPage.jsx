import { useState } from 'react';
import { BarChart3, Download, Gavel, IndianRupee, TrendingUp, Users } from 'lucide-react';
import { adminService } from '../../services';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { formatCompactINR, formatINR } from '../../utils/formatCurrency';
import { PageHeader } from '../../components/common/PageHeader';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';
import { StatCard } from '../../components/common/StatCard';
import { ErrorState } from '../../components/common/ErrorState';
import { DataTable } from '../../components/common/DataTable';
import { MiniChart, HorizontalBreakdownChart } from '../../components/dashboard/MiniChart';
import { useToast } from '../../hooks/useToast';

function exportToCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { toast } = useToast();
  const [range, setRange] = useState('30d');

  const { data, isLoading, error, refetch } = useDashboardStats(
    () => adminService.getReports({ range }),
    [range]
  );

  if (error) {
    return <ErrorState message={error.message} onRetry={refetch} />;
  }

  const kpis = data?.kpis;

  const handleExport = () => {
    const rows = (data?.topAuctions || []).map((a) => ({
      AuctionID: a._id,
      Title: a.title,
      Category: a.categoryName,
      Seller: a.seller?.name,
      Status: a.status,
      BidCount: a.bidCount,
      CurrentBidINR: a.currentBid,
    }));
    if (rows.length === 0) {
      toast.info('No report rows available to export.');
      return;
    }
    exportToCsv(`bidx-top-auctions-${range}.csv`, rows);
    toast.success('CSV report downloaded.');
  };

  const topAuctionCols = [
    {
      key: 'title',
      header: 'Auction',
      render: (row) => <span className="font-semibold text-ink line-clamp-1">{row.title}</span>,
    },
    {
      key: 'categoryName',
      header: 'Category',
      render: (row) => <span className="text-xs text-muted">{row.categoryName}</span>,
    },
    {
      key: 'bidCount',
      header: 'Bids',
      render: (row) => <span className="font-semibold tabular-nums">{row.bidCount}</span>,
    },
    {
      key: 'currentBid',
      header: 'Current / Final Bid',
      render: (row) => (
        <span className="font-display font-bold text-ink tabular-nums">
          {formatINR(row.currentBid)}
        </span>
      ),
    },
  ];

  const topSellerCols = [
    {
      key: 'name',
      header: 'Seller',
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.name}</p>
          <p className="text-xs text-muted">{row.city}</p>
        </div>
      ),
    },
    {
      key: 'listings',
      header: 'Listings',
      render: (row) => <span className="tabular-nums">{row.listings}</span>,
    },
    {
      key: 'bidsReceived',
      header: 'Bids Received',
      render: (row) => <span className="tabular-nums">{row.bidsReceived}</span>,
    },
    {
      key: 'gmv',
      header: 'GMV',
      render: (row) => (
        <span className="font-display font-bold text-brand tabular-nums">
          {formatINR(row.gmv)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Analyze gross merchandise value, bid volume, user growth, and top performers."
        actions={
          <div className="flex items-center gap-2.5">
            <Select
              aria-label="Report date range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="w-36"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </Select>
            <Button
              variant="secondary"
              onClick={handleExport}
              leftIcon={<Download className="h-4 w-4" />}
            >
              Export CSV
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross Bid Value (GMV)"
          value={formatCompactINR(kpis?.gmv ?? 0)}
          icon={IndianRupee}
          tone="brand"
          isLoading={isLoading}
        />
        <StatCard
          label="Total Bids"
          value={(kpis?.totalBids ?? 0).toLocaleString('en-IN')}
          icon={Gavel}
          tone="success"
          isLoading={isLoading}
        />
        <StatCard
          label="New Users"
          value={(kpis?.newUsers ?? 0).toLocaleString('en-IN')}
          icon={Users}
          tone="warning"
          isLoading={isLoading}
        />
        <StatCard
          label="Avg Bid Size"
          value={formatINR(kpis?.avgBidValue ?? 0)}
          icon={TrendingUp}
          tone="live"
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <MiniChart
          title="Bid volume"
          subtitle={`Bids placed (${range})`}
          data={data?.series?.bidVolumePerDay || []}
          valueKey="count"
          labelKey="date"
          tone="brand"
          isLoading={isLoading}
        />
        <MiniChart
          title="New registrations"
          subtitle={`User signups (${range})`}
          data={data?.series?.signupsPerDay || []}
          valueKey="count"
          labelKey="date"
          tone="success"
          isLoading={isLoading}
        />
        <HorizontalBreakdownChart
          title="Category performance"
          subtitle="Listings & GMV split"
          items={data?.categoryPerformance || []}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-brand" aria-hidden="true" />
            <h2 className="type-h3">Top auctions</h2>
          </div>
          <DataTable columns={topAuctionCols} data={data?.topAuctions || []} isLoading={isLoading} />
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-brand" aria-hidden="true" />
            <h2 className="type-h3">Top sellers</h2>
          </div>
          <DataTable columns={topSellerCols} data={data?.topSellers || []} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
