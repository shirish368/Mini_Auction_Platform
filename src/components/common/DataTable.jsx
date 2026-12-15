import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Dropdown } from './Dropdown';
import { Pagination } from './Pagination';
import { TableSkeleton } from './Skeleton';

export function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  emptyState = null,
  sort,
  onSortChange,
  rowActions,
  pagination,
  getRowKey = (row, idx) => row._id || idx,
  className,
}) {
  if (isLoading) {
    return <TableSkeleton rows={6} cols={Math.max(4, columns.length)} />;
  }

  if (!data || data.length === 0) {
    return emptyState || null;
  }

  const handleSort = (colKey) => {
    if (!onSortChange) return;
    if (sort?.key === colKey) {
      onSortChange({ key: colKey, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
    } else {
      onSortChange({ key: colKey, dir: 'asc' });
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="rounded-card border border-line bg-surface shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-bg/60">
                {columns.map((col) => {
                  const isSorted = sort?.key === col.key;
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      className={cn(
                        'whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted',
                        col.className
                      )}
                    >
                      {col.sortable && onSortChange ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
                        >
                          <span>{col.header}</span>
                          {isSorted ? (
                            sort.dir === 'asc' ? (
                              <ArrowUp className="h-3.5 w-3.5 text-brand" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5 text-brand" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  );
                })}
                {rowActions && (
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted"
                  >
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((row, idx) => {
                const actions = typeof rowActions === 'function' ? rowActions(row) : null;
                return (
                  <tr
                    key={getRowKey(row, idx)}
                    className="hover:bg-bg/40 transition-colors"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className={cn('px-4 py-3.5 align-middle text-ink', col.className)}>
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="px-4 py-3.5 text-right align-middle">
                        {Array.isArray(actions) ? (
                          <Dropdown items={actions} align="right" />
                        ) : (
                          actions
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={pagination.onPageChange}
        />
      )}
    </div>
  );
}
