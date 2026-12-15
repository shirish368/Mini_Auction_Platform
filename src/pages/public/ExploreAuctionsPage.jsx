import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { auctionService } from '../../services';
import { useAuctions } from '../../hooks/useAuctions';
import { useDebounce } from '../../hooks/useDebounce';
import { formatINR } from '../../utils/formatCurrency';
import { SearchBar } from '../../components/common/SearchBar';
import { Pagination } from '../../components/common/Pagination';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Button } from '../../components/common/Button';
import { MobileDrawer } from '../../components/layout/MobileDrawer';
import { AuctionGrid } from '../../components/auction/AuctionGrid';
import { FilterPanel } from '../../components/auction/FilterPanel';
import { SortSelect } from '../../components/auction/SortSelect';
import { ViewToggle } from '../../components/auction/ViewToggle';

export default function ExploreAuctionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Parse URL params
  const urlQuery = searchParams.get('q') || '';
  const urlCategories = useMemo(() => {
    const raw = searchParams.get('category') || '';
    return raw ? raw.split(',').filter(Boolean) : [];
  }, [searchParams]);
  const urlStatus = searchParams.get('status') || 'all';
  const urlMin = searchParams.get('min') || '';
  const urlMax = searchParams.get('max') || '';
  const urlCondition = searchParams.get('condition') || 'all';
  const urlSort = searchParams.get('sort') || 'ending_soon';
  const urlView = searchParams.get('view') === 'list' ? 'list' : 'grid';
  const urlPage = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchInput, 300);

  // Sync local search input when URL changes externally (e.g. Clear all or category link)
  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  // Push debounced search into URL
  useEffect(() => {
    if (debouncedSearch === urlQuery) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch.trim()) next.set('q', debouncedSearch.trim());
    else next.delete('q');
    next.set('page', '1');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    let active = true;
    auctionService.getCategories().then((res) => {
      if (active) setCategories(res.items || []);
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filtersObj = {
    categories: urlCategories,
    status: urlStatus,
    minPrice: urlMin,
    maxPrice: urlMax,
    condition: urlCondition,
  };

  const { items, page, total, totalPages, isLoading, error, refetch } = useAuctions({
    page: urlPage,
    limit: 9,
    q: urlQuery,
    category: urlCategories,
    status: urlStatus,
    minPrice: urlMin,
    maxPrice: urlMax,
    condition: urlCondition,
    sort: urlSort,
  });

  const updateUrlParams = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '' || val === 'all' || (Array.isArray(val) && val.length === 0)) {
        next.delete(key);
      } else if (Array.isArray(val)) {
        next.set(key, val.join(','));
      } else {
        next.set(key, String(val));
      }
    });
    if (resetPage) next.set('page', '1');
    setSearchParams(next);
  };

  const handleFilterChange = (nextFilters) => {
    updateUrlParams({
      category: nextFilters.categories,
      status: nextFilters.status,
      min: nextFilters.minPrice,
      max: nextFilters.maxPrice,
      condition: nextFilters.condition,
    });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    const next = new URLSearchParams();
    if (urlView === 'list') next.set('view', 'list');
    setSearchParams(next);
  };

  // Build active filter chips
  const activeChips = [];
  if (urlQuery) {
    activeChips.push({
      key: 'q',
      label: `Search: "${urlQuery}"`,
      onRemove: () => {
        setSearchInput('');
        updateUrlParams({ q: '' });
      },
    });
  }
  urlCategories.forEach((catId) => {
    const cat = categories.find((c) => c._id === catId || c.slug === catId);
    activeChips.push({
      key: `cat-${catId}`,
      label: cat?.name || catId,
      onRemove: () =>
        updateUrlParams({ category: urlCategories.filter((id) => id !== catId) }),
    });
  });
  if (urlStatus !== 'all') {
    activeChips.push({
      key: 'status',
      label: `Status: ${urlStatus.replace('_', ' ')}`,
      onRemove: () => updateUrlParams({ status: 'all' }),
    });
  }
  if (urlMin) {
    activeChips.push({
      key: 'min',
      label: `Min: ${formatINR(urlMin)}`,
      onRemove: () => updateUrlParams({ min: '' }),
    });
  }
  if (urlMax) {
    activeChips.push({
      key: 'max',
      label: `Max: ${formatINR(urlMax)}`,
      onRemove: () => updateUrlParams({ max: '' }),
    });
  }
  if (urlCondition !== 'all') {
    activeChips.push({
      key: 'condition',
      label: `Condition: ${urlCondition.replace('_', ' ')}`,
      onRemove: () => updateUrlParams({ condition: 'all' }),
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-line pb-6">
        <div>
          <h1 className="type-h1">Explore Auctions</h1>
          <p className="mt-1 text-sm text-muted tabular-nums">
            {isLoading
              ? 'Loading curated listings...'
              : `Showing ${items.length} of ${total} ${total === 1 ? 'auction' : 'auctions'}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden"
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
          >
            Filters
            {activeChips.length > 0 && (
              <span className="ml-1 rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                {activeChips.length}
              </span>
            )}
          </Button>
          <SortSelect
            value={urlSort}
            onChange={(sort) => updateUrlParams({ sort })}
            className="w-48"
          />
          <ViewToggle
            value={urlView}
            onChange={(view) => updateUrlParams({ view }, false)}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-card border border-line bg-surface p-5 shadow-card">
            <FilterPanel
              filters={filtersObj}
              onChange={handleFilterChange}
              categories={categories}
              onReset={handleResetFilters}
              resultCount={total}
            />
          </div>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-5">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onClear={() => {
              setSearchInput('');
              updateUrlParams({ q: '' });
            }}
            placeholder="Search by item title, description, category, or seller..."
          />

          {/* Active filter chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-tint px-3 py-1 text-xs font-semibold text-brand hover:bg-brand hover:text-white transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-muted hover:text-ink underline ml-1"
              >
                Clear all
              </button>
            </div>
          )}

          {error ? (
            <ErrorState message={error.message} onRetry={refetch} />
          ) : !isLoading && items.length === 0 ? (
            <EmptyState
              title="No matching auctions found"
              description="Try adjusting your search query, price range, or status filters."
              actionLabel="Clear all filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <AuctionGrid
                auctions={items}
                variant={urlView}
                isLoading={isLoading}
                skeletonCount={9}
              />
              {!isLoading && (
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={(nextPage) => updateUrlParams({ page: nextPage }, false)}
                  className="pt-4"
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <MobileDrawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Auctions"
        position="bottom"
      >
        <div className="p-5">
          <FilterPanel
            filters={filtersObj}
            onChange={handleFilterChange}
            categories={categories}
            onReset={() => {
              handleResetFilters();
              setMobileFiltersOpen(false);
            }}
            resultCount={total}
          />
          <div className="mt-6 pt-4 border-t border-line">
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {total} results
            </Button>
          </div>
        </div>
      </MobileDrawer>
    </div>
  );
}
