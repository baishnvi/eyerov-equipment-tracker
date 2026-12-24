import { cx } from '../../lib/cx.js';

const BASE_CLASS =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold tracking-[-0.01em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/45 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60';

const VARIANT_CLASSES = {
  primary:
    'bg-ink-900 text-white shadow-[0_12px_26px_-14px_rgba(10,28,38,0.85)] hover:bg-ink-800 active:bg-ink-950',
  brand:
    'bg-brand-600 text-white shadow-[0_12px_26px_-14px_rgba(14,127,134,0.8)] hover:bg-brand-700 active:bg-brand-800',
  secondary:
    'border border-slate-200 bg-white text-slate-700 shadow-[0_1px_2px_rgba(10,28,38,0.04)] hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200/70',
  danger:
    'bg-rose-600 text-white shadow-[0_12px_26px_-14px_rgba(225,29,72,0.75)] hover:bg-rose-700 active:bg-rose-800',
  dangerGhost:
    'border border-rose-200 bg-white text-rose-600 shadow-[0_1px_2px_rgba(10,28,38,0.04)] hover:border-rose-300 hover:bg-rose-50 active:bg-rose-100',
  icon: 'h-9 w-9 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:bg-slate-200/70',
  iconDanger:
    'h-9 w-9 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 active:bg-rose-100',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

export function buttonClassName({ variant = 'primary', size = 'md', className = '' } = {}) {
  const isIcon = variant === 'icon' || variant === 'iconDanger';

  return cx(
    BASE_CLASS,
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    isIcon ? null : SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  );
}
