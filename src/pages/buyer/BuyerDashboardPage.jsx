import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Gavel, Heart, Trophy, Wallet } from 'lucide-react';
import { userService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { Button } from '../../components/common/Button';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { ErrorState } from '../../components/common/ErrorState';
import { RecentBidsList } from '../../components/dashboard/RecentBidsList';
import { EndingSoonList } from '../../components/dashboard/EndingSoonList';
import { ActivityFeed } from '../../components/dashboard/ActivityFeed';
import { AuctionCard } from '../../components/auction/AuctionCard';
import { AuctionCardSkeleton } from '../../components/common/Skeleton';

export default function BuyerDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useDashboardStats(
    () => userService.getBuyerDashboard(),
    [user?._id]
  );

  const firstName = user?.name?.split(' ')[0] || 'Buyer';

  if (error) {
    return <ErrorState message={error.message} onRetry={refetch} />;
  }

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Track your active bids, watched auctions, and upcoming closings in one place."
        actions={
          <Button variant="primary" to={ROUTES.EXPLORE} leftIcon={<Compass className="h-4 w-4" />}>
            Browse auctions
          </Button>
        }
      />

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active bids"
          value={stats?.activeBids ?? 0}
          icon={Gavel}
          tone="brand"
          trend={stats?.outbidCount ? `${stats.outbidCount} currently outbid` : 'All active bids leading'}
          isLoading={isLoading}
        />
        <StatCard
          label="Auctions won"
          value={stats?.auctionsWon ?? 0}
          icon={Trophy}
          tone="success"
          trend="Lifetime settled wins"
          isLoading={isLoading}
        />
        <StatCard
          label="Watched auctions"
          value={stats?.watchedCount ?? 0}
          icon={Heart}
          tone="live"
          trend="Saved to watchlist"
          isLoading={isLoading}
        />
        <StatCard
          label="Winning committed"
          value={formatINR(stats?.totalCommitted ?? 0)}
          icon={Wallet}
          tone="warning"
          trend="Across leading bids"
          isLoading={isLoading}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <RecentBidsList items={data?.activeBidItems || []} />
          <ActivityFeed title="Recent bidding activity" items={data?.activity || []} />
        </div>
        <div className="lg:col-span-5 space-y-6">
          <EndingSoonList
            auctions={data?.upcomingEndings || []}
            title="Upcoming endings (bids & watched)"
          />
        </div>
      </div>

      {/* Watched Auctions Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="type-h2">Watched auctions</h2>
          <Link
            to={ROUTES.BUYER_WATCHLIST}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
          >
            View full watchlist <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <AuctionCardSkeleton key={i} />
            ))}
          </div>
        ) : (data?.watchedPreview || []).length === 0 ? (
          <p className="rounded-card border border-line bg-surface p-6 text-center text-sm text-muted">
            You haven’t watched any auctions yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.watchedPreview.map((auction) => (
              <AuctionCard key={auction._id} auction={auction} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
