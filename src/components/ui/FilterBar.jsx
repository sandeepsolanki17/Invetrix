import { Search, X } from 'lucide-react';

export default function FilterBar({ filters = [], values = {}, onChange, searchValue = '', onSearch, onClear }) {
  const hasActive = searchValue || Object.values(values).some((v) => v);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearch?.(e.target.value)}
          placeholder="Search..."
          className="w-full h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm pl-10 pr-4 placeholder:text-text-subtle focus:outline-none focus:border-accent transition-all"
        />
      </div>

      {/* Filter dropdowns */}
      {filters.map((filter) => (
        <select
          key={filter.key}
          value={values[filter.key] || ''}
          onChange={(e) => onChange?.({ ...values, [filter.key]: e.target.value })}
          className="h-9 rounded-lg border border-brand-border bg-brand-surface2 text-text-primary text-sm px-3 pr-8 appearance-none cursor-pointer focus:outline-none focus:border-accent transition-all"
        >
          <option value="">{filter.label}</option>
          {filter.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ))}

      {/* Clear Filters */}
      {hasActive && onClear && (
        <button
          onClick={onClear}
          className="h-9 px-3 rounded-lg border border-brand-border text-text-muted text-sm hover:text-text-primary hover:bg-brand-surface2 transition-all flex items-center gap-1.5"
        >
          <X className="w-3.5 h-3.5" />
          Clear
        </button>
      )}
    </div>
  );
}
