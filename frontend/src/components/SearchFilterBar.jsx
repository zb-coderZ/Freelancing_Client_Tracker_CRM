import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { STATUS_OPTIONS } from './StatusBadge';

export default function SearchFilterBar({ filters, onChange }) {
  const [showFilters, setShowFilters] = useState(false);

  const update = (key, value) => onChange({ ...filters, [key]: value });

  const clearFilters = () => onChange({ search: '', status: '', category: '', city: '' });

  const activeCount = ['status', 'category', 'city'].filter((k) => filters[k]).length;

  return (
    <div className="card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search by name, contact, or email…"
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
          />
        </div>
        <button onClick={() => setShowFilters((s) => !s)} className="btn-secondary relative">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </button>
        {activeCount > 0 && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        )}
      </div>

      {showFilters && (
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 dark:border-navy-700 pt-4 sm:grid-cols-3">
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={filters.status}
              onChange={(e) => update('status', e.target.value)}
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Category</label>
            <input
              className="input"
              placeholder="e.g. Dental Clinic"
              value={filters.category}
              onChange={(e) => update('category', e.target.value)}
            />
          </div>
          <div>
            <label className="label">City</label>
            <input
              className="input"
              placeholder="e.g. Lahore"
              value={filters.city}
              onChange={(e) => update('city', e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
