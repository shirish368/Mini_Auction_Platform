import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTES, ROUTES } from '../../utils/constants';

/**
 * UX-ONLY ROLE GUARD:
 * Role checks in the frontend never grant security guarantees.
 * The backend MUST independently enforce role-based authorization (RBAC),
 * bid validation, auction closing, and winner selection.
 */
export function RoleRoute({ role, children }) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const isWrongRole = Boolean(isAuthenticated && user && user.role !== role);

  useEffect(() => {
    if (isWrongRole) {
      toast.info(`Redirected to your ${user.role} dashboard.`);
    }
  }, [isWrongRole, user?.role, toast]);

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (user.role !== role) {
    const target = ROLE_HOME_ROUTES[user.role] || ROUTES.HOME;
    return <Navigate to={target} replace />;
  }

  return children;
}
