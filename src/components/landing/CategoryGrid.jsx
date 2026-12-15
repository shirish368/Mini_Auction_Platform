import { Link } from 'react-router-dom';
import { Armchair, ArrowUpRight, Bike, Gem, Smartphone, Trophy, Watch } from 'lucide-react';
import { ROUTES } from '../../utils/constants';

const ICON_MAP = {
  Smartphone,
  Watch,
  Gem,
  Bike,
  Armchair,
  Trophy,
};

export function CategoryGrid({ categories = [] }) {
  return (
    <section className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand">Categories</p>
            <h2 className="type-h1 mt-1">Browse by specialty</h2>
          </div>
          <p className="text-sm text-muted">Jump directly into active lots in your area of interest.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Smartphone;
            return (
              <Link
                key={cat._id}
                to={`${ROUTES.EXPLORE}?category=${cat._id}`}
                className="group flex items-center justify-between gap-4 rounded-card border border-line bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-elevated"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-brand-tint text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-ink group-hover:text-brand transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted line-clamp-1">{cat.description}</p>
                    <p className="mt-1 text-xs font-semibold text-brand tabular-nums">
                      {cat.auctionCount} active {cat.auctionCount === 1 ? 'auction' : 'auctions'}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-muted group-hover:text-brand transition-colors" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
