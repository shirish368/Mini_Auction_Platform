import { Link } from 'react-router-dom';
import { CheckCircle2, Gavel, Package, PlusCircle, TrendingUp } from 'lucide-react';
import { auctionService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { formatRelativeTime } from '../../utils/formatDate';
import { Button } from '../../components/common/Button';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { ErrorState } from '../../components/common/ErrorState';
import { MiniChart } from '../../components/dashboard/MiniChart';
import { EndingSoonList } from '../../components/dashboard/EndingSoonList';

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useDashboardStats(
    () => auctionService.getSellerDashboard(),
    [user?._id]
  );

  if (error) {
    return <ErrorState message={error.message} onRetry={refetch} />;
  }

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Seller Overview`}
        description="Track listing approvals, live auction velocity, and incoming bids."
        actions={
          <Button
            variant="primary"
            to={ROUTES.SELLER_ADD}
            leftIcon={<PlusCircle className="h-4 w-4" />}
          >
            Add auction
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total listed"
          value={stats?.totalListed ?? 0}
          icon={Package}
          tone="brand"
          trend="All-time listings created"
          isLoading={isLoading}
        />
        <StatCard
          label="Active auctions"
          value={stats?.activeAuctions ?? 0}
          icon={Gavel}
          tone="success"
          trend="Currently live"
          isLoading={isLoading}
        />
        <StatCard
          label="Completed auctions"
          value={stats?.completedAuctions ?? 0}
          icon={CheckCircle2}
          tone="warning"
          trend={`Revenue: ${formatINR(stats?.totalRevenue ?? 0)}`}
          isLoading={isLoading}
        />
        <StatCard
          label="Total bids received"
          value={stats?.totalBidsReceived ?? 0}
          icon={TrendingUp}
          tone="live"
          trend="Across your listings"
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <MiniChart
            title="Bids received (7-day trend)"
            subtitle="Daily bidding activity across your listings"
            data={data?.bidsOverTime || []}
            valueKey="count"
            labelKey="date"
          />

          {/* Recent Bidding Activity */}
          <div className="rounded-card border border-line bg-surface shadow-card">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h3 className="font-display text-sm font-bold text-ink">Recent bidding activity</h3>
              <Link to={ROUTES.SELLER_BIDS} className="text-xs font-semibold text-brand hover:underline">
                View all
              </Link>
            </div>
            {(data?.recentBids || []).length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-muted">No bids received yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.recentBids.map((bid) => (
                  <li
                    key={bid._id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-bg/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/auctions/${bid.auction}`}
                        className="text-xs font-bold text-ink hover:text-brand line-clamp-1"
                      >
                        {bid.auctionDetails?.title || 'Auction item'}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted">
                        {bid.bidderMasked} · {formatRelativeTime(bid.createdAt)}
                      </p>
                    </div>
                    <span className="font-display text-sm font-bold text-brand tabular-nums shrink-0">
                      {formatINR(bid.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <EndingSoonList
            auctions={data?.endingSoon || []}
            title="Your auctions ending soon"
            emptyText="No active auctions closing soon."
          />
        </div>
      </div>
    </div>
  );
}
