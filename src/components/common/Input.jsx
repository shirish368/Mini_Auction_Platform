import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

export const Input = forwardRef(function Input(
  { className, hasError = false, leftAdornment, rightAdornment, ...props },
  ref
) {
  if (leftAdornment || rightAdornment) {
    return (
      <div
        className={cn(
          'flex items-center h-10 w-full rounded-control border bg-surface px-3 transition-colors duration-150',
          hasError
            ? 'border-danger focus-within:ring-2 focus-within:ring-danger/20'
            : 'border-line focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15',
          className
        )}
      >
        {leftAdornment && <span className="mr-2 text-muted shrink-0">{leftAdornment}</span>}
        <input
          ref={ref}
          aria-invalid={hasError || undefined}
          className="w-full bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none disabled:opacity-60"
          {...props}
        />
        {rightAdornment && <span className="ml-2 text-muted shrink-0">{rightAdornment}</span>}
      </div>
    );
  }

  return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        'h-10 w-full rounded-control border bg-surface px-3 text-sm text-ink placeholder:text-muted/70 transition-colors duration-150',
        'focus:outline-none disabled:bg-bg disabled:opacity-60',
        hasError
          ? 'border-danger focus:ring-2 focus:ring-danger/20'
          : 'border-line focus:border-brand focus:ring-2 focus:ring-brand/15',
        className
      )}
      {...props}
    />
  );
});
