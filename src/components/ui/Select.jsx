import { ChevronDown } from 'lucide-react';

export default function Select({
  label, value, onChange, options = [], error, required, disabled,
  placeholder = 'Select...', className = '', name,
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-text-primary">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`
            w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm
            appearance-none cursor-pointer px-4 pr-10
            transition-all duration-150
            focus:outline-none focus:border-accent focus:bg-amber-500/5
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-danger' : 'border-brand-border'}
          `}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => {
            const val = typeof opt === 'string' ? opt : opt.value;
            const lab = typeof opt === 'string' ? opt : opt.label;
            return <option key={val} value={val}>{lab}</option>;
          })}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle pointer-events-none" />
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
