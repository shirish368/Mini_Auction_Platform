import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Gavel, Menu, User, LogOut } from 'lucide-react';
import { SidebarProvider } from '../../context/SidebarContext';
import { useAuth } from '../../hooks/useAuth';
import { useSidebar } from '../../hooks/useSidebar';
import { useToast } from '../../hooks/useToast';
import { notificationService, socketClient } from '../../services';
import { ROLES, ROUTES } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatDate';
import { Avatar } from '../common/Avatar';
import { ChatbotWidget } from '../common/ChatbotWidget';
import { Dropdown } from '../common/Dropdown';
import { Sidebar } from './Sidebar';

function DashboardTopbar() {
  const { user, logout } = useAuth();
  const { setMobileOpen } = useSidebar();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    let active = true;
    notificationService.list().then((res) => {
      if (active) setNotifications(res?.items || []);
    }).catch(() => {});

    const offNotif = socketClient.on('notification:new', (payload) => {
      const incoming = payload?.notification;
      if (!incoming) return;
      setNotifications((prev) => {
        if (prev.some((n) => n._id === incoming._id)) return prev;
        return [incoming, ...prev].slice(0, 50);
      });
    });

    return () => {
      active = false;
      offNotif();
    };
  }, [user?._id]);

  useEffect(() => {
    if (!notifOpen) return undefined;
    const onOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [notifOpen]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkRead = async (n) => {
    if (!n.isRead) {
      setNotifications((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
      await notificationService.markRead(n._id).catch(() => {});
    }
    setNotifOpen(false);
    if (n.auction) navigate(`/auctions/${n.auction}`);
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((x) => ({ ...x, isRead: true })));
    await notificationService.markAllRead().catch(() => {});
  };

  const profileRoute =
    user?.role === ROLES.SELLER ? ROUTES.SELLER_PROFILE : ROUTES.BUYER_PROFILE;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open sidebar navigation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-line bg-surface text-ink lg:hidden hover:bg-bg"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link to={ROUTES.HOME} className="inline-flex items-center gap-2 lg:hidden">
          <Gavel className="h-5 w-5 text-brand" aria-hidden="true" />
          <span className="font-display text-lg font-extrabold text-ink">BidX</span>
        </Link>
        <span className="hidden lg:inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
          {user?.role} workspace
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Notifications Bell */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-control border border-line bg-surface text-ink hover:bg-bg transition-colors"
          >
            <Bell className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-live px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-card border border-line bg-surface shadow-elevated z-40 overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <span className="font-display text-sm font-bold text-ink">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-line">
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-muted">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => handleMarkRead(n)}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-bg/70 transition-colors"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.isRead ? 'bg-transparent' : 'bg-brand'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-ink">{n.title}</p>
                        <p className="mt-0.5 text-xs text-muted line-clamp-2">{n.message}</p>
                        <p className="mt-1 text-[11px] text-muted/80">
                          {formatRelativeTime(n.createdAt)}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        {user && (
          <Dropdown
            align="right"
            items={[
              ...(user.role !== ROLES.ADMIN
                ? [{ label: 'Profile', icon: User, onClick: () => navigate(profileRoute) }]
                : []),
              {
                label: 'Explore Marketplace',
                icon: Gavel,
                onClick: () => navigate(ROUTES.EXPLORE),
              },
              { divider: true },
              {
                label: 'Logout',
                icon: LogOut,
                danger: true,
                onClick: async () => {
                  await logout();
                  toast.success('Logged out successfully.');
                  navigate(ROUTES.HOME);
                },
              },
            ]}
            trigger={
              <span className="inline-flex items-center gap-2 rounded-control border border-line bg-surface px-2.5 py-1.5 hover:bg-bg transition-colors">
                <Avatar name={user.name} src={user.avatarUrl} size="sm" />
                <span className="hidden sm:inline max-w-[140px] truncate text-sm font-semibold text-ink">
                  {user.name}
                </span>
              </span>
            }
          />
        )}
      </div>
    </header>
  );
}

export function DashboardLayout() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-bg">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardTopbar />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      <ChatbotWidget />
    </SidebarProvider>
  );
}
