import { cx } from '../../lib/cx.js';

export const inputClassName = (hasError = false, extra = '') =>
  cx(
    'h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 shadow-[inset_0_1px_2px_rgba(10,28,38,0.03)] outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400',
    hasError
      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10'
      : 'border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:ring-brand-500/10',
    extra,
  );

export const selectClassName = (hasError = false, extra = '') =>
  cx(inputClassName(hasError, 'cursor-pointer appearance-none pr-10'), extra);
