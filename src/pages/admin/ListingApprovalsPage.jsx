import { useCallback, useEffect, useState } from 'react';
import { Check, ClipboardCheck, Eye, X } from 'lucide-react';
import { adminService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { CONDITION_LABELS } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { MobileDrawer } from '../../components/layout/MobileDrawer';

export default function ListingApprovalsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [inspectItem, setInspectItem] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminService.getPendingListings();
      setItems(res.items || []);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (item) => {
    setProcessingId(item._id);
    try {
      const res = await adminService.approveListing(item._id);
      toast.success(`Approved "${item.title}" (${res.auction.status}).`);
      setInspectItem(null);
      setItems((prev) => prev.filter((x) => x._id !== item._id));
    } catch (err) {
      toast.error(err?.message || 'Could not approve listing.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (reason) => {
    if (!rejectTarget) return;
    setProcessingId(rejectTarget._id);
    try {
      await adminService.rejectListing(rejectTarget._id, { reason });
      toast.info(`Rejected "${rejectTarget.title}" with feedback.`);
      setRejectTarget(null);
      setInspectItem(null);
      setItems((prev) => prev.filter((x) => x._id !== rejectTarget._id));
    } catch (err) {
      toast.error(err?.message || 'Could not reject listing.');
    } finally {
      setProcessingId(null);
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Submitted Listing',
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[230px]">
          <ImageWithFallback
            src={row.images?.[0]}
            alt={row.title}
            className="h-12 w-16 shrink-0 rounded-control border border-line"
          />
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setInspectItem(row)}
              className="font-display text-sm font-bold text-ink hover:text-brand text-left line-clamp-1"
            >
              {row.title}
            </button>
            <p className="text-xs text-muted">{row.categoryName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'seller',
      header: 'Seller',
      render: (row) => <span className="text-xs font-semibold text-ink">{row.seller?.name}</span>,
    },
    {
      key: 'startingPrice',
      header: 'Starting Price',
      render: (row) => (
        <span className="font-display font-bold text-ink tabular-nums">
          {formatINR(row.startingPrice)}
        </span>
      ),
    },
    {
      key: 'schedule',
      header: 'Scheduled Start',
      render: (row) => <span className="text-xs text-muted">{formatDateTime(row.startTime)}</span>,
    },
    {
      key: 'actions',
      header: 'Decision',
      className: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setInspectItem(row)}
            leftIcon={<Eye className="h-3.5 w-3.5" />}
          >
            Inspect
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={processingId === row._id}
            onClick={() => handleApprove(row)}
            leftIcon={<Check className="h-3.5 w-3.5" />}
          >
            Approve
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={processingId === row._id}
            onClick={() => setRejectTarget(row)}
            leftIcon={<X className="h-3.5 w-3.5" />}
          >
            Reject
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Listing Approvals"
        description="Inspect newly submitted auctions before they appear in public search and live feeds."
      />

      {error ? (
        <ErrorState message={error.message} onRetry={load} />
      ) : (
        <DataTable
          columns={columns}
          data={items}
          isLoading={isLoading}
          emptyState={
            <EmptyState
              icon={ClipboardCheck}
              title="Approval queue is clear"
              description="Every submitted listing has been reviewed."
            />
          }
        />
      )}

      {/* Inspection Side Drawer */}
      <MobileDrawer
        isOpen={Boolean(inspectItem)}
        onClose={() => setInspectItem(null)}
        title="Inspect Submission"
        position="right"
      >
        {inspectItem && (
          <div className="p-5 space-y-5">
            <div className="grid grid-cols-2 gap-2">
              {(inspectItem.images || []).map((src, idx) => (
                <ImageWithFallback
                  key={`${src}-${idx}`}
                  src={src}
                  alt={`${inspectItem.title} ${idx + 1}`}
                  className="aspect-[4/3] w-full rounded-control border border-line"
                />
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Badge tone="brand">{inspectItem.categoryName}</Badge>
                <Badge tone="default">
                  {CONDITION_LABELS[inspectItem.condition] || 'Good'}
                </Badge>
              </div>
              <h3 className="font-display text-lg font-bold text-ink">{inspectItem.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{inspectItem.description}</p>
            </div>

            <dl className="divide-y divide-line rounded-control border border-line bg-bg/60 px-3.5 text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Seller</dt>
                <dd className="font-semibold text-ink">{inspectItem.seller?.name}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Starting Price</dt>
                <dd className="font-bold text-ink tabular-nums">
                  {formatINR(inspectItem.startingPrice)}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Min Increment</dt>
                <dd className="font-semibold text-ink tabular-nums">
                  {formatINR(inspectItem.minIncrement)}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Start Time</dt>
                <dd className="font-semibold text-ink">{formatDateTime(inspectItem.startTime)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">End Time</dt>
                <dd className="font-semibold text-ink">{formatDateTime(inspectItem.endTime)}</dd>
              </div>
            </dl>

            <div className="flex gap-2.5 pt-2">
              <Button
                variant="primary"
                className="flex-1"
                isLoading={processingId === inspectItem._id}
                onClick={() => handleApprove(inspectItem)}
                leftIcon={<Check className="h-4 w-4" />}
              >
                Approve
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                disabled={processingId === inspectItem._id}
                onClick={() => setRejectTarget(inspectItem)}
                leftIcon={<X className="h-4 w-4" />}
              >
                Reject
              </Button>
            </div>
          </div>
        )}
      </MobileDrawer>

      {/* Reject Reason Modal */}
      <ConfirmDialog
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleReject}
        title="Reject listing"
        description={`Provide feedback so ${rejectTarget?.seller?.name || 'the seller'} can fix and resubmit "${rejectTarget?.title}".`}
        confirmLabel="Reject Listing"
        variant="danger"
        requireReason
        reasonLabel="Rejection reason"
        reasonPlaceholder="e.g. Please upload clearer photos of the serial tag or invoice."
        isLoading={Boolean(processingId)}
      />
    </div>
  );
}
