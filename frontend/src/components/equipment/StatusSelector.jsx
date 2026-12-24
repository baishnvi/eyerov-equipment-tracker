import { AlertCircle, Check } from 'lucide-react';
import { EQUIPMENT_STATUSES, STATUS_META } from '../../constants/equipment.js';
import { cx } from '../../lib/cx.js';

/**
 * Radio-card group for choosing an equipment status.
 */
export function StatusSelector({ name = 'status', value, onChange, disabled = false, error }) {
  return (
    <div>
      <div className="grid grid-cols-1 gap-2 min-[430px]:grid-cols-3" role="radiogroup" aria-label="Equipment status">
        {EQUIPMENT_STATUSES.map((status) => {
          const meta = STATUS_META[status];
          const selected = value === status;

          return (
            <label
              key={status}
              className={cx(
                'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition focus-within:ring-2 focus-within:ring-brand-500/35 focus-within:ring-offset-2',
                selected
                  ? 'border-brand-500 bg-brand-50/70 shadow-[0_0_0_3px_rgba(23,157,162,0.08)]'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70',
                disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
              )}
            >
              <input
                type="radio"
                name={name}
                value={status}
                checked={selected}
                onChange={() => onChange(status)}
                disabled={disabled}
                className="sr-only"
              />
              <span className={cx('h-2 w-2 shrink-0 rounded-full', meta.solidDotClass)} aria-hidden="true" />
              <span className="text-[13px] font-semibold text-slate-800">{status}</span>
              {selected ? (
                <Check size={15} strokeWidth={2.6} className="ml-auto shrink-0 text-brand-700" aria-hidden="true" />
              ) : null}
            </label>
          );
        })}
      </div>

      {error ? (
        <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium leading-5 text-rose-600">
          <AlertCircle size={13} className="mt-1 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
