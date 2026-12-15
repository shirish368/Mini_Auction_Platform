import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTES, ROUTES } from '../../utils/constants';
import { LoginForm } from '../../components/forms/LoginForm';

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const intendedFrom = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : null;

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(intendedFrom || ROLE_HOME_ROUTES[user.role] || ROUTES.HOME, { replace: true });
    }
  }, [isAuthenticated, user, intendedFrom, navigate]);

  const handleLogin = async (credentials) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const loggedUser = await login(credentials);
      toast.success(`Welcome back, ${loggedUser.name.split(' ')[0]}!`);
      navigate(intendedFrom || ROLE_HOME_ROUTES[loggedUser.role] || ROUTES.HOME, { replace: true });
    } catch (err) {
      const msg = err?.message || 'Unable to sign in.';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-h1">Sign in to BidX</h1>
        <p className="mt-1.5 text-sm text-muted">
          Enter your credentials to bid on live items or manage your listings.
        </p>
      </div>

      <div className="rounded-card border border-line bg-surface p-6 shadow-card">
        <LoginForm
          onSubmit={handleLogin}
          isSubmitting={isSubmitting}
          serverError={serverError}
        />
      </div>
    </div>
  );
}
