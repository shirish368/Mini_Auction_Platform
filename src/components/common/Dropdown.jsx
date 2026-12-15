import { useEffect, useRef, useState } from 'react';
import { MoreVertical } from 'lucide-react';
import { cn } from '../../utils/cn';

export function Dropdown({
  items = [],
  trigger,
  align = 'right',
  ariaLabel = 'Row actions',
  className,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleMenuKeyDown = (e) => {
    const buttons = Array.from(
      menuRef.current?.querySelectorAll('button[role="menuitem"]:not([disabled])') || []
    );
    if (buttons.length === 0) return;
    const currentIdx = buttons.indexOf(document.activeElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      buttons[(currentIdx + 1) % buttons.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      buttons[(currentIdx - 1 + buttons.length) % buttons.length].focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      buttons[0].focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      buttons[buttons.length - 1].focus();
    }
  };

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        const firstBtn = menuRef.current?.querySelector('button[role="menuitem"]:not([disabled])');
        firstBtn?.focus();
      });
    }
  }, [open]);

  return (
    <div ref={containerRef} className={cn('relative inline-flex', className)}>
      {trigger ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="inline-flex items-center focus-visible:outline-none"
        >
          {trigger}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={ariaLabel}
          aria-haspopup="menu"
          aria-expanded={open}
          className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-line bg-surface text-muted hover:bg-bg hover:text-ink transition-colors"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      )}

      {open && (
        <div
          ref={menuRef}
          role="menu"
          onKeyDown={handleMenuKeyDown}
          className={cn(
            'absolute top-full z-40 mt-1.5 min-w-[180px] rounded-card border border-line bg-surface p-1.5 shadow-elevated',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {items.map((item, idx) => {
            if (item.divider) {
              return <div key={`div-${idx}`} className="my-1 border-t border-line" />;
            }
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                title={item.tooltip || undefined}
                onClick={() => {
                  if (item.disabled) return;
                  setOpen(false);
                  item.onClick?.();
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-xs font-semibold transition-colors',
                  item.disabled
                    ? 'cursor-not-allowed opacity-45 text-muted'
                    : item.danger
                      ? 'text-danger hover:bg-danger-tint'
                      : 'text-ink hover:bg-bg'
                )}
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
