import { ShieldCheck } from 'lucide-react';
import { formatINR } from '../../utils/formatCurrency';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export function PlaceBidModal({
  isOpen,
  onClose,
  onConfirm,
  auctionTitle,
  amount,
  isSubmitting,
  warning,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? undefined : onClose}
      title="Confirm your bid"
      size="sm"
      closeOnOverlay={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onConfirm} isLoading={isSubmitting}>
            Confirm Bid ({formatINR(amount)})
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-control border border-line bg-bg p-3.5 space-y-2">
          <p className="text-xs font-medium text-muted">Auction item</p>
          <p className="font-display text-sm font-bold text-ink line-clamp-2">{auctionTitle}</p>
          <div className="flex items-baseline justify-between border-t border-line pt-2">
            <span className="text-xs font-medium text-muted">Your bid amount</span>
            <span className="font-display text-xl font-extrabold text-brand tabular-nums">
              {formatINR(amount)}
            </span>
          </div>
        </div>

        {warning && (
          <div className="rounded-control border border-warning/30 bg-warning-tint px-3.5 py-2.5 text-xs font-medium text-warning">
            {warning}
          </div>
        )}

        <div className="flex items-start gap-2.5 text-xs text-muted leading-relaxed">
          <ShieldCheck className="h-4 w-4 text-success shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Bids placed on BidX are binding offers. If you remain the highest valid bidder when the
            countdown reaches zero, you commit to completing the purchase.
          </p>
        </div>
      </div>
    </Modal>
  );
}
