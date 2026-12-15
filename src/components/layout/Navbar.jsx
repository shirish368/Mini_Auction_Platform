import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Gavel, Menu, LayoutDashboard, User, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTES, ROLES, ROUTES } from '../../utils/constants';
import { cn } from '../../utils/cn';
import { Button } from '../common/Button';
import { Avatar } from '../common/Avatar';
import { Dropdown } from '../common/Dropdown';
import { MobileDrawer } from './MobileDrawer';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('You have been logged out.');
    setDrawerOpen(false);
    navigate(ROUTES.HOME);
  };

  const dashboardRoute = user ? ROLE_HOME_ROUTES[user.role] || ROUTES.BUYER_DASHBOARD : ROUTES.LOGIN;
  const profileRoute =
    user?.role === ROLES.SELLER
      ? ROUTES.SELLER_PROFILE
      : user?.role === ROLES.ADMIN
        ? ROUTES.ADMIN_DASHBOARD
        : ROUTES.BUYER_PROFILE;

  const navLinkClass = ({ isActive }) =>
    cn(
      'px-3 py-2 text-sm font-semibold rounded-control transition-colors',
      isActive ? 'text-brand bg-brand-tint/60' : 'text-muted hover:text-ink hover:bg-bg'
    );

  const userMenuItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      onClick: () => navigate(dashboardRoute),
    },
    ...(user?.role !== ROLES.ADMIN
      ? [
          {
            label: 'Profile',
            icon: User,
            onClick: () => navigate(profileRoute),
          },
        ]
      : []),
    { divider: true },
    {
      label: 'Logout',
      icon: LogOut,
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-150',
        scrolled
          ? 'bg-surface/90 backdrop-blur-md border-b border-line shadow-card'
          : 'bg-surface/80 backdrop-blur-sm border-b border-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to={ROUTES.HOME} className="inline-flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-tint text-brand transition-transform group-hover:scale-105">
            <Gavel className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-ink">
            Bid<span className="text-brand">X</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          <NavLink to={ROUTES.HOME} end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to={ROUTES.EXPLORE} className={navLinkClass}>
            Explore Auctions
          </NavLink>
          <NavLink to={ROUTES.HOW_IT_WORKS} className={navLinkClass}>
            How It Works
          </NavLink>
        </nav>

        {/* Desktop Auth / User Menu */}
        <div className="hidden md:flex items-center gap-2.5">
          {isAuthenticated && user ? (
            <Dropdown
              items={userMenuItems}
              align="right"
              trigger={
                <span className="inline-flex items-center gap-2.5 rounded-control border border-line bg-surface px-2.5 py-1.5 text-sm font-semibold text-ink hover:bg-bg transition-colors">
                  <Avatar name={user.name} src={user.avatarUrl} size="sm" />
                  <span className="max-w-[130px] truncate">{user.name}</span>
                  <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
                </span>
              }
            />
          ) : (
            <>
              <Button variant="ghost" to={ROUTES.LOGIN}>
                Login
              </Button>
              <Button variant="primary" to={ROUTES.REGISTER}>
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-line bg-surface text-ink md:hidden hover:bg-bg"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      <MobileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="BidX Menu"
        position="right"
      >
        <div className="flex flex-col justify-between h-full p-4 space-y-6">
          <nav className="flex flex-col space-y-1.5" aria-label="Mobile navigation">
            <NavLink
              to={ROUTES.HOME}
              end
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex h-11 items-center rounded-control px-3.5 text-sm font-semibold',
                  isActive ? 'bg-brand-tint text-brand' : 'text-ink hover:bg-bg'
                )
              }
            >
              Home
            </NavLink>
            <NavLink
              to={ROUTES.EXPLORE}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex h-11 items-center rounded-control px-3.5 text-sm font-semibold',
                  isActive ? 'bg-brand-tint text-brand' : 'text-ink hover:bg-bg'
                )
              }
            >
              Explore Auctions
            </NavLink>
            <NavLink
              to={ROUTES.HOW_IT_WORKS}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex h-11 items-center rounded-control px-3.5 text-sm font-semibold',
                  isActive ? 'bg-brand-tint text-brand' : 'text-ink hover:bg-bg'
                )
              }
            >
              How It Works
            </NavLink>
          </nav>

          <div className="border-t border-line pt-4 space-y-2.5">
            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-3 px-2 py-1">
                  <Avatar name={user.name} src={user.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">{user.name}</p>
                    <p className="text-xs text-muted capitalize">{user.role} account</p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  className="w-full"
                  to={dashboardRoute}
                  onClick={() => setDrawerOpen(false)}
                >
                  Go to Dashboard
                </Button>
                <Button variant="secondary" className="w-full" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="primary"
                  className="w-full"
                  to={ROUTES.REGISTER}
                  onClick={() => setDrawerOpen(false)}
                >
                  Get Started
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  to={ROUTES.LOGIN}
                  onClick={() => setDrawerOpen(false)}
                >
                  Login
                </Button>
              </>
            )}
          </div>
        </div>
      </MobileDrawer>
    </header>
  );
}
