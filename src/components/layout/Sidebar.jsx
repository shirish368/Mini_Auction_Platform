import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Gavel,
  Heart,
  Trophy,
  User,
  LogOut,
  Package,
  PlusCircle,
  TrendingUp,
  Users,
  ShieldAlert,
  ClipboardCheck,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSidebar } from '../../hooks/useSidebar';
import { useToast } from '../../hooks/useToast';
import { ROLES, ROUTES } from '../../utils/constants';
import { cn } from '../../utils/cn';
import { Tooltip } from '../common/Tooltip';
import { MobileDrawer } from './MobileDrawer';

function getNavGroups(role) {
  if (role === ROLES.SELLER) {
    return [
      {
        label: 'Selling',
        items: [
          { label: 'Dashboard', to: ROUTES.SELLER_DASHBOARD, icon: LayoutDashboard, end: true },
          { label: 'My Listings', to: ROUTES.SELLER_LISTINGS, icon: Package, end: true },
          { label: 'Add Auction', to: ROUTES.SELLER_ADD, icon: PlusCircle },
          { label: 'Bids Received', to: ROUTES.SELLER_BIDS, icon: TrendingUp },
        ],
      },
      {
        label: 'Account',
        items: [{ label: 'Profile', to: ROUTES.SELLER_PROFILE, icon: User }],
      },
    ];
  }

  if (role === ROLES.ADMIN) {
    return [
      {
        label: 'Administration',
        items: [
          { label: 'Dashboard', to: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard, end: true },
          { label: 'Users', to: ROUTES.ADMIN_USERS, icon: Users },
          { label: 'Auctions', to: ROUTES.ADMIN_AUCTIONS, icon: Gavel },
          { label: 'Listing Approvals', to: ROUTES.ADMIN_APPROVALS, icon: ClipboardCheck },
          { label: 'Reports', to: ROUTES.ADMIN_REPORTS, icon: BarChart3 },
        ],
      },
    ];
  }

  return [
    {
      label: 'Bidding',
      items: [
        { label: 'Dashboard', to: ROUTES.BUYER_DASHBOARD, icon: LayoutDashboard, end: true },
        { label: 'Browse Auctions', to: ROUTES.EXPLORE, icon: Compass },
        { label: 'My Bids', to: ROUTES.BUYER_BIDS, icon: Gavel },
        { label: 'Watchlist', to: ROUTES.BUYER_WATCHLIST, icon: Heart },
        { label: 'Won Auctions', to: ROUTES.BUYER_WON, icon: Trophy },
      ],
    },
    {
      label: 'Account',
      items: [{ label: 'Profile', to: ROUTES.BUYER_PROFILE, icon: User }],
    },
  ];
}

function SidebarContent({ isCollapsed, onNavigate }) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const groups = getNavGroups(user?.role);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully.');
    onNavigate?.();
    navigate(ROUTES.HOME);
  };

  return (
    <div className="flex h-full flex-col justify-between py-4">
      <div className="space-y-6 px-3">
        {groups.map((group) => (
          <div key={group.label}>
            {!isCollapsed && (
              <p className="mb-2 px-2.5 text-[11px] font-bold uppercase tracking-wider text-muted/80">
                {group.label}
              </p>
            )}
            <nav className="space-y-1" aria-label={group.label}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const link = (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'flex h-10 items-center gap-3 rounded-control px-2.5 text-sm font-semibold transition-colors',
                        isCollapsed ? 'justify-center px-0 w-11 mx-auto' : '',
                        isActive
                          ? 'bg-brand-tint text-brand'
                          : 'text-muted hover:bg-bg hover:text-ink'
                      )
                    }
                  >
                    <Icon className="h-4.5 w-4.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );

                return isCollapsed ? (
                  <Tooltip key={item.to} content={item.label} position="right">
                    {link}
                  </Tooltip>
                ) : (
                  link
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="space-y-1.5 border-t border-line px-3 pt-4">
        <Link
          to={ROUTES.HOME}
          onClick={onNavigate}
          className={cn(
            'flex h-10 items-center gap-3 rounded-control px-2.5 text-sm font-semibold text-muted hover:bg-bg hover:text-ink transition-colors',
            isCollapsed ? 'justify-center px-0 w-11 mx-auto' : ''
          )}
          title={isCollapsed ? 'Back to marketplace' : undefined}
        >
          <ArrowLeft className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>Back to marketplace</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? 'Logout' : undefined}
          className={cn(
            'flex h-10 w-full items-center gap-3 rounded-control px-2.5 text-sm font-semibold text-danger hover:bg-danger-tint transition-colors',
            isCollapsed ? 'justify-center px-0 w-11 mx-auto' : ''
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen } = useSidebar();
  const { user } = useAuth();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 border-r border-line bg-surface transition-[width] duration-200',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <div
          className={cn(
            'flex h-16 items-center border-b border-line px-4',
            collapsed ? 'justify-center' : 'justify-between'
          )}
        >
          {!collapsed && (
            <Link to={ROUTES.HOME} className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-control bg-brand-tint text-brand">
                <Gavel className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-extrabold text-ink">
                Bid<span className="text-brand">X</span>
              </span>
              {user?.role === ROLES.ADMIN && (
                <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[10px] font-bold uppercase text-brand">
                  Admin
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-control border border-line text-muted hover:bg-bg hover:text-ink transition-colors"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <SidebarContent isCollapsed={collapsed} />
        </div>
      </aside>

      {/* Mobile Off-canvas Drawer */}
      <MobileDrawer
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title="BidX Workspace"
        position="left"
      >
        <SidebarContent isCollapsed={false} onNavigate={() => setMobileOpen(false)} />
      </MobileDrawer>
    </>
  );
}
