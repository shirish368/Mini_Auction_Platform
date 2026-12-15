import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

export const Textarea = forwardRef(function Textarea(
  { className, hasError = false, rows = 4, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={hasError || undefined}
      className={cn(
        'w-full rounded-control border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors duration-150',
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
