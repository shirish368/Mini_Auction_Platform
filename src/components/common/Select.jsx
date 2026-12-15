import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

export const Select = forwardRef(function Select(
  { className, hasError = false, children, ...props },
  ref
) {
  return (
    <select
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        'h-10 w-full rounded-control border bg-surface px-3 py-2 text-sm leading-5 text-ink transition-colors duration-150',
        'focus:outline-none disabled:bg-bg disabled:opacity-60',
        hasError
          ? 'border-danger focus:ring-2 focus:ring-danger/20'
          : 'border-line focus:border-brand focus:ring-2 focus:ring-brand/15',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
