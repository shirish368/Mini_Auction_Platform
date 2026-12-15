import { ArrowRight } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { Button } from '../common/Button';

export function CTABand() {
  return (
    <section className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-ink p-8 sm:p-10 lg:flex-row lg:items-center text-white shadow-elevated">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to place your first winning bid?
            </h2>
            <p className="text-sm sm:text-base text-white/75">
              Join BidX today as a buyer or verified seller. Explore live lots or publish your own
              auction in minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              to={ROUTES.REGISTER}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Join BidX
            </Button>
            <Button
              variant="secondary"
              size="lg"
              to={ROUTES.EXPLORE}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              Browse Auctions
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
