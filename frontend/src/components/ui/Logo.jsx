import { cx } from '../../lib/cx.js';

export function LogoMark({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-brand-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_22px_-10px_rgba(23,157,162,0.85)]',
        className,
      )}
    >
      <svg viewBox="0 0 40 40" fill="none" className="h-full w-full">
        <circle cx="20" cy="20" r="12.5" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
        <path
          d="M20 3.5V9M20 31V36.5M3.5 20H9M31 20H36.5"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="20" cy="20" r="7.2" fill="#07313a" />
        <circle cx="20" cy="20" r="5" stroke="#99f6e4" strokeWidth="1.6" />
        <circle cx="20" cy="20" r="2.1" fill="#ccfbf1" />
        <path
          d="M9.5 27.5C13.5 25.4 16.6 27.2 20 28.6C23.4 30 26.5 31 30.5 28.9"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/**
 * @param {'dark' | 'light'} theme - `dark` renders light text for dark surfaces.
 */
export function Logo({ theme = 'dark', showTagline = true, className = '', markClassName = '' }) {
  return (
    <div className={cx('flex items-center gap-3', className)}>
      <LogoMark className={markClassName} />
      <div className="leading-none">
        <div
          className={cx(
            'text-[19px] font-extrabold tracking-[-0.035em]',
            theme === 'light' ? 'text-ink-950' : 'text-white',
          )}
        >
          EyeROV<span className="text-brand-400">.</span>
        </div>
        {showTagline ? (
          <div
            className={cx(
              'mt-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.24em]',
              theme === 'light' ? 'text-slate-500' : 'text-brand-200/70',
            )}
          >
            Equipment Tracker
          </div>
        ) : null}
      </div>
    </div>
  );
}
