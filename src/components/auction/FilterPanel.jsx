import { RotateCcw } from 'lucide-react';
import { CONDITION_LABELS } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All auctions' },
  { value: 'live', label: 'Live now' },
  { value: 'ending_soon', label: 'Ending under 24h' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'ended', label: 'Ended' },
];

const MAX_SLIDER_PRICE = 300000;

export function FilterPanel({
  filters,
  onChange,
  categories = [],
  onReset,
  resultCount,
}) {
  const selectedCats = filters.categories || [];
  const minVal = filters.minPrice === '' ? 0 : Math.min(Number(filters.minPrice) || 0, MAX_SLIDER_PRICE);
  const maxVal =
    filters.maxPrice === ''
      ? MAX_SLIDER_PRICE
      : Math.min(Number(filters.maxPrice) || MAX_SLIDER_PRICE, MAX_SLIDER_PRICE);

  const toggleCategory = (catId) => {
    const next = selectedCats.includes(catId)
      ? selectedCats.filter((id) => id !== catId)
      : [...selectedCats, catId];
    onChange({ ...filters, categories: next });
  };

  const handleMinPriceChange = (val) => {
    if (val === '') {
      onChange({ ...filters, minPrice: '' });
      return;
    }
    const num = Math.max(0, Number(val) || 0);
    const currentMax = filters.maxPrice !== '' ? Number(filters.maxPrice) : Infinity;
    onChange({
      ...filters,
      minPrice: String(Math.min(num, currentMax)),
    });
  };

  const handleMaxPriceChange = (val) => {
    if (val === '') {
      onChange({ ...filters, maxPrice: '' });
      return;
    }
    const num = Math.max(0, Number(val) || 0);
    const currentMin = filters.minPrice !== '' ? Number(filters.minPrice) : 0;
    onChange({
      ...filters,
      maxPrice: String(Math.max(num, currentMin)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-sm font-bold text-ink">Filters</h2>
          {resultCount !== undefined && (
            <p className="text-xs text-muted tabular-nums">{resultCount} matches</p>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
        >
          Clear all
        </Button>
      </div>

      {/* Categories */}
      <fieldset className="space-y-2.5 border-t border-line pt-4">
        <legend className="text-xs font-bold uppercase tracking-wide text-muted">
          Category
        </legend>
        <div className="space-y-2">
          {categories.map((cat) => {
            const checked = selectedCats.includes(cat._id);
            return (
              <label
                key={cat._id}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-control px-2 py-1.5 text-sm hover:bg-bg transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat._id)}
                    className="h-4 w-4 rounded border-line text-brand focus:ring-brand"
                  />
                  <span className="font-medium text-ink">{cat.name}</span>
                </span>
                <span className="text-xs font-semibold text-muted tabular-nums">
                  {cat.auctionCount}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Auction Status */}
      <fieldset className="space-y-2 border-t border-line pt-4">
        <legend className="text-xs font-bold uppercase tracking-wide text-muted">
          Status
        </legend>
        <div className="space-y-1.5">
          {STATUS_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex cursor-pointer items-center gap-2.5 rounded-control px-2 py-1.5 text-sm hover:bg-bg transition-colors"
            >
              <input
                type="radio"
                name="auction-status-filter"
                value={opt.value}
                checked={(filters.status || 'all') === opt.value}
                onChange={() => onChange({ ...filters, status: opt.value })}
                className="h-4 w-4 border-line text-brand focus:ring-brand"
              />
              <span className="font-medium text-ink">{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Price Range */}
      <div className="space-y-3 border-t border-line pt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          Price range (INR)
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="filter-min-price" className="block text-[11px] font-medium text-muted mb-1">
              Min (₹)
            </label>
            <Input
              id="filter-min-price"
              type="number"
              min={0}
              placeholder="0"
              value={filters.minPrice}
              onChange={(e) => handleMinPriceChange(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="block text-[11px] font-medium text-muted mb-1">
              Max (₹)
            </label>
            <Input
              id="filter-max-price"
              type="number"
              min={0}
              placeholder="Any"
              value={filters.maxPrice}
              onChange={(e) => handleMaxPriceChange(e.target.value)}
            />
          </div>
        </div>

        {/* Linked Sliders */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-[11px] text-muted tabular-nums">
            <span>{formatINR(minVal)}</span>
            <span>{maxVal >= MAX_SLIDER_PRICE ? `${formatINR(MAX_SLIDER_PRICE)}+` : formatINR(maxVal)}</span>
          </div>
          <input
            type="range"
            aria-label="Minimum price slider"
            min={0}
            max={MAX_SLIDER_PRICE}
            step={1000}
            value={minVal}
            onChange={(e) => handleMinPriceChange(e.target.value)}
            className="w-full accent-brand cursor-pointer"
          />
          <input
            type="range"
            aria-label="Maximum price slider"
            min={0}
            max={MAX_SLIDER_PRICE}
            step={1000}
            value={maxVal}
            onChange={(e) => handleMaxPriceChange(e.target.value)}
            className="w-full accent-brand cursor-pointer"
          />
        </div>
      </div>

      {/* Condition */}
      <div className="space-y-2 border-t border-line pt-4">
        <label htmlFor="filter-condition" className="block text-xs font-bold uppercase tracking-wide text-muted">
          Condition
        </label>
        <Select
          id="filter-condition"
          value={filters.condition || 'all'}
          onChange={(e) => onChange({ ...filters, condition: e.target.value })}
        >
          <option value="all">Any condition</option>
          {Object.entries(CONDITION_LABELS).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
