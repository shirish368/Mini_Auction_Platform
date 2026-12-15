import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, CheckCircle2, Gavel, PackagePlus, Trophy, UserPlus } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatDate';
import { cn } from '../../utils/cn';

const ICON_MAP = {
  bid: { icon: Gavel, style: 'bg-brand-tint text-brand' },
  new_bid: { icon: Gavel, style: 'bg-brand-tint text-brand' },
  outbid: { icon: AlertTriangle, style: 'bg-warning-tint text-warning' },
  won: { icon: Trophy, style: 'bg-success-tint text-success' },
  auction_end: { icon: Trophy, style: 'bg-success-tint text-success' },
  listing: { icon: PackagePlus, style: 'bg-brand-tint text-brand' },
  listing_approved: { icon: CheckCircle2, style: 'bg-success-tint text-success' },
  listing_rejected: { icon: AlertTriangle, style: 'bg-danger-tint text-danger' },
  signup: { icon: UserPlus, style: 'bg-success-tint text-success' },
};

export function ActivityFeed({ title = 'Recent activity', items = [], emptyText = 'No recent activity.', className }) {
  return (
    <div className={cn('rounded-card border border-line bg-surface shadow-card', className)}>
      <div className="border-b border-line px-5 py-3.5">
        <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
      </div>

      {items.length === 0 ? (
        <p className="px-5 py-8 text-center text-xs text-muted">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item, idx) => {
            const cfg = ICON_MAP[item.type] || { icon: Activity, style: 'bg-bg text-muted' };
            const Icon = cfg.icon;
            const body = (
              <div className="flex items-start gap-3 px-5 py-3.5 hover:bg-bg/50 transition-colors">
                <span
                  className={cn(
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    cfg.style
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  {item.title && <p className="text-xs font-bold text-ink">{item.title}</p>}
                  <p className="text-xs text-muted leading-snug">{item.message}</p>
                  <p className="mt-1 text-[11px] text-muted/80">
                    {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
              </div>
            );

            return (
              <li key={item._id || idx}>
                {item.auction ? <Link to={`/auctions/${item.auction}`}>{body}</Link> : body}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
