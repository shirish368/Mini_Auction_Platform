import { ArrowRight } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { Button } from '../common/Button';
import { AuctionCard } from '../auction/AuctionCard';
import { AuctionCardSkeleton } from '../common/Skeleton';

export function FeaturedAuctions({ auctions = [], isLoading = false }) {
  return (
    <section className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand">Curated Lots</p>
            <h2 className="type-h1 mt-1">Featured live auctions</h2>
            <p className="mt-1.5 text-sm text-muted">
              High-interest listings closing soon across technology, watches, and collectibles.
            </p>
          </div>
          <Button
            variant="secondary"
            to={ROUTES.EXPLORE}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            View all auctions
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, idx) => <AuctionCardSkeleton key={idx} />)
            : auctions.map((auction) => <AuctionCard key={auction._id} auction={auction} />)}
        </div>
      </div>
    </section>
  );
}
