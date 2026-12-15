import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Package, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { auctionService } from '../../services';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { Select } from '../../components/common/Select';
import { DataTable } from '../../components/common/DataTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { StatusBadge } from '../../components/auction/StatusBadge';
import { CountdownTimer } from '../../components/auction/CountdownTimer';

export default function MyListingsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 250);
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [state, setState] = useState({ items: [], total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await auctionService.getSellerListings({
        q: debouncedQ,
        status,
        sort,
        page,
        limit: 8,
      });
      setState({
        items: res.items || [],
        total: res.total || 0,
        totalPages: res.totalPages || 1,
      });
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedQ, status, sort, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const targetId = deleteTarget._id;
    const prevItems = state.items;
    // Optimistic removal
    setState((s) => ({ ...s, items: s.items.filter((i) => i._id !== targetId) }));
    try {
      await auctionService.deleteAuction(targetId);
      toast.success('Listing deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      setState((s) => ({ ...s, items: prevItems }));
      toast.error(err?.message || 'Unable to delete listing.');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Product',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[230px]">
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
            {row.status === 'rejected' && row.rejectionReason && (
              <p className="mt-0.5 text-[11px] font-medium text-danger line-clamp-2">
                Reason: {row.rejectionReason}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <span className="text-xs font-medium text-muted">{row.categoryName}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} endTime={row.endTime} />,
    },
    {
      key: 'currentBid',
      header: 'Current / Start',
      render: (row) => (
        <span className="font-display font-bold text-ink tabular-nums">
          {formatINR(row.bidCount > 0 ? row.currentBid : row.startingPrice)}
        </span>
      ),
    },
    {
      key: 'bids',
      header: 'Bids',
      render: (row) => <span className="font-semibold text-ink tabular-nums">{row.bidCount}</span>,
    },
    {
      key: 'endsIn',
      header: 'Ends in',
      render: (row) =>
        row.status === 'ended' ? (
          <span className="text-xs text-muted">Ended</span>
        ) : (
          <CountdownTimer endTime={row.endTime} size="sm" />
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Listings"
        description="Manage your active, scheduled, pending approval, and completed auctions."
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

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(1);
          }}
          placeholder="Search your listings..."
          className="sm:max-w-xs"
        />

        <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-44"
          >
            <option value="all">All statuses</option>
            <option value="live">Live</option>
            <option value="upcoming">Upcoming</option>
            <option value="pending_approval">Pending approval</option>
            <option value="rejected">Rejected</option>
            <option value="ended">Ended</option>
          </Select>

          <Select
            aria-label="Sort listings"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-40"
          >
            <option value="newest">Newest first</option>
            <option value="ending_soon">Ending soonest</option>
            <option value="highest_bid">Highest bid</option>
            <option value="most_bids">Most bids</option>
          </Select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={load} />
      ) : (
        <DataTable
          columns={columns}
          data={state.items}
          isLoading={isLoading}
          pagination={{
            page,
            totalPages: state.totalPages,
            onPageChange: setPage,
          }}
          rowActions={(row) => {
            const hasBids = row.bidCount > 0;
            return [
              {
                label: 'View listing',
                icon: Eye,
                onClick: () => navigate(`/auctions/${row._id}`),
              },
              {
                label: 'Edit listing',
                icon: Pencil,
                disabled: hasBids,
                tooltip: hasBids ? 'Cannot edit once bids are placed' : undefined,
                onClick: () => navigate(`/seller/listings/${row._id}/edit`),
              },
              { divider: true },
              {
                label: 'Delete',
                icon: Trash2,
                danger: true,
                onClick: () => setDeleteTarget(row),
              },
            ];
          }}
          emptyState={
            <EmptyState
              icon={Package}
              title="No listings found"
              description="Create your first auction listing to reach verified buyers on BidX."
              actionLabel="Add auction"
              actionTo={ROUTES.SELLER_ADD}
            />
          }
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete listing"
        description={`Are you sure you want to remove "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete listing"
        isLoading={isDeleting}
      />
    </div>
  );
}
