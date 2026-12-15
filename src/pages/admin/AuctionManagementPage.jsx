import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Gavel, PauseCircle, PlayCircle, StopCircle, Trash2 } from 'lucide-react';
import { adminService, auctionService } from '../../services';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { AUCTION_STATUS } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Select } from '../../components/common/Select';
import { DataTable } from '../../components/common/DataTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { StatusBadge } from '../../components/auction/StatusBadge';

export default function AuctionManagementPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 250);
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);

  const [state, setState] = useState({ items: [], total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [actionModal, setActionModal] = useState(null);
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    auctionService.getCategories().then((res) => setCategories(res.items || [])).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminService.getAuctions({
        q: debouncedQ,
        status,
        category,
        page,
        limit: 10,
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
  }, [debouncedQ, status, category, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async (reason) => {
    if (!actionModal) return;
    setIsMutating(true);
    try {
      const { type, auction } = actionModal;
      if (type === 'pause') {
        await adminService.updateAuctionStatus(auction._id, {
          status: AUCTION_STATUS.CANCELLED,
        });
        toast.info(`Paused "${auction.title}".`);
      } else if (type === 'resume') {
        await adminService.updateAuctionStatus(auction._id, {
          status: AUCTION_STATUS.LIVE,
        });
        toast.success(`Resumed "${auction.title}".`);
      } else if (type === 'force_close') {
        await adminService.updateAuctionStatus(auction._id, {
          status: AUCTION_STATUS.ENDED,
          reason,
        });
        toast.warning(`Force-closed "${auction.title}".`);
      } else if (type === 'remove') {
        await adminService.removeAuction(auction._id, { reason });
        toast.success(`Removed "${auction.title}".`);
      }
      setActionModal(null);
      load();
    } catch (err) {
      toast.error(err?.message || 'Action failed.');
    } finally {
      setIsMutating(false);
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Auction',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          <ImageWithFallback
            src={row.images?.[0]}
            alt={row.title}
            className="h-11 w-14 shrink-0 rounded-control border border-line"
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
      key: 'seller',
      header: 'Seller',
      render: (row) => <span className="text-xs font-medium text-ink">{row.seller?.name}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} endTime={row.endTime} />,
    },
    {
      key: 'currentBid',
      header: 'Current Bid',
      render: (row) => (
        <span className="font-display font-bold text-ink tabular-nums">
          {formatINR(row.bidCount > 0 ? row.currentBid : row.startingPrice)}
        </span>
      ),
    },
    {
      key: 'bids',
      header: 'Bids',
      render: (row) => <span className="font-semibold tabular-nums">{row.bidCount}</span>,
    },
    {
      key: 'endTime',
      header: 'End Time',
      render: (row) => <span className="text-xs text-muted">{formatDateTime(row.endTime)}</span>,
    },
  ];

  const requireReason =
    actionModal?.type === 'remove' || actionModal?.type === 'force_close';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Auction Management"
        description="Inspect, pause, force-close, or remove marketplace listings. Backend enforces all rules authoritatively."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(1);
          }}
          placeholder="Search auction title or seller..."
          className="sm:max-w-xs"
        />

        <div className="flex flex-wrap gap-2.5 sm:ml-auto">
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="all">All statuses</option>
            <option value="live">Live</option>
            <option value="upcoming">Upcoming</option>
            <option value="pending_approval">Pending approval</option>
            <option value="ended">Ended</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Paused / Cancelled</option>
          </Select>

          <Select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="w-44"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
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
          pagination={{ page, totalPages: state.totalPages, onPageChange: setPage }}
          rowActions={(row) => [
            {
              label: 'View listing',
              icon: Eye,
              onClick: () => navigate(`/auctions/${row._id}`),
            },
            ...(row.status === AUCTION_STATUS.LIVE
              ? [
                  {
                    label: 'Pause auction',
                    icon: PauseCircle,
                    onClick: () => setActionModal({ type: 'pause', auction: row }),
                  },
                  {
                    label: 'Force-close auction',
                    icon: StopCircle,
                    onClick: () => setActionModal({ type: 'force_close', auction: row }),
                  },
                ]
              : row.status === AUCTION_STATUS.CANCELLED
                ? [
                    {
                      label: 'Resume auction',
                      icon: PlayCircle,
                      onClick: () => setActionModal({ type: 'resume', auction: row }),
                    },
                  ]
                : []),
            { divider: true },
            {
              label: 'Remove listing',
              icon: Trash2,
              danger: true,
              onClick: () => setActionModal({ type: 'remove', auction: row }),
            },
          ]}
          emptyState={
            <EmptyState
              icon={Gavel}
              title="No auctions match your filters"
              description="Try broadening your status or category selection."
            />
          }
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        onConfirm={handleConfirm}
        title={
          actionModal?.type === 'remove'
            ? 'Remove auction listing'
            : actionModal?.type === 'force_close'
              ? 'Force-close auction'
              : actionModal?.type === 'pause'
                ? 'Pause auction'
                : 'Resume auction'
        }
        description={`Confirm moderation action on "${actionModal?.auction?.title}".`}
        confirmLabel={
          actionModal?.type === 'remove'
            ? 'Remove listing'
            : actionModal?.type === 'force_close'
              ? 'Force-close'
              : 'Confirm'
        }
        variant={actionModal?.type === 'resume' ? 'primary' : 'danger'}
        requireReason={requireReason}
        reasonLabel="Moderation reason"
        reasonPlaceholder="Explain why this auction is being force-closed or removed..."
        isLoading={isMutating}
      />
    </div>
  );
}
