import { cn } from '../../utils/cn';

export function Tooltip({ content, children, position = 'top', className }) {
  if (!content) return children;

  const posClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <span className={cn('relative inline-flex group', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-40 hidden whitespace-nowrap rounded-control bg-ink px-2.5 py-1 text-xs font-medium text-white shadow-elevated group-hover:block group-focus-within:block',
          posClasses[position] || posClasses.top
        )}
      >
        {content}
      </span>
    </span>
  );
}
