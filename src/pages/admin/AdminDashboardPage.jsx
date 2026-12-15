import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, Gavel, Users } from 'lucide-react';
import { adminService } from '../../services';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { ROUTES } from '../../utils/constants';
import { formatCompactINR, formatINR } from '../../utils/formatCurrency';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { ErrorState } from '../../components/common/ErrorState';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { MiniChart, HorizontalBreakdownChart } from '../../components/dashboard/MiniChart';
import { ActivityFeed } from '../../components/dashboard/ActivityFeed';

export default function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = useDashboardStats(() => adminService.getStats(), []);

  if (error) {
    return <ErrorState message={error.message} onRetry={refetch} />;
  }

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Operations"
        description="Monitor marketplace health, pending listing approvals, and live bidding activity."
        actions={
          <Button
            variant="primary"
            to={ROUTES.ADMIN_APPROVALS}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Review Approvals ({stats?.pendingListings ?? 0})
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={stats?.totalUsers ?? 0}
          icon={Users}
          tone="brand"
          trend="Buyers, sellers & admins"
          isLoading={isLoading}
        />
        <StatCard
          label="Active auctions"
          value={stats?.activeAuctions ?? 0}
          icon={Gavel}
          tone="success"
          trend={`Total active value: ${formatCompactINR(stats?.totalBidValue ?? 0)}`}
          isLoading={isLoading}
        />
        <StatCard
          label="Completed auctions"
          value={stats?.completedAuctions ?? 0}
          icon={CheckCircle2}
          tone="warning"
          trend="Closed & settled"
          isLoading={isLoading}
        />
        <StatCard
          label="Pending listings"
          value={stats?.pendingListings ?? 0}
          icon={ClipboardCheck}
          tone="live"
          trend="Awaiting moderation"
          isLoading={isLoading}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MiniChart
          title="Auctions created (last 7 days)"
          subtitle="Daily new listings submitted to BidX"
          data={data?.series?.auctionsPerDay || []}
          valueKey="count"
          labelKey="date"
        />
        <HorizontalBreakdownChart
          title="Category distribution & GMV"
          subtitle="Listing count and bid volume by category"
          items={data?.categoryBreakdown || []}
        />
      </div>

      {/* Activity + Needs Attention */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ActivityFeed title="Platform activity feed" items={data?.activity || []} />
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-card border border-line bg-surface shadow-card">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h3 className="font-display text-sm font-bold text-ink">Needs attention</h3>
              <Link
                to={ROUTES.ADMIN_APPROVALS}
                className="text-xs font-semibold text-brand hover:underline"
              >
                Open queue
              </Link>
            </div>
            {(data?.needsAttention || []).length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-muted">
                All caught up! No pending listings right now.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {data.needsAttention.map((item) => (
                  <li key={item._id}>
                    <Link
                      to={ROUTES.ADMIN_APPROVALS}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-bg/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ImageWithFallback
                          src={item.images?.[0]}
                          alt={item.title}
                          className="h-11 w-14 shrink-0 rounded-control border border-line"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink line-clamp-1">{item.title}</p>
                          <p className="text-xs text-muted mt-0.5">
                            {item.seller?.name} · Start {formatINR(item.startingPrice)}
                          </p>
                        </div>
                      </div>
                      <Badge tone="warning" className="shrink-0">
                        Pending
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
