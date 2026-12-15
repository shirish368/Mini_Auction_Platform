import { SORT_OPTIONS } from '../../utils/constants';
import { Select } from '../common/Select';

export function SortSelect({ value, onChange, className }) {
  return (
    <div className={className}>
      <label htmlFor="auction-sort" className="sr-only">
        Sort auctions
      </label>
      <Select
        id="auction-sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Sort auctions"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
