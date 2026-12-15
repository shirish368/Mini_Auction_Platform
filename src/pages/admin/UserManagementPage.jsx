import { useCallback, useEffect, useState } from 'react';
import { Ban, CheckCircle2, Eye, Shield, Trash2, Users } from 'lucide-react';
import { adminService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';
import { formatDate, formatRelativeTime } from '../../utils/formatDate';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Select } from '../../components/common/Select';
import { DataTable } from '../../components/common/DataTable';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 250);
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState({ key: 'createdAt', dir: 'desc' });
  const [page, setPage] = useState(1);

  const [state, setState] = useState({ items: [], total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [profileUser, setProfileUser] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [isMutating, setIsMutating] = useState(false);

  const sortParam =
    sort.key === 'name'
      ? sort.dir === 'asc'
        ? 'name_asc'
        : 'name_desc'
      : sort.key === 'lastActiveAt'
        ? 'last_active'
        : 'newest';

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminService.getUsers({
        q: debouncedQ,
        role,
        status,
        sort: sortParam,
        page,
        limit: 10,
      });
      setState({
        items: res.items || [],
        total: res.total || 0,
        totalPages: res.totalPages || 1,
      });
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedQ, role, status, sortParam, page]);

  useEffect(() => {
    load();
  }, [load]);

  const executeConfirm = async () => {
    if (!confirmAction) return;
    setIsMutating(true);
    try {
      if (confirmAction.type === 'toggle_status') {
        const nextStatus = confirmAction.user.status === 'active' ? 'suspended' : 'active';
        await adminService.updateUser(confirmAction.user._id, { status: nextStatus });
        toast.success(
          `${confirmAction.user.name} is now ${nextStatus}.`
        );
      } else if (confirmAction.type === 'delete') {
        await adminService.deleteUser(confirmAction.user._id);
        toast.success(`User ${confirmAction.user.name} removed.`);
      } else if (confirmAction.type === 'change_role') {
        const nextRole =
          confirmAction.user.role === ROLES.BUYER ? ROLES.SELLER : ROLES.BUYER;
        await adminService.updateUser(confirmAction.user._id, { role: nextRole });
        toast.success(`Updated ${confirmAction.user.name} to ${nextRole}.`);
      }
      setConfirmAction(null);
      load();
    } catch (err) {
      toast.error(err?.message || 'Action failed.');
    } finally {
      setIsMutating(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'User',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <Avatar name={row.name} src={row.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-ink truncate">
              {row.name}{' '}
              {row._id === currentUser?._id && (
                <span className="text-[11px] font-bold text-brand">(You)</span>
              )}
            </p>
            <p className="text-xs text-muted truncate">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <Badge
          tone={
            row.role === ROLES.ADMIN
              ? 'brand'
              : row.role === ROLES.SELLER
                ? 'warning'
                : 'default'
          }
          className="capitalize"
        >
          {row.role}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.status === 'active' ? 'success' : 'danger'} className="capitalize">
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      sortable: true,
      render: (row) => <span className="text-xs text-muted">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'lastActiveAt',
      header: 'Last Active',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-muted">{formatRelativeTime(row.lastActiveAt)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description={`Manage ${state.total} registered buyers, sellers, and administrators.`}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(1);
          }}
          placeholder="Search by name, email, or city..."
          className="sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-2.5 sm:ml-auto">
          <Select
            aria-label="Filter by role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="w-36"
          >
            <option value="all">All roles</option>
            <option value="buyer">Buyer</option>
            <option value="seller">Seller</option>
            <option value="admin">Admin</option>
          </Select>

          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-36"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </Select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={load} />
      ) : (
        <DataTable
          columns={columns}
          data={state.items}
          isLoading={isLoading}
          sort={sort}
          onSortChange={setSort}
          pagination={{ page, totalPages: state.totalPages, onPageChange: setPage }}
          rowActions={(row) => {
            const isSelf = row._id === currentUser?._id;
            const isActive = row.status === 'active';
            return [
              {
                label: 'View profile',
                icon: Eye,
                onClick: () => setProfileUser(row),
              },
              {
                label: isActive ? 'Suspend account' : 'Activate account',
                icon: isActive ? Ban : CheckCircle2,
                disabled: isSelf,
                tooltip: isSelf ? 'Cannot suspend your own account' : undefined,
                onClick: () => setConfirmAction({ type: 'toggle_status', user: row }),
              },
              {
                label:
                  row.role === ROLES.BUYER ? 'Switch role to Seller' : 'Switch role to Buyer',
                icon: Shield,
                disabled: isSelf || row.role === ROLES.ADMIN,
                tooltip: isSelf ? 'Cannot change your own role' : undefined,
                onClick: () => setConfirmAction({ type: 'change_role', user: row }),
              },
              { divider: true },
              {
                label: 'Delete user',
                icon: Trash2,
                danger: true,
                disabled: isSelf,
                tooltip: isSelf ? 'Cannot delete your own account' : undefined,
                onClick: () => setConfirmAction({ type: 'delete', user: row }),
              },
            ];
          }}
          emptyState={
            <EmptyState
              icon={Users}
              title="No users match your filters"
              description="Try clearing the search query or switching filters."
            />
          }
        />
      )}

      {/* User Profile Modal */}
      <Modal
        isOpen={Boolean(profileUser)}
        onClose={() => setProfileUser(null)}
        title="User Profile"
        size="sm"
      >
        {profileUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <Avatar name={profileUser.name} size="lg" />
              <div>
                <p className="font-display text-base font-bold text-ink">{profileUser.name}</p>
                <p className="text-xs text-muted">{profileUser.email}</p>
              </div>
            </div>
            <dl className="divide-y divide-line text-xs">
              <div className="flex justify-between py-2">
                <dt className="text-muted">Role</dt>
                <dd className="font-semibold capitalize">{profileUser.role}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted">Status</dt>
                <dd className="font-semibold capitalize">{profileUser.status}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted">City</dt>
                <dd className="font-semibold">{profileUser.city || '—'}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted">Phone</dt>
                <dd className="font-semibold">{profileUser.phone || '—'}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted">Joined</dt>
                <dd className="font-semibold">{formatDate(profileUser.createdAt)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Confirm Destructive Action */}
      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeConfirm}
        title={
          confirmAction?.type === 'delete'
            ? 'Delete user'
            : confirmAction?.type === 'change_role'
              ? 'Change user role'
              : confirmAction?.user?.status === 'active'
                ? 'Suspend user account'
                : 'Activate user account'
        }
        description={
          confirmAction?.type === 'delete'
            ? `Permanently delete ${confirmAction?.user?.name}? (UI simulation — backend enforces cascades.)`
            : confirmAction?.type === 'change_role'
              ? `Switch ${confirmAction?.user?.name}'s role?`
              : `Confirm status change for ${confirmAction?.user?.name}.`
        }
        confirmLabel="Confirm"
        variant={confirmAction?.type === 'delete' || confirmAction?.user?.status === 'active' ? 'danger' : 'primary'}
        isLoading={isMutating}
      />
    </div>
  );
}
