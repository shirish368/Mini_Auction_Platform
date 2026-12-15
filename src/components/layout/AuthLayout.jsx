import { Link, Outlet } from 'react-router-dom';
import { CheckCircle2, Gavel, ShieldCheck, Zap } from 'lucide-react';
import { ROUTES } from '../../utils/constants';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-bg lg:grid lg:grid-cols-2">
      {/* Left Form Column */}
      <div className="flex flex-col justify-between px-4 py-8 sm:px-8 lg:px-14">
        <div>
          <Link to={ROUTES.HOME} className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-tint text-brand">
              <Gavel className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-ink">
              Bid<span className="text-brand">X</span>
            </span>
          </Link>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          <Outlet />
        </div>

        <p className="text-xs text-muted">
          &copy; {new Date().getFullYear()} BidX Marketplace. Demo simulation build.
        </p>
      </div>

      {/* Right Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-ink p-12 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-brand/30 blur-3xl"
        />
        <div className="relative z-10 max-w-md space-y-6 my-auto">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-tint">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Real-time curated auctions
          </span>
          <h2 className="font-display text-3xl font-extrabold leading-tight">
            Fair, transparent bidding for verified collectors and sellers.
          </h2>
          <p className="text-sm text-white/75 leading-relaxed">
            Every listing on BidX passes quality moderation, displays complete bid history, and
            closes with deterministic countdown precision.
          </p>

          <ul className="space-y-4 pt-2">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified Sellers & Listings',
                desc: 'Manual admin review keeps counterfeit and duplicate listings out.',
              },
              {
                icon: Zap,
                title: 'Live Countdown & Instant Alerts',
                desc: 'Get notified the moment someone outbids you or an auction nears close.',
              },
              {
                icon: CheckCircle2,
                title: 'Transparent INR Pricing',
                desc: 'Clear starting bids, increments, and masked bidder history.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-brand/25 text-brand-tint">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-white/70 mt-0.5">{item.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="relative z-10 text-xs text-white/50">
          Trusted by 48,000+ buyers and sellers across India.
        </div>
      </div>
    </div>
  );
}
