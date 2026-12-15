import { useMemo } from 'react';

export function usePagination({ page = 1, totalPages = 1 }) {
  return useMemo(() => {
    const current = Math.max(1, Math.min(page, totalPages));
    const pages = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i += 1) pages.push(i);
    } else {
      pages.push(1);
      if (current > 3) pages.push('ellipsis-left');
      const start = Math.max(2, current - 1);
      const end = Math.min(totalPages - 1, current + 1);
      for (let i = start; i <= end; i += 1) pages.push(i);
      if (current < totalPages - 2) pages.push('ellipsis-right');
      pages.push(totalPages);
    }

    return {
      current,
      totalPages,
      hasPrev: current > 1,
      hasNext: current < totalPages,
      pages,
    };
  }, [page, totalPages]);
}
