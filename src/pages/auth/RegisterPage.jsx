import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTES, ROLES, ROUTES } from '../../utils/constants';
import { RegisterForm } from '../../components/forms/RegisterForm';

export default function RegisterPage() {
  const { user, isAuthenticated, register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const initialRole = searchParams.get('role') === ROLES.SELLER ? ROLES.SELLER : ROLES.BUYER;

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(ROLE_HOME_ROUTES[user.role] || ROUTES.HOME, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleRegister = async (payload) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const created = await register(payload);
      toast.success('Account created! Welcome to BidX.');
      navigate(ROLE_HOME_ROUTES[created.role] || ROUTES.HOME, { replace: true });
    } catch (err) {
      const msg = err?.message || 'Unable to register.';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-h1">Create your BidX account</h1>
        <p className="mt-1.5 text-sm text-muted">
          Choose a Buyer or Seller account to start participating in live auctions.
        </p>
      </div>

      <div className="rounded-card border border-line bg-surface p-6 shadow-card">
        <RegisterForm
          initialRole={initialRole}
          onSubmit={handleRegister}
          isSubmitting={isSubmitting}
          serverError={serverError}
        />
      </div>
    </div>
  );
}
