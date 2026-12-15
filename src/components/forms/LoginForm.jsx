import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { USE_MOCK } from '../../services';
import { DEMO_PASSWORD, ROUTES } from '../../utils/constants';
import { validateLogin } from '../../utils/validators';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { FormField } from './FormField';
import { PasswordInput } from './PasswordInput';

const DEMO_ACCOUNTS = [
  { label: 'Buyer', email: 'buyer@bidx.demo' },
  { label: 'Seller', email: 'seller@bidx.demo' },
  { label: 'Admin', email: 'admin@bidx.demo' },
];

export function LoginForm({ onSubmit, isSubmitting, serverError }) {
  const [values, setValues] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (field, val) => {
    const next = { ...values, [field]: val };
    setValues(next);
    if (touched[field]) {
      const nextErr = validateLogin(next);
      setErrors((prev) => ({ ...prev, [field]: nextErr[field] }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErr = validateLogin(values);
    setErrors((prev) => ({ ...prev, [field]: nextErr[field] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErr = validateLogin(values);
    setTouched({ email: true, password: true });
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;
    onSubmit({ email: values.email.trim(), password: values.password });
  };

  const fillDemo = (email) => {
    setValues({ email, password: DEMO_PASSWORD, remember: true });
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError && (
        <div
          role="alert"
          className="rounded-control border border-danger/25 bg-danger-tint px-3.5 py-2.5 text-xs font-semibold text-danger"
        >
          {serverError}
        </div>
      )}

      <FormField id="login-email" label="Email address" required error={errors.email}>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          hasError={Boolean(errors.email)}
          onChange={(e) => handleChange('email', e.target.value)}
          onBlur={() => handleBlur('email')}
        />
      </FormField>

      <FormField id="login-password" label="Password" required error={errors.password}>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={values.password}
          hasError={Boolean(errors.password)}
          onChange={(e) => handleChange('password', e.target.value)}
          onBlur={() => handleBlur('password')}
        />
      </FormField>

      <div className="flex items-center justify-between text-xs">
        <label className="inline-flex cursor-pointer items-center gap-2 text-muted">
          <input
            type="checkbox"
            checked={values.remember}
            onChange={(e) => handleChange('remember', e.target.checked)}
            className="h-4 w-4 rounded border-line text-brand focus:ring-brand"
          />
          <span>Remember me</span>
        </label>
        <Link to={ROUTES.REGISTER} className="font-semibold text-brand hover:underline">
          Create account
        </Link>
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isSubmitting}>
        Sign In
      </Button>

      {USE_MOCK && (
        <div className="rounded-card border border-line bg-bg/70 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            <span>Demo quick-fill accounts</span>
            <span className="ml-auto font-mono text-[11px] text-muted">{DEMO_PASSWORD}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc.email)}
                className="rounded-control border border-line bg-surface px-2.5 py-2 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
