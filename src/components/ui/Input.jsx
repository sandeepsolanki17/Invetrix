export default function Input({
  label, placeholder, type = 'text', value, onChange, error, required,
  icon: Icon, hint, disabled, className = '', name, readOnly, min, step,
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
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle pointer-events-none" />
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          min={min}
          step={step}
          className={`
            w-full h-10 rounded-lg border bg-brand-surface2 text-text-primary text-sm
            placeholder:text-text-subtle
            transition-all duration-150
            focus:outline-none focus:border-accent focus:bg-amber-500/5
            disabled:opacity-50 disabled:cursor-not-allowed
            ${Icon ? 'pl-10 pr-4' : 'px-4'}
            ${error ? 'border-danger' : 'border-brand-border'}
          `}
        />
      </div>
      {hint && !error && <p className="text-xs text-text-subtle">{hint}</p>}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
