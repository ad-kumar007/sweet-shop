import { Search, X } from 'lucide-react';
import type { SearchFilters as SearchFiltersType } from '../types';

interface SearchFiltersProps {
  filters: SearchFiltersType;
  onFilterChange: (filters: SearchFiltersType) => void;
  categories: string[];
}

export default function SearchFilters({
  filters,
  onFilterChange,
  categories,
}: SearchFiltersProps) {
  const handleClear = () => {
    onFilterChange({});
  };

  const hasFilters =
    filters.name || filters.category || filters.minPrice !== undefined || filters.maxPrice !== undefined;

  return (
    <div className="bg-white rounded-xl shadow-md p-4 mb-6">
      <div className="flex flex-wrap gap-4">
        {/* Search by name */}
        <div className="flex-1 min-w-[200px]">
          <label className="label">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search sweets..."
              value={filters.name || ''}
              onChange={(e) => onFilterChange({ ...filters, name: e.target.value || undefined })}
              className="input pl-10"
            />
          </div>
        </div>

        {/* Category filter */}
        <div className="w-48">
          <label className="label">Category</label>
          <select
            value={filters.category || ''}
            onChange={(e) => onFilterChange({ ...filters, category: e.target.value || undefined })}
            className="input"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Min Price */}
        <div className="w-32">
          <label className="label">Min Price</label>
          <input
            type="number"
            placeholder="$0"
            min="0"
            step="0.01"
            value={filters.minPrice ?? ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                minPrice: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
            className="input"
          />
        </div>

        {/* Max Price */}
        <div className="w-32">
          <label className="label">Max Price</label>
          <input
            type="number"
            placeholder="$999"
            min="0"
            step="0.01"
            value={filters.maxPrice ?? ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                maxPrice: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
            className="input"
          />
        </div>

        {/* Clear button */}
        {hasFilters && (
          <div className="flex items-end">
            <button
              onClick={handleClear}
              className="flex items-center space-x-1 px-4 py-2 text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
