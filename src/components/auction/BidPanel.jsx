import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Gavel, Lock, Trophy } from 'lucide-react';
import { AUCTION_STATUS, ROLES, ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { getMinNextBid, getQuickBidAmounts, validateBidAmount } from '../../utils/bidRules';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { CountdownTimer } from './CountdownTimer';
import { PlaceBidModal } from './PlaceBidModal';

/**
 * UX-ONLY BID CONTROLS:
 * Client-side validation (bidRules.js) provides instant hints only.
 * The backend MUST independently enforce authentication, buyer role, non-seller checks,
 * live auction status, minimum increment, and atomic winner determination.
 */
export function BidPanel({
  auction,
  currentUser,
  userHasBid = false,
  onPlaceBid,
  isSubmitting = false,
  onExpire,
  inputRef,
}) {
  const location = useLocation();
  const minNext = getMinNextBid(auction);
  const quickAmounts = getQuickBidAmounts(auction);

  const [bidValue, setBidValue] = useState(String(minNext));
  const [inlineError, setInlineError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Sync suggested amount when minimum next bid rises due to new bids
  useEffect(() => {
    setBidValue((prev) => {
      const num = Number(prev);
      if (!prev || Number.isNaN(num) || num < minNext) {
        return String(minNext);
      }
      return prev;
    });
    setInlineError(null);
  }, [minNext]);

  if (!auction) return null;

  const sellerId = typeof auction.seller === 'object' ? auction.seller?._id : auction.seller;
  const isOwner = Boolean(currentUser && sellerId === currentUser._id);
  const isLive = auction.status === AUCTION_STATUS.LIVE;
  const isUpcoming = auction.status === AUCTION_STATUS.UPCOMING;
  const isEnded = auction.status === AUCTION_STATUS.ENDED;
  const isHighestBidder = Boolean(currentUser && auction.highestBidder === currentUser._id);
  const wasOutbid = Boolean(currentUser && userHasBid && !isHighestBidder && isLive);

  const validation = validateBidAmount(auction, bidValue, currentUser);

  const handleSubmit = (e) => {
    e.preventDefault();
    const check = validateBidAmount(auction, bidValue, currentUser);
    if (!check.valid) {
      setInlineError(check.error);
      return;
    }
    setInlineError(null);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    const amountNum = Number(bidValue);
    try {
      await onPlaceBid(amountNum);
      setConfirmOpen(false);
    } catch {
      setConfirmOpen(false);
    }
  };

  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-card space-y-5">
      {/* Status Banner for current user */}
      {isLive && isHighestBidder && (
        <div className="flex items-center gap-2.5 rounded-control border border-success/25 bg-success-tint px-3.5 py-2.5 text-xs font-semibold text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>You are currently the highest bidder!</span>
        </div>
      )}

      {wasOutbid && (
        <div className="flex items-center gap-2.5 rounded-control border border-warning/30 bg-warning-tint px-3.5 py-2.5 text-xs font-semibold text-warning">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>You have been outbid. Place a higher bid to reclaim the lead.</span>
        </div>
      )}

      {/* Key Figures */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              {isEnded
                ? auction.winner
                  ? 'Winning bid'
                  : 'Ended with no bids'
                : auction.bidCount > 0
                  ? 'Current highest bid'
                  : 'Starting price'}
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold text-ink tabular-nums">
              {formatINR(auction.bidCount > 0 ? auction.currentBid : auction.startingPrice)}
            </p>
          </div>
          <div className="text-right text-xs text-muted tabular-nums">
            <p className="font-semibold text-ink">{auction.bidCount} bids</p>
            <p>{auction.uniqueBiddersCount || 0} bidders</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 rounded-control bg-bg p-3 text-xs">
          <div>
            <p className="text-muted">Starting price</p>
            <p className="font-semibold text-ink tabular-nums mt-0.5">
              {formatINR(auction.startingPrice)}
            </p>
          </div>
          <div>
            <p className="text-muted">Min increment</p>
            <p className="font-semibold text-ink tabular-nums mt-0.5">
              {formatINR(auction.minIncrement)}
            </p>
          </div>
        </div>
      </div>

      {/* Countdown */}
      <div className="space-y-2 border-t border-line pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {isUpcoming ? 'Bidding opens in' : isEnded ? 'Auction status' : 'Time remaining'}
        </p>
        {isEnded ? (
          <div className="rounded-control border border-line bg-bg px-4 py-3 flex items-center gap-3">
            <Trophy
              className={`h-5 w-5 shrink-0 ${auction.winner ? 'text-success' : 'text-muted'}`}
              aria-hidden="true"
            />
            <div className="text-xs">
              <p className="font-bold text-ink">
                {auction.winner
                  ? `Won by ${auction.winnerName || 'Verified bidder'}`
                  : 'Closed without winning bids'}
              </p>
              <p className="text-muted mt-0.5">
                {auction.finalPrice
                  ? `Final price: ${formatINR(auction.finalPrice)}`
                  : 'Reserve / starting price not met'}
              </p>
            </div>
          </div>
        ) : (
          <CountdownTimer
            endTime={auction.endTime}
            startTime={isUpcoming ? auction.startTime : undefined}
            size="lg"
            showLabels
            onExpire={onExpire}
          />
        )}
      </div>

      {/* Bidding Controls */}
      <div className="border-t border-line pt-4">
        {!isLive ? (
          <div className="rounded-control border border-line bg-bg p-3.5 text-center text-xs text-muted">
            {isUpcoming
              ? 'Bidding is disabled until the scheduled start time.'
              : isEnded
                ? 'This auction has closed. Bidding is no longer available.'
                : 'Bidding is currently unavailable for this listing.'}
          </div>
        ) : !currentUser ? (
          <div className="space-y-3 rounded-control border border-line bg-bg p-4 text-center">
            <Lock className="mx-auto h-5 w-5 text-brand" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-ink">Log in to place a bid</p>
              <p className="mt-0.5 text-xs text-muted">
                Minimum next valid bid is {formatINR(minNext)}.
              </p>
            </div>
            <Button
              variant="primary"
              className="w-full"
              as={Link}
              to={ROUTES.LOGIN}
              state={{ from: location }}
            >
              Sign in to Bid
            </Button>
          </div>
        ) : isOwner ? (
          <div className="rounded-control border border-line bg-bg p-3.5 text-center text-xs font-medium text-muted">
            You are the seller of this item and cannot place bids on your own listing.
          </div>
        ) : currentUser.role !== ROLES.BUYER ? (
          <div className="rounded-control border border-line bg-bg p-3.5 text-center text-xs font-medium text-muted">
            Signed in as <strong>{currentUser.role}</strong>. Switch to a buyer account to place bids.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="bid-amount-input" className="font-semibold text-ink">
                  Your bid amount
                </label>
                <span className="text-muted tabular-nums">
                  Min: <strong className="text-ink">{formatINR(minNext)}</strong>
                </span>
              </div>

              <Input
                ref={inputRef}
                id="bid-amount-input"
                type="number"
                step={auction.minIncrement}
                value={bidValue}
                hasError={Boolean(inlineError)}
                onChange={(e) => {
                  setBidValue(e.target.value);
                  if (inlineError) setInlineError(null);
                }}
                leftAdornment={<span className="text-sm font-bold text-ink">₹</span>}
                className="font-display font-bold tabular-nums"
              />

              {inlineError && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-danger">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{inlineError}</span>
                </p>
              )}

              {!inlineError && validation.warning && (
                <p className="mt-1.5 text-xs font-medium text-warning">{validation.warning}</p>
              )}
            </div>

            {/* Quick-bid chips */}
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setBidValue(String(chip.amount));
                    setInlineError(null);
                  }}
                  className="rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:bg-brand-tint hover:text-brand transition-colors tabular-nums"
                >
                  {chip.label} · {formatINR(chip.amount)}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isSubmitting}
              leftIcon={<Gavel className="h-4 w-4" />}
            >
              Place Bid
            </Button>
          </form>
        )}
      </div>

      <PlaceBidModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        auctionTitle={auction.title}
        amount={Number(bidValue) || minNext}
        isSubmitting={isSubmitting}
        warning={validation.warning}
      />
    </div>
  );
}
