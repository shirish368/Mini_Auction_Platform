import { Compass, Home } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { Button } from '../../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <span className="rounded-full bg-brand-tint px-3.5 py-1 text-xs font-bold text-brand">
        404 — Page Not Found
      </span>
      <h1 className="type-h1 mt-4">We couldn’t find that page</h1>
      <p className="mt-2 text-sm text-muted">
        The auction link may have moved or the URL doesn’t exist. Head back to explore live
        auctions on BidX.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" to={ROUTES.HOME} leftIcon={<Home className="h-4 w-4" />}>
          Back to Home
        </Button>
        <Button variant="secondary" to={ROUTES.EXPLORE} leftIcon={<Compass className="h-4 w-4" />}>
          Explore Auctions
        </Button>
      </div>
    </div>
  );
}
