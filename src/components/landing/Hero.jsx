import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Gavel, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { CountdownTimer } from '../auction/CountdownTimer';

const LIVE_CHIPS = [
  { bidder: 'R***a K.', amount: 139500, label: 'New highest bid' },
  { bidder: 'S***h R.', amount: 141000, label: 'Bid placed just now' },
  { bidder: 'A***n M.', amount: 142500, label: 'Competing bid' },
];

export function Hero({ previewAuction }) {
  const [chipIdx, setChipIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setChipIdx((i) => (i + 1) % LIVE_CHIPS.length);
    }, 3600);
    return () => clearInterval(id);
  }, []);

  const activeChip = LIVE_CHIPS[chipIdx];
  const fallbackEnd = new Date(Date.now() + 28 * 60 * 1000).toISOString();

  return (
    <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-brand-tint/45 via-bg to-bg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <Badge tone="brand" dot pulse>
              Live auctions happening now
            </Badge>

            <h1 className="type-display">
              Bid smarter. <span className="text-brand">Win rarer.</span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-muted leading-relaxed">
              Discover verified electronics, heritage silk, Swiss timepieces, and curated
              collectibles on India’s transparent mini-auction marketplace. Real-time bidding,
              verified sellers, and deterministic closing times.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                to={ROUTES.EXPLORE}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Explore Auctions
              </Button>
              <Button
                variant="secondary"
                size="lg"
                to={`${ROUTES.REGISTER}?role=seller`}
              >
                Start Selling
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-3 text-xs font-semibold text-muted">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-brand" aria-hidden="true" />
                Verified sellers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
                Secure INR bidding
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-warning" aria-hidden="true" />
                Live bid updates
              </span>
            </div>
          </div>

          {/* Right Composed Auction Visual */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-md">
              {/* Floating main card */}
              <div className="rounded-card border border-line bg-surface p-4 shadow-elevated">
                <div className="relative aspect-[4/3] overflow-hidden rounded-control bg-bg">
                  <ImageWithFallback
                    src={previewAuction?.images?.[0]}
                    alt={previewAuction?.title || 'Featured live auction'}
                    className="h-full w-full"
                  />
                  <div className="absolute right-3 top-3">
                    <Badge tone="live" dot pulse>
                      Ending soon
                    </Badge>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <Badge tone="brand">{previewAuction?.categoryName || 'Electronics'}</Badge>
                    <span className="inline-flex items-center gap-1 font-semibold text-muted tabular-nums">
                      <Gavel className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      {(previewAuction?.bidCount || 10) + chipIdx} bids
                    </span>
                  </div>

                  <h2 className="font-display text-base font-bold text-ink line-clamp-1">
                    {previewAuction?.title || 'Apple MacBook Pro 14" M3 Pro, Space Black (2023)'}
                  </h2>

                  <div className="flex items-end justify-between border-t border-line pt-3">
                    <div>
                      <p className="text-[11px] font-medium text-muted">Current highest bid</p>
                      <p className="font-display text-2xl font-extrabold text-ink tabular-nums">
                        {formatINR((previewAuction?.currentBid || 139500) + chipIdx * 1500)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-medium text-muted">Closes in</p>
                      <CountdownTimer
                        endTime={previewAuction?.endTime || fallbackEnd}
                        size="md"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Overlapping floating bid notification chip 1 */}
              <div className="hidden sm:flex items-center gap-2.5 rounded-card border border-line bg-surface px-3.5 py-2.5 shadow-elevated absolute -left-8 top-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-success-tint text-success">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-ink">{activeChip.label}</p>
                  <p className="text-xs text-muted tabular-nums">
                    {activeChip.bidder} · <strong className="text-ink">{formatINR(activeChip.amount)}</strong>
                  </p>
                </div>
              </div>

              {/* Overlapping floating chip 2 */}
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-brand/20 bg-brand text-white px-3.5 py-1.5 text-xs font-semibold shadow-elevated absolute -right-4 -bottom-4">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" aria-hidden="true" />
                <span>38 watching live</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
