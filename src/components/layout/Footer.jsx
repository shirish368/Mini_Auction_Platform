import { Link } from 'react-router-dom';
import { Gavel, Globe, Mail, ShieldCheck } from 'lucide-react';
import { ROUTES } from '../../utils/constants';

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <Link to={ROUTES.HOME} className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-tint text-brand">
                <Gavel className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-ink">
                Bid<span className="text-brand">X</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm text-muted leading-relaxed">
              India’s trusted curated online mini-auction marketplace. Discover verified electronics,
              collectibles, watches, and vehicles with transparent live bidding in INR.
            </p>
            <div className="flex items-center gap-2">
              <a
                href="#social-web"
                aria-label="BidX Website"
                onClick={(e) => e.preventDefault()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-line text-muted hover:text-brand hover:border-brand/40 transition-colors"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="#social-mail"
                aria-label="Contact BidX"
                onClick={(e) => e.preventDefault()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-line text-muted hover:text-brand hover:border-brand/40 transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-tint px-3 py-1 text-xs font-semibold text-success">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified Escrow Ready
              </span>
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="font-display text-sm font-bold text-ink">Marketplace</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>
                <Link to={ROUTES.EXPLORE} className="hover:text-brand transition-colors">
                  Explore Auctions
                </Link>
              </li>
              <li>
                <Link
                  to={`${ROUTES.EXPLORE}?status=ending_soon`}
                  className="hover:text-brand transition-colors"
                >
                  Ending Soon
                </Link>
              </li>
              <li>
                <Link
                  to={`${ROUTES.EXPLORE}?category=c_electronics`}
                  className="hover:text-brand transition-colors"
                >
                  Electronics
                </Link>
              </li>
              <li>
                <Link
                  to={`${ROUTES.EXPLORE}?category=c_collectibles`}
                  className="hover:text-brand transition-colors"
                >
                  Collectibles
                </Link>
              </li>
            </ul>
          </div>

          {/* For Sellers */}
          <div>
            <h3 className="font-display text-sm font-bold text-ink">For Sellers</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>
                <Link
                  to={`${ROUTES.REGISTER}?role=seller`}
                  className="hover:text-brand transition-colors"
                >
                  Start Selling
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SELLER_ADD} className="hover:text-brand transition-colors">
                  Create Listing
                </Link>
              </li>
              <li>
                <Link to={ROUTES.HOW_IT_WORKS} className="hover:text-brand transition-colors">
                  How Bidding Works
                </Link>
              </li>
              <li>
                {/* TODO: Wire to Seller Fee Schedule route once policy pages are added */}
                <a href="#seller-fees" onClick={(e) => e.preventDefault()} className="hover:text-brand transition-colors">
                  Seller Guidelines
                </a>
              </li>
            </ul>
          </div>

          {/* Support & Company */}
          <div>
            <h3 className="font-display text-sm font-bold text-ink">Support</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>
                <Link to={ROUTES.LOGIN} className="hover:text-brand transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                {/* TODO: Wire to Help Center route */}
                <a href="#help-center" onClick={(e) => e.preventDefault()} className="hover:text-brand transition-colors">
                  Buyer Protection
                </a>
              </li>
              <li>
                {/* TODO: Wire to Terms of Service route */}
                <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-brand transition-colors">
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                {/* TODO: Wire to Privacy Policy route */}
                <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-brand transition-colors">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row">
          <p>&copy; {new Date().getFullYear()} BidX Marketplace Technologies Pvt. Ltd. All rights reserved.</p>
          <p>All prices displayed in Indian Rupees (INR).</p>
        </div>
      </div>
    </footer>
  );
}
