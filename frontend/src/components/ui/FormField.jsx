import { AlertCircle } from 'lucide-react';

export function FormField({ id, label, error, hint, optional = false, children, className = '' }) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-semibold text-slate-700">
          {label}
        </label>
        {optional ? (
          <span className="text-[11px] font-medium text-slate-400">Optional</span>
        ) : null}
      </div>

      {children}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium leading-5 text-rose-600"
        >
          <AlertCircle size={13} className="mt-1 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
