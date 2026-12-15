import { useCallback, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Gavel, Share2, ShieldCheck, Truck } from 'lucide-react';
import { bidService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useAuction } from '../../hooks/useAuction';
import { useLiveAuction } from '../../hooks/useLiveAuction';
import { AUCTION_STATUS, CONDITION_LABELS, ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { ErrorState } from '../../components/common/ErrorState';
import { Tabs } from '../../components/common/Tabs';
import { MobileDrawer } from '../../components/layout/MobileDrawer';
import { ImageGallery } from '../../components/auction/ImageGallery';
import { StatusBadge } from '../../components/auction/StatusBadge';
import { WatchlistButton } from '../../components/auction/WatchlistButton';
import { SellerInfo } from '../../components/auction/SellerInfo';
import { BidPanel } from '../../components/auction/BidPanel';
import { BidHistoryTable } from '../../components/auction/BidHistoryTable';
import { RelatedAuctions } from '../../components/auction/RelatedAuctions';
import { CountdownTimer } from '../../components/auction/CountdownTimer';

export default function AuctionDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const {
    auction,
    bids,
    related,
    isLoading,
    error,
    refetch,
    applyNewBid,
  } = useAuction(id);

  const [activeTab, setActiveTab] = useState('description');
  const [isSubmittingBid, setIsSubmittingBid] = useState(false);
  const [mobileBidSheetOpen, setMobileBidSheetOpen] = useState(false);
  const bidInputRef = useRef(null);

  const isLive = auction?.status === AUCTION_STATUS.LIVE;

  useLiveAuction(id, {
    isLive,
    onBidReceived: (payload) => {
      applyNewBid(payload.auction, payload.bid);
    },
    onAuctionEnded: () => {
      refetch({ silent: true });
    },
  });

  const handleTimerExpire = useCallback(() => {
    // Re-fetch authoritative status and winner when countdown reaches zero
    refetch({ silent: true });
  }, [refetch]);

  const handlePlaceBid = async (amount) => {
    setIsSubmittingBid(true);
    try {
      const res = await bidService.placeBid(id, amount);
      applyNewBid(res.auction, res.bid);
      toast.success(`Bid of ${formatINR(amount)} placed! You are the highest bidder.`);
      setMobileBidSheetOpen(false);
    } catch (err) {
      toast.error(err?.message || 'Unable to place bid.');
      // Refresh authoritative state if stale bid or ended auction
      await refetch({ silent: true });
      throw err;
    } finally {
      setIsSubmittingBid(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Auction link copied to clipboard.');
    } catch {
      toast.info('Copy link: ' + url);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <Skeleton className="h-5 w-72" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="aspect-[4/3] w-full rounded-card" />
            <div className="flex gap-3">
              <Skeleton className="h-16 w-20" />
              <Skeleton className="h-16 w-20" />
              <Skeleton className="h-16 w-20" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-[460px] w-full rounded-card" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !auction) {
    const isNotFound = error?.status === 404;
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
        <ErrorState
          title={isNotFound ? 'Auction not found' : 'Could not load auction'}
          message={
            error?.message || 'This auction may have been removed or the link is invalid.'
          }
          onRetry={isNotFound ? undefined : refetch}
        />
        <div className="mt-6 text-center">
          <Button variant="primary" to={ROUTES.EXPLORE}>
            Browse all auctions
          </Button>
        </div>
      </div>
    );
  }

  const userHasBid = Boolean(
    user && bids.some((b) => b.bidder === user._id || b.isCurrentUser)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-12 space-y-12">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link to={ROUTES.HOME} className="hover:text-ink transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to={ROUTES.EXPLORE} className="hover:text-ink transition-colors">
          Auctions
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          to={`${ROUTES.EXPLORE}?category=${auction.category}`}
          className="hover:text-ink transition-colors"
        >
          {auction.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-ink line-clamp-1">{auction.title}</span>
      </nav>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Column: Gallery, Info, Tabs, Seller, Bid History */}
        <div className="lg:col-span-7 space-y-8">
          <ImageGallery images={auction.images} title={auction.title} />

          {/* Header Info */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={auction.status} endTime={auction.endTime} />
                <Badge tone="brand">{auction.categoryName}</Badge>
                <Badge tone="default">
                  {CONDITION_LABELS[auction.condition] || 'Good'}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <WatchlistButton auctionId={auction._id} showLabel size="sm" />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleShare}
                  leftIcon={<Share2 className="h-3.5 w-3.5" />}
                >
                  Share
                </Button>
              </div>
            </div>

            <h1 className="type-h1">{auction.title}</h1>
            <p className="text-xs text-muted">
              Listing ID: <span className="font-mono text-ink">{auction._id}</span> · Listed{' '}
              {formatDateTime(auction.createdAt)}
            </p>
          </div>

          {/* Description / Specs / Shipping Tabs */}
          <div className="rounded-card border border-line bg-surface shadow-card overflow-hidden">
            <Tabs
              value={activeTab}
              onChange={setActiveTab}
              className="px-4"
              tabs={[
                { value: 'description', label: 'Description' },
                { value: 'specs', label: 'Details & Specifications' },
                { value: 'shipping', label: 'Shipping & Terms' },
              ]}
            />
            <div className="p-5 text-sm leading-relaxed text-ink">
              {activeTab === 'description' && (
                <p className="whitespace-pre-line text-ink/90">{auction.description}</p>
              )}

              {activeTab === 'specs' && (
                <dl className="divide-y divide-line">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted">Condition</dt>
                    <dd className="font-semibold text-ink">
                      {CONDITION_LABELS[auction.condition] || 'Good'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted">Category</dt>
                    <dd className="font-semibold text-ink">{auction.categoryName}</dd>
                  </div>
                  {(auction.specs || []).map((spec) => (
                    <div key={spec.label} className="flex justify-between gap-4 py-2.5">
                      <dt className="text-muted">{spec.label}</dt>
                      <dd className="font-semibold text-ink text-right">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-3 text-sm text-muted">
                  <div className="flex items-start gap-2.5">
                    <Truck className="h-4 w-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                    <p>
                      <strong className="text-ink">Insured Pan-India Delivery:</strong> Dispatched
                      within 48 hours of settlement via verified courier partners (BlueDart /
                      Delhivery Air). Local pickup available for vehicles.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-success shrink-0 mt-0.5" aria-hidden="true" />
                    <p>
                      <strong className="text-ink">Buyer Protection:</strong> Funds are held in
                      settlement review until delivery confirmation matches listing photos and
                      specifications.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <SellerInfo seller={auction.seller} />

          <BidHistoryTable bids={bids} />
        </div>

        {/* Right Column: Sticky Bidding Panel (Desktop) */}
        <aside className="hidden lg:block lg:col-span-5">
          <div className="sticky top-24 space-y-4">
            <BidPanel
              auction={auction}
              currentUser={user}
              userHasBid={userHasBid}
              onPlaceBid={handlePlaceBid}
              isSubmitting={isSubmittingBid}
              onExpire={handleTimerExpire}
              inputRef={bidInputRef}
            />
          </div>
        </aside>
      </div>

      {/* Related Auctions */}
      <RelatedAuctions auctions={related} />

      {/* Mobile Sticky Bottom Bid Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md px-4 py-3 shadow-elevated lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted">
              {auction.bidCount > 0 ? 'Current bid' : 'Starting price'}
            </p>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-lg font-extrabold text-ink tabular-nums">
                {formatINR(auction.bidCount > 0 ? auction.currentBid : auction.startingPrice)}
              </span>
              {isLive && <CountdownTimer endTime={auction.endTime} size="sm" />}
            </div>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => setMobileBidSheetOpen(true)}
            leftIcon={<Gavel className="h-4 w-4" />}
          >
            {isLive ? 'Place Bid' : 'Bid Details'}
          </Button>
        </div>
      </div>

      {/* Mobile Bid Bottom Sheet */}
      <MobileDrawer
        isOpen={mobileBidSheetOpen}
        onClose={() => setMobileBidSheetOpen(false)}
        title="Bidding Panel"
        position="bottom"
      >
        <div className="p-4">
          <BidPanel
            auction={auction}
            currentUser={user}
            userHasBid={userHasBid}
            onPlaceBid={handlePlaceBid}
            isSubmitting={isSubmittingBid}
            onExpire={handleTimerExpire}
          />
        </div>
      </MobileDrawer>
    </div>
  );
}
