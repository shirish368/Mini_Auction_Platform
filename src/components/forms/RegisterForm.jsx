import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Store } from 'lucide-react';
import { ROLES, ROUTES } from '../../utils/constants';
import { getPasswordStrength, validateRegister } from '../../utils/validators';
import { cn } from '../../utils/cn';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { FormField } from './FormField';
import { PasswordInput } from './PasswordInput';

export function RegisterForm({ initialRole = ROLES.BUYER, onSubmit, isSubmitting, serverError }) {
  const safeInitialRole = initialRole === ROLES.SELLER ? ROLES.SELLER : ROLES.BUYER;

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: safeInitialRole,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const strength = getPasswordStrength(values.password);

  const handleChange = (field, val) => {
    const next = { ...values, [field]: val };
    setValues(next);
    if (touched[field] || field === 'confirmPassword') {
      const nextErr = validateRegister(next);
      setErrors((prev) => ({
        ...prev,
        [field]: nextErr[field],
        ...(field === 'password' && touched.confirmPassword
          ? { confirmPassword: nextErr.confirmPassword }
          : {}),
      }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErr = validateRegister(values);
    setErrors((prev) => ({ ...prev, [field]: nextErr[field] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Client-side guard: only buyer or seller is ever allowed; backend enforces this too.
    const safeRole = values.role === ROLES.SELLER ? ROLES.SELLER : ROLES.BUYER;
    const payload = { ...values, role: safeRole };
    const nextErr = validateRegister(payload);
    setTouched({ name: true, email: true, password: true, confirmPassword: true, role: true });
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    onSubmit({
      name: payload.name.trim(),
      email: payload.email.trim(),
      password: payload.password,
      role: payload.role,
    });
  };

  const strengthColors = {
    danger: 'bg-danger',
    warning: 'bg-warning',
    brand: 'bg-brand',
    success: 'bg-success',
    muted: 'bg-line',
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="rounded-control border border-danger/25 bg-danger-tint px-3.5 py-2.5 text-xs font-semibold text-danger"
        >
          {serverError}
        </div>
      )}

      {/* Segmented Role Control (Buyer / Seller only) */}
      <FormField id="register-role" label="Account type" required error={errors.role}>
        <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-2.5">
          {[
            { value: ROLES.BUYER, label: 'Buyer', desc: 'Bid & win items', icon: ShoppingBag },
            { value: ROLES.SELLER, label: 'Seller', desc: 'List items for auction', icon: Store },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = values.role === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleChange('role', opt.value)}
                className={cn(
                  'flex items-center gap-2.5 rounded-control border p-3 text-left transition-all',
                  active
                    ? 'border-brand bg-brand-tint/60 text-ink ring-2 ring-brand/15'
                    : 'border-line bg-surface text-muted hover:bg-bg hover:text-ink'
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-control',
                    active ? 'bg-brand text-white' : 'bg-bg text-muted'
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold text-ink">{opt.label}</span>
                  <span className="block text-[11px] text-muted">{opt.desc}</span>
                </span>
              </button>
            );
          })}
        </div>
      </FormField>

      <FormField id="reg-name" label="Full name" required error={errors.name}>
        <Input
          id="reg-name"
          type="text"
          autoComplete="name"
          placeholder="e.g. Aarav Mehta"
          value={values.name}
          hasError={Boolean(errors.name)}
          onChange={(e) => handleChange('name', e.target.value)}
          onBlur={() => handleBlur('name')}
        />
      </FormField>

      <FormField id="reg-email" label="Email address" required error={errors.email}>
        <Input
          id="reg-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          hasError={Boolean(errors.email)}
          onChange={(e) => handleChange('email', e.target.value)}
          onBlur={() => handleBlur('email')}
        />
      </FormField>

      <FormField id="reg-password" label="Password" required error={errors.password}>
        <PasswordInput
          id="reg-password"
          autoComplete="new-password"
          placeholder="Min 8 chars, include a letter & number"
          value={values.password}
          hasError={Boolean(errors.password)}
          onChange={(e) => handleChange('password', e.target.value)}
          onBlur={() => handleBlur('password')}
        />
        {values.password && (
          <div className="mt-2 space-y-1">
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={cn(
                    'h-1.5 rounded-full transition-colors',
                    step <= strength.score ? strengthColors[strength.tone] : 'bg-line'
                  )}
                />
              ))}
            </div>
            <p className="text-[11px] font-medium text-muted">
              Strength: <span className="text-ink font-semibold">{strength.label}</span>
            </p>
          </div>
        )}
      </FormField>

      <FormField id="reg-confirm" label="Confirm password" required error={errors.confirmPassword}>
        <PasswordInput
          id="reg-confirm"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={values.confirmPassword}
          hasError={Boolean(errors.confirmPassword)}
          onChange={(e) => handleChange('confirmPassword', e.target.value)}
          onBlur={() => handleBlur('confirmPassword')}
        />
      </FormField>

      <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isSubmitting}>
        Create {values.role === ROLES.SELLER ? 'Seller' : 'Buyer'} Account
      </Button>

      <p className="text-center text-xs text-muted pt-1">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
