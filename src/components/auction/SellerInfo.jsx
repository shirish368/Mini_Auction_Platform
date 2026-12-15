import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Star } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { formatDate } from '../../utils/formatDate';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';

export function SellerInfo({ seller }) {
  if (!seller) return null;

  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-card">
      <h3 className="font-display text-sm font-bold text-ink">Seller information</h3>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={seller.name} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-display text-sm font-bold text-ink truncate">{seller.name}</p>
              {seller.isVerified && (
                <BadgeCheck className="h-4 w-4 text-brand shrink-0" aria-label="Verified seller" />
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
                <strong className="text-ink">{seller.rating?.toFixed(1) || '4.8'}</strong> rating
              </span>
              <span className="tabular-nums">{seller.itemsSold || 0} items sold</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted">
              {seller.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {seller.city}
                </span>
              )}
              {seller.createdAt && <span>Member since {formatDate(seller.createdAt)}</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-line">
        <Button
          variant="secondary"
          size="sm"
          to={`${ROUTES.EXPLORE}?q=${encodeURIComponent(seller.name)}`}
          className="w-full"
        >
          View other listings
        </Button>
      </div>
    </div>
  );
}
