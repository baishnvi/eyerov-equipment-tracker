import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClassName } from '../components/ui/buttonStyles.js';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[62vh] items-center justify-center">
      <div className="relative w-full max-w-xl overflow-hidden rounded-[28px] border border-slate-200/80 bg-white px-6 py-14 text-center shadow-card sm:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-brand-600/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border border-brand-600/10"
        />

        <div className="relative">
          <div className="flex items-center justify-center gap-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-700">
              Error 404
            </span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Off the chart
            </span>
          </div>

          <span className="mx-auto mt-6 flex h-16 w-16 items-center justify-center rounded-[22px] bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/10">
            <Compass size={28} strokeWidth={1.7} aria-hidden="true" />
          </span>

          <h1 className="mt-5 text-[26px] font-bold leading-tight tracking-[-0.035em] text-ink-950 sm:text-[30px]">
            This page drifted off course
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-slate-500">
            The page you&apos;re looking for isn&apos;t part of the workspace. Head back to the
            dashboard to pick up where you left off.
          </p>

          <Link to="/dashboard" className={buttonClassName({ className: 'mt-6' })}>
            <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
