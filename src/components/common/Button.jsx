import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const VARIANT_CLASSES = {
  primary:
    'bg-brand text-white hover:bg-brand-hover border border-transparent shadow-card active:scale-[0.99]',
  secondary:
    'bg-surface text-ink border border-line hover:bg-bg hover:border-muted/40 shadow-card',
  ghost: 'bg-transparent text-ink hover:bg-bg border border-transparent',
  danger:
    'bg-danger text-white hover:bg-danger/90 border border-transparent shadow-card',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3 text-xs font-semibold gap-1.5',
  md: 'h-10 px-4 text-sm font-semibold gap-2',
  lg: 'h-11 px-5 text-sm font-semibold gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  as,
  to,
  disabled,
  className,
  type = 'button',
  ...rest
}) {
  const classes = cn(
    'inline-flex items-center justify-center rounded-control transition-all duration-150 select-none whitespace-nowrap',
    'disabled:opacity-55 disabled:pointer-events-none',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className
  );

  const content = (
    <>
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  const Component = as || 'button';
  return (
    <Component
      type={Component === 'button' ? type : undefined}
      disabled={disabled || isLoading}
      className={classes}
      {...rest}
    >
      {content}
    </Component>
  );
}
